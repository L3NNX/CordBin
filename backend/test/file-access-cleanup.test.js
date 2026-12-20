import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import jwt from "jsonwebtoken";
import router from "../src/routes/file.routes.js";
import File from "../src/models/metaData.js";
import client from "../src/utils/discord.js";

const id = "aaaaaaaaaaaaaaaaaaaaaaaa";
const owner = "bbbbbbbbbbbbbbbbbbbbbbbb";

test("private media and public shares use independent access checks", async t => {
  process.env.JWT_SECRET = "local-test-signing-secret";
  const file = { _id: id, ownerId: owner, status: "complete", fileName: "example.txt",
    fileSize: 4, fileType: "text/plain", chunksMetadata: [{ messageId: "1" }] };
  let active = true;
  t.mock.method(File, "exists", async q => q.ownerId === owner && q._id === id);
  t.mock.method(File, "findOne", q => {
    const found = q.shareToken ? active && q.shareToken === "link" && q.isPublic :
      q.ownerId === owner && q._id === id;
    const result = Promise.resolve(found ? file : null);
    result.select = () => result;
    return result;
  });
  t.mock.method(client.channels, "fetch", async () => ({ messages: {
    fetch: async () => ({ attachments: { first: () => ({ url: "data:text/plain,test" }) } }),
  } }));
  const app = express();
  app.use(express.json(), router);
  const server = await new Promise(resolve => {
    const instance = app.listen(0, "127.0.0.1", () => resolve(instance));
  });
  t.after(() => new Promise(resolve => server.close(resolve)));
  const get = (path, options) => fetch(`http://127.0.0.1:${server.address().port}${path}`, options);
  const session = userId => ({ authorization: "Bearer " + jwt.sign({ userId }, process.env.JWT_SECRET) });
  for (const [headers, expected] of [[{}, 401], [session("other"), 404], [session(owner), 200]]) {
    const result = await get("/filedata", { method: "POST",
      headers: { ...headers, "content-type": "application/json" }, body: JSON.stringify({ fileId: id }) });
    assert.equal(result.status, expected);
  }
  for (const action of ["preview", "download"]) {
    assert.equal((await get(`/${action}/${id}`)).status, 401);
    assert.equal((await get(`/${action}/${id}`, { headers: session("other") })).status, 404);
    const issued = await get(`/media/${id}/${action}`, { method: "POST", headers: session(owner) });
    assert.equal(issued.status, 200);
    const { ticket } = await issued.json();
    assert.equal(await (await get(`/${action}/${id}?ticket=${ticket}`)).text(), "test");
    const otherAction = action === "preview" ? "download" : "preview";
    assert.equal((await get(`/${otherAction}/${id}?ticket=${ticket}`)).status, 403);
  }
  for (const path of ["/shared/link/info", "/shared/link/download"]) {
    active = true;
    file.shareExpiresAt = null;
    const shared = await get(path);
    assert.equal(shared.status, 200);
    assert.match(shared.headers.get("cache-control"), /no-store/);
    file.shareExpiresAt = new Date(0);
    assert.equal((await get(path)).status, 410);
    active = false;
    assert.equal((await get(path)).status, 404);
  }
});

test("deletion checkpoints successful chunks and retries after a Discord failure", async t => {
  const { fileDelete } = await import("../src/controllers/file.controller.js");
  const ids = new Set(["1", "2", "3"]);
  let removed = false;
  let rateLimited = true;
  t.mock.method(File, "findOneAndUpdate", async (query, update) => {
    assert.equal(query.ownerId, owner);
    assert.equal(update.$set.isPublic, false);
    return { chunksMetadata: Array.from(ids, messageId => ({ messageId })) };
  });
  t.mock.method(File, "updateOne", async (_, update) => ids.delete(update.$pull.chunksMetadata.messageId));
  t.mock.method(File, "deleteOne", async () => {
    assert.equal(ids.size, 0);
    removed = true;
    return { deletedCount: 1 };
  });
  t.mock.method(client.channels, "fetch", async () => ({ messages: {
    delete: async messageId => {
      if (messageId === "1") throw Object.assign(new Error("Unknown Message"), { code: 10008 });
      if (messageId === "2" && rateLimited) throw Object.assign(new Error("Rate limited"), { status: 429 });
    },
  } }));
  const response = { code: 200, status(code) { this.code = code; return this; }, json(body) { this.body = body; } };
  const request = { userId: owner, body: { fileIds: [id] } };
  await fileDelete(request, response);
  assert.equal(response.code, 503);
  assert.deepEqual([...ids], ["2", "3"]);
  assert.equal(removed, false);
  rateLimited = false;
  response.code = 200;
  await fileDelete(request, response);
  assert.equal(response.code, 200);
  assert.deepEqual(response.body.deleted, [id]);
  assert.equal(removed, true);
});

test("interrupted send is reconciled before metadata removal", async t => {
  const { fileDelete } = await import("../src/controllers/file.controller.js");
  const attachmentName = "pending_1.enc";
  const file = { chunksMetadata: [{ pendingName: attachmentName }] };
  const order = [];
  t.mock.method(File, "findOneAndUpdate", async () => file);
  t.mock.method(File, "updateOne", async (_, update) => {
    assert.equal(update.$pull.chunksMetadata.pendingName, attachmentName);
    order.push("checkpoint");
  });
  t.mock.method(File, "deleteOne", async () => { order.push("remove file"); return { deletedCount: 1 }; });
  const { Collection } = await import("discord.js");
  const originalUser = client.user;
  client.user = { id: "bot" };
  t.after(() => { client.user = originalUser; });
  let available = false;
  t.mock.method(client.channels, "fetch", async () => ({ messages: {
    fetch: async () => {
      if (!available) throw new Error("Channel unavailable");
      const attachments = new Collection([["attachment", { name: attachmentName }]]);
      return new Collection([["42", { id: "42", author: { id: "bot" }, attachments }]]);
    },
    delete: async id => order.push(id),
  } }));
  const res = { status(code) { this.code = code; return this; }, json() {} };
  const req = { userId: owner, body: { fileIds: [id] } };
  await fileDelete(req, res);
  assert.equal(res.code, 503);
  assert.deepEqual(order, []);
  available = true;
  await fileDelete(req, res);
  assert.deepEqual(order, ["42", "checkpoint", "remove file"]);
});

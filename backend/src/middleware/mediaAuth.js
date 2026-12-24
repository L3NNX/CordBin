import jwt from "jsonwebtoken";
import File from "../models/metaData.js";
import { verifyJWT, checkSession } from "./verifyJWT.js";

const audience = "cordbin-media";

export async function issueMediaTicket(req, res) {
  const { fileId, action } = req.params;
  if (!["preview", "download"].includes(action)) return res.sendStatus(400);
  const owned = await File.exists({ _id: fileId, ownerId: req.userId, status: "complete" });
  if (!owned) return res.sendStatus(404);
  const ticket = jwt.sign({ sub: req.userId, version: req.account.sessionVersion, fileId, action }, process.env.JWT_SECRET,
    { audience, expiresIn: "5m" });
  res.set("Cache-Control", "no-store").json({ ticket });
}

export function mediaAuth(action) {
  return (req, res, next) => {
    res.set({ "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" });
    if (!req.query.ticket) return verifyJWT(req, res, next);
    try {
      const claims = jwt.verify(req.query.ticket, process.env.JWT_SECRET, { audience });
      if (claims.fileId !== req.params.fileId || claims.action !== action || !claims.sub) return res.sendStatus(403);
      return checkSession(req, res, next, claims.sub, claims.version);
    } catch {
      res.sendStatus(401);
    }
  };
}

import { createHash, randomBytes } from "node:crypto";
import argon2 from "argon2";
import { z } from "zod";
import User from "../models/userData.js";
import EmailLink from "../models/emailLink.js";
import { sendAuthMail } from "../utils/authMail.js";
import { generateAccessToken } from "./auth.controller.js";

const email = z.string().trim().toLowerCase().max(254).pipe(z.email());
const password = z.string().min(15).max(128);
const credentials = z.object({ email, password });
const finish = z.object({
  token: z.string().regex(/^[a-f0-9]{64}$/),
  password,
  name: z.string().trim().min(1).max(80).optional(),
});
const digest = token => createHash("sha256").update(token).digest("hex");
const hash = value => argon2.hash(value, { type: argon2.argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1 });
const dummyHash = hash(randomBytes(32));
const invalidLink = res => res.status(400).json({ message: "Invalid or expired link. Request a new email." });

export async function requestLink(req, res) {
  const parsed = email.safeParse(req.body?.email);
  if (!parsed.success) return res.status(400).json({ message: "Enter a valid email address." });
  const address = parsed.data;
  const user = await User.findOne({ email: address });
  const token = randomBytes(32).toString("hex");
  await EmailLink.create({
    _id: digest(token), email: address, userId: user?._id,
    version: user?.sessionVersion ?? 0, expiresAt: new Date(Date.now() + 900000),
  });
  try {
    await sendAuthMail(address, token, Boolean(user));
    res.sendStatus(202);
  } catch {
    await EmailLink.deleteOne({ _id: digest(token) });
    res.status(503).json({ message: "Email delivery failed. Try again later or use Google." });
  }
}

export async function finishLink(req, res) {
  const parsed = finish.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: "Check your link and use a password of 15–128 characters." });
  const { token, password, name } = parsed.data;
  const link = await EmailLink.findOne({ _id: digest(token), expiresAt: { $gt: new Date() } });
  if (!link) return invalidLink(res);
  const passwordHash = await hash(password);
  // The unique email index and version check also reject concurrent submissions
  // and other outstanding links for the same account after a successful reset.
  if (link.userId) {
    const user = await User.findOneAndUpdate({
      _id: link.userId, email: link.email,
      sessionVersion: link.version || { $in: [0, null] },
    }, { $set: { passwordHash }, $inc: { sessionVersion: 1 } });
    if (!user) return invalidLink(res);
  } else {
    if (!name) return res.status(400).json({ message: "Enter your name." });
    try {
      await User.create({ email: link.email, name, passwordHash, authProvider: "email" });
    } catch (error) {
      if (error.code === 11000) return invalidLink(res);
      throw error;
    }
  }
  res.sendStatus(204);
}

export async function login(req, res) {
  const parsed = credentials.safeParse(req.body);
  const denied = () => res.status(401).json({ message: "Incorrect email or password." });
  if (!parsed.success) return denied();
  const user = await User.findOne({ email: parsed.data.email }).select("+passwordHash");
  const valid = await argon2.verify(user?.passwordHash || await dummyHash, parsed.data.password);
  if (!valid || !user?.passwordHash) return denied();
  res.set("Cache-Control", "no-store").json({ accessToken: generateAccessToken(user) });
}

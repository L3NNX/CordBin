import User from "../models/userData.js";
import jwt from "jsonwebtoken";

export const verifyJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.split(" ")[1]
    : null;
  if (!token) {
    return res.status(401).json({ message: "No token provided" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (typeof decoded.userId !== "string" || !decoded.userId || decoded.aud) return res.status(403).json({ message: "Invalid session" });
    return checkSession(req, res, next, decoded.userId, decoded.version);
  } catch (error) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
};
export async function checkSession(req, res, next, userId, version = 0) {
  try {
    const account = await User.findById(userId);
    if (!account || (account.sessionVersion ?? 0) !== version) {
      return res.status(401).json({ message: "Please sign in again." });
    }
    req.userId = userId;
    req.account = account;
    next();
  } catch {
    res.sendStatus(503);
  }
}

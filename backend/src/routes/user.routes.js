import { rateLimit } from "express-rate-limit";
import { login, requestLink, finishLink } from "../controllers/emailAuth.js";
import { Router } from "express";
import {
  googleAuthCallback,
  googleAuthRedirect,
  verifyUser,
  logout,
} from "../controllers/auth.controller.js";
import { verifyJWT } from "../middleware/verifyJWT.js";

const router = Router();

const limit = (max, keyGenerator) => rateLimit({
  windowMs: 15 * 60 * 1000, limit: max, keyGenerator,
  standardHeaders: true, legacyHeaders: false,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});
const byEmail = req => typeof req.body?.email === "string"
  ? req.body.email.trim().toLowerCase().slice(0, 254) : "invalid";
router.post("/email/request", limit(10), limit(3, byEmail), requestLink);
router.post("/email/finish", limit(15), finishLink);
router.post("/email/login", limit(30), limit(10, byEmail), login);
router.use("/email", (error, req, res, next) => {
  console.error("Email authentication failed", error.name);
  res.status(503).json({ message: "Authentication unavailable. Try again later." });
});

router.get("/google/redirect", googleAuthRedirect);
router.get("/google/callback", googleAuthCallback);
router.get("/verify", verifyJWT, verifyUser);
router.post("/logout", verifyJWT, logout);

export default router;
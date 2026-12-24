import axios from "axios";
import jwt from "jsonwebtoken";
import User from "../models/userData.js";

export const generateAccessToken = (user) =>
  jwt.sign({ userId: String(user._id), version: user.sessionVersion ?? 0 }, process.env.JWT_SECRET, { expiresIn: "7d" });

export const googleAuthRedirect = (req, res) => {
  const googleClientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_CALLBACK_URL;
  const scope = [
    "https://www.googleapis.com/auth/userinfo.profile",
    "https://www.googleapis.com/auth/userinfo.email",
  ].join(" ");
  const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?response_type=code&client_id=${googleClientId}&redirect_uri=${redirectUri}&scope=${scope}&access_type=offline&prompt=consent&include_granted_scopes=true`;
  res.redirect(authUrl);
};

export const googleAuthCallback = async (req, res) => {
  const authCode = req.query.code;
  try {
    const tokenRes = await axios.post(
      "https://oauth2.googleapis.com/token",
      {
        code: authCode,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_CALLBACK_URL,
        grant_type: "authorization_code",
      },
      { headers: { "Content-Type": "application/json" } }
    );

    const { access_token } = tokenRes.data;

    const userInfoRes = await axios.get(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      { headers: { Authorization: `Bearer ${access_token}` } }
    );

    const userInfo = userInfoRes.data;
    const { user } = await createOAuthUser(userInfo);

    const accessTokenJWT = generateAccessToken(user);

    const redirectUrl = `${process.env.FRONTEND_URL}/oauth-success#accessToken=${accessTokenJWT}`;
    res.redirect(302, redirectUrl);
  } catch {
    res.redirect(302, process.env.FRONTEND_URL + "/oauth-success");
  }
};

export const createOAuthUser = async (profile) => {
  if (!profile.email || profile.verified_email !== true) throw new Error("Unverified email");
  const email = profile.email.trim().toLowerCase();
  let user = await User.findOne({ email });
  // Google may no longer control third-party addresses verified in the past.
  if (user?.authProvider === "email" && !email.endsWith("@gmail.com") && !profile.hd) {
    throw new Error("Use email sign-in");
  }
  if (!user) {
    user = await User.create({
      name: profile.name || email,
      email,
      authProvider: "google",
      profilePicture: profile.picture,
    });
  }
  return { user };
};

export const verifyUser = (req, res) => {
  const { _id, name, email, profilePicture, authProvider } = req.account;
  res.json({ user: { _id, name, email, profilePicture, authProvider } });
};

export const logout = async (req, res) => {
  try {
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};
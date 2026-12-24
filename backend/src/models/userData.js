import { Schema, model } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  authProvider: { type: String, required: true },
  passwordHash: { type: String, select: false },
  sessionVersion: { type: Number, default: 0 },
  profilePicture: { type: String },
});

const User = model("User", userSchema);
export default User;
import { Schema, model } from "mongoose";

// Only the email recipient gets the raw token. MongoDB expires abandoned links.
export default model("EmailLink", new Schema({
  _id: String,
  email: { type: String, required: true },
  userId: Schema.Types.ObjectId,
  version: Number,
  expiresAt: { type: Date, required: true, expires: 0 },
}));

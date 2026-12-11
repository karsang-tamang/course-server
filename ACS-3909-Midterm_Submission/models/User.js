const mongoose = require("mongoose");
const crypto = require("crypto");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    minlength: 3,
    maxlength: 40,
    match: [/^[a-z0-9_-]+$/, "Username may only contain letters, numbers, underscores, and hyphens."]
  },
  group: {
    type: String,
    required: true,
    enum: ["fan", "admin"],
    default: "fan"
  },
  passwordHash: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

userSchema.statics.hashPassword = function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(plainPassword, salt, 64).toString("hex");
  return `${salt}:${derived}`;
};

userSchema.methods.verifyPassword = function verifyPassword(plainPassword) {
  const parts = (this.passwordHash || "").split(":");
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const derivedBuf = crypto.scryptSync(plainPassword, salt, 64);
  const originalBuf = Buffer.from(originalHex, "hex");
  if (derivedBuf.length !== originalBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, originalBuf);
};

module.exports = mongoose.model("User", userSchema);
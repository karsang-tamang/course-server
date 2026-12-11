const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema({
  username: { type: String, required: true, trim: true, minlength: 1, maxlength: 80 },
  comment: { type: String, required: true, trim: true, minlength: 1, maxlength: 1000 },
  b2FileName: { type: String, trim: true, maxlength: 200 },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Feedback", feedbackSchema);
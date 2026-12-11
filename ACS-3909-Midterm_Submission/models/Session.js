const mongoose = require("mongoose");

const sessionSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  session: { type: String, required: true },
  expires: { type: Date, required: true, index: { expires: 0 } }
});

module.exports = mongoose.model("Session", sessionSchema);
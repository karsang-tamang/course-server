const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true, trim: true, maxlength: 50 },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  number: { type: Number, required: true, min: 1, max: 99 },
  nationality: { type: String, required: true, trim: true, maxlength: 60 },
  position: {
    type: String,
    required: true,
    enum: ["Goalkeeper", "Defender", "Midfielder", "Forward"]
  },
  age: { type: Number, min: 15, max: 50 },
  height: { type: String, trim: true, maxlength: 20 },
  description: { type: String, trim: true, maxlength: 500 },
  image: { type: String, required: true, trim: true, maxlength: 200 }
});

module.exports = mongoose.model("Player", playerSchema);
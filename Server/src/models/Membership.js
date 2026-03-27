const mongoose = require("mongoose");

const membershipSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    maxBooks: { type: Number, required: true, min: 1, default: 2 },
    maxMovies: { type: Number, required: true, min: 0, default: 1 },
    issueDays: { type: Number, required: true, min: 1, default: 14 },
    finePerDay: { type: Number, required: true, min: 0, default: 10 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Membership", membershipSchema);

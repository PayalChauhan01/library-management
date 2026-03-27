const mongoose = require("mongoose");
const { ITEM_TYPES } = require("../utils/constants");

const itemSchema = new mongoose.Schema(
  {
    serialNo: { type: String, required: true, unique: true, trim: true },
    title: { type: String, required: true, trim: true },
    author: { type: String, trim: true },
    category: { type: String, trim: true },
    type: { type: String, enum: Object.values(ITEM_TYPES), default: ITEM_TYPES.BOOK },
    procurementDate: { type: Date },
    cost: { type: Number, min: 0, default: 0 },
    rackNo: { type: String, trim: true },
    totalCopies: { type: Number, min: 1, default: 1 },
    availableCopies: { type: Number, min: 0, default: 1 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Item", itemSchema);

const mongoose = require("mongoose");
const { ISSUE_STATUS } = require("../utils/constants");

const issueSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: "Item", required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    issueDate: { type: Date, default: Date.now },
    dueDate: { type: Date, required: true },
    returnDate: { type: Date },
    status: { type: String, enum: Object.values(ISSUE_STATUS), default: ISSUE_STATUS.ACTIVE },
    fineAmount: { type: Number, min: 0, default: 0 },
    finePaid: { type: Number, min: 0, default: 0 },
    notes: { type: String, trim: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Issue", issueSchema);

const mongoose = require("mongoose");

const analysisProgressSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  step: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true,
  },
});

module.exports = mongoose.model("AnalysisProgress", analysisProgressSchema);

const mongoose = require("mongoose");

const analysisProgressSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  step: { type: Number, default: 0 },
  expiresAt: { type: Date, expires: 0 },
});

module.exports = mongoose.model("AnalysisProgress", analysisProgressSchema);
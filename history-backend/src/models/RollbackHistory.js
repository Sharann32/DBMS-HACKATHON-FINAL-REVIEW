const mongoose = require("mongoose");

const rollbackHistorySchema = new mongoose.Schema({
  userId: { type: Number, required: true, index: true },
  snapshotVersion: { type: Number, required: true },
  rollbackAt: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model("RollbackHistory", rollbackHistorySchema);

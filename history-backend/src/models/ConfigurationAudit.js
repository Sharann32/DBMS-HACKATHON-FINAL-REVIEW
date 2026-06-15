const mongoose = require("mongoose");

const configurationAuditSchema = new mongoose.Schema({
  adminId: { type: Number, required: true, index: true },
  settingKey: { type: String, required: true },
  oldValue: { type: mongoose.Schema.Types.Mixed },
  newValue: { type: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now, index: true }
});

module.exports = mongoose.model("ConfigurationAudit", configurationAuditSchema);

const SettingsHistory = require("../models/SettingsHistory");
const ConfigurationAudit = require("../models/ConfigurationAudit");
const VersionSnapshot = require("../models/VersionSnapshot");
const RollbackHistory = require("../models/RollbackHistory");

// --- Settings History ---
exports.createSettingsHistory = async (req, res) => {
  try {
    const { userId, settingKey, oldValue, newValue } = req.body;
    const log = new SettingsHistory({ userId, settingKey, oldValue, newValue });
    await log.save();
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

exports.getSettingsHistory = async (req, res) => {
  try {
    const { userId } = req.params;
    // Auth Check
    if (req.user.role !== "ROLE_ADMIN" && req.user.userId !== parseInt(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const history = await SettingsHistory.find({ userId: parseInt(userId) }).sort({ timestamp: -1 });
    res.status(200).json(history);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// --- Configuration Audit (Admin Only) ---
exports.createAudit = async (req, res) => {
  try {
    const { adminId, settingKey, oldValue, newValue } = req.body;
    const log = new ConfigurationAudit({ adminId, settingKey, oldValue, newValue });
    await log.save();
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getAudit = async (req, res) => {
  try {
    const audit = await ConfigurationAudit.find().sort({ timestamp: -1 });
    res.status(200).json(audit);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// --- Version Snapshots ---
exports.createSnapshot = async (req, res) => {
  try {
    const { userId, snapshot } = req.body;
    const lastSnap = await VersionSnapshot.findOne({ userId }).sort({ version: -1 });
    const version = lastSnap ? lastSnap.version + 1 : 1;
    
    const newSnap = new VersionSnapshot({ userId, version, snapshot });
    await newSnap.save();
    res.status(201).json(newSnap);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

exports.getSnapshots = async (req, res) => {
  try {
    const { userId } = req.params;
    if (req.user.role !== "ROLE_ADMIN" && req.user.userId !== parseInt(userId)) {
      return res.status(403).json({ message: "Forbidden" });
    }
    const snaps = await VersionSnapshot.find({ userId: parseInt(userId) }).sort({ version: -1 });
    res.status(200).json(snaps);
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// --- Rollback ---
exports.rollbackSnapshot = async (req, res) => {
  try {
    const { snapshotId } = req.params;
    const snap = await VersionSnapshot.findById(snapshotId);
    if (!snap) return res.status(404).json({ message: "Snapshot not found" });

    if (req.user.role !== "ROLE_ADMIN" && req.user.userId !== snap.userId) {
      return res.status(403).json({ message: "Forbidden" });
    }

    const log = new RollbackHistory({ userId: snap.userId, snapshotVersion: snap.version });
    await log.save();

    // The actual application of the rollback must be handled by the frontend/backend, 
    // Node.js only tracks that a rollback was requested and returns the snapshot.
    res.status(200).json({ message: "Rollback approved", snapshot: snap.snapshot });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

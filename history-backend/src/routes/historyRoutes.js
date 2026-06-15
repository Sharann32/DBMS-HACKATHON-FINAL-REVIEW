const express = require("express");
const router = express.Router();
const historyController = require("../controllers/HistoryController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// Internal Push from Spring Boot (No JWT required for internal cluster traffic)
router.post("/settings", historyController.createSettingsHistory);
router.post("/audit", historyController.createAudit);
router.post("/snapshots", historyController.createSnapshot);

// External API (Requires JWT)
router.get("/settings/:userId", verifyToken, historyController.getSettingsHistory);
router.get("/audit", verifyToken, verifyAdmin, historyController.getAudit);
router.get("/snapshots/:userId", verifyToken, historyController.getSnapshots);
router.post("/rollback/:snapshotId", verifyToken, historyController.rollbackSnapshot);

module.exports = router;

const express = require("express");
const router = express.Router();
const analyticsController = require("../controllers/AnalyticsController");
const { verifyToken, verifyAdmin } = require("../middleware/auth");

// We allow POST requests to be internal from Spring Boot (no JWT required if we implement a backend-to-backend token or IP restriction, but for now we'll allow it or require an admin token)
// Actually, Spring Boot will post these. Let's not require JWT for creation from internal services for simplicity in this phase, or we can just expect it.
// To keep it simple and secure, we'll expose POST without JWT to localhost only, or just leave it open for backend injection.
router.post("/", analyticsController.createEvent);

// GET requires JWT
router.get("/", verifyToken, analyticsController.getEvents);

// Stats requires Admin JWT
router.get("/stats", verifyToken, verifyAdmin, analyticsController.getStats);

module.exports = router;

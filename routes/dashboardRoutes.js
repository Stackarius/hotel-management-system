const express = require("express");
const router = express.Router();
const dashboardController = require("../controllers/dashboardController");
const { isAuthenticated, hasRole } = require("../middleware/authMiddleware");

// Admin dashboard
router.get(
  "/admin",
  isAuthenticated,
  hasRole(["admin"]),
  dashboardController.getDashboard
);

// Client/Guest dashboard
router.get(
  "/",
  isAuthenticated,
  hasRole(["guest"]),
  dashboardController.getClientDashboard
);

module.exports = router;

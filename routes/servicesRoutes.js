const express = require("express");
const router = express.Router();

// GET /services
router.get("/", (req, res) => {
  res.render("pages/services", { user: req.session?.user || null });
});

module.exports = router;

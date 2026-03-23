const express = require("express");
const router = express.Router();

// GET /about
router.get("/", (req, res) => {
  res.render("pages/about", { user: req.session?.user || null });
});

module.exports = router;

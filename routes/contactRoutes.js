const express = require("express");
const router = express.Router();

// GET /contact
router.get("/", (req, res) => {
  res.render("pages/contact", { user: req.session?.user || null });
});

module.exports = router;

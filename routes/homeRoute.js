const express = require("express");
const router = express.Router();

// GET / (Home page)
router.get("/", (req, res) => {
  const bookingSuccess = req.query.booking === "success";
  res.render("pages/home", { title: "Home", bookingSuccess });
});

module.exports = router;

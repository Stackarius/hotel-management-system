const express = require("express");
const router = express.Router();
const guestController = require("../controllers/guestController");

router.get("/", guestController.getGuests);
router.post("/create", guestController.addGuest);

module.exports = router;

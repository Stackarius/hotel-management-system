const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { isAuthenticated } = require("../middleware/authMiddleware");

// GET /client-booking - show booking form (authenticated users only)
router.get("/", isAuthenticated, async (req, res) => {
  const user = req.session.user;
  try {
    const [rooms] = await db.promise().query(`SELECT * FROM rooms`);

    res.render("pages/client-booking", {
      rooms,
      user: {
        user,
      },
    });
  } catch (err) {
    console.error(err);
    res.send("Error loading booking page");
  }
});

// POST /client-booking/create - submit client booking
router.post("/create", async (req, res) => {
  const {
    name,
    email,
    phone,
    room_id,
    checkin_date,
    checkout_date,
    number_of_guests,
    special_requests,
  } = req.body;

  try {
    // Get room price
    const [roomData] = await db
      .promise()
      .query("SELECT price FROM rooms WHERE id = ?", [room_id]);

    if (roomData.length === 0) {
      return res.status(400).send("Room not found");
    }

    const roomPrice = roomData[0].price;
    const checkIn = new Date(checkin_date);
    const checkOut = new Date(checkout_date);
    const numberOfNights = Math.ceil(
      (checkOut - checkIn) / (1000 * 60 * 60 * 24)
    );
    const totalAmount = roomPrice * numberOfNights;

    // Check if guest exists, if not create one
    const [existingGuests] = await db
      .promise()
      .query("SELECT id FROM guests WHERE email = ?", [email]);

    let guestId;
    if (existingGuests.length > 0) {
      guestId = existingGuests[0].id;
    } else {
      const [result] = await db
        .promise()
        .query("INSERT INTO guests (name, email, phone) VALUES (?, ?, ?)", [
          name,
          email,
          phone,
        ]);
      guestId = result.insertId;
    }

    // Create booking with total_amount
    await db
      .promise()
      .query(
        "INSERT INTO bookings (guest_id, room_id, check_in, check_out, total_amount) VALUES (?, ?, ?, ?, ?)",
        [guestId, room_id, checkin_date, checkout_date, totalAmount]
      );

    res.redirect("/success");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error creating booking. Please try again.");
  }
});

module.exports = router;

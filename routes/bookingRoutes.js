const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { isAuthenticated, hasRole } = require("../middleware/authMiddleware");

// GET /bookings - show all bookings (admin only)
router.get("/", isAuthenticated, hasRole(["admin"]), async (req, res) => {
  try {
    const [bookings] = await db.promise().query(`
      SELECT b.id, g.name as guest_name, r.room_number, b.check_in, b.check_out
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      JOIN rooms r ON b.room_id = r.id
    `);

    const [guests] = await db.promise().query(`SELECT * FROM guests`);
    const [rooms] = await db.promise().query(`SELECT * FROM rooms`);

    res.render("pages/bookings", {
      bookings,
      guests,
      rooms,
      currentPage: "bookings",
    });
  } catch (err) {
    console.error(err);
    res.render("pages/bookings", {
      bookings: [],
      guests: [],
      rooms: [],
      currentPage: "bookings",
    });
    res.send("Error fetching bookings");
  }
});

// POST /bookings/create - add a new booking
router.post(
  "/create",
  isAuthenticated,
  hasRole(["admin"]),
  async (req, res) => {
    const { guest_id, room_id, checkin_date, checkout_date } = req.body;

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
        (checkOut - checkIn) / (1000 * 60 * 60 * 24),
      );
      const totalAmount = roomPrice * numberOfNights;

      await db
        .promise()
        .query(
          "INSERT INTO bookings(guest_id, room_id, check_in, check_out, total_amount) VALUES (?,?,?,?,?)",
          [guest_id, room_id, checkin_date, checkout_date, totalAmount],
        );
      res.redirect("/bookings");
    } catch (err) {
      console.error(err);
      res.send("Error creating booking");
    }
  },
);

// EDIT BOOKING
router.put("/:id", isAuthenticated, async (req, res) => {
  const { booking_id, guest_id, room_id, checkin_date, checkout_date } =
    req.body;
  if (!booking_id || !guest_id || !room_id || !checkin_date || !checkout_date)
    return res.status(404).send("All fields are required!");
  try {
    // get room price
    const [roomData] = await db
      .promise()
      .query("SELECT price FROM rooms WHERE id=?", [room_id]);

    if (roomData.length === 0) {
      return res.status(400).send("Room not found");
    }

    const roomPrice = roomData[0].price;
    const newCheckIn = new Date(checkin_date);
    const newCheckOut = new Date(checkout_date);
    const num_of_nights = Math.ceil(
      (newCheckOut - newCheckIn) / (1000 * 60 * 60 * 24),
    );
    const totalAmount = roomPrice * num_of_nights;
    const [updatedResult] = await db
      .promise()
      .query(
        "UPDATE bookings SET room_id=?, check_in=?, check_out =?, total_amount =? WHERE id=? AND guest_id=?",
        [room_id, newCheckIn, newCheckOut, totalAmount, booking_id, guest_id],
      );

    if (updatedResult.length === 0)
      return res.send("Error updating booking details");

    return res.status(200).send("Booking updated successfully");
  } catch (err) {
    console.log(err);
    res.send("Error editing booking");
  }
});

// DELETE BOOKING

router.delete("/:id", isAuthenticated,  async (req, res) => {
  const { id } = req.body;
  if (!id) {
    return res.json({
      message: "Booking id is required",
      status: 404,
    });
  }
  try {
    const [roomData] = await db
      .promise()
      .query("SELECT * FROM bookings WHERE id = ?", [id]);

    if (roomData.length === 0) {
      return res.status(400).send("Booking not found");
    }
    // delete the booking
    const result = await db
      .promise()
      .query("DELETE FROM bookings WHERE id=?", [id]);
    console.log(result);
  } catch (error) {
    res.send("Error deleting booking");
  }
});

module.exports = router;

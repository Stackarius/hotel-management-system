const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { isAuthenticated, hasRole } = require("../middleware/authMiddleware");

// GET /calendar - Room availability calendar
router.get("/", isAuthenticated, hasRole(["admin"]), async (req, res) => {
  try {
    const month = req.query.month
      ? parseInt(req.query.month)
      : new Date().getMonth() + 1;
    const year = req.query.year
      ? parseInt(req.query.year)
      : new Date().getFullYear();

    // Get all rooms
    const [rooms] = await db
      .promise()
      .query("SELECT * FROM rooms ORDER BY room_number");

    // Get bookings for the month
    const [bookings] = await db.promise().query(
      `
      SELECT 
        b.room_id,
        DATE(b.check_in) as check_in,
        DATE(b.check_out) as check_out,
        g.name as guest_name,
        b.id as booking_id
      FROM bookings b
      JOIN guests g ON b.guest_id = g.id
      WHERE MONTH(b.check_in) = ? AND YEAR(b.check_in) = ?
        OR MONTH(b.check_out) = ? AND YEAR(b.check_out) = ?
      ORDER BY b.check_in
    `,
      [month, year, month, year]
    );

    // Get room statistics for the month
    const [roomStats] = await db.promise().query(
      `
      SELECT 
        r.id,
        r.room_number,
        COUNT(b.id) as bookings,
        ROUND(COUNT(b.id) * 100.0 / DAY(LAST_DAY(DATE(CONCAT(?, '-', LPAD(?, 2, '0'), '-01')))), 1) as occupancy
      FROM rooms r
      LEFT JOIN bookings b ON r.id = b.room_id 
        AND MONTH(b.check_in) = ? AND YEAR(b.check_in) = ?
      GROUP BY r.id, r.room_number
      ORDER BY r.room_number
    `,
      [year, month, month, year]
    );

    // Calendar generation
    const daysInMonth = new Date(year, month, 0).getDate();
    const firstDay = new Date(year, month - 1, 1).getDay();
    const calendarDays = [];

    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
      calendarDays.push(null);
    }

    // Add days of month
    for (let i = 1; i <= daysInMonth; i++) {
      calendarDays.push(i);
    }

    const monthName = new Date(year, month - 1).toLocaleString("default", {
      month: "long",
      year: "numeric",
    });

    res.render("pages/calendar", {
      rooms,
      bookings,
      roomStats,
      calendarDays,
      daysInMonth,
      month,
      year,
      monthName,
      currentPage: "calendar",
    });
  } catch (err) {
    console.error(err);
    res.send("Error loading calendar");
  }
});

module.exports = router;

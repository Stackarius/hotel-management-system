const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { isAuthenticated, hasRole } = require("../middleware/authMiddleware");

// GET /analytics - Main analytics dashboard
router.get("/", isAuthenticated, hasRole(["admin"]), async (req, res) => {
  try {
    // Revenue metrics
    const [revenueData] = await db.promise().query(`
      SELECT 
        DATE_FORMAT(DATE(check_in), '%Y-%m') as month,
        COUNT(*) as bookings,
        SUM(COALESCE(total_amount, 0)) as revenue
      FROM bookings
      GROUP BY DATE_FORMAT(DATE(check_in), '%Y-%m')
      ORDER BY month DESC
      LIMIT 12
    `);

    // Occupancy rate
    const [occupancyData] = await db.promise().query(`
      SELECT 
        ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM rooms), 2) as occupancy_rate,
        COUNT(*) as booked_rooms,
        (SELECT COUNT(*) FROM rooms) as total_rooms
      FROM bookings
      WHERE check_out > NOW() AND check_in <= NOW()
    `);

    // Top performing rooms
    const [topRooms] = await db.promise().query(`
      SELECT 
        r.room_number,
        r.type,
        COUNT(b.id) as booking_count,
        SUM(COALESCE(b.total_amount, 0)) as revenue
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      GROUP BY r.id, r.room_number, r.type
      ORDER BY revenue DESC
      LIMIT 5
    `);

    // Guest statistics
    const [guestStats] = await db.promise().query(`
      SELECT 
        COUNT(DISTINCT guest_id) as total_guests,
        COUNT(*) as total_bookings,
        ROUND(AVG(DATEDIFF(check_out, check_in)), 1) as avg_stay_length
      FROM bookings
    `);

    // Average booking value
    const [bookingValue] = await db.promise().query(`
      SELECT 
        ROUND(AVG(COALESCE(total_amount, 0)), 2) as avg_booking_value,
        MAX(COALESCE(total_amount, 0)) as max_booking,
        MIN(COALESCE(total_amount, 0)) as min_booking
      FROM bookings
    `);

    // Monthly comparison
    const [monthlyComparison] = await db.promise().query(`
      SELECT 
        DATE_FORMAT(DATE(check_in), '%B') as month,
        YEAR(check_in) as year,
        COUNT(*) as bookings,
        SUM(COALESCE(total_amount, 0)) as revenue
      FROM bookings
      WHERE YEAR(check_in) = YEAR(CURDATE())
      GROUP BY MONTH(check_in), DATE_FORMAT(DATE(check_in), '%B'), YEAR(check_in)
      ORDER BY MONTH(check_in)
    `);

    res.render("pages/analytics", {
      revenueData,
      occupancyData: occupancyData[0] || {},
      topRooms,
      guestStats: guestStats[0] || {},
      bookingValue: bookingValue[0] || {},
      monthlyComparison,
      currentPage: "analytics",
    });
  } catch (err) {
    console.error(err);
    res.send("Error loading analytics");
  }
});

module.exports = router;

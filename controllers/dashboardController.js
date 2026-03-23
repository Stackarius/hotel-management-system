import db from "../config/db.js";

const query = (sql, values = []) => {
  return new Promise((resolve, reject) => {
    db.query(sql, values, (err, results) => {
      if (err) reject(err);
      resolve(results);
    });
  });
};

export async function getClientDashboard(req, res) {
  try {
    const userId = req.session.user.id;

    // Get user's booking count
    const [bookingsResult] = await query(
      "SELECT COUNT(*) AS total_bookings FROM bookings WHERE guest_id=?",
      [userId]
    );

    // Get total available rooms
    const [totalRoomsResult] = await query(
      "SELECT COUNT(*) AS total_rooms FROM rooms"
    );

    // Get booked rooms count
    const [bookedRoomsResult] = await query(
      "SELECT COUNT(*) AS booked_rooms FROM rooms WHERE status='booked'"
    );

    // Calculate available rooms
    const availableRooms = totalRoomsResult.total_rooms - bookedRoomsResult.booked_rooms;

    // Get user's recent bookings
    const recentBookings = await query(
      "SELECT b.id, r.room_number, b.check_in, b.check_out, b.total_amount FROM bookings b JOIN rooms r ON b.room_id=r.id WHERE b.guest_id=? ORDER BY b.id DESC LIMIT 5",
      [userId]
    );

    // Get user's total spending
    const [spendingResult] = await query(
      "SELECT SUM(total_amount) as total_spending FROM bookings WHERE guest_id=?",
      [userId]
    );

    const stats = {
      total_bookings: bookingsResult.total_bookings,
      total_rooms: totalRoomsResult.total_rooms,
      booked_rooms: bookedRoomsResult.booked_rooms,
      available_rooms: availableRooms,
      total_spending: parseFloat(spendingResult.total_spending) || 0,
    };

    res.render("pages/client-dashboard", {
      user: req.session?.user,
      stats,
      recent: recentBookings,
      currentPage: "client-dashboard",
    });
  } catch (error) {
    console.error("Error fetching client dashboard:", error);
    res.status(500).render("pages/500", {
      message: "Error loading dashboard",
    });
  }
}

export async function getDashboard(req, res) {
  try {
    const [roomsResult] = await query(
      "SELECT COUNT(*) AS total_rooms FROM rooms"
    );

    const [bookedRoomsResult] = await query(
      "SELECT COUNT(*) AS booked_rooms FROM rooms WHERE status='booked'"
    );

    const [guestsResult] = await query(
      "SELECT COUNT(*) AS total_guests FROM guests"
    );

    const [revenueResult] = await query(
      "SELECT SUM(total_amount) as revenue FROM bookings"
    );

    const recentBookings = await query(
      "SELECT b.id, g.name, r.room_number, b.check_in, b.check_out, b.total_amount FROM bookings b JOIN rooms r ON b.room_id=r.id JOIN guests g ON b.guest_id=g.id ORDER BY b.id DESC LIMIT 6"
    );

    const stats = {
      total_rooms: roomsResult.total_rooms,
      booked_rooms: bookedRoomsResult.booked_rooms,
      available_rooms: roomsResult.total_rooms - bookedRoomsResult.booked_rooms,
      total_guests: guestsResult.total_guests,
      revenue: parseFloat(revenueResult.revenue) || 0,
    };

    res.render("pages/dashboard", {
      stats,
      recent: recentBookings,
      currentPage: "dashboard",
    });
  } catch (error) {
    console.error("Error fetching admin dashboard:", error);
    res.status(500).render("pages/500", {
      message: "Error loading dashboard",
    });
  }
}

export function checkoutBooking(req, res) {
  const bookingId = req.params.id;

  db.query(
    "SELECT room_id FROM bookings WHERE id=? AND status='active'",
    [bookingId],
    (err, result) => {
      if (err) throw err;

      if (result.length === 0) {
        return res.send("Booking not found or already checked out.");
      }

      const roomId = result[0].room_id;

      // Mark booking completed
      db.query(
        "UPDATE bookings SET status='completed' WHERE id=?",
        [bookingId],
        (err) => {
          if (err) throw err;

          // Free room
          db.query(
            "UPDATE rooms SET status='available' WHERE id=?",
            [roomId],
            (err) => {
              if (err) throw err;

              res.redirect("/bookings");
            }
          );
        }
      );
    }
  );
}

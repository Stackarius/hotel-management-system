// controllers/roomController.js
const db = require("../config/db");

exports.getRooms = (req, res) => {
  db.query("SELECT * FROM rooms", (err, rooms) => {
    if (err) throw err;
    res.render("pages/rooms", { rooms, currentPage: "rooms" });
  });
};

exports.addRoom = (req, res) => {
  const { room_number, type, price } = req.body;
  db.query(
    "INSERT INTO rooms(room_number, type, price) VALUES(?,?,?)",
    [room_number, type, price],
    (err) => {
      if (err) throw err;
      res.redirect("/rooms");
    }
  );
};

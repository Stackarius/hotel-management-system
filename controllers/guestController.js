const db = require("../config/db");

exports.getGuests = (req, res) => {
  db.query("SELECT * FROM guests", (err, guests) => {
    if (err) throw err;
    res.render("pages/guests", { guests, currentPage: "guests" });
  });
};

exports.addGuest = (req, res) => {
  const { name, phone, email } = req.body;
  db.query(
    "INSERT INTO guests(name, phone, email) VALUES(?,?,?)",
    [name, phone, email],
    (err) => {
      if (err) throw err;
      res.redirect("/guests");
    }
  );
};

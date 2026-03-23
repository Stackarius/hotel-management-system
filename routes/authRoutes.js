const express = require("express");
const router = express.Router();
const db = require("../config/db");
const bcrypt = require("bcrypt");
const {
  isAuthenticated,
  isNotAuthenticated,
} = require("../middleware/authMiddleware");

// GET /register
router.get("/register", isNotAuthenticated, (req, res) => {
  res.render("pages/register", { message: "" });
});

// POST /register
router.post("/register", isNotAuthenticated, async (req, res) => {
  const { name, email, password, confirmPassword, role } = req.body;

  let finalRole = "admin";

  if (req.user?.role === "admin" && role) {
    finalRole = role;
  }
  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return res.render("pages/register", { message: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.render("pages/register", { message: "Passwords do not match" });
  }

  if (password.length < 6) {
    return res.render("pages/register", {
      message: "Password must be at least 6 characters",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db
      .promise()
      .query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, "guest"]
      );

    res.render("pages/register", {
      message: "Registration successful! Please log in.",
    });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.render("pages/register", {
        message: "Email already registered",
      });
    }
    res.render("pages/register", { message: "Error registering user" });
  }
});

router.get("/register/admin", isNotAuthenticated, (req, res) => {
  res.render("pages/admin-register", {message: ""})
})

// POST /register/admin
router.post('/register/admin', async (req, res) => {
  const { name, email, password, confirmPassword, role } = req.body;

  let finalRole = "admin";

  if (req.user?.role === "admin" && role) {
    finalRole = role;
  }

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    return res.render("pages/admin-register", { message: "All fields are required" });
  }

  if (password !== confirmPassword) {
    return res.render("pages/admin-register", { message: "Passwords do not match" });
  }

  if (password.length < 6) {
    return res.render("pages/admin-register", {
      message: "Password must be at least 6 characters",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await db
      .promise()
      .query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, finalRole]
      );

    res.render("pages/admin-register", {
      message: "Registration successful! Please log in.",
    });
  } catch (err) {
    console.error(err);
    if (err.code === "ER_DUP_ENTRY") {
      return res.render("pages/admin-register", {
        message: "Email already registered",
      });
    }
    res.render("pages/admin-register", { message: "Error registering user" });
  }
})

// GET /login
router.get("/login", isNotAuthenticated, (req, res) => {
  res.render("pages/login", { message: "" });
});

// POST /login
router.post("/login", isNotAuthenticated, async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.render("pages/login", {
      message: "Email and password are required",
    });
  }

  try {
    const [rows] = await db
      .promise()
      .query("SELECT * FROM users WHERE email = ?", [email]);

    if (rows.length === 0) {
      return res.render("pages/login", {
        message: "Invalid email or password",
      });
    }

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.render("pages/login", {
        message: "Invalid email or password",
      });
    }

    // Set session
    const activeUser = (req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

    // Redirect based on role
    if (user.role === "admin") {
      res.redirect("/dashboard/admin");
    } else {
      res.redirect("/dashboard");
      return activeUser;
    }
  } catch (err) {
    console.error(err);
    res.render("pages/login", { message: "Error logging in" });
  }
});

// GET /logout
router.get("/logout", isAuthenticated, (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.send("Error logging out");
    }
    res.redirect("/auth/login?message=Logged out successfully");
  });
});

// GET /profile (view user profile)
router.get("/profile", isAuthenticated, (req, res) => {
  res.render("pages/profile", {
    user: req.session.user,
    currentPage: "/auth/profile",
  });
});

module.exports = router;

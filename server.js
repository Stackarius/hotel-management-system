const express = require("express");
const expressEjsLayouts = require("express-ejs-layouts");
const path = require("path");
const session = require("express-session");
const { isAuthenticated, hasRole } = require("./middleware/authMiddleware");
const dotenv = require("dotenv");

dotenv.config();
const app = express();

// Body parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static files
app.use(express.static(path.join(__dirname, "public")));

// EJS
app.use(expressEjsLayouts);
app.set("layout", "./layouts/main");
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// Middleware to set layout based on route
app.use((req, res, next) => {
  if (
    req.originalUrl.startsWith("/dashboard") ||
    req.originalUrl.startsWith("/bookings") ||
    req.originalUrl.startsWith("/rooms") ||
    req.originalUrl.startsWith("/guests") ||
    req.originalUrl.startsWith("/analytics") ||
    req.originalUrl.startsWith("/calendar") ||
    req.originalUrl.startsWith("/client-booking") ||
    req.originalUrl.startsWith("/client-dashboard") ||
    req.originalUrl.startsWith("/auth/profile")
  ) {
    res.locals.layout = "layouts/layout";
  } else {
    res.locals.layout = "layouts/main";
  }
  next();
});

// Sessions
app.use(
  session({
    secret: "secure-key",
    resave: false,
    saveUninitialized: false,
  })
);

// Make session available to all templates
app.use((req, res, next) => {
  res.locals.session = req.session;
  next();
});

// Routes
const homeRoute = require("./routes/homeRoute");
const authRoutes = require("./routes/authRoutes");
const guestRoutes = require("./routes/guestRoutes");
const roomRoutes = require("./routes/roomRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const clientBookingRoutes = require("./routes/clientBookingRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const aboutRoutes = require("./routes/aboutRoutes");
const contactRoutes = require("./routes/contactRoutes");
const servicesRoutes = require("./routes/servicesRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const calendarRoutes = require("./routes/calendarRoutes");

app.use("/", homeRoute);
app.use("/auth", authRoutes);
app.use("/guests", guestRoutes);
app.use("/rooms", roomRoutes);
app.use("/bookings", bookingRoutes);
app.use("/client-booking", clientBookingRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/about", aboutRoutes);
app.use("/contact", contactRoutes);
app.use("/services", servicesRoutes);
app.use("/analytics", analyticsRoutes);
app.use("/calendar", calendarRoutes);

app.get("/success", isAuthenticated, (req, res) => {
  res.render("pages/success");
});

app.listen(process.env.PORT, () => console.log(`Server running on port http://localhost:${process.env.PORT}`));

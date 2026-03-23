// Middleware to check if user is authenticated
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  res.redirect("/auth/login?message=Please log in first");
};

// Middleware to check user role
const hasRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.redirect("/auth/login");
    }

    if (allowedRoles.includes(req.session.user.role)) {
      return next();
    }

    // User doesn't have required role
    res.status(403).render("pages/403", {
      message: "Access denied. You don't have permission to view this page.",
    });
  };
};

// Middleware to check if user is not authenticated (for login/register pages)
const isNotAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return res.redirect("/dashboard");
  }
  next();
};

// Middleware to exempt specific routes from role checking
const hasRoleExcept = (allowedRoles, exemptedRoutes = []) => {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.redirect("/auth/login");
    }

    // Check if current route is exempted
    const isExempted = exemptedRoutes.some((route) => req.path.includes(route));
    if (isExempted) {
      return next();
    }

    // Check if user has required role
    if (allowedRoles.includes(req.session.user.role)) {
      return next();
    }

    // User doesn't have required role
    res.status(403).render("pages/403", {
      message: "Access denied. You don't have permission to view this page.",
    });
  };
};

module.exports = {
  isAuthenticated,
  hasRole,
  hasRoleExcept,
  isNotAuthenticated,
};

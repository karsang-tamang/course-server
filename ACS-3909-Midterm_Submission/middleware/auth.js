function requireAuth(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).render("error.njk", {
      statusCode: 401,
      heading: "Authentication Required",
      message: "Please sign in to access this page.",
      activePage: "login"
    });
  }
  return next();
}

function requireGroup(...allowedGroups) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).render("error.njk", {
        statusCode: 401,
        heading: "Authentication Required",
        message: "Please sign in first.",
        activePage: "login"
      });
    }
    if (!allowedGroups.includes(req.session.user.group)) {
      return res.status(403).render("error.njk", {
        statusCode: 403,
        heading: "Access Denied",
        message: `Requires user group: ${allowedGroups.join(" or ")}.`,
        activePage: "account"
      });
    }
    return next();
  };
}

module.exports = {
  requireAuth,
  requireGroup
};
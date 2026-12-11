const express = require("express");
const User = require("../models/User");

const router = express.Router();
const ALLOWED_GROUPS = new Set(["fan", "contributor"]);

router.get("/account", (req, res) => {
  res.render("account.njk", {
    activePage: "account",
    errorMessage: req.query.error || null,
    statusMessage: req.query.status || null
  });
});

router.get("/register", (req, res) => {
  res.render("register.njk", {
    activePage: "register",
    errorMessage: null,
    statusMessage: null,
    formUsername: "",
    formGroup: "fan"
  });
});

router.post("/register", async (req, res, next) => {
  const username = (req.body.username || "").trim().toLowerCase();
  const password = req.body.password || "";
  const confirmPassword = req.body.confirmPassword || "";
  const group = ALLOWED_GROUPS.has(req.body.group) ? req.body.group : "fan";

  try {
    if (!username || password.length < 6) {
      return res.status(400).render("register.njk", {
        activePage: "register",
        errorMessage: "Username is required and password must be at least 6 characters.",
        statusMessage: null,
        formUsername: username,
        formGroup: group
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).render("register.njk", {
        activePage: "register",
        errorMessage: "Passwords do not match.",
        statusMessage: null,
        formUsername: username,
        formGroup: group
      });
    }

    const existing = await User.findOne({ username }).lean();
    if (existing) {
      return res.status(409).render("register.njk", {
        activePage: "register",
        errorMessage: "That username is already registered.",
        statusMessage: null,
        formUsername: username,
        formGroup: group
      });
    }

    const passwordHash = User.hashPassword(password);
    const createdUser = await User.create({ username, group, passwordHash });

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = {
        id: createdUser._id.toString(),
        username: createdUser.username,
        group: createdUser.group
      };
      return res.redirect("/");
    });
  } catch (err) {
    if (err.name === "ValidationError") {
      return res.status(400).render("register.njk", {
        activePage: "register",
        errorMessage: err.message,
        statusMessage: null,
        formUsername: username,
        formGroup: group
      });
    }
    return next(err);
  }
});

router.get("/login", (req, res) => {
  res.render("login.njk", {
    activePage: "login",
    errorMessage: null,
    statusMessage: null,
    formUsername: ""
  });
});

router.post("/login", async (req, res, next) => {
  const username = (req.body.username || "").trim().toLowerCase();
  const password = req.body.password || "";

  try {
    if (!username || !password) {
      return res.status(400).render("login.njk", {
        activePage: "login",
        errorMessage: "Username and password are required.",
        statusMessage: null,
        formUsername: username
      });
    }

    const user = await User.findOne({ username });
    if (!user || !user.verifyPassword(password)) {
      return res.status(401).render("login.njk", {
        activePage: "login",
        errorMessage: "Invalid username or password.",
        statusMessage: null,
        formUsername: username
      });
    }

    req.session.regenerate((err) => {
      if (err) return next(err);
      req.session.user = {
        id: user._id.toString(),
        username: user.username,
        group: user.group
      };
      return res.redirect("/");
    });
  } catch (err) {
    return next(err);
  }
});

router.post("/logout", (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie("rmhub.sid");
    return res.redirect("/");
  });
});

module.exports = router;
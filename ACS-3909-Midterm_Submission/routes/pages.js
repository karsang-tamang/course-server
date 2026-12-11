const express = require("express");
const { uploadFile } = require("../storage/b2Storage");
const { manager, stadium, history } = require("../data/clubData");
const { trophyDetails } = require("../data/trophyDetails");
const Player = require("../models/Player");
const Feedback = require("../models/Feedback");

const router = express.Router();

router.get("/players", async (req, res, next) => {
  try {
    const players = await Player.find().sort({ number: 1 }).lean();
    res.render("players.njk", { players, activePage: "players" });
  } catch (err) {
    next(err);
  }
});

router.get("/player/:id", async (req, res, next) => {
  try {
    const player = await Player.findOne({ id: req.params.id }).lean();
    if (!player) {
      return res.status(404).render("error.njk", {
        statusCode: 404,
        heading: "Player Not Found",
        message: "No player matched that ID.",
        activePage: "players"
      });
    }

    if (req.session) {
      const existing = Array.isArray(req.session.recentPlayers) ? req.session.recentPlayers : [];
      const filtered = existing.filter((item) => item.id !== player.id);
      req.session.recentPlayers = [
        {
          id: player.id,
          name: player.name,
          number: player.number,
          position: player.position
        },
        ...filtered
      ].slice(0, 5);
    }

    res.render("playerProfile.njk", { player, activePage: "players" });
  } catch (err) {
    next(err);
  }
});

router.get("/manager", (req, res) => {
  res.render("manager.njk", { manager, activePage: "manager" });
});

router.get("/stadium", (req, res) => {
  res.render("stadium.njk", { stadium, activePage: "stadium" });
});

router.get("/history", (req, res) => {
  res.render("history.njk", { history, activePage: "history" });
});

router.get("/trophy/:slug", (req, res) => {
  const trophy = trophyDetails[req.params.slug];
  if (!trophy) {
    return res.status(404).render("error.njk", {
      statusCode: 404,
      heading: "Trophy Not Found",
      message: "No trophy breakdown matched that competition.",
      activePage: "history"
    });
  }

  return res.render("trophyDetail.njk", {
    trophy,
    activePage: "history"
  });
});

router.get("/contact", async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find().sort({ submittedAt: -1 }).lean();
    res.render("contact.njk", {
      feedbacks,
      submittedUser: req.query.submitted || null,
      errorMessage: null,
      activePage: "contact"
    });
  } catch (err) {
    next(err);
  }
});

router.post("/submit-feedback", async (req, res, next) => {
  const wantsJson =
    req.get("X-Requested-With") === "XMLHttpRequest" ||
    (!req.accepts("html") && req.accepts("json"));

  try {
    const sessionUser = req.session && req.session.user ? req.session.user : null;
    const username = (sessionUser ? sessionUser.username : req.body.username || "").trim();
    const comment = (req.body.comment || "").trim();

    if (!username || !comment) {
      const errorMessage = sessionUser
        ? "Please enter a comment before submitting."
        : "Both name and comment are required.";

      if (wantsJson) {
        return res.status(400).json({ success: false, errorMessage });
      }
      const feedbacks = await Feedback.find().sort({ submittedAt: -1 }).lean();
      return res.status(400).render("contact.njk", {
        feedbacks,
        submittedUser: null,
        errorMessage,
        activePage: "contact"
      });
    }

    if (username.length > 80 || comment.length > 1000) {
      const errorMessage = "Name must be 80 characters or fewer and comment 1000 or fewer.";

      if (wantsJson) {
        return res.status(400).json({ success: false, errorMessage });
      }
      const feedbacks = await Feedback.find().sort({ submittedAt: -1 }).lean();
      return res.status(400).render("contact.njk", {
        feedbacks,
        submittedUser: null,
        errorMessage,
        activePage: "contact"
      });
    }

    const safeUsername = username.replace(/[^a-zA-Z0-9_-]/g, "_");
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const fileName = `feedback-${timestamp}-${safeUsername}.json`;

    const feedbackData = JSON.stringify({
      username,
      comment,
      userGroup: sessionUser ? sessionUser.group : "guest",
      submittedAt: new Date().toISOString()
    }, null, 2);

    await uploadFile(fileName, feedbackData, "application/json");
    const createdFeedback = await Feedback.create({
      username,
      comment,
      b2FileName: fileName,
      userId: sessionUser ? sessionUser.id : null
    });

    if (wantsJson) {
      const totalCount = await Feedback.countDocuments();
      return res.status(201).json({
        success: true,
        submittedUser: username,
        totalCount,
        feedback: {
          _id: createdFeedback._id,
          username: createdFeedback.username,
          comment: createdFeedback.comment
        }
      });
    }

    res.redirect(`/contact?submitted=${encodeURIComponent(username)}`);
  } catch (error) {
    if (error.name === "ValidationError") {
      if (wantsJson) {
        return res.status(400).json({ success: false, errorMessage: error.message });
      }
      const feedbacks = await Feedback.find().sort({ submittedAt: -1 }).lean();
      return res.status(400).render("contact.njk", {
        feedbacks,
        submittedUser: null,
        errorMessage: error.message,
        activePage: "contact"
      });
    }
    next(error);
  }
});

module.exports = router;
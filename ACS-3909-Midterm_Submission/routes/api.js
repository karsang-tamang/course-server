const express = require("express");
const path = require("path");
const Player = require("../models/Player");
const { requireAuth, requireGroup } = require("../middleware/auth");

const router = express.Router();
const publicImagesDir = path.join(__dirname, "..", "public", "images");

router.get("/players/:id", async (req, res, next) => {
  try {
    const player = await Player.findOne({ id: req.params.id }).lean();
    if (!player) {
      return res.status(404).json({ success: false, message: "Player not found." });
    }
    res.json({ success: true, requestedPlayerId: req.params.id, player });
  } catch (err) {
    next(err);
  }
});

router.get("/search", async (req, res, next) => {
  try {
    const query = (req.query.q || "").trim();
    if (!query) {
      return res.status(400).json({ success: false, message: "Please enter a player name." });
    }

    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    const foundPlayer = await Player.findOne({ $or: [{ name: regex }, { id: regex }] }).lean();

    if (!foundPlayer) {
      return res.status(404).json({
        success: false,
        message: "This player does not currently play for Real Madrid."
      });
    }

    if (req.session) {
      req.session.lastSearch = query;
    }

    res.json({ success: true, player: foundPlayer });
  } catch (err) {
    next(err);
  }
});

router.get("/random-player", async (req, res, next) => {
  try {
    const count = await Player.countDocuments();
    if (count === 0) {
      return res.status(404).json({ success: false, message: "No players in database." });
    }
    const randomIndex = Math.floor(Math.random() * count);
    const player = await Player.findOne().skip(randomIndex).lean();
    res.json({ success: true, player });
  } catch (err) {
    next(err);
  }
});

router.get("/download-badge", (req, res, next) => {
  const filePath = path.join(publicImagesDir, "emblem.jpeg");
  res.download(filePath, "real-madrid-badge.jpeg", (err) => {
    if (err && !res.headersSent) {
      next(err);
    }
  });
});

router.get("/getName", (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.json({ name: "Real Madrid" });
});

router.get("/getImage", (req, res) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.sendFile(path.join(publicImagesDir, "emblem.jpeg"));
});

router.get("/session-status", requireAuth, (req, res) => {
  res.json({ authenticated: true, user: req.session.user });
});

router.get("/admin-check", requireGroup("admin"), (req, res) => {
  res.json({ ok: true, group: req.session.user.group });
});

module.exports = router;
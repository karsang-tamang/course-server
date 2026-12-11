require("dotenv").config();

const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
const session = require("express-session");
const nunjucks = require("nunjucks");
const MongooseSessionStore = require("./storage/mongoSessionStore");
const { seedPlayers } = require("./storage/seed");
const authRoutes = require("./routes/auth");
const pageRoutes = require("./routes/pages");
const apiRoutes = require("./routes/api");

const app = express();
const PORT = process.env.PORT || 3000;
const isProduction = process.env.NODE_ENV === "production";

if (isProduction) {
  app.set("trust proxy", 1);
  if (!process.env.SESSION_SECRET) {
    console.warn("Warning: SESSION_SECRET is not set in production.");
  }
}

nunjucks.configure(path.join(__dirname, "views"), {
  autoescape: true,
  express: app
});
app.set("view engine", "njk");

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(
  session({
    name: "rmhub.sid",
    secret: process.env.SESSION_SECRET || "dev-secret-change-in-production",
    resave: false,
    saveUninitialized: false,
    store: new MongooseSessionStore(),
    cookie: {
      httpOnly: true,
      sameSite: "lax",
      secure: isProduction,
      maxAge: 1000 * 60 * 60 * 24
    }
  })
);

app.use((req, res, next) => {
  res.locals.currentUser = req.session && req.session.user ? req.session.user : null;
  res.locals.recentPlayers = req.session && Array.isArray(req.session.recentPlayers)
    ? req.session.recentPlayers
    : [];
  res.locals.lastSearch = req.session && req.session.lastSearch ? req.session.lastSearch : "";
  next();
});

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log("Connected to MongoDB Atlas!");
    await seedPlayers();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err.message);
  });

app.use("/", authRoutes);
app.use("/", pageRoutes);
app.use("/api", apiRoutes);

if (!isProduction) {
  app.get("/test-error", (req, res, next) => {
    next(new Error("Simulated Server Error for testing!"));
  });
}

app.use((req, res) => {
  res.status(404).render("error.njk", {
    statusCode: 404,
    heading: "Page Not Found",
    message: "The page you are looking for does not exist in the Real Madrid hub.",
    activePage: null
  });
});

app.use((err, req, res, next) => {
  console.error("Captured Server Error:", err.stack);
  res.status(500).render("error.njk", {
    statusCode: 500,
    heading: "Internal Server Error",
    message: "Something went wrong on our server. Please try again later.",
    activePage: null
  });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running and listening on port ${PORT}`);
});

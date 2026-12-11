
const express = require("express");
const { rateLimit } = require("express-rate-limit");
const { registerUser, loginUser } = require("../controllers/auth.controller");
const router = express.Router();
const { protect, authorizeRoles } = require("../middleware/auth.middleware");
const {
  getMyProfile,
  updateMyProfile,
  getAlumniDirectory,
  getAlumniById,
  getStudentDashboard,
  getAlumniDashboard,
} = require("../controllers/profile.controller");

const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many login attempts. Please try again later.",
    });
  },
});

const registerRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).json({
      success: false,
      message: "Too many registration attempts. Please try again later.",
    });
  },
});

// Test user API
router.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "User API is working",
  });
});

// Register and Login routes
router.post("/register", registerRateLimit, registerUser);
router.post("/login", loginRateLimit, loginUser);

// Logged-in user's profile
router.get("/profile", protect, getMyProfile);
router.patch("/profile", protect, updateMyProfile);

// Alumni directory and details
router.get("/alumni", protect, getAlumniDirectory);
router.get("/alumni/:alumniId", protect, getAlumniById);

// Student Dashboard
router.get(
  "/student-dashboard",
  protect,
  authorizeRoles("student"),
  getStudentDashboard
);

// Alumni Dashboard
router.get(
  "/alumni-dashboard",
  protect,
  authorizeRoles("alumni"),
  getAlumniDashboard
);

module.exports = router;

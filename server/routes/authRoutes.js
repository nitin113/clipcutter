// Express import karna
const express = require("express");

// Router create karna
const router = express.Router();

// Controllers import karna
const {
    registerUser,
    loginUser,
    getUserProfile
} = require("../controllers/authController");

// JWT Middleware import karna
const protect = require("../middleware/authMiddleware");

// Signup API
router.post("/signup", registerUser);

// Login API
router.post("/login", loginUser);

// Protected Profile API
router.get("/profile", protect, getUserProfile);

// Router export karna
module.exports = router;
// Express import karna
const express = require("express");

// Router create karna
const router = express.Router();

// Upload middleware import karna
const upload = require("../middleware/uploadMiddleware");

// Video controller import karna
const {
    uploadVideo,
    trimVideo,
    downloadClip,
    getMyClips
} = require("../controllers/videoController");
// Authentication middleware
const protect = require("../middleware/authMiddleware");

// Video Upload API
router.post( "/upload", protect, upload.single("video"), uploadVideo);

// ======================================
// VIDEO TRIMMING ROUTE
// ======================================

// POST request se video clip generate karna
router.post("/trim", protect, trimVideo);
// Video clip download route
router.get("/download/:filename", protect, downloadClip);
// Logged-in user ki clip history
router.get("/my-clips", protect, getMyClips);

// Routes export karna
module.exports = router;
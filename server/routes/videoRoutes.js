// Express import karna
const express = require("express");

// Router create karna
const router = express.Router();

// Upload middleware import karna
const upload = require("../middleware/uploadMiddleware");

// Video controller import karna
const { uploadVideo } = require("../controllers/videoController");

// Authentication middleware
const protect = require("../middleware/authMiddleware");

// Video Upload API
router.post(
    "/upload",
    protect,
    upload.single("video"),
    uploadVideo
);

// Routes export karna
module.exports = router;
// Multer package import karna
const multer = require("multer");

// Path module import karna
const path = require("path");

// Unique filename generate karne ke liye
const { randomUUID } = require("crypto");

// =====================================
// VIDEO STORAGE CONFIGURATION
// =====================================

const storage = multer.diskStorage({

    // Video kis folder mein save hogi
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },

    // Video ka unique filename
    filename: (req, file, cb) => {

        const uniqueName = randomUUID();

        const extension = path.extname(file.originalname);

        cb(null, uniqueName + extension);
    }
});

// =====================================
// VIDEO FILE VALIDATION
// =====================================

const fileFilter = (req, file, cb) => {

    // Allowed video formats
    const allowedTypes = [
        "video/mp4",
        "video/webm",
        "video/quicktime",
        "video/x-msvideo",
        "video/x-matroska"
    ];

    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(new Error("Only video files are allowed!"), false);

    }
};

// =====================================
// MULTER CONFIGURATION
// =====================================

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    // Maximum video size: 100 MB
    limits: {
        fileSize: 100 * 1024 * 1024
    }

});

// Middleware export karna
module.exports = upload;
// Mongoose import karna
const mongoose = require("mongoose");

// Video Schema create karna
const videoSchema = new mongoose.Schema({

    // Video kis user ki hai
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
        unique: true
    },

    // Server par video ka filename
    filename: {
        type: String,
        required: true
    },

    // Original video ka naam
    originalName: {
        type: String,
        required: true
    },

    // Video ka file size
    size: {
        type: Number,
        required: true
    },

    // Video ka format
    mimetype: {
        type: String,
        required: true
    }

}, {
    // Created aur updated date automatically save hongi
    timestamps: true
});

// Video Model export karna
module.exports = mongoose.model("Video", videoSchema);
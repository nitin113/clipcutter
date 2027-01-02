// Mongoose import karna
const mongoose = require("mongoose");

// Clip Schema create karna
const clipSchema = new mongoose.Schema({

    // Clip kis user ne create ki hai
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    // Created clip ka filename
    filename: {
        type: String,
        required: true
    },

    // Clip ki duration seconds mein
    duration: {
        type: Number,
        required: true
    },
    // Clip ka starting time
startTime: {
    type: Number,
    required: true
},

// Clip ka ending time
endTime: {
    type: Number,
    required: true
},
    // Original uploaded video ka filename
    sourceVideo: {
    type: String,
    required: true
},

}, {
    // Created aur Updated date automatically save hongi
    timestamps: true
});

// Clip Model export karna
module.exports = mongoose.model("Clip", clipSchema);
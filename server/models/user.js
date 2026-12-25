// Mongoose import kar rahe hain
const mongoose = require("mongoose");

// User ka structure define kar rahe hain
const userSchema = new mongoose.Schema(
    {
        // User ka naam
        name: {
            type: String,
            required: true,
            trim: true
        },

        // User ka email
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        // User ka password
        password: {
            type: String,
            required: true
        }
    },
    {
        // Automatically createdAt aur updatedAt add honge
        timestamps: true
    }
);

// User Model export kar rahe hain
module.exports = mongoose.model("User", userSchema);
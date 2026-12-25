// User Model import kar rahe hain
const User = require("../models/User");

// Password hashing aur comparison ke liye bcrypt
const bcrypt = require("bcryptjs");

// JWT package import karna
const jwt = require("jsonwebtoken");

// ======================================
// USER SIGNUP CONTROLLER
// ======================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Required fields check karna
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        // Check karna ki user already registered hai ya nahi
        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        // Password ko hash karna
        const hashedPassword = await bcrypt.hash(password, 10);

        // New user create karna
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        // Success response
        res.status(201).json({
            message: "User registered successfully!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Signup Error:", error.message);

        res.status(500).json({
            message: "Server error during signup"
        });
    }
};


// ======================================
// USER LOGIN CONTROLLER
// ======================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Required fields check karna
        if (!email || !password) {
            return res.status(400).json({
                message: "Please enter email and password"
            });
        }

        // Email se user find karna
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Password compare karna
        const isPasswordCorrect = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // JWT Token generate karna
        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // Success response
        res.status(200).json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("Login Error:", error.message);

        res.status(500).json({
            message: "Server error during login"
        });
    }
};


// ======================================
// GET USER PROFILE CONTROLLER
// ======================================

const getUserProfile = async (req, res) => {
    try {
        // ID ke through user find karna
        // Password response mein nahi bhejna
        const user = await User.findById(req.user).select("-password");

        if (!user) {
            return res.status(404).json({
                message: "User not found"
            });
        }

        // User profile response
        res.status(200).json({
            message: "Profile fetched successfully!",
            user: user
        });

    } catch (error) {
        console.error("Profile Error:", error.message);

        res.status(500).json({
            message: "Server error while fetching profile"
        });
    }
};


// ======================================
// EXPORT ALL CONTROLLERS
// ======================================

module.exports = {
    registerUser,
    loginUser,
    getUserProfile
};
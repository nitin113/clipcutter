// DNS configuration
const dns = require("dns");

// Google DNS use karna
dns.setServers(["8.8.8.8", "8.8.4.4"]);
// Environment variables load karna
require("dotenv").config();

// Packages import karna
const express = require("express");
const cors = require("cors");
// Auth routes import karna
const authRoutes = require("./routes/authRoutes");

// Video routes import karna
const videoRoutes = require("./routes/videoRoutes");

// MongoDB connection function import karna
const connectDB = require("./config/db");

// Express application create karna
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
// Authentication routes
app.use("/api/auth", authRoutes);

// Video upload routes
app.use("/api/videos", videoRoutes);

// Server port
const PORT = process.env.PORT || 5000;

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to ClipCutter Backend!");
});

// Database connect karke server start karna
const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`ClipCutter server running on port ${PORT}`);
    });
};

// Function execute karna
startServer();
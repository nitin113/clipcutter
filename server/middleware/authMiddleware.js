// JWT package import karna
const jwt = require("jsonwebtoken");

// Authentication Middleware
const protect = (req, res, next) => {
    try {
        // Request header se token lena
        const authHeader = req.headers.authorization;

        // Check karna ki token available hai ya nahi
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Not authorized, token missing"
            });
        }

        // Bearer ke baad wala actual token nikalna
        const token = authHeader.split(" ")[1];

        // Token verify karna
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // User ID request mein store karna
        req.user = decoded.id;

        // Next function execute karna
        next();

    } catch (error) {
        return res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

// Middleware export karna
module.exports = protect;
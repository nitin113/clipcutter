// =====================================
// VIDEO UPLOAD CONTROLLER
// =====================================
// File system operations ke liye
const fs = require("fs");

// File path handle karne ke liye
const path = require("path");

// FFmpeg executable ka path
const ffmpegPath = require("ffmpeg-static");

// FFmpeg process run karne ke liye
const { spawn } = require("child_process");

// Unique filename generate karne ke liye
const { randomUUID } = require("crypto");
// MongoDB Clip Model import karna
const Clip = require("../models/clip");
const uploadVideo = async (req, res) => {

    try {

        // Check karo video upload hui hai ya nahi
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload a video!"
            });
        }

        // Successful upload response
        res.status(201).json({

            success: true,

            message: "Video uploaded successfully!",

            video: {
                filename: req.file.filename,
                originalName: req.file.originalname,
                size: req.file.size,
                mimetype: req.file.mimetype
            }

        });

    } catch (error) {

        console.log("Video Upload Error:", error);

        res.status(500).json({
            message: "Video upload failed!"
        });

    }

};
// ======================================
// VIDEO TRIMMING USING FFMPEG
// ======================================

const trimVideo = async (req, res) => {

    try {

        // Request se video filename aur time lena
        const { filename, startTime, endTime } = req.body;

        // Start aur End Time ko number mein convert karna
        const start = Number(startTime);
        const end = Number(endTime);

        // Input validation
        if (!filename || !Number.isFinite(start) || !Number.isFinite(end)) {
            return res.status(400).json({
                message: "Please provide valid video details!"
            });
        }

        // Time validation
        if (start < 0 || end <= start) {
            return res.status(400).json({
                message: "Invalid start or end time!"
            });
        }

        // Safe filename check
        if (path.basename(filename) !== filename) {
            return res.status(400).json({
                message: "Invalid filename!"
            });
        }

        // Uploaded video ka path
        const inputPath = path.join(
            __dirname,
            "../uploads",
            filename
        );

        // Check karna ki video exist karti hai ya nahi
        if (!fs.existsSync(inputPath)) {
            return res.status(404).json({
                message: "Uploaded video not found!"
            });
        }

        // Unique output filename
        const outputFilename = `${randomUUID()}.mp4`;

        // Generated clip ka path
        const outputPath = path.join(
            __dirname,
            "../clips",
            outputFilename
        );

        // Clip duration calculate karna
        const duration = end - start;

        // FFmpeg process start karna
        const ffmpeg = spawn(ffmpegPath, [

            "-y",

            "-ss", String(start),

            "-i", inputPath,

            "-t", String(duration),

            "-c:v", "libx264",
            "-preset", "veryfast",
            "-crf", "23",

            "-c:a", "aac",

            "-movflags", "+faststart",

            outputPath
        ]);

        // FFmpeg error handle karna
        ffmpeg.on("error", (error) => {

            console.log("FFmpeg Error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Video processing failed!"
                });
            }
        });

        // FFmpeg complete hone par
     // FFmpeg processing complete hone par
ffmpeg.on("close", async (code) => {

    // Agar video successfully create hui
    if (code === 0) {

        try {

            // MongoDB mein clip ka record save karna
            const savedClip = await Clip.create({
                user: req.user,
                filename: outputFilename,
                duration: duration
            });

            // Success response bhejna
            return res.status(200).json({
                success: true,
                message: "Video clip created and saved successfully!",

                clip: {
                    id: savedClip._id,
                    filename: savedClip.filename,
                    duration: savedClip.duration
                }
            });

        } catch (error) {

            console.log("Clip Database Error:", error);

            // Database save fail hone par generated file delete karna
            if (fs.existsSync(outputPath)) {
                fs.unlinkSync(outputPath);
            }

            return res.status(500).json({
                message: "Clip created but database save failed!"
            });
        }
    }

    // FFmpeg fail hone par
    if (fs.existsSync(outputPath)) {
        fs.unlinkSync(outputPath);
    }

    if (!res.headersSent) {
        res.status(500).json({
            message: "Unable to create video clip!"
        });
    }
});

    } catch (error) {

        console.log("Video Trimming Error:", error);

        res.status(500).json({
            message: "Something went wrong!"
        });
    }
};
// ======================================
// GET USER'S CLIP HISTORY
// ======================================

const getMyClips = async (req, res) => {
    try {

        // Logged-in user ki saari clips find karna
        const clips = await Clip.find({
            user: req.user
        }).sort({ createdAt: -1 });

        // Clips response mein bhejna
        res.status(200).json({
            success: true,
            totalClips: clips.length,
            clips: clips
        });

    } catch (error) {

        console.log("Clip History Error:", error);

        res.status(500).json({
            message: "Unable to fetch clip history!"
        });
    }
};
// ======================================
// DOWNLOAD CREATED VIDEO CLIP
// ======================================

const downloadClip = (req, res) => {
    try {

        // URL se filename lena
        const { filename } = req.params;

        // Filename validation
        if (!filename || path.basename(filename) !== filename) {
            return res.status(400).json({
                message: "Invalid filename!"
            });
        }

        // Clips folder ka path banana
        const clipPath = path.join(__dirname, "../clips", filename);

        // Check karna ki clip exist karti hai ya nahi
        if (!fs.existsSync(clipPath)) {
            return res.status(404).json({
                message: "Video clip not found!"
            });
        }

        // User ko video download karwana
        res.download(clipPath);

    } catch (error) {

        console.log("Download Error:", error);

        res.status(500).json({
            message: "Video download failed!"
        });
    }
};

// Controller export karna
module.exports = { uploadVideo, trimVideo, downloadClip, getMyClips };
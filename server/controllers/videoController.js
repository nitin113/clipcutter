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
// MongoDB Video Model import karna
const Video = require("../models/video");
// ======================================
// UPLOAD VIDEO CONTROLLER
// ======================================

const uploadVideo = async (req, res) => {

    try {

        // Check karo video upload hui hai ya nahi
        if (!req.file) {

            return res.status(400).json({
                success: false,
                message: "Please upload a video!"
            });

        }

        // Logged-in user ki existing video find karna
        const existingVideo = await Video.findOne({
            user: req.user
        });

        // Agar existing video hai
        if (existingVideo) {

            // Purani video se bani clips find karna
            const oldClips = await Clip.find({
                user: req.user,
                sourceVideo: existingVideo.filename
            });

            // Purani clips ki files delete karna
            oldClips.forEach((clip) => {

                const oldClipPath = path.join(
                    __dirname,
                    "../clips",
                    clip.filename
                );

                if (fs.existsSync(oldClipPath)) {
                    fs.unlinkSync(oldClipPath);
                }

            });

            // MongoDB se purane clips delete karna
            await Clip.deleteMany({
                user: req.user,
                sourceVideo: existingVideo.filename
            });

            // Purani video ki file delete karna
            const oldVideoPath = path.join(
                __dirname,
                "../uploads",
                existingVideo.filename
            );

            if (fs.existsSync(oldVideoPath)) {
                fs.unlinkSync(oldVideoPath);
            }

            // MongoDB se purani video ka record delete karna
            await Video.deleteOne({
                _id: existingVideo._id
            });

        }

        // Nayi video MongoDB mein save karna
        const savedVideo = await Video.create({

            user: req.user,
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
            mimetype: req.file.mimetype

        });

        // Successful response
        return res.status(201).json({

            success: true,
            message: "Video uploaded successfully!",
            video: savedVideo

        });

    } catch (error) {

        console.log("Video Upload Error:", error);

        return res.status(500).json({

            success: false,
            message: "Video upload failed!"

        });

    }

};


// ======================================
// GET USER'S UPLOADED VIDEO
// ======================================

const getMyVideo = async (req, res) => {

    try {

        // Logged-in user ki video MongoDB se find karna
        const video = await Video.findOne({
            user: req.user
        });

        // Agar video nahi mili
        if (!video) {
            return res.status(404).json({
                success: false,
                message: "No uploaded video found!"
            });
        }

        // Video details response mein bhejna
        res.status(200).json({
            success: true,
            video: video
        });

    } catch (error) {

        console.log("Get Video Error:", error);

        res.status(500).json({
            message: "Unable to fetch uploaded video!"
        });

    }
};
// ======================================
// VIDEO TRIMMING USING FFMPEG
// ======================================
// Video ko trim karke nayi clip create karna
const trimVideo = async (req, res) => {

    try {

        // Request se video filename aur time lena
        const { filename, startTime, endTime } = req.body;

        const start = Number(startTime);
        const end = Number(endTime);

        // Input validation
        if (!filename || !Number.isFinite(start) || !Number.isFinite(end)) {
            return res.status(400).json({
                message: "Please provide valid video details!"
            });
        }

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
        const inputPath = path.join(__dirname, "../uploads", filename);

        if (!fs.existsSync(inputPath)) {
            return res.status(404).json({
                message: "Uploaded video not found!"
            });
        }

        // Unique output filename
        const outputFilename = `${randomUUID()}.mp4`;

        const outputPath = path.join(
            __dirname,
            "../clips",
            outputFilename
        );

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

        // FFmpeg error
        ffmpeg.on("error", (error) => {
            console.log("FFmpeg Error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Video processing failed!"
                });
            }
        });

        // FFmpeg complete hone par
        ffmpeg.on("close", async (code) => {

            if (code === 0) {

                try {

                    const savedClip = await Clip.create({
                        user: req.user,
                        sourceVideo: filename,
                        filename: outputFilename,
                        duration: duration,
                        startTime: start,
                        endTime: end
                    });

                    return res.status(200).json({
                        success: true,
                        message: "Video clip created successfully!",
                        clip: savedClip
                    });

                } catch (error) {

                    console.log("Clip Database Error:", error);

                    if (fs.existsSync(outputPath)) {
                        fs.unlinkSync(outputPath);
                    }

                    return res.status(500).json({
                        message: "Clip database save failed!"
                    });
                }
            }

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
// Existing clip ko edit karne ka function
const editClip = async (req, res) => {

    try {

        // New start aur end time lena
        const { startTime, endTime } = req.body;

        // Existing clip find karna
        const clip = await Clip.findOne({
            _id: req.params.id,
            user: req.user
        });

        // Clip nahi mili
        if (!clip) {
            return res.status(404).json({
                success: false,
                message: "Clip not found!"
            });
        }

        // Time ko number mein convert karna
        const start = Number(startTime);
        const end = Number(endTime);

        // Time validation
        if (
            !Number.isFinite(start) ||
            !Number.isFinite(end) ||
            start < 0 ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid start or end time!"
            });
        }

        // Original uploaded video ka path
        const inputPath = path.join(
            __dirname,
            "../uploads",
            clip.sourceVideo
        );

        // Original video exist karti hai ya nahi
        if (!fs.existsSync(inputPath)) {
            return res.status(404).json({
                message: "Original video not found!"
            });
        }

        // New unique filename
        const newFilename = `${randomUUID()}.mp4`;

        // New clip ka path
        const outputPath = path.join(
            __dirname,
            "../clips",
            newFilename
        );

        // New duration calculate karna
        const duration = end - start;

        // FFmpeg start karna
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

        // FFmpeg error
        ffmpeg.on("error", (error) => {

            console.log("Edit FFmpeg Error:", error);

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Clip editing failed!"
                });
            }
        });

        // FFmpeg complete hone par
        ffmpeg.on("close", async (code) => {

            // Agar FFmpeg successful hai
            if (code === 0) {

                try {

                    // Purani clip ka path
                    const oldClipPath = path.join(
                        __dirname,
                        "../clips",
                        clip.filename
                    );

                    // Database mein clip update karna
                    clip.filename = newFilename;
                    clip.startTime = start;
                    clip.endTime = end;
                    clip.duration = duration;

                    await clip.save();

                    // Database update hone ke baad purani file delete karna
                    if (fs.existsSync(oldClipPath)) {
                        fs.unlinkSync(oldClipPath);
                    }

                    return res.status(200).json({
                        success: true,
                        message: "Clip updated successfully!",
                        clip: {
                            id: clip._id,
                            filename: clip.filename,
                            duration: clip.duration,
                            startTime: clip.startTime,
                            endTime: clip.endTime
                        }
                    });

                } catch (error) {

                    console.log("Edit Database Error:", error);

                    // Database fail hone par new file delete karna
                    if (fs.existsSync(outputPath)) {
                        fs.unlinkSync(outputPath);
                    }

                    return res.status(500).json({
                        message: "Clip database update failed!"
                    });
                }
            }

            // FFmpeg fail hone par
            if (fs.existsSync(outputPath)) {
                fs.unlinkSync(outputPath);
            }

            if (!res.headersSent) {
                res.status(500).json({
                    message: "Unable to edit clip!"
                });
            }
        });

    } catch (error) {

        console.log("Edit Clip Error:", error);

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

        // Logged-in user ki current uploaded video find karna
        const video = await Video.findOne({
            user: req.user
        });

        // Agar user ki video nahi hai toh empty history bhejna
        if (!video) {
            return res.status(200).json({
                success: true,
                totalClips: 0,
                clips: []
            });
        }

        // Sirf current video se bani clips find karna
        const clips = await Clip.find({
            user: req.user,
            sourceVideo: video.filename
        }).sort({ createdAt: -1 });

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
// STREAM USER'S UPLOADED VIDEO
// ======================================

const streamMyVideo = async (req, res) => {

    try {

        // MongoDB se logged-in user ki video find karna
        const video = await Video.findOne({
            user: req.user
        });

        // Agar video nahi mili
        if (!video) {
            return res.status(404).json({
                message: "Video not found!"
            });
        }

        // Video ka actual file path
        const videoPath = path.join(
            __dirname,
            "../uploads",
            video.filename
        );

        // Check karo file exist karti hai ya nahi
        if (!fs.existsSync(videoPath)) {
            return res.status(404).json({
                message: "Video file not found!"
            });
        }

        // Video browser mein play karwana
        res.setHeader("Content-Type", video.mimetype);

        res.sendFile(videoPath);

    } catch (error) {

        console.log("Video Streaming Error:", error);

        res.status(500).json({
            message: "Unable to stream video!"
        });

    }
};
// ======================================
// DELETE UPLOADED VIDEO
// ======================================

const deleteMyVideo = async (req, res) => {

    try {

        // Logged-in user ki video find karna
        const video = await Video.findOne({
            user: req.user
        });

        // Agar video nahi mili
        if (!video) {
            return res.status(404).json({
                success: false,
                message: "No uploaded video found!"
            });
        }

        // Video se related clips find karna
        const clips = await Clip.find({
            user: req.user,
            sourceVideo: video.filename
        });

        // Actual clip files delete karna
        clips.forEach((clip) => {

            const clipPath = path.join(
                __dirname,
                "../clips",
                clip.filename
            );

            if (fs.existsSync(clipPath)) {
                fs.unlinkSync(clipPath);
            }

        });

        // MongoDB se clips delete karna
        await Clip.deleteMany({
            user: req.user,
            sourceVideo: video.filename
        });

        // Actual uploaded video file delete karna
        const videoPath = path.join(
            __dirname,
            "../uploads",
            video.filename
        );

        if (fs.existsSync(videoPath)) {
            fs.unlinkSync(videoPath);
        }

        // MongoDB se video record delete karna
        await Video.deleteOne({
            _id: video._id
        });

        return res.status(200).json({
            success: true,
            message: "Video and its clips deleted successfully!"
        });

    } catch (error) {

        console.log("Delete Video Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete video!"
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
// ======================================
// DELETE INDIVIDUAL CLIP
// ======================================

const deleteClip = async (req, res) => {

    try {

        // URL se clip ID lena
        const { id } = req.params;

        // Logged-in user ki clip find karna
        const clip = await Clip.findOne({
            _id: id,
            user: req.user
        });

        // Agar clip nahi mili
        if (!clip) {

            return res.status(404).json({
                success: false,
                message: "Clip not found!"
            });

        }

        // Clip file ka path banana
        const clipPath = path.join(
            __dirname,
            "../clips",
            clip.filename
        );

        // Actual video file delete karna
        if (fs.existsSync(clipPath)) {

            fs.unlinkSync(clipPath);

        }

        // MongoDB se clip record delete karna
        await Clip.deleteOne({
            _id: clip._id
        });

        // Success response
        return res.status(200).json({

            success: true,
            message: "Clip deleted successfully!"

        });

    } catch (error) {

        console.log("Delete Clip Error:", error);

        return res.status(500).json({

            success: false,
            message: "Clip deletion failed!"

        });

    }

};
// Existing clip ko edit karne ka function



// Controller export karna
module.exports = { uploadVideo, trimVideo, downloadClip, getMyClips, getMyVideo, streamMyVideo,deleteMyVideo,editClip, deleteClip };
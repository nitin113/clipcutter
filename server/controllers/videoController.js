// =====================================
// VIDEO UPLOAD CONTROLLER
// =====================================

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

// Controller export karna
module.exports = { uploadVideo };
const express = require("express");
const router = express.Router();
const user_auth = require("../../middleware/user_auth");
const upload = require("../../middleware/multer");

const {
    add_teacher,
    allTeachers,
    adminGetAllTrainers,
    updateTrainer,
    deleteTrainer,
} = require("../controllers/addtechers");

const isCloudinaryEnabled = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME.trim() &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY.trim() &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_API_SECRET.trim()
);

// Public route for main website (excludes password & plain_password)
router.get("/allTeachers", allTeachers);

// Protected admin trainer management routes (includes plain_password for admin viewing)
router.post("/admin/trainers/upload-photo", user_auth, (req, res, next) => {
    if (!isCloudinaryEnabled) {
        return res.status(200).json({
            success: true,
            url: null,
            storage: "database",
            message: "Cloudinary not configured; store optimized image in MongoDB",
        });
    }
    return upload.single("photo")(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: err.message || "Photo upload failed",
            });
        }
        if (!req.file || !req.file.path) {
            return res.status(400).json({
                success: false,
                message: "No photo file received",
            });
        }
        return res.status(200).json({
            success: true,
            url: req.file.path,
            storage: "cloudinary",
        });
    });
});

router.post("/add_teacher", user_auth, add_teacher);
router.get("/admin/trainers", user_auth, adminGetAllTrainers);
router.post("/admin/trainers", user_auth, add_teacher);
router.put("/admin/trainers/:id", user_auth, updateTrainer);
router.delete("/admin/trainers/:id", user_auth, deleteTrainer);

module.exports = router;

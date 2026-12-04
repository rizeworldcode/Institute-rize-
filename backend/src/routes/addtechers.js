const express = require("express");
const router = express.Router();
const user_auth = require("../../middleware/user_auth");

const {
    add_teacher,
    allTeachers,
    adminGetAllTrainers,
    updateTrainer,
    deleteTrainer,
} = require("../controllers/addtechers");

// Public route for main website (excludes password & plain_password)
router.get("/allTeachers", allTeachers);

// Protected admin trainer management routes (includes plain_password for admin viewing)
router.post("/add_teacher", user_auth, add_teacher);
router.get("/admin/trainers", user_auth, adminGetAllTrainers);
router.post("/admin/trainers", user_auth, add_teacher);
router.put("/admin/trainers/:id", user_auth, updateTrainer);
router.delete("/admin/trainers/:id", user_auth, deleteTrainer);

module.exports = router;

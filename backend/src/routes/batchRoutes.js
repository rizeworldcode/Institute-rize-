const express = require("express");
const router = express.Router();
const user_auth = require("../../middleware/user_auth");
const {
  createBatch,
  getAllBatches,
  getBatchById,
  updateBatch,
  deleteBatch,
  assignStudents,
  removeStudent,
  updateBatchStatus,
  updateSingleModuleStatus,
  updateStudentModules,
  updateStudentProfilePhoto,
  transferStudent,
} = require("../controllers/batchController");

// Batch CRUD
router.post("/batches", user_auth, createBatch);
router.post("/create-batch", user_auth, createBatch);

router.get("/batches", user_auth, getAllBatches);
router.post("/get-all-batches", user_auth, getAllBatches);

router.get("/batches/:id", user_auth, getBatchById);

router.put("/batches/:id", user_auth, updateBatch);
router.post("/update-batch/:id", user_auth, updateBatch);

router.delete("/batches/:id", user_auth, deleteBatch);
router.post("/delete-batch/:id", user_auth, deleteBatch);

// Batch Student Assignment & Roster Management
router.post("/batches/:id/assign-students", user_auth, assignStudents);
router.post("/batches/:id/remove-student", user_auth, removeStudent);
router.post("/batches/:id/transfer-student", user_auth, transferStudent);

// Student Module Progress Tracking (Completed vs Pending Modules)
router.put("/student-modules/:student_id", user_auth, updateStudentModules);
router.post("/student-modules/:student_id", user_auth, updateStudentModules);

// Student Profile Photo Update
router.put("/student-profile-photo/:student_id", user_auth, updateStudentProfilePhoto);
router.post("/student-profile-photo/:student_id", user_auth, updateStudentProfilePhoto);

// Fast Status Update
router.put("/batches/:id/status", user_auth, updateBatchStatus);
router.post("/update-batch-status/:id", user_auth, updateBatchStatus);
router.put("/batches/:id/module-status", user_auth, updateSingleModuleStatus);
router.post("/update-batch-module-status/:id", user_auth, updateSingleModuleStatus);

module.exports = router;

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

// Fast Status Update
router.put("/batches/:id/status", user_auth, updateBatchStatus);
router.post("/update-batch-status/:id", user_auth, updateBatchStatus);

module.exports = router;

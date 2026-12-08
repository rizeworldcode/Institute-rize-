const batchService = require("../services/batchService");

exports.createBatch = async (req, res) => {
  try {
    const { batch_name, course_name } = req.body;
    if (!batch_name || !course_name) {
      return res.status(400).json({
        success: false,
        message: "Batch name and Course name are required",
      });
    }

    const result = await batchService.createBatch(req.body);
    if (result.success) {
      return res.status(201).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Create Batch Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.getAllBatches = async (req, res) => {
  try {
    const query = { ...(req.query || {}), ...(req.body || {}) };
    const result = await batchService.getAllBatches(query);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Get All Batches Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.getBatchById = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await batchService.getBatchById(id);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(404).json(result);
  } catch (error) {
    console.error("Get Batch By Id Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.updateBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await batchService.updateBatch(id, req.body);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Update Batch Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.deleteBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await batchService.deleteBatch(id);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Delete Batch Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.assignStudents = async (req, res) => {
  try {
    const { id } = req.params;
    const { students } = req.body;
    const result = await batchService.assignStudents(id, students);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Assign Students Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.removeStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { student_id } = req.body;
    const targetStudentId = student_id || req.params.student_id;
    const result = await batchService.removeStudent(id, targetStudentId);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Remove Student Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.updateBatchStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const result = await batchService.updateBatchStatus(id, status);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Update Batch Status Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.updateStudentModules = async (req, res) => {
  try {
    const student_id = req.params.student_id || req.body.student_id;
    const { completed_modules } = req.body;
    const result = await batchService.updateStudentModules(student_id, completed_modules);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Update Student Modules Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.updateStudentProfilePhoto = async (req, res) => {
  try {
    const student_id = req.params.student_id || req.body.student_id;
    const { profile_photo = "" } = req.body;
    const result = await batchService.updateStudentProfilePhoto(student_id, profile_photo);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Update Student Profile Photo Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.transferStudent = async (req, res) => {
  try {
    const fromBatchId = req.params.id || req.body.from_batch_id;
    const { to_batch_id, student } = req.body;
    const result = await batchService.transferStudent(fromBatchId, to_batch_id, student);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Transfer Student Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

exports.updateSingleModuleStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { module_name, status } = req.body;
    const result = await batchService.updateSingleModuleStatus(id, module_name, status);
    if (result.success) {
      return res.status(200).json(result);
    }
    return res.status(400).json(result);
  } catch (error) {
    console.error("Update Single Module Status Controller Error:", error);
    return res.status(500).json({ success: false, message: "Internal server error" });
  }
};

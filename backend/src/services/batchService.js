const Batch = require("../models/batchModel");
const Student = require("../models/studentModel");
const memoryCache = require("../utils/cache");

/**
 * Generate unique Batch ID like BAT-101, BAT-102, etc.
 */
async function generateNextBatchId() {
  const latestBatch = await Batch.findOne({ batch_id: { $regex: /^BAT-\d+$/i } })
    .sort({ created_at: -1 })
    .select("batch_id")
    .lean();

  let nextNum = 101;
  if (latestBatch && latestBatch.batch_id) {
    const match = latestBatch.batch_id.match(/\d+/);
    if (match) {
      nextNum = Math.max(nextNum, parseInt(match[0], 10) + 1);
    }
  }

  let candidate = `BAT-${nextNum}`;
  let exists = await Batch.findOne({ batch_id: candidate }).lean();
  while (exists) {
    nextNum += 1;
    candidate = `BAT-${nextNum}`;
    exists = await Batch.findOne({ batch_id: candidate }).lean();
  }

  return candidate;
}

exports.createBatch = async (data) => {
  try {
    const batch_id = await generateNextBatchId();

    const batch = new Batch({
      batch_id,
      batch_name: data.batch_name.trim(),
      course_name: data.course_name.trim(),
      mode: data.mode === "Online" ? "Online" : "Offline",
      status: ["Upcoming", "Running", "Completed"].includes(data.status) ? data.status : "Upcoming",
      timing: data.timing || "",
      days: data.days || "Mon - Fri",
      start_date: data.start_date ? new Date(data.start_date) : null,
      end_date: data.end_date ? new Date(data.end_date) : null,
      trainer_name: data.trainer_name || "",
      current_module: data.current_module || "",
      current_module_status: ["Running", "Upcoming", "Completed", ""].includes(data.current_module_status)
        ? data.current_module_status
        : "",
      modules: Array.isArray(data.modules)
        ? data.modules.map((m) => ({
            module_name: m.module_name,
            status: m.status || "Pending",
            trainer_name: m.trainer_name || "",
            start_date: m.start_date ? new Date(m.start_date) : null,
            end_date: m.end_date ? new Date(m.end_date) : null,
          }))
        : [],
      location_or_link: data.location_or_link || "",
      max_students: Number(data.max_students) || 20,
      students: Array.isArray(data.students) ? data.students : [],
      description: data.description || "",
    });

    const savedBatch = await batch.save();
    return {
      success: true,
      message: "Batch created successfully",
      data: savedBatch,
    };
  } catch (error) {
    console.error("Batch Service Create Error:", error);
    return { success: false, message: error.message || "Failed to create batch" };
  }
};

exports.getAllBatches = async (query = {}) => {
  try {
    const filter = {};

    if (query.status && query.status !== "All") {
      filter.status = query.status;
    }

    if (query.mode && query.mode !== "All") {
      filter.mode = query.mode;
    }

    if (query.search && query.search.trim()) {
      const q = query.search.trim();
      filter.$or = [
        { batch_name: { $regex: q, $options: "i" } },
        { batch_id: { $regex: q, $options: "i" } },
        { course_name: { $regex: q, $options: "i" } },
        { trainer_name: { $regex: q, $options: "i" } },
        { current_module: { $regex: q, $options: "i" } },
      ];
    }

    const batches = await Batch.find(filter).sort({ created_at: -1 }).lean();

    // Compute stats across all batches
    const allBatches = await Batch.find({}).lean();
    let runningBatches = 0;
    let upcomingBatches = 0;
    let completedBatches = 0;
    let onlineBatches = 0;
    let offlineBatches = 0;
    let totalStudentsInBatches = 0;

    allBatches.forEach((b) => {
      if (b.status === "Running") runningBatches++;
      else if (b.status === "Upcoming") upcomingBatches++;
      else if (b.status === "Completed") completedBatches++;

      if (b.mode === "Online") onlineBatches++;
      else offlineBatches++;

      if (Array.isArray(b.students)) {
        totalStudentsInBatches += b.students.length;
      }
    });

    return {
      success: true,
      data: batches,
      stats: {
        totalBatches: allBatches.length,
        runningBatches,
        upcomingBatches,
        completedBatches,
        onlineBatches,
        offlineBatches,
        totalStudentsInBatches,
      },
    };
  } catch (error) {
    console.error("Batch Service Get All Error:", error);
    return { success: false, message: error.message || "Failed to fetch batches" };
  }
};

exports.getBatchById = async (id) => {
  try {
    const batch = await Batch.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
    }).lean();

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    return { success: true, data: batch };
  } catch (error) {
    console.error("Batch Service Get By Id Error:", error);
    return { success: false, message: error.message || "Failed to fetch batch" };
  }
};

exports.updateBatch = async (id, data) => {
  try {
    const updatePayload = {
      ...data,
      updated_at: new Date(),
    };

    if (data.start_date !== undefined) {
      updatePayload.start_date = data.start_date ? new Date(data.start_date) : null;
    }
    if (data.end_date !== undefined) {
      updatePayload.end_date = data.end_date ? new Date(data.end_date) : null;
    }
    if (Array.isArray(data.modules)) {
      updatePayload.modules = data.modules.map((m) => ({
        module_name: m.module_name,
        status: m.status || "Pending",
        trainer_name: m.trainer_name || "",
        start_date: m.start_date ? new Date(m.start_date) : null,
        end_date: m.end_date ? new Date(m.end_date) : null,
      }));
    }
    if (data.max_students) updatePayload.max_students = Number(data.max_students);

    const batch = await Batch.findOneAndUpdate(
      {
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
      },
      { $set: updatePayload },
      { new: true, runValidators: true }
    );

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    return {
      success: true,
      message: "Batch updated successfully",
      data: batch,
    };
  } catch (error) {
    console.error("Batch Service Update Error:", error);
    return { success: false, message: error.message || "Failed to update batch" };
  }
};

exports.deleteBatch = async (id) => {
  try {
    const batch = await Batch.findOneAndDelete({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
    });

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    return { success: true, message: "Batch deleted successfully" };
  } catch (error) {
    console.error("Batch Service Delete Error:", error);
    return { success: false, message: error.message || "Failed to delete batch" };
  }
};

exports.assignStudents = async (id, newStudents = []) => {
  try {
    const batch = await Batch.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
    });

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    if (!Array.isArray(newStudents) || newStudents.length === 0) {
      return { success: false, message: "No students provided to assign" };
    }

    // Fetch latest completed_modules from Student documents so batch roster starts synced
    const studentIdList = newStudents.map((s) => s.student_id).filter(Boolean);
    const studentDocs = await Student.find({ student_ID: { $in: studentIdList } })
      .select("student_ID completed_modules")
      .lean();
    const studentModsMap = new Map(
      studentDocs.map((doc) => [
        doc.student_ID,
        Array.isArray(doc.completed_modules) ? doc.completed_modules : [],
      ])
    );

    // Filter out students already in batch by student_id
    const existingIds = new Set(batch.students.map((s) => s.student_id));
    let addedCount = 0;

    newStudents.forEach((st) => {
      if (st.student_id && !existingIds.has(st.student_id)) {
        const syncedModules = Array.isArray(st.completed_modules)
          ? st.completed_modules
          : studentModsMap.get(st.student_id) || [];
        const joinDate = st.joining_date ? new Date(st.joining_date) : new Date();
        batch.students.push({
          student_id: st.student_id,
          student_name: st.student_name || "Unknown",
          phone: st.phone || "",
          email: st.email || "",
          course_enrolled: st.course_enrolled || batch.course_name,
          completed_modules: syncedModules,
          joining_date: joinDate,
          enrolled_at: new Date(),
          status: "Active",
        });
        existingIds.add(st.student_id);
        addedCount++;
      }
    });

    batch.updated_at = new Date();
    await batch.save();

    return {
      success: true,
      message: `${addedCount} student(s) assigned to batch`,
      data: batch,
    };
  } catch (error) {
    console.error("Batch Service Assign Students Error:", error);
    return { success: false, message: error.message || "Failed to assign students" };
  }
};

exports.removeStudent = async (id, student_id) => {
  try {
    const batch = await Batch.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
    });

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    batch.students = batch.students.filter(
      (s) => s.student_id !== student_id && String(s._id) !== student_id
    );
    batch.updated_at = new Date();
    await batch.save();

    return {
      success: true,
      message: "Student removed from batch",
      data: batch,
    };
  } catch (error) {
    console.error("Batch Service Remove Student Error:", error);
    return { success: false, message: error.message || "Failed to remove student" };
  }
};

exports.updateBatchStatus = async (id, status) => {
  try {
    if (!["Upcoming", "Running", "Completed"].includes(status)) {
      return { success: false, message: "Invalid status value" };
    }

    const batch = await Batch.findOneAndUpdate(
      {
        $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
      },
      { $set: { status, updated_at: new Date() } },
      { new: true }
    );

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    return {
      success: true,
      message: `Batch status updated to ${status}`,
      data: batch,
    };
  } catch (error) {
    console.error("Batch Service Update Status Error:", error);
    return { success: false, message: error.message || "Failed to update status" };
  }
};

exports.updateStudentModules = async (student_id, completed_modules = []) => {
  try {
    if (!student_id) {
      return { success: false, message: "Student ID is required" };
    }

    const cleanModules = Array.isArray(completed_modules)
      ? [...new Set(completed_modules.map((m) => String(m).trim()).filter(Boolean))]
      : [];

    // 1. Update Student document
    await Student.findOneAndUpdate(
      { student_ID: student_id },
      { $set: { completed_modules: cleanModules, updatedAt: new Date() } }
    );

    // 2. Sync across all Batches where this student is enrolled
    await Batch.updateMany(
      { "students.student_id": student_id },
      { $set: { "students.$[elem].completed_modules": cleanModules, updated_at: new Date() } },
      { arrayFilters: [{ "elem.student_id": student_id }] }
    );

    // Clear student caches so dashboard & directory immediately reflect changes
    memoryCache.del("all_students");
    memoryCache.del("admin_dashboard");

    return {
      success: true,
      message: "Student module progress updated",
      data: { student_id, completed_modules: cleanModules },
    };
  } catch (error) {
    console.error("Update Student Modules Error:", error);
    return { success: false, message: error.message || "Failed to update student modules" };
  }
};

exports.transferStudent = async (fromBatchId, toBatchId, studentData) => {
  try {
    if (!fromBatchId || !toBatchId || !studentData?.student_id) {
      return { success: false, message: "Source batch, target batch, and student ID are required" };
    }

    const sourceBatch = await Batch.findOne({
      $or: [{ _id: fromBatchId.match(/^[0-9a-fA-F]{24}$/) ? fromBatchId : null }, { batch_id: fromBatchId }],
    });

    const targetBatch = await Batch.findOne({
      $or: [{ _id: toBatchId.match(/^[0-9a-fA-F]{24}$/) ? toBatchId : null }, { batch_id: toBatchId }],
    });

    if (!sourceBatch) {
      return { success: false, message: "Source batch not found" };
    }
    if (!targetBatch) {
      return { success: false, message: "Target batch not found" };
    }
    if (String(sourceBatch._id) === String(targetBatch._id)) {
      return { success: false, message: "Cannot transfer to the same batch" };
    }

    const existingStudentEntry = sourceBatch.students.find(
      (s) => s.student_id === studentData.student_id
    );

    // Remove from source batch
    sourceBatch.students = sourceBatch.students.filter(
      (s) => s.student_id !== studentData.student_id
    );
    sourceBatch.updated_at = new Date();
    await sourceBatch.save();

    // Add to target batch if not already present
    const alreadyInTarget = targetBatch.students.some(
      (s) => s.student_id === studentData.student_id
    );

    if (!alreadyInTarget) {
      const studentDoc = await Student.findOne({ student_ID: studentData.student_id })
        .select("completed_modules")
        .lean();

      const completedMods =
        Array.isArray(studentDoc?.completed_modules) && studentDoc.completed_modules.length > 0
          ? studentDoc.completed_modules
          : existingStudentEntry?.completed_modules || studentData.completed_modules || [];

      const joinDate = studentData.joining_date ? new Date(studentData.joining_date) : new Date();

      targetBatch.students.push({
        student_id: studentData.student_id,
        student_name: existingStudentEntry?.student_name || studentData.student_name || "Unknown",
        phone: existingStudentEntry?.phone || studentData.phone || "",
        email: existingStudentEntry?.email || studentData.email || "",
        course_enrolled:
          existingStudentEntry?.course_enrolled ||
          studentData.course_enrolled ||
          targetBatch.course_name,
        completed_modules: completedMods,
        joining_date: joinDate,
        enrolled_at: new Date(),
        status: "Active",
      });
      targetBatch.updated_at = new Date();
      await targetBatch.save();
    }

    return {
      success: true,
      message: `Student transferred to ${targetBatch.batch_name}`,
      sourceBatch,
      targetBatch,
    };
  } catch (error) {
    console.error("Transfer Student Error:", error);
    return { success: false, message: error.message || "Failed to transfer student" };
  }
};

const Batch = require("../models/batchModel");
const Student = require("../models/studentModel");
const memoryCache = require("../utils/cache");

/**
 * Current calendar date in IST (Asia/Kolkata) formatted as YYYY-MM-DD.
 */
function getTodayISTDateStr() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}

function toDateStr(d) {
  if (!d) return "";
  const parsed = new Date(d);
  if (isNaN(parsed.getTime())) return "";
  return parsed.toISOString().slice(0, 10);
}

/**
 * Compute automatic module status based on start_date / end_date vs today.
 * Returns null if no dates are configured on the module.
 */
function computeAutoModuleStatus(mod, todayStr = getTodayISTDateStr()) {
  const startStr = toDateStr(mod.start_date);
  const endStr = toDateStr(mod.end_date);
  if (!startStr && !endStr) return null;

  if (endStr && todayStr > endStr) return "Completed";
  if (startStr && todayStr >= startStr) return "Running";
  if (startStr && todayStr < startStr) return "Upcoming";
  if (endStr && todayStr <= endStr) return "Running";
  return null;
}

/**
 * Sync module statuses date-wise (skipping modules with manual_status_override: true)
 * and align batch.current_module / current_module_status automatically when modules advance.
 * Returns true if any field on the batch changed.
 */
function syncBatchModulesByDate(batch) {
  if (!batch || !Array.isArray(batch.modules) || batch.modules.length === 0) {
    return false;
  }

  const todayStr = getTodayISTDateStr();
  let changed = false;

  batch.modules.forEach((mod) => {
    if (!mod.manual_status_override) {
      const autoStatus = computeAutoModuleStatus(mod, todayStr);
      if (autoStatus && mod.status !== autoStatus) {
        mod.status = autoStatus;
        changed = true;
      }
    }
  });

  // Sort helper by start_date ascending
  const byStartDate = (a, b) => {
    const aTime = a.start_date ? new Date(a.start_date).getTime() : Number.MAX_SAFE_INTEGER;
    const bTime = b.start_date ? new Date(b.start_date).getTime() : Number.MAX_SAFE_INTEGER;
    return aTime - bTime;
  };

  const runningMods = batch.modules.filter((m) => m.status === "Running").sort(byStartDate);
  const upcomingMods = batch.modules.filter((m) => m.status === "Upcoming").sort(byStartDate);

  if (runningMods.length > 0) {
    const chosen =
      runningMods.find((m) => m.module_name === batch.current_module) || runningMods[0];
    if (batch.current_module !== chosen.module_name || batch.current_module_status !== "Running") {
      batch.current_module = chosen.module_name;
      batch.current_module_status = "Running";
      changed = true;
    }
  } else if (upcomingMods.length > 0) {
    const chosen =
      upcomingMods.find((m) => m.module_name === batch.current_module) || upcomingMods[0];
    if (batch.current_module !== chosen.module_name || batch.current_module_status !== "Upcoming") {
      batch.current_module = chosen.module_name;
      batch.current_module_status = "Upcoming";
      changed = true;
    }
  } else if (batch.current_module) {
    const currentModObj = batch.modules.find((m) => m.module_name === batch.current_module);
    if (currentModObj && ["Running", "Upcoming", "Completed"].includes(currentModObj.status)) {
      if (batch.current_module_status !== currentModObj.status) {
        batch.current_module_status = currentModObj.status;
        changed = true;
      }
    }
  }

  return changed;
}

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
          manual_status_override: Boolean(m.manual_status_override),
        }))
        : [],
      location_or_link: data.location_or_link || "",
      max_students: Number(data.max_students) || 20,
      students: Array.isArray(data.students) ? data.students : [],
      description: data.description || "",
    });

    syncBatchModulesByDate(batch);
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
    // First sync date-wise module statuses across all batches so updates persist before filtering
    const allBatches = await Batch.find({}).sort({ created_at: -1 }).lean();
    const syncPromises = [];
    allBatches.forEach((b) => {
      if (syncBatchModulesByDate(b)) {
        syncPromises.push(
          Batch.updateOne(
            { _id: b._id },
            {
              $set: {
                modules: b.modules,
                current_module: b.current_module,
                current_module_status: b.current_module_status,
                updated_at: new Date(),
              },
            }
          )
        );
      }
    });
    if (syncPromises.length > 0) {
      await Promise.all(syncPromises);
    }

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

    const batches =
      Object.keys(filter).length === 0
        ? allBatches
        : await Batch.find(filter).sort({ created_at: -1 }).lean();

    // Enrich enrolled batch students with latest Student profile_photo
    const allStudentIds = Array.from(
      new Set(
        batches.flatMap((b) =>
          Array.isArray(b.students) ? b.students.map((s) => s.student_id).filter(Boolean) : []
        )
      )
    );
    if (allStudentIds.length > 0) {
      const studentPhotoDocs = await Student.find({ student_ID: { $in: allStudentIds } })
        .select("student_ID profile_photo")
        .lean();
      const photoMap = new Map(
        studentPhotoDocs.map((doc) => [doc.student_ID, doc.profile_photo || ""])
      );
      batches.forEach((b) => {
        if (Array.isArray(b.students)) {
          b.students.forEach((s) => {
            if (!s.profile_photo && photoMap.get(s.student_id)) {
              s.profile_photo = photoMap.get(s.student_id);
            }
          });
        }
      });
    }

    // Compute stats across all batches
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

    if (syncBatchModulesByDate(batch)) {
      await Batch.updateOne(
        { _id: batch._id },
        {
          $set: {
            modules: batch.modules,
            current_module: batch.current_module,
            current_module_status: batch.current_module_status,
            updated_at: new Date(),
          },
        }
      );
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
        manual_status_override: Boolean(m.manual_status_override),
      }));
    }
    if (data.max_students) updatePayload.max_students = Number(data.max_students);

    // Pre-sync date-wise statuses for non-manually-overridden modules
    if (Array.isArray(updatePayload.modules)) {
      const dummy = {
        modules: updatePayload.modules,
        current_module: updatePayload.current_module,
        current_module_status: updatePayload.current_module_status,
      };
      syncBatchModulesByDate(dummy);
      updatePayload.modules = dummy.modules;
      if (dummy.current_module) {
        updatePayload.current_module = dummy.current_module;
        updatePayload.current_module_status = dummy.current_module_status;
      }
    }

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

    // Fetch latest completed_modules and profile_photo from Student documents so batch roster starts synced
    const studentIdList = newStudents.map((s) => s.student_id).filter(Boolean);
    const studentDocs = await Student.find({ student_ID: { $in: studentIdList } })
      .select("student_ID completed_modules profile_photo")
      .lean();
    const studentModsMap = new Map(
      studentDocs.map((doc) => [
        doc.student_ID,
        Array.isArray(doc.completed_modules) ? doc.completed_modules : [],
      ])
    );
    const studentPhotoMap = new Map(
      studentDocs.map((doc) => [doc.student_ID, doc.profile_photo || ""])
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
          profile_photo: st.profile_photo || studentPhotoMap.get(st.student_id) || "",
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

/**
 * Manually update a single module's status or switch it back to date-wise Auto mode.
 * @param {string} id - Batch _id or batch_id
 * @param {string} moduleName - Name of the module inside batch.modules
 * @param {string} status - "Pending" | "Upcoming" | "Running" | "Completed" | "auto"
 */
exports.updateSingleModuleStatus = async (id, moduleName, status) => {
  try {
    if (!moduleName || !status) {
      return { success: false, message: "Module name and status are required" };
    }

    const batch = await Batch.findOne({
      $or: [{ _id: id.match(/^[0-9a-fA-F]{24}$/) ? id : null }, { batch_id: id }],
    });

    if (!batch) {
      return { success: false, message: "Batch not found" };
    }

    const targetMod = batch.modules.find(
      (m) => m.module_name.toLowerCase() === moduleName.trim().toLowerCase()
    );

    if (!targetMod) {
      return { success: false, message: `Module "${moduleName}" not found in batch` };
    }

    if (status === "auto") {
      targetMod.manual_status_override = false;
      const autoStatus = computeAutoModuleStatus(targetMod);
      if (autoStatus) {
        targetMod.status = autoStatus;
      } else {
        targetMod.status = "Pending";
      }
      syncBatchModulesByDate(batch);
    } else {
      if (!["Pending", "Upcoming", "Running", "Completed"].includes(status)) {
        return { success: false, message: "Invalid module status" };
      }
      targetMod.status = status;
      targetMod.manual_status_override = true;

      if (status === "Running") {
        batch.current_module = targetMod.module_name;
        batch.current_module_status = "Running";
      } else if (batch.current_module === targetMod.module_name) {
        if (status === "Upcoming" || status === "Completed") {
          batch.current_module_status = status;
        } else {
          // If current module was moved back to Pending, try finding another Running/Upcoming module
          syncBatchModulesByDate(batch);
          if (batch.current_module === targetMod.module_name && targetMod.status === "Pending") {
            batch.current_module = "";
            batch.current_module_status = "";
          }
        }
      }
    }

    batch.updated_at = new Date();
    await batch.save();

    return {
      success: true,
      message:
        status === "auto"
          ? `${targetMod.module_name} switched to Auto (date-wise)`
          : `${targetMod.module_name} marked ${status}`,
      data: batch,
    };
  } catch (error) {
    console.error("Update Single Module Status Error:", error);
    return { success: false, message: error.message || "Failed to update module status" };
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
        .select("completed_modules profile_photo")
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
        profile_photo:
          studentDoc?.profile_photo ||
          existingStudentEntry?.profile_photo ||
          studentData.profile_photo ||
          "",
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

function sanitizeStudentPhoto(val) {
  const str = String(val || "").trim();
  if (!str) return "";
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(str)) {
    return str;
  }
  if (/^https?:\/\/\S+$/i.test(str)) {
    return str;
  }
  return null;
}

exports.updateStudentProfilePhoto = async (student_id, profile_photo = "") => {
  try {
    if (!student_id) {
      return { success: false, message: "Student ID is required" };
    }

    const cleanPhoto = sanitizeStudentPhoto(profile_photo);
    if (cleanPhoto === null) {
      return { success: false, message: "Invalid profile photo format" };
    }

    const updatedStudent = await Student.findOneAndUpdate(
      { student_ID: student_id },
      { $set: { profile_photo: cleanPhoto, updatedAt: new Date() } },
      { new: true }
    )
      .select("student_ID profile_photo")
      .lean();

    const batchUpdate = await Batch.updateMany(
      { "students.student_id": student_id },
      { $set: { "students.$[elem].profile_photo": cleanPhoto, updated_at: new Date() } },
      { arrayFilters: [{ "elem.student_id": student_id }] }
    );

    if (!updatedStudent && (batchUpdate?.matchedCount || 0) === 0) {
      return { success: false, message: "Student not found in database" };
    }

    const persistedPhoto = updatedStudent
      ? updatedStudent.profile_photo ?? ""
      : cleanPhoto;

    memoryCache.del("all_students");
    memoryCache.del("admin_dashboard");

    return {
      success: true,
      message: persistedPhoto
        ? "Student profile photo saved to database"
        : "Student profile photo removed from database",
      data: {
        student_id,
        profile_photo: persistedPhoto,
        saved_in_student: Boolean(updatedStudent),
      },
    };
  } catch (error) {
    console.error("Update Student Profile Photo Error:", error);
    return { success: false, message: error.message || "Failed to update profile photo" };
  }
};

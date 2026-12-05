const bcrypt = require("bcryptjs");
const teacher_model = require("../models/techersModel");

async function generateNextTrainerId() {
    const existing = await teacher_model.find({}, { techer_ID: 1 }).lean();
    let maxNum = 100;
    for (const item of existing) {
        const match = String(item.techer_ID || "").match(/^TR-(\d+)$/i);
        if (match) {
            const num = parseInt(match[1], 10);
            if (num > maxNum) maxNum = num;
        }
    }
    return `TR-${maxNum + 1}`;
}

function stripHashedPassword(doc) {
    if (!doc) return doc;
    const obj = typeof doc.toObject === "function" ? doc.toObject() : { ...doc };
    delete obj.password;
    return obj;
}

function sanitizeProfilePic(val) {
    const str = String(val || "").trim();
    if (!str) return "";
    if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(str)) {
        return str;
    }
    if (/^https?:\/\/\S+$/i.test(str)) {
        return str;
    }
    return "";
}

exports.add_teacher = async (req, res) => {
    try {
        const {
            techer_name,
            techer_ID,
            course_name = "",
            phone = "",
            email = "",
            address = "",
            profile_pic = "",
            password = "",
            is_active = true,
        } = req.body;

        const trimmedName = String(techer_name || "").trim();
        if (!trimmedName) {
            return {
                message: "Trainer name is required",
                success: false,
            };
        }

        const finalTrainerId = String(techer_ID || "").trim() || (await generateNextTrainerId());

        const existingTeacher = await teacher_model.findOne({ techer_ID: finalTrainerId });
        if (existingTeacher) {
            return {
                message: `Trainer ID "${finalTrainerId}" already exists`,
                success: false,
            };
        }

        const rawPassword = String(password || "").trim();
        const hashedPassword = rawPassword ? await bcrypt.hash(rawPassword, 10) : "";

        const teacher_Data = new teacher_model({
            techer_name: trimmedName,
            techer_ID: finalTrainerId,
            course_name: String(course_name || "").trim(),
            phone: String(phone || "").trim(),
            email: String(email || "").trim(),
            address: String(address || "").trim(),
            profile_pic: sanitizeProfilePic(profile_pic),
            password: hashedPassword,
            plain_password: rawPassword,
            is_active: Boolean(is_active),
        });

        const saved = await teacher_Data.save();

        return {
            teacher_Data: stripHashedPassword(saved),
            message: "Trainer added successfully",
            success: true,
        };
    } catch (error) {
        console.log(error);
        return {
            message: error.message || "Internal server error",
            success: false,
        };
    }
};

exports.allTeachers = async (req, res) => {
    try {
        const teachers = await teacher_model
            .find({})
            .select("-password -plain_password")
            .sort({ created_at: -1 });
        return {
            success: true,
            data: teachers,
        };
    } catch (error) {
        console.log("Error fetching teachers:", error);
        return {
            success: false,
            message: error.message || "Internal server error",
        };
    }
};

exports.adminGetAllTrainers = async (req, res) => {
    try {
        const trainers = await teacher_model
            .find({})
            .select("-password")
            .sort({ created_at: -1 });
        return {
            success: true,
            data: trainers,
        };
    } catch (error) {
        console.log("Error fetching admin trainers:", error);
        return {
            success: false,
            message: error.message || "Internal server error",
        };
    }
};

exports.updateTrainer = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            techer_name,
            techer_ID,
            course_name,
            phone,
            email,
            address,
            profile_pic,
            password,
            is_active,
        } = req.body;

        const trainer = await teacher_model.findById(id);
        if (!trainer) {
            return {
                success: false,
                message: "Trainer not found",
            };
        }

        if (techer_ID !== undefined) {
            const nextId = String(techer_ID).trim();
            if (!nextId) {
                return { success: false, message: "Trainer ID cannot be empty" };
            }
            if (nextId !== trainer.techer_ID) {
                const duplicate = await teacher_model.findOne({ techer_ID: nextId, _id: { $ne: id } });
                if (duplicate) {
                    return { success: false, message: `Trainer ID "${nextId}" already exists` };
                }
                trainer.techer_ID = nextId;
            }
        }

        if (techer_name !== undefined) {
            const trimmedName = String(techer_name).trim();
            if (!trimmedName) {
                return { success: false, message: "Trainer name cannot be empty" };
            }
            trainer.techer_name = trimmedName;
        }

        if (course_name !== undefined) trainer.course_name = String(course_name).trim();
        if (phone !== undefined) trainer.phone = String(phone).trim();
        if (email !== undefined) trainer.email = String(email).trim();
        if (address !== undefined) trainer.address = String(address).trim();
        if (profile_pic !== undefined) trainer.profile_pic = sanitizeProfilePic(profile_pic);
        if (is_active !== undefined) trainer.is_active = Boolean(is_active);

        if (password !== undefined && String(password).trim() !== "") {
            const rawPassword = String(password).trim();
            trainer.password = await bcrypt.hash(rawPassword, 10);
            trainer.plain_password = rawPassword;
        }

        trainer.updated_at = new Date();
        const updated = await trainer.save();

        return {
            success: true,
            message: "Trainer updated successfully",
            teacher_Data: stripHashedPassword(updated),
        };
    } catch (error) {
        console.log("Error updating trainer:", error);
        return {
            success: false,
            message: error.message || "Internal server error",
        };
    }
};

exports.deleteTrainer = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await teacher_model.findByIdAndDelete(id);
        if (!deleted) {
            return {
                success: false,
                message: "Trainer not found",
            };
        }
        return {
            success: true,
            message: "Trainer deleted successfully",
        };
    } catch (error) {
        console.log("Error deleting trainer:", error);
        return {
            success: false,
            message: error.message || "Internal server error",
        };
    }
};

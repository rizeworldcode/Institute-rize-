const mongoose = require("mongoose");

const BatchStudentSchema = new mongoose.Schema(
  {
    student_id: {
      type: String, // e.g., "RW-1234"
      required: true,
      trim: true,
    },
    student_name: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    email: {
      type: String,
      default: "",
      trim: true,
    },
    profile_photo: {
      type: String,
      default: "",
    },
    course_enrolled: {
      type: String,
      default: "",
      trim: true,
    },
    completed_modules: {
      type: [String],
      default: [],
    },
    joining_date: {
      type: Date,
      default: Date.now,
    },
    enrolled_at: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: ["Active", "Completed", "Dropped"],
      default: "Active",
    },
  },
  { _id: true }
);

const BatchModuleSchema = new mongoose.Schema(
  {
    module_name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["Pending", "Upcoming", "Running", "Completed"],
      default: "Pending",
    },
    trainer_name: {
      type: String,
      default: "",
      trim: true,
    },
    start_date: {
      type: Date,
      default: null,
    },
    end_date: {
      type: Date,
      default: null,
    },
    manual_status_override: {
      type: Boolean,
      default: false,
    },
  },
  { _id: true }
);

const BatchSchema = new mongoose.Schema(
  {
    batch_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    batch_name: {
      type: String,
      required: [true, "Batch name is required"],
      trim: true,
    },
    course_name: {
      type: String,
      required: [true, "Course name is required"],
      trim: true,
    },
    mode: {
      type: String,
      enum: ["Online", "Offline"],
      default: "Offline",
    },
    status: {
      type: String,
      enum: ["Upcoming", "Running", "Completed"],
      default: "Upcoming",
    },
    timing: {
      type: String,
      default: "",
      trim: true,
    },
    days: {
      type: String,
      default: "Mon - Fri",
      trim: true,
    },
    start_date: {
      type: Date,
      default: null,
    },
    end_date: {
      type: Date,
      default: null,
    },
    trainer_name: {
      type: String,
      default: "",
      trim: true,
    },
    current_module: {
      type: String,
      default: "",
      trim: true,
    },
    current_module_status: {
      type: String,
      enum: ["Running", "Upcoming", "Completed", ""],
      default: "",
    },
    modules: {
      type: [BatchModuleSchema],
      default: [],
    },
    location_or_link: {
      type: String,
      default: "",
      trim: true,
    },
    max_students: {
      type: Number,
      default: 20,
    },
    students: [BatchStudentSchema],
    description: {
      type: String,
      default: "",
      trim: true,
    },
    created_at: {
      type: Date,
      default: Date.now,
    },
    updated_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: { createdAt: "created_at", updatedAt: "updated_at" } }
);

module.exports = mongoose.model("Batch", BatchSchema);

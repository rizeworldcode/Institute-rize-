import { useState, useEffect } from "react";
import {
  HiXMark as X,
  HiCalendarDays as Calendar,
  HiClock as Clock,
  HiMapPin as MapPin,
  HiVideoCamera as Video,
  HiUsers as Users,
  HiBookOpen as BookOpen,
  HiSquare3Stack3D as Layers,
  HiCheckCircle as CheckCircle2,
  HiSparkles as Sparkles
} from "react-icons/hi2";
import { RiUserFollowFill as UserCheck, RiRestartFill as RotateCcw } from "react-icons/ri";
import { Batch, BatchMode, BatchModule, BatchModuleStatus, BatchStatus } from "../types";
import { getApiUrl } from "../../../utils/api";

interface BatchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (batch: Batch) => void;
  editingBatch?: Batch | null;
}

const COMMON_COURSES = [
  "Master in AI & Digital Marketing",
  "Graphic Design & Branding",
  "Video Editing & Motion Graphics",
  "Performance Marketing & Meta Ads",
  "Full Stack Website Development",
  "SEO & Content Mastery",
];

export const MASTER_COURSE_MODULES = [
  "Web Development",
  "Graphic Design",
  "Video Editing",
  "SEO",
  "SMM",
  "Performance Marketing",
  "Portfolio & AI Tools",
];

const createDefaultModules = (): BatchModule[] =>
  MASTER_COURSE_MODULES.map((m) => ({
    module_name: m,
    status: "Pending",
    trainer_name: "",
    start_date: "",
    end_date: "",
    manual_status_override: false,
  }));

const toInputDate = (d?: string | null) => {
  if (!d) return "";
  const parsed = new Date(d);
  if (isNaN(parsed.getTime())) return "";
  return parsed.toISOString().split("T")[0];
};

export function computeDateWiseStatus(
  startDate?: string | null,
  endDate?: string | null
): BatchModuleStatus | null {
  const startStr = toInputDate(startDate);
  const endStr = toInputDate(endDate);
  if (!startStr && !endStr) return null;

  const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  if (endStr && todayStr > endStr) return "Completed";
  if (startStr && todayStr >= startStr) return "Running";
  if (startStr && todayStr < startStr) return "Upcoming";
  if (endStr && todayStr <= endStr) return "Running";
  return null;
}

export function BatchModal({ isOpen, onClose, onSave, editingBatch }: BatchModalProps) {
  const [batchName, setBatchName] = useState("");
  const [courseName, setCourseName] = useState("");
  const [mode, setMode] = useState<BatchMode>("Offline");
  const [status, setStatus] = useState<BatchStatus>("Upcoming");
  const [timing, setTiming] = useState("10:00 AM - 12:00 PM");
  const [days, setDays] = useState("Mon - Fri");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [trainerName, setTrainerName] = useState("");
  const [currentModule, setCurrentModule] = useState("");
  const [currentModuleStatus, setCurrentModuleStatus] = useState<"Running" | "Upcoming" | "Completed" | "">("Running");
  const [modules, setModules] = useState<BatchModule[]>(createDefaultModules());
  const [showModulesSection, setShowModulesSection] = useState(false);
  const [locationOrLink, setLocationOrLink] = useState("");
  const [maxStudents, setMaxStudents] = useState(20);
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (editingBatch) {
      setBatchName(editingBatch.batch_name || "");
      setCourseName(editingBatch.course_name || "");
      setMode(editingBatch.mode || "Offline");
      setStatus(editingBatch.status || "Upcoming");
      setTiming(editingBatch.timing || "10:00 AM - 12:00 PM");
      setDays(editingBatch.days || "Mon - Fri");
      setStartDate(editingBatch.start_date ? new Date(editingBatch.start_date).toISOString().split("T")[0] : "");
      setEndDate(editingBatch.end_date ? new Date(editingBatch.end_date).toISOString().split("T")[0] : "");
      setTrainerName(editingBatch.trainer_name || "");
      setCurrentModule(editingBatch.current_module || "");
      setCurrentModuleStatus(editingBatch.current_module_status || "Running");

      const existingModules = Array.isArray(editingBatch.modules) && editingBatch.modules.length > 0
        ? MASTER_COURSE_MODULES.map((modName) => {
            const found = editingBatch.modules?.find(
              (em) => em.module_name.toLowerCase() === modName.toLowerCase()
            );
            return found
              ? {
                  ...found,
                  module_name: modName,
                  start_date: toInputDate(found.start_date),
                  end_date: toInputDate(found.end_date),
                  manual_status_override: Boolean(found.manual_status_override),
                }
              : {
                  module_name: modName,
                  status: "Pending" as BatchModuleStatus,
                  trainer_name: "",
                  start_date: "",
                  end_date: "",
                  manual_status_override: false,
                };
          })
        : createDefaultModules();

      setModules(existingModules);

      const isMaster =
        (editingBatch.course_name || "").toLowerCase().includes("master") ||
        Boolean(editingBatch.current_module) ||
        existingModules.some(
          (m) =>
            m.status !== "Pending" ||
            m.trainer_name.trim() !== "" ||
            Boolean(m.start_date) ||
            Boolean(m.end_date)
        );
      setShowModulesSection(isMaster);

      setLocationOrLink(editingBatch.location_or_link || "");
      setMaxStudents(editingBatch.max_students || 20);
      setDescription(editingBatch.description || "");
    } else {
      setBatchName("");
      setCourseName("");
      setMode("Offline");
      setStatus("Upcoming");
      setTiming("10:00 AM - 12:00 PM");
      setDays("Mon - Fri");
      setStartDate("");
      setEndDate("");
      setTrainerName("");
      setCurrentModule("");
      setCurrentModuleStatus("Running");
      setModules(createDefaultModules());
      setShowModulesSection(false);
      setLocationOrLink("");
      setMaxStudents(20);
      setDescription("");
    }
    setError("");
  }, [editingBatch, isOpen]);

  // Auto-open modules section when "Master" course is typed/selected
  const handleCourseChange = (val: string) => {
    setCourseName(val);
    if (val.toLowerCase().includes("master")) {
      setShowModulesSection(true);
    }
  };

  // Update individual module row and support both date-wise Auto status & Manual override
  const handleModuleChange = (
    index: number,
    field: "status" | "trainer_name" | "start_date" | "end_date" | "reset_auto",
    value: string
  ) => {
    setModules((prev) => {
      const updated = [...prev];
      const current = updated[index];

      if (field === "status") {
        updated[index] = {
          ...current,
          status: value as BatchModuleStatus,
          manual_status_override: true,
        };
      } else if (field === "reset_auto") {
        const autoStatus = computeDateWiseStatus(current.start_date, current.end_date);
        updated[index] = {
          ...current,
          status: autoStatus || "Pending",
          manual_status_override: false,
        };
      } else if (field === "start_date" || field === "end_date") {
        const nextMod: BatchModule = {
          ...current,
          [field]: value,
        };
        if (!nextMod.manual_status_override) {
          const autoStatus = computeDateWiseStatus(nextMod.start_date, nextMod.end_date);
          if (autoStatus) {
            nextMod.status = autoStatus;
          }
        }
        updated[index] = nextMod;
      } else {
        updated[index] = {
          ...current,
          [field]: value,
        };
      }

      const targetMod = updated[index];

      // Sync active/current module if user sets Running/Upcoming or auto-date detects Running
      if (targetMod.status === "Running" || (field === "status" && targetMod.status === "Upcoming")) {
        setCurrentModule(targetMod.module_name);
        setCurrentModuleStatus(targetMod.status);
        if (targetMod.trainer_name.trim()) {
          setTrainerName(targetMod.trainer_name.trim());
        }
      } else if (field === "status" || field === "start_date" || field === "end_date" || field === "reset_auto") {
        const byStart = (a: BatchModule, b: BatchModule) => {
          const aTime = a.start_date ? new Date(a.start_date).getTime() : Number.MAX_SAFE_INTEGER;
          const bTime = b.start_date ? new Date(b.start_date).getTime() : Number.MAX_SAFE_INTEGER;
          return aTime - bTime;
        };
        const runningMod = updated.filter((m) => m.status === "Running").sort(byStart)[0];
        const upcomingMod = updated.filter((m) => m.status === "Upcoming").sort(byStart)[0];
        if (runningMod) {
          setCurrentModule(runningMod.module_name);
          setCurrentModuleStatus("Running");
        } else if (upcomingMod) {
          setCurrentModule(upcomingMod.module_name);
          setCurrentModuleStatus("Upcoming");
        }
      }

      if (
        field === "trainer_name" &&
        currentModule === targetMod.module_name &&
        value.trim()
      ) {
        setTrainerName(value.trim());
      }

      return updated;
    });
  };

  // When user picks current module from quick selector, sync into modules array too
  const handleSelectCurrentModule = (modName: string) => {
    if (currentModule === modName) {
      setCurrentModule("");
      return;
    }
    setCurrentModule(modName);
    const activeStatus = currentModuleStatus || (status === "Upcoming" ? "Upcoming" : "Running");
    setCurrentModuleStatus(activeStatus);

    setModules((prev) =>
      prev.map((m) => {
        if (m.module_name === modName) {
          if (m.trainer_name.trim()) {
            setTrainerName(m.trainer_name.trim());
          }
          return {
            ...m,
            status: (activeStatus as BatchModuleStatus) || "Running",
            manual_status_override: true,
            trainer_name: m.trainer_name || trainerName,
          };
        }
        return m;
      })
    );
  };

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchName.trim()) {
      setError("Please enter a batch name");
      return;
    }
    if (!courseName.trim()) {
      setError("Please enter the course name for this batch");
      return;
    }

    setLoading(true);
    setError("");

    // Re-evaluate auto date-wise modules right before submit and keep current module trainer synced
    const finalModules = showModulesSection
      ? modules.map((m) => {
          const computedStatus = !m.manual_status_override
            ? computeDateWiseStatus(m.start_date, m.end_date) || m.status
            : m.status;
          const resolvedStatus =
            m.module_name === currentModule && m.manual_status_override
              ? ((currentModuleStatus || computedStatus || "Running") as BatchModuleStatus)
              : computedStatus;
          return {
            ...m,
            status: resolvedStatus,
            trainer_name:
              m.module_name === currentModule
                ? m.trainer_name.trim() || trainerName.trim()
                : m.trainer_name.trim(),
          };
        })
      : [];

    const activeModObj =
      finalModules.find((m) => m.module_name === currentModule) ||
      finalModules.find((m) => m.status === "Running") ||
      finalModules.find((m) => m.status === "Upcoming");
    const effectiveTrainer =
      (activeModObj?.trainer_name && activeModObj.trainer_name.trim()) || trainerName.trim();

    try {
      const token = localStorage.getItem("adminAuthToken");
      const url = editingBatch
        ? getApiUrl(`/batches/${editingBatch._id || editingBatch.batch_id}`)
        : getApiUrl("/batches");

      const method = editingBatch ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          batch_name: batchName.trim(),
          course_name: courseName.trim(),
          mode,
          status,
          timing: timing.trim(),
          days: days.trim(),
          start_date: startDate || null,
          end_date: endDate || null,
          trainer_name: effectiveTrainer,
          current_module: showModulesSection ? currentModule : "",
          current_module_status: showModulesSection && currentModule ? currentModuleStatus || "Running" : "",
          modules: finalModules,
          location_or_link: locationOrLink.trim(),
          max_students: Number(maxStudents) || 20,
          description: description.trim(),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onSave(data.data);
        onClose();
      } else {
        setError(data.message || "Failed to save batch");
      }
    } catch (err: any) {
      console.error("Batch save error:", err);
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-2xl border border-neutral-100 shadow-2xl overflow-hidden my-6">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white flex items-center justify-between relative overflow-hidden">
          <div className="flex items-center gap-3 relative z-10">
            <div className="w-10 h-10 rounded-2xl bg-orange-500/20 text-[#ee591e] border border-orange-500/30 flex items-center justify-center font-bold">
              <Layers size={20} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight">
                {editingBatch ? "Edit Batch Details" : "Create New Batch"}
              </h2>
              <p className="text-xs text-neutral-400">
                Manage batch schedules, course modules, trainers & capacity
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
              {error}
            </div>
          )}

          {/* Batch Name */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
              Batch Name / Code *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Master DM - Morning Batch 01"
              value={batchName}
              onChange={(e) => setBatchName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] focus:ring-2 focus:ring-[#ee591e]/20 outline-none transition-all text-sm font-semibold"
            />
          </div>

          {/* Course Name (Manual Input + Quick Suggest Chips) */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider">
                Course Name (Manual Input) *
              </label>
              <span className="text-[11px] font-medium text-neutral-400">Type freely or click a chip</span>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="Type course name (e.g. Master in AI & Digital Marketing)..."
                value={courseName}
                onChange={(e) => handleCourseChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] focus:ring-2 focus:ring-[#ee591e]/20 outline-none transition-all text-sm font-semibold"
              />
              <BookOpen size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400" />
            </div>

            {/* Quick Chips */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {COMMON_COURSES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => handleCourseChange(c)}
                  className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all cursor-pointer font-medium ${
                    courseName === c
                      ? "bg-orange-50 border-[#ee591e] text-[#c2410c] font-bold"
                      : "bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  {courseName === c && <CheckCircle2 size={11} className="inline mr-1 text-[#ee591e]" />}
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Course Modules & Module Trainer Section (6 Master Course Modules) */}
          <div className="rounded-2xl border border-orange-200/80 bg-gradient-to-br from-orange-50/60 via-white to-amber-50/40 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#ee591e]/15 text-[#ee591e] flex items-center justify-center">
                  <Sparkles size={15} />
                </div>
                <div>
                  <h3 className="text-xs font-black text-neutral-900 uppercase tracking-wider">
                    Course Modules & Trainer Schedule ({MASTER_COURSE_MODULES.length} Modules)
                  </h3>
                  <p className="text-[11px] text-neutral-500">
                    Select konsa module abhi chal raha hai / start hone wala hai aur konsa trainer lega
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModulesSection(!showModulesSection)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                  showModulesSection
                    ? "bg-[#ee591e] text-white border-[#ee591e]"
                    : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                }`}
              >
                {showModulesSection ? "Active ✓" : "Enable Modules"}
              </button>
            </div>

            {showModulesSection && (
              <div className="space-y-4 pt-1 border-t border-orange-200/50">
                {/* Current / Starting Module Quick Selector */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <label className="text-[11px] font-bold text-neutral-700 uppercase tracking-wider">
                      1. Select Current / Starting Module
                    </label>
                    {currentModule && (
                      <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-neutral-200">
                        {(["Running", "Upcoming", "Completed"] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => {
                              setCurrentModuleStatus(st);
                              setModules((prev) =>
                                prev.map((m) =>
                                  m.module_name === currentModule
                                    ? { ...m, status: st, manual_status_override: true }
                                    : m
                                )
                              );
                            }}
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold transition-all cursor-pointer ${
                              currentModuleStatus === st
                                ? st === "Running"
                                  ? "bg-emerald-600 text-white"
                                  : st === "Upcoming"
                                  ? "bg-blue-600 text-white"
                                  : "bg-neutral-700 text-white"
                                : "text-neutral-500 hover:text-neutral-800"
                            }`}
                          >
                            {st === "Running" ? "🟢 Running Now" : st === "Upcoming" ? "🔵 Starting Next" : "✓ Completed"}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {MASTER_COURSE_MODULES.map((modName) => {
                      const isSelected = currentModule === modName;
                      const modItem = modules.find((m) => m.module_name === modName);
                      return (
                        <button
                          key={modName}
                          type="button"
                          onClick={() => handleSelectCurrentModule(modName)}
                          className={`px-3 py-2 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                            isSelected
                              ? "bg-[#ee591e] text-white border-[#ee591e] shadow-sm"
                              : modItem?.status === "Completed"
                              ? "bg-emerald-50/80 text-emerald-800 border-emerald-200"
                              : "bg-white text-neutral-700 border-neutral-200 hover:border-orange-300"
                          }`}
                        >
                          <span className="text-xs font-bold truncate">{modName}</span>
                          {isSelected ? (
                            <CheckCircle2 size={13} className="shrink-0 text-white" />
                          ) : modItem?.status === "Completed" ? (
                            <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* All 6 Modules Status + Trainer + Start/End Date Table */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between flex-wrap gap-1.5">
                    <label className="block text-[11px] font-bold text-neutral-700 uppercase tracking-wider">
                      2. Module-wise Status (Auto by Date or Manual), Trainer & Dates
                    </label>
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Dates set karne par status auto change hoga
                    </span>
                  </div>
                  <div className="bg-white rounded-xl border border-neutral-200 divide-y divide-neutral-100 overflow-hidden">
                    {modules.map((mod, idx) => {
                      const isCurrent = currentModule === mod.module_name;
                      const hasDates = Boolean(mod.start_date || mod.end_date);
                      return (
                        <div
                          key={mod.module_name}
                          className={`p-3 space-y-2 transition-colors ${
                            isCurrent ? "bg-orange-50/70" : "hover:bg-neutral-50/70"
                          }`}
                        >
                          {/* Row 1: Module Name + Status + Auto/Manual Indicator + Trainer */}
                          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                            <div className="flex items-center gap-2 sm:w-44 shrink-0">
                              <span className="w-5 h-5 rounded-full bg-neutral-100 text-neutral-600 text-[10px] font-black flex items-center justify-center shrink-0">
                                {idx + 1}
                              </span>
                              <span className="text-xs font-bold text-neutral-800 truncate">
                                {mod.module_name}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <select
                                value={mod.status}
                                onChange={(e) => handleModuleChange(idx, "status", e.target.value)}
                                className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold outline-none cursor-pointer w-36 shrink-0 ${
                                  mod.status === "Running"
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                    : mod.status === "Upcoming"
                                    ? "bg-blue-50 text-blue-700 border-blue-300"
                                    : mod.status === "Completed"
                                    ? "bg-neutral-100 text-neutral-700 border-neutral-300"
                                    : "bg-white text-neutral-500 border-neutral-200"
                                }`}
                              >
                                <option value="Pending">⏳ Pending</option>
                                <option value="Upcoming">🔵 Starting Soon</option>
                                <option value="Running">🟢 Running</option>
                                <option value="Completed">✅ Completed</option>
                              </select>

                              {mod.manual_status_override ? (
                                <button
                                  type="button"
                                  onClick={() => handleModuleChange(idx, "reset_auto", "")}
                                  title={
                                    hasDates
                                      ? "Manually overridden — click to switch back to Auto (date-wise)"
                                      : "Manual mode"
                                  }
                                  className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 inline-flex items-center gap-1 cursor-pointer shrink-0"
                                >
                                  <span>Manual</span>
                                  {hasDates && <RotateCcw size={10} />}
                                </button>
                              ) : hasDates ? (
                                <span
                                  title="Automatically tracks dates (Start Date → Running, after End Date → Completed)"
                                  className="px-2 py-1 rounded-md text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0"
                                >
                                  Auto (Date)
                                </span>
                              ) : null}
                            </div>

                            <div className="relative grow">
                              <input
                                type="text"
                                placeholder={`Trainer for ${mod.module_name}...`}
                                value={mod.trainer_name}
                                onChange={(e) => handleModuleChange(idx, "trainer_name", e.target.value)}
                                className="w-full pl-7 pr-3 py-1.5 rounded-lg border border-neutral-200 focus:border-[#ee591e] outline-none text-xs font-semibold bg-white"
                              />
                              <UserCheck
                                size={13}
                                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400"
                              />
                            </div>
                          </div>

                          {/* Row 2: Module Start Date & End Date */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:pl-7">
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider w-16 shrink-0">
                                Start Date
                              </span>
                              <input
                                type="date"
                                value={mod.start_date || ""}
                                onChange={(e) => handleModuleChange(idx, "start_date", e.target.value)}
                                className="w-full px-2.5 py-1 rounded-lg border border-neutral-200 focus:border-[#ee591e] outline-none text-xs font-semibold bg-white"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider w-16 shrink-0">
                                End Date
                              </span>
                              <input
                                type="date"
                                value={mod.end_date || ""}
                                onChange={(e) => handleModuleChange(idx, "end_date", e.target.value)}
                                className="w-full px-2.5 py-1 rounded-lg border border-neutral-200 focus:border-[#ee591e] outline-none text-xs font-semibold bg-white"
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mode & Status Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Mode: Online / Offline */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Batch Mode
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-neutral-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setMode("Offline")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    mode === "Offline"
                      ? "bg-white text-emerald-700 shadow-xs border border-emerald-200"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <MapPin size={14} /> Offline Batch
                </button>
                <button
                  type="button"
                  onClick={() => setMode("Online")}
                  className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    mode === "Online"
                      ? "bg-white text-blue-700 shadow-xs border border-blue-200"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  <Video size={14} /> Online Batch
                </button>
              </div>
            </div>

            {/* Status: Upcoming / Running / Completed */}
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Batch Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BatchStatus)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold bg-white cursor-pointer"
              >
                <option value="Upcoming">🔵 Upcoming (Enrollment Open)</option>
                <option value="Running">🟢 Running (Class in Progress)</option>
                <option value="Completed">⚫ Completed (Finished)</option>
              </select>
            </div>
          </div>

          {/* Timings & Days */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Class Timings
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. 10:00 AM - 12:00 PM"
                  value={timing}
                  onChange={(e) => setTiming(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
                />
                <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Days Schedule
              </label>
              <input
                type="text"
                placeholder="e.g. Mon - Fri or Sat - Sun"
                value={days}
                onChange={(e) => setDays(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
              />
            </div>
          </div>

          {/* Start Date & End Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Start Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
                />
                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Expected End Date
              </label>
              <div className="relative">
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
                />
                <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>
          </div>

          {/* Trainer Name & Max Students */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                {showModulesSection && currentModule
                  ? `Current Module Trainer (${currentModule})`
                  : "Faculty / Trainer Name"}
              </label>
              <input
                type="text"
                placeholder="e.g. Devesh / Aman Sir / Bhavik Sir"
                value={trainerName}
                onChange={(e) => {
                  const val = e.target.value;
                  setTrainerName(val);
                  if (showModulesSection && currentModule) {
                    setModules((prev) =>
                      prev.map((m) =>
                        m.module_name === currentModule ? { ...m, trainer_name: val } : m
                      )
                    );
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
                Seat Capacity (Max Students)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={maxStudents}
                  onChange={(e) => setMaxStudents(Number(e.target.value))}
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
                />
                <Users size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
              </div>
            </div>
          </div>

          {/* Location / Meeting Link */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
              {mode === "Online" ? "Google Meet / Zoom URL" : "Classroom / Center Location"}
            </label>
            <input
              type="text"
              placeholder={mode === "Online" ? "https://meet.google.com/..." : "e.g. Alwar Center, Room 102"}
              value={locationOrLink}
              onChange={(e) => setLocationOrLink(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold"
            />
          </div>

          {/* Description / Notes */}
          <div>
            <label className="block text-xs font-bold text-neutral-700 uppercase tracking-wider mb-1.5">
              Batch Remarks / Description (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Add batch objectives, WhatsApp group links or prerequisites..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-neutral-200 focus:border-[#ee591e] outline-none text-sm font-semibold resize-none"
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-100">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-neutral-200 text-neutral-600 font-bold text-sm hover:bg-neutral-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-sm shadow-md shadow-[#ee591e]/20 transition-all cursor-pointer flex items-center gap-2"
            >
              {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
              <span>{editingBatch ? "Save Changes" : "Create Batch"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

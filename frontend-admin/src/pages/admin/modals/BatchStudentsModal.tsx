import { useState, useMemo, useEffect } from "react";
import {
  X,
  Search,
  UserPlus,
  Trash2,
  Phone,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Users,
  BookOpen,
  ArrowRightLeft,
  Layers,
  Clock,
  Calendar,
} from "lucide-react";
import { Batch, BatchStudent, Student } from "../types";
import { getApiUrl } from "../../../utils/api";
import { MASTER_COURSE_MODULES } from "./BatchModal";

interface BatchStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: Batch;
  allBatches?: Batch[];
  allRegisteredStudents: Student[];
  onBatchUpdated: (updatedBatch: Batch, alsoRefreshAll?: boolean) => void;
  onStudentModulesChanged?: (studentId: string, completedModules: string[]) => void;
}

export function BatchStudentsModal({
  isOpen,
  onClose,
  batch,
  allBatches = [],
  allRegisteredStudents,
  onBatchUpdated,
  onStudentModulesChanged,
}: BatchStudentsModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"roster" | "assign">("roster");
  const [rosterSearch, setRosterSearch] = useState("");
  const [assignSearch, setAssignSearch] = useState("");
  const [onlyCourseMatch, setOnlyCourseMatch] = useState(false);
  const [pendingModuleFilter, setPendingModuleFilter] = useState<string>("All");
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [savingStudentId, setSavingStudentId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Local map of student_id -> completed_modules so edits update instantly across tabs
  const [localModulesMap, setLocalModulesMap] = useState<Record<string, string[]>>({});

  // Transfer Student modal state
  const [transferTargetStudent, setTransferTargetStudent] = useState<BatchStudent | null>(null);
  const [selectedTargetBatchId, setSelectedTargetBatchId] = useState<string>("");
  const [transferJoiningDate, setTransferJoiningDate] = useState<string>(
    () => new Date().toISOString().split("T")[0]
  );

  // Joining date when assigning students to this batch
  const [assignJoiningDate, setAssignJoiningDate] = useState<string>(
    () => new Date().toISOString().split("T")[0]
  );

  useEffect(() => {
    const initialMap: Record<string, string[]> = {};
    allRegisteredStudents.forEach((s) => {
      if (Array.isArray(s.completed_modules)) {
        initialMap[s.id] = s.completed_modules;
      }
    });
    (batch.students || []).forEach((bs) => {
      if (
        Array.isArray(bs.completed_modules) &&
        bs.completed_modules.length > 0 &&
        (!initialMap[bs.student_id] || initialMap[bs.student_id].length === 0)
      ) {
        initialMap[bs.student_id] = bs.completed_modules;
      }
    });
    setLocalModulesMap(initialMap);

    // Default joining date to batch start_date (if future) or today
    const todayStr = new Date().toISOString().split("T")[0];
    const batchStartStr = batch.start_date
      ? new Date(batch.start_date).toISOString().split("T")[0]
      : "";
    setAssignJoiningDate(batchStartStr && batchStartStr > todayStr ? batchStartStr : todayStr);
    setTransferJoiningDate(todayStr);

    // If this batch has a current_module, offer convenient default when user enters Assign tab
    setTransferTargetStudent(null);
    setSelectedTargetBatchId("");
  }, [batch, allRegisteredStudents, isOpen]);

  if (!isOpen) return null;

  const currentEnrolled = batch.students || [];
  const enrolledStudentIds = new Set(currentEnrolled.map((s) => s.student_id));

  const getCompletedModulesForStudent = (studentId: string, fallback?: string[]): string[] => {
    if (localModulesMap[studentId]) return localModulesMap[studentId];
    return Array.isArray(fallback) ? fallback : [];
  };

  // Map student_id -> list of other batches they are currently in
  const studentOtherBatchesMap = useMemo(() => {
    const map: Record<string, Batch[]> = {};
    allBatches.forEach((b) => {
      if (b._id === batch._id || b.batch_id === batch.batch_id) return;
      (b.students || []).forEach((s) => {
        if (!map[s.student_id]) map[s.student_id] = [];
        map[s.student_id].push(b);
      });
    });
    return map;
  }, [allBatches, batch._id, batch.batch_id]);

  // Toggle a module as Completed / Pending for a student
  const handleToggleStudentModule = async (
    studentId: string,
    moduleName: string,
    currentFallback?: string[]
  ) => {
    const currentList = getCompletedModulesForStudent(studentId, currentFallback);
    const exists = currentList.includes(moduleName);
    const nextList = exists
      ? currentList.filter((m) => m !== moduleName)
      : [...currentList, moduleName];

    // Optimistic update
    setLocalModulesMap((prev) => ({ ...prev, [studentId]: nextList }));
    setSavingStudentId(studentId);
    setError("");

    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/student-modules/${encodeURIComponent(studentId)}`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ completed_modules: nextList }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onStudentModulesChanged?.(studentId, nextList);
        // Update batch student entry locally too
        const updatedStudents = (batch.students || []).map((s) =>
          s.student_id === studentId ? { ...s, completed_modules: nextList } : s
        );
        onBatchUpdated({ ...batch, students: updatedStudents });
      } else {
        setError(data.message || "Failed to update module status");
      }
    } catch (err) {
      console.error("Update student modules error:", err);
      setError("Network error updating module status");
    } finally {
      setSavingStudentId(null);
    }
  };

  // Filtered Roster
  const filteredRoster = currentEnrolled.filter((st) => {
    if (!rosterSearch.trim()) return true;
    const q = rosterSearch.toLowerCase();
    return (
      st.student_name.toLowerCase().includes(q) ||
      st.student_id.toLowerCase().includes(q) ||
      (st.phone && st.phone.toLowerCase().includes(q))
    );
  });

  // Available students to assign
  const availableStudents = useMemo(() => {
    return allRegisteredStudents.filter((st) => {
      // Course matching filter if active
      if (onlyCourseMatch) {
        const studentCourses: string[] = Array.isArray(st.course)
          ? st.course
          : typeof st.course === "string"
          ? [st.course]
          : [];
        const match = studentCourses.some(
          (c) =>
            c.toLowerCase().includes(batch.course_name.toLowerCase()) ||
            batch.course_name.toLowerCase().includes(c.toLowerCase())
        );
        if (!match) return false;
      }

      // Pending module filter (e.g., show students whose "Web Development" module is still Pending)
      if (pendingModuleFilter !== "All") {
        const completed = getCompletedModulesForStudent(st.id, st.completed_modules);
        if (completed.includes(pendingModuleFilter)) {
          return false;
        }
      }

      // Search filter
      if (assignSearch.trim()) {
        const q = assignSearch.toLowerCase();
        const matchName = (st.name || "").toLowerCase().includes(q);
        const matchId = (st.id || "").toLowerCase().includes(q);
        const matchPhone = (st.phone || "").toLowerCase().includes(q);
        if (!matchName && !matchId && !matchPhone) return false;
      }

      return true;
    });
  }, [
    allRegisteredStudents,
    onlyCourseMatch,
    pendingModuleFilter,
    assignSearch,
    batch.course_name,
    localModulesMap,
  ]);

  // Toggle selection
  const handleToggleSelect = (studentId: string) => {
    if (enrolledStudentIds.has(studentId)) return;
    const updated = new Set(selectedStudentIds);
    if (updated.has(studentId)) {
      updated.delete(studentId);
    } else {
      updated.add(studentId);
    }
    setSelectedStudentIds(updated);
  };

  // Select all non-enrolled
  const handleSelectAll = () => {
    const nonEnrolled = availableStudents.filter((st) => !enrolledStudentIds.has(st.id));
    if (selectedStudentIds.size >= nonEnrolled.length) {
      setSelectedStudentIds(new Set());
    } else {
      setSelectedStudentIds(new Set(nonEnrolled.map((st) => st.id)));
    }
  };

  // Assign selected students API call
  const handleAssignStudents = async () => {
    if (selectedStudentIds.size === 0) return;
    if (!assignJoiningDate) {
      setError("Please select the Joining Date (kab se student join hoga / hua tha).");
      return;
    }
    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const studentsToAssign = allRegisteredStudents
        .filter((st) => selectedStudentIds.has(st.id))
        .map((st) => ({
          student_id: st.id,
          student_name: st.name,
          phone: st.phone || "",
          email: st.email || "",
          course_enrolled: Array.isArray(st.course) ? st.course.join(", ") : st.course || batch.course_name,
          completed_modules: getCompletedModulesForStudent(st.id, st.completed_modules),
          joining_date: assignJoiningDate,
        }));

      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batch._id || batch.batch_id}/assign-students`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ students: studentsToAssign }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onBatchUpdated(data.data, true);
        setSuccessMsg(`Successfully added ${selectedStudentIds.size} student(s) to this batch!`);
        setSelectedStudentIds(new Set());
        setTimeout(() => {
          setActiveSubTab("roster");
          setSuccessMsg("");
        }, 1200);
      } else {
        setError(data.message || "Failed to assign students");
      }
    } catch (err: any) {
      console.error("Assign students error:", err);
      setError("Network error. Could not assign students.");
    } finally {
      setLoading(false);
    }
  };

  // Remove student from batch
  const handleRemoveStudent = async (studentId: string, studentName: string) => {
    if (!window.confirm(`Are you sure you want to remove ${studentName} from this batch?`)) {
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batch._id || batch.batch_id}/remove-student`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ student_id: studentId }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        onBatchUpdated(data.data, true);
      } else {
        setError(data.message || "Failed to remove student");
      }
    } catch (err: any) {
      console.error("Remove student error:", err);
      setError("Network error. Could not remove student.");
    } finally {
      setLoading(false);
    }
  };

  // Transfer student from current batch -> another Running/Upcoming batch
  const handleConfirmTransfer = async () => {
    if (!transferTargetStudent || !selectedTargetBatchId) return;
    if (!transferJoiningDate) {
      setError("Please select the Joining Date for the new batch.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccessMsg("");

    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batch._id || batch.batch_id}/transfer-student`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          to_batch_id: selectedTargetBatchId,
          student: {
            ...transferTargetStudent,
            completed_modules: getCompletedModulesForStudent(
              transferTargetStudent.student_id,
              transferTargetStudent.completed_modules
            ),
            joining_date: transferJoiningDate,
          },
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(data.message || "Student transferred successfully!");
        setTransferTargetStudent(null);
        setSelectedTargetBatchId("");
        onBatchUpdated(data.sourceBatch, true);
        setTimeout(() => setSuccessMsg(""), 2500);
      } else {
        setError(data.message || "Failed to transfer student");
      }
    } catch (err) {
      console.error("Transfer student error:", err);
      setError("Network error transferring student");
    } finally {
      setLoading(false);
    }
  };

  // Other Running / Upcoming batches eligible for transfer
  const transferableBatches = useMemo(() => {
    return allBatches.filter(
      (b) =>
        b._id !== batch._id &&
        b.batch_id !== batch.batch_id &&
        (b.status === "Running" || b.status === "Upcoming")
    );
  }, [allBatches, batch._id, batch.batch_id]);

  const capacityPercent = Math.min(
    100,
    Math.round(((batch.students?.length || 0) / (batch.max_students || 20)) * 100)
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl border border-neutral-100 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-neutral-900 via-neutral-800 to-neutral-900 text-white flex items-center justify-between shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-black px-2.5 py-0.5 rounded-full bg-orange-500/20 text-[#ee591e] border border-orange-500/30">
                {batch.batch_id}
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  batch.mode === "Online"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                    : "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                }`}
              >
                {batch.mode}
              </span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                  batch.status === "Running"
                    ? "bg-green-500/20 text-green-400 border border-green-500/30"
                    : batch.status === "Upcoming"
                    ? "bg-indigo-500/20 text-indigo-400 border border-indigo-500/30"
                    : "bg-neutral-500/20 text-neutral-400 border border-neutral-500/30"
                }`}
              >
                {batch.status}
              </span>
            </div>
            <h2 className="text-lg sm:text-2xl font-black tracking-tight text-white">{batch.batch_name}</h2>
            <div className="flex items-center gap-3 text-xs text-neutral-400 flex-wrap">
              <span className="font-semibold text-neutral-300 flex items-center gap-1">
                <BookOpen size={13} className="text-[#ee591e]" /> {batch.course_name}
              </span>
              {batch.timing && <span>• {batch.timing}</span>}
              {batch.start_date && (
                <span>
                  • Starts:{" "}
                  {new Date(batch.start_date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
              {batch.end_date && (
                <span>
                  • Ends:{" "}
                  {new Date(batch.end_date).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>
              )}
              {batch.current_module && (
                <span className="px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold">
                  Module: {batch.current_module}
                  {batch.current_module_status ? ` (${batch.current_module_status})` : ""}
                </span>
              )}
              {batch.trainer_name && <span>• Faculty: {batch.trainer_name}</span>}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-4"
          >
            <X size={18} />
          </button>
        </div>

        {/* Capacity Bar & Sub Tabs */}
        <div className="bg-neutral-50 px-5 py-3 border-b border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          {/* Capacity Progress */}
          <div className="flex items-center gap-3">
            <div className="text-xs font-bold text-neutral-700 flex items-center gap-1.5">
              <Users size={15} className="text-[#ee591e]" />
              <span>
                Capacity: <strong>{currentEnrolled.length}</strong> / {batch.max_students || 20} Students
              </span>
            </div>
            <div className="w-24 sm:w-32 bg-neutral-200 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  capacityPercent >= 100
                    ? "bg-rose-500"
                    : capacityPercent >= 75
                    ? "bg-amber-500"
                    : "bg-[#2a7c37]"
                }`}
                style={{ width: `${capacityPercent}%` }}
              />
            </div>
            <span className="text-[11px] font-bold text-neutral-500">{capacityPercent}%</span>
          </div>

          {/* Sub Tabs */}
          <div className="flex items-center gap-1 p-1 bg-white border border-neutral-200 rounded-xl shadow-2xs">
            <button
              onClick={() => setActiveSubTab("roster")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === "roster"
                  ? "bg-[#18181b] text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <span>Batch Roster</span>
              <span className="px-1.5 py-0.2 rounded-full bg-white/20 text-[10px]">
                {currentEnrolled.length}
              </span>
            </button>
            <button
              onClick={() => setActiveSubTab("assign")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === "assign"
                  ? "bg-[#ee591e] text-white shadow-xs"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <UserPlus size={13} />
              <span>+ Assign Students</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-4 sm:p-6 overflow-y-auto grow space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-2xl flex items-center gap-2">
              <CheckCircle2 size={15} />
              {successMsg}
            </div>
          )}

          {/* TRANSFER STUDENT INLINE PANEL */}
          {transferTargetStudent && (
            <div className="p-4 rounded-2xl bg-gradient-to-r from-blue-50 via-indigo-50/60 to-white border border-blue-200 shadow-xs space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-xs sm:text-sm font-black text-neutral-900 flex items-center gap-1.5">
                    <ArrowRightLeft size={15} className="text-blue-600" />
                    Transfer {transferTargetStudent.student_name} ({transferTargetStudent.student_id}) to Another Batch
                  </h4>
                  <p className="text-[11px] text-neutral-600 mt-0.5">
                    Student ko is batch se remove karke selected Running / Upcoming batch me move kar diya jayega (module progress safe rahega).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTransferTargetStudent(null);
                    setSelectedTargetBatchId("");
                  }}
                  className="p-1 text-neutral-400 hover:text-neutral-700 rounded-lg cursor-pointer"
                >
                  <X size={15} />
                </button>
              </div>

              {(() => {
                const doneMods = getCompletedModulesForStudent(
                  transferTargetStudent.student_id,
                  transferTargetStudent.completed_modules
                );
                const pendingMods = MASTER_COURSE_MODULES.filter((m) => !doneMods.includes(m));
                return (
                  <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                    <span className="font-bold text-amber-700">Pending Modules:</span>
                    {pendingMods.length > 0 ? (
                      pendingMods.map((pm) => (
                        <span
                          key={pm}
                          className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 font-bold text-[10px]"
                        >
                          ⏳ {pm}
                        </span>
                      ))
                    ) : (
                      <span className="text-emerald-700 font-bold">All 6 modules completed ✓</span>
                    )}
                  </div>
                );
              })()}

              {transferableBatches.length === 0 ? (
                <div className="text-xs text-amber-700 font-semibold bg-amber-50 border border-amber-200 rounded-xl p-2.5">
                  No other Running or Upcoming batches found. Create another batch first to transfer students.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 items-end">
                  <div className="md:col-span-6 space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      1. Select Target Batch *
                    </label>
                    <select
                      value={selectedTargetBatchId}
                      onChange={(e) => {
                        const nextId = e.target.value;
                        setSelectedTargetBatchId(nextId);
                        const chosen = transferableBatches.find(
                          (b) => (b._id || b.batch_id) === nextId
                        );
                        if (chosen) {
                          const todayStr = new Date().toISOString().split("T")[0];
                          const activeModObj = chosen.modules?.find(
                            (m) => m.module_name === chosen.current_module
                          );
                          const candidateDate = activeModObj?.start_date || chosen.start_date;
                          if (candidateDate) {
                            const dStr = new Date(candidateDate).toISOString().split("T")[0];
                            setTransferJoiningDate(dStr > todayStr ? dStr : todayStr);
                          }
                        }
                      }}
                      className="w-full px-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-bold text-neutral-800 focus:border-blue-500 outline-none cursor-pointer"
                    >
                      <option value="">-- Select Target Batch (Running / Upcoming) --</option>
                      {transferableBatches.map((tb) => {
                        const tbActiveMod =
                          tb.current_module ||
                          tb.modules?.find((m) => m.status === "Running")?.module_name ||
                          tb.modules?.find((m) => m.status === "Upcoming")?.module_name ||
                          "";
                        const tbModStatus =
                          tb.current_module_status ||
                          tb.modules?.find((m) => m.module_name === tbActiveMod)?.status ||
                          "";
                        return (
                          <option key={tb._id || tb.batch_id} value={tb._id || tb.batch_id}>
                            {tb.batch_name} ({tb.batch_id}) • {tb.status} • {tb.mode}
                            {tbActiveMod ? ` • Module: ${tbActiveMod} (${tbModStatus || "Active"})` : ` • ${tb.course_name}`}
                            {tb.timing ? ` • ${tb.timing}` : ""}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="md:col-span-4 space-y-1">
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-blue-800">
                      2. Joining Date (Kab se join hoga / hua tha) *
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={transferJoiningDate}
                        onChange={(e) => setTransferJoiningDate(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-blue-200 bg-white text-xs font-bold text-neutral-800 focus:border-blue-500 outline-none cursor-pointer"
                      />
                      <Calendar
                        size={13}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-blue-600 pointer-events-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={!selectedTargetBatchId || !transferJoiningDate || loading}
                      onClick={handleConfirmTransfer}
                      className="w-full px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                    >
                      <ArrowRightLeft size={13} />
                      <span>Move</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: BATCH ROSTER */}
          {activeSubTab === "roster" && (
            <div className="space-y-3">
              {/* Search & Helper Tip Inside Roster */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative grow max-w-md">
                  <input
                    type="text"
                    placeholder="Search enrolled students..."
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold focus:border-[#ee591e] outline-none"
                  />
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-neutral-500 font-medium hidden md:inline">
                    Click any module badge to mark Completed ✓ / Pending ⏳
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("assign")}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer hover:shadow-md transition-all shrink-0"
                  >
                    <UserPlus size={14} /> Add Students
                  </button>
                </div>
              </div>

              {filteredRoster.length === 0 ? (
                <div className="text-center py-12 bg-neutral-50 rounded-2xl border border-dashed border-neutral-200">
                  <Users size={36} className="mx-auto text-neutral-300 mb-2" />
                  <p className="text-sm font-bold text-neutral-700">No students in this batch yet</p>
                  <p className="text-xs text-neutral-400 mt-1 mb-4">
                    Assign students by clicking the button below
                  </p>
                  <button
                    onClick={() => setActiveSubTab("assign")}
                    className="px-4 py-2 rounded-xl bg-[#ee591e] text-white text-xs font-bold shadow-xs hover:bg-[#ea580c] transition-colors cursor-pointer"
                  >
                    Select & Add Students
                  </button>
                </div>
              ) : (
                <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-2xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-neutral-100/70 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px]">
                          <th className="py-2.5 px-3">Student</th>
                          <th className="py-2.5 px-3">Phone / Course</th>
                          <th className="py-2.5 px-3">Module Status (Completed ✓ vs Pending ⏳)</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {filteredRoster.map((st) => {
                          const completedMods = getCompletedModulesForStudent(
                            st.student_id,
                            st.completed_modules
                          );
                          const pendingMods = MASTER_COURSE_MODULES.filter(
                            (m) => !completedMods.includes(m)
                          );

                          return (
                            <tr key={st.student_id} className="hover:bg-neutral-50/70 transition-colors align-top">
                              <td className="py-3 px-3 font-bold text-neutral-900 whitespace-nowrap">
                                <div className="flex items-center gap-2">
                                  <div className="w-7 h-7 rounded-full bg-orange-100 text-[#ee591e] font-black text-xs flex items-center justify-center shrink-0">
                                    {st.student_name.charAt(0).toUpperCase()}
                                  </div>
                                  <div>
                                    <div>{st.student_name}</div>
                                    <div className="font-mono text-[10px] font-semibold text-neutral-400">
                                      {st.student_id}
                                    </div>
                                    {(st.joining_date || st.enrolled_at) && (
                                      <div className="text-[10px] font-semibold text-blue-700 flex items-center gap-1 mt-0.5">
                                        <Calendar size={10} className="text-blue-500 shrink-0" />
                                        <span>
                                          Joined:{" "}
                                          {new Date(
                                            (st.joining_date || st.enrolled_at) as string
                                          ).toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          })}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="py-3 px-3">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-neutral-700">{st.phone || "—"}</span>
                                  {st.phone && (
                                    <>
                                      <a
                                        href={`https://wa.me/${st.phone.replace(/\D/g, "")}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        title="Chat on WhatsApp"
                                        className="p-1 text-emerald-600 hover:bg-emerald-50 rounded-md transition-colors"
                                      >
                                        <MessageSquare size={12} />
                                      </a>
                                      <a
                                        href={`tel:${st.phone}`}
                                        title="Call Student"
                                        className="p-1 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                      >
                                        <Phone size={12} />
                                      </a>
                                    </>
                                  )}
                                </div>
                                <div className="text-[11px] text-neutral-500 font-medium mt-0.5 max-w-[190px] truncate">
                                  {st.course_enrolled || batch.course_name}
                                </div>
                              </td>

                              {/* Per-Student Completed & Pending Modules Interactive Section */}
                              <td className="py-3 px-3 min-w-[290px]">
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2 text-[10px] font-bold">
                                    <span className="text-emerald-700">
                                      ✓ Completed: {completedMods.length}/6
                                    </span>
                                    <span className="text-neutral-300">•</span>
                                    <span className="text-amber-700">
                                      ⏳ Pending: {pendingMods.length}/6
                                    </span>
                                    {savingStudentId === st.student_id && (
                                      <span className="text-[10px] text-orange-600 animate-pulse">
                                        Saving...
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {MASTER_COURSE_MODULES.map((mod) => {
                                      const isDone = completedMods.includes(mod);
                                      return (
                                        <button
                                          key={mod}
                                          type="button"
                                          onClick={() =>
                                            handleToggleStudentModule(
                                              st.student_id,
                                              mod,
                                              st.completed_modules
                                            )
                                          }
                                          title={
                                            isDone
                                              ? `${mod}: Completed (Click to mark Pending)`
                                              : `${mod}: Pending (Click to mark Completed)`
                                          }
                                          className={`px-2 py-0.5 rounded-md text-[10px] font-bold border transition-all cursor-pointer inline-flex items-center gap-1 ${
                                            isDone
                                              ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                              : "bg-amber-50/70 text-amber-800 border-amber-200 hover:bg-amber-100"
                                          }`}
                                        >
                                          {isDone ? (
                                            <CheckCircle2 size={10} className="text-emerald-600 shrink-0" />
                                          ) : (
                                            <Clock size={10} className="text-amber-600 shrink-0" />
                                          )}
                                          <span>{mod}</span>
                                        </button>
                                      );
                                    })}
                                  </div>
                                </div>
                              </td>

                              <td className="py-3 px-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTransferTargetStudent(st);
                                      setSelectedTargetBatchId("");
                                      setTransferJoiningDate(new Date().toISOString().split("T")[0]);
                                    }}
                                    disabled={loading}
                                    title="Remove from this batch & move to another Running/Upcoming batch"
                                    className="px-2.5 py-1 text-blue-700 bg-blue-50/70 hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-blue-200 inline-flex items-center gap-1"
                                  >
                                    <ArrowRightLeft size={12} /> Transfer
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStudent(st.student_id, st.student_name)}
                                    disabled={loading}
                                    title="Remove from this batch"
                                    className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-rose-200/60 inline-flex items-center gap-1"
                                  >
                                    <Trash2 size={12} /> Remove
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ASSIGN STUDENTS */}
          {activeSubTab === "assign" && (
            <div className="space-y-3">
              {/* Search, Pending Module Filter & Course Filter Controls */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                <div className="relative grow max-w-sm">
                  <input
                    type="text"
                    placeholder="Search by student name, ID or phone..."
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 text-xs font-semibold focus:border-[#ee591e] outline-none"
                  />
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Pending Module Filter Dropdown */}
                  <div className="flex items-center gap-1.5 bg-amber-50/80 border border-amber-200 rounded-xl px-2.5 py-1">
                    <Layers size={13} className="text-amber-700 shrink-0" />
                    <span className="text-[11px] font-bold text-amber-800">Pending Module:</span>
                    <select
                      value={pendingModuleFilter}
                      onChange={(e) => setPendingModuleFilter(e.target.value)}
                      className="bg-transparent text-xs font-black text-neutral-900 outline-none cursor-pointer"
                    >
                      <option value="All">All Modules</option>
                      {MASTER_COURSE_MODULES.map((mod) => (
                        <option key={mod} value={mod}>
                          {mod} Pending
                        </option>
                      ))}
                    </select>
                  </div>

                  {batch.current_module && pendingModuleFilter !== batch.current_module && (
                    <button
                      type="button"
                      onClick={() => setPendingModuleFilter(batch.current_module || "All")}
                      className="px-2.5 py-1.5 rounded-xl text-[11px] font-bold bg-orange-50 text-[#c2410c] border border-orange-200 hover:bg-orange-100 transition-colors cursor-pointer"
                    >
                      Filter "{batch.current_module}" Pending
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOnlyCourseMatch(!onlyCourseMatch)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                      onlyCourseMatch
                        ? "bg-orange-50 border-[#ee591e] text-[#c2410c]"
                        : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    <BookOpen size={13} />
                    <span>Match Course</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="px-3 py-1.5 rounded-xl text-xs font-bold bg-neutral-100 hover:bg-neutral-200 text-neutral-700 transition-colors cursor-pointer"
                  >
                    Select All
                  </button>
                </div>
              </div>

              {/* Student Selection List */}
              <div className="border border-neutral-200 rounded-2xl overflow-hidden shadow-2xs max-h-[45vh] overflow-y-auto">
                {availableStudents.length === 0 ? (
                  <div className="text-center py-10 text-neutral-400 text-xs">
                    No registered students found matching search/module filter.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-100/70 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px] sticky top-0 bg-neutral-100 z-10">
                        <th className="py-2.5 px-3 w-10 text-center">Select</th>
                        <th className="py-2.5 px-3">Student</th>
                        <th className="py-2.5 px-3">Course / Current Batch</th>
                        <th className="py-2.5 px-3">Completed vs Pending Modules</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {availableStudents.map((st) => {
                        const isAlreadyIn = enrolledStudentIds.has(st.id);
                        const isSelected = selectedStudentIds.has(st.id);
                        const completedMods = getCompletedModulesForStudent(
                          st.id,
                          st.completed_modules
                        );
                        const pendingMods = MASTER_COURSE_MODULES.filter(
                          (m) => !completedMods.includes(m)
                        );
                        const otherBatches = studentOtherBatchesMap[st.id] || [];

                        return (
                          <tr
                            key={st.id}
                            onClick={() => !isAlreadyIn && handleToggleSelect(st.id)}
                            className={`transition-colors cursor-pointer align-top ${
                              isAlreadyIn
                                ? "bg-neutral-50/70 opacity-60 cursor-not-allowed"
                                : isSelected
                                ? "bg-orange-50/70 hover:bg-orange-100/70"
                                : "hover:bg-neutral-50"
                            }`}
                          >
                            <td className="py-2.5 px-3 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                disabled={isAlreadyIn}
                                checked={isSelected || isAlreadyIn}
                                onChange={() => handleToggleSelect(st.id)}
                                className="w-4 h-4 rounded text-[#ee591e] focus:ring-[#ee591e] cursor-pointer mt-1"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-bold text-neutral-900 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-700 text-[10px] font-black flex items-center justify-center shrink-0">
                                  {st.name?.charAt(0).toUpperCase() || "S"}
                                </div>
                                <div>
                                  <div>{st.name}</div>
                                  <div className="font-mono text-[10px] text-neutral-400">
                                    {st.id} {st.phone ? `• ${st.phone}` : ""}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-neutral-600 font-medium">
                              <div className="max-w-[180px] truncate">
                                {Array.isArray(st.course) ? st.course.join(", ") : st.course || "—"}
                              </div>
                              {otherBatches.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {otherBatches.map((ob) => (
                                    <span
                                      key={ob._id || ob.batch_id}
                                      className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200"
                                    >
                                      In: {ob.batch_name} ({ob.batch_id})
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3 min-w-[250px]" onClick={(e) => e.stopPropagation()}>
                              <div className="space-y-1">
                                {completedMods.length > 0 && (
                                  <div className="flex flex-wrap gap-1">
                                    {completedMods.map((cm) => (
                                      <span
                                        key={cm}
                                        onClick={() =>
                                          handleToggleStudentModule(st.id, cm, st.completed_modules)
                                        }
                                        title="Click to mark Pending"
                                        className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 inline-flex items-center gap-0.5 cursor-pointer"
                                      >
                                        ✓ {cm}
                                      </span>
                                    ))}
                                  </div>
                                )}
                                <div className="flex flex-wrap gap-1">
                                  {pendingMods.map((pm) => {
                                    const isBatchCurrentMod = batch.current_module === pm;
                                    return (
                                      <span
                                        key={pm}
                                        onClick={() =>
                                          handleToggleStudentModule(st.id, pm, st.completed_modules)
                                        }
                                        title="Pending — click to mark Completed"
                                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded border inline-flex items-center gap-0.5 cursor-pointer ${
                                          isBatchCurrentMod
                                            ? "bg-orange-100 text-[#c2410c] border-orange-300 ring-1 ring-orange-300"
                                            : "bg-amber-50/70 text-amber-800 border-amber-200"
                                        }`}
                                      >
                                        ⏳ {pm}
                                      </span>
                                    );
                                  })}
                                </div>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              {isAlreadyIn ? (
                                <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                  Already in Batch
                                </span>
                              ) : isSelected ? (
                                <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-100 text-[#ee591e] border border-orange-200">
                                  Selected
                                </span>
                              ) : (
                                <span className="text-neutral-400 text-[11px]">Click to select</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Bottom Assign Bar with Joining Date Prompt */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-neutral-200 bg-orange-50/40 p-3 rounded-2xl">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="text-xs font-semibold text-neutral-700">
                    Selected: <strong className="text-[#ee591e]">{selectedStudentIds.size}</strong> student(s)
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-extrabold text-neutral-700 flex items-center gap-1 whitespace-nowrap">
                      <Calendar size={13} className="text-[#ee591e]" />
                      <span>Joining Date (Kab se join hoga / hua tha) *:</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={assignJoiningDate}
                      onChange={(e) => setAssignJoiningDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-orange-300 bg-white text-xs font-bold text-neutral-900 focus:border-[#ee591e] focus:ring-2 focus:ring-[#ee591e]/20 outline-none cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAssignStudents}
                  disabled={selectedStudentIds.size === 0 || !assignJoiningDate || loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-xs shadow-md shadow-[#ee591e]/20 transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
                >
                  {loading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  <span>Assign {selectedStudentIds.size} Selected Students</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-neutral-800 font-bold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

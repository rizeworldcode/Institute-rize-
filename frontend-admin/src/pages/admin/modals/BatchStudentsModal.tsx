import { useState, useMemo } from "react";
import { X, Search, UserPlus, Trash2, Phone, MessageSquare, CheckCircle2, AlertCircle, Users, BookOpen } from "lucide-react";
import { Batch, Student } from "../types";
import { getApiUrl } from "../../../utils/api";

interface BatchStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  batch: Batch;
  allRegisteredStudents: Student[];
  onBatchUpdated: (updatedBatch: Batch) => void;
}

export function BatchStudentsModal({
  isOpen,
  onClose,
  batch,
  allRegisteredStudents,
  onBatchUpdated,
}: BatchStudentsModalProps) {
  const [activeSubTab, setActiveSubTab] = useState<"roster" | "assign">("roster");
  const [rosterSearch, setRosterSearch] = useState("");
  const [assignSearch, setAssignSearch] = useState("");
  const [onlyCourseMatch, setOnlyCourseMatch] = useState(false);
  const [selectedStudentIds, setSelectedStudentIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  if (!isOpen) return null;

  const currentEnrolled = batch.students || [];
  const enrolledStudentIds = new Set(currentEnrolled.map((s) => s.student_id));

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
  }, [allRegisteredStudents, onlyCourseMatch, assignSearch, batch.course_name]);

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
        onBatchUpdated(data.data);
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
        onBatchUpdated(data.data);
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

  const capacityPercent = Math.min(100, Math.round(((batch.students?.length || 0) / (batch.max_students || 20)) * 100));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-4xl border border-neutral-100 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[85vh]">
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

          {/* TAB 1: BATCH ROSTER */}
          {activeSubTab === "roster" && (
            <div className="space-y-3">
              {/* Search Inside Roster */}
              <div className="flex items-center justify-between gap-3">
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
                <button
                  type="button"
                  onClick={() => setActiveSubTab("assign")}
                  className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] text-white text-xs font-bold shadow-xs flex items-center gap-1.5 cursor-pointer hover:shadow-md transition-all shrink-0"
                >
                  <UserPlus size={14} /> Add Students
                </button>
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
                          <th className="py-2.5 px-3">Student Name</th>
                          <th className="py-2.5 px-3">Student ID</th>
                          <th className="py-2.5 px-3">Phone / WhatsApp</th>
                          <th className="py-2.5 px-3">Enrolled Course</th>
                          <th className="py-2.5 px-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100">
                        {filteredRoster.map((st) => (
                          <tr key={st.student_id} className="hover:bg-neutral-50 transition-colors">
                            <td className="py-3 px-3 font-bold text-neutral-900">
                              <div className="flex items-center gap-2">
                                <div className="w-7 h-7 rounded-full bg-orange-100 text-[#ee591e] font-black text-xs flex items-center justify-center">
                                  {st.student_name.charAt(0).toUpperCase()}
                                </div>
                                <span>{st.student_name}</span>
                              </div>
                            </td>
                            <td className="py-3 px-3 font-mono font-semibold text-neutral-500">
                              {st.student_id}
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
                                      <MessageSquare size={13} />
                                    </a>
                                    <a
                                      href={`tel:${st.phone}`}
                                      title="Call Student"
                                      className="p-1 text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                                    >
                                      <Phone size={13} />
                                    </a>
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-neutral-600 font-medium">
                              {st.course_enrolled || batch.course_name}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                onClick={() => handleRemoveStudent(st.student_id, st.student_name)}
                                disabled={loading}
                                title="Remove from this batch"
                                className="px-2.5 py-1 text-rose-600 hover:bg-rose-50 rounded-lg text-xs font-bold transition-colors cursor-pointer border border-rose-200/60 inline-flex items-center gap-1"
                              >
                                <Trash2 size={12} /> Remove
                              </button>
                            </td>
                          </tr>
                        ))}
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
              {/* Search & Course Filter Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative grow max-w-md">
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
                    <span>Match Course Only</span>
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
                    No registered students found matching search/filter.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-neutral-100/70 border-b border-neutral-200 text-neutral-600 font-bold uppercase tracking-wider text-[10px] sticky top-0 bg-neutral-100 z-10">
                        <th className="py-2.5 px-3 w-10 text-center">Select</th>
                        <th className="py-2.5 px-3">Student Name</th>
                        <th className="py-2.5 px-3">Student ID</th>
                        <th className="py-2.5 px-3">Enrolled Courses</th>
                        <th className="py-2.5 px-3">Phone</th>
                        <th className="py-2.5 px-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {availableStudents.map((st) => {
                        const isAlreadyIn = enrolledStudentIds.has(st.id);
                        const isSelected = selectedStudentIds.has(st.id);

                        return (
                          <tr
                            key={st.id}
                            onClick={() => !isAlreadyIn && handleToggleSelect(st.id)}
                            className={`transition-colors cursor-pointer ${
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
                                className="w-4 h-4 rounded text-[#ee591e] focus:ring-[#ee591e] cursor-pointer"
                              />
                            </td>
                            <td className="py-2.5 px-3 font-bold text-neutral-900">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-full bg-neutral-100 text-neutral-700 text-[10px] font-black flex items-center justify-center">
                                  {st.name?.charAt(0).toUpperCase() || "S"}
                                </div>
                                <span>{st.name}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 font-mono font-medium text-neutral-500">
                              {st.id}
                            </td>
                            <td className="py-2.5 px-3 text-neutral-600 font-medium">
                              {Array.isArray(st.course) ? st.course.join(", ") : st.course || "—"}
                            </td>
                            <td className="py-2.5 px-3 text-neutral-600 font-mono text-[11px]">
                              {st.phone || "—"}
                            </td>
                            <td className="py-2.5 px-3 text-right">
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

              {/* Bottom Assign Bar */}
              <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                <div className="text-xs font-semibold text-neutral-600">
                  Selected: <strong className="text-[#ee591e]">{selectedStudentIds.size}</strong> student(s)
                </div>
                <button
                  type="button"
                  onClick={handleAssignStudents}
                  disabled={selectedStudentIds.size === 0 || loading}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white font-bold text-xs shadow-md shadow-[#ee591e]/20 transition-all cursor-pointer flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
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

import { useState, useMemo } from "react";
import {
  HiPauseCircle as PauseCircle,
  HiPlay as PlayCircle,
  HiMagnifyingGlass as Search,
  HiClock as Clock,
} from "react-icons/hi2";
import { FaIndianRupeeSign as IndianRupee } from "react-icons/fa6";

interface PausedStudentsTabProps {
  pausedStudents: any[];
  handleResumeStudent: (student: any) => void;
  resumingStudentId?: string | null;
}

export function PausedStudentsTab({
  pausedStudents,
  handleResumeStudent,
  resumingStudentId = null,
}: PausedStudentsTabProps) {
  const [search, setSearch] = useState("");

  const filteredPaused = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return pausedStudents || [];
    return (pausedStudents || []).filter((st: any) => {
      const name = String(st.student_name || "").toLowerCase();
      const id = String(st.student_ID || "").toLowerCase();
      const phone = String(st.phone || "").toLowerCase();
      const reason = String(st.pause_reason || "").toLowerCase();
      const courses = Array.isArray(st.selected_course_name)
        ? st.selected_course_name.join(" ").toLowerCase()
        : String(st.selected_course_name || "").toLowerCase();
      return (
        name.includes(q) ||
        id.includes(q) ||
        phone.includes(q) ||
        reason.includes(q) ||
        courses.includes(q)
      );
    });
  }, [pausedStudents, search]);

  const totalCollectedFromPaused = useMemo(() => {
    return (pausedStudents || []).reduce(
      (sum: number, st: any) => sum + (Number(st.total_paid_fee) || 0),
      0
    );
  }, [pausedStudents]);

  return (
    <div className="max-w-[1520px] mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="bg-white border border-neutral-200 rounded-[26px] overflow-hidden shadow-sm">
        <div className="p-6 border-b border-neutral-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-black text-neutral-900 tracking-tight flex items-center gap-2">
              <PauseCircle className="text-amber-600 w-6 h-6" />
              <span>Paused / Incomplete Course Students</span>
            </h3>
            <p className="text-xs text-neutral-500 mt-1">
              Students who discontinued mid-course. Their paid fees remain counted in Total Earnings, while pending dues are excluded from Pending Fees.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-xs px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/80 font-bold inline-flex items-center gap-1.5">
              <PauseCircle size={14} />
              Total Paused: {pausedStudents?.length || 0}
            </span>
            <span className="text-xs px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/80 font-bold inline-flex items-center gap-1.5">
              <IndianRupee size={11} />
              Fee Collected (In Earnings): ₹{totalCollectedFromPaused.toLocaleString("en-IN")}
            </span>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="px-6 py-3.5 bg-neutral-50/70 border-b border-neutral-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative w-full sm:max-w-sm">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search paused student by name, ID, phone, or reason..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 bg-white text-xs font-medium text-neutral-800 focus:outline-none focus:border-amber-400"
            />
          </div>
          <span className="text-xs text-neutral-500 font-medium">
            Showing {filteredPaused.length} of {pausedStudents?.length || 0} student(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-50/70 text-neutral-400 text-xs uppercase tracking-wider font-bold border-b border-neutral-100">
                <th className="px-4 py-3.5 font-bold">Student ID</th>
                <th className="px-4 py-3.5 font-bold">Student Name</th>
                <th className="px-4 py-3.5 font-bold">Phone</th>
                <th className="px-4 py-3.5 font-bold">Course</th>
                <th className="px-4 py-3.5 font-bold">Total Course Fee</th>
                <th className="px-4 py-3.5 font-bold">Paid Fee (In Earnings)</th>
                <th className="px-4 py-3.5 font-bold">Stopped Balance</th>
                <th className="px-4 py-3.5 font-bold">Paused Date &amp; Reason</th>
                <th className="px-4 py-3.5 font-bold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredPaused.map((st: any) => {
                const courses = Array.isArray(st.selected_course_name)
                  ? st.selected_course_name.join(", ")
                  : st.selected_course_name || "N/A";
                const isResuming = resumingStudentId === st.student_ID;

                return (
                  <tr
                    key={st.student_ID}
                    className="hover:bg-amber-50/25 transition-colors"
                  >
                    <td className="px-4 py-3.5 text-sm font-mono font-bold text-blue-600">
                      {st.student_ID}
                    </td>
                    <td className="px-4 py-3.5 text-sm">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 border border-amber-200 font-bold flex items-center justify-center text-xs uppercase shrink-0">
                          {String(st?.student_name || "S").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-bold text-neutral-900 capitalize">
                            {st.student_name}
                          </div>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 mt-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                            <PauseCircle size={10} /> Course Paused
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-neutral-700">
                      {st.phone || "N/A"}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-neutral-700">
                      {courses}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-bold text-neutral-800">
                      ₹{Number(st.total_fee || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-extrabold text-emerald-600">
                      ₹{Number(st.total_paid_fee || 0).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-semibold text-neutral-500">
                      ₹{Number(st.pending_fee || 0).toLocaleString("en-IN")}
                      <span className="block text-[10px] text-neutral-400 font-normal">
                        Excluded from Pending
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-neutral-600 max-w-[230px]">
                      <div className="font-semibold text-neutral-800 flex items-center gap-1">
                        <Clock size={12} className="text-amber-600 shrink-0" />
                        <span>
                          {st.paused_at
                            ? new Date(st.paused_at).toLocaleDateString("en-IN", {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              })
                            : "N/A"}
                        </span>
                      </div>
                      {st.pause_reason && (
                        <p className="text-[11px] text-neutral-500 mt-0.5 truncate" title={st.pause_reason}>
                          {st.pause_reason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        disabled={isResuming}
                        onClick={() => handleResumeStudent(st)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
                      >
                        <PlayCircle size={14} />
                        {isResuming ? "Resuming..." : "Resume Course"}
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredPaused.length === 0 && (
                <tr>
                  <td colSpan={9} className="py-20 text-center text-neutral-400 italic">
                    {search
                      ? "No paused students found matching your search."
                      : "No paused / incomplete course students yet."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { X, Calendar, Clock, MapPin, Video, Users, BookOpen, Layers, CheckCircle2 } from "lucide-react";
import { Batch, BatchMode, BatchStatus } from "../types";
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
      setLocationOrLink("");
      setMaxStudents(20);
      setDescription("");
    }
    setError("");
  }, [editingBatch, isOpen]);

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
          trainer_name: trainerName.trim(),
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
                Manage batch schedules, enrolled course, timings & capacity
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
                onChange={(e) => setCourseName(e.target.value)}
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
                  onClick={() => setCourseName(c)}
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
                Faculty / Trainer Name
              </label>
              <input
                type="text"
                placeholder="e.g. Aman Sir / Bhavik Sir"
                value={trainerName}
                onChange={(e) => setTrainerName(e.target.value)}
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

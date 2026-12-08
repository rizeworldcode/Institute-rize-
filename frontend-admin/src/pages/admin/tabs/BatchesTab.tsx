import { useState, useMemo, useEffect } from "react";
import {
  HiSquare3Stack3D as Layers,
  HiPlus as Plus,
  HiMagnifyingGlass as Search,
  HiArrowPath as RefreshCw,
  HiUsers as Users,
  HiCalendarDays as Calendar,
  HiClock as Clock,
  HiMapPin as MapPin,
  HiVideoCamera as Video,
  HiTrash as Trash2,
  HiBookOpen as BookOpen,
  HiCheckCircle as CheckCircle2,
  HiArrowRight as ArrowRight,
  HiChevronDown as ChevronDown,
  HiXMark as CloseIcon,
} from "react-icons/hi2";
import {
  FaUserTie as TrainerIcon,
  FaHourglassHalf as HourglassIcon,
  FaFire as FireIcon,
  FaCircleExclamation as AlertIcon,
  FaCalendarCheck as CalendarCheckIcon,
  FaCamera as CameraIcon,
} from "react-icons/fa6";
import { RiEdit2Fill as Edit2, RiRestartFill as RotateCcw } from "react-icons/ri";
import { Batch, BatchModuleStatus, BatchStatus, BatchStats, Student } from "../types";
import { getApiUrl } from "../../../utils/api";
import { BatchModal } from "../modals/BatchModal";
import { BatchStudentsModal } from "../modals/BatchStudentsModal";

interface BatchesTabProps {
  allStudents?: Student[];
  onRefreshStudents?: () => void;
}

export function BatchesTab({ allStudents = [], onRefreshStudents }: BatchesTabProps) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [stats, setStats] = useState<BatchStats>({
    totalBatches: 0,
    runningBatches: 0,
    upcomingBatches: 0,
    completedBatches: 0,
    onlineBatches: 0,
    offlineBatches: 0,
    totalStudentsInBatches: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");
  const [modeFilter, setModeFilter] = useState<string>("All");

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [selectedBatchForStudents, setSelectedBatchForStudents] = useState<Batch | null>(null);
  const [activeModuleEditor, setActiveModuleEditor] = useState<{
    batchId: string;
    moduleName: string;
  } | null>(null);
  const [profileEditor, setProfileEditor] = useState<{
    batchId: string;
    studentId: string;
    previewPhoto: string;
  } | null>(null);
  const [savingProfilePhoto, setSavingProfilePhoto] = useState(false);

  const compressStudentAvatar = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const size = 320;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          if (!ctx) {
            resolve(String(reader.result || ""));
            return;
          }
          const minSide = Math.min(img.naturalWidth, img.naturalHeight);
          const sx = Math.round((img.naturalWidth - minSide) / 2);
          const sy = Math.round((img.naturalHeight - minSide) / 2);
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, size, size);
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => reject(new Error("Invalid image file"));
        img.src = String(reader.result || "");
      };
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });

  const handleSaveStudentProfilePhoto = async (studentId: string, photoDataUrl: string) => {
    if (!studentId) return;
    setSavingProfilePhoto(true);
    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/student-profile-photo/${encodeURIComponent(studentId)}`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ profile_photo: photoDataUrl }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        const savedUrl = data.data?.profile_photo ?? photoDataUrl;
        setBatches((prev) =>
          prev.map((b) => ({
            ...b,
            students: (b.students || []).map((st) =>
              st.student_id === studentId ? { ...st, profile_photo: savedUrl } : st
            ),
          }))
        );
        setProfileEditor(null);
        onRefreshStudents?.();
      } else {
        alert(data?.message || "Failed to save student profile photo");
      }
    } catch (err) {
      console.error("Save student profile photo error:", err);
      alert("Network error while saving profile photo");
    } finally {
      setSavingProfilePhoto(false);
    }
  };

  // Fetch batches from API
  const fetchBatches = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl("/batches"), {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBatches(data.data || []);
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch (err) {
      console.error("Failed to fetch batches:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  // Filtered batches
  const filteredBatches = useMemo(() => {
    return batches.filter((b) => {
      // Search
      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = (b.batch_name || "").toLowerCase().includes(q);
        const matchCourse = (b.course_name || "").toLowerCase().includes(q);
        const matchId = (b.batch_id || "").toLowerCase().includes(q);
        const matchTrainer = (b.trainer_name || "").toLowerCase().includes(q);
        const matchModule =
          (b.current_module || "").toLowerCase().includes(q) ||
          Boolean(
            b.modules?.some(
              (m) =>
                m.module_name.toLowerCase().includes(q) ||
                (m.trainer_name || "").toLowerCase().includes(q)
            )
          );
        if (!matchName && !matchCourse && !matchId && !matchTrainer && !matchModule) return false;
      }

      // Status Filter
      if (statusFilter !== "All" && b.status !== statusFilter) {
        return false;
      }

      // Mode Filter
      if (modeFilter !== "All" && b.mode !== modeFilter) {
        return false;
      }

      return true;
    });
  }, [batches, search, statusFilter, modeFilter]);

  // Handle batch created / updated
  const handleBatchSaved = (savedBatch: Batch) => {
    setBatches((prev) => {
      const index = prev.findIndex((b) => b._id === savedBatch._id || b.batch_id === savedBatch.batch_id);
      if (index >= 0) {
        const copy = [...prev];
        copy[index] = savedBatch;
        return copy;
      }
      return [savedBatch, ...prev];
    });
    fetchBatches(); // Refresh full stats
  };

  // Handle batch deleted
  const handleDeleteBatch = async (batchId: string, batchName: string) => {
    if (!window.confirm(`Are you sure you want to delete "${batchName}"? This cannot be undone.`)) {
      return;
    }

    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batchId}`), {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBatches((prev) => prev.filter((b) => b._id !== batchId && b.batch_id !== batchId));
        fetchBatches();
      } else {
        alert(data.message || "Failed to delete batch");
      }
    } catch (err) {
      console.error("Delete batch error:", err);
      alert("Network error deleting batch");
    }
  };

  // Quick Status Update
  const handleQuickStatusChange = async (batchId: string, newStatus: BatchStatus) => {
    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batchId}/status`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        handleBatchSaved(data.data);
      }
    } catch (err) {
      console.error("Update status error:", err);
    }
  };

  // Manual or Auto (Date-wise) Single Module Status Update directly from Card
  const handleModuleStatusChange = async (
    batchId: string,
    moduleName: string,
    newStatus: BatchModuleStatus | "auto"
  ) => {
    try {
      const token = localStorage.getItem("adminAuthToken");
      const res = await fetch(getApiUrl(`/batches/${batchId}/module-status`), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ module_name: moduleName, status: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        handleBatchSaved(data.data);
        setActiveModuleEditor(null);
      } else {
        alert(data.message || "Failed to update module status");
      }
    } catch (err) {
      console.error("Update module status error:", err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 pb-28">
      {/* Top Banner / Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl p-5 sm:p-6 border border-neutral-200/80 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#ee591e] to-[#ea580c] text-white flex items-center justify-center shadow-md shadow-[#ee591e]/20">
            <Layers size={24} className="stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-neutral-900 tracking-tight">
                Batch Management
              </h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#ee591e] border border-orange-200">
                Online & Offline
              </span>
            </div>
            <p className="text-xs sm:text-sm text-neutral-500 font-medium">
              Manage running, upcoming & completed batches and assign students to their course batches.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={fetchBatches}
            className="p-2.5 rounded-xl border border-neutral-200 hover:bg-neutral-50 text-neutral-600 transition-colors cursor-pointer"
            title="Refresh batches"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          </button>
          <button
            onClick={() => {
              setEditingBatch(null);
              setIsCreateModalOpen(true);
            }}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#ee591e]/20 flex items-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
          >
            <Plus size={18} className="stroke-[2.5]" />
            <span>Create New Batch</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Cards (Combined Dark Command Box matching RizeWorld Theme) */}
      <div className="bg-[#141417] rounded-3xl sm:rounded-[32px] p-4 sm:p-6 border border-neutral-800 shadow-xl space-y-4 relative overflow-hidden text-white">
        {/* Glows */}
        <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#ee591e]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#2a7c37]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {/* 1. Total Batches */}
          <div
            onClick={() => setStatusFilter("All")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              statusFilter === "All"
                ? "bg-gradient-to-br from-[#ee591e] via-[#ea580c] to-[#c2410c] text-white border-orange-400/40 shadow-lg shadow-[#ee591e]/25"
                : "bg-[#1f1f24] hover:bg-[#26262d] border-neutral-800"
            }`}
          >
            <span className="text-[10px] uppercase font-bold text-neutral-400">Total Batches</span>
            <div className="text-2xl sm:text-3xl font-black mt-1">{stats.totalBatches}</div>
            <div className="text-[10px] text-neutral-400 mt-1">All batches created</div>
          </div>

          {/* 2. Running Batches */}
          <div
            onClick={() => setStatusFilter("Running")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              statusFilter === "Running"
                ? "bg-emerald-950/60 border-emerald-500 ring-2 ring-emerald-500/30"
                : "bg-[#1f1f24] hover:bg-[#26262d] border-neutral-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-emerald-400">Running</span>
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1">
              {stats.runningBatches}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Active classes</div>
          </div>

          {/* 3. Upcoming Batches */}
          <div
            onClick={() => setStatusFilter("Upcoming")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              statusFilter === "Upcoming"
                ? "bg-blue-950/60 border-blue-500 ring-2 ring-blue-500/30"
                : "bg-[#1f1f24] hover:bg-[#26262d] border-neutral-800"
            }`}
          >
            <span className="text-[10px] uppercase font-bold text-blue-400">Upcoming</span>
            <div className="text-2xl sm:text-3xl font-black text-blue-400 mt-1">
              {stats.upcomingBatches}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Enrolling students</div>
          </div>

          {/* 4. Completed Batches */}
          <div
            onClick={() => setStatusFilter("Completed")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              statusFilter === "Completed"
                ? "bg-purple-950/60 border-purple-500 ring-2 ring-purple-500/30"
                : "bg-[#1f1f24] hover:bg-[#26262d] border-neutral-800"
            }`}
          >
            <span className="text-[10px] uppercase font-bold text-purple-400">Completed</span>
            <div className="text-2xl sm:text-3xl font-black text-purple-400 mt-1">
              {stats.completedBatches}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Graduated batches</div>
          </div>

          {/* 5. Online Batches */}
          <div
            onClick={() => setModeFilter(modeFilter === "Online" ? "All" : "Online")}
            className={`p-4 rounded-2xl border transition-all cursor-pointer ${
              modeFilter === "Online"
                ? "bg-teal-950/60 border-teal-500 ring-2 ring-teal-500/30"
                : "bg-[#1f1f24] hover:bg-[#26262d] border-neutral-800"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-teal-400">Online Batches</span>
              <Video size={13} className="text-teal-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-teal-400 mt-1">
              {stats.onlineBatches}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Remote classes</div>
          </div>

          {/* 6. Total Enrolled Students */}
          <div className="p-4 rounded-2xl bg-[#1f1f24] border border-neutral-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-amber-400">Enrolled Students</span>
              <Users size={13} className="text-amber-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-black text-amber-400 mt-1">
              {stats.totalStudentsInBatches}
            </div>
            <div className="text-[10px] text-neutral-400 mt-1">Assigned in batches</div>
          </div>
        </div>
      </div>

      {/* Filters & Search Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-neutral-200/80 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative grow max-w-md">
          <input
            type="text"
            placeholder="Search by batch name, course, trainer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 text-xs sm:text-sm font-semibold focus:border-[#ee591e] outline-none"
          />
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
        </div>

        {/* Filter Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {/* Status Pills */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-xl text-xs font-bold">
            {["All", "Running", "Upcoming", "Completed"].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  statusFilter === st
                    ? "bg-white text-neutral-900 shadow-2xs font-black"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          {/* Mode Pills */}
          <div className="flex items-center gap-1 p-1 bg-neutral-100 rounded-xl text-xs font-bold">
            {["All", "Online", "Offline"].map((m) => (
              <button
                key={m}
                onClick={() => setModeFilter(m)}
                className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                  modeFilter === m
                    ? "bg-white text-neutral-900 shadow-2xs font-black"
                    : "text-neutral-500 hover:text-neutral-900"
                }`}
              >
                {m === "All" ? "All Modes" : m}
              </button>
            ))}
          </div>

          {(search || statusFilter !== "All" || modeFilter !== "All") && (
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
                setModeFilter("All");
              }}
              className="text-xs font-bold text-rose-600 hover:text-rose-700 px-2 py-1 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Batches Grid */}
      {filteredBatches.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-neutral-200/80 shadow-xs space-y-3">
          <div className="w-16 h-16 rounded-full bg-orange-50 text-[#ee591e] flex items-center justify-center mx-auto">
            <Layers size={32} />
          </div>
          <h3 className="text-lg font-black text-neutral-900">No Batches Found</h3>
          <p className="text-xs sm:text-sm text-neutral-500 max-w-sm mx-auto">
            {search || statusFilter !== "All" || modeFilter !== "All"
              ? "No batches match your selected search or filter criteria. Try clearing filters."
              : "No batches have been created yet. Click below to launch your first batch!"}
          </p>
          <button
            onClick={() => {
              setEditingBatch(null);
              setIsCreateModalOpen(true);
            }}
            className="mt-2 px-5 py-2.5 rounded-xl bg-[#ee591e] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#ee591e]/20 hover:bg-[#ea580c] transition-all cursor-pointer inline-flex items-center gap-2"
          >
            <Plus size={16} /> Create First Batch
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-stretch">
          {filteredBatches.map((batch) => {
            const studentCount = batch.students?.length || 0;
            const max = batch.max_students || 20;
            const percent = Math.min(100, Math.round((studentCount / max) * 100));

            const frameTheme =
              batch.status === "Running"
                ? {
                    wrapper: "bg-[#FBE7D0] border-[#F3D5B5]",
                    dot: "bg-[#EA580C]",
                    statusBadge: "bg-white/85 text-[#9A3412] border-[#E8C5A2]",
                  }
                : batch.status === "Upcoming"
                ? {
                    wrapper: "bg-[#FBE2F4] border-[#F2CCE7]",
                    dot: "bg-[#E11D48]",
                    statusBadge: "bg-white/85 text-[#9D174D] border-[#ECC1E0]",
                  }
                : {
                    wrapper: "bg-[#E0F2FE] border-[#C3E4FA]",
                    dot: "bg-[#0284C7]",
                    statusBadge: "bg-white/85 text-[#075985] border-[#BBE0F7]",
                  };

            return (
              <div
                key={batch._id || batch.batch_id}
                className={`h-full flex flex-col rounded-[28px] border p-3 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg group ${frameTheme.wrapper}`}
              >
                {/* Reference Pastel Top Strip */}
                <div className="flex items-center justify-between gap-2 px-2 pb-2.5 pt-0.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-2 h-2 rounded-full shrink-0 ${frameTheme.dot}`} />
                    <span className="text-[13px] font-bold text-[#18181B] truncate">
                      {batch.batch_id}
                    </span>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full inline-flex items-center gap-1 border bg-white/80 ${
                        batch.mode === "Online"
                          ? "text-sky-700 border-sky-200"
                          : "text-teal-700 border-teal-200"
                      }`}
                    >
                      {batch.mode === "Online" ? <Video size={10} /> : <MapPin size={10} />}
                      <span>{batch.mode}</span>
                    </span>
                  </div>

                  {/* Quick Status Selector */}
                  <div className="relative inline-flex items-center shrink-0">
                    <select
                      value={batch.status}
                      onChange={(e) =>
                        handleQuickStatusChange(batch._id || batch.batch_id, e.target.value as BatchStatus)
                      }
                      className={`text-[11px] font-bold pl-2.5 pr-6 py-1 rounded-full border transition-colors cursor-pointer appearance-none outline-none shadow-2xs ${frameTheme.statusBadge}`}
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="Running">Running</option>
                      <option value="Completed">Completed</option>
                    </select>
                    <ChevronDown
                      size={10}
                      className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-current opacity-70"
                    />
                  </div>
                </div>

                {/* Inner Pure White Reference Card */}
                <div className="bg-white rounded-[22px] p-5 shadow-xs border border-white/80 flex-1 flex flex-col gap-4">
                  {/* Soft Pastel Course Tag + Title */}
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#F5F7D8] text-[#5B6418] text-[11px] font-bold">
                      <BookOpen size={11} className="shrink-0" />
                      <span>{batch.course_name}</span>
                    </div>
                    <h3 className="text-[17px] font-extrabold text-[#18181B] group-hover:text-[#0F766E] transition-colors leading-snug tracking-tight">
                      {batch.batch_name}
                    </h3>
                  </div>

                  {/* Clean Metadata Lines (Subtle Minimalist Layout like Reference Notes) */}
                  <div className="space-y-2 text-xs text-[#6B7280]">
                    <div className="space-y-1.5">
                      {batch.timing && (
                        <div className="flex items-center gap-2 flex-wrap">
                          <Clock size={13} className="text-[#9CA3AF] shrink-0" />
                          <span className="font-semibold text-[#18181B]">{batch.timing}</span>
                          {batch.days && (
                            <span className="text-[11px] font-medium text-[#6B7280] px-2 py-0.5 rounded-md bg-[#F8FAFC] border border-[#E5E7EB]">
                              {batch.days}
                            </span>
                          )}
                        </div>
                      )}

                      {(batch.start_date || batch.end_date) && (
                        <div className="flex items-center gap-1.5 flex-wrap text-[11px]">
                          <Calendar size={13} className="text-[#9CA3AF] shrink-0 mr-0.5" />
                          {batch.start_date && (
                            <span>
                              Starts:{" "}
                              <strong className="text-[#18181B]">
                                {new Date(batch.start_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </strong>
                            </span>
                          )}
                          {batch.start_date && batch.end_date && (
                            <ArrowRight size={10} className="text-[#9CA3AF] shrink-0" />
                          )}
                          {batch.end_date ? (
                            <span>
                              Ends:{" "}
                              <strong className="text-[#18181B]">
                                {new Date(batch.end_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })}
                              </strong>
                            </span>
                          ) : (
                            <span className="text-[#9CA3AF] italic">End date not set</span>
                          )}
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        {batch.trainer_name && (
                          <div className="flex items-center gap-1.5 text-[11px]">
                            <TrainerIcon size={12} className="text-[#9CA3AF] shrink-0" />
                            <span>Faculty:</span>
                            <strong className="text-[#18181B]">{batch.trainer_name}</strong>
                          </div>
                        )}
                        {batch.location_or_link && (
                          <div className="flex items-center gap-1.5 text-[11px] truncate max-w-[160px]">
                            {batch.mode === "Online" ? (
                              <Video size={12} className="text-sky-600 shrink-0" />
                            ) : (
                              <MapPin size={12} className="text-teal-600 shrink-0" />
                            )}
                            <span className="truncate font-semibold text-[#18181B]">
                              {batch.location_or_link}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Current / Upcoming Module, Next Scheduled Module, Completed & Pending Sections */}
                    {(() => {
                      const batchKey = batch._id || batch.batch_id;
                      const byStartDate = (
                        a: NonNullable<Batch["modules"]>[number],
                        b: NonNullable<Batch["modules"]>[number]
                      ) => {
                        const aTime = a.start_date
                          ? new Date(a.start_date).getTime()
                          : Number.MAX_SAFE_INTEGER;
                        const bTime = b.start_date
                          ? new Date(b.start_date).getTime()
                          : Number.MAX_SAFE_INTEGER;
                        return aTime - bTime;
                      };

                      const activeMod =
                        batch.modules?.find((m) => m.status === "Running") ||
                        batch.modules?.find((m) => m.module_name === batch.current_module) ||
                        batch.modules?.filter((m) => m.status === "Upcoming").sort(byStartDate)[0];

                      const modName = activeMod?.module_name || batch.current_module || "";
                      const modStatus =
                        (activeMod?.status && activeMod.status !== "Pending"
                          ? activeMod.status
                          : batch.current_module_status) || "Running";
                      const modTrainer = activeMod?.trainer_name || batch.trainer_name || "";
                      const modStart = activeMod?.start_date ? new Date(activeMod.start_date) : null;
                      const modEnd = activeMod?.end_date ? new Date(activeMod.end_date) : null;

                      const hasModulesList = Array.isArray(batch.modules) && batch.modules.length > 0;
                      if (!modName && !hasModulesList) return null;

                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const todayStr = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

                      let daysBadge: {
                        label: string;
                        className: string;
                        icon: "check" | "clock" | "hourglass" | "fire" | "alert";
                      } | null = null;

                      if (modName) {
                        if (modStatus === "Completed") {
                          daysBadge = {
                            label: "Completed",
                            className: "bg-[#E2F4F1] text-[#0F766E]",
                            icon: "check",
                          };
                        } else if (
                          modStatus === "Upcoming" &&
                          modStart &&
                          !isNaN(modStart.getTime())
                        ) {
                          const startMidnight = new Date(modStart);
                          startMidnight.setHours(0, 0, 0, 0);
                          const diffStart = Math.round(
                            (startMidnight.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                          );
                          if (diffStart > 1) {
                            daysBadge = {
                              label: `Starts in ${diffStart}d`,
                              className: "bg-[#E0F2FE] text-[#0369A1]",
                              icon: "clock",
                            };
                          } else if (diffStart === 1) {
                            daysBadge = {
                              label: "Starts Tomorrow",
                              className: "bg-[#E0F2FE] text-[#0369A1]",
                              icon: "clock",
                            };
                          } else if (diffStart === 0) {
                            daysBadge = {
                              label: "Starts Today",
                              className: "bg-[#E2F4F1] text-[#0F766E]",
                              icon: "check",
                            };
                          }
                        } else if (modEnd && !isNaN(modEnd.getTime())) {
                          const endMidnight = new Date(modEnd);
                          endMidnight.setHours(0, 0, 0, 0);
                          const diffDays = Math.round(
                            (endMidnight.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                          );
                          if (diffDays > 1) {
                            daysBadge = {
                              label: `${diffDays} days left`,
                              className:
                                diffDays <= 5
                                  ? "bg-[#FEF3C7] text-[#92400E]"
                                  : "bg-[#FBE7D0]/80 text-[#9A3412]",
                              icon: "hourglass",
                            };
                          } else if (diffDays === 1) {
                            daysBadge = {
                              label: "1 day left",
                              className: "bg-[#FEF3C7] text-[#92400E]",
                              icon: "hourglass",
                            };
                          } else if (diffDays === 0) {
                            daysBadge = {
                              label: "Ends Today",
                              className: "bg-[#FCE7F3] text-[#9D174D]",
                              icon: "fire",
                            };
                          } else {
                            daysBadge = {
                              label: `Overdue by ${Math.abs(diffDays)}d`,
                              className: "bg-[#FCE7F3] text-[#9D174D]",
                              icon: "alert",
                            };
                          }
                        }
                      }

                      const remainingNonDone = (batch.modules || []).filter(
                        (m) =>
                          m.module_name !== modName &&
                          m.status !== "Completed" &&
                          m.status !== "Running"
                      );
                      const datedRemaining = remainingNonDone
                        .filter((m) => Boolean(m.start_date))
                        .sort(byStartDate);
                      const futureDated = datedRemaining.filter((m) => {
                        const sStr = m.start_date
                          ? new Date(m.start_date).toISOString().slice(0, 10)
                          : "";
                        return sStr >= todayStr;
                      });
                      const nextModule =
                        futureDated[0] ||
                        datedRemaining[0] ||
                        remainingNonDone.find((m) => m.status === "Upcoming") ||
                        null;

                      const nextModStart = nextModule?.start_date
                        ? new Date(nextModule.start_date)
                        : null;
                      const nextModEnd = nextModule?.end_date ? new Date(nextModule.end_date) : null;
                      let nextStartsLabel = "";
                      if (nextModStart && !isNaN(nextModStart.getTime())) {
                        const nsMid = new Date(nextModStart);
                        nsMid.setHours(0, 0, 0, 0);
                        const dDiff = Math.round(
                          (nsMid.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
                        );
                        if (dDiff > 1) nextStartsLabel = `in ${dDiff} days`;
                        else if (dDiff === 1) nextStartsLabel = "Tomorrow";
                        else if (dDiff === 0) nextStartsLabel = "Today";
                        else nextStartsLabel = `${Math.abs(dDiff)}d ago`;
                      }

                      const renderDaysIcon = (iconType: NonNullable<typeof daysBadge>["icon"]) => {
                        if (iconType === "check") return <CheckCircle2 size={10} />;
                        if (iconType === "clock") return <Clock size={10} />;
                        if (iconType === "fire") return <FireIcon size={10} />;
                        if (iconType === "alert") return <AlertIcon size={10} />;
                        return <HourglassIcon size={9} />;
                      };

                      return (
                        <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
                          {/* Active Module Section */}
                          {modName && (
                            <div className="rounded-2xl bg-[#F8FAFC] p-3 space-y-2 border border-[#EEF2F6]">
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-1.5 min-w-0">
                                  <Layers size={12} className="text-[#0D9488] shrink-0" />
                                  <span className="text-xs font-bold text-[#18181B] truncate">
                                    Module: {modName}
                                  </span>
                                </div>

                                <div className="flex items-center gap-1.5 flex-wrap">
                                  {daysBadge && (
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md inline-flex items-center gap-1 ${daysBadge.className}`}
                                    >
                                      {renderDaysIcon(daysBadge.icon)}
                                      <span>{daysBadge.label}</span>
                                    </span>
                                  )}

                                  {activeMod ? (
                                    <div className="relative inline-flex items-center">
                                      <select
                                        value={modStatus}
                                        onChange={(e) =>
                                          handleModuleStatusChange(
                                            batchKey,
                                            modName,
                                            e.target.value as BatchModuleStatus | "auto"
                                          )
                                        }
                                        title={
                                          activeMod.manual_status_override
                                            ? "Manual status (select Auto to follow dates)"
                                            : "Auto-updated by dates (change anytime manually)"
                                        }
                                        className={`text-[10px] font-bold pl-2.5 pr-5 py-0.5 rounded-md cursor-pointer outline-none appearance-none ${
                                          modStatus === "Running"
                                            ? "bg-[#E2F4F1] text-[#0F766E]"
                                            : modStatus === "Upcoming"
                                            ? "bg-[#E0F2FE] text-[#0369A1]"
                                            : "bg-white text-[#4B5563] border border-[#E5E7EB]"
                                        }`}
                                      >
                                        <option value="Running">Running</option>
                                        <option value="Upcoming">Starting Soon</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Pending">Pending</option>
                                        {(activeMod.start_date || activeMod.end_date) && (
                                          <option value="auto">Auto (by Date)</option>
                                        )}
                                      </select>
                                      <ChevronDown
                                        size={9}
                                        className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 opacity-70"
                                      />
                                    </div>
                                  ) : (
                                    <span
                                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                        modStatus === "Running"
                                          ? "bg-[#E2F4F1] text-[#0F766E]"
                                          : modStatus === "Upcoming"
                                          ? "bg-[#E0F2FE] text-[#0369A1]"
                                          : "bg-white text-[#4B5563]"
                                      }`}
                                    >
                                      {modStatus === "Upcoming" ? "Starting Soon" : modStatus}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {(modStart || modEnd || modTrainer) && (
                                <div className="flex items-center justify-between gap-2 flex-wrap text-[11px] text-[#6B7280]">
                                  {(modStart || modEnd) && (
                                    <span className="inline-flex items-center gap-1">
                                      <Calendar size={11} className="text-[#9CA3AF] shrink-0" />
                                      <span>
                                        {modStart && !isNaN(modStart.getTime())
                                          ? modStart.toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                              year: "numeric",
                                            })
                                          : "Start TBA"}
                                      </span>
                                      <ArrowRight size={9} className="text-[#9CA3AF]" />
                                      <strong className="text-[#18181B]">
                                        {modEnd && !isNaN(modEnd.getTime())
                                          ? modEnd.toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                              year: "numeric",
                                            })
                                          : "End TBA"}
                                      </strong>
                                    </span>
                                  )}

                                  <div className="flex items-center gap-2 ml-auto">
                                    {modTrainer && (
                                      <span className="inline-flex items-center gap-1 text-[11px]">
                                        <TrainerIcon size={10} className="text-[#9CA3AF]" />
                                        <span className="font-semibold text-[#18181B]">
                                          {modTrainer}
                                        </span>
                                      </span>
                                    )}
                                    {activeMod && (activeMod.start_date || activeMod.end_date) && (
                                      <span
                                        className={`text-[9px] font-bold px-1.5 py-0.5 rounded inline-flex items-center gap-0.5 ${
                                          activeMod.manual_status_override
                                            ? "bg-[#FEF3C7] text-[#92400E]"
                                            : "bg-[#E2F4F1] text-[#0F766E]"
                                        }`}
                                      >
                                        <RotateCcw size={8} />
                                        <span>{activeMod.manual_status_override ? "Manual" : "Auto (Date)"}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Next Scheduled Module Row */}
                          {nextModule && (
                            <div className="rounded-xl bg-[#F0F9FF] border border-[#E0F2FE] p-2.5 space-y-1">
                              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                <span className="text-[11px] font-bold text-[#0C4A6E] inline-flex items-center gap-1.5">
                                  <CalendarCheckIcon size={11} className="text-[#0284C7] shrink-0" />
                                  <span>
                                    Next Module: <strong>{nextModule.module_name}</strong>
                                  </span>
                                </span>

                                <div className="flex items-center gap-1">
                                  {nextStartsLabel && (
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white text-[#0369A1]">
                                      Starts {nextStartsLabel}
                                    </span>
                                  )}
                                  <div className="relative inline-flex items-center">
                                    <select
                                      value={nextModule.status}
                                      onChange={(e) =>
                                        handleModuleStatusChange(
                                          batchKey,
                                          nextModule.module_name,
                                          e.target.value as BatchModuleStatus | "auto"
                                        )
                                      }
                                      title="Change Next Module status manually or use Auto (Date)"
                                      className="text-[10px] font-bold pl-2 pr-5 py-0.5 rounded-md bg-white text-[#0369A1] border border-[#BAE6FD] cursor-pointer outline-none appearance-none"
                                    >
                                      <option value="Upcoming">Starting Soon</option>
                                      <option value="Running">Start Now</option>
                                      <option value="Pending">Pending</option>
                                      <option value="Completed">Completed</option>
                                      {(nextModule.start_date || nextModule.end_date) && (
                                        <option value="auto">Auto (Date)</option>
                                      )}
                                    </select>
                                    <ChevronDown
                                      size={9}
                                      className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[#0369A1]"
                                    />
                                  </div>
                                </div>
                              </div>

                              {(nextModStart || nextModEnd || nextModule.trainer_name) && (
                                <div className="flex items-center gap-2 flex-wrap text-[10px] text-[#075985] pl-4">
                                  {(nextModStart || nextModEnd) && (
                                    <span className="inline-flex items-center gap-1">
                                      <span>
                                        {nextModStart && !isNaN(nextModStart.getTime())
                                          ? nextModStart.toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                              year: "numeric",
                                            })
                                          : "TBA"}
                                      </span>
                                      {nextModEnd && !isNaN(nextModEnd.getTime()) && (
                                        <>
                                          <ArrowRight size={9} />
                                          <span>
                                            {nextModEnd.toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                              year: "numeric",
                                            })}
                                          </span>
                                        </>
                                      )}
                                    </span>
                                  )}
                                  {nextModule.trainer_name && (
                                    <span className="inline-flex items-center gap-1">
                                      <TrainerIcon size={9} className="text-[#0284C7]" />
                                      <strong>Trainer: {nextModule.trainer_name}</strong>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}

                          {Array.isArray(batch.modules) && batch.modules.length > 0 && (() => {
                            const completedMods = batch.modules.filter((m) => m.status === "Completed");
                            const pendingMods = batch.modules
                              .filter(
                                (m) =>
                                  m.status !== "Completed" &&
                                  m.module_name !== modName &&
                                  m.status !== "Running"
                              )
                              .sort(byStartDate);

                            const renderTooltip = (m: (typeof batch.modules)[number]) => {
                              const mStart = m.start_date
                                ? new Date(m.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : "";
                              const mEnd = m.end_date
                                ? new Date(m.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                                : "";
                              const dateRange = mStart || mEnd ? ` [${mStart || "?"} - ${mEnd || "?"}]` : "";
                              const modeTag = m.manual_status_override ? " [Manual]" : mStart || mEnd ? " [Auto]" : "";
                              return `${m.module_name} - ${m.status}${m.trainer_name ? ` (${m.trainer_name})` : ""}${dateRange}${modeTag} - Click to change status`;
                            };

                            const isEditorInThisBatch = activeModuleEditor?.batchId === batchKey;
                            const editingTargetMod = isEditorInThisBatch
                              ? batch.modules.find((m) => m.module_name === activeModuleEditor.moduleName)
                              : null;

                            return (
                              <div className="pt-2 border-t border-[#F1F5F9] space-y-2">
                                {/* Completed Modules */}
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0F766E] inline-flex items-center gap-1">
                                      <CheckCircle2 size={11} className="text-[#0D9488] shrink-0" />
                                      <span>Completed Modules ({completedMods.length})</span>
                                    </span>
                                    <span className="text-[9px] text-[#9CA3AF]">Click module to change status</span>
                                  </div>
                                  {completedMods.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {completedMods.map((m) => (
                                        <button
                                          key={m.module_name}
                                          type="button"
                                          onClick={() =>
                                            setActiveModuleEditor(
                                              isEditorInThisBatch &&
                                                activeModuleEditor?.moduleName === m.module_name
                                                ? null
                                                : { batchId: batchKey, moduleName: m.module_name }
                                            )
                                          }
                                          title={renderTooltip(m)}
                                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#E2F4F1] text-[#0F766E] inline-flex items-center gap-1 cursor-pointer transition-colors hover:bg-[#CCFBF1] ${
                                            isEditorInThisBatch &&
                                            activeModuleEditor?.moduleName === m.module_name
                                              ? "ring-1 ring-[#0D9488]"
                                              : ""
                                          }`}
                                        >
                                          <CheckCircle2 size={10} className="text-[#0D9488] shrink-0" />
                                          <span>{m.module_name}</span>
                                        </button>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-[#9CA3AF] italic">No modules completed yet</p>
                                  )}
                                </div>

                                {/* Pending / Upcoming Modules */}
                                <div className="space-y-1 pt-1.5 border-t border-dashed border-[#E5E7EB]">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A3412] inline-flex items-center gap-1">
                                      <Clock size={11} className="text-[#D97706] shrink-0" />
                                      <span>Pending Modules ({pendingMods.length})</span>
                                    </span>
                                  </div>
                                  {pendingMods.length > 0 ? (
                                    <div className="flex flex-wrap gap-1">
                                      {pendingMods.map((m) => {
                                        const mStartLabel = m.start_date
                                          ? new Date(m.start_date).toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                            })
                                          : "";
                                        const isNext = nextModule?.module_name === m.module_name;
                                        return (
                                          <button
                                            key={m.module_name}
                                            type="button"
                                            onClick={() =>
                                              setActiveModuleEditor(
                                                isEditorInThisBatch &&
                                                  activeModuleEditor?.moduleName === m.module_name
                                                  ? null
                                                  : { batchId: batchKey, moduleName: m.module_name }
                                              )
                                            }
                                            title={renderTooltip(m)}
                                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-md cursor-pointer transition-colors inline-flex items-center gap-1 ${
                                              isEditorInThisBatch &&
                                              activeModuleEditor?.moduleName === m.module_name
                                                ? "bg-[#FBE7D0] text-[#9A3412] ring-1 ring-[#EA580C]"
                                                : isNext || m.status === "Upcoming"
                                                ? "bg-[#E0F2FE] text-[#0369A1] hover:bg-[#BAE6FD]/60"
                                                : "bg-[#F3F4F6] text-[#4B5563] hover:bg-[#E5E7EB]"
                                            }`}
                                          >
                                            {(m.status === "Upcoming" || isNext) && (
                                              <span className="w-1.5 h-1.5 rounded-full bg-[#0284C7] shrink-0" />
                                            )}
                                            <span>{m.module_name}</span>
                                            {mStartLabel && (
                                              <span className="text-[9px] opacity-75 font-medium">
                                                {mStartLabel}
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-[#0F766E] font-semibold inline-flex items-center gap-1">
                                      <CheckCircle2 size={10} />
                                      <span>All remaining modules covered!</span>
                                    </p>
                                  )}
                                </div>

                                {/* Inline Quick Module Status Editor */}
                                {editingTargetMod && (
                                  <div className="p-2.5 rounded-xl bg-[#18181B] text-white space-y-2 animate-in fade-in duration-150">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[11px] font-bold truncate">
                                        {editingTargetMod.module_name}{" "}
                                        <span className="text-neutral-400 font-normal">
                                          ({editingTargetMod.manual_status_override ? "Manual" : "Auto"})
                                        </span>
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => setActiveModuleEditor(null)}
                                        className="p-0.5 rounded-full text-neutral-400 hover:text-white cursor-pointer"
                                        title="Close"
                                      >
                                        <CloseIcon size={13} />
                                      </button>
                                    </div>
                                    <div className="flex flex-wrap gap-1">
                                      {(
                                        [
                                          { val: "Pending", label: "Pending" },
                                          { val: "Upcoming", label: "Starting Soon" },
                                          { val: "Running", label: "Running" },
                                          { val: "Completed", label: "Completed" },
                                        ] as const
                                      ).map((opt) => (
                                        <button
                                          key={opt.val}
                                          type="button"
                                          onClick={() =>
                                            handleModuleStatusChange(
                                              batchKey,
                                              editingTargetMod.module_name,
                                              opt.val
                                            )
                                          }
                                          className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer ${
                                            editingTargetMod.status === opt.val
                                              ? "bg-[#0D9488] text-white"
                                              : "bg-white/10 text-neutral-200 hover:bg-white/20"
                                          }`}
                                        >
                                          {opt.label}
                                        </button>
                                      ))}
                                      {(editingTargetMod.start_date || editingTargetMod.end_date) && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleModuleStatusChange(
                                              batchKey,
                                              editingTargetMod.module_name,
                                              "auto"
                                            )
                                          }
                                          className={`px-2 py-1 rounded-md text-[10px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 ${
                                            !editingTargetMod.manual_status_override
                                              ? "bg-emerald-600 text-white"
                                              : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                                          }`}
                                        >
                                          <RotateCcw size={10} /> Auto (Date)
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Reference Teal Progress Bar + Action Strip (pinned to bottom for equal card heights) */}
                  <div className="mt-auto space-y-3 pt-1">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#6B7280] font-medium">
                          Enrolled Students ({studentCount} / {max})
                        </span>
                        <span className="text-[#18181B] font-bold text-xs">
                          {percent}%
                        </span>
                      </div>

                      <div className="w-full bg-[#E5F2F0] h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            percent >= 100
                              ? "bg-rose-500"
                              : percent >= 75
                              ? "bg-amber-500"
                              : "bg-[#0D9488]"
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    {/* Online Batch Student Profile Photo Row & Inline Uploader */}
                    {batch.mode === "Online" && (() => {
                      const batchKey = batch._id || batch.batch_id;
                      const enrolled = batch.students || [];
                      const isProfileOpen = profileEditor?.batchId === batchKey;
                      const activeProfileStudent = isProfileOpen
                        ? enrolled.find((st) => st.student_id === profileEditor.studentId) || enrolled[0]
                        : null;

                      return (
                        <div className="pt-1.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center -space-x-2 overflow-hidden py-0.5">
                              {enrolled.length > 0 ? (
                                enrolled.slice(0, 6).map((st) => {
                                  const isSelected =
                                    isProfileOpen && activeProfileStudent?.student_id === st.student_id;
                                  return (
                                    <button
                                      key={st.student_id}
                                      type="button"
                                      onClick={() =>
                                        setProfileEditor(
                                          isSelected
                                            ? null
                                            : {
                                                batchId: batchKey,
                                                studentId: st.student_id,
                                                previewPhoto: st.profile_photo || "",
                                              }
                                        )
                                      }
                                      title={`Set profile photo for ${st.student_name}`}
                                      className={`w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold overflow-hidden cursor-pointer transition-transform hover:scale-110 hover:z-10 ${
                                        isSelected
                                          ? "ring-2 ring-[#0D9488] z-10"
                                          : "ring-1 ring-[#E2E8F0]"
                                      } ${
                                        st.profile_photo
                                          ? "bg-white"
                                          : "bg-[#E2F4F1] text-[#0F766E]"
                                      }`}
                                    >
                                      {st.profile_photo ? (
                                        <img
                                          src={st.profile_photo}
                                          alt={st.student_name}
                                          className="w-full h-full object-cover"
                                        />
                                      ) : (
                                        <span>{(st.student_name || "S").charAt(0).toUpperCase()}</span>
                                      )}
                                    </button>
                                  );
                                })
                              ) : (
                                <span className="text-[11px] text-[#9CA3AF]">No online students assigned</span>
                              )}
                              {enrolled.length > 6 && (
                                <span className="w-7 h-7 rounded-full border-2 border-white bg-[#F3F4F6] text-[#4B5563] text-[10px] font-bold flex items-center justify-center">
                                  +{enrolled.length - 6}
                                </span>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                if (enrolled.length === 0) {
                                  setSelectedBatchForStudents(batch);
                                  return;
                                }
                                if (isProfileOpen) {
                                  setProfileEditor(null);
                                } else {
                                  const first = enrolled[0];
                                  setProfileEditor({
                                    batchId: batchKey,
                                    studentId: first.student_id,
                                    previewPhoto: first.profile_photo || "",
                                  });
                                }
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-bold border transition-colors inline-flex items-center gap-1 cursor-pointer shrink-0 ${
                                isProfileOpen
                                  ? "bg-[#18181B] text-white border-[#18181B]"
                                  : "bg-[#F8FAFC] text-[#18181B] border-[#E2E8F0] hover:border-[#0D9488] hover:text-[#0F766E]"
                              }`}
                            >
                              <CameraIcon size={10} />
                              <span>{enrolled.length > 0 ? "Student Profile" : "Assign Student"}</span>
                            </button>
                          </div>

                          {isProfileOpen && activeProfileStudent && (
                            <div className="rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] p-3 space-y-2.5 animate-in fade-in duration-150">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-[#18181B] inline-flex items-center gap-1.5">
                                  <CameraIcon size={11} className="text-[#0D9488]" />
                                  <span>Set Online Student Profile</span>
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setProfileEditor(null)}
                                  className="p-0.5 rounded-full text-[#6B7280] hover:text-[#18181B] cursor-pointer"
                                  title="Close"
                                >
                                  <CloseIcon size={13} />
                                </button>
                              </div>

                              {enrolled.length > 1 && (
                                <div className="flex flex-wrap gap-1">
                                  {enrolled.map((st) => (
                                    <button
                                      key={st.student_id}
                                      type="button"
                                      onClick={() =>
                                        setProfileEditor({
                                          batchId: batchKey,
                                          studentId: st.student_id,
                                          previewPhoto: st.profile_photo || "",
                                        })
                                      }
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border cursor-pointer transition-colors ${
                                        activeProfileStudent.student_id === st.student_id
                                          ? "bg-[#0D9488] text-white border-[#0D9488]"
                                          : "bg-white text-[#4B5563] border-[#E5E7EB] hover:border-[#0D9488]"
                                      }`}
                                    >
                                      {st.student_name}
                                    </button>
                                  ))}
                                </div>
                              )}

                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full border-2 border-white ring-1 ring-[#D1D5DB] bg-[#E2F4F1] text-[#0F766E] font-bold text-sm flex items-center justify-center overflow-hidden shrink-0">
                                  {profileEditor.previewPhoto ? (
                                    <img
                                      src={profileEditor.previewPhoto}
                                      alt={activeProfileStudent.student_name}
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    <span>{(activeProfileStudent.student_name || "S").charAt(0).toUpperCase()}</span>
                                  )}
                                </div>

                                <div className="flex-1 min-w-0 space-y-1.5">
                                  <p className="text-xs font-bold text-[#18181B] truncate">
                                    {activeProfileStudent.student_name}{" "}
                                    <span className="font-mono text-[10px] font-medium text-[#6B7280]">
                                      ({activeProfileStudent.student_id})
                                    </span>
                                  </p>
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <label className="px-2.5 py-1 rounded-lg bg-white border border-[#D1D5DB] hover:border-[#0D9488] text-[10px] font-bold text-[#18181B] cursor-pointer inline-flex items-center gap-1">
                                      <CameraIcon size={10} className="text-[#0D9488]" />
                                      <span>Choose Photo</span>
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp"
                                        className="hidden"
                                        onChange={async (e) => {
                                          const file = e.target.files?.[0];
                                          e.target.value = "";
                                          if (!file) return;
                                          try {
                                            const compressed = await compressStudentAvatar(file);
                                            setProfileEditor((prev) =>
                                              prev ? { ...prev, previewPhoto: compressed } : null
                                            );
                                          } catch {
                                            alert("Could not process selected image.");
                                          }
                                        }}
                                      />
                                    </label>

                                    <button
                                      type="button"
                                      disabled={
                                        savingProfilePhoto ||
                                        profileEditor.previewPhoto === (activeProfileStudent.profile_photo || "")
                                      }
                                      onClick={() =>
                                        handleSaveStudentProfilePhoto(
                                          activeProfileStudent.student_id,
                                          profileEditor.previewPhoto
                                        )
                                      }
                                      className="px-2.5 py-1 rounded-lg bg-[#0D9488] hover:bg-[#0F766E] text-white text-[10px] font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                                    >
                                      {savingProfilePhoto ? "Saving..." : "Save Photo"}
                                    </button>

                                    {(profileEditor.previewPhoto || activeProfileStudent.profile_photo) && (
                                      <button
                                        type="button"
                                        disabled={savingProfilePhoto}
                                        onClick={() =>
                                          handleSaveStudentProfilePhoto(activeProfileStudent.student_id, "")
                                        }
                                        className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-semibold cursor-pointer"
                                      >
                                        Remove
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between gap-2">
                      <button
                        onClick={() => setSelectedBatchForStudents(batch)}
                        className="grow px-3.5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-xs font-bold shadow-2xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Users size={14} />
                        <span>Manage Students ({studentCount})</span>
                      </button>

                      <button
                        onClick={() => {
                          setEditingBatch(batch);
                          setIsCreateModalOpen(true);
                        }}
                        title="Edit Batch Details"
                        className="px-2.5 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:bg-[#F9FAFB] text-[#4B5563] hover:text-[#18181B] transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center"
                      >
                        <Edit2 size={14} />
                      </button>

                      <button
                        onClick={() => handleDeleteBatch(batch._id || batch.batch_id, batch.batch_name)}
                        title="Delete Batch"
                        className="px-2.5 py-2 rounded-xl bg-white border border-[#E5E7EB] hover:bg-rose-50 hover:border-rose-200 text-[#6B7280] hover:text-rose-600 transition-colors cursor-pointer shrink-0 inline-flex items-center justify-center"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Batch Modal */}
      <BatchModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditingBatch(null);
        }}
        onSave={handleBatchSaved}
        editingBatch={editingBatch}
      />

      {/* Batch Students Roster & Assignment Modal */}
      {selectedBatchForStudents && (
        <BatchStudentsModal
          isOpen={Boolean(selectedBatchForStudents)}
          onClose={() => setSelectedBatchForStudents(null)}
          batch={selectedBatchForStudents}
          allBatches={batches}
          allRegisteredStudents={allStudents}
          onBatchUpdated={(updated, alsoRefreshAll) => {
            setSelectedBatchForStudents(updated);
            handleBatchSaved(updated);
            if (alsoRefreshAll) {
              fetchBatches();
            }
          }}
          onStudentModulesChanged={() => {
            fetchBatches();
            onRefreshStudents?.();
          }}
        />
      )}
    </div>
  );
}

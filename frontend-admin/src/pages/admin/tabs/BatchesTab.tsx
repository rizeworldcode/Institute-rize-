import { useState, useMemo, useEffect } from "react";
import {
  RiStackLine as Layers,
  RiAddLine as Plus,
  RiSearchLine as Search,
  RiRefreshLine as RefreshCw,
  RiGroupLine as Users,
  RiCalendar2Line as Calendar,
  RiTimeLine as Clock,
  RiMapPinLine as MapPin,
  RiVideoOnLine as Video,
  RiEdit2Line as Edit2,
  RiDeleteBin6Line as Trash2,
  RiBookOpenLine as BookOpen,
  RiCheckboxCircleLine as CheckCircle2,
  RiArrowRightLine as ArrowRight,
  RiRestartLine as RotateCcw
} from "react-icons/ri";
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
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredBatches.map((batch) => {
            const studentCount = batch.students?.length || 0;
            const max = batch.max_students || 20;
            const percent = Math.min(100, Math.round((studentCount / max) * 100));

            return (
              <div
                key={batch._id || batch.batch_id}
                className="bg-white rounded-3xl border border-neutral-200/90 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between overflow-hidden group"
              >
                {/* Top Card Info */}
                <div className="p-5 sm:p-6 space-y-4">
                  {/* Badges Bar */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200">
                        {batch.batch_id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          batch.mode === "Online"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {batch.mode === "Online" ? <Video size={11} /> : <MapPin size={11} />}
                        {batch.mode}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="relative">
                      <select
                        value={batch.status}
                        onChange={(e) =>
                          handleQuickStatusChange(batch._id || batch.batch_id, e.target.value as BatchStatus)
                        }
                        className={`text-[11px] font-black px-2.5 py-1 rounded-full border transition-all cursor-pointer appearance-none pr-5 ${
                          batch.status === "Running"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                            : batch.status === "Upcoming"
                            ? "bg-blue-50 text-blue-700 border-blue-300"
                            : "bg-neutral-100 text-neutral-600 border-neutral-300"
                        }`}
                      >
                        <option value="Upcoming">Upcoming</option>
                        <option value="Running">Running</option>
                        <option value="Completed">Completed</option>
                      </select>
                      <div className="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 text-[8px] font-bold opacity-60">
                        ▼
                      </div>
                    </div>
                  </div>

                  {/* Batch Title & Course */}
                  <div>
                    <h3 className="text-base sm:text-lg font-black text-neutral-900 group-hover:text-[#ee591e] transition-colors leading-tight">
                      {batch.batch_name}
                    </h3>
                    <div className="inline-flex items-center gap-1 mt-1.5 px-2.5 py-0.5 rounded-lg bg-orange-50 text-[#c2410c] text-xs font-bold border border-orange-200/60">
                      <BookOpen size={12} className="text-[#ee591e]" />
                      <span>{batch.course_name}</span>
                    </div>
                  </div>

                  {/* Schedule Details */}
                  <div className="space-y-1.5 text-xs text-neutral-600 bg-neutral-50/80 p-3 rounded-2xl border border-neutral-100">
                    {batch.timing && (
                      <div className="flex items-center gap-2">
                        <Clock size={13} className="text-neutral-400 shrink-0" />
                        <span className="font-semibold text-neutral-800">{batch.timing}</span>
                        {batch.days && <span className="text-neutral-400">• {batch.days}</span>}
                      </div>
                    )}
                    {(batch.start_date || batch.end_date) && (
                      <div className="flex items-center gap-2 flex-wrap">
                        <Calendar size={13} className="text-neutral-400 shrink-0" />
                        {batch.start_date && (
                          <span>
                            Starts:{" "}
                            <strong className="text-neutral-800">
                              {new Date(batch.start_date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </strong>
                          </span>
                        )}
                        {batch.start_date && batch.end_date && (
                          <span className="text-neutral-300">•</span>
                        )}
                        {batch.end_date ? (
                          <span>
                            Ends:{" "}
                            <strong className="text-neutral-800">
                              {new Date(batch.end_date).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </strong>
                          </span>
                        ) : (
                          <span className="text-neutral-400 italic">• Ends: Not set</span>
                        )}
                      </div>
                    )}
                    {batch.trainer_name && (
                      <div className="flex items-center gap-2">
                        <Users size={13} className="text-neutral-400 shrink-0" />
                        <span>
                          Faculty: <strong className="text-neutral-800">{batch.trainer_name}</strong>
                        </span>
                      </div>
                    )}
                    {batch.location_or_link && (
                      <div className="flex items-center gap-2 truncate">
                        {batch.mode === "Online" ? (
                          <Video size={13} className="text-blue-500 shrink-0" />
                        ) : (
                          <MapPin size={13} className="text-emerald-500 shrink-0" />
                        )}
                        <span className="truncate font-medium text-neutral-600">
                          {batch.location_or_link}
                        </span>
                      </div>
                    )}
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

                      // Compute days left (or days until start if Upcoming)
                      let daysBadge: { label: string; className: string } | null = null;
                      if (modName) {
                        if (modStatus === "Completed") {
                          daysBadge = {
                            label: "Completed ✓",
                            className: "bg-emerald-50 text-emerald-700 border-emerald-200",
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
                              className: "bg-blue-50 text-blue-700 border-blue-200",
                            };
                          } else if (diffStart === 1) {
                            daysBadge = {
                              label: "Starts Tomorrow",
                              className: "bg-blue-50 text-blue-700 border-blue-200",
                            };
                          } else if (diffStart === 0) {
                            daysBadge = {
                              label: "Starts Today",
                              className: "bg-emerald-50 text-emerald-700 border-emerald-200",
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
                              label: `⏳ ${diffDays} days left`,
                              className:
                                diffDays <= 5
                                  ? "bg-amber-50 text-amber-700 border-amber-300"
                                  : "bg-orange-50 text-[#c2410c] border-orange-200",
                            };
                          } else if (diffDays === 1) {
                            daysBadge = {
                              label: "⏳ 1 day left",
                              className: "bg-amber-50 text-amber-700 border-amber-300",
                            };
                          } else if (diffDays === 0) {
                            daysBadge = {
                              label: "🔥 Ends Today",
                              className: "bg-rose-50 text-rose-700 border-rose-200",
                            };
                          } else {
                            daysBadge = {
                              label: `⚠️ Overdue by ${Math.abs(diffDays)}d`,
                              className: "bg-rose-50 text-rose-700 border-rose-200",
                            };
                          }
                        }
                      }

                      // Determine NEXT module to start according to dates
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

                      return (
                        <div className="mt-1 pt-2 border-t border-neutral-200/70 space-y-2">
                          {modName && (
                            <>
                              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                <span className="text-[11px] font-bold text-neutral-700 flex items-center gap-1.5">
                                  <Layers size={12} className="text-[#ee591e] shrink-0" />
                                  <span>
                                    Module: <strong className="text-neutral-900">{modName}</strong>
                                  </span>
                                </span>
                                <div className="flex items-center gap-1 flex-wrap">
                                  {daysBadge && (
                                    <span
                                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${daysBadge.className}`}
                                    >
                                      {daysBadge.label}
                                    </span>
                                  )}
                                  {/* Interactive Status Selector (Manual + Auto by Date) */}
                                  {activeMod ? (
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
                                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border cursor-pointer outline-none ${
                                        modStatus === "Running"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : modStatus === "Upcoming"
                                          ? "bg-blue-50 text-blue-700 border-blue-200"
                                          : "bg-neutral-100 text-neutral-600 border-neutral-200"
                                      }`}
                                    >
                                      <option value="Running">🟢 Running</option>
                                      <option value="Upcoming">🔵 Starting Soon</option>
                                      <option value="Completed">✓ Completed</option>
                                      <option value="Pending">⏳ Pending</option>
                                      {(activeMod.start_date || activeMod.end_date) && (
                                        <option value="auto">↺ Auto (by Date)</option>
                                      )}
                                    </select>
                                  ) : (
                                    <span
                                      className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                        modStatus === "Running"
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : modStatus === "Upcoming"
                                          ? "bg-blue-50 text-blue-700 border-blue-200"
                                          : "bg-neutral-100 text-neutral-600 border-neutral-200"
                                      }`}
                                    >
                                      {modStatus === "Running"
                                        ? "🟢 Running"
                                        : modStatus === "Upcoming"
                                        ? "🔵 Starting Soon"
                                        : "✓ Completed"}
                                    </span>
                                  )}
                                </div>
                              </div>

                              {(modStart || modEnd) && (
                                <div className="text-[11px] text-neutral-600 flex items-center justify-between gap-1.5 flex-wrap">
                                  <span className="flex items-center gap-1.5">
                                    <Calendar size={12} className="text-neutral-400 shrink-0" />
                                    <span>
                                      {modStart && !isNaN(modStart.getTime())
                                        ? modStart.toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          })
                                        : "Start TBA"}{" "}
                                      →{" "}
                                      <strong className="text-neutral-800">
                                        {modEnd && !isNaN(modEnd.getTime())
                                          ? modEnd.toLocaleDateString("en-US", {
                                              month: "short",
                                              day: "numeric",
                                              year: "numeric",
                                            })
                                          : "End TBA"}
                                      </strong>
                                    </span>
                                  </span>
                                  {activeMod && (activeMod.start_date || activeMod.end_date) && (
                                    <span
                                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded border ${
                                        activeMod.manual_status_override
                                          ? "bg-amber-50 text-amber-700 border-amber-200"
                                          : "bg-emerald-50/70 text-emerald-700 border-emerald-200"
                                      }`}
                                    >
                                      {activeMod.manual_status_override ? "Manual" : "Auto (Date)"}
                                    </span>
                                  )}
                                </div>
                              )}

                              {modTrainer && (
                                <div className="text-[11px] text-neutral-600 flex items-center gap-1.5">
                                  <Users size={12} className="text-neutral-400 shrink-0" />
                                  <span>
                                    Module Trainer: <strong className="text-neutral-800">{modTrainer}</strong>
                                  </span>
                                </div>
                              )}
                            </>
                          )}

                          {/* Next Module Starting According to Dates */}
                          {nextModule && (
                            <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 px-2.5 py-2 space-y-1">
                              <div className="flex items-center justify-between gap-1.5 flex-wrap">
                                <span className="text-[11px] font-bold text-blue-900 flex items-center gap-1">
                                  <ArrowRight size={12} className="text-blue-600 shrink-0" />
                                  <span>
                                    Next Module: <strong>{nextModule.module_name}</strong>
                                  </span>
                                </span>
                                <div className="flex items-center gap-1">
                                  {nextStartsLabel && (
                                    <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white text-blue-700 border border-blue-200">
                                      Starts {nextStartsLabel}
                                    </span>
                                  )}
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
                                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-blue-100/80 text-blue-800 border border-blue-200 cursor-pointer outline-none"
                                  >
                                    <option value="Upcoming">🔵 Starting Soon</option>
                                    <option value="Running">🟢 Start Now</option>
                                    <option value="Pending">⏳ Pending</option>
                                    <option value="Completed">✓ Completed</option>
                                    {(nextModule.start_date || nextModule.end_date) && (
                                      <option value="auto">↺ Auto (Date)</option>
                                    )}
                                  </select>
                                </div>
                              </div>
                              {(nextModStart || nextModEnd || nextModule.trainer_name) && (
                                <div className="flex items-center gap-2 flex-wrap text-[10px] text-blue-800/90 pl-4">
                                  {(nextModStart || nextModEnd) && (
                                    <span>
                                      {nextModStart && !isNaN(nextModStart.getTime())
                                        ? nextModStart.toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          })
                                        : "TBA"}
                                      {nextModEnd && !isNaN(nextModEnd.getTime())
                                        ? ` → ${nextModEnd.toLocaleDateString("en-US", {
                                            month: "short",
                                            day: "numeric",
                                            year: "numeric",
                                          })}`
                                        : ""}
                                    </span>
                                  )}
                                  {nextModule.trainer_name && (
                                    <span>
                                      • Trainer: <strong>{nextModule.trainer_name}</strong>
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
                              return `${m.module_name} — ${m.status}${m.trainer_name ? ` (${m.trainer_name})` : ""}${dateRange}${modeTag} • Click to change status`;
                            };

                            const isEditorInThisBatch = activeModuleEditor?.batchId === batchKey;
                            const editingTargetMod = isEditorInThisBatch
                              ? batch.modules.find((m) => m.module_name === activeModuleEditor.moduleName)
                              : null;

                            return (
                              <div className="pt-2 mt-1 border-t border-neutral-200/60 space-y-2">
                                {/* Completed Modules Separate Section */}
                                <div className="space-y-1">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 flex items-center gap-1">
                                      <CheckCircle2 size={11} className="text-emerald-600 shrink-0" />
                                      Completed Modules ({completedMods.length})
                                    </span>
                                    <span className="text-[9px] text-neutral-400">Click module to change status</span>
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
                                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border inline-flex items-center gap-1 cursor-pointer transition-all hover:bg-emerald-100 ${
                                            isEditorInThisBatch &&
                                            activeModuleEditor?.moduleName === m.module_name
                                              ? "border-emerald-500 ring-1 ring-emerald-400"
                                              : "border-emerald-200"
                                          }`}
                                        >
                                          <CheckCircle2 size={10} className="text-emerald-600 shrink-0" />
                                          {m.module_name}
                                        </button>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-neutral-400 italic">No modules completed yet</p>
                                  )}
                                </div>

                                {/* Pending / Upcoming Modules Separate Section */}
                                <div className="space-y-1 pt-1.5 border-t border-dashed border-neutral-200">
                                  <div className="flex items-center justify-between">
                                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                                      <Clock size={11} className="text-amber-600 shrink-0" />
                                      Pending Modules ({pendingMods.length})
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
                                            className={`text-[10px] font-bold px-2 py-0.5 rounded-md border cursor-pointer transition-all inline-flex items-center gap-1 ${
                                              isEditorInThisBatch &&
                                              activeModuleEditor?.moduleName === m.module_name
                                                ? "border-orange-500 ring-1 ring-orange-400 bg-orange-50 text-[#c2410c]"
                                                : isNext || m.status === "Upcoming"
                                                ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                                                : "bg-white text-neutral-600 border-neutral-200 hover:border-neutral-300"
                                            }`}
                                          >
                                            <span>{m.status === "Upcoming" || isNext ? "🔵" : ""}</span>
                                            <span>{m.module_name}</span>
                                            {mStartLabel && (
                                              <span className="text-[9px] opacity-75 font-semibold">
                                                • {mStartLabel}
                                              </span>
                                            )}
                                          </button>
                                        );
                                      })}
                                    </div>
                                  ) : (
                                    <p className="text-[10px] text-emerald-600 font-semibold">All remaining modules covered!</p>
                                  )}
                                </div>

                                {/* Inline Quick Module Status Editor (Auto / Manual) */}
                                {editingTargetMod && (
                                  <div className="p-2.5 rounded-xl bg-neutral-900 text-white space-y-2 animate-in fade-in duration-150">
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
                                        className="text-[10px] text-neutral-400 hover:text-white cursor-pointer"
                                      >
                                        Close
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
                                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                                            editingTargetMod.status === opt.val
                                              ? "bg-[#ee591e] text-white"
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
                                          className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer inline-flex items-center gap-1 ${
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

                  {/* Capacity & Enrolled Students */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-neutral-600 flex items-center gap-1">
                        <Users size={13} className="text-[#ee591e]" />
                        <span>Enrolled Students</span>
                      </span>
                      <span className="text-neutral-900 font-mono">
                        {studentCount} / {max}
                      </span>
                    </div>

                    <div className="w-full bg-neutral-100 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${
                          percent >= 100
                            ? "bg-rose-500"
                            : percent >= 75
                            ? "bg-amber-500"
                            : "bg-[#2a7c37]"
                        }`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Card Actions */}
                <div className="p-4 bg-neutral-50/90 border-t border-neutral-100 flex items-center justify-between gap-2">
                  {/* Manage Students Primary Action */}
                  <button
                    onClick={() => setSelectedBatchForStudents(batch)}
                    className="grow px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ee591e] to-[#ea580c] hover:from-[#ea580c] hover:to-[#c2410c] text-white text-xs font-bold shadow-xs hover:shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Users size={14} />
                    <span>Manage Students ({studentCount})</span>
                  </button>

                  {/* Edit */}
                  <button
                    onClick={() => {
                      setEditingBatch(batch);
                      setIsCreateModalOpen(true);
                    }}
                    title="Edit Batch Details"
                    className="p-2 rounded-xl bg-white border border-neutral-200 hover:bg-neutral-100 text-neutral-700 transition-colors cursor-pointer shrink-0"
                  >
                    <Edit2 size={15} />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteBatch(batch._id || batch.batch_id, batch.batch_name)}
                    title="Delete Batch"
                    className="p-2 rounded-xl bg-white border border-neutral-200 hover:bg-rose-50 hover:border-rose-200 text-rose-600 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 size={15} />
                  </button>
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

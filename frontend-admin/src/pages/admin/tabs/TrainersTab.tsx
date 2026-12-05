import { useState, useEffect, useMemo } from "react";
import {
  HiPlus as Plus,
  HiMagnifyingGlass as Search,
  HiArrowPath as RefreshCw,
  HiEye as Eye,
  HiEyeSlash as EyeOff,
  HiCheck as Check,
  HiTrash as Trash2,
  HiPhone as Phone,
  HiEnvelope as Mail,
  HiMapPin as MapPin,
  HiBookOpen as BookOpen,
  HiKey as Key,
  HiShieldCheck as ShieldCheck
} from "react-icons/hi2";
import { RiUserFollowFill as UserCheck, RiFileCopyFill as Copy, RiEdit2Fill as Edit2, RiChat3Fill as MessageCircle } from "react-icons/ri";
import { Trainer } from "../types";
import { apiRequest } from "../../../utils/api";
import { TrainerModal } from "../modals/TrainerModal";

export function TrainersTab() {
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Active" | "Inactive">("All");

  // Password visibility state per trainer id
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [showAllPasswords, setShowAllPasswords] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchTrainers = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/trainers");
      const data = await res.json();
      if (res.ok && data.success) {
        setTrainers(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch trainers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainers();
  }, []);

  const toggleSinglePassword = (id: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [id]: !(prev[id] ?? showAllPasswords),
    }));
  };

  const toggleAllPasswords = () => {
    const next = !showAllPasswords;
    setShowAllPasswords(next);
    const updated: Record<string, boolean> = {};
    for (const t of trainers) {
      updated[t._id] = next;
    }
    setVisiblePasswords(updated);
  };

  const handleCopyPassword = async (id: string, pwd: string) => {
    if (!pwd) return;
    try {
      await navigator.clipboard.writeText(pwd);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const handleDeleteTrainer = async (trainer: Trainer) => {
    if (!window.confirm(`Delete trainer "${trainer.techer_name}" (${trainer.techer_ID})?`)) {
      return;
    }
    setDeletingId(trainer._id);
    try {
      const res = await apiRequest(`/admin/trainers/${trainer._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTrainers((prev) => prev.filter((t) => t._id !== trainer._id));
      } else {
        alert(data.message || "Failed to delete trainer.");
      }
    } catch (err) {
      console.error("Delete trainer failed:", err);
      alert("Error deleting trainer.");
    } finally {
      setDeletingId(null);
    }
  };

  const filteredTrainers = useMemo(() => {
    return trainers.filter((t) => {
      const active = t.is_active !== false;
      if (statusFilter === "Active" && !active) return false;
      if (statusFilter === "Inactive" && active) return false;

      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        t.techer_name?.toLowerCase().includes(q) ||
        t.techer_ID?.toLowerCase().includes(q) ||
        t.course_name?.toLowerCase().includes(q) ||
        t.phone?.toLowerCase().includes(q) ||
        t.email?.toLowerCase().includes(q)
      );
    });
  }, [trainers, search, statusFilter]);

  const stats = useMemo(() => {
    const total = trainers.length;
    const active = trainers.filter((t) => t.is_active !== false).length;
    const withPassword = trainers.filter((t) => Boolean(t.plain_password)).length;
    return { total, active, inactive: total - active, withPassword };
  }, [trainers]);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-amber-500 flex items-center justify-center text-white shadow-md shadow-[#FF6B00]/20">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Trainers & Password Vault
            </h1>
            <p className="text-xs text-gray-500">
              Add institute trainers, set passwords, and view or update credentials anytime
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleAllPasswords}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
              showAllPasswords
                ? "bg-amber-50 border-amber-300 text-amber-800"
                : "bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100"
            }`}
          >
            {showAllPasswords ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {showAllPasswords ? "Hide All Passwords" : "Show All Passwords"}
          </button>

          <button
            type="button"
            onClick={fetchTrainers}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors"
            title="Refresh trainers"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingTrainer(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-xs font-bold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Trainer
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Total Trainers
          </p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Active Faculty
          </p>
          <p className="text-2xl font-extrabold text-emerald-800 mt-1">{stats.active}</p>
        </div>
        <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Passwords Configured
          </p>
          <p className="text-2xl font-extrabold text-amber-800 mt-1">{stats.withPassword}</p>
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Inactive
          </p>
          <p className="text-2xl font-extrabold text-slate-700 mt-1">{stats.inactive}</p>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-white p-3.5 rounded-2xl border border-gray-200/80 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by trainer name, ID, course, phone or email..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00]"
          />
        </div>

        <div className="flex items-center gap-1.5 bg-gray-100 p-1 rounded-xl">
          {(["All", "Active", "Inactive"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === status
                  ? "bg-white text-gray-900 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Trainers Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-56 rounded-2xl bg-white border border-gray-200 animate-pulse p-5"
            />
          ))}
        </div>
      ) : filteredTrainers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-3">
            <UserCheck className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-gray-900">No trainers found</h3>
          <p className="text-xs text-gray-500 mt-1 mb-4">
            {search || statusFilter !== "All"
              ? "Try adjusting your search query or filter."
              : "Get started by adding your first trainer with login password."}
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingTrainer(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF6B00] text-white text-xs font-bold hover:bg-[#e56000]"
          >
            <Plus className="w-4 h-4" />
            Add First Trainer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTrainers.map((trainer) => {
            const active = trainer.is_active !== false;
            const isPwdVisible = visiblePasswords[trainer._id] ?? showAllPasswords;
            const pwd = trainer.plain_password || "";
            const initials = (trainer.techer_name || "TR")
              .split(" ")
              .map((s) => s[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <div
                key={trainer._id}
                className="bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between gap-4"
              >
                {/* Top Card Info */}
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      {trainer.profile_pic ? (
                        <img
                          src={trainer.profile_pic}
                          alt={trainer.techer_name}
                          className="w-12 h-12 rounded-full object-cover border-2 border-orange-200 shrink-0 shadow-2xs"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 border border-orange-200 text-[#FF6B00] font-extrabold text-sm flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 font-mono text-[11px] font-bold">
                            {trainer.techer_ID}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              active
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                                : "bg-gray-100 text-gray-600 border border-gray-200"
                            }`}
                          >
                            {active ? "Active" : "Inactive"}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-gray-900 truncate mt-1">
                          {trainer.techer_name}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTrainer(trainer);
                          setIsModalOpen(true);
                        }}
                        className="p-2 rounded-xl border border-gray-200 text-gray-600 hover:text-[#FF6B00] hover:border-[#FF6B00]/40 hover:bg-orange-50/50 transition-colors"
                        title="Edit Trainer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === trainer._id}
                        onClick={() => handleDeleteTrainer(trainer)}
                        className="p-2 rounded-xl border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors disabled:opacity-50"
                        title="Delete Trainer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Course / Specialization */}
                  {trainer.course_name && (
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-xs font-semibold">
                      <BookOpen className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{trainer.course_name}</span>
                    </div>
                  )}

                  {/* Contact Details */}
                  <div className="space-y-1.5 text-xs text-gray-600 pt-1">
                    {trainer.phone && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2 text-gray-700 font-medium">
                          <Phone className="w-3.5 h-3.5 text-gray-400" />
                          {trainer.phone}
                        </span>
                        <div className="flex items-center gap-1">
                          <a
                            href={`https://wa.me/${trainer.phone.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded-md bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            title="WhatsApp"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                          </a>
                          <a
                            href={`tel:${trainer.phone}`}
                            className="p-1 rounded-md bg-blue-50 text-blue-600 hover:bg-blue-100"
                            title="Call"
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    )}
                    {trainer.email && (
                      <div className="flex items-center gap-2 truncate">
                        <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">{trainer.email}</span>
                      </div>
                    )}
                    {trainer.address && (
                      <div className="flex items-center gap-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="truncate">{trainer.address}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin Password Viewer Box */}
                <div className="rounded-xl bg-amber-50/75 border border-amber-200/90 p-3 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                      Trainer Password
                    </span>
                    <div className="flex items-center gap-1">
                      {pwd && (
                        <button
                          type="button"
                          onClick={() => handleCopyPassword(trainer._id, pwd)}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 text-[10px] font-semibold transition-colors"
                          title="Copy password"
                        >
                          {copiedId === trainer._id ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-600" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              Copy
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleSinglePassword(trainer._id)}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white border border-amber-200 text-amber-800 hover:bg-amber-100 text-[10px] font-semibold transition-colors"
                        title={isPwdVisible ? "Hide password" : "View password"}
                      >
                        {isPwdVisible ? (
                          <>
                            <EyeOff className="w-3 h-3" />
                            Hide
                          </>
                        ) : (
                          <>
                            <Eye className="w-3 h-3" />
                            View
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-lg border border-amber-200/70">
                    <Key className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    {pwd ? (
                      <span className="font-mono text-xs font-semibold text-gray-900 tracking-wide select-all">
                        {isPwdVisible ? pwd : "••••••••••"}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTrainer(trainer);
                          setIsModalOpen(true);
                        }}
                        className="text-[11px] font-medium text-amber-700 hover:underline"
                      >
                        No password set — click to set one
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Trainer Modal */}
      <TrainerModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTrainer(null);
        }}
        onSuccess={fetchTrainers}
        editingTrainer={editingTrainer}
      />
    </div>
  );
}

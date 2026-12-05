import { useState, useEffect } from "react";
import {
  HiXMark as X,
  HiKey as Key,
  HiEye as Eye,
  HiEyeSlash as EyeOff,
  HiArrowPath as RefreshCw,
  HiBookOpen as BookOpen,
  HiPhone as Phone,
  HiEnvelope as Mail,
  HiMapPin as MapPin,
  HiHashtag as Hash,
  HiExclamationCircle as AlertCircle
} from "react-icons/hi2";
import { RiUserFollowFill as UserCheck } from "react-icons/ri";
import { Trainer } from "../types";
import { apiRequest } from "../../../utils/api";

interface TrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingTrainer?: Trainer | null;
}

const COURSE_SUGGESTIONS = [
  "Master in AI & Digital Marketing",
  "Web Development",
  "Graphic Design",
  "Video Editing",
  "SEO",
  "SMM",
  "Performance Marketing",
  "Portfolio & AI Tools",
];

function generateRandomPassword(length = 8): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789@#";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function TrainerModal({
  isOpen,
  onClose,
  onSuccess,
  editingTrainer,
}: TrainerModalProps) {
  const isEditing = Boolean(editingTrainer);

  const [techerName, setTecherName] = useState("");
  const [techerId, setTecherId] = useState("");
  const [courseName, setCourseName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(true);
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      if (editingTrainer) {
        setTecherName(editingTrainer.techer_name || "");
        setTecherId(editingTrainer.techer_ID || "");
        setCourseName(editingTrainer.course_name || "");
        setPhone(editingTrainer.phone || "");
        setEmail(editingTrainer.email || "");
        setAddress(editingTrainer.address || "");
        setPassword(editingTrainer.plain_password || "");
        setIsActive(editingTrainer.is_active !== false);
        setShowPassword(true);
      } else {
        setTecherName("");
        setTecherId("");
        setCourseName("");
        setPhone("");
        setEmail("");
        setAddress("");
        setPassword("");
        setIsActive(true);
        setShowPassword(true);
      }
      setError("");
    }
  }, [isOpen, editingTrainer]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!techerName.trim()) {
      setError("Trainer name is required.");
      return;
    }

    if (!isEditing && !password.trim()) {
      setError("Please enter a password or click Auto-Generate.");
      return;
    }

    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        techer_name: techerName.trim(),
        course_name: courseName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        is_active: isActive,
      };

      if (techerId.trim()) {
        payload.techer_ID = techerId.trim();
      }
      if (password.trim()) {
        payload.password = password.trim();
      }

      const endpoint = isEditing
        ? `/admin/trainers/${editingTrainer!._id}`
        : "/admin/trainers";
      const method = isEditing ? "PUT" : "POST";

      const res = await apiRequest(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Failed to save trainer.");
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Save trainer error:", err);
      setError("Network error while saving trainer.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-200">
        {/* Dark Header */}
        <div className="bg-[#141414] px-6 py-4 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/20 border border-[#FF6B00]/40 flex items-center justify-center text-[#FF6B00]">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {isEditing ? "Edit Trainer Details" : "Add New Trainer"}
              </h2>
              <p className="text-xs text-gray-400">
                {isEditing
                  ? "Update trainer profile, modules & login password"
                  : "Create trainer profile with password (visible to admin anytime)"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Trainer Name *
              </label>
              <input
                type="text"
                value={techerName}
                onChange={(e) => setTecherName(e.target.value)}
                placeholder="e.g. Devesh Choudhary"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Trainer ID
              </label>
              <div className="relative">
                <Hash className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={techerId}
                  onChange={(e) => setTecherId(e.target.value)}
                  placeholder="Auto (TR-101)"
                  className="w-full pl-8 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                />
              </div>
            </div>
          </div>

          {/* Course / Specialization */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Course / Specialization
              </label>
              <span className="text-[11px] text-gray-400">Type or pick quick tags</span>
            </div>
            <div className="relative mb-2">
              <BookOpen className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Performance Marketing & SEO"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {COURSE_SUGGESTIONS.map((item) => {
                const active = courseName.toLowerCase() === item.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setCourseName(item)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      active
                        ? "bg-[#FF6B00]/10 border-[#FF6B00] text-[#FF6B00]"
                        : "bg-gray-50 border-gray-200 text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9876543210"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="trainer@rizeworld.in"
                  className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Address
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="City / Center location"
                className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              />
            </div>
          </div>

          {/* Password Section */}
          <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <Key className="w-3.5 h-3.5 text-amber-600" />
                Trainer Password {isEditing ? "(Viewable & Editable)" : "*"}
              </label>
              <button
                type="button"
                onClick={() => {
                  setPassword(generateRandomPassword(8));
                  setShowPassword(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-800 hover:bg-amber-100 text-[11px] font-semibold transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
                Auto-Generate
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={
                  isEditing
                    ? "Enter new password or keep current"
                    : "Enter trainer password"
                }
                className="w-full pl-3.5 pr-10 py-2.5 text-sm font-mono bg-white rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800"
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="text-[11px] text-amber-800/80">
              Admin can view or copy this password anytime from the Trainers dashboard.
            </p>
          </div>

          {/* Active Status Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
            <div>
              <p className="text-xs font-bold text-gray-800">Trainer Status</p>
              <p className="text-[11px] text-gray-500">
                Mark whether this trainer is currently active
              </p>
            </div>
            <div className="flex items-center gap-1.5 bg-white p-1 rounded-lg border border-gray-200">
              <button
                type="button"
                onClick={() => setIsActive(true)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Active
              </button>
              <button
                type="button"
                onClick={() => setIsActive(false)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors ${
                  !isActive
                    ? "bg-gray-700 text-white"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Inactive
              </button>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-xs font-bold shadow-sm transition-colors disabled:opacity-60"
            >
              {submitting
                ? "Saving..."
                : isEditing
                ? "Save Changes"
                : "Add Trainer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

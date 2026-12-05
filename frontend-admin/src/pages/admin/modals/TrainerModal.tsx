import { useState, useEffect, useRef, useCallback } from "react";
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
  HiExclamationCircle as AlertCircle,
  HiCamera as Camera,
  HiTrash as Trash2,
  HiPlus as Plus,
  HiMinus as Minus,
  HiCheck as Check,
  HiAdjustmentsHorizontal as Adjust,
  HiArrowUturnLeft as ArrowUturnLeft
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

const CROP_STAGE_SIZE = 280;
const CROP_DIAMETER = 224;
const CROP_OUTPUT_SIZE = 360;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

function getClampedCropOffset(
  x: number,
  y: number,
  zoom: number,
  rotationDeg: number,
  img: HTMLImageElement | null,
  circleDiameter = CROP_DIAMETER
): { x: number; y: number } {
  if (!img || !img.naturalWidth || !img.naturalHeight) {
    return { x: 0, y: 0 };
  }
  const isSwapped = rotationDeg % 180 !== 0;
  const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
  const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
  const baseScale = Math.max(circleDiameter / effW, circleDiameter / effH);
  const drawnW = effW * baseScale * zoom;
  const drawnH = effH * baseScale * zoom;
  const maxX = Math.max(0, (drawnW - circleDiameter) / 2);
  const maxY = Math.max(0, (drawnH - circleDiameter) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, x)),
    y: Math.min(maxY, Math.max(-maxY, y)),
  };
}

function drawWhatsAppStage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  stageSize: number,
  circleDiameter: number,
  zoom: number,
  offsetX: number,
  offsetY: number,
  rotationDeg: number,
  showGrid: boolean
) {
  ctx.clearRect(0, 0, stageSize, stageSize);
  ctx.fillStyle = "#0b141a";
  ctx.fillRect(0, 0, stageSize, stageSize);

  const isSwapped = rotationDeg % 180 !== 0;
  const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
  const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
  const baseScale = Math.max(circleDiameter / effW, circleDiameter / effH);
  const scale = baseScale * zoom;

  // Draw full photo across the dark stage
  ctx.save();
  ctx.translate(stageSize / 2 + offsetX, stageSize / 2 + offsetY);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();

  // WhatsApp-style dimmed overlay outside the circular crop cutout
  const radius = circleDiameter / 2;
  const center = stageSize / 2;
  ctx.save();
  ctx.fillStyle = "rgba(11, 20, 26, 0.72)";
  ctx.beginPath();
  ctx.rect(0, 0, stageSize, stageSize);
  ctx.arc(center, center, radius, 0, Math.PI * 2, true);
  ctx.fill("evenodd");
  ctx.restore();

  // Optional 3x3 alignment grid inside the circle while dragging
  if (showGrid) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.clip();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
    ctx.lineWidth = 1;
    const left = center - radius;
    const top = center - radius;
    for (let i = 1; i <= 2; i++) {
      const pos = (circleDiameter / 3) * i;
      ctx.beginPath();
      ctx.moveTo(left + pos, top);
      ctx.lineTo(left + pos, top + circleDiameter);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(left, top + pos);
      ctx.lineTo(left + circleDiameter, top + pos);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Bright crisp white circle border
  ctx.save();
  ctx.strokeStyle = "rgba(255, 255, 255, 0.92)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawCroppedOutput(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  outputSize: number,
  circleDiameter: number,
  zoom: number,
  offsetX: number,
  offsetY: number,
  rotationDeg: number
) {
  ctx.clearRect(0, 0, outputSize, outputSize);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, outputSize, outputSize);

  const isSwapped = rotationDeg % 180 !== 0;
  const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
  const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
  const baseScale = Math.max(circleDiameter / effW, circleDiameter / effH);
  const ratio = outputSize / circleDiameter;
  const scale = baseScale * zoom * ratio;

  ctx.save();
  ctx.translate(outputSize / 2 + offsetX * ratio, outputSize / 2 + offsetY * ratio);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();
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
  const [profilePic, setProfilePic] = useState("");
  const [rawPhotoSource, setRawPhotoSource] = useState("");
  const [photoProcessing, setPhotoProcessing] = useState(false);

  // Interactive Photo Adjuster state
  const [isAdjustingPhoto, setIsAdjustingPhoto] = useState(false);
  const [adjustSourceUrl, setAdjustSourceUrl] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [cropRotation, setCropRotation] = useState(0);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const adjustImgRef = useRef<HTMLImageElement | null>(null);
  const dragStateRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });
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
        setProfilePic(editingTrainer.profile_pic || "");
        setRawPhotoSource(editingTrainer.profile_pic || "");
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
        setProfilePic("");
        setRawPhotoSource("");
        setPassword("");
        setIsActive(true);
        setShowPassword(true);
      }
      setIsAdjustingPhoto(false);
      setAdjustSourceUrl("");
      setError("");
    }
  }, [isOpen, editingTrainer]);

  const redrawCropPreview = useCallback(() => {
    const canvas = previewCanvasRef.current;
    const img = adjustImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawWhatsAppStage(
      ctx,
      img,
      CROP_STAGE_SIZE,
      CROP_DIAMETER,
      cropZoom,
      cropOffset.x,
      cropOffset.y,
      cropRotation,
      isDraggingPhoto
    );
  }, [cropZoom, cropOffset, cropRotation, isDraggingPhoto]);

  useEffect(() => {
    if (!isAdjustingPhoto || !adjustSourceUrl) {
      adjustImgRef.current = null;
      return;
    }

    let cancelled = false;
    const img = new Image();
    if (!adjustSourceUrl.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (cancelled) return;
      adjustImgRef.current = img;
      redrawCropPreview();
    };
    img.onerror = () => {
      if (cancelled) return;
      setError("Could not load selected image for adjustment.");
      setIsAdjustingPhoto(false);
    };
    img.src = adjustSourceUrl;

    return () => {
      cancelled = true;
    };
  }, [isAdjustingPhoto, adjustSourceUrl, redrawCropPreview]);

  useEffect(() => {
    if (isAdjustingPhoto) {
      redrawCropPreview();
    }
  }, [isAdjustingPhoto, redrawCropPreview]);

  // Allow mouse wheel zooming inside the photo adjust viewport without scrolling the page
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!isAdjustingPhoto || !canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.14 : -0.14;
      setCropZoom((prevZoom) => {
        const nextZoom = Math.min(3.5, Math.max(1, Number((prevZoom + step).toFixed(2))));
        setCropOffset((prevOffset) =>
          getClampedCropOffset(prevOffset.x, prevOffset.y, nextZoom, cropRotation, adjustImgRef.current)
        );
        return nextZoom;
      });
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, [isAdjustingPhoto, cropRotation]);

  if (!isOpen) return null;

  const openPhotoAdjuster = (src: string) => {
    setAdjustSourceUrl(src);
    setCropZoom(1);
    setCropOffset({ x: 0, y: 0 });
    setCropRotation(0);
    setIsAdjustingPhoto(true);
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Profile photo must be smaller than 10 MB.");
      return;
    }

    setError("");
    setPhotoProcessing(true);
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setRawPhotoSource(rawDataUrl);
      openPhotoAdjuster(rawDataUrl);
    } catch {
      setError("Could not read the selected image. Please try another photo.");
    } finally {
      setPhotoProcessing(false);
    }
  };

  const handleApplyAdjustedPhoto = async () => {
    const img = adjustImgRef.current;
    if (!img) return;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = CROP_OUTPUT_SIZE;
    outCanvas.height = CROP_OUTPUT_SIZE;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) {
      setError("Canvas is not supported in this browser.");
      return;
    }

    drawCroppedOutput(
      ctx,
      img,
      CROP_OUTPUT_SIZE,
      CROP_DIAMETER,
      cropZoom,
      cropOffset.x,
      cropOffset.y,
      cropRotation
    );

    const finalDataUrl = outCanvas.toDataURL("image/jpeg", 0.88);
    setPhotoProcessing(true);
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        outCanvas.toBlob((b) => resolve(b), "image/jpeg", 0.88)
      );
      if (blob) {
        const formData = new FormData();
        formData.append("photo", blob, "trainer-profile.jpg");
        const uploadRes = await apiRequest("/admin/trainers/upload-photo", {
          method: "POST",
          body: formData,
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          if (uploadData.success && uploadData.url) {
            setProfilePic(uploadData.url);
            setIsAdjustingPhoto(false);
            return;
          }
        }
      }
      setProfilePic(finalDataUrl);
      setIsAdjustingPhoto(false);
    } catch {
      setProfilePic(finalDataUrl);
      setIsAdjustingPhoto(false);
    } finally {
      setPhotoProcessing(false);
    }
  };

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
        profile_pic: profilePic,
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

          {/* Profile Picture Upload Card */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-gray-50/90 border border-gray-200/90">
            <label
              className="relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100 border-2 border-dashed border-orange-300 hover:border-[#FF6B00] flex items-center justify-center shrink-0 cursor-pointer group transition-colors shadow-xs"
              title="Click to upload trainer profile photo"
            >
              {profilePic ? (
                <img
                  src={profilePic}
                  alt={techerName || "Trainer"}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Camera className="w-6 h-6 text-[#FF6B00] group-hover:scale-110 transition-transform" />
              )}
              <input
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
                disabled={photoProcessing}
              />
            </label>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                Trainer Profile Photo
              </p>
              <p className="text-[11px] text-gray-500 mt-0.5">
                Upload JPG, PNG or WebP photo for trainer profile
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#e56000] text-white text-[11px] font-semibold cursor-pointer transition-colors shadow-2xs">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{photoProcessing ? "Processing..." : profilePic ? "Change Photo" : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoSelect}
                    className="hidden"
                    disabled={photoProcessing}
                  />
                </label>
                {profilePic && (
                  <>
                    <button
                      type="button"
                      onClick={() => openPhotoAdjuster(rawPhotoSource || profilePic)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-orange-200 text-[#FF6B00] hover:bg-orange-50 text-[11px] font-semibold cursor-pointer transition-colors"
                      title="Zoom, rotate & adjust photo position"
                    >
                      <Adjust className="w-3.5 h-3.5" />
                      <span>Adjust</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfilePic("");
                        setRawPhotoSource("");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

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

      {/* WhatsApp-Style Circular Photo Adjust & Crop Studio */}
      {isAdjustingPhoto && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-[#111b21] text-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden border border-white/10">
            {/* WhatsApp Studio Top Bar */}
            <div className="px-5 py-3.5 flex items-center justify-between border-b border-white/10 bg-[#202c33]">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAdjustingPhoto(false)}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-300 transition-colors cursor-pointer"
                  title="Close"
                >
                  <X className="w-4 h-4" />
                </button>
                <div>
                  <h3 className="text-sm font-bold tracking-tight">Drag &amp; adjust photo</h3>
                  <p className="text-[11px] text-[#8696a0]">Pinch, scroll or slide to zoom</p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    const nextRot = (cropRotation + 90) % 360;
                    setCropRotation(nextRot);
                    setCropOffset((prev) =>
                      getClampedCropOffset(prev.x, prev.y, cropZoom, nextRot, adjustImgRef.current)
                    );
                  }}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-200 transition-colors cursor-pointer"
                  title="Rotate 90°"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCropZoom(1);
                    setCropRotation(0);
                    setCropOffset({ x: 0, y: 0 });
                  }}
                  className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-gray-200 transition-colors cursor-pointer"
                  title="Reset position"
                >
                  <ArrowUturnLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Dark Stage with Bright Circular Cutout */}
            <div className="p-5 flex flex-col items-center bg-[#0b141a]">
              <div className="relative w-[280px] h-[280px] rounded-2xl overflow-hidden shadow-inner select-none border border-white/10">
                <canvas
                  ref={previewCanvasRef}
                  width={CROP_STAGE_SIZE}
                  height={CROP_STAGE_SIZE}
                  onPointerDown={(e) => {
                    e.currentTarget.setPointerCapture(e.pointerId);
                    dragStateRef.current = {
                      active: true,
                      startX: e.clientX,
                      startY: e.clientY,
                      originX: cropOffset.x,
                      originY: cropOffset.y,
                    };
                    setIsDraggingPhoto(true);
                  }}
                  onPointerMove={(e) => {
                    if (!dragStateRef.current.active) return;
                    const dx = e.clientX - dragStateRef.current.startX;
                    const dy = e.clientY - dragStateRef.current.startY;
                    const clamped = getClampedCropOffset(
                      dragStateRef.current.originX + dx,
                      dragStateRef.current.originY + dy,
                      cropZoom,
                      cropRotation,
                      adjustImgRef.current
                    );
                    setCropOffset(clamped);
                  }}
                  onPointerUp={(e) => {
                    if (dragStateRef.current.active) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                      dragStateRef.current.active = false;
                      setIsDraggingPhoto(false);
                    }
                  }}
                  onPointerCancel={() => {
                    dragStateRef.current.active = false;
                    setIsDraggingPhoto(false);
                  }}
                  className={`w-full h-full block touch-none ${
                    isDraggingPhoto ? "cursor-grabbing" : "cursor-grab"
                  }`}
                />
              </div>

              {/* Zoom Slider */}
              <div className="w-full mt-4 flex items-center gap-2.5 bg-[#202c33] px-3.5 py-2.5 rounded-2xl border border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const nextZoom = Math.max(1, Number((cropZoom - 0.15).toFixed(2)));
                    setCropZoom(nextZoom);
                    setCropOffset((prev) =>
                      getClampedCropOffset(prev.x, prev.y, nextZoom, cropRotation, adjustImgRef.current)
                    );
                  }}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-200 cursor-pointer shrink-0 transition-colors"
                  title="Zoom Out"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <input
                  type="range"
                  min={1}
                  max={3.5}
                  step={0.05}
                  value={cropZoom}
                  onChange={(e) => {
                    const nextZoom = parseFloat(e.target.value);
                    setCropZoom(nextZoom);
                    setCropOffset((prev) =>
                      getClampedCropOffset(prev.x, prev.y, nextZoom, cropRotation, adjustImgRef.current)
                    );
                  }}
                  className="flex-1 accent-[#00a884] cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => {
                    const nextZoom = Math.min(3.5, Number((cropZoom + 0.15).toFixed(2)));
                    setCropZoom(nextZoom);
                    setCropOffset((prev) =>
                      getClampedCropOffset(prev.x, prev.y, nextZoom, cropRotation, adjustImgRef.current)
                    );
                  }}
                  className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-200 cursor-pointer shrink-0 transition-colors"
                  title="Zoom In"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono text-[#00a884] font-bold w-10 text-right shrink-0">
                  {cropZoom.toFixed(1)}x
                </span>
              </div>
            </div>

            {/* WhatsApp-Style Footer */}
            <div className="px-5 py-3.5 bg-[#202c33] border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setIsAdjustingPhoto(false)}
                className="px-4 py-2 rounded-full border border-white/15 text-gray-300 hover:bg-white/10 text-xs font-semibold cursor-pointer transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={photoProcessing}
                onClick={handleApplyAdjustedPhoto}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#00a884] hover:bg-[#029474] text-white text-xs font-bold shadow-lg cursor-pointer transition-colors disabled:opacity-60"
              >
                <Check className="w-4 h-4" />
                <span>{photoProcessing ? "Saving..." : "Done"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

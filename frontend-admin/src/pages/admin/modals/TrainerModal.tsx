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
  HiCheck as Check,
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

const INLINE_AVATAR_SIZE = 112;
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
  circleDiameter = INLINE_AVATAR_SIZE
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

function drawInlineCircularPhoto(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasSize: number,
  viewDiameter: number,
  zoom: number,
  offsetX: number,
  offsetY: number,
  rotationDeg: number,
  showGrid: boolean
) {
  ctx.clearRect(0, 0, canvasSize, canvasSize);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvasSize, canvasSize);

  const isSwapped = rotationDeg % 180 !== 0;
  const effW = isSwapped ? img.naturalHeight : img.naturalWidth;
  const effH = isSwapped ? img.naturalWidth : img.naturalHeight;
  const baseScale = Math.max(viewDiameter / effW, viewDiameter / effH);
  const ratio = canvasSize / viewDiameter;
  const scale = baseScale * zoom * ratio;

  ctx.save();
  ctx.translate(canvasSize / 2 + offsetX * ratio, canvasSize / 2 + offsetY * ratio);
  ctx.rotate((rotationDeg * Math.PI) / 180);
  ctx.scale(scale, scale);
  ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);
  ctx.restore();

  if (showGrid) {
    ctx.save();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
    ctx.lineWidth = 1;
    for (let i = 1; i <= 2; i++) {
      const pos = (canvasSize / 3) * i;
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos, canvasSize);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, pos);
      ctx.lineTo(canvasSize, pos);
      ctx.stroke();
    }
    ctx.restore();
  }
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
  const [isCanvasReady, setIsCanvasReady] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);
  const [photoStatusMsg, setPhotoStatusMsg] = useState("");
  const [photoDirty, setPhotoDirty] = useState(false);

  // Direct inline profile adjust state (drag, zoom, rotate directly on the avatar circle)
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
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setCropRotation(0);
      setIsCanvasReady(false);
      setSavingPhoto(false);
      setPhotoStatusMsg("");
      setPhotoDirty(false);
      setError("");
    }
  }, [isOpen, editingTrainer]);

  const redrawInlinePreview = useCallback(() => {
    const canvas = previewCanvasRef.current;
    const img = adjustImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawInlineCircularPhoto(
      ctx,
      img,
      INLINE_AVATAR_SIZE,
      INLINE_AVATAR_SIZE,
      cropZoom,
      cropOffset.x,
      cropOffset.y,
      cropRotation,
      isDraggingPhoto
    );
  }, [cropZoom, cropOffset, cropRotation, isDraggingPhoto]);

  useEffect(() => {
    const sourceUrl = rawPhotoSource || profilePic;
    if (!isOpen || !sourceUrl) {
      adjustImgRef.current = null;
      setIsCanvasReady(false);
      return;
    }

    let cancelled = false;
    const img = new Image();
    if (!sourceUrl.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (cancelled) return;
      adjustImgRef.current = img;
      setIsCanvasReady(true);
    };
    img.onerror = () => {
      if (cancelled) return;
      adjustImgRef.current = null;
      setIsCanvasReady(false);
    };
    img.src = sourceUrl;

    return () => {
      cancelled = true;
    };
  }, [isOpen, rawPhotoSource, profilePic]);

  useEffect(() => {
    if (isCanvasReady) {
      redrawInlinePreview();
    }
  }, [isCanvasReady, redrawInlinePreview]);

  // Allow mouse wheel zooming directly over the inline circular profile avatar
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!isCanvasReady || !canvas) return;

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
  }, [isCanvasReady, cropRotation]);

  if (!isOpen) return null;

  const exportAdjustedDataUrl = (): string => {
    const img = adjustImgRef.current;
    if (!img || !isCanvasReady) return profilePic;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = CROP_OUTPUT_SIZE;
    outCanvas.height = CROP_OUTPUT_SIZE;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return profilePic;
    drawInlineCircularPhoto(
      ctx,
      img,
      CROP_OUTPUT_SIZE,
      INLINE_AVATAR_SIZE,
      cropZoom,
      cropOffset.x,
      cropOffset.y,
      cropRotation,
      false
    );
    return outCanvas.toDataURL("image/jpeg", 0.88);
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
    setPhotoStatusMsg("");
    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setCropRotation(0);
      setRawPhotoSource(rawDataUrl);
      setProfilePic(rawDataUrl);
      setPhotoDirty(true);
    } catch {
      setError("Could not read the selected image. Please try another photo.");
    }
  };

  const handleSavePhoto = async () => {
    setError("");
    setPhotoStatusMsg("");
    const finalProfilePic =
      rawPhotoSource || profilePic ? exportAdjustedDataUrl() : "";

    setProfilePic(finalProfilePic);
    setRawPhotoSource(finalProfilePic);
    setCropZoom(1);
    setCropOffset({ x: 0, y: 0 });
    setCropRotation(0);

    if (isEditing && editingTrainer?._id) {
      setSavingPhoto(true);
      try {
        const res = await apiRequest(`/admin/trainers/${editingTrainer._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ profile_pic: finalProfilePic }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          setError(data.message || "Failed to save profile photo to database.");
          return;
        }
        if (finalProfilePic && !data.teacher_Data?.profile_pic) {
          setError(
            "Backend did not save profile_pic. Please restart your backend server so the updated schema takes effect."
          );
          return;
        }
        setPhotoDirty(false);
        setPhotoStatusMsg(
          finalProfilePic ? "Saved to Database" : "Removed from Database"
        );
        onSuccess();
      } catch (err) {
        console.error("Save profile photo error:", err);
        setError("Network error while saving profile photo.");
      } finally {
        setSavingPhoto(false);
      }
    } else {
      setPhotoDirty(false);
      setPhotoStatusMsg(
        finalProfilePic
          ? "Photo set! Click 'Add Trainer' below to save in Database."
          : ""
      );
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
      const finalProfilePic =
        rawPhotoSource || profilePic ? exportAdjustedDataUrl() : "";

      const payload: Record<string, unknown> = {
        techer_name: techerName.trim(),
        course_name: courseName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        profile_pic: finalProfilePic,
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

      if (finalProfilePic && !data.teacher_Data?.profile_pic) {
        setError(
          "Trainer saved, but backend did not store profile_pic. Please restart your backend server."
        );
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

          {/* Direct On-Profile Circular Photo Upload & Live Adjuster */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 rounded-2xl bg-gray-50/90 border border-gray-200/90">
            {rawPhotoSource || profilePic ? (
              <div className="relative w-[112px] h-[112px] rounded-full overflow-hidden border-[3px] border-[#FF6B00] shadow-md bg-gray-900 shrink-0 mx-auto sm:mx-0 select-none">
                {isCanvasReady ? (
                  <canvas
                    ref={previewCanvasRef}
                    width={INLINE_AVATAR_SIZE}
                    height={INLINE_AVATAR_SIZE}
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
                      setPhotoDirty(true);
                      setPhotoStatusMsg("");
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
                    title="Drag photo inside circle to adjust position"
                  />
                ) : (
                  <img
                    src={profilePic}
                    alt={techerName || "Trainer"}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            ) : (
              <label
                className="relative w-20 h-20 rounded-full overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100 border-2 border-dashed border-orange-300 hover:border-[#FF6B00] flex items-center justify-center shrink-0 cursor-pointer group transition-colors shadow-xs mx-auto sm:mx-0"
                title="Click to upload trainer profile photo"
              >
                <Camera className="w-7 h-7 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </label>
            )}

            <div className="flex-1 min-w-0 space-y-2">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                  Trainer Profile Photo
                </p>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  {rawPhotoSource || profilePic
                    ? "Drag inside circle to move · Mouse wheel to zoom"
                    : "Upload JPG, PNG or WebP photo and adjust directly on profile"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#e56000] text-white text-[11px] font-semibold cursor-pointer transition-colors shadow-2xs">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{rawPhotoSource || profilePic ? "Change Photo" : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handlePhotoSelect}
                    className="hidden"
                  />
                </label>

                {(rawPhotoSource || profilePic) && isCanvasReady && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const nextRot = (cropRotation + 90) % 360;
                        setCropRotation(nextRot);
                        setCropOffset((prev) =>
                          getClampedCropOffset(prev.x, prev.y, cropZoom, nextRot, adjustImgRef.current)
                        );
                        setPhotoDirty(true);
                        setPhotoStatusMsg("");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 text-[11px] font-semibold cursor-pointer transition-colors"
                      title="Rotate 90°"
                    >
                      <RefreshCw className="w-3 h-3" />
                      <span>Rotate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setCropZoom(1);
                        setCropRotation(0);
                        setCropOffset({ x: 0, y: 0 });
                        setPhotoStatusMsg("");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 text-[11px] font-semibold cursor-pointer transition-colors"
                      title="Reset photo position"
                    >
                      <ArrowUturnLeft className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  </>
                )}

                {(rawPhotoSource || profilePic || (isEditing && photoDirty)) && (
                  <button
                    type="button"
                    disabled={savingPhoto}
                    onClick={handleSavePhoto}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer transition-colors shadow-2xs disabled:opacity-60"
                    title={isEditing ? "Save profile photo directly to database" : "Apply adjusted photo"}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{savingPhoto ? "Saving..." : "Save Photo"}</span>
                  </button>
                )}

                {(rawPhotoSource || profilePic) && (
                  <button
                    type="button"
                    onClick={() => {
                      setProfilePic("");
                      setRawPhotoSource("");
                      setCropZoom(1);
                      setCropRotation(0);
                      setCropOffset({ x: 0, y: 0 });
                      setIsCanvasReady(false);
                      setPhotoDirty(Boolean(isEditing && editingTrainer?.profile_pic));
                      setPhotoStatusMsg("");
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Remove</span>
                  </button>
                )}
              </div>

              {photoStatusMsg && (
                <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{photoStatusMsg}</span>
                </p>
              )}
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
    </div>
  );
}

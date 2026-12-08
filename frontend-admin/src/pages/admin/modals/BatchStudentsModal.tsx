import { useState, useMemo, useEffect, useRef, useCallback } from "react";
import {
  HiXMark as X,
  HiMagnifyingGlass as Search,
  HiUserPlus as UserPlus,
  HiTrash as Trash2,
  HiPhone as Phone,
  HiChatBubbleLeftRight as MessageSquare,
  HiCheckCircle as CheckCircle2,
  HiExclamationCircle as AlertCircle,
  HiUsers as Users,
  HiBookOpen as BookOpen,
  HiArrowsRightLeft as ArrowRightLeft,
  HiSquare3Stack3D as Layers,
  HiClock as Clock,
  HiCalendarDays as Calendar,
  HiPlus as Plus,
  HiMinus as Minus,
  HiArrowPath as RefreshCw,
  HiCheck as Check,
  HiArrowUturnLeft as ArrowUturnLeft
} from "react-icons/hi2";
import { FaCamera as CameraIcon } from "react-icons/fa6";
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

const INLINE_AVATAR_SIZE = 104;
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
  // Allow generous horizontal & vertical panning at any aspect ratio/zoom (including landscape 1x)
  const minSlack = Math.round(circleDiameter * 0.45);
  const maxX = Math.max(minSlack, Math.abs(drawnW - circleDiameter) / 2 + 24);
  const maxY = Math.max(minSlack, Math.abs(drawnH - circleDiameter) / 2 + 24);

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

interface InlineStudentPhotoCanvasProps {
  imageSrc: string;
  studentName: string;
  zoom: number;
  offset: { x: number; y: number };
  rotation: number;
  onOffsetChange: (next: { x: number; y: number }) => void;
  onZoomChange: (nextZoom: number, clampedOffset: { x: number; y: number }) => void;
  onImageLoaded: (img: HTMLImageElement | null) => void;
}

function InlineStudentPhotoCanvas({
  imageSrc,
  studentName,
  zoom,
  offset,
  rotation,
  onOffsetChange,
  onZoomChange,
  onImageLoaded,
}: InlineStudentPhotoCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
  });

  useEffect(() => {
    if (!imageSrc) {
      imgRef.current = null;
      setIsReady(false);
      onImageLoaded(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    if (!imageSrc.startsWith("data:")) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => {
      if (cancelled) return;
      imgRef.current = img;
      setIsReady(true);
      onImageLoaded(img);
    };
    img.onerror = () => {
      if (cancelled) return;
      imgRef.current = null;
      setIsReady(false);
      onImageLoaded(null);
    };
    img.src = imageSrc;

    return () => {
      cancelled = true;
    };
  }, [imageSrc, onImageLoaded]);

  const redraw = useCallback(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    drawInlineCircularPhoto(
      ctx,
      img,
      INLINE_AVATAR_SIZE,
      INLINE_AVATAR_SIZE,
      zoom,
      offset.x,
      offset.y,
      rotation,
      isDragging
    );
  }, [zoom, offset, rotation, isDragging]);

  useEffect(() => {
    if (isReady) {
      redraw();
    }
  }, [isReady, redraw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!isReady || !canvas) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const step = e.deltaY < 0 ? 0.14 : -0.14;
      const nextZoom = Math.min(3.5, Math.max(0.7, Number((zoom + step).toFixed(2))));
      const clamped = getClampedCropOffset(offset.x, offset.y, nextZoom, rotation, imgRef.current);
      onZoomChange(nextZoom, clamped);
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => canvas.removeEventListener("wheel", handleWheel);
  }, [isReady, zoom, offset, rotation, onZoomChange]);

  return (
    <div className="relative w-[104px] h-[104px] rounded-full overflow-hidden border-[3px] border-[#FF6B00] shadow-md bg-neutral-900 shrink-0 select-none">
      {isReady ? (
        <canvas
          ref={canvasRef}
          width={INLINE_AVATAR_SIZE}
          height={INLINE_AVATAR_SIZE}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            dragRef.current = {
              active: true,
              startX: e.clientX,
              startY: e.clientY,
              originX: offset.x,
              originY: offset.y,
            };
            setIsDragging(true);
          }}
          onPointerMove={(e) => {
            if (!dragRef.current.active) return;
            const dx = e.clientX - dragRef.current.startX;
            const dy = e.clientY - dragRef.current.startY;
            const clamped = getClampedCropOffset(
              dragRef.current.originX + dx,
              dragRef.current.originY + dy,
              zoom,
              rotation,
              imgRef.current
            );
            onOffsetChange(clamped);
          }}
          onPointerUp={(e) => {
            if (dragRef.current.active) {
              e.currentTarget.releasePointerCapture(e.pointerId);
              dragRef.current.active = false;
              setIsDragging(false);
            }
          }}
          onPointerCancel={() => {
            dragRef.current.active = false;
            setIsDragging(false);
          }}
          className={`w-full h-full block touch-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          title="Drag photo inside circle to adjust position · Scroll to zoom"
        />
      ) : (
        <img src={imageSrc} alt={studentName} className="w-full h-full object-cover" />
      )}
    </div>
  );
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
  const [savingPhotoStudentId, setSavingPhotoStudentId] = useState<string | null>(null);
  // Inline Trainer-style profile adjuster state for active student row
  const [editingPhotoStudentId, setEditingPhotoStudentId] = useState<string | null>(null);
  const [editingPhotoSrc, setEditingPhotoSrc] = useState("");
  const [cropZoom, setCropZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const [cropRotation, setCropRotation] = useState(0);
  const [photoDirty, setPhotoDirty] = useState(false);
  const [photoStatusByStudent, setPhotoStatusByStudent] = useState<Record<string, string>>({});
  const activeAdjustImgRef = useRef<HTMLImageElement | null>(null);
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

  useEffect(() => {
    if (!isOpen) {
      setEditingPhotoStudentId(null);
      setEditingPhotoSrc("");
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setCropRotation(0);
      setPhotoDirty(false);
      setPhotoStatusByStudent({});
      activeAdjustImgRef.current = null;
    }
  }, [isOpen, batch._id, batch.batch_id]);

  const handleLoadedAdjustImg = useCallback((img: HTMLImageElement | null) => {
    activeAdjustImgRef.current = img;
  }, []);

  const startInlineAdjustFromSrc = (studentId: string, src: string, markDirty: boolean) => {
    setError("");
    setEditingPhotoStudentId(studentId);
    setEditingPhotoSrc(src);
    setCropZoom(1);
    setCropOffset({ x: 0, y: 0 });
    setCropRotation(0);
    setPhotoDirty(markDirty);
    setPhotoStatusByStudent((prev) => {
      const next = { ...prev };
      delete next[studentId];
      return next;
    });
  };

  const handleSelectStudentPhotoFile = async (studentId: string, file: File) => {
    if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please select a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Profile photo must be smaller than 10 MB.");
      return;
    }

    try {
      const rawDataUrl = await readFileAsDataUrl(file);
      startInlineAdjustFromSrc(studentId, rawDataUrl, true);
    } catch {
      setError("Could not read the selected image. Please try another photo.");
    }
  };

  const exportAdjustedStudentPhoto = (): string => {
    const img = activeAdjustImgRef.current;
    if (!img || !editingPhotoSrc) return editingPhotoSrc;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = CROP_OUTPUT_SIZE;
    outCanvas.height = CROP_OUTPUT_SIZE;
    const ctx = outCanvas.getContext("2d");
    if (!ctx) return editingPhotoSrc;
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

  const handleSaveStudentProfilePhoto = async (
    studentId: string,
    photoDataUrl: string
  ): Promise<boolean> => {
    setSavingPhotoStudentId(studentId);
    setError("");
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
      if (!res.ok || !data?.success) {
        setError(data?.message || "Failed to save student profile photo to database.");
        return false;
      }

      if (photoDataUrl && !data.data?.profile_photo) {
        setError(
          "Backend did not save profile_photo. Please restart your backend server so the updated schema takes effect."
        );
        return false;
      }

      const savedUrl = data.data?.profile_photo ?? photoDataUrl;
      const updatedBatch: Batch = {
        ...batch,
        students: (batch.students || []).map((bs) =>
          bs.student_id === studentId ? { ...bs, profile_photo: savedUrl } : bs
        ),
      };
      onBatchUpdated(updatedBatch, true);
      onStudentModulesChanged?.(studentId, localModulesMap[studentId] || []);
      setPhotoStatusByStudent((prev) => ({
        ...prev,
        [studentId]: savedUrl ? "Saved to Database" : "Removed from Database",
      }));
      setSuccessMsg(
        savedUrl
          ? "Student profile photo saved to database"
          : "Student profile photo removed from database"
      );
      setTimeout(() => setSuccessMsg(""), 2500);
      return true;
    } catch (err) {
      console.error("Save student photo error:", err);
      setError("Network error saving student profile photo.");
      return false;
    } finally {
      setSavingPhotoStudentId(null);
    }
  };

  const handleSaveInlinePhoto = async (studentId: string) => {
    const finalPhoto = editingPhotoSrc ? exportAdjustedStudentPhoto() : "";
    const ok = await handleSaveStudentProfilePhoto(studentId, finalPhoto);
    if (ok) {
      setEditingPhotoStudentId(null);
      setEditingPhotoSrc("");
      setPhotoDirty(false);
      setCropZoom(1);
      setCropOffset({ x: 0, y: 0 });
      setCropRotation(0);
    }
  };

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-neutral-950/55 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-white rounded-3xl w-full max-w-5xl border border-neutral-200/80 shadow-2xl overflow-hidden my-6 flex flex-col max-h-[88vh]">
        {/* Clean Modern Header */}
        <div className="px-6 py-5 bg-[#141417] text-white flex items-start justify-between gap-4 shrink-0 border-b border-neutral-800">
          <div className="space-y-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-md bg-white/10 text-neutral-200 border border-white/10">
                {batch.batch_id}
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                  batch.mode === "Online"
                    ? "bg-blue-500/15 text-blue-300 border-blue-500/25"
                    : "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                }`}
              >
                {batch.mode}
              </span>
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-md border ${
                  batch.status === "Running"
                    ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/25"
                    : batch.status === "Upcoming"
                    ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/25"
                    : "bg-neutral-500/15 text-neutral-300 border-neutral-500/25"
                }`}
              >
                {batch.status}
              </span>
              {batch.current_module && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#ee591e]/20 text-orange-300 border border-[#ee591e]/30">
                  Module: {batch.current_module}
                </span>
              )}
            </div>

            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate">
              {batch.batch_name}
            </h2>

            <div className="flex items-center gap-x-4 gap-y-1 text-xs text-neutral-400 flex-wrap">
              <span className="font-medium text-neutral-200 flex items-center gap-1.5">
                <BookOpen size={13} className="text-[#ee591e]" /> {batch.course_name}
              </span>
              {batch.timing && (
                <span className="flex items-center gap-1">
                  <Clock size={12} className="text-neutral-500" /> {batch.timing}
                </span>
              )}
              {(batch.start_date || batch.end_date) && (
                <span className="flex items-center gap-1">
                  <Calendar size={12} className="text-neutral-500" />
                  {batch.start_date
                    ? new Date(batch.start_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "TBA"}{" "}
                  –{" "}
                  {batch.end_date
                    ? new Date(batch.end_date).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "TBA"}
                </span>
              )}
              {batch.trainer_name && <span>Faculty: <strong className="text-neutral-200 font-semibold">{batch.trainer_name}</strong></span>}
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-neutral-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X size={17} />
          </button>
        </div>

        {/* Clean Toolbar: Capacity & Segmented Switch */}
        <div className="bg-neutral-50/80 px-6 py-3 border-b border-neutral-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <span className="text-xs font-medium text-neutral-600 flex items-center gap-1.5">
              <Users size={14} className="text-neutral-400" />
              Seats Filled:{" "}
              <strong className="text-neutral-900 font-bold">
                {currentEnrolled.length} / {batch.max_students || 20}
              </strong>
            </span>
            <div className="w-28 bg-neutral-200/80 h-1.5 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  capacityPercent >= 100
                    ? "bg-rose-500"
                    : capacityPercent >= 75
                    ? "bg-amber-500"
                    : "bg-emerald-600"
                }`}
                style={{ width: `${capacityPercent}%` }}
              />
            </div>
          </div>

          <div className="inline-flex items-center p-1 bg-neutral-200/60 rounded-xl">
            <button
              onClick={() => setActiveSubTab("roster")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === "roster"
                  ? "bg-white text-neutral-900 shadow-2xs"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <span>Enrolled Students</span>
              <span
                className={`px-1.5 py-0.2 rounded-md text-[10px] font-bold ${
                  activeSubTab === "roster"
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-300/70 text-neutral-700"
                }`}
              >
                {currentEnrolled.length}
              </span>
            </button>
            <button
              onClick={() => setActiveSubTab("assign")}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeSubTab === "assign"
                  ? "bg-white text-[#ee591e] shadow-2xs"
                  : "text-neutral-600 hover:text-neutral-900"
              }`}
            >
              <UserPlus size={13} />
              <span>Assign Students</span>
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-5 sm:p-6 overflow-y-auto grow space-y-4 bg-white">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-xl flex items-center gap-2">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold rounded-xl flex items-center gap-2">
              <CheckCircle2 size={15} />
              {successMsg}
            </div>
          )}

          {/* TRANSFER STUDENT INLINE PANEL */}
          {transferTargetStudent && (
            <div className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200 shadow-2xs space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h4 className="text-sm font-bold text-neutral-900 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                      <ArrowRightLeft size={13} />
                    </span>
                    Transfer {transferTargetStudent.student_name} ({transferTargetStudent.student_id})
                  </h4>
                  <p className="text-xs text-neutral-500 mt-0.5 pl-8">
                    Select destination batch and joining date to move this student.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTransferTargetStudent(null);
                    setSelectedTargetBatchId("");
                  }}
                  className="p-1.5 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-lg cursor-pointer transition-colors"
                >
                  <X size={15} />
                </button>
              </div>

              {transferableBatches.length === 0 ? (
                <div className="text-xs text-amber-700 font-medium bg-amber-50 border border-amber-200 rounded-xl p-3">
                  No other Running or Upcoming batches available. Create another batch first.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end pt-1">
                  <div className="md:col-span-6 space-y-1">
                    <label className="block text-[11px] font-semibold text-neutral-600">
                      Destination Batch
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
                      className="w-full px-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-800 focus:border-neutral-900 outline-none cursor-pointer"
                    >
                      <option value="">Select Running / Upcoming Batch...</option>
                      {transferableBatches.map((tb) => {
                        const tbActiveMod =
                          tb.current_module ||
                          tb.modules?.find((m) => m.status === "Running")?.module_name ||
                          tb.modules?.find((m) => m.status === "Upcoming")?.module_name ||
                          "";
                        return (
                          <option key={tb._id || tb.batch_id} value={tb._id || tb.batch_id}>
                            {tb.batch_name} ({tb.batch_id}) • {tb.status}
                            {tbActiveMod ? ` • Module: ${tbActiveMod}` : ` • ${tb.course_name}`}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div className="md:col-span-4 space-y-1">
                    <label className="block text-[11px] font-semibold text-neutral-600">
                      Joining Date
                    </label>
                    <div className="relative">
                      <input
                        type="date"
                        required
                        value={transferJoiningDate}
                        onChange={(e) => setTransferJoiningDate(e.target.value)}
                        className="w-full pl-8 pr-3 py-2 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-800 focus:border-neutral-900 outline-none cursor-pointer"
                      />
                      <Calendar
                        size={13}
                        className="absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <button
                      type="button"
                      disabled={!selectedTargetBatchId || !transferJoiningDate || loading}
                      onClick={handleConfirmTransfer}
                      className="w-full px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-semibold transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                    >
                      <ArrowRightLeft size={13} />
                      <span>Transfer</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: BATCH ROSTER */}
          {activeSubTab === "roster" && (
            <div className="space-y-4">
              {/* Top Search & Add Action */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative grow max-w-sm">
                  <input
                    type="text"
                    placeholder="Search student by name, ID or phone..."
                    value={rosterSearch}
                    onChange={(e) => setRosterSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 bg-neutral-50/60 focus:bg-white text-xs font-medium focus:border-neutral-400 outline-none transition-colors"
                  />
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-neutral-400 hidden md:inline">
                    Click any module pill to toggle Completed / Pending
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveSubTab("assign")}
                    className="px-4 py-2 rounded-xl bg-[#ee591e] hover:bg-[#ea580c] text-white text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors shrink-0"
                  >
                    <UserPlus size={14} /> Add Students
                  </button>
                </div>
              </div>

              {filteredRoster.length === 0 ? (
                <div className="text-center py-14 bg-neutral-50/60 rounded-2xl border border-dashed border-neutral-200">
                  <Users size={32} className="mx-auto text-neutral-300 mb-2.5" />
                  <p className="text-sm font-semibold text-neutral-700">No students enrolled yet</p>
                  <p className="text-xs text-neutral-400 mt-1 mb-4">
                    Add students to start tracking their batch & module progress
                  </p>
                  <button
                    onClick={() => setActiveSubTab("assign")}
                    className="px-4 py-2 rounded-xl bg-[#ee591e] text-white text-xs font-semibold hover:bg-[#ea580c] transition-colors cursor-pointer"
                  >
                    + Assign Students
                  </button>
                </div>
              ) : (
                <div className="border border-neutral-200/90 rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-neutral-50 border-b border-neutral-200/80 text-neutral-500 font-semibold uppercase tracking-wider text-[10px]">
                          <th className="py-3 px-4">Student</th>
                          <th className="py-3 px-4">Contact & Course</th>
                          <th className="py-3 px-4">Course Modules</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-100 text-xs">
                        {filteredRoster.map((st, rowIdx) => {
                          const completedMods = getCompletedModulesForStudent(
                            st.student_id,
                            st.completed_modules
                          );
                          const avatarStyles = [
                            "bg-orange-50 text-[#ee591e] border-orange-200",
                            "bg-blue-50 text-blue-600 border-blue-200",
                            "bg-emerald-50 text-emerald-600 border-emerald-200",
                            "bg-purple-50 text-purple-600 border-purple-200",
                            "bg-amber-50 text-amber-600 border-amber-200",
                          ];
                          const avatarStyle = avatarStyles[rowIdx % avatarStyles.length];

                          return (
                            <tr key={st.student_id} className="hover:bg-orange-50/20 transition-colors align-middle">
                              {/* Student Info */}
                              <td className="py-3.5 px-4 whitespace-nowrap">
                                {(() => {
                                  const displayPhoto = st.profile_photo || "";
                                  const isOnlineBatch = batch.mode === "Online";
                                  const isSavingThisPhoto = savingPhotoStudentId === st.student_id;
                                  const isEditingThisPhoto =
                                    isOnlineBatch && editingPhotoStudentId === st.student_id;
                                  const statusText = photoStatusByStudent[st.student_id];

                                  return (
                                    <div className="flex items-start gap-3.5">
                                      {isOnlineBatch ? (
                                        isEditingThisPhoto && editingPhotoSrc ? (
                                          <InlineStudentPhotoCanvas
                                            imageSrc={editingPhotoSrc}
                                            studentName={st.student_name}
                                            zoom={cropZoom}
                                            offset={cropOffset}
                                            rotation={cropRotation}
                                            onOffsetChange={(next) => {
                                              setCropOffset(next);
                                              setPhotoDirty(true);
                                            }}
                                            onZoomChange={(nextZoom, clamped) => {
                                              setCropZoom(nextZoom);
                                              setCropOffset(clamped);
                                              setPhotoDirty(true);
                                            }}
                                            onImageLoaded={handleLoadedAdjustImg}
                                          />
                                        ) : displayPhoto ? (
                                          <div className="relative shrink-0">
                                            <button
                                              type="button"
                                              disabled={isSavingThisPhoto}
                                              onClick={() =>
                                                startInlineAdjustFromSrc(
                                                  st.student_id,
                                                  displayPhoto,
                                                  false
                                                )
                                              }
                                              title={`Click to adjust profile photo for ${st.student_name}`}
                                              className={`relative w-16 h-16 rounded-full font-bold text-lg flex items-center justify-center shrink-0 border-2 shadow-xs overflow-hidden cursor-pointer group ${avatarStyle}`}
                                            >
                                              <img
                                                src={displayPhoto}
                                                alt={st.student_name}
                                                className="w-full h-full object-cover"
                                              />
                                              <span className="absolute inset-0 bg-black/45 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] font-bold">
                                                Adjust
                                              </span>
                                            </button>
                                            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#FF6B00] text-white border-2 border-white flex items-center justify-center shadow-xs">
                                              <CameraIcon size={9} />
                                            </span>
                                          </div>
                                        ) : (
                                          <div className="relative shrink-0">
                                            <label
                                              title={`Click to upload profile photo for ${st.student_name}`}
                                              className={`relative w-16 h-16 rounded-full font-bold text-lg flex items-center justify-center shrink-0 border-2 border-dashed shadow-xs overflow-hidden cursor-pointer group ${avatarStyle}`}
                                            >
                                              <span>{st.student_name.charAt(0).toUpperCase()}</span>
                                              <span className="absolute inset-0 bg-black/45 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                <CameraIcon size={16} />
                                              </span>
                                              <input
                                                type="file"
                                                accept="image/jpeg,image/jpg,image/png,image/webp"
                                                className="hidden"
                                                disabled={isSavingThisPhoto}
                                                onChange={(e) => {
                                                  const file = e.target.files?.[0];
                                                  e.target.value = "";
                                                  if (!file) return;
                                                  handleSelectStudentPhotoFile(st.student_id, file);
                                                }}
                                              />
                                            </label>
                                            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-neutral-900 text-white border-2 border-white flex items-center justify-center shadow-xs">
                                              <CameraIcon size={9} />
                                            </span>
                                          </div>
                                        )
                                      ) : (
                                        <div
                                          className={`w-12 h-12 rounded-full font-bold text-sm flex items-center justify-center shrink-0 border overflow-hidden ${avatarStyle}`}
                                        >
                                          {displayPhoto ? (
                                            <img
                                              src={displayPhoto}
                                              alt={st.student_name}
                                              className="w-full h-full object-cover"
                                            />
                                          ) : (
                                            st.student_name.charAt(0).toUpperCase()
                                          )}
                                        </div>
                                      )}

                                      <div className="space-y-1">
                                        <div className="font-semibold text-neutral-900 text-[13px] leading-snug">
                                          {st.student_name}
                                        </div>
                                        <div className="flex items-center gap-1.5 text-[11px]">
                                          <span className="font-mono font-medium text-neutral-500">
                                            {st.student_id}
                                          </span>
                                          {(st.joining_date || st.enrolled_at) && (
                                            <>
                                              <span className="text-neutral-300">•</span>
                                              <span className="text-indigo-600 font-medium inline-flex items-center gap-1">
                                                <Calendar size={10} className="text-indigo-500 shrink-0" />
                                                Joined{" "}
                                                {new Date(
                                                  (st.joining_date || st.enrolled_at) as string
                                                ).toLocaleDateString("en-US", {
                                                  month: "short",
                                                  day: "numeric",
                                                  year: "numeric",
                                                })}
                                              </span>
                                            </>
                                          )}
                                        </div>

                                        {isOnlineBatch && !isEditingThisPhoto && (
                                          <div className="space-y-1 pt-0.5">
                                            <div className="flex flex-wrap items-center gap-1.5">
                                              <label className="px-2.5 py-1 rounded-lg bg-[#FF6B00] hover:bg-[#e56000] text-white text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs">
                                                <CameraIcon size={10} />
                                                <span>{displayPhoto ? "Change Photo" : "Upload Photo"}</span>
                                                <input
                                                  type="file"
                                                  accept="image/jpeg,image/jpg,image/png,image/webp"
                                                  className="hidden"
                                                  disabled={isSavingThisPhoto}
                                                  onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    e.target.value = "";
                                                    if (!file) return;
                                                    handleSelectStudentPhotoFile(st.student_id, file);
                                                  }}
                                                />
                                              </label>

                                              {Boolean(displayPhoto) && (
                                                <>
                                                  <button
                                                    type="button"
                                                    disabled={isSavingThisPhoto}
                                                    onClick={() =>
                                                      startInlineAdjustFromSrc(
                                                        st.student_id,
                                                        displayPhoto,
                                                        false
                                                      )
                                                    }
                                                    className="px-2 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 text-[10px] font-semibold cursor-pointer"
                                                  >
                                                    Adjust
                                                  </button>
                                                  <button
                                                    type="button"
                                                    disabled={isSavingThisPhoto}
                                                    onClick={() =>
                                                      handleSaveStudentProfilePhoto(st.student_id, "")
                                                    }
                                                    className="px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                                                  >
                                                    <Trash2 size={10} />
                                                    <span>{isSavingThisPhoto ? "..." : "Remove"}</span>
                                                  </button>
                                                </>
                                              )}
                                            </div>
                                            {statusText && (
                                              <p className="text-[10px] font-semibold text-emerald-700 flex items-center gap-1">
                                                <Check size={11} className="shrink-0" />
                                                <span>{statusText}</span>
                                              </p>
                                            )}
                                          </div>
                                        )}

                                        {isEditingThisPhoto && (
                                          <div className="space-y-1.5 pt-1 max-w-[260px] whitespace-normal">
                                            <p className="text-[10px] font-medium text-neutral-500">
                                              Drag Up/Down/Left/Right inside circle · Wheel to zoom
                                            </p>

                                            <div className="flex flex-wrap items-center gap-1.5">
                                              <label className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-[#FF6B00] hover:bg-[#e56000] text-white text-[10px] font-semibold cursor-pointer transition-colors">
                                                <CameraIcon size={10} />
                                                <span>Change</span>
                                                <input
                                                  type="file"
                                                  accept="image/jpeg,image/jpg,image/png,image/webp"
                                                  className="hidden"
                                                  disabled={isSavingThisPhoto}
                                                  onChange={(e) => {
                                                    const file = e.target.files?.[0];
                                                    e.target.value = "";
                                                    if (!file) return;
                                                    handleSelectStudentPhotoFile(st.student_id, file);
                                                  }}
                                                />
                                              </label>

                                              <div className="inline-flex items-center rounded-lg border border-neutral-200 bg-white overflow-hidden">
                                                <button
                                                  type="button"
                                                  disabled={cropZoom <= 0.7}
                                                  onClick={() => {
                                                    const nextZoom = Math.max(
                                                      0.7,
                                                      Number((cropZoom - 0.15).toFixed(2))
                                                    );
                                                    setCropZoom(nextZoom);
                                                    setCropOffset((prev) =>
                                                      getClampedCropOffset(
                                                        prev.x,
                                                        prev.y,
                                                        nextZoom,
                                                        cropRotation,
                                                        activeAdjustImgRef.current
                                                      )
                                                    );
                                                    setPhotoDirty(true);
                                                  }}
                                                  className="px-1.5 py-1 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                                                  title="Zoom Out"
                                                >
                                                  <Minus size={11} />
                                                </button>
                                                <span className="px-1.5 text-[10px] font-bold text-neutral-600 tabular-nums">
                                                  {Math.round(cropZoom * 100)}%
                                                </span>
                                                <button
                                                  type="button"
                                                  disabled={cropZoom >= 3.5}
                                                  onClick={() => {
                                                    const nextZoom = Math.min(
                                                      3.5,
                                                      Number((cropZoom + 0.15).toFixed(2))
                                                    );
                                                    setCropZoom(nextZoom);
                                                    setCropOffset((prev) =>
                                                      getClampedCropOffset(
                                                        prev.x,
                                                        prev.y,
                                                        nextZoom,
                                                        cropRotation,
                                                        activeAdjustImgRef.current
                                                      )
                                                    );
                                                    setPhotoDirty(true);
                                                  }}
                                                  className="px-1.5 py-1 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 cursor-pointer"
                                                  title="Zoom In"
                                                >
                                                  <Plus size={11} />
                                                </button>
                                              </div>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  const nextRot = (cropRotation + 90) % 360;
                                                  setCropRotation(nextRot);
                                                  setCropOffset((prev) =>
                                                    getClampedCropOffset(
                                                      prev.x,
                                                      prev.y,
                                                      cropZoom,
                                                      nextRot,
                                                      activeAdjustImgRef.current
                                                    )
                                                  );
                                                  setPhotoDirty(true);
                                                }}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 text-[10px] font-semibold cursor-pointer"
                                                title="Rotate 90°"
                                              >
                                                <RefreshCw size={10} />
                                                <span>Rotate</span>
                                              </button>

                                              <button
                                                type="button"
                                                onClick={() => {
                                                  setCropZoom(1);
                                                  setCropRotation(0);
                                                  setCropOffset({ x: 0, y: 0 });
                                                }}
                                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-100 text-[10px] font-semibold cursor-pointer"
                                                title="Reset photo position"
                                              >
                                                <ArrowUturnLeft size={10} />
                                                <span>Reset</span>
                                              </button>

                                              {(editingPhotoSrc || photoDirty) && (
                                                <button
                                                  type="button"
                                                  disabled={isSavingThisPhoto}
                                                  onClick={() => handleSaveInlinePhoto(st.student_id)}
                                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-semibold cursor-pointer shadow-2xs disabled:opacity-60"
                                                  title="Save profile photo directly to database"
                                                >
                                                  <Check size={11} />
                                                  <span>{isSavingThisPhoto ? "Saving..." : "Save Photo"}</span>
                                                </button>
                                              )}

                                              {Boolean(st.profile_photo) && (
                                                <button
                                                  type="button"
                                                  disabled={isSavingThisPhoto}
                                                  onClick={async () => {
                                                    const ok = await handleSaveStudentProfilePhoto(
                                                      st.student_id,
                                                      ""
                                                    );
                                                    if (ok) {
                                                      setEditingPhotoStudentId(null);
                                                      setEditingPhotoSrc("");
                                                      setPhotoDirty(false);
                                                    }
                                                  }}
                                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-semibold cursor-pointer"
                                                >
                                                  <Trash2 size={10} />
                                                  <span>Remove</span>
                                                </button>
                                              )}

                                              <button
                                                type="button"
                                                disabled={isSavingThisPhoto}
                                                onClick={() => {
                                                  setEditingPhotoStudentId(null);
                                                  setEditingPhotoSrc("");
                                                  setPhotoDirty(false);
                                                }}
                                                className="px-2 py-1 rounded-lg bg-white border border-neutral-200 text-neutral-600 hover:bg-neutral-50 text-[10px] font-medium cursor-pointer"
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })()}
                              </td>

                              {/* Contact & Course */}
                              <td className="py-3.5 px-4">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-semibold text-neutral-800">{st.phone || "—"}</span>
                                  {st.phone && (
                                    <div className="flex items-center gap-1 ml-1">
                                      <a
                                        href={`https://wa.me/${st.phone.replace(/\D/g, "")}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        title="WhatsApp"
                                        className="p-1 text-emerald-600 bg-emerald-50/70 hover:bg-emerald-100 rounded-md transition-colors"
                                      >
                                        <MessageSquare size={12} />
                                      </a>
                                      <a
                                        href={`tel:${st.phone}`}
                                        title="Call"
                                        className="p-1 text-blue-600 bg-blue-50/70 hover:bg-blue-100 rounded-md transition-colors"
                                      >
                                        <Phone size={12} />
                                      </a>
                                    </div>
                                  )}
                                </div>
                                <div className="mt-1">
                                  <span className="inline-block text-[10px] font-medium px-2 py-0.5 rounded-md bg-purple-50/80 text-purple-700 border border-purple-200/70 max-w-[195px] truncate">
                                    {st.course_enrolled || batch.course_name}
                                  </span>
                                </div>
                              </td>

                              {/* Clean Color-Accented Module Pills */}
                              <td className="py-3.5 px-4 min-w-[300px]">
                                <div className="flex items-center justify-between mb-1.5">
                                  <div className="flex items-center gap-2 text-[11px] font-medium">
                                    <span className="text-emerald-700 font-semibold">
                                      {completedMods.length}/{MASTER_COURSE_MODULES.length} Completed
                                    </span>
                                    {batch.current_module && !completedMods.includes(batch.current_module) && (
                                      <span className="text-[10px] text-[#c2410c] font-semibold">
                                        • Running: {batch.current_module}
                                      </span>
                                    )}
                                  </div>
                                  {savingStudentId === st.student_id && (
                                    <span className="text-[10px] font-semibold text-[#ee591e]">Saving...</span>
                                  )}
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                  {MASTER_COURSE_MODULES.map((mod) => {
                                    const isDone = completedMods.includes(mod);
                                    const isCurrentRunning = !isDone && batch.current_module === mod;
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
                                            ? `${mod} — Completed (Click to mark Pending)`
                                            : isCurrentRunning
                                            ? `${mod} — Running in this batch (Click to mark Completed)`
                                            : `${mod} — Pending (Click to mark Completed)`
                                        }
                                        className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all cursor-pointer inline-flex items-center gap-1 ${
                                          isDone
                                            ? "bg-emerald-50 text-emerald-700 border-emerald-300 hover:bg-emerald-100"
                                            : isCurrentRunning
                                            ? "bg-orange-50 text-[#c2410c] border-orange-300 font-semibold hover:bg-orange-100"
                                            : "bg-amber-50/50 text-amber-800 border-amber-200/80 hover:bg-amber-50 hover:border-amber-300"
                                        }`}
                                      >
                                        {isDone ? (
                                          <CheckCircle2 size={11} className="text-emerald-600 shrink-0" />
                                        ) : isCurrentRunning ? (
                                          <span className="w-1.5 h-1.5 rounded-full bg-[#ee591e] shrink-0" />
                                        ) : (
                                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                                        )}
                                        <span>{mod}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </td>

                              {/* Clean Colored Actions */}
                              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setTransferTargetStudent(st);
                                      setSelectedTargetBatchId("");
                                      setTransferJoiningDate(new Date().toISOString().split("T")[0]);
                                    }}
                                    disabled={loading}
                                    title="Transfer student to another batch"
                                    className="px-2.5 py-1.5 text-blue-700 bg-blue-50/80 hover:bg-blue-100 rounded-lg text-xs font-semibold transition-colors cursor-pointer border border-blue-200 inline-flex items-center gap-1.5"
                                  >
                                    <ArrowRightLeft size={12} className="text-blue-600" />
                                    <span>Transfer</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveStudent(st.student_id, st.student_name)}
                                    disabled={loading}
                                    title="Remove student from batch"
                                    className="p-1.5 text-rose-600 bg-rose-50/70 hover:bg-rose-100 rounded-lg transition-colors cursor-pointer border border-rose-200/80"
                                  >
                                    <Trash2 size={14} />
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
            <div className="space-y-4">
              {/* Clean Filter Bar */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
                <div className="relative grow max-w-sm">
                  <input
                    type="text"
                    placeholder="Search student by name, ID or phone..."
                    value={assignSearch}
                    onChange={(e) => setAssignSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-200 bg-neutral-50/60 focus:bg-white text-xs font-medium focus:border-neutral-400 outline-none transition-colors"
                  />
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" />
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Pending Module Filter */}
                  <div className="flex items-center gap-1.5 bg-neutral-50 border border-neutral-200 rounded-xl px-3 py-1.5">
                    <Layers size={13} className="text-neutral-400 shrink-0" />
                    <span className="text-[11px] font-medium text-neutral-500">Pending:</span>
                    <select
                      value={pendingModuleFilter}
                      onChange={(e) => setPendingModuleFilter(e.target.value)}
                      className="bg-transparent text-xs font-semibold text-neutral-800 outline-none cursor-pointer"
                    >
                      <option value="All">Any Module</option>
                      {MASTER_COURSE_MODULES.map((mod) => (
                        <option key={mod} value={mod}>
                          {mod}
                        </option>
                      ))}
                    </select>
                  </div>

                  {batch.current_module && pendingModuleFilter !== batch.current_module && (
                    <button
                      type="button"
                      onClick={() => setPendingModuleFilter(batch.current_module || "All")}
                      className="px-3 py-1.5 rounded-xl text-xs font-medium bg-orange-50 text-[#c2410c] border border-orange-200/80 hover:bg-orange-100 transition-colors cursor-pointer"
                    >
                      Need {batch.current_module}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setOnlyCourseMatch(!onlyCourseMatch)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                      onlyCourseMatch
                        ? "bg-neutral-900 border-neutral-900 text-white"
                        : "bg-white border-neutral-200 text-neutral-600 hover:bg-neutral-50"
                    }`}
                  >
                    <BookOpen size={13} />
                    <span>Match Course</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSelectAll}
                    className="px-3 py-1.5 rounded-xl text-xs font-medium bg-neutral-100 hover:bg-neutral-200/80 text-neutral-700 transition-colors cursor-pointer"
                  >
                    Select All
                  </button>
                </div>
              </div>

              {/* Student Selection List */}
              <div className="border border-neutral-200/90 rounded-2xl overflow-hidden max-h-[44vh] overflow-y-auto">
                {availableStudents.length === 0 ? (
                  <div className="text-center py-12 text-neutral-400 text-xs">
                    No students found matching your filters.
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-neutral-50 border-b border-neutral-200/80 text-neutral-500 font-semibold uppercase tracking-wider text-[10px] sticky top-0 z-10">
                        <th className="py-3 px-4 w-10 text-center">Select</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Course & Active Batch</th>
                        <th className="py-3 px-4">Modules</th>
                        <th className="py-3 px-4 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100 text-xs">
                      {availableStudents.map((st) => {
                        const isAlreadyIn = enrolledStudentIds.has(st.id);
                        const isSelected = selectedStudentIds.has(st.id);
                        const completedMods = getCompletedModulesForStudent(
                          st.id,
                          st.completed_modules
                        );
                        const otherBatches = studentOtherBatchesMap[st.id] || [];

                        return (
                          <tr
                            key={st.id}
                            onClick={() => !isAlreadyIn && handleToggleSelect(st.id)}
                            className={`transition-colors cursor-pointer align-middle ${
                              isAlreadyIn
                                ? "bg-neutral-50/60 opacity-55 cursor-not-allowed"
                                : isSelected
                                ? "bg-orange-50/50"
                                : "hover:bg-neutral-50/60"
                            }`}
                          >
                            <td className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                disabled={isAlreadyIn}
                                checked={isSelected || isAlreadyIn}
                                onChange={() => handleToggleSelect(st.id)}
                                className="w-4 h-4 rounded text-[#ee591e] focus:ring-[#ee591e] cursor-pointer"
                              />
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-full bg-neutral-100 text-neutral-700 text-[11px] font-bold flex items-center justify-center shrink-0 border border-neutral-200/80">
                                  {st.name?.charAt(0).toUpperCase() || "S"}
                                </div>
                                <div>
                                  <div className="font-semibold text-neutral-900">{st.name}</div>
                                  <div className="font-mono text-[10px] text-neutral-400">
                                    {st.id} {st.phone ? `• ${st.phone}` : ""}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 text-neutral-600">
                              <div className="max-w-[190px] truncate font-medium text-neutral-700">
                                {Array.isArray(st.course) ? st.course.join(", ") : st.course || "—"}
                              </div>
                              {otherBatches.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {otherBatches.map((ob) => (
                                    <span
                                      key={ob._id || ob.batch_id}
                                      className="text-[10px] font-medium px-2 py-0.5 rounded-md bg-neutral-100 text-neutral-600 border border-neutral-200"
                                    >
                                      Currently in {ob.batch_name}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-4 min-w-[260px]" onClick={(e) => e.stopPropagation()}>
                              <div className="flex flex-wrap gap-1">
                                {MASTER_COURSE_MODULES.map((mod) => {
                                  const isDone = completedMods.includes(mod);
                                  const isBatchCurrentMod = !isDone && batch.current_module === mod;
                                  return (
                                    <span
                                      key={mod}
                                      onClick={() =>
                                        handleToggleStudentModule(st.id, mod, st.completed_modules)
                                      }
                                      title={isDone ? "Completed" : "Pending"}
                                      className={`text-[10px] font-medium px-2 py-0.5 rounded-md border inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                        isDone
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                          : isBatchCurrentMod
                                          ? "bg-orange-50 text-[#c2410c] border-orange-300 font-semibold"
                                          : "bg-amber-50/50 text-amber-800 border-amber-200/80"
                                      }`}
                                    >
                                      {isDone ? (
                                        <CheckCircle2 size={10} className="text-emerald-600" />
                                      ) : isBatchCurrentMod ? (
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#ee591e]" />
                                      ) : (
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                      )}
                                      {mod}
                                    </span>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              {isAlreadyIn ? (
                                <span className="inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-500">
                                  Enrolled
                                </span>
                              ) : isSelected ? (
                                <span className="inline-flex items-center text-[10px] font-semibold px-2.5 py-0.5 rounded-full bg-orange-50 text-[#ee591e] border border-orange-200">
                                  Selected
                                </span>
                              ) : (
                                <span className="text-neutral-400 text-[11px]">Select</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              {/* Clean Bottom Assign Bar with Joining Date */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200/90">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="text-xs font-medium text-neutral-600">
                    Selected:{" "}
                    <strong className="text-neutral-900 font-bold">{selectedStudentIds.size}</strong>{" "}
                    student(s)
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-semibold text-neutral-700 flex items-center gap-1.5 whitespace-nowrap">
                      <Calendar size={13} className="text-neutral-400" />
                      <span>Joining Date:</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={assignJoiningDate}
                      onChange={(e) => setAssignJoiningDate(e.target.value)}
                      className="px-3 py-1.5 rounded-xl border border-neutral-300 bg-white text-xs font-semibold text-neutral-900 focus:border-neutral-900 outline-none cursor-pointer"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAssignStudents}
                  disabled={selectedStudentIds.size === 0 || !assignJoiningDate || loading}
                  className="px-5 py-2 rounded-xl bg-[#ee591e] hover:bg-[#ea580c] text-white font-semibold text-xs shadow-2xs transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                >
                  {loading && <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
                  <span>Assign Selected ({selectedStudentIds.size})</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-neutral-50/80 border-t border-neutral-200/80 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-white hover:bg-neutral-100 text-neutral-700 border border-neutral-200 font-semibold text-xs transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

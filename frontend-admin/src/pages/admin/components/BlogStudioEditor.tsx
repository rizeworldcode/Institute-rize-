import { useState, useEffect, useRef } from "react";
import {
  FaWandMagicSparkles as Sparkles,
  FaArrowUpFromBracket as Upload,
  FaEye as Eye,
  FaCircleExclamation as AlertCircle,
  FaImage as Photo,
  FaSliders as Settings,
  FaTrashCan as Trash2,
  FaClock as Clock,
  FaTag as Tag,
  FaStar as Star,
  FaCalendarDays as Calendar,
  FaUserTie as User,
  FaGlobe as Globe,
  FaCopy as Copy,
  FaCheck as Check,
  FaTable as RiTable2,
  FaLink as RiLinkM,
  FaFillDrip as RiPaintFill,
  FaPaperPlane as RiSendPlaneFill,
  FaArrowLeft as RiArrowLeftLine,
} from "react-icons/fa6";
import {
  RiBold,
  RiItalic,
  RiUnderline,
  RiStrikethrough,
  RiAlignLeft,
  RiAlignCenter,
  RiAlignRight,
  RiAlignJustify,
  RiListUnordered,
  RiListOrdered,
  RiImageAddFill,
  RiFormatClear,
  RiSeparator,
  RiEdit2Fill,
  RiExternalLinkFill as ExternalLink,
} from "react-icons/ri";
import { BlogPostItem } from "../types";
import { apiRequest } from "../../../utils/api";

interface BlogStudioEditorProps {
  editingBlog?: BlogPostItem | null;
  onBack: () => void;
  onSaved: () => void;
}

const FONT_FAMILIES = [
  { label: "Default (Inter)", value: "Inter, sans-serif" },
  { label: "Georgia (Serif)", value: "Georgia, serif" },
  { label: "Times New Roman", value: "'Times New Roman', serif" },
  { label: "Verdana", value: "Verdana, sans-serif" },
  { label: "Courier New", value: "'Courier New', monospace" },
];

const FONT_SIZES = [
  { label: "14px (Small)", value: "14px" },
  { label: "16px (Medium)", value: "16px" },
  { label: "18px (Large)", value: "18px" },
  { label: "20px (XL)", value: "20px" },
  { label: "24px (Title)", value: "24px" },
];

const TEXT_COLORS = [
  { label: "Black", value: "#0f172a" },
  { label: "Slate", value: "#475569" },
  { label: "Navy", value: "#1e3a8a" },
  { label: "Blue", value: "#2563eb" },
  { label: "Violet", value: "#6d28d9" },
  { label: "Pink", value: "#db2777" },
  { label: "Red", value: "#dc2626" },
  { label: "Orange", value: "#ea580c" },
  { label: "Green", value: "#16a34a" },
];

const HIGHLIGHT_COLORS = [
  { label: "None", value: "transparent" },
  { label: "Yellow", value: "#fef08a" },
  { label: "Green", value: "#bbf7d0" },
  { label: "Blue", value: "#bfdbfe" },
  { label: "Pink", value: "#fbcfe8" },
  { label: "Lavender", value: "#ddd6fe" },
  { label: "Peach", value: "#fed7aa" },
];

const WEBSITE_ORIGIN =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")
    ? "http://localhost:5174"
    : "https://rizeworldinstitute.in";

function resolveBlogImageUrl(img?: string): string {
  const val = String(img || "").trim();
  if (!val) return "";
  if (val.startsWith("/")) return `${WEBSITE_ORIGIN}${val}`;
  return val;
}

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function sanitizeManualSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s\-_@]/g, "")
    .replace(/\s+/g, "-");
}

function toInputDateValue(dateStr: string): string {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(d.getTime())) {
    const now = new Date();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${m}-${day}`;
  }
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function formatReadableBlogDate(isoDateStr: string): string {
  if (!isoDateStr) return "";
  const parts = isoDateStr.split("-");
  let d: Date;
  if (parts.length === 3 && /^\d{4}$/.test(parts[0])) {
    d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  } else {
    d = new Date(isoDateStr);
  }
  if (isNaN(d.getTime())) return isoDateStr;
  return d.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getDatePartsBreakdown(dateStr: string) {
  const d = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(d.getTime())) return null;
  return {
    day: d.toLocaleDateString("en-US", { day: "2-digit" }),
    month: d.toLocaleDateString("en-US", { month: "long" }),
    year: String(d.getFullYear()),
  };
}

function estimateReadTime(html: string): string {
  const plain = html.replace(/<[^>]+>/g, " ").trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
}

function optimizeImageFile(
  file: File,
  maxW = 1200,
  maxH = 760
): Promise<{ dataUrl: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = String(reader.result || "");
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.naturalWidth, maxH / img.naturalHeight);
        const width = Math.max(1, Math.round(img.naturalWidth * scale));
        const height = Math.max(1, Math.round(img.naturalHeight * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve({ dataUrl: rawUrl });
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        resolve({ dataUrl });
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = rawUrl;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function BlogStudioEditor({
  editingBlog,
  onBack,
  onSaved,
}: BlogStudioEditorProps) {
  const isEditing = Boolean(editingBlog);

  const [mode, setMode] = useState<"editor" | "preview">("editor");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("Digital Marketing");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [tagsText, setTagsText] = useState("");
  const [readTime, setReadTime] = useState("5 min read");
  const [date, setDate] = useState("");
  const [dateInputValue, setDateInputValue] = useState("");
  const [authorName, setAuthorName] = useState("");
  const [featured, setFeatured] = useState(false);
  const [coverImg, setCoverImg] = useState("");
  const [showCoverUrlInput, setShowCoverUrlInput] = useState(false);
  const [coverUrlInput, setCoverUrlInput] = useState("");

  // MS Word WYSIWYG state
  const [contentHtml, setContentHtml] = useState("");
  const [fontFamily, setFontFamily] = useState(FONT_FAMILIES[0].value);
  const [fontSize, setFontSize] = useState("16px");
  const [activeBlock, setActiveBlock] = useState("P");

  // Inline popovers for Link & Table
  const [showLinkBox, setShowLinkBox] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [linkLabel, setLinkLabel] = useState("");
  const [showTableBox, setShowTableBox] = useState(false);
  const [tableRows, setTableRows] = useState(3);
  const [tableCols, setTableCols] = useState(3);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [copiedKey, setCopiedKey] = useState<"url" | "xml" | null>(null);

  const editorRef = useRef<HTMLDivElement | null>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const inlineImageInputRef = useRef<HTMLInputElement | null>(null);
  const prevModeRef = useRef<"editor" | "preview">(mode);

  // Sync fields when opening/switching blog
  useEffect(() => {
    const nextHtml = editingBlog ? editingBlog.content || "" : "";
    if (editingBlog) {
      setTitle(editingBlog.title || "");
      setSlug(editingBlog.slug || "");
      setSlugTouched(true);
      setExcerpt(editingBlog.excerpt || "");
      setCategory(editingBlog.category || "Digital Marketing");
      setStatus(editingBlog.is_published === false ? "draft" : "published");
      setTagsText((editingBlog.keywords || []).join(", "));
      setReadTime(editingBlog.readTime || "5 min read");
      const existingDate = editingBlog.date || formatReadableBlogDate(toInputDateValue(""));
      setDate(existingDate);
      setDateInputValue(toInputDateValue(existingDate));
      setAuthorName(
        editingBlog.author_name ||
          localStorage.getItem("adminName") ||
          localStorage.getItem("adminEmail") ||
          "RizeWorld Team"
      );
      setFeatured(Boolean(editingBlog.featured));
      setCoverImg(editingBlog.img || "");
      setContentHtml(nextHtml);
    } else {
      const todayIso = toInputDateValue("");
      const todayLabel = formatReadableBlogDate(todayIso);
      setTitle("");
      setSlug("");
      setSlugTouched(false);
      setExcerpt("");
      setCategory("");
      setStatus("published");
      setTagsText("");
      setReadTime("5 min read");
      setDate(todayLabel);
      setDateInputValue(todayIso);
      setAuthorName(
        localStorage.getItem("adminName") ||
          localStorage.getItem("adminEmail") ||
          "RizeWorld Team"
      );
      setFeatured(false);
      setCoverImg("");
      setContentHtml("");
    }
    if (editorRef.current) {
      editorRef.current.innerHTML = nextHtml;
    }
    prevModeRef.current = "editor";
    setMode("editor");
    setError("");
  }, [editingBlog]);

  // Repopulate contentEditable DOM when returning from Preview to MS Word Editor
  useEffect(() => {
    if (mode === "editor" && prevModeRef.current !== "editor" && editorRef.current) {
      if (editorRef.current.innerHTML !== contentHtml) {
        editorRef.current.innerHTML = contentHtml;
      }
    }
    prevModeRef.current = mode;
  }, [mode, contentHtml]);

  const saveSelection = () => {
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.anchorNode)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const restoreSelection = () => {
    editorRef.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    }
  };

  const syncFromEditor = () => {
    if (!editorRef.current) return;
    const html = editorRef.current.innerHTML;
    setContentHtml(html);
    if (!isEditing) {
      setReadTime(estimateReadTime(html));
    }
  };

  const runExec = (command: string, value?: string) => {
    restoreSelection();
    try {
      document.execCommand("styleWithCSS", false, "true");
    } catch {
      // Ignore if unsupported
    }
    document.execCommand(command, false, value);
    saveSelection();
    syncFromEditor();
  };

  const applyBlockTag = (tag: "P" | "H1" | "H2" | "H3") => {
    setActiveBlock(tag);
    runExec("formatBlock", tag === "P" ? "<p>" : `<${tag.toLowerCase()}>`);
  };

  const applyFontSizePx = (px: string) => {
    setFontSize(px);
    restoreSelection();
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0) return;
    const range = sel.getRangeAt(0);

    if (range.collapsed) {
      // Insert styled span at caret for continued typing
      const span = document.createElement("span");
      span.style.fontSize = px;
      span.innerHTML = "&#8203;";
      range.insertNode(span);
      const newRange = document.createRange();
      newRange.setStart(span.firstChild!, 1);
      newRange.collapse(true);
      sel.removeAllRanges();
      sel.addRange(newRange);
    } else {
      document.execCommand("fontSize", false, "7");
      const fonts = editorRef.current?.querySelectorAll('font[size="7"]');
      fonts?.forEach((el) => {
        const span = document.createElement("span");
        span.style.fontSize = px;
        span.innerHTML = el.innerHTML;
        el.replaceWith(span);
      });
    }
    saveSelection();
    syncFromEditor();
  };

  const insertHtmlAtCursor = (html: string) => {
    restoreSelection();
    document.execCommand("insertHTML", false, html);
    saveSelection();
    syncFromEditor();
  };

  const uploadOrConvertImage = async (
    file: File,
    maxW = 1200,
    maxH = 760
  ): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append("image", file);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await apiRequest("/admin/blogs/upload-image", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.success && data?.storage === "cloudinary" && data?.url) {
          return String(data.url);
        }
      }
    } catch {
      // Fall back to compressed local JPEG data URL when Cloudinary isn't configured or unreachable
    }
    const { dataUrl } = await optimizeImageFile(file, maxW, maxH);
    return dataUrl;
  };

  const handleCoverImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isImageFile =
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name);
    if (!isImageFile) {
      setError("Please choose a valid image file (JPG, PNG, or WebP).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setError("Cover image must be smaller than 15 MB.");
      return;
    }
    setError("");
    setUploadingImage(true);
    try {
      const url = await uploadOrConvertImage(file, 1200, 760);
      setCoverImg(url);
    } catch {
      setError("Could not process cover image. Please try another photo.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleInlineImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const isImageFile =
      file.type.startsWith("image/") ||
      /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name);
    if (!isImageFile) {
      setError("Please select a valid image file (JPG, PNG, or WebP).");
      return;
    }
    setError("");
    setUploadingImage(true);
    try {
      const url = await uploadOrConvertImage(file, 960, 640);
      insertHtmlAtCursor(
        `<p><img src="${url}" alt="Article visual" style="max-width:100%;height:auto;border-radius:12px;margin:12px 0;" /></p><p><br></p>`
      );
    } catch {
      setError("Could not insert image into editor.");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleInsertTable = () => {
    const rows = Math.min(12, Math.max(2, Number(tableRows) || 3));
    const cols = Math.min(8, Math.max(1, Number(tableCols) || 3));

    const headerCells = Array.from({ length: cols }, (_, c) => {
      return `<th style="border:1px solid #cbd5e1;padding:10px 12px;background:#f8fafc;font-weight:700;text-align:left;">Heading ${c + 1}</th>`;
    }).join("");

    const bodyRows = Array.from({ length: rows - 1 }, (_, r) => {
      const tds = Array.from({ length: cols }, (_, c) => {
        return `<td style="border:1px solid #cbd5e1;padding:10px 12px;">Row ${r + 1}, Col ${c + 1}</td>`;
      }).join("");
      return `<tr>${tds}</tr>`;
    }).join("");

    const tableHtml = `<table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px;"><thead><tr>${headerCells}</tr></thead><tbody>${bodyRows}</tbody></table><p><br></p>`;
    insertHtmlAtCursor(tableHtml);
    setShowTableBox(false);
  };

  const handleInsertLink = () => {
    const cleanUrl = linkUrl.trim();
    if (!cleanUrl || cleanUrl === "https://") return;
    const text = linkLabel.trim() || cleanUrl;
    insertHtmlAtCursor(
      `<a href="${cleanUrl}" target="_blank" rel="noopener noreferrer" style="color:#2563eb;text-decoration:underline;font-weight:600;">${text}</a>`
    );
    setLinkUrl("https://");
    setLinkLabel("");
    setShowLinkBox(false);
  };

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyTitle(val));
    }
  };

  const handlePublish = async () => {
    setError("");
    const currentHtml =
      mode === "editor" && editorRef.current
        ? editorRef.current.innerHTML
        : contentHtml;

    if (!title.trim()) {
      setError("Please enter an Article Title before publishing.");
      return;
    }

    const strippedPlain = currentHtml.replace(/<[^>]+>/g, "").trim();
    const hasImg = /<img\b/i.test(currentHtml);
    if (!strippedPlain && !hasImg) {
      setError("Please write your blog post content in the MS Word editor.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        slug: sanitizeManualSlug(slug).trim() || slugifyTitle(title),
        excerpt: excerpt.trim(),
        category: category.trim() || "Digital Marketing",
        readTime: readTime.trim() || estimateReadTime(currentHtml),
        date:
          date.trim() ||
          new Date().toLocaleDateString("en-US", {
            month: "long",
            day: "numeric",
            year: "numeric",
          }),
        featured,
        img: coverImg.trim(),
        content: currentHtml,
        keywords: tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        author_name: authorName.trim(),
        is_published: status === "published",
      };

      const endpoint = isEditing
        ? `/admin/blogs/${editingBlog!._id}`
        : "/admin/blogs";
      const method = isEditing ? "PUT" : "POST";

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 20000);
      let res: Response;
      try {
        res = await apiRequest(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
      }
      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (res.status === 404) {
        setError(
          "Backend blog API (/admin/blogs) not found (404). Please restart your backend server so the new blog routes load."
        );
        return;
      }
      if (!res.ok || !data?.success) {
        setError(data?.message || `Failed to publish blog (HTTP ${res.status}).`);
        return;
      }
      onSaved();
    } catch (err) {
      console.error("Publish blog error:", err);
      setError("Could not reach backend server. Make sure backend is running and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="rounded-[32px] bg-[#F7F4ED] p-3 sm:p-5 border border-[#EAE2D3] shadow-xs space-y-5">
      {/* Warm Editorial Reference Banner (Peach -> Buttercream -> Cream) */}
      <div className="rounded-[26px] bg-gradient-to-r from-[#FBBBA4] via-[#FCE4B4] to-[#FAF7F0] p-5 sm:p-7 text-[#18181B] border border-[#EAE2D3] shadow-2xs relative overflow-hidden">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/30 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181B] text-white text-[10px] font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#EC864A]" />
              RizeWorld Institute Portal
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#18181B]">
              Institute Blog Studio
            </h1>
            <p className="text-xs sm:text-sm text-[#44403C] leading-relaxed font-medium">
              Create, format, and publish SEO-ready educational articles, course guides, student stories, and institute updates with rich typography and image support.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 self-start sm:self-center px-4 py-2.5 rounded-full bg-white hover:bg-[#FAF8F4] border border-[#E5DDD0] text-[#18181B] text-xs font-bold shadow-2xs transition-colors cursor-pointer shrink-0"
          >
            <RiArrowLeftLine className="w-4 h-4" />
            <span>Back to All Blogs</span>
          </button>
        </div>
      </div>

      {/* Mode Switch & Publish Action Bar */}
      <div className="bg-white rounded-[22px] border border-[#EAE2D3] shadow-2xs px-3.5 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 bg-[#F2ECE0] p-1 rounded-full">
          <button
            type="button"
            onClick={() => setMode("editor")}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
              mode === "editor"
                ? "bg-[#18181B] text-white shadow-2xs"
                : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            <RiEdit2Fill className="w-3.5 h-3.5" />
            <span>MS Word Editor</span>
          </button>
          <button
            type="button"
            onClick={() => {
              syncFromEditor();
              setMode("preview");
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider cursor-pointer transition-all ${
              mode === "preview"
                ? "bg-[#18181B] text-white shadow-2xs"
                : "text-[#57534E] hover:text-[#18181B]"
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Reader Preview</span>
          </button>
        </div>

        <button
          type="button"
          disabled={submitting || uploadingImage}
          onClick={handlePublish}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#EC864A] hover:bg-[#DF7438] text-white text-xs font-extrabold uppercase tracking-wider shadow-sm shadow-[#EC864A]/25 cursor-pointer transition-all disabled:opacity-60"
        >
          <RiSendPlaneFill className="w-4 h-4" />
          <span>
            {submitting
              ? "Saving..."
              : isEditing
              ? "Update Article"
              : status === "published"
              ? "Publish Article"
              : "Save Draft"}
          </span>
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT COLUMN (Title + MS Word Editor / Preview) */}
        <div className="lg:col-span-8 space-y-5">
          {mode === "editor" ? (
            <>
              {/* Title & Subheading Card */}
              <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-[#EAE2D3] shadow-2xs space-y-4">
                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#57534E] mb-2">
                    Article Title *
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Enter powerful blog title here..."
                    className="w-full px-4 py-3 text-base font-semibold text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:ring-2 focus:ring-[#EC864A]/25 focus:border-[#EC864A] placeholder:text-[#9A9287]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase tracking-wider text-[#57534E] mb-2">
                    Subheading / Brief Summary
                  </label>
                  <input
                    type="text"
                    value={excerpt}
                    onChange={(e) => setExcerpt(e.target.value)}
                    placeholder="Brief excerpt or sub-headline..."
                    className="w-full px-4 py-2.5 text-sm text-[#44403C] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:ring-2 focus:ring-[#EC864A]/25 focus:border-[#EC864A] placeholder:text-[#9A9287]"
                  />
                </div>
              </div>

              {/* MS Word Style Content Editor Card */}
              <div className="bg-white rounded-[26px] p-5 sm:p-6 border border-[#EAE2D3] shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#18181B]">
                    <span className="w-6 h-6 rounded-full bg-[#FCE4B4] text-[#18181B] flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5 text-[#EC864A]" />
                    </span>
                    <span>MS Word Style Content Editor</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      ref={inlineImageInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleInlineImageSelect}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        saveSelection();
                        inlineImageInputRef.current?.click();
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FBBBA4]/45 hover:bg-[#FBBBA4]/70 text-[#18181B] border border-[#FBBBA4] text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      <RiImageAddFill className="w-3.5 h-3.5 text-[#18181B]" />
                      <span>{uploadingImage ? "Uploading..." : "Insert Image"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveSelection();
                        setShowTableBox((prev) => !prev);
                        setShowLinkBox(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FCE4B4]/60 hover:bg-[#FCE4B4] text-[#18181B] border border-[#F3D393] text-[11px] font-bold cursor-pointer transition-colors"
                    >
                      <RiTable2 className="w-3.5 h-3.5 text-[#18181B]" />
                      <span>Insert Table</span>
                    </button>
                  </div>
                </div>

                {/* MS Word Ribbon Row 1: Font, Size, Headings, Clear Format */}
                <div className="bg-[#FAF8F4] border border-[#EAE2D3] rounded-2xl p-2 flex flex-wrap items-center gap-2">
                  <select
                    value={fontFamily}
                    onChange={(e) => {
                      setFontFamily(e.target.value);
                      runExec("fontName", e.target.value);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DDD0] text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#EC864A] cursor-pointer"
                    title="Font Family"
                  >
                    {FONT_FAMILIES.map((f) => (
                      <option key={f.label} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={fontSize}
                    onChange={(e) => applyFontSizePx(e.target.value)}
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#E5DDD0] text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#EC864A] cursor-pointer"
                    title="Font Size"
                  >
                    {FONT_SIZES.map((s) => (
                      <option key={s.value} value={s.value}>
                        {s.label}
                      </option>
                    ))}
                  </select>

                  <div className="h-5 w-px bg-[#E5DDD0] mx-0.5 hidden sm:block" />

                  <div className="flex items-center gap-1">
                    {(["P", "H1", "H2", "H3"] as const).map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => applyBlockTag(tag)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                          activeBlock === tag
                            ? "bg-[#18181B] text-white shadow-2xs"
                            : "bg-white border border-[#E5DDD0] text-[#44403C] hover:bg-[#F2ECE0]"
                        }`}
                        title={tag === "P" ? "Normal Paragraph" : `Heading ${tag.slice(1)}`}
                      >
                        {tag}
                      </button>
                    ))}

                    <button
                      type="button"
                      onClick={() => runExec("removeFormat")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#57534E] hover:bg-[#F2ECE0] cursor-pointer"
                      title="Clear Formatting"
                    >
                      <RiFormatClear className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* MS Word Ribbon Row 2: B I U S, Align, Lists, Table/Image/Link/Line, Text & Highlight Colors */}
                <div className="bg-[#FAF8F4] border border-[#EAE2D3] rounded-2xl p-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => runExec("bold")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Bold"
                    >
                      <RiBold className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("italic")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Italic"
                    >
                      <RiItalic className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("underline")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Underline"
                    >
                      <RiUnderline className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("strikeThrough")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Strikethrough"
                    >
                      <RiStrikethrough className="w-3.5 h-3.5" />
                    </button>

                    <div className="h-5 w-px bg-[#E5DDD0] mx-1" />

                    <button
                      type="button"
                      onClick={() => runExec("justifyLeft")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Align Left"
                    >
                      <RiAlignLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("justifyCenter")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Align Center"
                    >
                      <RiAlignCenter className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("justifyRight")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Align Right"
                    >
                      <RiAlignRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("justifyFull")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Justify"
                    >
                      <RiAlignJustify className="w-3.5 h-3.5" />
                    </button>

                    <div className="h-5 w-px bg-[#E5DDD0] mx-1" />

                    <button
                      type="button"
                      onClick={() => runExec("insertUnorderedList")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Bullet List"
                    >
                      <RiListUnordered className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("insertOrderedList")}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Numbered List"
                    >
                      <RiListOrdered className="w-3.5 h-3.5" />
                    </button>

                    <div className="h-5 w-px bg-[#E5DDD0] mx-1" />

                    <button
                      type="button"
                      onClick={() => {
                        saveSelection();
                        setShowTableBox((prev) => !prev);
                        setShowLinkBox(false);
                      }}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Insert Table"
                    >
                      <RiTable2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveSelection();
                        inlineImageInputRef.current?.click();
                      }}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#EC864A] hover:bg-[#FBBBA4]/40 cursor-pointer"
                      title="Insert Image"
                    >
                      <RiImageAddFill className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        saveSelection();
                        setShowLinkBox((prev) => !prev);
                        setShowTableBox(false);
                      }}
                      className="p-1.5 rounded-lg bg-white border border-[#E5DDD0] text-[#18181B] hover:bg-[#FCE4B4]/60 cursor-pointer"
                      title="Insert Link"
                    >
                      <RiLinkM className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => runExec("insertHorizontalRule")}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white border border-[#E5DDD0] text-[#44403C] hover:bg-[#F2ECE0] text-[11px] font-semibold cursor-pointer"
                      title="Insert Divider Line"
                    >
                      <RiSeparator className="w-3.5 h-3.5" />
                      <span>Line</span>
                    </button>
                  </div>

                  {/* Text Color & Highlight Swatches */}
                  <div className="flex flex-wrap items-center gap-3 pl-1">
                    <div className="flex items-center gap-1">
                      <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#78716C] mr-0.5">
                        <RiPaintFill className="w-3 h-3" /> Text:
                      </span>
                      {TEXT_COLORS.map((c) => (
                        <button
                          key={c.value}
                          type="button"
                          onClick={() => runExec("foreColor", c.value)}
                          style={{ backgroundColor: c.value }}
                          className="w-3.5 h-3.5 rounded-full border border-black/15 hover:scale-125 transition-transform cursor-pointer"
                          title={`Text Color: ${c.label}`}
                        />
                      ))}
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold text-[#78716C] mr-0.5">
                        Highlight:
                      </span>
                      {HIGHLIGHT_COLORS.map((h) => (
                        <button
                          key={h.value}
                          type="button"
                          onClick={() => runExec("hiliteColor", h.value)}
                          style={{
                            backgroundColor: h.value === "transparent" ? "#ffffff" : h.value,
                          }}
                          className="w-3.5 h-3.5 rounded-sm border border-[#D6CEC0] hover:scale-125 transition-transform cursor-pointer"
                          title={`Highlight: ${h.label}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                {/* Inline Link Box */}
                {showLinkBox && (
                  <div className="p-3 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0] flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={linkLabel}
                      onChange={(e) => setLinkLabel(e.target.value)}
                      placeholder="Link text (e.g. Join Master Course)"
                      className="flex-1 min-w-[160px] px-3 py-1.5 text-xs bg-white rounded-xl border border-[#E5DDD0] focus:outline-none focus:border-[#EC864A]"
                    />
                    <input
                      type="url"
                      value={linkUrl}
                      onChange={(e) => setLinkUrl(e.target.value)}
                      placeholder="https://rizeworldinstitute.in/courses"
                      className="flex-1 min-w-[180px] px-3 py-1.5 text-xs bg-white rounded-xl border border-[#E5DDD0] focus:outline-none focus:border-[#EC864A]"
                    />
                    <button
                      type="button"
                      onClick={handleInsertLink}
                      className="px-3.5 py-1.5 rounded-full bg-[#EC864A] text-white text-xs font-bold cursor-pointer hover:bg-[#DF7438]"
                    >
                      Insert Link
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowLinkBox(false)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E5DDD0] text-xs font-semibold text-[#57534E] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Inline Table Box */}
                {showTableBox && (
                  <div className="p-3 rounded-2xl bg-[#FAF8F4] border border-[#E5DDD0] flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                      <span>Rows:</span>
                      <input
                        type="number"
                        min={2}
                        max={12}
                        value={tableRows}
                        onChange={(e) => setTableRows(Number(e.target.value))}
                        className="w-16 px-2 py-1 rounded-lg bg-white border border-[#E5DDD0] text-xs"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#18181B]">
                      <span>Columns:</span>
                      <input
                        type="number"
                        min={1}
                        max={8}
                        value={tableCols}
                        onChange={(e) => setTableCols(Number(e.target.value))}
                        className="w-16 px-2 py-1 rounded-lg bg-white border border-[#E5DDD0] text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleInsertTable}
                      className="px-3.5 py-1.5 rounded-full bg-[#18181B] text-white text-xs font-bold cursor-pointer hover:bg-black"
                    >
                      Add Table
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTableBox(false)}
                      className="px-3 py-1.5 rounded-full bg-white border border-[#E5DDD0] text-xs font-semibold text-[#57534E] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}

                {/* Live MS Word Document Area */}
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onInput={syncFromEditor}
                  onKeyUp={saveSelection}
                  onMouseUp={saveSelection}
                  onBlur={saveSelection}
                  data-placeholder="Write your engaging blog post here..."
                  className="msword-editor w-full min-h-[420px] rounded-2xl border border-[#EAE2D3] bg-white p-5 sm:p-6 text-[15px] text-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#EC864A]/20 focus:border-[#EC864A]/60"
                />
              </div>
            </>
          ) : (
            /* READER PREVIEW CARD */
            <div className="bg-white rounded-[26px] p-6 sm:p-8 border border-[#EAE2D3] shadow-2xs space-y-6">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <span className="px-3 py-1 rounded-full bg-[#FCE4B4] text-[#18181B] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                  <Tag className="w-3 h-3" /> {category}
                </span>
                <span className="text-[#78716C] font-medium inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {readTime}
                </span>
                <span className="text-[#78716C] font-medium inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> {date || "Today"}
                </span>
                {authorName && (
                  <span className="text-[#18181B] font-semibold inline-flex items-center gap-1 bg-[#FAF8F4] px-2.5 py-0.5 rounded-full border border-[#EAE2D3]">
                    <User className="w-3 h-3 text-[#EC864A]" /> Written by {authorName}
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#18181B] leading-tight">
                {title || "Untitled Blog Article"}
              </h1>

              {excerpt && (
                <p className="text-base text-[#57534E] leading-relaxed font-medium">
                  {excerpt}
                </p>
              )}

              {coverImg && (
                <div className="rounded-2xl overflow-hidden border border-[#EAE2D3] bg-[#FAF8F4]">
                  <img
                    src={resolveBlogImageUrl(coverImg)}
                    alt={title || "Cover preview"}
                    className="w-full max-h-[420px] object-cover"
                  />
                </div>
              )}

              <div
                className="msword-editor text-[#292524] border-t border-[#EAE2D3] pt-6"
                dangerouslySetInnerHTML={{
                  __html:
                    contentHtml ||
                    '<p class="text-[#78716C] italic">No article content written yet.</p>',
                }}
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN (Cover Feature Image + Publishing Settings) */}
        <div className="lg:col-span-4 space-y-5">
          {/* COVER FEATURE IMAGE CARD */}
          <div className="bg-white rounded-[26px] p-5 border border-[#EAE2D3] shadow-2xs space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#18181B]">
              <span className="w-6 h-6 rounded-full bg-[#FBBBA4]/60 text-[#18181B] flex items-center justify-center">
                <Photo className="w-3.5 h-3.5" />
              </span>
              <span>Cover Feature Image</span>
            </div>

            {coverImg ? (
              <div className="space-y-2.5">
                <div className="relative rounded-2xl overflow-hidden border border-[#EAE2D3] bg-[#FAF8F4] aspect-[16/10]">
                  <img
                    src={resolveBlogImageUrl(coverImg)}
                    alt={title || "Cover feature"}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full bg-[#EC864A] hover:bg-[#DF7438] text-white text-xs font-bold cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingImage ? "Uploading..." : "Change File"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverImageSelect}
                      className="hidden"
                      disabled={uploadingImage}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setCoverImg("")}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-[#DDD4C3] hover:border-[#EC864A] transition-colors p-6 text-center bg-[#FAF8F4] space-y-2.5">
                <div className="w-10 h-10 rounded-full bg-[#FCE4B4] text-[#18181B] flex items-center justify-center mx-auto">
                  <Upload className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-[#18181B]">
                    Upload Header Image
                  </p>
                  <p className="text-[11px] text-[#78716C] mt-0.5">
                    JPEG or PNG up to 12MB
                  </p>
                </div>
                <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#EC864A] hover:bg-[#DF7438] text-white text-xs font-bold cursor-pointer shadow-xs transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingImage ? "Uploading..." : "Choose File"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/jpg,image/png,image/webp"
                    onChange={handleCoverImageSelect}
                    className="hidden"
                    disabled={uploadingImage}
                  />
                </label>
              </div>
            )}

            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowCoverUrlInput((prev) => !prev)}
                className="text-[11px] font-semibold text-[#EC864A] hover:underline cursor-pointer"
              >
                {showCoverUrlInput ? "Hide Image URL input" : "Or paste an image URL"}
              </button>
              {showCoverUrlInput && (
                <div className="flex items-center gap-1.5 mt-2">
                  <input
                    type="url"
                    value={coverUrlInput}
                    onChange={(e) => setCoverUrlInput(e.target.value)}
                    placeholder="https://example.com/cover.jpg"
                    className="flex-1 px-3 py-1.5 text-xs rounded-full border border-[#E5DDD0] bg-[#FAF8F4] focus:outline-none focus:border-[#EC864A]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (coverUrlInput.trim()) {
                        setCoverImg(coverUrlInput.trim());
                        setShowCoverUrlInput(false);
                      }
                    }}
                    className="px-3.5 py-1.5 rounded-full bg-[#18181B] text-white text-xs font-semibold cursor-pointer"
                  >
                    Set
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* PUBLISHING SETTINGS CARD */}
          <div className="bg-white rounded-[26px] p-5 border border-[#EAE2D3] shadow-2xs space-y-4">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#18181B]">
              <span className="w-6 h-6 rounded-full bg-[#FCE4B4] text-[#18181B] flex items-center justify-center">
                <Settings className="w-3.5 h-3.5" />
              </span>
              <span>Publishing Settings</span>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                Category
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Digital Marketing, SEO, AI Tools..."
                className="w-full px-3.5 py-2.5 text-sm font-medium text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A] placeholder:text-[#9A9287]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                Status
              </label>
              <select
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value === "draft" ? "draft" : "published")
                }
                className="w-full px-3.5 py-2.5 text-sm font-medium text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A]"
              >
                <option value="published">Published (Public)</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                Tags (Comma Separated)
              </label>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Marketing, Growth, Tips"
                className="w-full px-3.5 py-2.5 text-sm text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A] placeholder:text-[#9A9287]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                URL Slug (Sitemap Auto-Sync)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(sanitizeManualSlug(e.target.value));
                }}
                onBlur={() => setSlug((prev) => sanitizeManualSlug(prev).trim())}
                placeholder="your-blog-url-slug"
                className="w-full px-3.5 py-2 text-xs font-mono text-[#18181B] rounded-xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A]"
              />
              <p className="text-[10px] text-[#78716C] mt-1 truncate">
                https://rizeworldinstitute.in/blog/{sanitizeManualSlug(slug).trim() || "your-blog-slug"}
              </p>
              <p className="text-[10px] text-[#9A9287] mt-0.5">
                Supports lowercase letters, numbers, hyphens (-), underscores (_), and @.
              </p>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                Written By (Author Name)
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Enter writer's name..."
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm font-medium text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A] placeholder:text-[#9A9287]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1.5">
                Publish Date (Date, Month &amp; Year)
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#78716C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateInputValue}
                  onChange={(e) => {
                    const iso = e.target.value;
                    setDateInputValue(iso);
                    if (iso) {
                      setDate(formatReadableBlogDate(iso));
                    }
                  }}
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm font-medium text-[#18181B] rounded-2xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A]"
                />
              </div>
              {(() => {
                const parts = getDatePartsBreakdown(date);
                if (!parts) return null;
                return (
                  <p className="text-[10px] text-[#78716C] mt-1 font-medium">
                    Date: <span className="font-bold text-[#18181B]">{parts.day}</span> · Month:{" "}
                    <span className="font-bold text-[#18181B]">{parts.month}</span> · Year:{" "}
                    <span className="font-bold text-[#18181B]">{parts.year}</span>
                  </p>
                );
              })()}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1">
                  Read Time
                </label>
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs text-[#18181B] rounded-xl bg-[#FAF8F4] border border-[#EAE2D3] focus:outline-none focus:border-[#EC864A]"
                />
              </div>

              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-[#78716C] mb-1">
                  Featured
                </label>
                <button
                  type="button"
                  onClick={() => setFeatured((prev) => !prev)}
                  className={`w-full px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors ${
                    featured
                      ? "bg-[#EC864A] text-white"
                      : "bg-[#FAF8F4] border border-[#EAE2D3] text-[#44403C] hover:bg-[#F2ECE0]"
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{featured ? "Yes" : "Normal"}</span>
                </button>
              </div>
            </div>
          </div>

          {/* SITEMAP & LIVE URL CARD */}
          {(() => {
            const activeSlug = sanitizeManualSlug(slug).trim() || slugifyTitle(title) || "your-blog-slug";
            const canonicalLoc = `https://rizeworldinstitute.in/blog/${activeSlug}`;
            const openUrl = `${WEBSITE_ORIGIN}/blog/${activeSlug}`;
            const lastmodIso =
              dateInputValue ||
              toInputDateValue(editingBlog?.updated_at || editingBlog?.created_at || date);
            const cleanCover = coverImg.trim();
            const hasXmlImage = /^https?:\/\//i.test(cleanCover) || cleanCover.startsWith("/");
            const xmlImageLoc = hasXmlImage
              ? encodeURI(
                  cleanCover.startsWith("http")
                    ? cleanCover
                    : `https://rizeworldinstitute.in${cleanCover}`
                )
              : "";
            const escapeXml = (str: string) =>
              str
                .replace(/&/g, "&amp;")
                .replace(/</g, "&lt;")
                .replace(/>/g, "&gt;")
                .replace(/"/g, "&quot;")
                .replace(/'/g, "&apos;");
            const xmlEntry = `<url>\n  <loc>${escapeXml(canonicalLoc)}</loc>\n  <lastmod>${lastmodIso}</lastmod>\n  <changefreq>monthly</changefreq>\n  <priority>0.8</priority>${
              xmlImageLoc
                ? `\n  <image:image>\n    <image:loc>${escapeXml(xmlImageLoc)}</image:loc>\n    <image:title>${escapeXml(title.trim() || "Blog Cover")}</image:title>\n  </image:image>`
                : ""
            }\n</url>`;

            const handleCopyText = async (text: string, key: "url" | "xml") => {
              try {
                await navigator.clipboard.writeText(text);
                setCopiedKey(key);
                setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
              } catch {
                // Fallback ignored
              }
            };

            return (
              <div className="bg-white rounded-[26px] p-5 border border-[#EAE2D3] shadow-2xs space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#18181B]">
                    <span className="w-6 h-6 rounded-full bg-[#FBBBA4]/70 text-[#18181B] flex items-center justify-center">
                      <Globe className="w-3.5 h-3.5" />
                    </span>
                    <span>Sitemap &amp; Blog URL</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      status === "published"
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-amber-50 text-amber-700 border border-amber-200"
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        status === "published" ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    {status === "published" ? "In Sitemap" : "Draft (Hidden)"}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#78716C]">
                      Blog Sitemap URL (&lt;loc&gt;)
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopyText(canonicalLoc, "url")}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-[10px] font-bold text-[#18181B] cursor-pointer"
                      >
                        {copiedKey === "url" ? (
                          <Check className="w-2.5 h-2.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-2.5 h-2.5" />
                        )}
                        <span>{copiedKey === "url" ? "Copied" : "Copy"}</span>
                      </button>
                      {status === "published" && (
                        <a
                          href={openUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-[10px] font-bold text-[#18181B]"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="px-3 py-2 rounded-xl bg-[#FAF8F4] border border-[#EAE2D3] text-[11px] font-mono text-[#18181B] break-all select-all">
                    {canonicalLoc}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#78716C]">
                      Sitemap XML Entry
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyText(xmlEntry, "xml")}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-[10px] font-bold text-[#18181B] cursor-pointer"
                    >
                      {copiedKey === "xml" ? (
                        <Check className="w-2.5 h-2.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-2.5 h-2.5" />
                      )}
                      <span>{copiedKey === "xml" ? "Copied" : "Copy XML"}</span>
                    </button>
                  </div>
                  <pre className="p-2.5 rounded-xl bg-[#18181B] text-[#FCE4B4] text-[10px] font-mono overflow-x-auto leading-relaxed">
                    {xmlEntry}
                  </pre>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-0.5">
                  <a
                    href={`${WEBSITE_ORIGIN}/sitemap.xml`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-[11px] font-bold text-[#18181B]"
                  >
                    <Globe className="w-3 h-3 text-[#EC864A]" />
                    <span>/sitemap.xml</span>
                    <ExternalLink className="w-2.5 h-2.5 text-[#78716C]" />
                  </a>
                  <a
                    href={`${WEBSITE_ORIGIN}/blog/sitemap.xml`}
                    target="_blank"
                    rel="noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-[11px] font-bold text-[#18181B]"
                  >
                    <Globe className="w-3 h-3 text-[#EC864A]" />
                    <span>/blog/sitemap.xml</span>
                    <ExternalLink className="w-2.5 h-2.5 text-[#78716C]" />
                  </a>
                </div>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}

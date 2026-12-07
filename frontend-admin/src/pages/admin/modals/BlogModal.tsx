import { useState, useEffect, useRef } from "react";
import {
  HiXMark as X,
  HiPhoto as Photo,
  HiTrash as Trash2,
  HiExclamationCircle as AlertCircle,
  HiEye as Eye,
  HiLink as LinkIcon,
  HiClock as Clock,
  HiStar as Star,
  HiGlobeAlt as Globe,
  HiCheckCircle as CheckCircle,
  HiCodeBracket as Code,
  HiSparkles as Sparkles,
} from "react-icons/hi2";
import { RiEdit2Fill as Edit2 } from "react-icons/ri";
import { BlogPostItem } from "../types";
import { apiRequest } from "../../../utils/api";

interface BlogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editingBlog?: BlogPostItem | null;
}

const BLOG_CATEGORIES = [
  "AI & Tools",
  "Marketing",
  "Web Development",
  "Design",
  "SEO",
  "Career Tips",
];

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function estimateReadTime(htmlOrText: string): string {
  const plain = htmlOrText.replace(/<[^>]+>/g, " ").trim();
  const words = plain ? plain.split(/\s+/).length : 0;
  const mins = Math.max(1, Math.ceil(words / 180));
  return `${mins} min read`;
}

function formatPlainTextToHtml(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  // If user already used block HTML tags, preserve them as-is
  if (/<\s*(h[1-6]|p|ul|ol|div|table|blockquote|section)\b/i.test(trimmed)) {
    return trimmed;
  }
  return trimmed
    .split(/\n{2,}/)
    .map((para) => `<p>${para.trim().replace(/\n/g, "<br />")}</p>`)
    .join("\n\n");
}

function optimizeBlogCoverImage(
  file: File
): Promise<{ dataUrl: string; blob: Blob | null }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 1200;
        const maxH = 760;
        let width = img.naturalWidth;
        let height = img.naturalHeight;

        const scale = Math.min(1, maxW / width, maxH / height);
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
        canvas.toBlob(
          (blob) => resolve({ dataUrl, blob }),
          "image/jpeg",
          0.85
        );
      };
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = String(reader.result || "");
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function BlogModal({
  isOpen,
  onClose,
  onSuccess,
  editingBlog,
}: BlogModalProps) {
  const isEditing = Boolean(editingBlog);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [excerpt, setExcerpt] = useState("");
  const [category, setCategory] = useState("AI & Tools");
  const [readTime, setReadTime] = useState("5 min read");
  const [date, setDate] = useState("");
  const [img, setImg] = useState("");
  const [imgUrlInput, setImgUrlInput] = useState("");
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [content, setContent] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [featured, setFeatured] = useState(false);
  const [isPublished, setIsPublished] = useState(true);
  const [editorMode, setEditorMode] = useState<"write" | "preview">("write");
  const [imageUploading, setImageUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const contentTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingBlog) {
      setTitle(editingBlog.title || "");
      setSlug(editingBlog.slug || "");
      setSlugTouched(true);
      setExcerpt(editingBlog.excerpt || "");
      setCategory(editingBlog.category || "AI & Tools");
      setReadTime(editingBlog.readTime || "5 min read");
      setDate(editingBlog.date || "");
      setImg(editingBlog.img || "");
      setImgUrlInput(editingBlog.img?.startsWith("http") ? editingBlog.img : "");
      setContent(editingBlog.content || "");
      setKeywordsText((editingBlog.keywords || []).join(", "));
      setFeatured(Boolean(editingBlog.featured));
      setIsPublished(editingBlog.is_published !== false);
    } else {
      const todayLabel = new Date().toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      });
      setTitle("");
      setSlug("");
      setSlugTouched(false);
      setExcerpt("");
      setCategory("AI & Tools");
      setReadTime("5 min read");
      setDate(todayLabel);
      setImg("");
      setImgUrlInput("");
      setContent("");
      setKeywordsText("");
      setFeatured(false);
      setIsPublished(true);
    }
    setShowUrlInput(false);
    setEditorMode("write");
    setError("");
  }, [isOpen, editingBlog]);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!slugTouched) {
      setSlug(slugifyTitle(val));
    }
  };

  const handleContentChange = (val: string) => {
    setContent(val);
    if (!isEditing && val.trim()) {
      setReadTime(estimateReadTime(val));
    }
  };

  const insertSnippet = (before: string, after = "", placeholder = "") => {
    const el = contentTextareaRef.current;
    if (!el) {
      handleContentChange(`${content}${content ? "\n" : ""}${before}${placeholder}${after}`);
      return;
    }
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const nextValue =
      content.slice(0, start) + before + selected + after + content.slice(end);
    handleContentChange(nextValue);

    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (
      !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
        file.type
      )
    ) {
      setError("Please select a JPG, PNG, or WebP cover image.");
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      setError("Cover image must be smaller than 12 MB.");
      return;
    }

    setError("");
    setImageUploading(true);
    try {
      const { dataUrl, blob } = await optimizeBlogCoverImage(file);
      if (blob) {
        const formData = new FormData();
        formData.append("image", blob, "blog-cover.jpg");
        try {
          const uploadRes = await apiRequest("/admin/blogs/upload-image", {
            method: "POST",
            body: formData,
          });
          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            if (uploadData.success && uploadData.url) {
              setImg(uploadData.url);
              return;
            }
          }
        } catch {
          // Fall back seamlessly to compressed data URL stored in MongoDB
        }
      }
      setImg(dataUrl);
    } catch {
      setError("Could not process the selected image. Please try another photo.");
    } finally {
      setImageUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Blog title is required.");
      return;
    }

    const preparedContent = formatPlainTextToHtml(content);
    if (!preparedContent) {
      setError("Please write the blog content.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slugifyTitle(slug || title),
        excerpt: excerpt.trim(),
        category: category.trim() || "AI & Tools",
        readTime: readTime.trim() || estimateReadTime(preparedContent),
        date: date.trim(),
        featured,
        img: img.trim(),
        content: preparedContent,
        keywords: keywordsText
          .split(",")
          .map((k) => k.trim())
          .filter(Boolean),
        is_published: isPublished,
      };

      const endpoint = isEditing
        ? `/admin/blogs/${editingBlog!._id}`
        : "/admin/blogs";
      const method = isEditing ? "PUT" : "POST";

      const res = await apiRequest(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || "Failed to save blog post.");
        return;
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Save blog error:", err);
      setError("Network error while saving blog post.");
    } finally {
      setSubmitting(false);
    }
  };

  const previewHtml = formatPlainTextToHtml(content);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-3 sm:p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden border border-gray-200">
        {/* Header */}
        <div className="bg-[#141414] px-6 py-4 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF6B00]/20 border border-[#FF6B00]/40 flex items-center justify-center text-[#FF6B00]">
              <Edit2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-tight">
                {isEditing ? "Edit Blog Post" : "Create & Publish New Blog"}
              </h2>
              <p className="text-xs text-gray-400">
                Saves to MongoDB &amp; updates website + sitemap.xml automatically
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-gray-300 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Cover Image Upload */}
          <div className="p-3.5 rounded-2xl bg-gray-50 border border-gray-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <label
                className="relative w-full sm:w-44 h-28 rounded-xl overflow-hidden bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-dashed border-orange-300 hover:border-[#FF6B00] flex flex-col items-center justify-center shrink-0 cursor-pointer group transition-colors"
                title="Upload blog cover image"
              >
                {img ? (
                  <img
                    src={img}
                    alt={title || "Blog cover"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <>
                    <Photo className="w-7 h-7 text-[#FF6B00] group-hover:scale-110 transition-transform" />
                    <span className="text-[11px] font-semibold text-gray-600 mt-1">
                      Upload Cover Image
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/webp"
                  onChange={handleImageSelect}
                  className="hidden"
                  disabled={imageUploading}
                />
              </label>

              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-gray-600">
                    Blog Cover Image
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    Recommended 1200×760 (JPG, PNG, WebP). Saved cleanly in database.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FF6B00] hover:bg-[#e56000] text-white text-[11px] font-semibold cursor-pointer transition-colors">
                    <Photo className="w-3.5 h-3.5" />
                    <span>
                      {imageUploading
                        ? "Optimizing..."
                        : img
                        ? "Change Image"
                        : "Upload Image"}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp"
                      onChange={handleImageSelect}
                      className="hidden"
                      disabled={imageUploading}
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => setShowUrlInput((prev) => !prev)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-gray-200 text-gray-700 hover:bg-gray-100 text-[11px] font-semibold cursor-pointer transition-colors"
                  >
                    <LinkIcon className="w-3.5 h-3.5" />
                    <span>Image URL</span>
                  </button>

                  {img && (
                    <button
                      type="button"
                      onClick={() => {
                        setImg("");
                        setImgUrlInput("");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-red-200 text-red-600 hover:bg-red-50 text-[11px] font-semibold cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>

                {showUrlInput && (
                  <div className="flex items-center gap-2 pt-1">
                    <input
                      type="url"
                      value={imgUrlInput}
                      onChange={(e) => setImgUrlInput(e.target.value)}
                      placeholder="https://example.com/blog-cover.jpg"
                      className="flex-1 px-3 py-1.5 text-xs bg-white rounded-lg border border-gray-200 focus:outline-none focus:border-[#FF6B00]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (imgUrlInput.trim()) {
                          setImg(imgUrlInput.trim());
                          setShowUrlInput(false);
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-xs font-semibold cursor-pointer hover:bg-black"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Title & Slug */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Blog Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="e.g. Top 10 AI Tools for Digital Marketers in 2026"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                URL Slug (Auto-generated)
              </label>
              <input
                type="text"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(slugifyTitle(e.target.value));
                }}
                placeholder="top-10-ai-tools-for-digital-marketers"
                className="w-full px-3.5 py-2.5 text-sm font-mono rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              />
              <p className="text-[10px] text-gray-400 mt-1 truncate">
                URL: https://rizeworldinstitute.in/blog/{slug || "your-blog-slug"}
              </p>
            </div>
          </div>

          {/* Category + Read Time + Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 text-sm rounded-xl border border-gray-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Read Time
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={readTime}
                  onChange={(e) => setReadTime(e.target.value)}
                  placeholder="5 min read"
                  className="w-full pl-9 pr-3 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
                Publish Date
              </label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="December 7, 2026"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
              />
            </div>
          </div>

          {/* Short Excerpt */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              Short Excerpt / SEO Description
            </label>
            <textarea
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Write a 1-2 line summary shown on blog cards and Google search results..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
            />
          </div>

          {/* Rich Content Editor */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500">
                Blog Content *
              </label>
              <div className="inline-flex items-center bg-gray-100 p-0.5 rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() => setEditorMode("write")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                    editorMode === "write"
                      ? "bg-white text-gray-900 shadow-2xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Write</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEditorMode("preview")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold cursor-pointer transition-colors ${
                    editorMode === "preview"
                      ? "bg-white text-gray-900 shadow-2xs"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
              </div>
            </div>

            {editorMode === "write" ? (
              <div className="rounded-xl border border-gray-200 overflow-hidden focus-within:ring-2 focus-within:ring-[#FF6B00]/25 focus-within:border-[#FF6B00]">
                {/* Formatting Toolbar */}
                <div className="flex flex-wrap items-center gap-1 px-2.5 py-2 bg-gray-50 border-b border-gray-200">
                  <button
                    type="button"
                    onClick={() => insertSnippet("<h2>", "</h2>\n", "Section Heading")}
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    H2
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet("<h3>", "</h3>\n", "Subheading")}
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    H3
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet("<p>", "</p>\n", "Write paragraph text here...")}
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-semibold text-gray-700 cursor-pointer"
                  >
                    Paragraph
                  </button>
                  <button
                    type="button"
                    onClick={() => insertSnippet("<strong>", "</strong>", "Bold text")}
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-bold text-gray-700 cursor-pointer"
                  >
                    B
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        "<ul>\n  <li>",
                        "</li>\n  <li>Point 2</li>\n</ul>\n",
                        "Point 1"
                      )
                    }
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-semibold text-gray-700 cursor-pointer"
                  >
                    • List
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        "<ol>\n  <li>",
                        "</li>\n  <li>Step 2</li>\n</ol>\n",
                        "Step 1"
                      )
                    }
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-semibold text-gray-700 cursor-pointer"
                  >
                    1. Steps
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        '<a href="/courses" class="blog-link"><strong>',
                        "</strong></a>",
                        "RizeWorld Courses"
                      )
                    }
                    className="px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-semibold text-gray-700 cursor-pointer"
                  >
                    Link
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      insertSnippet(
                        '<div class="my-6 p-5 bg-blue-50 border-l-4 border-blue-600 rounded-r-xl">\n  <h3 class="text-blue-900 font-bold mt-0">Key Takeaway</h3>\n  <p class="text-blue-950 mb-0">',
                        "</p>\n</div>\n",
                        "Important highlight point..."
                      )
                    }
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-white border border-gray-200 hover:bg-orange-50 hover:border-orange-200 text-[11px] font-semibold text-blue-700 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>Highlight Box</span>
                  </button>
                </div>

                <textarea
                  ref={contentTextareaRef}
                  rows={10}
                  value={content}
                  onChange={(e) => handleContentChange(e.target.value)}
                  placeholder="Write your full article here (plain text paragraphs or formatted HTML using the toolbar above)..."
                  className="w-full px-4 py-3 text-sm leading-relaxed focus:outline-none resize-y min-h-[210px]"
                  required
                />
              </div>
            ) : (
              <div className="p-5 rounded-xl border border-gray-200 bg-white min-h-[250px] max-h-[340px] overflow-y-auto prose prose-sm max-w-none text-gray-800 space-y-3">
                {previewHtml ? (
                  <div
                    className="blog-content space-y-4"
                    dangerouslySetInnerHTML={{ __html: previewHtml }}
                  />
                ) : (
                  <p className="text-xs text-gray-400 italic">
                    Nothing written yet — switch to Write tab to add content.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Keywords */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-1.5">
              SEO Keywords (Comma Separated)
            </label>
            <input
              type="text"
              value={keywordsText}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="e.g. Digital Marketing, AI Tools, SEO Course in Alwar"
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/25 focus:border-[#FF6B00]"
            />
          </div>

          {/* Featured + Publish Toggles */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 text-amber-500" />
                <div>
                  <p className="text-xs font-bold text-gray-800">Featured Blog</p>
                  <p className="text-[11px] text-gray-500">Highlight at top of blog page</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFeatured((prev) => !prev)}
                className={`px-3 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  featured
                    ? "bg-amber-500 text-white"
                    : "bg-white border border-gray-200 text-gray-600"
                }`}
              >
                {featured ? "Featured" : "Normal"}
              </button>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600" />
                <div>
                  <p className="text-xs font-bold text-gray-800">Visibility Status</p>
                  <p className="text-[11px] text-gray-500">Live on website &amp; sitemap.xml</p>
                </div>
              </div>
              <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-gray-200">
                <button
                  type="button"
                  onClick={() => setIsPublished(true)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    isPublished
                      ? "bg-emerald-600 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Publish
                </button>
                <button
                  type="button"
                  onClick={() => setIsPublished(false)}
                  className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer transition-colors ${
                    !isPublished
                      ? "bg-gray-700 text-white"
                      : "text-gray-600 hover:bg-gray-100"
                  }`}
                >
                  Draft
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-gray-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || imageUploading}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#FF6B00] hover:bg-[#e56000] text-white text-xs font-bold shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <CheckCircle className="w-4 h-4" />
              <span>
                {submitting
                  ? "Saving..."
                  : isEditing
                  ? "Update Blog"
                  : isPublished
                  ? "Publish Blog"
                  : "Save Draft"}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

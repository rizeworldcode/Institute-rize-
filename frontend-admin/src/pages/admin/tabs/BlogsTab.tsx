import { useState, useEffect, useMemo } from "react";
import {
  FaPlus as Plus,
  FaMagnifyingGlass as Search,
  FaArrowsRotate as RefreshCw,
  FaTrashCan as Trash2,
  FaGlobe as Globe,
  FaClock as Clock,
  FaStar as Star,
  FaNewspaper as Newspaper,
  FaUserTie as User,
  FaImage as Photo,
  FaCircleCheck as CheckCircle,
  FaCalendarDays as Calendar,
} from "react-icons/fa6";
import { RiEdit2Fill as Edit2, RiExternalLinkFill as ExternalLink } from "react-icons/ri";
import { BlogPostItem } from "../types";
import { apiRequest } from "../../../utils/api";
import { BlogStudioEditor } from "../components/BlogStudioEditor";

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

export function BlogsTab() {
  const [blogs, setBlogs] = useState<BlogPostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"All" | "Published" | "Draft">("All");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");

  const [isStudioOpen, setIsStudioOpen] = useState(false);
  const [editingBlog, setEditingBlog] = useState<BlogPostItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchBlogs = async () => {
    setLoading(true);
    try {
      const res = await apiRequest("/admin/blogs");
      const data = await res.json();
      if (res.ok && data.success) {
        setBlogs(data.data || []);
      }
    } catch (err) {
      console.error("Failed to fetch blogs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  const handleDeleteBlog = async (blog: BlogPostItem) => {
    if (!window.confirm(`Delete blog "${blog.title}"? This will also remove it from website & sitemap.`)) {
      return;
    }
    setDeletingId(blog._id);
    try {
      const res = await apiRequest(`/admin/blogs/${blog._id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setBlogs((prev) => prev.filter((b) => b._id !== blog._id));
      } else {
        alert(data.message || "Failed to delete blog.");
      }
    } catch (err) {
      console.error("Delete blog error:", err);
      alert("Network error while deleting blog.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleTogglePublish = async (blog: BlogPostItem) => {
    setTogglingId(blog._id);
    try {
      const nextStatus = blog.is_published === false;
      const res = await apiRequest(`/admin/blogs/${blog._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_published: nextStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.data) {
        setBlogs((prev) =>
          prev.map((b) => (b._id === blog._id ? data.data : b))
        );
      } else {
        alert(data.message || "Failed to update publish status.");
      }
    } catch (err) {
      console.error("Toggle publish error:", err);
      alert("Network error while updating status.");
    } finally {
      setTogglingId(null);
    }
  };

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(blogs.map((b) => b.category).filter(Boolean))
    );
    return ["All", ...unique];
  }, [blogs]);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((b) => {
      const published = b.is_published !== false;
      if (statusFilter === "Published" && !published) return false;
      if (statusFilter === "Draft" && published) return false;
      if (categoryFilter !== "All" && b.category !== categoryFilter) return false;

      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        b.title?.toLowerCase().includes(q) ||
        b.slug?.toLowerCase().includes(q) ||
        b.category?.toLowerCase().includes(q) ||
        b.excerpt?.toLowerCase().includes(q) ||
        b.author_name?.toLowerCase().includes(q)
      );
    });
  }, [blogs, search, statusFilter, categoryFilter]);

  const stats = useMemo(() => {
    const total = blogs.length;
    const published = blogs.filter((b) => b.is_published !== false).length;
    const drafts = total - published;
    const featured = blogs.filter((b) => b.featured).length;
    return { total, published, drafts, featured };
  }, [blogs]);

  if (isStudioOpen) {
    return (
      <BlogStudioEditor
        editingBlog={editingBlog}
        onBack={() => {
          setIsStudioOpen(false);
          setEditingBlog(null);
        }}
        onSaved={() => {
          setIsStudioOpen(false);
          setEditingBlog(null);
          fetchBlogs();
        }}
      />
    );
  }

  return (
    <div className="rounded-[30px] bg-[#F7F4ED] border border-[#EAE2D3] p-4 sm:p-6 space-y-5 shadow-xs">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-[24px] border border-[#EAE2D3] shadow-2xs">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-full bg-[#18181B] flex items-center justify-center text-white shadow-xs shrink-0">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-[#18181B] tracking-tight">
              Blogs &amp; Website Publishing
            </h1>
            <p className="text-xs text-[#78716C] font-medium">
              Employees &amp; Admins can publish articles directly to website &amp; sitemap.xml
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`${WEBSITE_ORIGIN}/sitemap.xml`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5DDD0] bg-[#FAF8F4] hover:bg-[#F2ECE0] text-xs font-semibold text-[#18181B] transition-colors"
            title="Open live website sitemap.xml"
          >
            <Globe className="w-3.5 h-3.5 text-[#EC864A]" />
            <span>View Sitemap</span>
            <ExternalLink className="w-3 h-3 text-[#78716C]" />
          </a>

          <button
            type="button"
            onClick={fetchBlogs}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#E5DDD0] bg-white hover:bg-[#FAF8F4] text-xs font-semibold text-[#18181B] transition-colors cursor-pointer"
            title="Refresh blogs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingBlog(null);
              setIsStudioOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#EC864A] hover:bg-[#DF7438] text-white text-xs font-bold shadow-sm shadow-[#EC864A]/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Open Blog Studio</span>
          </button>
        </div>
      </div>

      {/* Quick Stats — Reference Peach, Buttercream, Clean White & Terracotta Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#FBBBA4] rounded-[24px] p-5 text-[#18181B] flex flex-col justify-between min-h-[126px] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="w-8 h-8 rounded-full bg-[#18181B] text-white text-[11px] font-bold flex items-center justify-center shrink-0">
              {stats.total}
            </span>
            <Newspaper className="w-4 h-4 text-[#18181B]/70" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#18181B]/70">
              Total DB Blogs
            </p>
            <p className="text-2xl font-extrabold text-[#18181B] mt-0.5">{stats.total}</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
              <div className="h-full bg-[#18181B] rounded-full w-3/4" />
            </div>
          </div>
        </div>

        <div className="bg-[#FCE4B4] rounded-[24px] p-5 text-[#18181B] flex flex-col justify-between min-h-[126px] shadow-2xs relative overflow-hidden">
          <div className="flex items-center justify-between gap-2">
            <span className="w-8 h-8 rounded-full border border-[#18181B]/40 bg-white/60 text-[#18181B] text-[11px] font-bold flex items-center justify-center shrink-0">
              +{stats.published}
            </span>
            <Globe className="w-4 h-4 text-[#18181B]/70" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#18181B]/70">
              Published Live
            </p>
            <p className="text-2xl font-extrabold text-[#18181B] mt-0.5">{stats.published}</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-black/10 overflow-hidden">
              <div
                className="h-full bg-[#18181B] rounded-full transition-all"
                style={{
                  width: `${stats.total > 0 ? Math.round((stats.published / stats.total) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[24px] p-5 border border-[#EAE2D3] text-[#18181B] flex flex-col justify-between min-h-[126px] shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#78716C]">
              <span className="w-2 h-2 rounded-full bg-[#EC864A]" />
              Drafts
            </span>
            <Clock className="w-4 h-4 text-[#78716C]" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#78716C]">
              Drafts
            </p>
            <p className="text-2xl font-extrabold text-[#18181B] mt-0.5">{stats.drafts}</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-[#F2ECE0] overflow-hidden">
              <div
                className="h-full bg-[#78716C] rounded-full transition-all"
                style={{
                  width: `${stats.total > 0 ? Math.round((stats.drafts / stats.total) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>

        <div className="bg-[#EC864A] rounded-[24px] p-5 text-white flex flex-col justify-between min-h-[126px] shadow-2xs relative overflow-hidden">
          <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full border-[6px] border-white/15 pointer-events-none" />
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-white/90">
              <span className="w-2 h-2 rounded-full bg-white" />
              Featured
            </span>
            <Star className="w-4 h-4 text-white" />
          </div>
          <div className="mt-3">
            <p className="text-[11px] font-bold uppercase tracking-wider text-white/85">
              Featured
            </p>
            <p className="text-2xl font-extrabold text-white mt-0.5">{stats.featured}</p>
            <div className="mt-2.5 h-1.5 w-full rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all"
                style={{
                  width: `${stats.total > 0 ? Math.round((stats.featured / stats.total) * 100) : 0}%`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3.5 rounded-[22px] border border-[#EAE2D3] shadow-2xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#78716C] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by blog title, slug, category or author..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-full bg-[#FAF8F4] border border-[#EAE2D3] text-[#18181B] placeholder:text-[#9A9287] focus:outline-none focus:ring-2 focus:ring-[#EC864A]/25 focus:border-[#EC864A]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2 rounded-full border border-[#EAE2D3] bg-[#FAF8F4] text-xs font-semibold text-[#18181B] focus:outline-none focus:border-[#EC864A]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-[#F2ECE0] p-1 rounded-full">
            {(["All", "Published", "Draft"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-[#18181B] text-white shadow-2xs"
                    : "text-[#57534E] hover:text-[#18181B]"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Blogs Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-72 rounded-[26px] bg-white border border-[#EAE2D3] animate-pulse p-5"
            />
          ))}
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white rounded-[26px] border border-dashed border-[#DDD4C3] p-12 text-center">
          <div className="w-12 h-12 rounded-full bg-[#FBBBA4]/40 text-[#18181B] flex items-center justify-center mx-auto mb-3">
            <Newspaper className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#18181B]">No blog posts yet</h3>
          <p className="text-xs text-[#78716C] mt-1 mb-4">
            {search || statusFilter !== "All" || categoryFilter !== "All"
              ? "Try adjusting your search or filters."
              : "Publish your first blog post and it will appear live on the website and sitemap.xml."}
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingBlog(null);
              setIsStudioOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#EC864A] hover:bg-[#DF7438] text-white text-xs font-bold cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Write First Blog</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredBlogs.map((blog) => {
            const published = blog.is_published !== false;
            return (
              <div
                key={blog._id}
                className="bg-white rounded-[26px] border border-[#EAE2D3] shadow-2xs hover:shadow-md hover:border-[#EC864A]/60 transition-all overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Cover Thumbnail */}
                  <div className="relative h-44 bg-[#F2ECE0] overflow-hidden">
                    {blog.img ? (
                      <img
                        src={resolveBlogImageUrl(blog.img)}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#8C8376]">
                        <Photo className="w-8 h-8 mb-1" />
                        <span className="text-[11px] font-medium">No Cover Image</span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold shadow-xs ${
                          published
                            ? "bg-white/95 text-[#18181B]"
                            : "bg-[#18181B]/90 text-white"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            published ? "bg-emerald-500" : "bg-[#EC864A]"
                          }`}
                        />
                        {published ? "Published Live" : "Draft"}
                      </span>
                      {blog.featured && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EC864A] text-white text-[10px] font-bold shadow-xs">
                          <Star className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FCE4B4]/70 text-[#18181B] font-bold">
                        {blog.category || "AI & Tools"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#78716C] font-medium">
                        <Clock className="w-3 h-3" />
                        {blog.readTime || "5 min read"}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-[#18181B] line-clamp-2 leading-snug">
                      {blog.title}
                    </h3>

                    {blog.excerpt && (
                      <p className="text-xs text-[#78716C] line-clamp-2 leading-relaxed">
                        {blog.excerpt}
                      </p>
                    )}

                    <div className="text-[11px] text-[#78716C] font-mono truncate bg-[#FAF8F4] px-3 py-1.5 rounded-full border border-[#EAE2D3]">
                      /blog/{blog.slug}
                    </div>
                  </div>
                </div>

                <div className="px-4 sm:px-5 py-3 bg-[#FAF8F4] border-t border-[#EAE2D3] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 rounded-full bg-[#FBBBA4] text-[#18181B] text-[10px] font-bold flex items-center justify-center shrink-0">
                      <User className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-[#18181B] truncate">
                        Written by {blog.author_name || "Admin"}
                      </p>
                      <p className="text-[10px] text-[#78716C] inline-flex items-center gap-1 font-medium">
                        <Calendar className="w-2.5 h-2.5 text-[#EC864A]" />
                        <span>
                          {blog.date ||
                            new Date(blog.created_at).toLocaleDateString("en-US", {
                              month: "long",
                              day: "numeric",
                              year: "numeric",
                            })}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={togglingId === blog._id}
                      onClick={() => handleTogglePublish(blog)}
                      className={`px-2.5 py-1.5 rounded-full border text-[11px] font-semibold cursor-pointer transition-colors disabled:opacity-50 ${
                        published
                          ? "bg-[#FCE4B4]/70 border-[#EC864A]/30 text-[#18181B] hover:bg-[#FCE4B4]"
                          : "bg-white border-[#E5DDD0] text-[#18181B] hover:bg-[#F2ECE0]"
                      }`}
                      title={published ? "Move to Draft" : "Publish to Website"}
                    >
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-[#EC864A]" />
                        {published ? "Live" : "Publish"}
                      </span>
                    </button>

                    {published && (
                      <a
                        href={`${WEBSITE_ORIGIN}/blog/${blog.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-full border border-[#E5DDD0] bg-white text-[#57534E] hover:text-[#18181B] hover:border-[#18181B]/40 transition-colors"
                        title="Open live blog post"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlog(blog);
                        setIsStudioOpen(true);
                      }}
                      className="p-2 rounded-full border border-[#E5DDD0] bg-white text-[#57534E] hover:text-[#EC864A] hover:border-[#EC864A]/50 hover:bg-[#FFF5EE] cursor-pointer transition-colors"
                      title="Edit in Blog Studio"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === blog._id}
                      onClick={() => handleDeleteBlog(blog)}
                      className="p-2 rounded-full border border-[#E5DDD0] bg-white text-[#57534E] hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer transition-colors disabled:opacity-50"
                      title="Delete Blog"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

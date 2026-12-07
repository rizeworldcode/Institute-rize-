import { useState, useEffect, useMemo } from "react";
import {
  HiPlus as Plus,
  HiMagnifyingGlass as Search,
  HiArrowPath as RefreshCw,
  HiTrash as Trash2,
  HiGlobeAlt as Globe,
  HiClock as Clock,
  HiStar as Star,
  HiNewspaper as Newspaper,
  HiUser as User,
  HiPhoto as Photo,
  HiCheckCircle as CheckCircle,
} from "react-icons/hi2";
import { RiEdit2Fill as Edit2, RiExternalLinkFill as ExternalLink } from "react-icons/ri";
import { BlogPostItem } from "../types";
import { apiRequest } from "../../../utils/api";
import { BlogStudioEditor } from "../components/BlogStudioEditor";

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
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-sm">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#FF6B00] to-amber-500 flex items-center justify-center text-white shadow-md shadow-[#FF6B00]/20">
            <Newspaper className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900 tracking-tight">
              Blogs &amp; Website Publishing
            </h1>
            <p className="text-xs text-gray-500">
              Employees &amp; Admins can publish articles directly to website &amp; sitemap.xml
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="https://rizeworldinstitute.in/sitemap.xml"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 hover:bg-gray-100 text-xs font-semibold text-gray-700 transition-colors"
            title="Open live website sitemap.xml"
          >
            <Globe className="w-3.5 h-3.5 text-emerald-600" />
            <span>View Sitemap</span>
            <ExternalLink className="w-3 h-3 text-gray-400" />
          </a>

          <button
            type="button"
            onClick={fetchBlogs}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 transition-colors cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#4f46e5] hover:from-[#5b21b6] hover:to-[#4338ca] text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Open Blog Studio</span>
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white rounded-2xl p-4 border border-gray-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-gray-400">
            Total DB Blogs
          </p>
          <p className="text-2xl font-extrabold text-gray-900 mt-1">{stats.total}</p>
        </div>
        <div className="bg-emerald-50/70 rounded-2xl p-4 border border-emerald-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
            Published Live
          </p>
          <p className="text-2xl font-extrabold text-emerald-800 mt-1">{stats.published}</p>
        </div>
        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Drafts
          </p>
          <p className="text-2xl font-extrabold text-slate-700 mt-1">{stats.drafts}</p>
        </div>
        <div className="bg-amber-50/70 rounded-2xl p-4 border border-amber-200/80 shadow-sm">
          <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
            Featured
          </p>
          <p className="text-2xl font-extrabold text-amber-800 mt-1">{stats.featured}</p>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between bg-white p-3.5 rounded-2xl border border-gray-200/80 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by blog title, slug, category or author..."
            className="w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#FF6B00]/20 focus:border-[#FF6B00]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-gray-200 bg-white text-xs font-semibold text-gray-700 focus:outline-none focus:border-[#FF6B00]"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "All" ? "All Categories" : cat}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {(["All", "Published", "Draft"] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-600 hover:text-gray-900"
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
              className="h-72 rounded-2xl bg-white border border-gray-200 animate-pulse p-5"
            />
          ))}
        </div>
      ) : filteredBlogs.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-[#FF6B00] flex items-center justify-center mx-auto mb-3">
            <Newspaper className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-gray-900">No blog posts yet</h3>
          <p className="text-xs text-gray-500 mt-1 mb-4">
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#4f46e5] text-white text-xs font-bold hover:from-[#5b21b6] hover:to-[#4338ca] cursor-pointer"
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
                className="bg-white rounded-2xl border border-gray-200/90 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {/* Cover Thumbnail */}
                  <div className="relative h-40 bg-gradient-to-br from-gray-100 to-gray-200 overflow-hidden">
                    {blog.img ? (
                      <img
                        src={blog.img}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-gray-400">
                        <Photo className="w-8 h-8 mb-1" />
                        <span className="text-[11px] font-medium">No Cover Image</span>
                      </div>
                    )}

                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                          published
                            ? "bg-emerald-600 text-white"
                            : "bg-gray-800 text-white"
                        }`}
                      >
                        {published ? "Published Live" : "Draft"}
                      </span>
                      {blog.featured && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-xs">
                          <Star className="w-3 h-3" />
                          Featured
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 font-bold border border-blue-100">
                        {blog.category || "AI & Tools"}
                      </span>
                      <span className="inline-flex items-center gap-1 text-gray-400 font-medium">
                        <Clock className="w-3 h-3" />
                        {blog.readTime || "5 min read"}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-gray-900 line-clamp-2 leading-snug">
                      {blog.title}
                    </h3>

                    {blog.excerpt && (
                      <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
                        {blog.excerpt}
                      </p>
                    )}

                    <div className="text-[11px] text-gray-400 font-mono truncate bg-gray-50 px-2.5 py-1 rounded-lg border border-gray-100">
                      /blog/{blog.slug}
                    </div>
                  </div>
                </div>

                <div className="px-4 py-3 bg-gray-50/70 border-t border-gray-100 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-gray-600 flex items-center gap-1 truncate">
                      <User className="w-3 h-3 text-gray-400 shrink-0" />
                      <span className="truncate">{blog.author_name || "Admin"}</span>
                    </p>
                    <p className="text-[10px] text-gray-400">{blog.date}</p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={togglingId === blog._id}
                      onClick={() => handleTogglePublish(blog)}
                      className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors disabled:opacity-50 ${
                        published
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                          : "bg-white border-gray-200 text-gray-700 hover:bg-gray-100"
                      }`}
                      title={published ? "Move to Draft" : "Publish to Website"}
                    >
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        {published ? "Live" : "Publish"}
                      </span>
                    </button>

                    {published && (
                      <a
                        href={`https://rizeworldinstitute.in/blog/${blog.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-blue-600 hover:border-blue-200 transition-colors"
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
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-600 hover:text-[#6d28d9] hover:border-purple-200 hover:bg-purple-50/50 cursor-pointer transition-colors"
                      title="Edit in Blog Studio"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={deletingId === blog._id}
                      onClick={() => handleDeleteBlog(blog)}
                      className="p-2 rounded-lg border border-gray-200 bg-white text-gray-500 hover:text-red-600 hover:border-red-200 hover:bg-red-50 cursor-pointer transition-colors disabled:opacity-50"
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

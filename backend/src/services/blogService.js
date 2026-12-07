const Blog = require("../models/blogModel");

const SITE_BASE_URL = "https://rizeworldinstitute.in";

function slugifyText(input) {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s\-_@]/g, "")
    .replace(/\s+/g, "-")
    .replace(/^-+/, "");
}

function autoSlugFromTitle(title) {
  return String(title || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

async function generateUniqueSlug(desiredSlug, title, excludeId = null) {
  const cleanedDesired = slugifyText(desiredSlug);
  const base = cleanedDesired || autoSlugFromTitle(title) || `blog-${Date.now()}`;
  let candidate = base;
  let counter = 2;

  // eslint-disable-next-line no-constant-condition
  while (true) {
    const query = excludeId
      ? { slug: candidate, _id: { $ne: excludeId } }
      : { slug: candidate };
    const exists = await Blog.findOne(query).select("_id").lean();
    if (!exists) return candidate;
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}

function sanitizeBlogImage(val) {
  const str = String(val || "").trim();
  if (!str) return "";
  if (/^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(str)) {
    return str;
  }
  if (/^https?:\/\/\S+$/i.test(str)) {
    return str;
  }
  if (str.startsWith("/")) {
    return str;
  }
  return "";
}

function sanitizeBlogHtml(html) {
  let raw = String(html || "").trim();
  if (!raw) return "";

  // Strip dangerous tags and their bodies
  raw = raw.replace(
    /<\s*(script|iframe|object|embed|style|link|meta|form|input|button|textarea|select)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi,
    ""
  );
  raw = raw.replace(
    /<\s*(script|iframe|object|embed|style|link|meta|form|input|button|textarea|select)[^>]*\/?\s*>/gi,
    ""
  );

  // Strip inline event handlers (onclick=, onerror=, onload=, etc.)
  raw = raw.replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "");

  // Block javascript:, vbscript:, and data:text/html URIs in href/src attributes
  raw = raw.replace(
    /(href|src)\s*=\s*(["'])\s*(?:javascript:|vbscript:|data:text\/html)[\s\S]*?\2/gi,
    '$1="#"'
  );

  // Neutralize dangerous CSS expressions inside inline style attributes while preserving typography/color/layout styles
  raw = raw.replace(/expression\s*\(/gi, "/*blocked*/(");
  raw = raw.replace(/url\s*\(\s*["']?\s*javascript:/gi, "url(blocked:");

  return raw;
}

function formatHumanDate(dateInput) {
  const trimmed = String(dateInput || "").trim();
  if (trimmed) return trimmed;
  return new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function normalizeKeywords(keywords) {
  if (Array.isArray(keywords)) {
    return keywords.map((k) => String(k || "").trim()).filter(Boolean);
  }
  return String(keywords || "")
    .split(",")
    .map((k) => k.trim())
    .filter(Boolean);
}

function hasBlogAccess(user) {
  if (!user) return false;
  const isSuperAdmin =
    user.role === "superadmin" ||
    String(user.email || "").toLowerCase() === "bhavikbhai1922@gmail.com" ||
    !user.role;
  if (isSuperAdmin) return true;
  return Array.isArray(user.permissions) && user.permissions.includes("blogs");
}

function escapeXml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function formatIsoDate(value) {
  const d = value ? new Date(value) : new Date();
  if (isNaN(d.getTime())) {
    return new Date().toISOString().split("T")[0];
  }
  return d.toISOString().split("T")[0];
}

exports.getPublicBlogs = async () => {
  const blogs = await Blog.find({ is_published: true })
    .sort({ created_at: -1 })
    .lean();
  return {
    success: true,
    data: blogs,
  };
};

exports.getPublicBlogBySlug = async (slug) => {
  const cleanSlug = slugifyText(slug);
  const blog = await Blog.findOne({ slug: cleanSlug, is_published: true }).lean();
  if (!blog) {
    return {
      success: false,
      statusCode: 404,
      message: "Blog post not found",
    };
  }
  return {
    success: true,
    data: blog,
  };
};

exports.getDynamicBlogSitemapXml = async () => {
  const blogs = await Blog.find({ is_published: true })
    .select("slug title img date updated_at created_at")
    .sort({ created_at: -1 })
    .lean();

  const urlsXml = blogs
    .map((b) => {
      const loc = `${SITE_BASE_URL}/blog/${escapeXml(b.slug)}`;
      const lastmod = formatIsoDate(b.updated_at || b.created_at || b.date);
      let imageBlock = "";
      if (b.img && (/^https?:\/\//i.test(b.img) || b.img.startsWith("/"))) {
        const rawImgLoc = b.img.startsWith("http")
          ? b.img
          : `${SITE_BASE_URL}${b.img}`;
        const imgLoc = encodeURI(rawImgLoc);
        imageBlock = `\n    <image:image>\n      <image:loc>${escapeXml(imgLoc)}</image:loc>\n      <image:title>${escapeXml(b.title)}</image:title>\n    </image:image>`;
      }
      return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>${imageBlock}\n  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${urlsXml}\n</urlset>`;
};

exports.adminGetAllBlogs = async (req) => {
  if (!hasBlogAccess(req.user)) {
    return {
      success: false,
      statusCode: 403,
      message: "You do not have permission to manage blogs.",
    };
  }

  const blogs = await Blog.find({}).sort({ created_at: -1 }).lean();
  return {
    success: true,
    data: blogs,
  };
};

exports.adminCreateBlog = async (req) => {
  if (!hasBlogAccess(req.user)) {
    return {
      success: false,
      statusCode: 403,
      message: "You do not have permission to create blogs.",
    };
  }

  const {
    title,
    slug,
    excerpt = "",
    category = "AI & Tools",
    readTime = "5 min read",
    date = "",
    featured = false,
    img = "",
    content = "",
    keywords = [],
    is_published = true,
    author_name = "",
  } = req.body;

  const trimmedTitle = String(title || "").trim();
  if (!trimmedTitle) {
    return { success: false, message: "Blog title is required." };
  }

  const cleanContent = sanitizeBlogHtml(content);
  if (!cleanContent) {
    return { success: false, message: "Blog content is required." };
  }

  const uniqueSlug = await generateUniqueSlug(slug, trimmedTitle);

  const blog = new Blog({
    title: trimmedTitle,
    slug: uniqueSlug,
    excerpt: String(excerpt || "").trim(),
    category: String(category || "AI & Tools").trim(),
    readTime: String(readTime || "5 min read").trim(),
    date: formatHumanDate(date),
    featured: Boolean(featured),
    img: sanitizeBlogImage(img),
    content: cleanContent,
    keywords: normalizeKeywords(keywords),
    is_published: is_published !== false,
    author_name: String(author_name || req.user?.name || req.user?.email || "Admin").trim(),
    author_email: String(req.user?.email || "").trim(),
  });

  const saved = await blog.save();
  return {
    success: true,
    message: "Blog saved successfully",
    data: saved,
  };
};

exports.adminUpdateBlog = async (req) => {
  if (!hasBlogAccess(req.user)) {
    return {
      success: false,
      statusCode: 403,
      message: "You do not have permission to update blogs.",
    };
  }

  const { id } = req.params;
  const blog = await Blog.findById(id);
  if (!blog) {
    return {
      success: false,
      statusCode: 404,
      message: "Blog post not found",
    };
  }

  const {
    title,
    slug,
    excerpt,
    category,
    readTime,
    date,
    featured,
    img,
    content,
    keywords,
    is_published,
    author_name,
  } = req.body;

  if (title !== undefined) {
    const trimmedTitle = String(title).trim();
    if (!trimmedTitle) {
      return { success: false, message: "Blog title cannot be empty." };
    }
    blog.title = trimmedTitle;
  }

  if (slug !== undefined || title !== undefined) {
    const requestedSlug = slug !== undefined ? slug : blog.slug;
    blog.slug = await generateUniqueSlug(requestedSlug, blog.title, id);
  }

  if (excerpt !== undefined) blog.excerpt = String(excerpt).trim();
  if (category !== undefined) blog.category = String(category).trim() || "AI & Tools";
  if (readTime !== undefined) blog.readTime = String(readTime).trim() || "5 min read";
  if (date !== undefined) blog.date = formatHumanDate(date);
  if (featured !== undefined) blog.featured = Boolean(featured);
  if (img !== undefined) blog.img = sanitizeBlogImage(img);
  if (content !== undefined) {
    const cleanContent = sanitizeBlogHtml(content);
    if (!cleanContent) {
      return { success: false, message: "Blog content cannot be empty." };
    }
    blog.content = cleanContent;
  }
  if (keywords !== undefined) blog.keywords = normalizeKeywords(keywords);
  if (is_published !== undefined) blog.is_published = Boolean(is_published);
  if (author_name !== undefined) {
    const trimmedAuthor = String(author_name || "").trim();
    if (trimmedAuthor) blog.author_name = trimmedAuthor;
  }

  blog.updated_at = new Date();
  const updated = await blog.save();

  return {
    success: true,
    message: "Blog updated successfully",
    data: updated,
  };
};

exports.adminDeleteBlog = async (req) => {
  if (!hasBlogAccess(req.user)) {
    return {
      success: false,
      statusCode: 403,
      message: "You do not have permission to delete blogs.",
    };
  }

  const { id } = req.params;
  const deleted = await Blog.findByIdAndDelete(id);
  if (!deleted) {
    return {
      success: false,
      statusCode: 404,
      message: "Blog post not found",
    };
  }

  return {
    success: true,
    message: "Blog deleted successfully",
  };
};

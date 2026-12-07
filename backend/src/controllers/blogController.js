const {
  getPublicBlogs,
  getPublicBlogBySlug,
  getDynamicBlogSitemapXml,
  adminGetAllBlogs,
  adminCreateBlog,
  adminUpdateBlog,
  adminDeleteBlog,
} = require("../services/blogService");

function makeHandler(serviceFn) {
  return async (req, res) => {
    try {
      const data = await serviceFn(req, res);
      if (data.success) {
        return res.status(200).json(data);
      }
      return res.status(data.statusCode || 400).json(data);
    } catch (error) {
      console.error("Blog controller error:", error);
      return res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  };
}

exports.getPublicBlogs = async (req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return makeHandler((r) => getPublicBlogs(r))(req, res);
};

exports.getPublicBlogBySlug = async (req, res) => {
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  return makeHandler((r) => getPublicBlogBySlug(r.params.slug))(req, res);
};
exports.adminGetAllBlogs = makeHandler((req) => adminGetAllBlogs(req));
exports.adminCreateBlog = makeHandler((req) => adminCreateBlog(req));
exports.adminUpdateBlog = makeHandler((req) => adminUpdateBlog(req));
exports.adminDeleteBlog = makeHandler((req) => adminDeleteBlog(req));

exports.getDynamicBlogSitemapXml = async (req, res) => {
  try {
    const xml = await getDynamicBlogSitemapXml();
    res.setHeader("Content-Type", "application/xml; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("Dynamic blog sitemap error:", error);
    return res
      .status(500)
      .type("application/xml")
      .send('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>');
  }
};

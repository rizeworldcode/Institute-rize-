const express = require("express");
const router = express.Router();
const user_auth = require("../../middleware/user_auth");
const upload = require("../../middleware/multer");

const {
  getPublicBlogs,
  getPublicBlogBySlug,
  getDynamicBlogSitemapXml,
  adminGetAllBlogs,
  adminCreateBlog,
  adminUpdateBlog,
  adminDeleteBlog,
} = require("../controllers/blogController");

const isCloudinaryEnabled = Boolean(
  process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME.trim() &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY.trim() &&
    process.env.CLOUDINARY_API_SECRET &&
    process.env.CLOUDINARY_API_SECRET.trim()
);

// Public routes for main website & dynamic sitemap
router.get("/blogs", getPublicBlogs);
router.get("/blogs/:slug", getPublicBlogBySlug);
router.get("/sitemap-blogs.xml", getDynamicBlogSitemapXml);

// Protected Admin & Employee Blog Management routes
router.post("/admin/blogs/upload-image", user_auth, (req, res) => {
  if (!isCloudinaryEnabled) {
    return res.status(200).json({
      success: true,
      url: null,
      storage: "database",
      message: "Cloudinary not configured; image saved directly in MongoDB",
    });
  }
  return upload.single("image")(req, res, (err) => {
    if (err) {
      return res.status(400).json({
        success: false,
        message: err.message || "Blog image upload failed",
      });
    }
    if (!req.file || !req.file.path) {
      return res.status(400).json({
        success: false,
        message: "No image file received",
      });
    }
    return res.status(200).json({
      success: true,
      url: req.file.path,
      storage: "cloudinary",
    });
  });
});

router.get("/admin/blogs", user_auth, adminGetAllBlogs);
router.post("/admin/blogs", user_auth, adminCreateBlog);
router.put("/admin/blogs/:id", user_auth, adminUpdateBlog);
router.delete("/admin/blogs/:id", user_auth, adminDeleteBlog);

module.exports = router;

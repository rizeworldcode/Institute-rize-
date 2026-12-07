const path = require("path");
const fs = require("fs");
const dotenv = require("dotenv");
const mongoose = require("mongoose");

dotenv.config({ path: path.resolve(__dirname, "../../.env") });

const { connectDB } = require("../../db/dbconnection");
const Blog = require("../models/blogModel");

async function seedStaticBlogs() {
  const seedFile = path.join(__dirname, "staticBlogsSeed.json");
  const raw = fs.readFileSync(seedFile, "utf-8");
  const staticPosts = JSON.parse(raw);

  await connectDB();

  let inserted = 0;
  let skipped = 0;

  for (let i = 0; i < staticPosts.length; i += 1) {
    const p = staticPosts[i];
    const cleanSlug = String(p.slug || "").toLowerCase().trim();
    if (!cleanSlug) continue;

    const existing = await Blog.findOne({ slug: cleanSlug }).select("_id").lean();
    if (existing) {
      skipped += 1;
      continue;
    }

    const parsedDate = p.date ? new Date(p.date) : new Date(Date.UTC(2026, 5, 1));
    const baseMs = isNaN(parsedDate.getTime()) ? Date.UTC(2026, 5, 1) : parsedDate.getTime();
    const createdAt = new Date(baseMs + i * 1000);

    await Blog.create({
      title: String(p.title || "").trim(),
      slug: cleanSlug,
      excerpt: String(p.excerpt || "").trim(),
      category: String(p.category || "AI & Tools").trim(),
      readTime: String(p.readTime || "5 min read").trim(),
      date: String(p.date || "").trim(),
      featured: Boolean(p.featured),
      img: String(p.img || "").trim(),
      content: String(p.content || "").trim(),
      keywords: Array.isArray(p.keywords) ? p.keywords : [],
      is_published: true,
      author_name: "RizeWorld Institute",
      author_email: "",
      created_at: createdAt,
      updated_at: createdAt,
    });
    inserted += 1;
  }

  const totalCount = await Blog.countDocuments({});
  console.log(`Static blog seed complete: inserted=${inserted}, skipped=${skipped}, total_in_db=${totalCount}`);
  await mongoose.disconnect();
}

seedStaticBlogs().catch((err) => {
  console.error("Failed to seed static blogs:", err);
  process.exit(1);
});

const mongoose = require("mongoose");

const BlogSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  excerpt: {
    type: String,
    default: "",
    trim: true,
  },
  category: {
    type: String,
    default: "AI & Tools",
    trim: true,
  },
  readTime: {
    type: String,
    default: "5 min read",
    trim: true,
  },
  date: {
    type: String,
    default: "",
    trim: true,
  },
  featured: {
    type: Boolean,
    default: false,
  },
  img: {
    type: String,
    default: "",
  },
  content: {
    type: String,
    required: true,
  },
  keywords: {
    type: [String],
    default: [],
  },
  is_published: {
    type: Boolean,
    default: true,
  },
  author_name: {
    type: String,
    default: "",
    trim: true,
  },
  author_email: {
    type: String,
    default: "",
    trim: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  updated_at: {
    type: Date,
    default: Date.now,
  },
});

const Blog = mongoose.model("Blog", BlogSchema);
module.exports = Blog;

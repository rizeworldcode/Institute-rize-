import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { Search, Tag, TrendingUp, Clock, CornerDownRight, Calendar, User } from "lucide-react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import type { BlogPost } from "../data/posts";
import { getApiUrl } from "../utils/api";

const defaultCategories = ["All", "AI & Tools", "Marketing", "Web Development", "Design", "SEO", "Career Tips"];

export default function Blog() {
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [dbPosts, setDbPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  const loadBlogs = async (isCancelled?: () => boolean) => {
    setLoading(true);
    setFetchError(false);
    try {
      const res = await fetch(getApiUrl("/blogs"), { cache: "no-store" });
      const data = await res.json();
      if (!isCancelled?.() && res.ok && data.success && Array.isArray(data.data)) {
        setDbPosts(
          data.data.map((b: any) => ({
            slug: b.slug,
            title: b.title,
            excerpt: b.excerpt || "",
            category: b.category || "AI & Tools",
            readTime: b.readTime || "5 min read",
            date: b.date || "",
            featured: Boolean(b.featured),
            img: b.img || "/images/roadmap.jpg",
            gridImg: b.img || "/images/roadmap.jpg",
            content: b.content || "",
            keywords: Array.isArray(b.keywords) ? b.keywords : [],
            author_name: b.author_name || "",
          }))
        );
      } else if (!isCancelled?.()) {
        setFetchError(true);
      }
    } catch (err) {
      console.error("Failed to fetch live blogs:", err);
      if (!isCancelled?.()) setFetchError(true);
    } finally {
      if (!isCancelled?.()) setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    loadBlogs(() => cancelled);
    return () => {
      cancelled = true;
    };
  }, []);

  const orderedPosts = dbPosts;

  const categories = useMemo(() => {
    const extra = orderedPosts
      .map((p) => p.category)
      .filter((c) => c && !defaultCategories.includes(c));
    return [...defaultCategories, ...Array.from(new Set(extra))];
  }, [orderedPosts]);

  const filtered = orderedPosts.filter((p) => {
    const matchCat = filter === "All" || p.category === filter;
    const matchSearch =
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.excerpt.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = orderedPosts.find((p) => p.featured);

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [orderedPosts.length, filter, search]);

  const blogSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "RizeWorld Institute Blog",
      description:
        "Expert insights, tutorials, and tips on SEO, AI tools, marketing, and web development.",
      publisher: {
        "@type": "Organization",
        name: "RizeWorld Institute",
      },
    },
  ];

  return (
    <main className="pt-28 min-h-screen bg-neutral-50">
      <SEO
        title="Latest AI, Marketing & Design Blogs | RizeWorld Institute"
        description="Stay ahead of the curve with expert insights, growth hacks, performance marketing tips, and AI tools tutorials from RizeWorld."
        canonicalPath="/blog"
        schemas={blogSchema}
      />

      {/* Hero */}
      <section className="relative py-16 overflow-hidden bg-white border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-6 relative">
          <Reveal>
            <div className="text-center max-w-3xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-600 mb-5">
                <TrendingUp size={12} /> INSIGHTS &amp; GUIDES
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                The <span className="text-blue-600 font-extrabold">RizeWorld</span> Blog
              </h1>
              <p className="mt-6 text-lg text-neutral-600 font-medium">
                High-quality guides on SEO, AI tools, performance marketing, and digital education.
                Crafting career-ready skills in India.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Featured Post */}
      {featured && (
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-6">
            <Reveal>
              <Link
                to={`/blog/${featured.slug}`}
                className="relative rounded-3xl overflow-hidden shadow-md hover:shadow-xl border border-neutral-200 group cursor-pointer transition-all duration-500 block"
              >
                <div className="grid lg:grid-cols-2">
                  <div className="aspect-[3/2] lg:aspect-auto overflow-hidden bg-neutral-100 relative">
                    <img
                      src={featured.img}
                      alt={featured.title}
                      className="w-full h-full object-cover scale-105 group-hover:scale-110 transition-transform duration-700"
                    />
                  </div>
                  <div className="bg-neutral-900 p-8 md:p-12 flex flex-col justify-center text-white">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-bold">
                        FEATURED ARTICLE
                      </span>
                    </div>
                    <h2 className="font-display text-2xl md:text-3xl font-extrabold leading-tight mb-4 group-hover:text-orange-400 transition-colors">
                      {featured.title}
                    </h2>
                    <p className="mb-6 text-neutral-300 text-sm leading-relaxed">{featured.excerpt}</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-neutral-400">
                        <span className="flex items-center gap-1 font-semibold">
                          <Tag size={12} /> {featured.category}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {featured.readTime}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            </Reveal>
          </div>
        </section>
      )}

      {/* Search & Filter */}
      <section className="py-8 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-6">
          <div className="bg-white border border-neutral-200 rounded-2xl p-4 flex flex-col md:flex-row gap-4 items-center shadow-xs">
            <div className="relative flex-1 w-full">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search educational guides..."
                className="w-full pl-11 pr-4 py-3 rounded-xl bg-neutral-50 border border-neutral-200 text-neutral-850 focus:border-blue-600 focus:outline-none transition-colors text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setFilter(c)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    filter === c
                      ? "bg-blue-600 text-white shadow-xs"
                      : "bg-neutral-100 text-neutral-700 hover:bg-neutral-200"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="pb-24 bg-neutral-50">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white border border-neutral-200 rounded-4xl p-6 animate-pulse space-y-4"
                >
                  <div className="w-full aspect-[3/2] rounded-4xl bg-neutral-200/70" />
                  <div className="h-5 w-24 rounded-full bg-neutral-200/70" />
                  <div className="h-6 w-3/4 rounded-lg bg-neutral-200/70" />
                  <div className="h-4 w-full rounded-lg bg-neutral-100" />
                  <div className="h-4 w-2/3 rounded-lg bg-neutral-100" />
                </div>
              ))}
            </div>
          ) : fetchError ? (
            <div className="text-center py-20 bg-white border border-neutral-200 rounded-3xl p-8">
              <p className="text-neutral-700 font-semibold mb-4">
                Unable to load articles right now. Please try again.
              </p>
              <button
                type="button"
                onClick={() => loadBlogs()}
                className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Retry Loading Blogs
              </button>
            </div>
          ) : (
            <>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {filtered.map((p, i) => (
                  <Link
                    key={p.slug || i}
                    to={`/blog/${p.slug}`}
                    className="group bg-white border border-neutral-200 rounded-4xl p-6 hover:shadow-xl hover:-translate-y-1.5 transition-all duration-550 h-full flex flex-col block"
                  >
                    <div className="w-full aspect-[3/2] rounded-4xl overflow-hidden mb-5">
                      <img src={p.gridImg || p.img} alt={p.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 flex flex-col">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-100 border border-neutral-200/60 text-[10px] font-bold text-neutral-600 mb-4 self-start">
                        <Tag size={10} className="text-neutral-500" /> {p.category}
                      </span>
                      <h3 className="font-display text-lg font-bold text-neutral-900 leading-snug mb-3 group-hover:text-blue-600 transition-colors">
                        {p.title}
                      </h3>
                      <p className="text-xs text-neutral-500 leading-relaxed mb-4">{p.excerpt}</p>
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-neutral-500 font-medium mb-4">
                        {p.date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar size={11} className="text-neutral-400" /> {p.date}
                          </span>
                        )}
                        {p.author_name && (
                          <span className="inline-flex items-center gap-1">
                            <User size={11} className="text-neutral-400" /> Written by {p.author_name}
                          </span>
                        )}
                      </div>
                      <div className="mt-auto pt-5 border-t border-neutral-100 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-[11px] text-neutral-450 font-bold">
                          <Clock size={11} /> {p.readTime}
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-neutral-200 text-[11px] font-bold text-neutral-700 group-hover:bg-neutral-900 group-hover:text-white group-hover:border-neutral-900 transition-all duration-300">
                          <CornerDownRight size={11} className="text-neutral-500 group-hover:text-white" /> Analyse Guide
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-20 text-neutral-500 font-medium">
                  No articles found matching your criteria.
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </main>
  );
}

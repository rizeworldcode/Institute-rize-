import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, Plugin } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function viteSeoPrerenderPlugin(): Plugin {
  return {
    name: "vite-seo-prerender-plugin",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url || "").split("?")[0].replace(/\/+$/, "") || "/";
        if (
          urlPath !== "/sitemap.xml" &&
          urlPath !== "/blog/sitemap.xml" &&
          urlPath !== "/sitemap-blogs.xml"
        ) {
          return next();
        }

        try {
          const staticFile = path.resolve(__dirname, "public/sitemap-static.xml");
          const staticXml = fs.existsSync(staticFile)
            ? fs.readFileSync(staticFile, "utf-8")
            : '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>';

          let remoteMatches: string[] = [];
          for (const target of [
            "http://127.0.0.1:3001/sitemap-blogs.xml",
            "http://localhost:3001/sitemap-blogs.xml",
          ]) {
            try {
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 3000);
              const backendRes = await fetch(target, { signal: controller.signal });
              clearTimeout(timer);
              if (backendRes.ok) {
                const remoteXml = await backendRes.text();
                remoteMatches = remoteXml.match(/<url\b[^>]*>[\s\S]*?<\/url>/gi) || [];
                break;
              }
            } catch {
              // Try next local host binding or fall back cleanly to static sitemap
            }
          }

          const staticBlocks = staticXml.match(/<url\b[^>]*>[\s\S]*?<\/url>/gi) || [];
          let finalXml: string;

          if (urlPath === "/blog/sitemap.xml" || urlPath === "/sitemap-blogs.xml") {
            const seenLocs = new Set<string>();
            const blogBlocks: string[] = [];
            for (const block of [...remoteMatches, ...staticBlocks]) {
              const locMatch = block.match(/<loc>(.*?)<\/loc>/i);
              const loc = locMatch ? locMatch[1] : "";
              if (!loc || !loc.includes("/blog/") || seenLocs.has(loc)) continue;
              seenLocs.add(loc);
              blogBlocks.push(block);
            }
            finalXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${blogBlocks.join("\n")}\n</urlset>`;
          } else {
            let dynamicUrls = "";
            if (remoteMatches.length > 0) {
              const existingLocs = new Set(
                Array.from(staticXml.matchAll(/<loc>(.*?)<\/loc>/gi)).map((m) => m[1])
              );
              dynamicUrls = remoteMatches
                .filter((block) => {
                  const m = block.match(/<loc>(.*?)<\/loc>/i);
                  if (!m) return false;
                  if (existingLocs.has(m[1])) return false;
                  existingLocs.add(m[1]);
                  return true;
                })
                .join("\n");
            }
            finalXml =
              dynamicUrls && staticXml.includes("</urlset>")
                ? staticXml.replace("</urlset>", `${dynamicUrls}\n</urlset>`)
                : staticXml;
          }

          res.statusCode = 200;
          res.setHeader("Content-Type", "application/xml; charset=utf-8");
          res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
          res.end(finalXml);
        } catch (err) {
          next(err);
        }
      });
    },
    transformIndexHtml(html, ctx) {
      const rawUrl = ctx.originalUrl || (ctx as any).url || ctx.path || "/";
      const cleanPath = rawUrl.split("?")[0].replace(/\/$/, "") || "/";

      // Handle other static routes if prerendered HTML exists in dist
      if (cleanPath !== "/") {
        const cleanRoute = cleanPath.startsWith("/") ? cleanPath.slice(1) : cleanPath;
        const distHtmlFile = path.resolve(__dirname, `dist/${cleanRoute}.html`);
        const distIndexFile = path.resolve(__dirname, `dist/${cleanRoute}/index.html`);
        let distHtml = "";
        if (fs.existsSync(distHtmlFile)) {
          distHtml = fs.readFileSync(distHtmlFile, "utf-8");
        } else if (fs.existsSync(distIndexFile)) {
          distHtml = fs.readFileSync(distIndexFile, "utf-8");
        }

        if (distHtml) {
          const titleMatch = distHtml.match(/<title>([\s\S]*?)<\/title>/);
          if (titleMatch && titleMatch[1]) {
            html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${titleMatch[1]}</title>`);
          }
          const canonicalMatch = distHtml.match(/<link rel="canonical"[^>]*>/);
          if (canonicalMatch && canonicalMatch[0]) {
            html = html.replace("</head>", `  ${canonicalMatch[0]}\n</head>`);
          }
        }
      }

      return html;
    },
  };
}

// https://vite.dev/config/
export default defineConfig({
  server: {
    watch: {
      usePolling: true,
    },
  },
  plugins: [react(), tailwindcss(), viteSeoPrerenderPlugin()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes("node_modules")) {
            return "vendor";
          }
          if (id.includes("src/pages/")) {
            return "pages";
          }
        },
      },
    },
  },
});




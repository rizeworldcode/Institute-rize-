import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('[Prerender] Error: dist/index.html not found! Please run vite build first.');
  process.exit(1);
}

const cleanIndexHtml = fs.readFileSync(indexHtmlPath, 'utf8');

// Helper to escape HTML attributes
function escapeAttr(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Remove any stale prerendered blog HTML files from previous builds so /blog/:slug is always served live from MongoDB
const prerenderedBlogDir = path.join(distDir, 'blog');
if (fs.existsSync(prerenderedBlogDir)) {
  fs.rmSync(prerenderedBlogDir, { recursive: true, force: true });
}

// 1. Known static pages metadata for SSR static shells
const staticPagesMeta = [
  {
    route: '/workshop',
    title: 'Digital Marketing & AI Workshops | Live Sessions - RizeWorld Institute',
    desc: 'Watch practical workshops, masterclasses, and live industry sessions on AI, Digital Marketing, SEO, and Graphic Design by RizeWorld Institute.'
  },
  {
    route: '/courses',
    title: 'Best Digital Marketing Course in Alwar & Rajasthan | RizeWorld Institute',
    desc: 'Explore career-ready digital marketing courses in Alwar. 100% practical training in SEO, Social Media, Performance Marketing, Graphic Design, Web Development & AI tools.'
  },
  {
    route: '/master-course',
    title: 'AI & Digital Marketing Master Course in Alwar | 4 Months + 2 Months Internship - RizeWorld',
    desc: 'Join the most advanced AI & Digital Marketing Master Course in Alwar, Rajasthan. 16 weeks practical course + 2 months free agency internship with placement support.'
  },
  {
    route: '/about',
    title: 'About RizeWorld Institute | Our Story, Mission, & Vision',
    desc: 'Learn about RizeWorld Institute of AI & Digital Marketing in Alwar, Rajasthan. Discover our mission, practical training philosophy, expert trainers, and career support.'
  },
  {
    route: '/contact',
    title: 'Course Admission Enquiry | Contact RizeWorld Institute',
    desc: 'Contact RizeWorld Institute in Alwar, Rajasthan. Get in touch for course admissions, free counselling, campus visits, or general queries.'
  },
  {
    route: '/blog',
    title: 'Latest AI, Marketing & Design Blogs | RizeWorld Institute',
    desc: 'Stay ahead of the curve with expert insights, growth hacks, performance marketing tips, and AI tools tutorials from RizeWorld.'
  },
  {
    route: '/hire-from-us',
    title: 'Hire Certified Digital Marketing Talent | RizeWorld Institute',
    desc: 'Hire skilled, job-ready digital marketers trained on live projects and modern AI workflows in Alwar, Rajasthan.'
  },
  {
    route: '/location/alwar',
    title: 'Best Digital Marketing Institute in Alwar | Digital Marketing Coaching',
    desc: 'Join the premier digital marketing institute in Alwar. Practical training in SEO, ads, website design, and AI marketing tools.'
  },
  {
    route: '/seo',
    title: 'Best SEO Course in Alwar | SEO Training Institute in Rajasthan',
    desc: 'Master search engine optimization with hands-on live project training in Alwar. Learn technical SEO, keyword research, link building, and rank on Google.'
  },
  {
    route: '/social-media-marketing',
    title: 'Social Media Marketing Course in Alwar | SMO Institute',
    desc: 'Learn Instagram marketing, content creation, organic reach, paid ads, and brand management with hands-on projects.'
  },
  {
    route: '/performance-marketing',
    title: 'Best Performance Marketing Course in Alwar | Google & Meta Ads',
    desc: 'Learn high-ROI paid ads on Google Ads, Meta Ads, and PPC funnels with live ad budget management.'
  },
  {
    route: '/website-development',
    title: 'Website Development Course in Alwar | Web Designing Institute',
    desc: 'Learn responsive web design, WordPress, landing pages, and modern frontend development with zero coding required.'
  },
  {
    route: '/graphic-design',
    title: 'Best Graphic Design Course in Alwar | Graphic Design Institute in Rajasthan',
    desc: 'Learn Photoshop, Illustrator, visual branding, and professional creative design in Alwar.'
  },
  {
    route: '/video-editing',
    title: 'Best Video Editing Course in Alwar | Video Editing Institute',
    desc: 'Master Premiere Pro, After Effects, Reels editing, and video content production.'
  },
  {
    route: '/ai-digital-marketing',
    title: 'AI Digital Marketing Agency in Alwar & Rajasthan | AI Marketing Services - RizeWorld',
    desc: 'Harness cutting-edge AI tools like ChatGPT, Gemini, and Claude for digital marketing, SEO, and content creation.'
  },
  {
    route: '/privacy',
    title: 'Privacy Policy | RizeWorld Institute',
    desc: 'Read the privacy policy of RizeWorld Institute of AI & Digital Marketing.'
  },
  {
    route: '/terms',
    title: 'Terms of Service | RizeWorld Institute',
    desc: 'Read the terms and conditions for RizeWorld Institute.'
  },
  {
    route: '/certificate',
    title: 'Verify & Download Certificate | RizeWorld Institute',
    desc: 'Verify authentic digital marketing and course certificates issued by RizeWorld Institute.'
  },
  {
    route: '/trainers',
    title: 'Our Expert Trainers | RizeWorld Institute',
    desc: 'Meet industry mentors and experienced instructors at RizeWorld Institute of AI & Digital Marketing.'
  }
];

for (const page of staticPagesMeta) {
  const cleanRoute = page.route.slice(1);
  const canonicalUrl = `https://rizeworldinstitute.in${page.route}`;
  const metaTags = `
  <title>${escapeAttr(page.title)}</title>
  <meta name="description" content="${escapeAttr(page.desc)}" />
  <meta id="meta-robots" name="robots" content="index, follow" />
  <link rel="canonical" href="${canonicalUrl}" />
  <meta property="og:title" content="${escapeAttr(page.title)}" />
  <meta property="og:description" content="${escapeAttr(page.desc)}" />
  <meta property="og:url" content="${canonicalUrl}" />
`;

  let pageHtml = cleanIndexHtml;
  pageHtml = pageHtml.replace(/<title>[\s\S]*?<\/title>/, '');
  if (pageHtml.includes('<meta name="description"')) {
    pageHtml = pageHtml.replace(/<meta name="description"[^>]*>/, '');
  }
  pageHtml = pageHtml.replace('</head>', `${metaTags}\n</head>`);

  // Flat file only (e.g. dist/courses.html, dist/about.html)
  const flatFile = path.join(distDir, `${cleanRoute}.html`);
  fs.mkdirSync(path.dirname(flatFile), { recursive: true });
  fs.writeFileSync(flatFile, pageHtml, 'utf8');
}
console.log(`[Prerender] Statically generated ${staticPagesMeta.length} flat static page HTML shells!`);
console.log('[Prerender] Complete: Flat files generated without directory conflicts.');

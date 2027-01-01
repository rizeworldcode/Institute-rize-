import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useSpring } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Clock, ArrowRight, Layers, Rocket, GraduationCap, Brain, Palette, Video, TrendingUp, Search, BarChart3, Code, Users, Award, Zap, CheckCircle2, Quote, Star, MapPin, BookOpen, Briefcase, Volume2, VolumeX } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";


gsap.registerPlugin(ScrollTrigger);

const courses = [
  { icon: Search, title: "Search Engine Optimization", to: "/seo", linkText: "Explore SEO Training", desc: "Learn how websites appear on Google and how to improve their search rankings. Understand keyword research, on-page SEO, off-page SEO, technical SEO and link building.", color: "orange" },
  { icon: TrendingUp, title: "Social Media Marketing", to: "/social-media-marketing", linkText: "Explore Social Media Training", desc: "Learn how to manage social media pages, create engaging posts and build an online audience. Explore Instagram, Facebook, Pinterest and other popular platforms.", color: "green" },
  { icon: BarChart3, title: "Google Ads and Paid Marketing", to: "/performance-marketing", linkText: "Explore PPC Training", desc: "Understand how paid advertising works and how businesses reach the right customers. Learn Google Ads, PPC campaigns, audience targeting and campaign performance.", color: "orange" },
  { icon: Code, title: "Website Design and Development", to: "/website-development", linkText: "Explore Website Training", desc: "Learn how to create professional websites for businesses and personal brands. Understand website structure, design, WordPress and the basics of website management.", color: "green" },
  { icon: Palette, title: "Creative Graphic Design", to: "/graphic-design", linkText: "Explore Graphic Design", desc: "Turn your ideas into attractive designs. Learn Canva, Photoshop, Figma, logo designing and other creative tools used for digital marketing and branding.", color: "orange" },
  { icon: Video, title: "Video Editing and Content Creation", to: "/video-editing", linkText: "Explore Video Editing", desc: "Learn how to edit videos for social media, advertisements and online platforms. Understand video editing, visual storytelling and creative content production.", color: "green" },
  { icon: Brain, title: "Artificial Intelligence and AI Tools", to: "/ai-digital-marketing", linkText: "Explore AI Training", desc: "Learn how to use ChatGPT, Gemini, Claude, Midjourney and other AI tools. Understand prompt writing, AI content creation, automation and ways to save time with AI.", color: "orange" },
];


const videoTestimonials: { videoUrl: string; desc: string; posterUrl?: string }[] = [
  {
    videoUrl: "/video/video 1.mp4",
    posterUrl: "/images/reels/reel-1.jpg",
    desc: "\"RizeWorld transformed my career within 2 months.\""
  },
  {
    videoUrl: "/video/video 2.mp4",
    posterUrl: "/images/reels/reel-2.jpg",
    desc: "\"Hands-on projects made learning truly addictive.\""
  },
  {
    videoUrl: "/video/video 3.mp4",
    posterUrl: "/images/reels/reel-3.jpg",
    desc: "\"The practical exposure gave me immense confidence.\""
  },
  {
    videoUrl: "/video/video 4.mp4",
    posterUrl: "/images/reels/reel-4.jpg",
    desc: "\"From fundamentals to landing high-paying opportunities.\""
  },
  {
    videoUrl: "/video/video 5.mp4",
    posterUrl: "/images/reels/reel-5.jpg",
    desc: "\"Practical real-world mentorship that accelerated my growth.\""
  },
  {
    videoUrl: "/video/video 6.mp4",
    posterUrl: "/images/reels/reel-6.jpg",
    desc: "\"Practical learning and real guidance that built my confidence in digital marketing.\""
  }
];


const faqs = [
  { q: "Can I join an AI course without any previous experience?", a: "Yes. Our AI training starts with basic concepts and gradually moves towards practical tools and applications. Beginners can learn how to use ChatGPT, Gemini and other AI platforms." },
  { q: "Which digital marketing course is best for beginners?", a: "A good digital marketing course should cover SEO, social media marketing, Google Ads, content creation and website basics. Practical training also helps you understand how these skills work in real situations." },
  { q: "Can I learn AI and digital marketing online?", a: "Yes. You can learn AI and digital marketing from home through online classes. With proper guidance and regular practice, you can develop useful skills without needing previous experience." },
  { q: "Do I get a certificate after completing the course?", a: "Yes. Students completing the AI and Digital Marketing Master Course receive two certificates according to the course structure." },
  { q: "Does the course include practical projects and internship opportunities?", a: "Yes. The course includes practical learning and a two-month free internship opportunity to help students understand how digital marketing skills are used in real work." },
  { q: "Can working people join your AI and digital marketing course?", a: "Yes. Students, freshers and working people can explore our training programmes to develop new skills and improve their professional knowledge." },
  { q: "Will I get placement support after completing the course?", a: "We provide career guidance, interview preparation and placement assistance to help students explore suitable job opportunities." }
];


const heroCourseData: any = {
  master: {
    title: "AI & Digital Marketing Master Course",
    desc: "This flagship program seamlessly blends into the modern digital landscape. Master our comprehensive curriculum with 4-month training + 2-month free internship.",
    stats: [
      { text: "16 Weeks (4 Mos)", icon: <Clock size={16} /> },
      { text: "2 Mos Free Internship", icon: <Briefcase size={16} /> },
      { text: "2 Certificates", icon: <Award size={16} /> },
      { text: "100% Placement", icon: <Zap size={16} /> }
    ]
  },
  individual: {
    title: "Individual Modules",
    desc: "AI Tools+DM basics, Graphic Design+Photoshop, Video Editing, SMO, SEO, Performance Marketing, Website Development.",
    stats: [
      { text: "Flexible Duration", icon: <Clock size={16} /> },
      { text: "Pick Any Module", icon: <BookOpen size={16} /> },
      { text: "Personalized", icon: <Users size={16} /> },
      { text: "Skill Specific", icon: <Briefcase size={16} /> }
    ]
  },
  combo: {
    title: "Combo Packages",
    desc: "Marketing Pro (SEO+SMO+Performance), Creative Pro (Graphic+Video), Tech Pro (Web Dev+AI Tools).",
    stats: [
      { text: "Package Based", icon: <Clock size={16} /> },
      { text: "2-3 Modules", icon: <BookOpen size={16} /> },
      { text: "Specialized", icon: <Users size={16} /> },
      { text: "Career Focused", icon: <Briefcase size={16} /> }
    ]
  }
};

export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);

  const [activeHeroCourse] = useState('master');


  useEffect(() => {
    const hero = heroRef.current;
    const cleanups: (() => void)[] = [];

    // Hero GSAP animations scoped in context
    const ctx = gsap.context(() => {
      if (hero) {
        // Removed parallax effect as user requested a simple background
        // gsap.to(hero.querySelector(".hero-bg"), {
        //   yPercent: 30,
        //   ease: "none",
        //   scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
        // });
        gsap.fromTo(
          hero.querySelectorAll(".hero-title span"),
          { y: 120, opacity: 0, rotateX: 40 },
          { y: 0, opacity: 1, rotateX: 0, duration: 1.4, stagger: 0.12, ease: "power4.out", delay: 0.2 }
        );
        gsap.fromTo(
          hero.querySelector(".hero-sub"),
          { y: 40, opacity: 0, filter: "blur(10px)" },
          { y: 0, opacity: 1, filter: "blur(0px)", duration: 1.2, ease: "power3.out", delay: 0.8 }
        );

        gsap.fromTo(
          hero.querySelectorAll(".floating-card"),
          { y: 60, opacity: 0, scale: 0.9 },
          { y: 0, opacity: 1, scale: 1, duration: 1.2, stagger: 0.15, ease: "back.out(1.5)", delay: 1.3 }
        );
      }
    });

    // Marquee tilt
    const tiltCards = document.querySelectorAll(".tilt-card");
    const tiltMove = (e: Event) => {
      const card = e.currentTarget as HTMLElement;
      const rect = card.getBoundingClientRect();
      const x = (e as MouseEvent).clientX - rect.left;
      const y = (e as MouseEvent).clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rotateY = ((x - cx) / cx) * 8;
      const rotateX = -((y - cy) / cy) * 8;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-8px)`;
    };
    const tiltLeave = (e: Event) => {
      const card = e.currentTarget as HTMLElement;
      card.style.transform = "perspective(1000px) rotateX(0) rotateY(0) translateY(0)";
    };

    tiltCards.forEach((card) => {
      card.addEventListener("mousemove", tiltMove);
      card.addEventListener("mouseleave", tiltLeave);
      cleanups.push(() => {
        card.removeEventListener("mousemove", tiltMove);
        card.removeEventListener("mouseleave", tiltLeave);
      });
    });

    // Magnetic buttons
    const magneticBtns = document.querySelectorAll(".magnetic-btn");
    const magneticMove = (e: Event) => {
      const btn = e.currentTarget as HTMLElement;
      const rect = btn.getBoundingClientRect();
      const x = (e as MouseEvent).clientX - rect.left - rect.width / 2;
      const y = (e as MouseEvent).clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
    };
    const magneticLeave = (e: Event) => {
      const btn = e.currentTarget as HTMLElement;
      btn.style.transform = "translate(0, 0)";
    };

    magneticBtns.forEach((btn) => {
      btn.addEventListener("mousemove", magneticMove);
      btn.addEventListener("mouseleave", magneticLeave);
      cleanups.push(() => {
        btn.removeEventListener("mousemove", magneticMove);
        btn.removeEventListener("mouseleave", magneticLeave);
      });
    });

    return () => {
      ctx.revert();
      cleanups.forEach((c) => c());
    };
  }, []);

  const homeSchemas = [
    {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      "@id": "https://rizeworldinstitute.in/#educationalorganization",
      "name": "RizeWorld Institute of AI & Digital Marketing",
      "alternateName": "RizeWorld Institute",
      "legalName": "Rizeworld Digital Marketing Private Limited",
      "description": "Premium AI and Digital Marketing training institute in Alwar, Rajasthan offering comprehensive courses in SEO, SMO, Performance Marketing, Graphic Design, Video Editing, Website Development, and AI Tools.",
      "url": "https://rizeworldinstitute.in/",
      "logo": {
        "@type": "ImageObject",
        "@id": "https://rizeworldinstitute.in/#logo",
        "url": "https://rizeworldinstitute.in/logo/rizeworld-institute-logo.png",
        "width": 1080,
        "height": 1080,
        "caption": "RizeWorld Institute of AI & Digital Marketing Official Logo"
      },
      "image": {
        "@type": "ImageObject",
        "@id": "https://rizeworldinstitute.in/#primaryimage",
        "url": "https://rizeworldinstitute.in/images/rizeworld-institute-alwar-campus.webp",
        "contentUrl": "https://rizeworldinstitute.in/images/rizeworld-institute-alwar-campus.webp",
        "caption": "RizeWorld Institute of AI and Digital Marketing Campus",
        "representativeOfPage": true,
        "width": 1200,
        "height": 800
      },
      "telephone": "+91-8302277092",
      "email": "rizeworldinstitute@gmail.com",
      "foundingDate": "2023",
      "numberOfEmployees": { "@type": "QuantitativeValue", "value": 10 },
      "sameAs": [
        "https://www.instagram.com/rizeworldinstitute",
        "https://www.linkedin.com/company/rizeworld-institute/"
      ],
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "C197, near Telco Circle, UIT colony, Shalimar Nagar",
        "addressLocality": "Alwar",
        "addressRegion": "Rajasthan",
        "postalCode": "301001",
        "addressCountry": "IN"
      },
      "hasOfferCatalog": {
        "@type": "OfferCatalog",
        "name": "Digital Marketing & AI Courses",
        "itemListElement": [
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "Master Course in AI & Digital Marketing", "url": "https://rizeworldinstitute.in/master-course" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "SEO Course", "url": "https://rizeworldinstitute.in/seo" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "Social Media Marketing Course", "url": "https://rizeworldinstitute.in/social-media-marketing" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "Performance Marketing Course", "url": "https://rizeworldinstitute.in/performance-marketing" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "Graphic Design Course", "url": "https://rizeworldinstitute.in/graphic-design" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "Video Editing Course", "url": "https://rizeworldinstitute.in/video-editing" } },
          { "@type": "Offer", "itemOffered": { "@type": "Course", "name": "AI Digital Marketing Course", "url": "https://rizeworldinstitute.in/ai-digital-marketing" } }
        ]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      "@id": "https://rizeworldinstitute.in/#organization",
      "name": "RizeWorld Institute",
      "alternateName": "RizeWorld Institute",
      "url": "https://rizeworldinstitute.in/",
      "logo": "https://rizeworldinstitute.in/logo/rizeworld-institute-logo.png",
      "contactPoint": {
        "@type": "ContactPoint",
        "telephone": "+91-8302277092",
        "contactType": "customer service",
        "areaServed": "IN",
        "availableLanguage": ["English", "Hindi"]
      },
      "sameAs": [
        "https://www.instagram.com/rizeworldinstitute",
        "https://www.linkedin.com/company/rizeworld-institute/"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "@id": "https://rizeworldinstitute.in/#localbusiness",
      "name": "RizeWorld Institute of AI & Digital Marketing",
      "description": "Premium AI and Digital Marketing training institute offering courses in SEO, Performance Marketing, Graphic Design, Video Editing, and AI Tools in Alwar, Rajasthan.",
      "url": "https://rizeworldinstitute.in/",
      "telephone": "+91-8302277092",
      "email": "rizeworldinstitute@gmail.com",
      "image": "https://rizeworldinstitute.in/images/rizeworld-institute-alwar-campus.webp",
      "logo": "https://rizeworldinstitute.in/logo/rizeworld-institute-logo.png",
      "priceRange": "₹₹",
      "currenciesAccepted": "INR",
      "paymentAccepted": "Cash, Credit Card, UPI, Bank Transfer",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "C197, near Telco Circle, UIT colony, Shalimar Nagar",
        "addressLocality": "Alwar",
        "addressRegion": "Rajasthan",
        "postalCode": "301001",
        "addressCountry": "IN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 27.5539,
        "longitude": 76.6266
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "09:00",
        "closes": "19:00"
      },
      "sameAs": [
        "https://www.instagram.com/rizeworldinstitute",
        "https://www.linkedin.com/company/rizeworld-institute/"
      ]
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": "https://rizeworldinstitute.in/#website",
      "name": "RizeWorld Institute",
      "description": "Premium AI and Digital Marketing training institute in India.",
      "url": "https://rizeworldinstitute.in/",
      "inLanguage": "en-IN",
      "potentialAction": {
        "@type": "SearchAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "https://rizeworldinstitute.in/courses?search={search_term_string}"
        },
        "query-input": "required name=search_term_string"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map((faq) => ({
        "@type": "Question",
        "name": faq.q,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.a
        }
      }))
    },
    {
      "@context": "https://schema.org",
      "@type": "SiteNavigationElement",
      "name": ["Home", "Courses", "Master Course", "About", "Blog", "Contact", "Our Locations", "Hire From Us", "Trainers"],
      "url": [
        "https://rizeworldinstitute.in/",
        "https://rizeworldinstitute.in/courses",
        "https://rizeworldinstitute.in/master-course",
        "https://rizeworldinstitute.in/about",
        "https://rizeworldinstitute.in/blog",
        "https://rizeworldinstitute.in/contact",
        "https://rizeworldinstitute.in/location",
        "https://rizeworldinstitute.in/hire-from-us",
        "https://rizeworldinstitute.in/trainers"
      ]
    }
  ];


  return (
    <main className="relative">

      <SEO
        title="Best Digital Marketing Course in India | Digital Marketing Institute India"
        description="Enroll in the Best Digital Marketing Course in India at RizeWorld Institute. Master AI tools, paid ads, SEO, and join the top Digital Marketing Training India."
        canonicalPath=""
        schemas={homeSchemas}
      />
      {/* ============ HERO ============ */}
      {/* ============ BENTO-BOX HERO ============ */}
      <section ref={heroRef} className="relative w-full min-h-dvh md:h-screen p-4 md:p-6 bg-white overflow-hidden flex flex-col">
        {/* Main Rounded Container */}
        <div className="relative w-full flex-1 rounded-[3rem] overflow-hidden bg-neutral-900 shadow-[0_20px_50px_rgba(0,0,0,0.1)] flex flex-col pb-4 md:pb-0">
          {/* Background Image */}
          <img
            src="/hero/hero.jpeg"
            alt="Futuristic Campus"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-b from-black/10 via-black/20 to-black/60" />

          {/* Content Wrapper */}
          <div className="relative z-10 flex flex-col lg:flex-row flex-1 w-full h-full pt-24 md:pt-32 pb-8 px-6 md:px-12 lg:px-16 xl:px-24 gap-8">

            {/* Main Left-Aligned Typography */}
            <div className="flex-1 flex flex-col justify-center w-full pointer-events-none lg:max-w-2xl xl:max-w-3xl">
              <h1 className="hero-title font-display text-4xl md:text-5xl lg:text-[3.5rem] xl:text-[4.5rem] font-semibold text-white leading-[1.1] tracking-tight drop-shadow-[0_10px_30px_rgba(0,0,0,0.8)] mb-4 md:mb-6">
                <span><span className="text-[#ed5923]">Online Marketing Course</span></span><br />
                <span className="text-white/90">for Students</span>
              </h1>
              <p className="hero-sub text-white/90 text-sm md:text-base lg:text-base xl:text-lg leading-relaxed font-medium max-w-xl drop-shadow-md">
                Want to learn digital marketing and build skills that companies need? Join RizeWorld Institute and learn AI tools, SEO, social media marketing, graphic design, Google Ads and more through practical training. Our online and classroom learning approach helps students, freshers and working people develop useful skills from the beginning.
              </p>
            </div>

            {/* Bottom Right Floating Glass Card */}
            <div className="floating-card relative lg:mt-auto self-start lg:self-end bg-white/10 backdrop-blur-2xl border border-white/20 rounded-[2.5rem] p-6 xl:p-8 lg:max-w-[340px] xl:max-w-[420px] shrink-0 w-full z-20 shadow-[0_30px_60px_rgba(0,0,0,0.3)] pointer-events-auto">

              <h3 className="font-display text-xl lg:text-xl xl:text-2xl font-bold text-white mb-2">{heroCourseData[activeHeroCourse].title}</h3>
              <div className="flex items-center gap-2 text-white/70 text-xs lg:text-sm mb-4 font-medium line-clamp-1">
                <MapPin size={14} className="shrink-0" /> C197, near Telco Circle, UIT colony, Shalimar Nagar, Alwar
              </div>
              <p className="text-white/80 text-xs lg:text-sm leading-relaxed mb-6 lg:mb-8 min-h-[40px] lg:min-h-[60px] line-clamp-3">
                {heroCourseData[activeHeroCourse].desc}
              </p>
              <div className="grid grid-cols-2 gap-3 lg:gap-4 text-white/90 text-xs lg:text-sm font-semibold border-t border-white/10 pt-4 lg:pt-6">
                {heroCourseData[activeHeroCourse].stats.map((stat: any, i: number) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-blue-500/80">{stat.icon}</span>
                    <span className="leading-tight">{stat.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============ MARQUEE ============ */}
      <section className="py-8 border-y border-white/5 overflow-hidden bg-premium-light">
        <div className="flex animate-marquee whitespace-nowrap">
          {[...Array(2)].map((_, idx) => (
            <div key={idx} className="flex items-center gap-12 pr-12">
              {["AI TOOLS", "PHOTOSHOP", "VIDEO EDITING", "SMO", "SEO", "GOOGLE ADS", "GRAPHIC DESIGN", "CHATGPT", "WEBSITE DEVELOPMENT", "SOCIAL MEDIA MARKETING"].map((t, j) => {
                const colors = ['text-blue-600', 'text-yellow-500', 'text-orange-500', 'text-green-600'];
                return (
                  <div key={j} className="flex items-center gap-12">
                    <span className={`font-display text-3xl md:text-5xl font-extrabold transition-colors ${colors[j % colors.length]} hover:opacity-80`}>{t}</span>
                    <span className="text-orange-500/70 text-2xl md:text-4xl font-bold select-none">✦</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {/* ============ PREMIUM COURSES ============ */}
      <section className="py-32 relative overflow-hidden bg-premium-light">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-linear-to-bl from-blue-600/5 to-transparent blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[50vw] h-[50vw] bg-linear-to-tr from-orange-500/5 to-transparent blur-[100px] rounded-full pointer-events-none" />

        <div className="max-w-340 mx-auto px-6 relative">
          <Reveal y={40}>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
              <div className="max-w-2xl">
                <div className="premium-pill inline-flex items-center gap-2 text-xs font-bold tracking-[0.2em] text-neutral-600 mb-6 uppercase">
                  <Layers size={13} className="text-blue-600" />
                  WHAT YOU WILL LEARN
                </div>
                <h2 className="font-display text-5xl md:text-7xl font-black text-neutral-900 tracking-tighter leading-[0.95]">
                  7 Modules.<br />
                  <span className="gradient-text">One Complete Career.</span>
                </h2>
              </div>
              <p className="text-lg text-neutral-500 max-w-md md:text-right font-medium">
                Learn the skills needed to work in digital marketing, create online content and promote businesses. Each module focuses on practical knowledge that you can use in real projects.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((c, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <Link to={c.to} className={`block group relative h-full glass-card p-10 hover:-translate-y-1 overflow-hidden transition-all duration-500 border-2 ${c.color === "orange" ? "border-orange-500/20 hover:border-orange-500/40" : "border-green-600/20 hover:border-green-600/40"
                  }`}>
                  {/* Hover gradient background reveal */}
                  <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${c.color === "orange" ? "bg-orange-500/10" : "bg-green-500/10"
                    }`} />

                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-12">
                      <div className={`w-16 h-16 rounded-[1.25rem] flex items-center justify-center transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6 animate-float-slow shadow-sm ${c.color === "orange" ? "bg-orange-50 text-orange-500" : "bg-green-50 text-green-600"
                        }`}>
                        <c.icon size={28} strokeWidth={2} />
                      </div>
                      <span className="font-display text-4xl font-black text-neutral-800 group-hover:text-neutral-900 transition-colors">
                        0{i + 1}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-neutral-900 mb-4 leading-tight group-hover:text-blue-600 transition-colors">{c.title}</h3>
                    <p className="text-neutral-700 leading-relaxed font-medium mb-8 grow">{c.desc}</p>

                    <div className="mt-auto flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-neutral-800 group-hover:text-blue-600 transition-colors">
                      <span className="relative overflow-hidden">
                        <span className="inline-block group-hover:-translate-y-full transition-transform duration-300">{c.linkText}</span>
                        <span className="absolute left-0 top-0 inline-block translate-y-full group-hover:translate-y-0 transition-transform duration-300">{c.linkText}</span>
                      </span>
                      <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}

            {/* The 8th card (Call to action) */}
            <Reveal delay={0.7}>
              <div className="group relative h-full premium-card-dark p-10 flex flex-col items-center justify-center text-center overflow-hidden transition-all duration-500 hover:-translate-y-1 border-2 border-blue-500/30 hover:border-blue-500/50">
                <div className="absolute inset-0 bg-grid opacity-20" />
                <div className="absolute inset-0 bg-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-[1.25rem] bg-blue-600 flex items-center justify-center mx-auto mb-6 animate-float shadow-[0_20px_40px_-10px_rgba(65,104,178,0.4)] group-hover:scale-110 transition-transform duration-500 text-white">
                    <GraduationCap size={28} />
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mb-4">Master Course</h3>
                  <p className="text-white/70 font-medium mb-8">4 Months Training + 2 Months Free Internship & 100% placement assistance.</p>

                  <Link to="/master-course" className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-neutral-900 font-bold text-sm hover:scale-105 transition-transform">
                    View Details <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="mt-14 flex justify-center">
            <Link
              to="/courses"
              className="magnetic-btn inline-flex items-center gap-3 px-8 py-4 rounded-full bg-neutral-900 text-white font-bold text-base shadow-[0_20px_40px_-12px_rgba(0,0,0,0.25)] hover:bg-blue-600 transition-colors"
            >
              Explore All Courses <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* ============ VIDEO TESTIMONIALS — BloomRow Style ============ */}
      <VideoTestimonialsSection />

      {/* ============ ABOUT/WHY US ============ */}
      <section className="py-24 md:py-32 bg-premium-light relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-start">
          <div className="flex flex-col gap-10">
            <Reveal>
              <div className="relative w-full">
                <div className="rounded-[3rem] overflow-hidden shadow-luxury border border-neutral-100">
                  <img src="/images/rize.png" alt="RizeWorld" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
                {/* Floating cards */}
                <div className="absolute -bottom-6 -right-6 lg:-bottom-10 lg:-right-10 w-64 premium-card-light p-6 hidden md:block z-10">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-lg">
                      <Award size={20} />
                    </div>
                    <div>
                      <div className="font-display font-bold text-neutral-900">Industry Certified</div>
                      <div className="text-xs text-neutral-500">Meta & Google Partner</div>
                    </div>
                  </div>
                  <div className="text-xs text-neutral-500">Recognized for excellence in AI & digital education.</div>
                </div>
                <div className="absolute -top-6 -left-6 lg:-top-8 lg:-left-8 w-40 premium-card-light rounded-3xl p-4 animate-float-slow hidden md:block z-10 shadow-lg">
                  <div className="font-display font-extrabold text-3xl text-neutral-900">4.9★</div>
                  <div className="text-xs text-neutral-500">Student Rating</div>
                  <div className="flex mt-1">
                    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={10} fill="#4168b2" className="text-blue-500" />)}
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="relative w-full mt-4 lg:mt-8">
                <div className="rounded-[3rem] overflow-hidden shadow-luxury border border-neutral-100">
                  <img src="/images/led mentorship.jpg" alt="Expert-led mentorship" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="relative w-full">
                <div className="rounded-[3rem] overflow-hidden shadow-luxury border border-neutral-100">
                  <img src="/images/live projects.jpg" alt="Live project-based learning" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.4}>
              <div className="relative w-full mt-6">
                <div className="rounded-[3rem] overflow-hidden shadow-luxury border border-neutral-100">
                  <img src="/images/small batch size.jpg" alt="Small batch sizes" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.5}>
              <div className="relative w-full mt-6">
                <div className="rounded-[3rem] overflow-hidden shadow-luxury border border-neutral-100">
                  <img src="/images/smart leaning.jpg" alt="Smart Learning for the Digital Era" className="w-full h-auto object-cover hover:scale-105 transition-transform duration-1000" />
                </div>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.2}>
            <div>
              <div className="premium-pill inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-blue-600 mb-5">
                WHY RIZEWORLD
              </div>
              <h2 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight tracking-tight">
                A Learning Experience That <span className="gradient-text">Prepares You for Real Work</span>
              </h2>
              <p className="mt-6 text-lg text-neutral-500 leading-relaxed">
                Learning digital marketing is more than watching lessons or remembering definitions. At RizeWorld Institute, students get the opportunity to understand tools, practise different skills and work on activities related to real business needs.
              </p>
              <p className="mt-4 text-lg text-neutral-500 leading-relaxed">
                Whether you are looking for an AI course for new learners, an SEO institute for beginners or practical digital marketing training, our learning approach helps you move forward step by step.
              </p>

              <StackingCards />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ MASTER COURSE CTA ============ */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="relative premium-card-dark overflow-hidden">
              <img src="/images/master-course.jpg" alt="" className="absolute inset-0 w-full h-full object-cover opacity-20 mix-blend-overlay" />
              <div className="absolute inset-0 bg-[#0d0a1a]" />
              <div className="relative p-10 md:p-20 text-neutral-900">
                <div className="grid lg:grid-cols-2 gap-10 items-center">
                  <div>
                    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 text-xs font-bold tracking-widest text-white mb-5">
                      <Award size={13} /> FLAGSHIP PROGRAM
                    </div>
                    <h2 className="font-display text-4xl md:text-6xl font-extrabold leading-tight text-white">
                      AI and Digital Marketing <br /><span className="text-[#fcbf12]">Master Course</span>
                    </h2>
                    <p className="mt-6 text-lg text-white/80">
                      Build your digital skills with a course that brings artificial intelligence and digital marketing together. Learn popular AI tools, SEO, social media marketing, Google Ads, graphic design, website development and video editing.
                    </p>
                    <p className="mt-4 text-base text-white/75">
                      Start with the basics, practise different skills and understand how to use them for real business projects.
                    </p>
                    <div className="mt-8 flex flex-wrap gap-3">
                      {["4 Months of Professional Training", "2 Months of Free Internship", "2 Course Certificates", "Practical Project Experience"].map((t, i) => (
                        <span key={i} className="px-4 py-2 rounded-full glass-dark bg-white/10 border border-white/20 text-sm font-medium text-white">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div className="p-8 bg-white/90 backdrop-blur-3xl border border-white/90 shadow-luxury rounded-3xl">

                    <div className="mt-6 space-y-3">
                      {[
                        "4 Months of Professional Training",
                        "2 Months of Free Internship",
                        "2 Course Certificates",
                        "Practical Project Experience",
                        "AI Tools and Digital Marketing Skills",
                        "Career and Placement Assistance",
                      ].map((f, i) => (
                        <div key={i} className="flex items-center gap-3">
                          <CheckCircle2 size={16} className="text-green-600 shrink-0" />
                          <span className="text-sm">{f}</span>
                        </div>
                      ))}
                    </div>
                    <Link
                      to="/master-course"
                      className="w-full mt-8 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-full bg-blue-600 text-white font-bold shadow-[0_20px_40px_-10px_rgba(65,104,178,0.4)] hover:scale-105 transition-transform duration-300"
                    >
                      Explore Course Details <ArrowRight size={16} />
                    </Link>
                    <p className="mt-3 text-center text-xs text-neutral-500 font-medium">
                      No previous experience required. Start learning step by step.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ FAQ ============ */}
      <section className="py-24 md:py-32 bg-premium-light">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <div className="premium-pill inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold text-orange-600 mb-4">
                QUESTIONS ANSWERED
              </div>
              <h2 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 tracking-tight">
                Got <span className="gradient-text">Questions?</span>
              </h2>
              <p className="mt-4 text-base md:text-lg text-neutral-500 max-w-2xl mx-auto">
                Choosing the right course is an important step. Here are some common questions to help you understand our courses, training process and learning opportunities.
              </p>
            </div>
          </Reveal>

          <div className="space-y-4">
            {faqs.map((f, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <FaqItem q={f.q} a={f.a} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ FINAL CTA ============ */}
      <section className="py-24 md:py-32 relative overflow-hidden bg-premium-light">
        <div className="absolute inset-0 bg-blue-600 opacity-5" />
        <div className="absolute top-0 left-0 w-96 h-96 bg-blue-600 opacity-20 blur-3xl rounded-full" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-orange-500 opacity-20 blur-3xl rounded-full" />

        <div className="relative max-w-5xl mx-auto px-6 text-center">
          <Reveal>
            <div className="premium-card-dark p-12 md:p-20 relative overflow-hidden">
              <div className="absolute inset-0 bg-grid opacity-20" />
              <Rocket size={42} className="text-blue-400 mx-auto mb-6 relative z-10" />
              <h2 className="font-display text-5xl md:text-8xl font-extrabold text-white leading-none tracking-tight relative z-10">
                Ready to <span className="gradient-text">Rise?</span>
              </h2>
              <p className="mt-8 text-xl text-white/70 max-w-2xl mx-auto relative z-10">
                Your next opportunity could start with one new skill. Learn digital marketing, explore AI tools and take a step towards building a career you feel confident about.
              </p>
              <div className="mt-10 flex flex-col sm:flex-row justify-center items-center gap-3 sm:gap-4 relative z-10">
                <Link
                  to="/courses"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 md:px-10 md:py-5 rounded-full bg-blue-600 text-white font-bold text-sm md:text-lg shadow-[0_20px_40px_-10px_rgba(65,104,178,0.4)] hover:scale-105 transition-transform"
                >
                  Start Your Learning Journey
                  <ArrowRight size={20} />
                </Link>
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-6 py-3.5 md:px-10 md:py-5 rounded-full premium-pill text-neutral-900 font-semibold text-sm md:text-lg hover:scale-105 transition-transform"
                >
                  Get Free Consultation
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function StackingCards() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  const items = [
    { t: "Expert Mentorship", d: "Learn with guidance from experienced trainers who explain concepts in simple language and help you understand how different marketing tools work.", icon: Award, color: "bg-blue-600" },
    { t: "Practical Learning", d: "Get the chance to practise what you learn through activities, assignments and projects instead of depending only on theory.", icon: Zap, color: "bg-orange-500" },
    { t: "Small Batch Sizes", d: "Learn in a comfortable environment where you can ask questions, interact with trainers and get better attention during your training.", icon: Users, color: "bg-green-600" },
    { t: "Smart Learning with AI", d: "Discover how AI tools can help you create content, research ideas, design graphics and complete everyday marketing tasks.", icon: Brain, color: "bg-yellow-500" },
    { t: "Career and Placement Support", d: "Get guidance on building your portfolio, preparing for interviews and understanding career opportunities in digital marketing.", icon: Briefcase, color: "bg-rose-500" },
  ];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const cards = cardsRef.current.filter(Boolean) as HTMLDivElement[];
    if (cards.length === 0) return;

    const mm = gsap.matchMedia();

    // Only apply scroll pinning on desktop (min-width: 1024px)
    mm.add("(min-width: 1024px)", () => {
      cards.forEach((card, i) => {
        const isLast = i === cards.length - 1;

        ScrollTrigger.create({
          trigger: card,
          start: "top 15%",
          end: isLast ? "bottom bottom" : "bottom 15%",
          pin: true,
          pinSpacing: false,
          scrub: 1,
          onUpdate: (self) => {
            if (!isLast) {
              const progress = self.progress;
              gsap.set(card, {
                scale: 1 - progress * 0.08,
                y: -progress * 80,
                opacity: 1 - progress * 0.6,
                filter: `brightness(${1 - progress * 0.3})`,
              });
            }
          },
        });
      });
    });

    return () => mm.revert();
  }, []);

  return (
    <div ref={containerRef} className="mt-10 relative">
      {items.map((f, i) => {
        const Icon = f.icon;
        return (
          <div
            key={i}
            ref={(el) => { cardsRef.current[i] = el; }}
            className="relative w-full mb-6"
            style={{ zIndex: items.length - i }}
          >
            <div className="bg-white border border-neutral-200 rounded-4xl p-8 md:p-10 shadow-[0_15px_35px_rgba(0,0,0,0.05)]">
              <div className="flex flex-col md:flex-row md:items-center gap-6">
                <div className={`w-20 h-20 md:w-24 md:h-24 rounded-4xl ${f.color} flex items-center justify-center shadow-[0_20px_50px_-12px_rgba(30,27,75,0.06)] border border-neutral-100 shrink-0`}>
                  <Icon size={36} className="text-white" />
                </div>
                <div className="flex-1">
                  <div className="text-[11px] font-bold tracking-widest text-neutral-500 mb-2">0{i + 1} / 0{items.length}</div>
                  <h3 className="font-display text-2xl md:text-3xl font-extrabold text-neutral-900 mb-3">{f.t}</h3>
                  <p className="text-neutral-500 text-base md:text-lg leading-relaxed">{f.d}</p>
                </div>
                <div className="hidden md:flex w-14 h-14 rounded-full bg-white/5 items-center justify-center shrink-0">
                  <span className="font-display font-extrabold text-2xl text-neutral-300">0{i + 1}</span>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function VideoTestimonialsSection() {
  const [open, setOpen] = useState<number | null>(null);
  const [activeSound, setActiveSound] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);

  const driftX = useSpring(0, { stiffness: 90, damping: 22, mass: 0.6 });
  const driftY = useSpring(0, { stiffness: 90, damping: 22, mass: 0.6 });

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry?.isIntersecting ?? false),
      { threshold: 0 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const gutter = 16;
  const unhoveredHeight = 336;
  const hoveredHeight = 480;

  const baseSeat = 180;
  const openWidth = 285;
  const shrunk = 165;

  const lastPointerType = useRef<string>("mouse");

  const easeTransition = { duration: 0.65, ease: [0.19, 1, 0.22, 1] };
  const fadeTransition = { duration: 0.4, ease: [0.19, 1, 0.22, 1] };

  const activeIndex = open !== null ? open : 0;

  return (
    <section className="relative overflow-hidden bg-[#0a0a0a] py-20" style={{ minHeight: hoveredHeight + 140 }}>
      {/* Dynamic blurred studio background from active card */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {videoTestimonials.map((t, i) => (
          <motion.div
            key={i}
            initial={false}
            animate={{ opacity: activeIndex === i ? 1 : 0 }}
            transition={fadeTransition}
            style={{
              position: "absolute", inset: 0,
              backgroundImage: `url(${t.posterUrl})`,
              backgroundSize: "cover", backgroundPosition: "center",
              filter: "blur(60px) brightness(0.45)",
              transform: "scale(1.25)",
              willChange: "opacity",
            }}
          />
        ))}
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Header */}
      <div className="relative z-10 text-center pb-14 px-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-mono font-semibold text-white/80 mb-4 tracking-wider uppercase">
          <Quote size={12} className="text-white" /> STUDENT STORIES
        </div>
        <h2 className="font-display text-4xl md:text-6xl font-extrabold text-white tracking-tight">
          Voices From Our <span className="text-blue-400">Learning Community</span>
        </h2>
        <p className="mt-4 text-sm md:text-base text-white/75 max-w-2xl mx-auto leading-relaxed">
          Every student&apos;s journey is different, and we love seeing their progress. Read what our students say about their learning experience, practical training and time at RizeWorld Institute.
        </p>
      </div>

      {/* Interactive Grid */}
      <div ref={sectionRef} className="relative z-10 px-4 md:px-10 max-w-7xl mx-auto overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div
          ref={rowRef}
          className="flex items-start justify-center w-fit mx-auto"
          style={{ gap: gutter, minHeight: hoveredHeight + 40 }}
          onPointerLeave={() => {
            setOpen(null);
            driftX.set(0);
            driftY.set(0);
          }}
        >
          {videoTestimonials.map((t, i) => {
            const isOpen = open === i;
            const isAudioOn = activeSound === i;
            const slot = open !== null ? (isOpen ? openWidth : shrunk) : baseSeat;
            const currentHeight = isOpen ? hoveredHeight : unhoveredHeight;

            return (
              <motion.div
                key={i}
                initial={false}
                animate={{ width: Math.round(slot) }}
                transition={easeTransition}
                style={{ position: "relative", flex: "0 0 auto" }}
              >
                {/* Monospace Column Number above */}
                <motion.div
                  initial={false}
                  animate={{ opacity: open !== null && !isOpen ? 0.4 : 0.85 }}
                  transition={fadeTransition}
                  style={{
                    fontSize: 13,
                    fontFamily: "monospace",
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    color: "#ffffff",
                    marginBottom: 12,
                  }}
                >
                  {String(i + 1).padStart(3, "0")}
                </motion.div>

                {/* Card Container */}
                <motion.div
                  animate={{ height: currentHeight }}
                  transition={easeTransition}
                  onPointerDown={(e) => {
                    lastPointerType.current = e.pointerType;
                  }}
                  onPointerEnter={(e) => {
                    lastPointerType.current = e.pointerType;
                    if (e.pointerType !== "touch") setOpen(i);
                  }}
                  onClick={() => {
                    if (lastPointerType.current === "touch") {
                      setOpen(isOpen ? null : i);
                    } else if (!isOpen) {
                      setOpen(i);
                    }
                  }}
                  onPointerMove={(e) => {
                    if (!isOpen) return;
                    const box = e.currentTarget.getBoundingClientRect();
                    const fx = (e.clientX - box.left) / box.width - 0.5;
                    const fy = (e.clientY - box.top) / box.height - 0.5;
                    driftX.set(-fx * 12);
                    driftY.set(-fy * 12);
                  }}
                  style={{
                    position: "relative",
                    width: "100%",
                    overflow: "hidden",
                    borderRadius: 8,
                    background: "#181818",
                    cursor: "pointer",
                    zIndex: isOpen ? 4 : 2,
                    willChange: "height, width",
                  }}
                >
                  {/* Media Content */}
                  <motion.div
                    initial={false}
                    animate={{ scale: isOpen ? 1.04 : 1 }}
                    transition={easeTransition}
                    style={{
                      position: "absolute", inset: 0,
                      x: isOpen ? driftX : 0,
                      y: isOpen ? driftY : 0,
                      willChange: "transform",
                    }}
                  >
                    {t.videoUrl ? (
                      <VideoPanel
                        src={t.videoUrl}
                        poster={t.posterUrl || ""}
                        muted={!isAudioOn}
                        running={inView && isOpen}
                      />
                    ) : (
                      <img
                        src={t.posterUrl || ""}
                        alt="Student Testimonial"
                        draggable={false}
                        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", userSelect: "none" }}
                      />
                    )}
                  </motion.div>

                  {/* Sound Toggle Button */}
                  {t.videoUrl && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveSound(isAudioOn ? null : i);
                      }}
                      className={`absolute top-3 right-3 z-30 p-2.5 rounded-full backdrop-blur-md transition-all duration-300 shadow-lg cursor-pointer ${isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"} ${isAudioOn
                        ? "bg-blue-600 text-white shadow-blue-500/50 scale-110"
                        : "bg-black/60 border border-white/20 text-white/80 hover:bg-black/80 hover:text-white"
                        }`}
                      title={isAudioOn ? "Mute Voice" : "Unmute Voice"}
                    >
                      {isAudioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </button>
                  )}

                  {/* Non-active dim layer */}
                  <motion.div
                    initial={false}
                    animate={{ opacity: open !== null && !isOpen ? 0.3 : 0 }}
                    transition={fadeTransition}
                    style={{ position: "absolute", inset: 0, background: "#000000", pointerEvents: "none" }}
                  />
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function VideoPanel({ src, poster, running, muted }: { src: string; poster?: string; running: boolean; muted: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = muted;
  }, [muted]);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    let cancelled = false;
    if (running) {
      v.currentTime = 0;
      const playPromise = v.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            if (!cancelled) {
              setIsVideoPlaying(true);
            } else {
              v.pause();
            }
          })
          .catch(() => {
            if (!cancelled) setIsVideoPlaying(false);
          });
      } else {
        setIsVideoPlaying(true);
      }
    } else {
      setIsVideoPlaying(false);
      v.pause();
    }
    return () => {
      cancelled = true;
    };
  }, [running, src]);

  useEffect(() => {
    const v = ref.current;
    return () => { if (v) v.pause(); };
  }, []);

  return (
    <div style={{ position: "relative", width: "100%", height: "100%" }}>
      <video
        ref={ref}
        src={src}
        poster={poster}
        muted={muted}
        loop
        playsInline
        preload={running ? "auto" : "none"}
        onPlaying={() => running && setIsVideoPlaying(true)}
        style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }}
      />
      {poster && (
        <img
          src={poster}
          alt="Student Review Thumbnail"
          draggable={false}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            objectPosition: "center",
            opacity: running && isVideoPlaying ? 0 : 1,
            transition: "opacity 0.28s ease",
            pointerEvents: "none",
            userSelect: "none",
          }}
        />
      )}
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div
      onClick={() => setOpen(!open)}
      className={`premium-card-light transition-all duration-500 cursor-pointer ${open ? "border-rize-blue shadow-[0_20px_40px_-10px_rgba(99,102,241,0.15)]" : ""
        }`}>
      <div className="w-full p-6 flex justify-between items-center gap-4 text-left">
        <span className="font-display font-bold text-neutral-900 text-lg">{q}</span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-500 ${open ? "bg-blue-600 rotate-45 text-white" : "bg-white/5 backdrop-blur-xl border border-white/10"
          }`}>
          <span className={`text-lg font-bold ${open ? "text-white" : "text-neutral-300"}`}>+</span>
        </div>
      </div>
      <div className={`overflow-hidden transition-all duration-500 ${open ? "max-h-64" : "max-h-0"}`}>
        <p className="px-6 pb-6 text-neutral-500 leading-relaxed">{a}</p>
      </div>
    </div>
  );
}

import { useState } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Users, Award, Brain, Briefcase, Target, TrendingUp, Heart, Lightbulb } from "lucide-react";
import Reveal from "../components/Reveal";
import { getApiUrl } from "../utils/api";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";


const reasons = [
  { icon: Brain, title: "AI-First Curriculum", desc: "Our students are trained to use AI tools in every marketing workflow — a rare edge in the industry." },
  { icon: Target, title: "Project-Based Learning", desc: "Every student graduates with a portfolio of 10+ real client projects, not theoretical assignments." },
  { icon: Users, title: "Small Batch Mentorship", desc: "Max 20 students per batch means personalized attention and quality skill development." },
  { icon: Award, title: "Industry-Recognized Skills", desc: "Meta & Google aligned curriculum ensures students meet hiring standards of top agencies." },
  { icon: TrendingUp, title: "Job-Ready in 16 Weeks + Internship", desc: "Our structured 4-month program + 2-month free internship produces professionals ready to contribute from day one." },
  { icon: Lightbulb, title: "Creative + Technical Blend", desc: "Rare combination of design, marketing, and tech skills in one holistic program." },
];

const skillHighlights = [
  { title: "AI Tools Mastery", skills: ["ChatGPT", "Midjourney", "Gemini", "Claude", "Workflow Automation"] },
  { title: "Creative Skills", skills: ["Photoshop", "Canva Pro", "Premiere Pro", "CapCut", "Brand Identity"] },
  { title: "Marketing Skills", skills: ["Meta Ads", "Google Ads", "SEO", "SMO", "Analytics"] },
  { title: "Tech Skills", skills: ["WordPress", "Webflow", "HTML/CSS", "Landing Pages", "E-commerce"] },
];

export interface Candidate {
  id: string;
  name: string;
  role: string;
  image: string;
  imageFit?: string;
  imageClassName?: string;
}

export const CANDIDATES: Candidate[] = [
  {
    id: "punit",
    name: "Punit Sharma",
    role: "Graphic Design",
    image: "/student/punit.png",
    imageFit: "object-contain object-bottom",
  },
  {
    id: "pitanshi",
    name: "Pitanshi",
    role: "Graphic Design",
    image: "/student/pitanshi.png",
    imageFit: "object-contain object-bottom",
  },
  {
    id: "sneha",
    name: "Sneha",
    role: "Graphic Design",
    image: "/student/sneha.png",
    imageFit: "object-contain object-bottom",
  },
  {
    id: "lovely",
    name: "Lovely",
    role: "Graphic Design",
    image: "/student/lovely.png",
    imageFit: "object-contain object-bottom",
  },
  {
    id: "niharika",
    name: "Niharika Yadav",
    role: "SEO",
    image: "/student/niharika.webp",
    imageFit: "object-contain object-bottom",
  },
  {
    id: "ishika",
    name: "Ishika Sachdeva",
    role: "SEO",
    image: "/student/ishika.webp",
    imageFit: "object-contain object-bottom",
    imageClassName: "translate-y-4 sm:translate-y-6",
  },
  {
    id: "pushpender",
    name: "Pushpender Singh",
    role: "SEO",
    image: "/student/pushpender.webp",
    imageFit: "object-contain object-bottom",
    imageClassName: "pt-8 sm:pt-10 origin-bottom",
  },
  {
    id: "aditya",
    name: "Aditya Purohit",
    role: "Video Editing",
    image: "/student/aditya.png",
    imageFit: "object-contain object-bottom",
  },
];

export default function HireFromUs() {
  const [form, setForm] = useState({ name: "", company: "", email: "", phone: "", message: "" });
  const [selectedCandidate, setSelectedCandidate] = useState<{ name: string; role: string } | null>(null);
  const [sent, setSent] = useState(false);

  const handleSelectCandidate = (candidateName: string, candidateRole: string) => {
    setSelectedCandidate({ name: candidateName, role: candidateRole });
    setForm((prev) => ({
      ...prev,
      message: `I am interested in hiring ${candidateName} (${candidateRole}). Please share portfolio and availability.`,
    }));
    const formElement = document.getElementById("inquiry-form");
    if (formElement) {
      formElement.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        const firstInput = formElement.querySelector("input") as HTMLInputElement;
        if (firstInput) firstInput.focus();
      }, 500);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    // Construct WhatsApp message
    const phoneNumber = "918302277092";
    const dateStr = new Date().toLocaleString();

    const messageTemplate = `💼 *NEW HIRING INQUIRY* 💼
━━━━━━━━━━━━━━━━━━━━━
🏢 *Company:* ${form.company}
👤 *Contact Person:* ${form.name}
📞 *Phone:* ${form.phone}
✉️ *Email:* ${form.email}
━━━━━━━━━━━━━━━━━━━━━
📝 *Requirements / Message:*
_${form.message || 'No additional requirements specified.'}_
━━━━━━━━━━━━━━━━━━━━━
📅 *Date:* ${dateStr}
🌐 *Source:* RizeWorld Website (Hire From Us)`;

    // Save to backend instead of local storage
    fetch(getApiUrl("/addInquiry"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: `${form.name} (${form.company})`,
        email: form.email,
        phone: form.phone,
        course: "Hiring Inquiry",
        message: form.message || "Hiring Inquiry"
      }),
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          console.log("Hiring inquiry saved to database");
        }
      })
      .catch(err => console.error("Error saving hiring inquiry:", err));

    // Open WhatsApp
    const url = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(messageTemplate)}`;
    window.open(url, '_blank');

    setSent(true);
    setTimeout(() => setSent(false), 4000);
    setForm({ name: "", company: "", email: "", phone: "", message: "" });
    setSelectedCandidate(null);
  };

  return (
    <main className="pt-28">
      <SEO
        title="Hire Digital Marketing Professionals | RizeWorld Recruitment"
        description="Hire Digital Marketing Experts and hire digital marketing interns. Select job ready digital marketers from our Digital Marketing Recruitment pool."
        canonicalPath="/hire-from-us"
        schemas={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": "https://rizeworldinstitute.in/hire-from-us#webpage",
            "name": "Hire Digital Marketing Professionals from RizeWorld Institute",
            "description": "Recruit skilled digital marketing graduates and interns from RizeWorld Institute. AI-trained, project-ready professionals for agencies and companies.",
            "url": "https://rizeworldinstitute.in/hire-from-us",
            "inLanguage": "en-IN",
            "breadcrumb": {
              "@type": "BreadcrumbList",
              "itemListElement": [
                { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://rizeworldinstitute.in/" },
                { "@type": "ListItem", "position": 2, "name": "Hire From Us", "item": "https://rizeworldinstitute.in/hire-from-us" }
              ]
            },
            "provider": {
              "@type": "EducationalOrganization",
              "@id": "https://rizeworldinstitute.in/#educationalorganization",
              "name": "RizeWorld Institute",
              "url": "https://rizeworldinstitute.in"
            }
          },
          {
            "@context": "https://schema.org",
            "@type": "Organization",
            "@id": "https://rizeworldinstitute.in/#organization",
            "name": "RizeWorld Institute",
            "url": "https://rizeworldinstitute.in",
            "description": "RizeWorld Institute trains and places job-ready digital marketing professionals, AI specialists, and creative designers for companies across India.",
            "contactPoint": {
              "@type": "ContactPoint",
              "telephone": "+91-8302277092",
              "contactType": "hiring",
              "email": "rizeworldinstitute@gmail.com",
              "areaServed": "IN",
              "availableLanguage": ["English", "Hindi"]
            }
          }
        ]}
      />

      {/* Hero */}
      <section className="relative pt-20 pb-20 overflow-hidden bg-white border-b border-neutral-100">
        <div className="max-w-7xl mx-auto px-6 relative">
          {/* Hero Heading & Intro */}
          <Reveal>
            <div className="max-w-4xl mb-12">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-600 mb-5">
                <Briefcase size={12} /> FOR COMPANIES & AGENCIES
              </div>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold text-neutral-900 leading-[1.08] tracking-tight">
                Hire <span className="text-blue-600">Digital Marketing</span> Professionals
              </h1>
              <p className="mt-6 text-lg text-neutral-600 max-w-2xl leading-relaxed">
                RizeWorld Institute is your destination for Digital Marketing Recruitment. Hire Job Ready Digital Marketers and Hire Digital Marketing Experts today for your business.
              </p>

            </div>
          </Reveal>

          {/* Framer-Style Candidate Cards - Exact Original Size */}
          <Reveal delay={0.15}>
            <div className="pt-2 flex flex-wrap gap-8 items-center">
              {CANDIDATES.map((candidate) => (
                <div
                  key={candidate.id}
                  className="group relative w-[320px] sm:w-[373px] h-[460px] sm:h-[497px] rounded-[16px] overflow-hidden cursor-pointer bg-neutral-900 shadow-2xl transition-all duration-500 hover:shadow-[0_25px_60px_rgba(0,0,0,0.35)] flex flex-col justify-end p-3 select-none"
                  onClick={() => handleSelectCandidate(candidate.name, candidate.role)}
                >
                  {/* Subtle Background Glow */}
                  <div className="absolute inset-0 bg-radial from-neutral-800/60 via-neutral-900 to-black pointer-events-none" />

                  {/* Member Photo */}
                  <img
                    src={candidate.image}
                    alt={`${candidate.name} - ${candidate.role}`}
                    className={`absolute inset-0 w-full h-full ${candidate.imageFit || "object-cover object-center"} ${candidate.imageClassName || ""} transition-transform duration-700 ease-out group-hover:scale-105`}
                  />

                  {/* Masking Gradient (Framer exact gradient) */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent pointer-events-none group-hover:from-black/95 transition-all duration-500" />

                  {/* Information Overlay Box */}
                  <div className="relative z-10 w-full backdrop-blur-md bg-[rgba(52,59,53,0.35)] border border-white/20 rounded-[12px] p-4 sm:p-5 flex items-center justify-between gap-3 transition-all duration-500 group-hover:bg-[rgba(52,59,53,0.6)] group-hover:border-white/30">
                    <div className="flex flex-col items-start min-w-0">
                      {/* Role Pill */}
                      <span className="inline-block px-3 py-1 rounded-full border border-white/40 text-[11px] sm:text-xs font-medium text-white tracking-wide uppercase mb-1.5 backdrop-blur-sm truncate max-w-full">
                        {candidate.role}
                      </span>
                      {/* Name */}
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-white tracking-tight truncate w-full">
                        {candidate.name}
                      </h3>
                    </div>

                    {/* Framer Icon / Arrow */}
                    <div className="w-10 h-10 rounded-full border border-white/30 bg-white/10 flex items-center justify-center text-white shrink-0 transition-transform duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-black shadow-md">
                      <ArrowUpRight size={20} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Why Collaborate */}
      <section className="py-20 bg-[#0f0f0f]">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-green text-xs font-semibold text-[#059669] mb-4">
                <Briefcase size={13} /> WHY COLLABORATE
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-white">
                Why <span className="gradient-text">RizeWorld?</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reasons.map((r, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 h-full hover:shadow-luxury hover:-translate-y-2 transition-all duration-500 group">
                  <div className="w-14 h-14 rounded-2xl gradient-orange flex items-center justify-center mb-5 shadow-luxury group-hover:scale-110 group-hover:rotate-6 transition-transform">
                    <r.icon size={24} className="text-white" />
                  </div>
                  <h3 className="font-display font-bold text-white mb-2 text-lg">{r.title}</h3>
                  <p className="text-sm text-neutral-400 leading-relaxed">{r.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Student Skill Highlights */}
      <section className="py-24 bg-[#0a0a0a]">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <div className="text-xs font-bold tracking-widest text-[#ff6b1a] mb-2">STUDENT CAPABILITIES</div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-white">
                Skills they <span className="gradient-text">bring to your team.</span>
              </h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {skillHighlights.map((s, i) => (
              <Reveal key={i} delay={i * 0.1}>
                <div className={`rounded-3xl p-6 h-full transition-all duration-500 hover:-translate-y-1 ${i % 2 === 0 ? "glass-orange hover:shadow-orange" : "glass-green hover:shadow-green"
                  }`}>
                  <div className="font-display font-bold text-white mb-4">{s.title}</div>
                  <div className="space-y-2">
                    {s.skills.map((skill, j) => (
                      <div key={j} className="flex items-center gap-2">
                        <CheckCircle2 size={14} className={i % 2 === 0 ? "text-[#ff6b1a]" : "text-[#10b981]"} />
                        <span className="text-sm text-neutral-300">{skill}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Training Quality */}
      <section className="py-24 bg-[#0f0f0f] relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div className="relative">
              <img src="/images/TRAINING QUALITY.jpg" alt="Training" className="w-full h-[500px] object-contain object-center bg-[#121212]/40 rounded-3xl shadow-luxury" />
              <div className="absolute -bottom-6 -right-6 w-48 bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-5 shadow-luxury hidden md:block">
                <Heart size={24} className="text-[#ff6b1a] mb-2" />
                <div className="font-display font-bold text-white">96% Satisfaction</div>
                <div className="text-xs text-neutral-400">From partner companies</div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div>
              <div className="text-xs font-bold tracking-widest text-[#ff6b1a] mb-2">TRAINING QUALITY</div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-white leading-tight">
                Trained to <span className="gradient-text">perform, not just know.</span>
              </h2>
              <p className="mt-6 text-lg text-neutral-400">
                Our students don't just learn concepts — they apply them daily through live projects, mock campaigns, and industry mentorship.
              </p>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  { v: "500+", l: "Hours of training" },
                  { v: "10+", l: "Live projects" },
                  { v: "100%", l: "Hands-on approach" },
                  { v: "20", l: "Max batch size" },
                ].map((s, i) => (
                  <div key={i} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-2xl p-4">
                    <div className="font-display text-3xl font-extrabold gradient-text">{s.v}</div>
                    <div className="text-xs text-neutral-400 mt-1">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Inquiry Form */}
      <section id="inquiry-form" className="py-24 bg-[#0a0a0a] relative overflow-hidden">
        <div className="absolute inset-0 bg-dots" />
        <div className="relative max-w-6xl mx-auto px-6 grid lg:grid-cols-2 gap-12">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-orange text-xs font-semibold text-[#ff6b1a] mb-5">
                <Briefcase size={12} /> LET'S TALK
              </div>
              <h2 className="font-display text-4xl md:text-5xl font-extrabold text-white leading-tight">
                Ready to <span className="gradient-text">collaborate?</span>
              </h2>
              <p className="mt-6 text-lg text-neutral-400">
                Tell us about your hiring needs. Our team will connect you with the right talent within 7 days.
              </p>

              <div className="mt-8 space-y-4">
                {[
                  "Dedicated talent matching",
                  "Pre-screened, job-ready candidates",
                  "Flexible hiring models (full-time, freelance, intern)",
                  "Post-hire support for 90 days",
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <CheckCircle2 size={18} className="text-[#10b981]" />
                    <span className="text-neutral-300">{f}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <form onSubmit={submit} className="bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8 shadow-luxury">
              <h3 className="font-display text-2xl font-bold text-white mb-6">Send inquiry</h3>
              {selectedCandidate && (
                <div className="mb-4 flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#ff6b1a]/15 border border-[#ff6b1a]/30 text-xs text-orange-400">
                  <span className="font-medium"> Selected Candidate: <strong>{selectedCandidate.name} ({selectedCandidate.role})</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCandidate(null);
                      setForm((prev) => ({ ...prev, message: "" }));
                    }}
                    className="text-neutral-400 hover:text-white underline cursor-pointer text-[11px]"
                  >
                    Clear
                  </button>
                </div>
              )}
              <div className="space-y-4">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your Name *"
                  className="w-full px-4 py-3 rounded-xl bg-white/60 border border-white/10 focus:border-[#ff6b1a] focus:outline-none transition-colors"
                />
                <input
                  required
                  value={form.company}
                  onChange={(e) => setForm({ ...form, company: e.target.value })}
                  placeholder="Company Name *"
                  className="w-full px-4 py-3 rounded-xl bg-white/60 border border-white/10 focus:border-[#ff6b1a] focus:outline-none transition-colors"
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email *"
                    className="w-full px-4 py-3 rounded-xl bg-white/60 border border-white/10 focus:border-[#ff6b1a] focus:outline-none transition-colors"
                  />
                  <div className="flex items-center w-full px-4 py-3 rounded-xl bg-white/60 border border-white/10 focus-within:border-[#ff6b1a] transition-colors">
                    <span className="text-neutral-500 font-semibold mr-2 border-r border-neutral-300/50 pr-2">+91</span>
                    <input
                      required
                      type="tel"
                      maxLength={10}
                      value={form.phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
                        setForm({ ...form, phone: val });
                      }}
                      placeholder="00000 00000"
                      className="w-full bg-transparent outline-none text-neutral-900 placeholder:text-neutral-500"
                    />
                  </div>
                </div>
                <textarea
                  rows={4}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Tell us about your hiring needs..."
                  className="w-full px-4 py-3 rounded-xl bg-white/60 border border-white/10 focus:border-[#ff6b1a] focus:outline-none transition-colors resize-none"
                />
                <button
                  type="submit"
                  className="magnetic-btn w-full py-4 rounded-full gradient-orange text-white font-bold shadow-orange btn-shine flex items-center justify-center gap-2"
                >
                  {sent ? "Sent! We'll reach out soon ✓" : <>Submit Inquiry <ArrowRight size={16} /></>}
                </button>
              </div>
            </form>
          </Reveal>
        </div>
      </section>

      {/* AEO Requirements Block */}
      <section className="py-20 bg-white border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">Talent Acquisition & Digital Marketing Recruitment</h2>
              <p className="mt-4 text-neutral-600 font-medium">Quick explanations formatted for answer engine snippets and corporate HR teams</p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">How to Hire Digital Marketing Professionals?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                You can <strong>Hire Digital Marketing Professionals</strong> by submitting your staffing requirements through our contact form. RizeWorld Institute matches you with candidates who fit your exact technical requirements within 7 business days.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why hire RizeWorld Institute graduates?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Our students receive rigorous Practical Learning under industry trainers, manage real-world projects, complete internship opportunities, and graduate as Job Ready Digital Marketers.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Benefits of hiring Digital Marketing Interns</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                When you hire digital marketing interns from RizeWorld Institute, you access candidates trained in SEO, paid campaigns, graphic design, and advanced generative AI tools (ChatGPT, Midjourney).
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What roles can our graduates fill?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                You can Hire SEO Specialists, Hire Google Ads Experts, Hire Social Media Managers, Hire Graphic Designers, Hire Video Editors, or Hire WordPress Developers from our pre-screened pool.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* GEO Optimization Blocks: Detailed Talents Directory Table */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">Talent Pool & Specialization Matrix</h2>
              <p className="mt-4 text-neutral-600 font-medium">Detailed reference directory for recruiting teams</p>
            </div>
          </Reveal>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm mb-12">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-900 text-white font-display text-sm">
                  <th className="p-4 border-r border-neutral-800">Specialization</th>
                  <th className="p-4 border-r border-neutral-800">Key Practical Capabilities</th>
                  <th className="p-4">Average Experience Equivalence</th>
                </tr>
              </thead>
              <tbody className="text-sm text-neutral-700">
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">SEO Specialists</td>
                  <td className="p-4 border-r border-neutral-200">Keyword Research, On-page/off-page SEO audits, organic strategy, link building</td>
                  <td className="p-4">Worked on 5+ live client portfolios</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Google Ads Experts</td>
                  <td className="p-4 border-r border-neutral-200">PPC campaign structure, conversion tracking setup, ROAS Optimization Training</td>
                  <td className="p-4">Managed active Google Ads budgets</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Managers</td>
                  <td className="p-4 border-r border-neutral-200">SMO layouts, profile optimization, viral video assembly, content calendars</td>
                  <td className="p-4">Maintained 3+ active social accounts</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">Graphic Designers & Developers</td>
                  <td className="p-4 border-r border-neutral-200">Photoshop Training, logo design, WordPress Development Course setups, CSS/Bootstrap</td>
                  <td className="p-4">Built 5+ websites & designed full branding kits</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <ExploreLinks activePath="/hire-from-us" />
    </main>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, CheckCircle2, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function SEOPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const seoPageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "SEO Course in Alwar & Rajasthan",
      "description": "Enroll in the leading SEO Course in Alwar at RizeWorld Institute. Recognized among the top SEO institutes in Alwar and SEO institutes in Rajasthan.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "RizeWorld Institute",
        "url": "https://rizeworldinstitute.in"
      },
      "educationalCredentialAwarded": "Certified SEO Specialist"
    }
  ];

  const faqs = [
    {
      q: "Which SEO course is best for beginners?",
      a: "If you are wondering which SEO course is best, choose a programme that covers keyword research, on-page SEO, technical SEO, off-page SEO and website analytics. Practical website projects can help you understand how these skills work."
    },
    {
      q: "Can I join an SEO institute without previous experience?",
      a: "Yes. Beginners can start learning SEO from basic concepts. You can gradually understand keyword research, website optimization and other techniques through practical training."
    },
    {
      q: "Is SEO academy online learning useful?",
      a: "Yes. An SEO academy online can provide flexible learning opportunities. Look for structured lessons, practical exercises and trainer guidance to develop your SEO knowledge."
    },
    {
      q: "What is included in an SEO certification programme?",
      a: "A good SEO certification programme should cover important topics such as keyword research, technical SEO, content optimization, link building and website performance analysis."
    },
    {
      q: "Can I learn link building and keyword research?",
      a: "Yes. You can learn backlink analysis, competitor research, guest posting and keyword planning as part of practical SEO training."
    },
    {
      q: "Does RizeWorld Institute provide an SEO certificate?",
      a: "Yes. Students who successfully complete the SEO training programme can receive a course certificate from RizeWorld Institute."
    },
    {
      q: "Can working professionals learn SEO online?",
      a: "Yes. Online SEO learning can help working professionals develop knowledge of website optimization, keyword research and search performance."
    }
  ];

  return (
    <main className="pt-28 bg-neutral-50 min-h-screen">
      <SEO
        title="Best SEO Course in Alwar | SEO Institutes in Rajasthan - RizeWorld"
        description="Join RizeWorld Institute for practical SEO training in Alwar, Rajasthan covering keyword research, on-page SEO, off-page SEO, technical SEO and live website projects."
        canonicalPath="/seo"
        schemas={seoPageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 bg-white border-b border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-600 mb-5 uppercase">
                <Search size={12} /> PROFESSIONAL SEO TRAINING PROGRAM
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                Master SEO with the Best <span className="text-blue-600">SEO Course in Alwar</span>
              </h1>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed font-medium">
                Want to learn how websites rank on Google and attract more visitors? Join RizeWorld Institute, an SEO institute for beginners, students and professionals. Our SEO course in Alwar, Rajasthan covers keyword research, on-page SEO, off-page SEO, technical SEO and website optimization.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Learn how to improve website visibility, find the right keywords and work on practical SEO projects with expert guidance.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
                  Enquire About SEO Course <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="bg-neutral-900 text-white rounded-4xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4 uppercase tracking-wide">Program Quick Overview</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-right">Professional SEO Training</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-neutral-400">Institute</span>
                  <span className="font-semibold text-right">RizeWorld Institute</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-neutral-400">Location</span>
                  <span className="font-semibold text-right">Alwar, Rajasthan</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-neutral-400">Level</span>
                  <span className="font-semibold text-right">Beginner to Advanced</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-neutral-400">Learning</span>
                  <span className="font-semibold text-right">Practical SEO Training</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-neutral-400">Method</span>
                  <span className="font-semibold text-right">Live Website Projects</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all flex items-center justify-center font-bold gap-2 text-sm">
                Book Free Demo Class
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* SEO Course Overview Block */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">
                Learn SEO from Basics to Advanced Techniques
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Looking for an SEO education center where you can understand search engines and website rankings? Our SEO study program introduces you to important SEO techniques through simple lessons and practical website activities.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What Is an SEO Course?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                An SEO course teaches you how to improve website visibility on Google. Learn keyword research, website optimization, content planning and link building. Our SEO training helps beginners understand how search engines work and how to improve organic traffic.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why Choose RizeWorld for SEO Training?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Choosing the right SEO certification institute is an important step in building your skills. At RizeWorld Institute, you learn through practical activities, website analysis and guided training. Our goal is to help you understand SEO beyond theory.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Benefits of Our SEO Course</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Build useful knowledge of website optimization, keyword research and organic search. Our SEO certificate training helps you understand the techniques used to improve website performance and search visibility.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Career Opportunities After SEO Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Develop skills that can help you explore opportunities as an SEO Executive, SEO Analyst, SEO Specialist or Freelance SEO Professional. Learn how businesses use SEO to reach customers and grow their online presence.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEO Training Curriculum Table & Steps */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">
                Complete SEO Training Course and Practical Learning
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Our SEO skill development institute focuses on the techniques used in real SEO work. From keyword research to website optimization, learn important skills through structured lessons and practical projects.
              </p>
            </div>
          </Reveal>

          <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white shadow-sm mb-12">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-neutral-900 text-white font-display text-sm">
                  <th className="p-4 border-r border-neutral-800">Module</th>
                  <th className="p-4 border-r border-neutral-800">Skills You Will Learn</th>
                  <th className="p-4">Practical Training</th>
                </tr>
              </thead>
              <tbody className="text-sm text-neutral-700">
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Keyword Research</td>
                  <td className="p-4 border-r border-neutral-200">Search intent, keyword analysis and competitor research</td>
                  <td className="p-4">Keyword research course online techniques</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">On-Page SEO</td>
                  <td className="p-4 border-r border-neutral-200">Meta titles, descriptions, headings and internal linking</td>
                  <td className="p-4">On-page website optimization</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Technical SEO</td>
                  <td className="p-4 border-r border-neutral-200">Crawling, indexing, sitemap, speed and schema</td>
                  <td className="p-4">Website SEO audits</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Off-Page SEO</td>
                  <td className="p-4 border-r border-neutral-200">Backlinks, guest posting, citations and outreach</td>
                  <td className="p-4">Link building course online techniques</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Content SEO</td>
                  <td className="p-4 border-r border-neutral-200">Blog writing, content planning and keyword placement</td>
                  <td className="p-4">SEO blog writing projects</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Local SEO</td>
                  <td className="p-4 border-r border-neutral-200">Google Business Profile and local search optimization</td>
                  <td className="p-4">Local SEO activities</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">SEO Analytics</td>
                  <td className="p-4 border-r border-neutral-200">Search Console, traffic analysis and Google Analytics SEO course</td>
                  <td className="p-4">Performance reporting</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-xl font-bold text-neutral-900">
              Three Steps of Practical SEO Training
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "STEP 01 · KEYWORD RESEARCH AND WEBSITE AUDIT",
                desc: "Learn keyword research course online techniques, understand search intent and discover how to identify website SEO problems."
              },
              {
                title: "STEP 02 · ON-PAGE AND CONTENT OPTIMIZATION",
                desc: "Explore on page SEO training online and understand how to improve website content, headings, meta descriptions and internal links."
              },
              {
                title: "STEP 03 · OFF-PAGE SEO AND LINK BUILDING",
                desc: "Learn off page SEO training course techniques, backlink analysis, guest posting and link building to improve website authority."
              }
            ].map((step, idx) => (
              <div key={idx} className="bg-white border border-neutral-200 rounded-2xl p-6">
                <h4 className="font-display font-bold text-neutral-900 mb-2">{step.title}</h4>
                <p className="text-sm text-neutral-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expert-Led SEO Training Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-neutral-900 mb-6">
                Professional SEO Training for Students and Beginners
              </h2>
              <div className="space-y-4 text-neutral-600 leading-relaxed mb-6 font-medium">
                <p>
                  Looking for an online SEO learning academy where you can develop practical skills? RizeWorld Institute provides structured SEO training to help learners understand search engines, website optimization and organic traffic.
                </p>
                <p>
                  Whether you are comparing an SEO academy online or searching for a reliable SEO training center online, our programme introduces you to important SEO tools and techniques through practical learning.
                </p>
                <p>
                  You can also explore the learning requirements for professional SEO certification online and understand which skills are important for an SEO career.
                </p>
              </div>
              <div className="space-y-3.5">
                {[
                  "Practical SEO learning with website projects",
                  "Beginner-friendly training and expert guidance",
                  "Keyword research and competitor analysis",
                  "Google Analytics and Search Console practice",
                  "On-page and off-page SEO techniques",
                  "SEO course with practical projects",
                  "Course certificate after successful completion",
                  "Career guidance and placement assistance"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="text-green-600 shrink-0" size={18} />
                    <span className="text-sm text-neutral-700 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="bg-linear-to-br from-blue-600 to-indigo-900 text-white rounded-3xl p-10 relative overflow-hidden">
              <h3 className="font-display text-2xl font-bold mb-4 uppercase">START YOUR SEO CAREER</h3>
              <p className="text-white/85 text-sm mb-6 leading-relaxed">
                Searching for the best online SEO training institute to develop your skills? Connect with our team, understand the course modules and book a free demo class.
              </p>
              <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-neutral-900 rounded-full font-bold hover:scale-105 transition-transform">
                Talk to Our Counsellor <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-neutral-100 border-t border-neutral-200">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">
                Frequently Asked Questions About SEO Courses
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-2xl mx-auto">
                Choosing an SEO course can be confusing when there are many learning options. Here are some common questions to help you understand SEO training and find a suitable programme.
              </p>
            </div>
          </Reveal>
          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} onClick={() => setOpenFaq(isOpen ? null : idx)} className="bg-white border border-neutral-200 rounded-2xl p-6 cursor-pointer transition-all">
                  <div className="flex justify-between items-center gap-4">
                    <span className="font-display font-bold text-neutral-900 text-lg">{faq.q}</span>
                    <span className="text-xl font-bold">{isOpen ? "-" : "+"}</span>
                  </div>
                  {isOpen && <p className="mt-4 text-neutral-600 text-sm leading-relaxed">{faq.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ExploreLinks activePath="/seo" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />

      {/* Final CTA Banner */}
      <section className="py-20 bg-white border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <Reveal>
            <div className="bg-neutral-900 text-white rounded-3xl p-10 md:p-16 shadow-xl">
              <h2 className="font-display text-3xl md:text-5xl font-extrabold leading-tight">
                Your SEO Career Starts with the Right Skills
              </h2>
              <p className="mt-5 text-neutral-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                Learn how Google works, understand website optimization and develop practical SEO knowledge. Start your learning journey with RizeWorld Institute and build skills that can help you explore opportunities in digital marketing.
              </p>
              <Link
                to="/contact"
                className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all"
              >
                Enquire About SEO Course <ArrowRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

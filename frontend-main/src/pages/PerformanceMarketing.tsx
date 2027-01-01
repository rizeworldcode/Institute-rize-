import { useState } from "react";
import { Link } from "react-router-dom";
import { BarChart3, CheckCircle2, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function PerformanceMarketingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Performance Marketing Course in Alwar & Rajasthan",
      "description": "Enroll in the premier Performance Marketing Course in Alwar at RizeWorld Institute. Recognized among top Performance Marketing institutes in Rajasthan.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "RizeWorld Institute",
        "url": "https://rizeworldinstitute.in"
      },
      "educationalCredentialAwarded": "Certified Performance Marketer"
    }
  ];

  const faqs = [
    {
      q: "Which PPC course is best for beginners?",
      a: "If you are wondering which ppc course is best, choose a programme that covers Google Ads, keyword research, campaign creation, budget planning, conversion tracking and optimisation. Practical activities and trainer guidance can also help you understand how advertising works."
    },
    {
      q: "How to learn PPC advertising if I have no experience?",
      a: "Start with paid advertising basics and gradually learn Google Ads, keyword research, ad copywriting, campaign settings and budget management. Practising these skills will help you understand how to manage advertising campaigns."
    },
    {
      q: "Where can I learn PPC?",
      a: "You can learn PPC through a structured digital marketing training programme. RizeWorld Institute offers performance marketing training in Alwar, Rajasthan, covering Google Ads, Meta Ads and paid advertising concepts."
    },
    {
      q: "Can I join an online PPC course?",
      a: "You can contact RizeWorld Institute to check the available learning formats, batch schedule and course details. Ask our team about online google ads coaching before admission."
    },
    {
      q: "Is there a PPC course with placement?",
      a: "RizeWorld Institute provides career guidance and placement assistance. Contact our admission team to understand the current placement support, eligibility and available opportunities."
    },
    {
      q: "Is this a PPC course for students and freshers?",
      a: "Yes. Students, freshers and beginners can start learning paid advertising without previous campaign experience. A google ads course for freshers should introduce basic concepts before moving towards campaign management."
    }
  ];

  return (
    <main className="pt-28 bg-neutral-50 min-h-screen">
      <SEO
        title="Professional PPC & Google Ads Training | RizeWorld Institute"
        description="Learn Google Ads and Meta Ads with practical PPC training at RizeWorld Institute. Covers keyword research, campaign setup, audience targeting, budget planning and conversion tracking."
        canonicalPath="/performance-marketing"
        schemas={pageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 bg-white border-b border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-600 mb-5 uppercase">
                <BarChart3 size={12} /> PROFESSIONAL PPC TRAINING PROGRAM
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                Learn Google Ads with <span className="text-blue-600">Practical PPC Training</span>
              </h1>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed font-medium">
                Want to learn how businesses use paid advertising to reach customers and generate leads? Join RizeWorld Institute for an online ppc course designed for students, beginners and working professionals.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Learn Google Ads, Meta Ads, keyword research, campaign setup, audience targeting, budget planning and performance tracking through guided lessons and practical activities.
              </p>
              <p className="mt-3 text-base text-neutral-600 leading-relaxed font-medium">
                Build advertising skills that can help you explore opportunities in digital marketing, performance marketing and freelancing.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
                  Enquire About PPC Course <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="bg-neutral-900 text-white rounded-4xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4 uppercase tracking-wide">Program Quick Overview</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-right">Professional PPC Training</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Institute</span>
                  <span className="font-semibold text-right">RizeWorld Institute</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Location</span>
                  <span className="font-semibold text-right">Alwar, Rajasthan</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Level</span>
                  <span className="font-semibold text-right">Beginner to Advanced</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Learning</span>
                  <span className="font-semibold text-right">Practical Advertising Training</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Platforms</span>
                  <span className="font-semibold text-right">Google Ads and Meta Ads</span>
                </div>
                <div className="flex justify-between pb-2 gap-4">
                  <span className="text-neutral-400">Focus</span>
                  <span className="font-semibold text-right">Campaign Planning and Management</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 transition-all flex items-center justify-center font-bold gap-2 text-sm">
                Book Free Demo Class
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* PPC Course Overview */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">
                Build Your Skills with Professional PPC Training
              </h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What Is PPC Advertising?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                PPC stands for Pay-Per-Click advertising. It allows businesses to display advertisements and pay when someone clicks on them. Learn how paid campaigns work, how advertisers reach their audience and how advertising platforms help businesses find potential customers.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why Learn Google Ads?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Google Ads helps businesses connect with people who are searching for products and services. Learn how to create search campaigns, select relevant keywords, write ad copy and understand how advertising budgets are used.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Benefits of PPC Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Develop useful skills in campaign creation, audience targeting, bidding strategies and performance analysis. Our ppc specialist training introduces you to the processes involved in managing and improving paid advertising campaigns.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Career Opportunities After PPC Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Build knowledge that can help you explore roles such as PPC Executive, Google Ads Specialist, Paid Ads Manager, Performance Marketing Executive and Freelance Advertising Consultant.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* PPC Training Curriculum */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">
                Complete PPC Course Syllabus and Practical Learning
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Our PPC training covers the main techniques used to plan, create, manage and improve online advertising campaigns. From understanding paid advertising basics to analysing campaign results, you will learn important skills through structured lessons and practical activities.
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
                  <td className="p-4 font-bold border-r border-neutral-200">PPC Fundamentals</td>
                  <td className="p-4 border-r border-neutral-200">Paid advertising basics, PPC models, clicks, impressions and conversions</td>
                  <td className="p-4">Understand how PPC campaigns work</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Google Ads Basics</td>
                  <td className="p-4 border-r border-neutral-200">Account setup, campaign types, objectives and settings</td>
                  <td className="p-4">Explore Google Ads tools</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Keyword Research</td>
                  <td className="p-4 border-r border-neutral-200">Search intent, keyword selection, match types and negative keywords</td>
                  <td className="p-4">Find keywords for advertising campaigns</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Search Advertising</td>
                  <td className="p-4 border-r border-neutral-200">Search campaigns, ad groups, headlines and descriptions</td>
                  <td className="p-4">Create sample search advertisements</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Budget and Bidding</td>
                  <td className="p-4 border-r border-neutral-200">Daily budgets, bidding strategies, CPC and cost per lead</td>
                  <td className="p-4">Understand campaign spending</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Meta Ads</td>
                  <td className="p-4 border-r border-neutral-200">Facebook and Instagram ads, audience selection and ad formats</td>
                  <td className="p-4">Explore social media advertising</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Conversion Tracking</td>
                  <td className="p-4 border-r border-neutral-200">Google Analytics 4, Google Tag Manager and conversion measurement</td>
                  <td className="p-4">Understand campaign reports</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">Campaign Optimisation</td>
                  <td className="p-4 border-r border-neutral-200">Ad performance, targeting, A/B testing and return on ad spend</td>
                  <td className="p-4">Review and improve campaign results</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-xl font-bold text-neutral-900">
              Three Steps of Practical PPC Training
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "STEP 01 · GOOGLE ADS SETUP AND KEYWORD RESEARCH",
                desc: "Learn how Google Ads works, explore campaign settings and understand how to select keywords based on search intent and business goals."
              },
              {
                title: "STEP 02 · CAMPAIGN CREATION AND AD MANAGEMENT",
                desc: "Explore search advertising, ad copywriting, audience targeting, budget planning and bidding strategies. Understand how to create campaigns for different advertising objectives."
              },
              {
                title: "STEP 03 · PERFORMANCE TRACKING AND OPTIMISATION",
                desc: "Learn how to check clicks, impressions, conversions and campaign costs. Understand how to review reports and identify areas where advertising campaigns can improve."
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

      {/* Expert-Led PPC Training Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-neutral-900 mb-6">
                Professional Google Ads Training for Students and Beginners
              </h2>
              <div className="space-y-4 text-neutral-600 leading-relaxed mb-6 font-medium">
                <p>
                  Looking for professional google ads coaching where you can understand paid advertising step by step? RizeWorld Institute provides guided training to help learners develop knowledge of Google Ads, Meta Ads and campaign management.
                </p>
                <p>
                  Whether you are comparing the best ppc course online or searching for a suitable training institute, understand the syllabus, practical activities, trainer guidance and career support before choosing your programme.
                </p>
                <p>
                  Our learning approach is designed to make advertising concepts easier to understand, even if you have never created a paid campaign before.
                </p>
              </div>
              <div className="space-y-3.5">
                {[
                  "Google Ads account and campaign setup",
                  "Meta Ads and audience targeting",
                  "Budget planning and bidding strategies",
                  "Conversion tracking and campaign reporting",
                  "PPC course with practical training",
                  "Course certificate after successful completion"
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
            <div className="bg-linear-to-br from-orange-600 to-red-900 text-white rounded-3xl p-10 relative overflow-hidden">
              <h3 className="font-display text-2xl font-bold mb-4 uppercase">START YOUR PPC CAREER</h3>
              <p className="text-white/85 text-sm mb-6 leading-relaxed">
                Searching for the best institute to learn google ads? Connect with our team to understand the course modules, available batches, training format and admission details.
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
                Frequently Asked Questions About PPC Courses
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-2xl mx-auto">
                Choosing a PPC course can be confusing when there are different training options available. Here are some common questions about Google Ads, paid advertising, certification and career opportunities.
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

      <ExploreLinks activePath="/performance-marketing" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />

      {/* Final CTA Banner */}
      <section className="py-20 bg-white border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <Reveal>
            <div className="bg-neutral-900 text-white rounded-3xl p-10 md:p-16 shadow-xl">
              <h2 className="font-display text-3xl md:text-5xl font-extrabold leading-tight">
                Start Learning PPC and Build Your Advertising Skills
              </h2>
              <p className="mt-5 text-neutral-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                Understand how Google Ads works, learn to manage paid campaigns and develop practical advertising knowledge. Start your learning journey with RizeWorld Institute and prepare to explore opportunities in performance marketing and digital advertising.
              </p>
              <Link
                to="/contact"
                className="mt-8 inline-flex items-center gap-2 px-8 py-4 rounded-full bg-orange-600 hover:bg-orange-700 text-white font-bold transition-all"
              >
                Enquire About PPC Course <ArrowRight size={18} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

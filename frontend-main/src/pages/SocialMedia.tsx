import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ArrowRight, Share2 } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function SocialMediaPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Social Media Optimization Services & Marketing in Alwar & Rajasthan",
      "description": "Leading SMO Agency in Alwar delivering top Social Media Optimization Services in Alwar & Social Media Marketing in Rajasthan.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "RizeWorld Institute",
        "url": "https://rizeworldinstitute.in"
      }
    }
  ];

  const faqs = [
    {
      q: "Which social media course is best for beginners?",
      a: "If you are wondering which social media course is best, choose a programme that covers content creation, social media management, marketing strategy, scheduling, copywriting and paid advertising. Practical training can help you understand how different platforms work."
    },
    {
      q: "Can I become a social media manager after completing this course?",
      a: "Yes. Social media training can help you develop skills needed for social media management roles. You will learn about content planning, account management, audience engagement and performance tracking."
    },
    {
      q: "What will I learn in a social media manager course online?",
      a: "A social media manager course online generally covers account management, content creation, social media strategy, post scheduling, copywriting and advertising. These skills help you understand how to manage business social media accounts."
    },
    {
      q: "Are Pinterest and Twitter included in social media marketing training?",
      a: "You can learn platform-specific marketing concepts, including Pinterest marketing course online techniques and Twitter marketing course online strategies. These include content sharing, audience engagement and platform growth."
    },
    {
      q: "Will I learn social media content planning?",
      a: "Yes. You will understand how to prepare content calendars, plan posts, write captions and organize content for different social media platforms."
    },
    {
      q: "Can I learn social media paid advertising?",
      a: "Yes. The programme introduces paid advertising concepts, including campaign planning, audience targeting, ad creatives and performance tracking."
    },
    {
      q: "Are there best online classes for social media marketing?",
      a: "When comparing the best online classes for social media marketing, look for practical lessons, expert guidance, content planning, platform management and advertising knowledge."
    },
    {
      q: "Can beginners join without previous experience?",
      a: "Yes. Beginners can start with social media basics and gradually learn content creation, account management, marketing strategies and advertising techniques."
    }
  ];

  return (
    <main className="pt-28 bg-neutral-50 min-h-screen">
      <SEO
        title="Social Media Marketing in Alwar & Rajasthan | RizeWorld Institute"
        description="Learn Social Media Marketing with practical training at RizeWorld Institute. Covers content planning, social media strategy, post scheduling, copywriting, video marketing and paid advertising."
        canonicalPath="/social-media-marketing"
        schemas={pageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 bg-white border-b border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-50 border border-green-200 text-xs font-semibold text-green-600 mb-5 uppercase">
                <Share2 size={12} /> PROFESSIONAL SOCIAL MEDIA MARKETING TRAINING
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                Learn Social Media Marketing with <span className="text-blue-600">Practical Training</span>
              </h1>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed font-medium">
                Want to learn how businesses grow on social media? Join RizeWorld Institute and understand how to manage social media accounts, create engaging content and reach the right audience.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Our social media manager course online covers content planning, social media strategy, post scheduling, copywriting, video marketing and paid advertising. Learn how popular platforms like Instagram, Facebook, Pinterest and Twitter work through practical activities.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
                  Book Your Free Demo <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="bg-neutral-900 text-white rounded-4xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-green-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4 uppercase tracking-wide">Program Quick Overview</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-right">Social Media Marketing</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Institute</span>
                  <span className="font-semibold text-right">RizeWorld Institute</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Level</span>
                  <span className="font-semibold text-right">Beginner to Advanced</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Training</span>
                  <span className="font-semibold text-right">Practical Learning</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Platforms</span>
                  <span className="font-semibold text-right">Instagram, Facebook, Pinterest and Twitter</span>
                </div>
                <div className="flex justify-between pb-2 gap-4">
                  <span className="text-neutral-400">Learning</span>
                  <span className="font-semibold text-right">Content, Strategy and Advertising</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-green-600 hover:bg-green-700 transition-all flex items-center justify-center font-bold gap-2 text-sm">
                Book Your Free Demo
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Course Overview Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">
                Professional Social Media Marketing Training Programs
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Looking for a social media learning academy where you can develop practical marketing skills? Our training helps you understand how social media platforms work, how brands connect with people and how businesses build their online presence.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What Is Social Media Marketing?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Social media marketing is about using platforms like Instagram, Facebook, Pinterest and Twitter to connect with audiences and promote businesses. Learn how to create posts, manage pages and build a strong online presence through practical training.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why Choose RizeWorld Institute?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                RizeWorld Institute works as a digital marketing institute for social media learners who want to understand content creation, page management and online promotion. Learn through guided activities and practical examples that make social media marketing easier to understand.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Benefits of Social Media Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Develop skills in content planning, post scheduling, copywriting and audience engagement. Our social media management training center approach helps you understand how to manage different social media platforms and create content for business goals.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Career Opportunities After Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Learn skills that can help you explore roles such as Social Media Manager, Social Media Executive, Content Creator, Social Media Strategist and Digital Marketing Executive.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Social Media Marketing Course Structure */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">
                Complete Social Media Marketing Course and Practical Training
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Learn the skills needed to manage social media accounts and promote businesses online. Our social media content planning course introduces you to different platforms, content creation techniques and marketing strategies through practical activities.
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
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Basics</td>
                  <td className="p-4 border-r border-neutral-200">Platform knowledge, business profiles and audience research</td>
                  <td className="p-4">Account setup</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Content Planning</td>
                  <td className="p-4 border-r border-neutral-200">Content calendars, post ideas and campaign planning</td>
                  <td className="p-4">Social media content planning course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Strategy</td>
                  <td className="p-4 border-r border-neutral-200">Audience targeting, brand positioning and engagement</td>
                  <td className="p-4">Social media strategy course online</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Post Scheduling</td>
                  <td className="p-4 border-r border-neutral-200">Content calendars, publishing and scheduling tools</td>
                  <td className="p-4">Social media scheduling course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Copywriting</td>
                  <td className="p-4 border-r border-neutral-200">Captions, hashtags, post descriptions and promotional writing</td>
                  <td className="p-4">Social media copywriting course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Video Marketing</td>
                  <td className="p-4 border-r border-neutral-200">Reels, short videos and promotional content</td>
                  <td className="p-4">Social media video marketing course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Paid Advertising</td>
                  <td className="p-4 border-r border-neutral-200">Facebook and Instagram ads, audience targeting and campaign basics</td>
                  <td className="p-4">Social media paid advertising training</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Platform Marketing</td>
                  <td className="p-4 border-r border-neutral-200">Pinterest and Twitter marketing techniques</td>
                  <td className="p-4">Platform-based practical activities</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Growth</td>
                  <td className="p-4 border-r border-neutral-200">Audience engagement, performance tracking and account improvement</td>
                  <td className="p-4">Social media growth strategy course</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-xl font-bold text-neutral-900">
              Three Steps of Practical Learning
            </h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                title: "STEP 01 · CONTENT CREATION AND PLANNING",
                desc: "Learn how to create social media posts, write captions, select hashtags and prepare a content calendar for different businesses."
              },
              {
                title: "STEP 02 · ACCOUNT MANAGEMENT AND STRATEGY",
                desc: "Understand how to manage social media accounts, schedule posts and develop strategies to connect with the right audience."
              },
              {
                title: "STEP 03 · ADVERTISING AND GROWTH",
                desc: "Learn the basics of paid advertising, audience targeting and performance tracking. Understand how businesses use social media to reach more customers."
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

      {/* Expert-Led Social Media Training */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-neutral-900 mb-6">
                Social Media Classes with Expert Trainers
              </h2>
              <div className="space-y-4 text-neutral-600 leading-relaxed mb-6 font-medium">
                <p>
                  Want to learn social media marketing beyond just uploading posts? At RizeWorld Institute, you can understand how businesses plan content, manage social media accounts and connect with their audiences.
                </p>
                <p>
                  Our social media classes with expert trainers focus on practical learning and useful marketing skills. Whether you want to become a social media manager or learn how to promote your own business, our training introduces you to the tools and techniques used in social media marketing.
                </p>
                <p>
                  If you are searching for a social media management training center, explore our programme and understand how you can develop your skills step by step.
                </p>
              </div>
              <div className="space-y-3.5">
                {[
                  "Practical social media account management",
                  "Content creation and planning",
                  "Instagram and Facebook marketing",
                  "Pinterest and Twitter marketing",
                  "Social media scheduling tools",
                  "Copywriting and content strategy",
                  "Paid advertising basics",
                  "Audience growth and performance analysis",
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
            <div className="bg-linear-to-br from-green-600 to-emerald-900 text-white rounded-3xl p-10 relative overflow-hidden">
              <h3 className="font-display text-2xl font-bold mb-4 uppercase">START YOUR SOCIAL MEDIA CAREER</h3>
              <p className="text-white/85 text-sm mb-6 leading-relaxed">
                Interested in managing social media accounts or working with brands? Connect with our team to understand the course modules, practical training and career opportunities.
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
                Frequently Asked Questions About Social Media Marketing
              </h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-2xl mx-auto">
                Thinking about learning social media marketing? Here are answers to common questions about training, platforms, content creation and career opportunities.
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

      {/* Final CTA Banner */}
      <section className="py-20 bg-white border-t border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <Reveal>
            <div className="bg-neutral-900 text-white rounded-3xl p-10 md:p-16 shadow-xl">
              <h2 className="font-display text-3xl md:text-5xl font-extrabold leading-tight">
                Build Your Future with Social Media Marketing Skills
              </h2>
              <p className="mt-5 text-neutral-300 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
                Learn how brands connect with people, create engaging content and grow their online presence. Develop practical social media marketing skills with RizeWorld Institute and take your first step towards a digital marketing career.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-4">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-green-600 hover:bg-green-700 text-white font-bold transition-all"
                >
                  Enquire About the Course <ArrowRight size={18} />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-white text-neutral-900 hover:bg-neutral-100 font-bold transition-all"
                >
                  Book Free Demo Class
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <ExploreLinks activePath="/social-media-marketing" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />
    </main>
  );
}

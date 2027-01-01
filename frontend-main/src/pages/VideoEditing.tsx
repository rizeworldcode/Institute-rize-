import { useState } from "react";
import { Link } from "react-router-dom";
import { Video, CheckCircle2, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function VideoEditingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Professional Video Editing Training Program",
      "description": "Join RizeWorld Institute and develop creative editing skills through practical training. Learn video editing software, transitions, effects, audio editing, colour correction and content production.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "RizeWorld Institute",
        "url": "https://rizeworldinstitute.in"
      },
      "educationalCredentialAwarded": "Professional Video Editing Certificate"
    }
  ];

  const faqs = [
    {
      q: "Is this video editing course suitable for freshers?",
      a: "Yes. Our training is designed to introduce beginners to video editing fundamentals and software tools. A video editing course for freshers can help you understand editing from the basics and gradually develop practical skills."
    },
    {
      q: "Which is the best video editing course for beginners in India?",
      a: "The best video editing course for beginners in India should cover editing fundamentals, professional software, audio, transitions, colour correction and practical projects. Choose a programme that gives you opportunities to practise what you learn."
    },
    {
      q: "Can students join video editing classes after 12th?",
      a: "Yes. Video editing classes for students after 12th can be a useful starting point for learning creative and technical skills. You can begin with basic editing and gradually explore professional software and video production."
    },
    {
      q: "What software is taught in professional video editing training?",
      a: "Professional training may include Adobe Premiere Pro, After Effects and DaVinci Resolve. The software covered depends on the course curriculum and available training modules."
    },
    {
      q: "What is a Multimedia Editing Course?",
      a: "A Multimedia Editing Course introduces learners to editing different types of digital content, including videos, audio and visual elements. It can also cover transitions, effects and basic post-production techniques."
    },
    {
      q: "What is the difference between video editing and motion design?",
      a: "Video editing focuses on arranging footage, improving visuals and creating a finished video. Motion design focuses on animated text, graphics and visual elements that make videos more engaging."
    }
  ];

  return (
    <main className="pt-28 bg-[#0a0a0c] text-white min-h-screen">
      <SEO
        title="Learn Video Editing with Practical Training | RizeWorld Institute"
        description="Join RizeWorld Institute and develop creative editing skills through practical training. Learn Premiere Pro, After Effects, DaVinci Resolve, colour correction and content production."
        canonicalPath="/video-editing"
        schemas={pageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden bg-neutral-950 border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/30 text-xs font-semibold text-blue-400 mb-5">
                <Video size={12} className="text-blue-400" /> PROFESSIONAL VIDEO EDITING TRAINING PROGRAM
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-white leading-tight">
                Learn Video Editing with Practical Training at RizeWorld Institute
              </h1>
              <p className="mt-6 text-lg text-neutral-400 leading-relaxed font-medium">
                Want to learn how professional videos are edited for YouTube, Instagram, advertisements and other digital platforms? Join RizeWorld Institute and develop creative editing skills through practical training. Our video editor training course introduces you to video editing software, transitions, effects, audio editing, colour correction and content production.
              </p>
              <p className="mt-4 text-base text-neutral-400 leading-relaxed font-medium">
                Whether you are a beginner, student or fresher, learn how to edit videos, create engaging content and understand the complete video production process.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
                  Book Free Demo Class <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="bg-neutral-900 text-white rounded-4xl p-8 shadow-2xl border border-white/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4">PROGRAM QUICK OVERVIEW</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-white text-right">Professional Video Editing</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Institute</span>
                  <span className="font-semibold text-white text-right">RizeWorld Institute</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Location</span>
                  <span className="font-semibold text-white text-right">Alwar, Rajasthan</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Level</span>
                  <span className="font-semibold text-white text-right">Beginner to Advanced</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Learning</span>
                  <span className="font-semibold text-white text-right">Practical Editing Training</span>
                </div>
                <div className="flex justify-between pb-2 gap-4">
                  <span className="text-neutral-400">Method</span>
                  <span className="font-semibold text-white text-right">Editing Projects and Assignments</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all flex items-center justify-center font-bold gap-2 text-sm text-white">
                Book Free Demo Class
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Video Editing Course Overview Section */}
      <section className="py-20 bg-neutral-900">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white">Learn Video Editing from Basics to Professional Techniques</h2>
              <p className="mt-4 text-neutral-400 font-medium">
                Looking for a video editing academy where you can learn creative skills and understand professional editing software? Our training programme introduces you to video editing concepts, software tools and practical techniques through structured lessons.
              </p>
              <p className="mt-3 text-neutral-400 font-medium">
                Whether you want to create YouTube videos, edit Instagram Reels or explore a career in video production, learn the skills needed to work on different types of video content.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-white/5 rounded-2xl border border-white/10">
              <h3 className="font-display font-bold text-lg text-white mb-2">What Is a Video Editing Course?</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                A video editing course teaches you how to arrange footage, add transitions, edit audio, apply effects and create finished videos. Our Digital Video Editing Programme introduces you to editing fundamentals and professional software used in video production.
              </p>
            </div>

            <div className="p-8 bg-white/5 rounded-2xl border border-white/10">
              <h3 className="font-display font-bold text-lg text-white mb-2">Why Choose RizeWorld for Video Editing Training?</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Choosing the right institute is an important step when learning creative skills. At RizeWorld Institute, you can explore practical editing techniques, understand different software tools and work on creative assignments. Our goal is to help students build confidence in video editing through guided learning.
              </p>
            </div>

            <div className="p-8 bg-white/5 rounded-2xl border border-white/10">
              <h3 className="font-display font-bold text-lg text-white mb-2">Benefits of Our Video Editing Course</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Develop professional video editing skills through practical activities. Learn editing techniques, colour correction, audio adjustments, motion graphics and visual storytelling. Our Video Editing Skills Programme focuses on helping learners understand how professional videos are created.
              </p>
            </div>

            <div className="p-8 bg-white/5 rounded-2xl border border-white/10">
              <h3 className="font-display font-bold text-lg text-white mb-2">Career Opportunities After Video Editing Training</h3>
              <p className="text-sm text-neutral-400 leading-relaxed">
                Video editing skills can help you explore opportunities in digital marketing, entertainment, advertising and content creation. Build a foundation for roles such as Video Editor, YouTube Video Editor, Social Media Video Editor, Freelance Video Editor and Video Production Assistant.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum & Three Steps Section */}
      <section className="py-20 bg-neutral-950 border-y border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-white">Complete Video Editing Course and Practical Learning</h2>
              <p className="mt-4 text-neutral-400 font-medium max-w-3xl mx-auto">
                Our professional video editing training focuses on the tools and techniques used in video production. Learn editing software, visual effects, motion design, colour correction and post-production through structured lessons and practical projects.
              </p>
            </div>
          </Reveal>

          <div className="overflow-x-auto rounded-2xl border border-white/10 bg-neutral-900 shadow-xl mb-12">
            <table className="w-full text-left border-collapse text-white">
              <thead>
                <tr className="bg-neutral-800 text-white font-display text-sm">
                  <th className="p-4 border-r border-white/5">Module</th>
                  <th className="p-4 border-r border-white/5">Skills You Will Learn</th>
                  <th className="p-4">Practical Training</th>
                </tr>
              </thead>
              <tbody className="text-sm text-neutral-400">
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Video Editing Fundamentals</td>
                  <td className="p-4 border-r border-white/5">Editing basics, footage organisation, timelines and sequencing</td>
                  <td className="p-4">Multimedia Editing Course</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Adobe Premiere Pro</td>
                  <td className="p-4 border-r border-white/5">Cutting, trimming, transitions, audio and effects</td>
                  <td className="p-4">Premiere Pro Editing Training</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">After Effects</td>
                  <td className="p-4 border-r border-white/5">Visual effects, animation and motion graphics</td>
                  <td className="p-4">After Effects certification course concepts</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Motion Graphics</td>
                  <td className="p-4 border-r border-white/5">Animated text, graphics and visual elements</td>
                  <td className="p-4">Motion design course online concepts</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">DaVinci Resolve</td>
                  <td className="p-4 border-r border-white/5">Editing interface, colour tools and project workflow</td>
                  <td className="p-4">DaVinci Resolve course online concepts</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Colour Correction</td>
                  <td className="p-4 border-r border-white/5">Colour balance, exposure and visual consistency</td>
                  <td className="p-4">Professional colour correction training</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">YouTube Video Editing</td>
                  <td className="p-4 border-r border-white/5">Long-form videos, shorts, titles and transitions</td>
                  <td className="p-4">YouTube Video Editor Training</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Social Media Editing</td>
                  <td className="p-4 border-r border-white/5">Reels, short videos and platform-specific formats</td>
                  <td className="p-4">Instagram video editing classes</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">AI Video Editing</td>
                  <td className="p-4 border-r border-white/5">AI-assisted editing, video generation and creative tools</td>
                  <td className="p-4">AI video editing course online</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">AI Content Creation</td>
                  <td className="p-4 border-r border-white/5">AI-assisted scripts, visuals and video ideas</td>
                  <td className="p-4">AI content creation course online</td>
                </tr>
                <tr className="border-b border-white/5">
                  <td className="p-4 font-bold border-r border-white/5 text-white">Video Production</td>
                  <td className="p-4 border-r border-white/5">Planning, footage, editing and final export</td>
                  <td className="p-4">Video Production and Post-Production Classes</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-white/5 text-white">Portfolio Development</td>
                  <td className="p-4 border-r border-white/5">Editing projects and presentation of creative work</td>
                  <td className="p-4">Professional editing portfolio</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-2xl font-extrabold text-white">Three Steps of Practical Video Editing Training</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6 text-neutral-300">
            {[
              { title: "STEP 01 · LEARN VIDEO EDITING SOFTWARE", desc: "Understand editing basics and learn how to use professional editing software. Explore Premiere Pro Editing Training and the tools used for cutting, trimming, transitions, audio and effects." },
              { title: "STEP 02 · MOTION GRAPHICS AND COLOUR CORRECTION", desc: "Learn how to improve the visual quality of videos through animation, motion graphics and colour adjustments. Explore techniques to learn motion graphics online and understand professional colour correction." },
              { title: "STEP 03 · CREATE VIDEOS AND BUILD YOUR PORTFOLIO", desc: "Work on different types of video content, including YouTube videos, social media clips and promotional content. Explore AI video creator training and understand how modern tools can support the video production process." }
            ].map((step, idx) => (
              <div key={idx} className="bg-neutral-900 border border-white/10 rounded-2xl p-6">
                <h4 className="font-display font-bold text-white mb-2">{step.title}</h4>
                <p className="text-sm text-neutral-400">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expert-Led Training Section */}
      <section className="py-20 bg-neutral-900">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-white mb-6">Professional Video Editing Training for Students and Beginners</h2>
              <p className="text-neutral-400 leading-relaxed mb-4 font-medium">
                Looking for a professional video editing skills course where you can learn through practical activities? RizeWorld Institute provides structured training to help learners understand video editing software, creative techniques and post-production workflows.
              </p>
              <p className="text-neutral-400 leading-relaxed mb-4 font-medium">
                Whether you are comparing a Video Editing Learning Academy or searching for an Online Video Production Academy, our programme introduces you to the skills used in digital video production.
              </p>
              <p className="text-neutral-400 leading-relaxed mb-6 font-medium">
                You can also explore a Film Editing Training Programme, motion graphics, AI-assisted editing and creative content production to understand how video editors work across different industries.
              </p>
              <div className="space-y-4">
                {[
                  "Professional video editing software training",
                  "Premiere Pro and video editing techniques",
                  "YouTube and social media video editing",
                  "AI video creation and editing tools",
                  "Professional video editing training with certificate"
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <CheckCircle2 className="text-green-500 shrink-0" size={18} />
                    <span className="text-sm text-neutral-300 font-semibold">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="bg-linear-to-br from-blue-700 to-indigo-950 text-white rounded-3xl p-10 relative overflow-hidden border border-white/10">
              <h3 className="font-display text-2xl font-bold mb-4">START YOUR VIDEO EDITING CAREER</h3>
              <p className="text-neutral-300 text-sm mb-6">
                Want to develop creative skills and learn professional video editing? Connect with our team, understand the course modules and book a free demo class.
              </p>
              <Link to="/contact" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-neutral-900 rounded-full font-bold hover:scale-105 transition-transform">
                Talk to Our Counsellor <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 bg-neutral-950 border-t border-white/5">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-white">Frequently Asked Questions About Video Editing Courses</h2>
              <p className="mt-4 text-neutral-400 font-medium">
                Choosing the right video editing course can be confusing when there are different software options and career paths. Here are some common questions to help you understand video editing training and choose a suitable programme.
              </p>
            </div>
          </Reveal>
          <div className="space-y-4">
            {faqs.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} onClick={() => setOpenFaq(isOpen ? null : idx)} className="bg-neutral-900 border border-white/10 rounded-2xl p-6 cursor-pointer transition-all">
                  <div className="flex justify-between items-center gap-4">
                    <span className="font-display font-bold text-white text-lg">{faq.q}</span>
                    <span className="text-xl font-bold">{isOpen ? "-" : "+"}</span>
                  </div>
                  {isOpen && <p className="mt-4 text-neutral-400 text-sm leading-relaxed">{faq.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <ExploreLinks activePath="/video-editing" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />

      {/* Final CTA Banner */}
      <section className="py-20 bg-neutral-900 border-t border-white/5 text-white text-center">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4">
              Turn Your Creativity into Professional Video Editing Skills
            </h2>
            <p className="text-neutral-300 text-base md:text-lg leading-relaxed mb-8">
              Learn how to edit videos, create engaging content and understand professional editing software. Develop practical skills in video production, motion graphics and AI-assisted editing. Start your learning journey with RizeWorld Institute and explore opportunities in the creative industry.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all">
              Enquire About Video Editing Course <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

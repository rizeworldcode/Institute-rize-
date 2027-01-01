import { useState } from "react";
import { Link } from "react-router-dom";
import { Brain, CheckCircle2, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function AIDigitalMarketingPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "AI & Digital Marketing Training Program",
      "description": "Join RizeWorld Institute and learn AI from the basics. Our AI digital marketing course introduces you to ChatGPT, prompt engineering, AI image generation, video creation, automation and other popular AI tools.",
      "provider": {
        "@type": "EducationalOrganization",
        "name": "RizeWorld Institute",
        "url": "https://rizeworldinstitute.in"
      },
      "educationalCredentialAwarded": "RizeWorld Institute Course Certificate"
    }
  ];

  const faqs = [
    {
      q: "Which AI course is best for beginners?",
      a: "If you are exploring the top AI learning options, choose a programme that covers AI basics, ChatGPT, prompt engineering, image generation and practical applications. A beginner-friendly course should help you understand how to use AI tools step by step."
    },
    {
      q: "Can I join an AI course without previous experience?",
      a: "Yes. You can start learning AI without any previous experience. An AI course with no experience requirement should introduce basic concepts first and gradually move towards practical tools and projects."
    },
    {
      q: "Can I learn AI at home?",
      a: "Yes. You can learn AI at home using online lessons and practice activities. Start with ChatGPT, explore prompt writing and gradually learn image generation, video creation and automation tools."
    },
    {
      q: "How can I study AI online?",
      a: "To understand how to study AI online, begin with AI fundamentals and then practise using different AI platforms. Learn ChatGPT, prompt engineering, content creation and other useful applications through regular practice."
    },
    {
      q: "Does RizeWorld Institute provide an AI certificate?",
      a: "Students who successfully complete the applicable training requirements can receive a course certificate from RizeWorld Institute. Contact our team for details about certificate eligibility."
    },
    {
      q: "Is there an AI diploma online course?",
      a: "AI diploma programmes are available through different learning providers. Contact our admissions team to understand the available course structure and certification options at RizeWorld Institute."
    }
  ];

  return (
    <main className="pt-28 bg-neutral-50 min-h-screen">
      <SEO
        title="Learn AI Tools with Practical Training | RizeWorld Institute"
        description="Join RizeWorld Institute and learn AI from the basics. Our AI digital marketing course introduces you to ChatGPT, prompt engineering, AI image generation, video creation and automation."
        canonicalPath="/ai-digital-marketing"
        schemas={pageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 bg-white border-b border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200 text-xs font-semibold text-blue-600 mb-5">
                <Brain size={12} className="text-blue-600 animate-pulse" /> AI & DIGITAL MARKETING TRAINING PROGRAM
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                Learn AI Tools with Practical Training at RizeWorld Institute
              </h1>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed font-medium">
                Want to understand how artificial intelligence works and how to use AI tools in your daily life and career? Join RizeWorld Institute and learn AI from the basics. Our AI digital marketing course introduces you to ChatGPT, prompt engineering, AI image generation, video creation, automation and other popular AI tools.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Learn how to create content, generate images, make videos and use AI for research, office work and digital marketing through practical training.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <Link to="/contact" className="px-8 py-4 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-all flex items-center gap-2">
                  Book Free Demo Class <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="bg-neutral-900 text-white rounded-4xl p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4">PROGRAM QUICK OVERVIEW</h3>
              <div className="space-y-4 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-white text-right">AI & Digital Marketing Training</span>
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
                  <span className="font-semibold text-white text-right">Practical AI Training</span>
                </div>
                <div className="flex justify-between pb-2 gap-4">
                  <span className="text-neutral-400">Method</span>
                  <span className="font-semibold text-white text-right">AI Tools and Live Projects</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 transition-all flex items-center justify-center font-bold gap-2 text-sm text-white">
                Book Free Demo Class
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* AI Course Overview Section */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-6">
          <Reveal>
            <div className="text-center mb-16">
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">Learn Artificial Intelligence from Basics to Practical Applications</h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What Is an AI Course?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                An AI course teaches you how artificial intelligence works and how to use different AI platforms. Learn about ChatGPT, prompt writing, AI image generation, video creation and automation. Our AI course for new learners helps beginners understand these tools without requiring previous experience.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why Choose RizeWorld for AI Training?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Choosing the right AI learning programme can help you build useful skills for the future. At RizeWorld Institute, you explore different AI tools through guided lessons and practical activities. Learn how to use AI for content creation, research, productivity and digital marketing.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Benefits of Our AI Course</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Develop practical knowledge of generative AI, prompt engineering, AI content creation and automation. Our AI tools training for beginners helps you understand how to use AI platforms for everyday tasks, creative projects and professional work.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Career Opportunities After AI Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Build skills that can support your career in digital marketing, content creation, AI-assisted research and creative work. Explore opportunities as an AI Content Creator, Digital Marketing Executive, Prompt Writer, AI Tools Specialist or Freelance AI Professional.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* AI Training Curriculum & Three Steps */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">Complete AI Training Course and Practical Learning</h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Our AI training programme focuses on the tools and techniques used in real-world applications. From ChatGPT and prompt writing to AI video creation and automation, learn important skills through structured lessons and practical projects.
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
                  <td className="p-4 font-bold border-r border-neutral-200">AI Fundamentals</td>
                  <td className="p-4 border-r border-neutral-200">AI basics, machine learning and generative AI</td>
                  <td className="p-4">Generative AI classes for beginners</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">ChatGPT Training</td>
                  <td className="p-4 border-r border-neutral-200">ChatGPT features, content creation and research</td>
                  <td className="p-4">ChatGPT professional training</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Prompt Engineering</td>
                  <td className="p-4 border-r border-neutral-200">Prompt writing, instructions and AI responses</td>
                  <td className="p-4">Online prompt engineering classes</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Content Creation</td>
                  <td className="p-4 border-r border-neutral-200">Blog ideas, captions, scripts and marketing content</td>
                  <td className="p-4">AI-assisted content projects</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Image Generation</td>
                  <td className="p-4 border-r border-neutral-200">Image prompts and creative visual generation</td>
                  <td className="p-4">AI image generation classes</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Video Creation</td>
                  <td className="p-4 border-r border-neutral-200">AI video tools, editing and video workflows</td>
                  <td className="p-4">AI video creation course online</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Animation</td>
                  <td className="p-4 border-r border-neutral-200">Animation concepts and AI-powered visual effects</td>
                  <td className="p-4">AI animation course online</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Chatbots</td>
                  <td className="p-4 border-r border-neutral-200">Chatbot basics and automated conversations</td>
                  <td className="p-4">Online AI chatbot course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Research Tools</td>
                  <td className="p-4 border-r border-neutral-200">AI-powered research and information discovery</td>
                  <td className="p-4">Perplexity AI training course</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI Automation</td>
                  <td className="p-4 border-r border-neutral-200">Automation workflows and AI agents</td>
                  <td className="p-4">AI automation classes online</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">AI for Office Work</td>
                  <td className="p-4 border-r border-neutral-200">Documents, presentations, emails and productivity</td>
                  <td className="p-4">AI for office work course</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">AI in Digital Marketing</td>
                  <td className="p-4 border-r border-neutral-200">AI for SEO, social media and advertising</td>
                  <td className="p-4">AI productivity training online</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-2xl font-extrabold text-neutral-900">Three Steps of Practical AI Training</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: "STEP 01 · AI TOOLS AND PROMPT ENGINEERING", desc: "Learn how popular AI tools work, explore ChatGPT and understand how to write effective prompts. Practise different instructions through online prompt engineering classes and real-world activities." },
              { title: "STEP 02 · AI CONTENT, IMAGE AND VIDEO CREATION", desc: "Explore AI content creation, image generation, video editing and animation. Understand how to use AI tools to create visual content for websites, social media and marketing projects." },
              { title: "STEP 03 · AI AUTOMATION AND PRODUCTIVITY", desc: "Understand how AI can support office work, research and repetitive tasks. Explore AI agents, chatbot workflows and automation techniques to improve everyday productivity." }
            ].map((step, idx) => (
              <div key={idx} className="bg-white border border-neutral-200 rounded-2xl p-6">
                <h4 className="font-display font-bold text-neutral-900 mb-2">{step.title}</h4>
                <p className="text-sm text-neutral-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expert-Led AI Training Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-neutral-900 mb-6">Professional AI Training for Students and Beginners</h2>
              <p className="text-neutral-600 leading-relaxed mb-4 font-medium">
                Looking for the best online AI classes where you can learn useful tools from the basics? RizeWorld Institute provides structured AI training to help learners understand artificial intelligence and its practical applications.
              </p>
              <p className="text-neutral-600 leading-relaxed mb-4 font-medium">
                Whether you are comparing popular AI courses online or searching for AI classes you can join as a beginner, our programme introduces you to tools used for content creation, research, image generation, video editing and productivity.
              </p>
              <p className="text-neutral-600 leading-relaxed mb-6 font-medium">
                You can also explore generative AI bootcamp online topics, AI agent training and automation concepts to understand how modern AI tools are changing the way people work.
              </p>
              <div className="space-y-4">
                {[
                  "Learn ChatGPT and prompt writing techniques",
                  "Explore AI image and video generation tools",
                  "Understand AI automation and chatbot basics",
                  "Perplexity AI and AI-powered research practice",
                  "AI productivity training for everyday tasks",
                  "Practical AI learning for digital marketing"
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
            <div className="bg-linear-to-br from-blue-700 to-cyan-900 text-white rounded-3xl p-10 relative overflow-hidden">
              <h3 className="font-display text-2xl font-bold mb-4">START YOUR AI LEARNING JOURNEY</h3>
              <p className="text-white/80 text-sm mb-6">
                Searching for the best place to learn AI online and build practical skills? Connect with our team, understand the course modules and book a free demo class.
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
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">Frequently Asked Questions About AI Courses</h2>
              <p className="mt-4 text-neutral-600 font-medium">
                Choosing an AI course can be confusing when there are many learning options available. Here are some common questions to help you understand AI training and find a suitable programme.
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

      <ExploreLinks activePath="/ai-digital-marketing" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />

      {/* Final CTA Banner */}
      <section className="py-20 bg-neutral-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4">
              Start Learning AI and Build Skills for the Future
            </h2>
            <p className="text-neutral-300 text-base md:text-lg leading-relaxed mb-8">
              Explore artificial intelligence, understand useful AI tools and develop practical knowledge in ChatGPT, prompt engineering, content creation and automation. Start your learning journey with RizeWorld Institute and build skills that can support your studies, work and career.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-bold transition-all">
              Enquire About AI Course <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

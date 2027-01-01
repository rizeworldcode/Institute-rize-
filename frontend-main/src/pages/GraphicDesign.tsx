import { useState } from "react";
import { Link } from "react-router-dom";
import { Palette, CheckCircle2, ArrowRight } from "lucide-react";
import Reveal from "../components/Reveal";
import SEO from "../components/SEO";
import ExploreLinks from "../components/ExploreLinks";

export default function GraphicDesignPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const pageSchema = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "name": "Graphic Design Training Program",
      "description": "Join RizeWorld Institute for a graphic design course for beginners online, students and aspiring designers. Learn Canva, Photoshop, Figma, logo designing and creative layout design.",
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
      q: "Which graphic design course is best for beginners?",
      a: "If you are wondering which graphic design course is best, choose a programme that covers design fundamentals, Canva, Photoshop, typography, colour theory and practical projects. Learning different tools and building a portfolio can help you develop useful skills."
    },
    {
      q: "Can I join a graphic design course after 12th?",
      a: "Yes. Students who have completed their 12th can start learning graphic design. You can begin with basic design principles and gradually explore creative software and practical projects."
    },
    {
      q: "Is a graphic design course for beginners online useful?",
      a: "Yes. A beginner-friendly course can help you understand design fundamentals and learn tools such as Canva, Photoshop and Figma through structured lessons and practical exercises."
    },
    {
      q: "What will I learn in a Canva design course online?",
      a: "A Canva design course online can introduce you to templates, text, images, colours, elements and layouts. You can practise creating social media posts, presentations, banners and promotional graphics."
    },
    {
      q: "Is Photoshop difficult for beginners?",
      a: "Photoshop becomes easier when you learn it step by step. A Photoshop editing course for beginners should cover layers, selection tools, image adjustments, background removal and basic photo editing before moving to advanced techniques."
    },
    {
      q: "Can I learn logo designing?",
      a: "Yes. You can learn logo concepts, typography, colour selection and brand identity basics through practical logo design exercises. Our curriculum also includes a logo designing course online learning approach through guided projects."
    },
    {
      q: "What is included in a Figma graphic design course?",
      a: "Figma training introduces you to frames, components, layouts and interface design. It helps learners understand how to create organised visual layouts for websites and applications."
    },
    {
      q: "What is an Adobe Creative Suite course?",
      a: "An Adobe Creative Suite course introduces learners to professional creative software used for graphic design, image editing and other visual content tasks. The tools covered depend on the programme syllabus."
    },
    {
      q: "Can I learn graphic design online in India?",
      a: "Yes. You can explore a graphic design course online India programme through online learning platforms and training institutes. Contact RizeWorld Institute to check the current learning format and batch availability."
    },
    {
      q: "Can I join a graphic design masterclass online?",
      a: "Contact our team to understand the available course format, training schedule and whether online classes are currently offered."
    },
    {
      q: "Do I need drawing skills to learn graphic design?",
      a: "No. Drawing skills are not compulsory for starting graphic design. You can learn design principles, layouts, editing tools and visual communication through practice."
    },
    {
      q: "Does the course provide a certificate?",
      a: "Learners who successfully complete the required programme and assessments can receive a RizeWorld Institute course certificate."
    }
  ];

  return (
    <main className="pt-28 bg-neutral-50 min-h-screen">
      <SEO
        title="Learn Graphic Design with Practical Creative Training | RizeWorld Institute"
        description="Join RizeWorld Institute for a graphic design course for beginners online, students and aspiring designers. Learn Canva, Photoshop, Figma, logo designing and creative layout design."
        canonicalPath="/graphic-design"
        schemas={pageSchema}
      />

      {/* Hero Section */}
      <section className="relative py-20 bg-white border-b border-neutral-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-50 border border-orange-200 text-xs font-semibold text-orange-600 mb-5">
                <Palette size={12} /> PROFESSIONAL GRAPHIC DESIGN TRAINING PROGRAM
              </div>
              <h1 className="font-display text-4xl md:text-6xl font-extrabold text-neutral-900 leading-tight">
                Learn Graphic Design with Practical Creative Training
              </h1>
              <p className="mt-6 text-lg text-neutral-600 leading-relaxed font-medium">
                Want to learn how to create attractive designs for brands, businesses and social media? Join RizeWorld Institute and explore a graphic design course for beginners online, students and aspiring designers.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Learn Canva, Photoshop, Figma, logo designing, image editing, colour combinations, typography and creative layout design through guided lessons and practical projects.
              </p>
              <p className="mt-4 text-base text-neutral-600 leading-relaxed font-medium">
                Build creative skills, understand professional design tools and develop a portfolio that can help you explore opportunities in graphic design.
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
              <div className="absolute top-0 right-0 w-80 h-80 bg-orange-500/10 blur-[80px] rounded-full pointer-events-none" />
              <h3 className="font-display text-xl font-bold mb-4">PROGRAM QUICK OVERVIEW</h3>
              <div className="space-y-4">
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Course</span>
                  <span className="font-semibold text-right">Professional Graphic Design Training</span>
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
                  <span className="font-semibold text-right">Practical Design Training</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2 gap-4">
                  <span className="text-neutral-400">Tools</span>
                  <span className="font-semibold text-right">Canva, Photoshop and Figma</span>
                </div>
                <div className="flex justify-between pb-2 gap-4">
                  <span className="text-neutral-400">Focus</span>
                  <span className="font-semibold text-right">Creative and Visual Design</span>
                </div>
              </div>
              <Link to="/contact" className="mt-6 w-full py-3.5 rounded-xl bg-orange-600 hover:bg-orange-700 transition-all flex items-center justify-center font-bold gap-2 text-sm">
                Book Free Demo Class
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
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">Develop Your Creativity with Professional Design Skills</h2>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">What Is Graphic Design?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Graphic design is the process of communicating ideas through images, text, colours and layouts. Learn how to create posters, banners, social media graphics, advertisements and other visual materials used by businesses.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Why Learn Graphic Design?</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Design skills are useful for brands, marketing teams, content creators and businesses. A graphic design skill course can help you understand how to create attractive visuals and communicate messages clearly.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Learn Popular Design Tools</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Explore Canva, Photoshop and Figma to understand different types of design work. From simple social media posts to advanced image editing, learn how different tools can support your creative ideas.
              </p>
            </div>

            <div className="p-8 bg-neutral-50 rounded-2xl border border-neutral-100">
              <h3 className="font-display font-bold text-lg text-neutral-900 mb-2">Career Opportunities After Training</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Develop skills that can help you explore opportunities as a Graphic Designer, Social Media Designer, Creative Designer, Logo Designer, Visual Designer or Freelance Graphic Designer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum & Three Steps Section */}
      <section className="py-20 bg-neutral-50 border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal>
            <div className="mb-12 text-center">
              <h2 className="font-display text-3xl font-extrabold text-neutral-900">Complete Graphic Design Course Syllabus and Practical Learning</h2>
              <p className="mt-4 text-neutral-600 font-medium max-w-3xl mx-auto">
                Our graphic design training covers the creative concepts and software skills used in professional design work. From understanding colours and typography to creating complete design projects, you will gradually develop your creative and technical abilities.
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
                  <td className="p-4 font-bold border-r border-neutral-200">Design Fundamentals</td>
                  <td className="p-4 border-r border-neutral-200">Colour theory, typography, alignment, spacing and composition</td>
                  <td className="p-4">Create basic visual layouts</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Canva Designing</td>
                  <td className="p-4 border-r border-neutral-200">Templates, elements, text, image editing and brand kits</td>
                  <td className="p-4">Social media posts and banners</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Photoshop Basics</td>
                  <td className="p-4 border-r border-neutral-200">Workspace, layers, selection tools and image adjustments</td>
                  <td className="p-4">Basic image editing</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Advanced Photoshop</td>
                  <td className="p-4 border-r border-neutral-200">Background removal, retouching, masking and photo manipulation</td>
                  <td className="p-4">Creative editing projects</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Logo and Branding</td>
                  <td className="p-4 border-r border-neutral-200">Logo concepts, brand colours, typography and identity design</td>
                  <td className="p-4">Logo designing course online projects</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Social Media Design</td>
                  <td className="p-4 border-r border-neutral-200">Post layouts, advertisements, thumbnails and promotional graphics</td>
                  <td className="p-4">Social media creative designs</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Adobe Creative Tools</td>
                  <td className="p-4 border-r border-neutral-200">Introduction to professional design software and creative workflows</td>
                  <td className="p-4">Explore Adobe Creative Suite course concepts</td>
                </tr>
                <tr className="border-b border-neutral-200">
                  <td className="p-4 font-bold border-r border-neutral-200">Figma Design</td>
                  <td className="p-4 border-r border-neutral-200">Frames, components, layouts and interface design basics</td>
                  <td className="p-4">Figma graphic design course activities</td>
                </tr>
                <tr>
                  <td className="p-4 font-bold border-r border-neutral-200">Portfolio Development</td>
                  <td className="p-4 border-r border-neutral-200">Design presentation, project selection and creative improvement</td>
                  <td className="p-4">Build a design portfolio</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="mb-8 text-center">
            <h3 className="font-display text-2xl font-extrabold text-neutral-900">Three Steps of Practical Graphic Design Training</h3>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { title: "STEP 01 · DESIGN BASICS AND CREATIVE THINKING", desc: "Learn colour combinations, typography, spacing and visual balance. Understand how designers plan their ideas before starting a project." },
              { title: "STEP 02 · SOFTWARE AND DESIGN PRACTICE", desc: "Explore Canva, Photoshop and Figma. Practise creating social media posts, banners, logos and other creative designs using different tools." },
              { title: "STEP 03 · PROJECTS AND PORTFOLIO BUILDING", desc: "Work on practical design assignments, improve your creative work and organise your best designs into a portfolio that you can present to potential clients or employers." }
            ].map((step, idx) => (
              <div key={idx} className="bg-white border border-neutral-200 rounded-2xl p-6">
                <h4 className="font-display font-bold text-neutral-900 mb-2">{step.title}</h4>
                <p className="text-sm text-neutral-600">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expert-Led Training Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div>
              <h2 className="font-display text-3xl font-extrabold text-neutral-900 mb-6">Creative Visual Design Training for Beginners and Students</h2>
              <p className="text-neutral-600 leading-relaxed mb-4 font-medium">
                Looking for a graphic design masterclass online where you can learn useful design skills? RizeWorld Institute provides guided training to help learners understand design principles, editing software and creative project work.
              </p>
              <p className="text-neutral-600 leading-relaxed mb-4 font-medium">
                Whether you are comparing a graphic design course online India or searching for the best graphic design training online, look at the syllabus, software covered, practical assignments and trainer guidance before choosing a programme.
              </p>
              <p className="text-neutral-600 leading-relaxed mb-6 font-medium">
                Our learning approach starts with simple design concepts and gradually introduces more advanced creative techniques.
              </p>
              <div className="space-y-4">
                {[
                  "Beginner-friendly design lessons",
                  "Practical creative visual design course activities",
                  "Canva and Photoshop training",
                  "Image editing and photo manipulation",
                  "Logo and brand identity designing",
                  "Figma and interface design basics",
                  "Adobe Creative Suite course concepts",
                  "Creative assignments and design projects"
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
            <div className="bg-linear-to-br from-orange-600 to-amber-900 text-white rounded-3xl p-10 relative overflow-hidden">
              <h3 className="font-display text-2xl font-bold mb-4">START YOUR CREATIVE JOURNEY</h3>
              <p className="text-white/80 text-sm mb-6">
                Want to learn design from the basics and improve your creative skills? Connect with our team to understand the course modules, software training, available batches and admission details.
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
              <h2 className="font-display text-3xl md:text-4xl font-extrabold text-neutral-900">Frequently Asked Questions About Graphic Design Courses</h2>
              <p className="mt-4 text-neutral-600 font-medium">
                Choosing a graphic design course can be confusing when there are different tools and learning options available. Here are some common questions to help you understand the training programme.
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

      <ExploreLinks activePath="/graphic-design" heading="EXPLORE MORE LEARNING PROGRAMMES AT RIZEWORLD INSTITUTE" />

      {/* Final CTA Banner */}
      <section className="py-20 bg-neutral-900 text-white text-center">
        <div className="max-w-4xl mx-auto px-6">
          <Reveal>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold mb-4">
              Start Your Creative Journey with Graphic Design Training
            </h2>
            <p className="text-neutral-300 text-base md:text-lg leading-relaxed mb-8">
              Learn how to create attractive designs, understand professional editing tools and develop practical creative skills. Start your learning journey with RizeWorld Institute and explore opportunities in graphic design, branding and digital marketing.
            </p>
            <Link to="/contact" className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-orange-600 hover:bg-orange-700 text-white font-bold transition-all">
              Enquire About Graphic Design Course <ArrowRight size={18} />
            </Link>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

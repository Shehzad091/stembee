import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Award,
  BarChart,
  BookOpen,
  Bot,
  CheckCircle,
  ChevronDown,
  Clock,
  Code,
  Download,
  FileText,
  Globe,
  HelpCircle,
  Infinity,
  Laptop,
  Layers,
  Layout,
  Monitor,
  Palette,
  Sparkles,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

type Lesson = { title: string; topics: string; activity: string };
type Module = {
  id: number;
  title: string;
  subtitle: string;
  desc: string;
  gradient: string;
  iconColor: string;
  lessons: Lesson[];
};
type Project = { title: string; img: string; desc: string; tech: string };

const curriculumModules: Module[] = [
  {
    id: 1,
    title: "Web Foundations (HTML Basics)",
    subtitle: "Month 1",
    desc: "Start with the building blocks of the web and learn how pages are structured, linked, and shared online.",
    gradient: "bg-gradient-to-r from-purple-50 to-fuchsia-50 hover:to-fuchsia-100",
    iconColor: "text-purple-600",
    lessons: [
      { title: "Lesson 1: How the Web Works", topics: "servers, clients, URLs", activity: "draw request cycle" },
      { title: "Lesson 2: HTML Structure Basics", topics: "html tags, structure", activity: "first webpage" },
      { title: "Lesson 3: Text Elements", topics: "headings, paragraphs", activity: "intro page" },
      { title: "Lesson 4: Links and Images", topics: "anchor, img, paths", activity: "profile page" },
      { title: "Lesson 5: Lists", topics: "ordered, unordered", activity: "daily routine page" },
      { title: "Lesson 6: Tables", topics: "rows, columns", activity: "timetable" },
      { title: "Lesson 7: Forms Basics", topics: "input, label, button", activity: "contact form" },
      { title: "Lesson 8: Mini Project", topics: "page structure, semantic review, content organization", activity: "personal profile website" },
    ],
  },
  {
    id: 2,
    title: "CSS Mastery & Layout Systems",
    subtitle: "Month 2",
    desc: "Move from plain markup to polished interfaces with strong visual hierarchy, spacing, and responsive layouts.",
    gradient: "bg-gradient-to-r from-pink-50 to-rose-50 hover:to-rose-100",
    iconColor: "text-pink-600",
    lessons: [
      { title: "Lesson 9: CSS Introduction", topics: "selectors, declarations, external stylesheets", activity: "connect CSS to the HTML mini project" },
      { title: "Lesson 10: Colors & Typography", topics: "color systems, font sizes, text styling", activity: "style a readable homepage hero" },
      { title: "Lesson 11: Box Model", topics: "margin, padding, border, spacing", activity: "rebuild content sections with clean spacing" },
      { title: "Lesson 12: Display Types", topics: "block, inline, inline-block, display rules", activity: "compare layout behavior with simple UI elements" },
      { title: "Lesson 13: Flexbox Basics", topics: "direction, alignment, spacing, distribution", activity: "build a responsive navigation and card row" },
      { title: "Lesson 14: Grid Basics", topics: "columns, rows, gaps, layout structure", activity: "create a multi-card page layout" },
      { title: "Lesson 15: Hover & Transitions", topics: "hover states, transitions, interaction polish", activity: "add polished button and card interactions" },
      { title: "Lesson 16: Mini Project Website", topics: "html review, css styling, layout systems", activity: "launch a complete multi-section website" },
    ],
  },
  {
    id: 3,
    title: "AI-Assisted Development Workflow",
    subtitle: "Month 3",
    desc: "Learn how to use AI as a practical coding partner for planning, generating, debugging, and improving website sections.",
    gradient: "bg-gradient-to-r from-indigo-50 to-violet-50 hover:to-violet-100",
    iconColor: "text-indigo-600",
    lessons: [
      { title: "Lesson 17: AI in Web Dev", topics: "ai workflow, safe usage, human review", activity: "map where AI helps in a website build" },
      { title: "Lesson 18: Prompt Writing for Code", topics: "clear prompts, constraints, reusable instructions", activity: "write prompts for HTML and CSS sections" },
      { title: "Lesson 19: AI Section Building", topics: "hero sections, feature blocks, content structure", activity: "generate and refine a landing-page section" },
      { title: "Lesson 20: AI Debugging", topics: "error spotting, broken layouts, fix prompts", activity: "repair a page with layout and styling bugs" },
      { title: "Lesson 21: Design Improvement with AI", topics: "visual feedback, hierarchy, readability", activity: "upgrade a plain page into a polished version" },
      { title: "Lesson 22: Layout Optimization with AI", topics: "responsive refinement, spacing cleanup, structure", activity: "improve mobile and desktop layouts with AI help" },
      { title: "Lesson 23: AI Landing Page Project", topics: "prompt workflow, section assembly, review cycle", activity: "build an AI-assisted landing page from scratch" },
      { title: "Lesson 24: Skill Review Without AI", topics: "manual coding, retention, independent building", activity: "recreate a page section without AI support" },
    ],
  },
  {
    id: 4,
    title: "Vibe Coding + Real Projects",
    subtitle: "Month 4",
    desc: "Bring everything together with structured vibe coding, portfolio projects, polish, and deployment basics.",
    gradient: "bg-gradient-to-r from-blue-50 to-sky-50 hover:to-sky-100",
    iconColor: "text-blue-600",
    lessons: [
      { title: "Lesson 25: Intro to Vibe Coding", topics: "fast iteration, guided experimentation, review loops", activity: "set up a safe vibe-coding workflow checklist" },
      { title: "Lesson 26: AI Section Generator", topics: "repeatable prompts, section patterns, iteration", activity: "generate multiple website sections for one brand" },
      { title: "Lesson 27: Rapid Website Workflow", topics: "planning, generation, editing, validation", activity: "build a complete site in timed workflow sprints" },
      { title: "Lesson 28: Business Website Project", topics: "services pages, trust signals, business content", activity: "build a multi-section website for a small business" },
      { title: "Lesson 29: Portfolio Website", topics: "personal branding, project cards, contact sections", activity: "create a personal portfolio website" },
      { title: "Lesson 30: UI Polish with AI", topics: "copy refinement, spacing polish, final tweaks", activity: "improve the final project with targeted AI feedback" },
      { title: "Lesson 31: Deployment Basics", topics: "hosting, publishing, final checks", activity: "publish a website and test live links" },
      { title: "Lesson 32: Final Project Presentation", topics: "showcase, explanation, portfolio review", activity: "present the final AI-assisted website project" },
    ],
  },
];

const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "32 live 1:1 sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "Expert web mentors" },
  { icon: <BookOpen className="w-4 h-4" />, text: "4 detailed modules" },
  { icon: <Bot className="w-4 h-4" />, text: "Structured AI-assisted workflow" },
  { icon: <Award className="w-4 h-4" />, text: "Portfolio-ready final projects" },
  { icon: <Zap className="w-4 h-4" />, text: "Vibe coding best practices" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "HTML, CSS, and AI tools" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

const overviewCards = [
  {
    title: "Who this course is for",
    desc: "Beginners who want to learn website building from the ground up, then speed up their workflow with structured AI support.",
    icon: <Users className="w-6 h-6 text-purple-600" />,
  },
  {
    title: "What you will build",
    desc: "Profile pages, landing pages, business websites, and a polished personal portfolio using HTML, CSS, and guided AI workflows.",
    icon: <Layers className="w-6 h-6 text-pink-600" />,
  },
  {
    title: "Final outcome",
    desc: "A confident beginner who can write core front-end code, review AI output critically, and ship complete websites faster.",
    icon: <Sparkles className="w-6 h-6 text-indigo-600" />,
  },
];

const studentProjects: Project[] = [
  { title: "Business Website Project", img: "/images/web4.jpg", desc: "A conversion-focused business website with service sections, trust blocks, and a clear contact path.", tech: "HTML, CSS, AI tools" },
  { title: "Personal Portfolio", img: "/images/web1.jpg", desc: "A clean portfolio site that showcases projects, skills, and a personal introduction with modern layout polish.", tech: "HTML, CSS, AI tools" },
  { title: "AI Landing Page", img: "/images/web2.png", desc: "A landing page built through a prompt-to-polish workflow, combining AI generation with human review and edits.", tech: "HTML, CSS, AI tools" },
];

const AiAssistedWebDev = () => {
  const [openModuleId, setOpenModuleId] = useState<number | null>(1);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  const buttonStyle =
    "bg-gradient-to-r from-[#EA580C] to-[#EAB308] hover:from-[#c2410c] hover:to-[#ca8a04] text-white font-bold px-6 py-3 rounded-full text-base shadow-md ring-4 ring-[#FDBA74] ring-offset-2 ring-offset-white transition-transform transform hover:scale-105";
  const secondaryButtonStyle =
    "inline-flex items-center justify-center border border-amber-200 bg-white text-[#111827] font-bold px-6 py-3 rounded-full text-base shadow-sm hover:bg-amber-50 transition-transform transform hover:scale-105";
  const demoLink = "https://www.thestembee.com/book-trial";

  const toggleModule = (id: number) => setOpenModuleId(openModuleId === id ? null : id);
  const closeProjectModal = () => setActiveProject(null);

  return (
    <div className="bg-white text-gray-900 font-sans">
      <Navigation />

      <section className="bg-[#FFFBEB] py-8 md:py-12 px-4 md:px-12 border-b border-amber-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-10">
          <div className="md:w-3/5 space-y-6 text-center md:text-left">
            <div>
              <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-0.5 rounded-full text-xs font-bold border border-purple-200 mb-4">
                <Bot className="w-3 h-3 fill-current" />
                <span>AI-Assisted Website Building</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                AI-Assisted Web Development:
                <br />
                Build Websites Faster with <span className="text-purple-600">AI</span>
              </h1>
              <p className="text-base text-gray-700 max-w-xl mx-auto md:mx-0 font-medium leading-snug mt-4">
                Learn HTML, CSS, and modern AI-assisted workflow to build real-world websites faster than traditional coding.
              </p>
            </div>

            <ul className="space-y-2 max-w-xl mx-auto md:mx-0">
              {[
                "HTML + CSS mastery (first 2 months)",
                "AI-assisted development (next 2 months)",
                "Real-world portfolio projects",
                "Vibe coding workflow (safe + structured AI usage)",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm md:text-base text-gray-700 justify-center md:justify-start">
                  <CheckCircle className="w-5 h-5 text-[#D97706] flex-shrink-0 mt-0.5" />
                  <span className="font-medium">{item}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <a href={demoLink} target="_blank" rel="noopener noreferrer">
                <Button className={buttonStyle}>Start Learning</Button>
              </a>
              <a href="#curriculum" className={secondaryButtonStyle}>
                View Curriculum
              </a>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#F59E0B]">
                  <BarChart className="w-5 h-5" />
                  <span className="text-sm font-bold text-gray-900">Suitable for</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">Beginners to teens</span>
              </div>
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#0ea5e9]">
                  <Monitor className="w-5 h-5" />
                  <span className="text-sm font-bold text-gray-900">Program Delivery</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">Online</span>
              </div>
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#10b981]">
                  <Clock className="w-5 h-5" />
                  <span className="text-sm font-bold text-gray-900">Duration</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">4 months</span>
              </div>
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#ef4444]">
                  <FileText className="w-5 h-5" />
                  <span className="text-sm font-bold text-gray-900">Program</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">32 lessons</span>
              </div>
            </div>
          </div>

          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-purple-50 rounded-full filter blur-3xl opacity-50 z-0"></div>
            <img
              src="/images/web.jpg"
              alt="AI-assisted web development"
              className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white"
            />
          </div>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-8 relative">
        <div className="flex-1 w-full space-y-10">
          <section>
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">Course Overview</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              This course takes students from beginner HTML and CSS fundamentals to a confident AI-assisted website-building workflow. By the end, they will know how to write core front-end code, use AI safely for faster execution, and turn rough ideas into polished, real-world web pages.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              {overviewCards.map((card) => (
                <div key={card.title} className="rounded-xl border border-gray-100 bg-white shadow-sm p-5 hover:shadow-md transition-shadow duration-300">
                  <div className="w-12 h-12 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center mb-4">
                    {card.icon}
                  </div>
                  <h3 className="text-base md:text-lg font-bold text-[#111827] mb-2">{card.title}</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section id="curriculum">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">4-Month Curriculum</h2>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-sm md:text-base font-semibold text-gray-600">
                <span className="flex items-center gap-1">
                  <Layout className="w-4 h-4 text-[#F59E0B]" /> 4 Modules
                </span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4 text-[#F59E0B]" /> 32 Lessons
                </span>
                <span className="text-gray-300">•</span>
                <span className="flex items-center gap-1">
                  <Globe className="w-4 h-4 text-[#F59E0B]" /> Real Projects
                </span>
              </div>
            </div>

            <div className="space-y-4">
              {curriculumModules.map((module) => (
                <div key={module.id} className="rounded-xl overflow-hidden shadow-sm border border-gray-100">
                  <button
                    onClick={() => toggleModule(module.id)}
                    className={`w-full flex items-start gap-5 p-5 text-left transition-all duration-300 ${module.gradient}`}
                  >
                    <div className="flex flex-col items-center gap-2 flex-shrink-0 w-20 md:w-24 mt-1">
                      <div className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center border-2 bg-white transition-colors border-white/50 shadow-sm ${module.iconColor}`}>
                        {module.id === 1 ? <BookOpen size={28} /> : module.id === 2 ? <Palette size={28} /> : module.id === 3 ? <Bot size={28} /> : <Code size={28} />}
                      </div>
                      <p className="text-xs font-bold uppercase tracking-wider text-gray-600 bg-white/50 px-2 py-0.5 rounded-full">
                        {module.subtitle}
                      </p>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg md:text-xl font-bold text-[#111827] leading-tight">{module.title}</h3>
                      <p className="text-sm text-gray-700 mt-2 font-medium leading-relaxed">{module.desc}</p>
                    </div>
                    <ChevronDown className={`w-6 h-6 text-gray-500 transition-transform duration-300 flex-shrink-0 mt-1 ${openModuleId === module.id ? "rotate-180" : ""}`} />
                  </button>
                  <AnimatePresence>
                    {openModuleId === module.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-white border-t border-gray-100"
                      >
                        <div className="pl-4 md:pl-6 pr-4 pb-6 pt-6">
                          <ul className="space-y-6">
                            {module.lessons.map((lesson) => (
                              <li key={lesson.title} className="flex flex-col gap-2 border-b-2 border-gray-200 pb-4 last:border-0 last:pb-0">
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${module.iconColor}`} />
                                  <span className="text-sm md:text-base font-bold text-[#111827]">{lesson.title}</span>
                                </div>
                                <div className="pl-7 space-y-1">
                                  <p className="text-xs md:text-sm text-gray-600">
                                    <strong className="text-gray-800">Topics:</strong> {lesson.topics}
                                  </p>
                                  <p className="text-xs md:text-sm text-gray-600">
                                    <strong className="text-gray-800">Activity:</strong> {lesson.activity}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>

            <div className="pt-6 text-center md:text-left">
              <a href={demoLink} target="_blank" rel="noopener noreferrer">
                <Button className={buttonStyle}>Start Learning</Button>
              </a>
            </div>
          </section>

          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-[#111827] mb-6">Project Showcase</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {studentProjects.map((project) => (
                <div key={project.title} className="group cursor-pointer" onClick={() => setActiveProject(project)}>
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-purple-400 transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56">
                    <div className="relative overflow-hidden flex-1">
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                        <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-purple-500 rounded-full p-1.5 shadow-lg">
                          <Globe className="text-white w-6 h-6" />
                        </motion.div>
                      </div>
                      <img src={project.img} alt={project.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                      <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                    </div>
                    <div className="p-3 flex flex-col justify-center bg-white h-auto">
                      <div className="flex justify-between items-center gap-3 mb-1">
                        <h4 className="text-xs font-bold text-[#111827] leading-tight group-hover:text-purple-600 transition-colors line-clamp-1">
                          {project.title}
                        </h4>
                        <span className="text-[8px] font-bold tracking-wider text-purple-600 uppercase bg-purple-50 px-1.5 py-0.5 rounded border border-purple-100 block w-fit whitespace-nowrap">
                          {project.tech}
                        </span>
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight">{project.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] rounded-2xl p-6 md:p-8 border border-[#FDE68A] flex flex-col md:flex-row items-center gap-8">
            <div className="md:w-1/2 flex flex-col items-center order-first md:order-first">
              <div className="relative transform hover:scale-105 transition-transform duration-300 -mt-4">
                <div className="absolute -inset-2 bg-gradient-to-r from-[#FFC107] to-[#F59E0B] rounded-xl blur-lg opacity-30"></div>
                <img src="/images/certificate.png" alt="Course certificate preview" className="w-full rounded-xl shadow-xl border-4 border-white relative z-10" />
              </div>
            </div>
            <div className="md:w-1/2 text-center md:text-left space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">
                Build your first <span className="text-[#D97706]">AI-powered website</span> today
              </h2>
              <p className="text-gray-700">
                Learn the front-end fundamentals first, then use AI in a safe, structured way to speed up your workflow and ship stronger websites with confidence.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center md:justify-start pt-2">
                <a href={demoLink} target="_blank" rel="noopener noreferrer">
                  <Button className={buttonStyle}>Enroll Now</Button>
                </a>
                <Button variant="outline" className="border-amber-300 text-[#111827] hover:bg-amber-50 rounded-full px-6 py-3 font-bold" onClick={() => window.print()}>
                  <Download className="w-4 h-4 mr-2" />
                  Download Curriculum PDF
                </Button>
              </div>
            </div>
          </section>
        </div>

        <div className="hidden lg:block w-[300px] flex-shrink-0">
          <div className="sticky top-20">
            <div className="bg-white border-2 border-[#FDE68A] rounded-2xl shadow-xl p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#FFC107] to-[#FF7A00]"></div>
              <div className="mb-3 mt-1">
                <a href={demoLink} target="_blank" rel="noopener noreferrer" className="block w-full">
                  <Button className="w-full bg-gradient-to-r from-[#EA580C] to-[#EAB308] hover:from-[#c2410c] hover:to-[#ca8a04] text-white font-bold text-base py-6 rounded-lg shadow-md ring-2 ring-[#FDBA74] ring-offset-1 ring-offset-white transition-all">
                    Start Learning
                  </Button>
                </a>
              </div>
              <div className="flex justify-center border-b border-gray-100 pb-4 mb-4">
                <button type="button" onClick={() => window.print()} className="flex items-center gap-1.5 text-[#D97706] font-semibold hover:underline text-xs">
                  Download Curriculum PDF <Download className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-sm font-bold text-[#111827] mb-3">Course Includes:</h3>
              <ul className="space-y-2.5">
                {courseFeatures.map((feature) => (
                  <li key={feature.text} className="flex items-start gap-3 text-gray-700 text-xs leading-tight">
                    <span className="text-[#F59E0B] mt-0.5">{feature.icon}</span>
                    <span className="flex-1">{feature.text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-gray-100 text-center">
                <p className="text-xs text-gray-500">
                  Questions about the course?{" "}
                  <a href="https://www.thestembee.com/contact" className="text-[#D97706] font-bold hover:underline" target="_blank" rel="noopener noreferrer">
                    Contact Support
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={closeProjectModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white p-6 rounded-2xl w-full max-w-md relative shadow-2xl border-4 border-purple-100 text-center"
              onClick={(event) => event.stopPropagation()}
            >
              <button onClick={closeProjectModal} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors">
                <X size={24} />
              </button>
              <h3 className="text-2xl font-bold text-[#111827] mb-2">{activeProject.title}</h3>
              <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-md uppercase tracking-wider">{activeProject.tech}</span>
              <div className="my-6">
                <img src={activeProject.img} alt={activeProject.title} className="w-full h-48 object-cover rounded-lg shadow-sm" />
              </div>
              <p className="text-gray-600 mb-6">{activeProject.desc}</p>
              <div className="flex justify-center">
                <Button className={buttonStyle} onClick={() => window.open(demoLink, "_blank")}>
                  Enroll to Build This
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default AiAssistedWebDev;

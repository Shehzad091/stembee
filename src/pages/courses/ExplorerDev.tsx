import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Laptop, Award, Clock, Gamepad2, ChevronDown, 
  BookOpen, Code, Layers, Send, Download, 
  FileText, Infinity, UserCheck, HelpCircle, Puzzle, Star, CheckCircle, Zap, Layout, X, PlayCircle, BarChart, Monitor, Globe, Palette, Database, Server 
} from "lucide-react"; 
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// --- DATA: Curriculum (Web Development) ---
const curriculumModules = [
  {
    id: 1,
    title: "The Web Environment & HTML Basics",
    subtitle: "Module 1",
    desc: "Understand how the web works, set up your coding environment, and write your first HTML pages.",
    gradient: "bg-gradient-to-r from-purple-50 to-fuchsia-50 hover:to-fuchsia-100", 
    iconColor: "text-purple-600",
    lessons: [
      {
        title: "Lesson 1: How the Web Works",
        topics: "Web Servers, Clients, URLs (Protocol, Domain, Path).",
        activity: "Diagramming a browser request cycle."
      },
      {
        title: "Lesson 2: Setting Up Tools",
        topics: "Code Editors (VS Code), Local Servers, Folder Structure.",
        activity: "Installing VS Code and creating a project folder."
      },
      {
        title: "Lesson 3: Your First File",
        topics: "index.html, File extensions, Localhost.",
        activity: "Creating a 'Hello World' web page."
      },
      {
        title: "Lesson 4: The Skeleton",
        topics: "HTML5 Doctype, Root tags (html, head, body).",
        activity: "Writing HTML boilerplate code from scratch."
      },
      {
        title: "Lesson 5: Tags vs. Elements",
        topics: "Opening/Closing tags, Attributes (Name/Value).",
        activity: "Dissecting HTML elements."
      },
      {
        title: "Lesson 6: Content Creation (Typography)",
        topics: "Headings (h1-h6), Paragraphs, Bold, Italic.",
        activity: "Creating a 'My Biography' page."
      },
      {
        title: "Lesson 7: Working with Images",
        topics: "Img tag, Src attribute, File paths (local vs absolute).",
        activity: "Adding a photo to the biography page."
      },
      {
        title: "Lesson 8: The Hyperlink",
        topics: "Anchor tags (a), Linking pages.",
        activity: "Linking 'Hobbies.html' to 'Index.html'."
      }
    ]
  },
  {
    id: 2,
    title: "Structure & Introduction to Styling",
    subtitle: "Module 2",
    desc: "Organize data with lists and tables, and take your first steps into styling with CSS.",
    gradient: "bg-gradient-to-r from-pink-50 to-rose-50 hover:to-rose-100",
    iconColor: "text-pink-600", 
    lessons: [
      {
        title: "Lesson 9: Lists",
        topics: "Unordered (ul), Ordered (ol), List Items (li).",
        activity: "Creating 'Favorite Foods' and 'Recipe' lists."
      },
      {
        title: "Lesson 10: Tables",
        topics: "Table structure (table, tr, td, th).",
        activity: "Creating a weekly school timetable."
      },
      {
        title: "Lesson 11: Semantic HTML",
        topics: "Semantic tags: header, nav, main, section, footer.",
        activity: "Refactoring the bio page with semantic containers."
      },
      {
        title: "Lesson 12: CSS Basics",
        topics: "Inline vs Internal vs External CSS. Syntax: Selector { Property: Value }.",
        activity: "Linking a styles.css file to HTML."
      },
      {
        title: "Lesson 13: Selectors",
        topics: "Type tags, Classes (.), IDs (#).",
        activity: "Styling specific paragraphs with different colors."
      },
      {
        title: "Lesson 14: Colors & Fonts",
        topics: "Hex Codes, RGB, Font-family, Size, Weight.",
        activity: "Designing a custom color palette and font scheme."
      },
      {
        title: "Lesson 15: The Box Model",
        topics: "Margins, Borders, Padding, Content.",
        activity: "The 'Box Challenge': Visualizing layers with borders."
      },
      {
        title: "Lesson 16: CSS Project 1",
        topics: "Applying all CSS concepts.",
        activity: "Styling the Biography page into a modern profile card."
      }
    ]
  },
  {
    id: 3,
    title: "Advanced Layouts & Multimedia",
    subtitle: "Module 3",
    desc: "Learn modern layout techniques like Flexbox and Grid, and add rich media to your sites.",
    gradient: "bg-gradient-to-r from-indigo-50 to-violet-50 hover:to-violet-100",
    iconColor: "text-indigo-600", 
    lessons: [
      {
        title: "Lesson 17: Flexbox (Part 1)",
        topics: "display: flex, Main Axis, flex-direction.",
        activity: "Aligning a navigation bar horizontally."
      },
      {
        title: "Lesson 18: Flexbox (Part 2)",
        topics: "flex-wrap, justify-content, align-items.",
        activity: "Creating a responsive photo gallery."
      },
      {
        title: "Lesson 19: CSS Grid",
        topics: "Rows, Columns, grid-template-columns.",
        activity: "Building a 'Checkerboard' layout."
      },
      {
        title: "Lesson 20: Responsive Design",
        topics: "Viewports, Media Queries (@media), Breakpoints.",
        activity: "Making the nav bar mobile-friendly."
      },
      {
        title: "Lesson 21: Shadows & Rounded Corners",
        topics: "text-shadow, box-shadow, border-radius.",
        activity: "Creating 3D text and circular profile pictures."
      },
      {
        title: "Lesson 22: Gradients & Buttons",
        topics: "Linear Gradients, Hover states.",
        activity: "Designing a vibrant 'Call to Action' button."
      },
      {
        title: "Lesson 23: Video & Audio",
        topics: "Native video and audio tags, attributes.",
        activity: "Embedding a local video and audio track."
      },
      {
        title: "Lesson 24: Embeds & Image Maps",
        topics: "Iframes (YouTube), Image Maps.",
        activity: "Creating an interactive 'Treasure Map'."
      }
    ]
  },
  {
    id: 4,
    title: "Forms, Scripting & Deployment",
    subtitle: "Lesson 4",
    desc: "Make your site interactive with Forms and JavaScript, and launch your final portfolio.",
    gradient: "bg-gradient-to-r from-blue-50 to-sky-50 hover:to-sky-100",
    iconColor: "text-blue-600", 
    lessons: [
      {
        title: "Lesson 25: Building a Form",
        topics: "Form structure, Input types (Text, Email, Radio).",
        activity: "Designing a 'Contact Us' form."
      },
      {
        title: "Lesson 26: Styling & Processing",
        topics: "Styling inputs, Submit button.",
        activity: "Polishing the contact form design."
      },
      {
        title: "Lesson 27: What is JavaScript?",
        topics: "Script tag, Variables, Identifiers.",
        activity: "Console 'Hello World' and alert() functions."
      },
      {
        title: "Lesson 28: Interactive Functions",
        topics: "Functions, Events (onclick), DOM manipulation.",
        activity: "Button that changes text when clicked."
      },
      {
        title: "Lesson 29: Simple Calculator",
        topics: "Inputs, Math logic in JS.",
        activity: "Building a functional addition tool."
      },
      {
        title: "Lesson 30: Intro to CMS",
        topics: "Content Management Systems (WordPress concept).",
        activity: "Exploring Themes and Plugins concepts."
      },
      {
        title: "Lesson 31: Final Project Lab",
        topics: "Capstone development.",
        activity: "Building a multi-page personal website."
      },
      {
        title: "Lesson 32: The Grand Showcase",
        topics: "Presentation and Code Review.",
        activity: "Presenting final websites to the class."
      }
    ]
  }
];

// --- DATA: Sidebar Features ---
const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "32 live 1:1 sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "Expert Web Developers" },
  { icon: <BookOpen className="w-4 h-4" />, text: "4 detailed modules" },
  { icon: <Globe className="w-4 h-4" />, text: "Build Real Websites" },
  { icon: <Award className="w-4 h-4" />, text: "Web Developer Certificate" },
  { icon: <Zap className="w-4 h-4" />, text: "Portfolio Building" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "Live Coding Environment" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

// --- DATA: Student Projects (Web Dev) ---
const studentProjects = [
  { 
    title: "Personal Portfolio", 
    grade: "Grade 8", 
    img: "/images/web1.jpg", 
    desc: "A multi-page responsive website showcasing the student's bio, hobbies, and projects." 
  },
  { 
    title: "Travel Blog", 
    grade: "Grade 10", 
    img: "/images/web2.png", 
    desc: "A beautiful blog layout with photo galleries, articles, and an embedded map." 
  },
  { 
    title: "Interactive Calculator", 
    grade: "Grade 7", 
    img: "/images/web3.png", 
    desc: "A functional calculator built with HTML, CSS, and JavaScript logic." 
  },
  { 
    title: "Online Storefront", 
    grade: "Grade 9", 
    img: "/images/web4.jpg", 
    desc: "A product landing page with item cards, pricing, and a contact form." 
  },
];

// --- DATA: Testimonials (Updated for Pakistan Context) ---
const testimonials = [
  { 
    name: "Zainab Malik", 
    grade: "Grade 7", 
    role: "Future Freelancer",
    text: "I used to just play Roblox, but now I can build my own sites! I made a fan page for the Pakistan Cricket Team using HTML and CSS.",
    avatar: "https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mrs. Farhana Ahmed", 
    grade: "Parent", 
    role: "Mother of Bilal (Grade 8)",
    text: "As a computer teacher myself, I am very picky. StemBee's curriculum is excellent. Bilal is now helping his father update his business website.",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Omar Siddiqui", 
    grade: "Grade 10", 
    role: "O-Levels Student",
    text: "This course helped me so much with my O-Levels Computer Science. Understanding the practical code made the theory exams much easier.",
    avatar: "https://images.unsplash.com/photo-1615813967515-e1838c1c5116?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Rizwan Khan", 
    grade: "Parent", 
    role: "Father of Ayesha (Grade 6)",
    text: "We live in Lahore and wanted a safe online activity. Ayesha loves the 1:1 attention. She actually looks forward to her coding class!",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Hassan Ali", 
    grade: "Grade 9", 
    role: "Tech Enthusiast",
    text: "I built a 'Visit Pakistan' tourism website with Flexbox. My instructor explained responsive design so well, now it works on mobile too!",
    avatar: "https://images.unsplash.com/photo-1480455624313-e29b44bbfde1?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Sarah Yousaf", 
    grade: "Grade 11", 
    role: "Pre-Engineering Student",
    text: "I was scared of coding initially. But starting with HTML was fun. Now I want to pursue Software Engineering at university.",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Dr. Nida Karim", 
    grade: "Parent", 
    role: "Mother of twin boys",
    text: "Instead of wasting time on tablets, my sons are competing to see who builds the better website. Best investment for their summer break.",
    avatar: "https://images.unsplash.com/photo-1567532939604-b6b5b0db2604?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Ahsan Raza", 
    grade: "Grade 12", 
    role: "Aspiring Developer",
    text: "I've started taking small freelancing projects on Fiverr for basic HTML editing. This course gave me a real skill I can earn from.",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  }
];

const ExplorerDev = () => {
  const [openModuleId, setOpenModuleId] = useState<number | null>(null); 
  const [activeProject, setActiveProject] = useState<any | null>(null);

  const toggleModule = (id: number) => {
    setOpenModuleId(openModuleId === id ? null : id);
  };

  const openProjectModal = (project: any) => {
    setActiveProject(project);
  };

  const closeProjectModal = () => {
    setActiveProject(null);
  };

  const buttonStyle = "bg-gradient-to-r from-[#EA580C] to-[#EAB308] hover:from-[#c2410c] hover:to-[#ca8a04] text-white font-bold px-6 py-3 rounded-full text-base shadow-md ring-4 ring-[#FDBA74] ring-offset-2 ring-offset-white transition-transform transform hover:scale-105";
  const demoLink = "https://www.thestembee.com/book-trial"; 

  return (
    <div className="bg-white text-gray-900 font-sans">
      <Navigation />

      {/* ✅ HERO SECTION */}
      <section className="bg-[#FFFBEB] py-8 md:py-12 px-4 md:px-12 border-b border-amber-100">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-6 md:gap-10">
          <div className="md:w-3/5 space-y-6 text-center md:text-left">
            
            {/* Title Block */}
            <div>
              <div className="inline-flex items-center gap-2 bg-purple-100 text-purple-700 px-3 py-0.5 rounded-full text-xs font-bold border border-purple-200 mb-4">
                <Globe className="w-3 h-3 fill-current" />
                <span>Build the Web</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                Explorer Dev: <br/> Web Development <span className="text-purple-600">Foundations</span>
              </h1>
              <p className="text-base text-gray-700 max-w-lg mx-auto md:mx-0 font-medium leading-snug mt-4">
                Learn the languages of the web: HTML, CSS, and JavaScript. Build your own responsive websites from scratch!
              </p>
            </div>

            {/* ✅ INFO STRIP */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
              
              {/* 1. Suitable for */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#F59E0B]">
                  <BarChart className="w-5 h-5" />
                  <span className="text-sm font-bold text-gray-900">Suitable for</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">Grade 6-12</span>
              </div>

              {/* 2. Program Delivery */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#0ea5e9]">
                   <Monitor className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Program Delivery</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">Online</span>
              </div>

              {/* 3. Duration */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#10b981]">
                   <Clock className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Duration</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">4 months</span>
              </div>

              {/* 4. Program */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#ef4444]">
                   <FileText className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Program</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">32 Sessions</span>
              </div>

            </div>
          </div>
          
          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-purple-50 rounded-full filter blur-3xl opacity-50 z-0"></div>
            {/* Placeholder for Web Dev Hero Image */}
            <img src="/images/web.jpg" alt="Web Development" className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white"/>
          </div>
        </div>
      </section>

      {/* =========================================================
        MAIN CONTENT
        ========================================================= 
      */}
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-8 flex flex-col lg:flex-row gap-8 relative">
        
        {/* --- LEFT COLUMN --- */}
        <div className="flex-1 w-full space-y-10">
          
          <section>
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">Why Learn Web Development?</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Web development is a superpower in the digital age. By learning HTML and CSS, students gain the ability to create and share their ideas with the world. It combines logic with design, fostering both technical skills and artistic expression.
            </p>
          </section>

          {/* CURRICULUM WITH GRADIENTS */}
          <section>
            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">Course Curriculum</h2>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-sm md:text-base font-semibold text-gray-600">
                    <span className="flex items-center gap-1"><Layout className="w-4 h-4 text-[#F59E0B]"/> 4 Modules</span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1"><FileText className="w-4 h-4 text-[#F59E0B]"/> 32 Lessons</span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1"><Gamepad2 className="w-4 h-4 text-[#F59E0B]"/> Real Website</span>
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
                          {module.id === 1 ? <BookOpen size={28}/> : module.id === 2 ? <Palette size={28}/> : module.id === 3 ? <Layout size={28}/> : <Code size={28}/>}
                        </div>
                        <p className="text-xs font-bold uppercase tracking-wider text-gray-600 bg-white/50 px-2 py-0.5 rounded-full">{module.subtitle}</p>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg md:text-xl font-bold text-[#111827] leading-tight">{module.title}</h3>
                      <p className="text-sm text-gray-700 mt-2 font-medium leading-relaxed">{module.desc}</p>
                    </div>
                    <ChevronDown className={`w-6 h-6 text-gray-500 transition-transform duration-300 flex-shrink-0 mt-1 ${openModuleId === module.id ? 'rotate-180' : ''}`} />
                  </button>
                  <AnimatePresence>
                    {openModuleId === module.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden bg-white border-t border-gray-100" 
                      >
                        <div className="pl-4 md:pl-6 pr-4 pb-6 pt-6">
                          <ul className="space-y-6">
                            {module.lessons.map((lesson, idx) => (
                              <li key={idx} className="flex flex-col gap-2 border-b-2 border-gray-200 pb-4 last:border-0 last:pb-0"> 
                                <div className="flex items-start gap-2">
                                  <CheckCircle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${module.iconColor}`} />
                                  <span className="text-sm md:text-base font-bold text-[#111827]">{lesson.title}</span>
                                </div>
                                <div className="pl-7 space-y-1">
                                    <p className="text-xs md:text-sm text-gray-600"><strong className="text-gray-800">Topics:</strong> {lesson.topics}</p>
                                    <p className="text-xs md:text-sm text-gray-600"><strong className="text-gray-800">Activity:</strong> {lesson.activity}</p>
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
            {/* Button after curriculum */}
            <div className="pt-6 text-center md:text-left">
              <a href={demoLink} target="_blank" rel="noopener noreferrer">
                <Button className={buttonStyle}>Try a FREE Class</Button>
              </a>
            </div>
          </section>

          {/* ✅ 3. PROJECTS SHOWCASE (Square & Compact) */}
          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-[#111827] mb-6">
              Student Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> 
              {studentProjects.map((proj, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => openProjectModal(proj)}>
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-purple-400 transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56"> 
                    <div className="relative overflow-hidden flex-1"> 
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                          <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-purple-500 rounded-full p-1.5 shadow-lg">
                            <Globe className="text-white w-6 h-6" />
                          </motion.div>
                      </div>
                      <img src={proj.img} alt={proj.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                      <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                    </div>
                    <div className="p-2 flex flex-col justify-center bg-white h-auto">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="text-xs font-bold text-[#111827] leading-tight group-hover:text-purple-600 transition-colors line-clamp-1">{proj.title}</h4>
                        <span className="text-[8px] font-bold tracking-wider text-purple-600 uppercase bg-purple-50 px-1 py-0.5 rounded border border-purple-100 block w-fit whitespace-nowrap">{proj.grade}</span>
                      </div>
                      <p className="text-[10px] text-gray-500 line-clamp-2 leading-tight">{proj.desc}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ✅ 4. CERTIFICATE SECTION */}
          <section className="bg-gradient-to-br from-[#FFFBEB] to-[#FEF3C7] rounded-2xl p-6 md:p-8 border border-[#FDE68A] flex flex-col md:flex-row items-center gap-8">
            <div className="md:w-1/2 flex flex-col items-center order-first md:order-first"> 
              <div className="relative transform hover:scale-105 transition-transform duration-300 -mt-4"> 
                <div className="absolute -inset-2 bg-gradient-to-r from-[#FFC107] to-[#F59E0B] rounded-xl blur-lg opacity-30"></div>
                <img 
                  src="/images/certificate.png" 
                  alt="Certificate Preview" 
                  className="w-full rounded-xl shadow-xl border-4 border-white relative z-10"
                />
              </div>
            </div>
            <div className="md:w-1/2 text-center md:text-left space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">
                Earn Your <span className="text-[#D97706]">Official Certificate</span>
              </h2>
              <p className="text-gray-700">
                Upon completion, your child receives a prestigious <strong>STEMbee Certified Web Developer</strong> certificate to showcase their new skills to schools and friends.
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Lifetime validity
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Shareable on social media
                </li>
              </ul>
              {/* Button after certificate text block */}
              <div className="pt-4 text-center md:text-left">
                <a href={demoLink} target="_blank" rel="noopener noreferrer">
                  <Button className={buttonStyle}>Try a FREE Class</Button>
                </a>
              </div>
            </div>
          </section>

          {/* ✅ 5. PARENT TESTIMONIALS */}
          <section>
            <h2 className="text-2xl md:text-3xl font-bold text-[#111827] mb-6 text-center md:text-left">
              Trusted by Parents, Loved by Students
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((review, i) => (
                <div key={i} className="bg-white rounded-2xl p-6 shadow-md border border-gray-100 relative hover:shadow-lg transition-shadow duration-300">
                  <div className="flex items-center gap-4 relative z-10 mb-5">
                    <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-white shadow-md flex-shrink-0">
                      <img src={review.avatar} alt={review.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-lg text-[#111827]">{review.name}</h4>
                      <div className="bg-indigo-50 text-indigo-700 text-[10px] font-bold px-2 py-1 rounded-md mt-1 inline-block uppercase tracking-wide border border-indigo-100">
                        {review.role}
                      </div>
                      <div className="flex gap-0.5 text-[#FBBF24] mt-1.5">
                        {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" strokeWidth={0} />)}
                      </div>
                    </div>
                  </div>
                  <div className="border-t border-gray-100 mb-4"></div>
                  <p className="text-gray-600 text-[15px] leading-relaxed font-medium">
                    "{review.text}"
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Button at end of page */}
          <div className="pt-8 pb-8 text-center">
              <a href={demoLink} target="_blank" rel="noopener noreferrer">
                <Button className={buttonStyle}>Try a FREE Class</Button>
              </a>
            </div>

        </div>

        {/* --- RIGHT COLUMN: STICKY SIDEBAR --- */}
        <div className="hidden lg:block w-[300px] flex-shrink-0">
          <div className="sticky top-20">
            <div className="bg-white border-2 border-[#FDE68A] rounded-2xl shadow-xl p-5 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#FFC107] to-[#FF7A00]"></div>
              <div className="mb-3 mt-1">
                <a href={demoLink} target="_blank" rel="noopener noreferrer" className="block w-full">
                  <Button className="w-full bg-gradient-to-r from-[#EA580C] to-[#EAB308] hover:from-[#c2410c] hover:to-[#ca8a04] text-white font-bold text-base py-6 rounded-lg shadow-md ring-2 ring-[#FDBA74] ring-offset-1 ring-offset-white transition-all">
                    Try a FREE Lesson
                  </Button>
                </a>
              </div>
              <div className="flex justify-center border-b border-gray-100 pb-4 mb-4">
                <button className="flex items-center gap-1.5 text-[#D97706] font-semibold hover:underline text-xs">
                  Download Curriculum <Download className="w-3.5 h-3.5" />
                </button>
              </div>
              <h3 className="text-sm font-bold text-[#111827] mb-3">Course Includes:</h3>
              <ul className="space-y-2.5">
                {courseFeatures.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-gray-700 text-xs leading-tight">
                    <span className="text-[#F59E0B] mt-0.5">{feature.icon}</span><span className="flex-1">{feature.text}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-5 pt-4 border-t border-gray-100 text-center">
                 <p className="text-xs text-gray-500">Got questions? <a href="https://www.thestembee.com/contact" className="text-[#D97706] font-bold hover:underline" target="_blank" rel="noopener noreferrer">Contact Support</a></p>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* PROJECT POP-UP MODAL (Simple View) */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={closeProjectModal}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="bg-white p-6 rounded-2xl w-full max-w-md relative shadow-2xl border-4 border-purple-100 text-center"
              onClick={(e) => e.stopPropagation()}
            >
               <button onClick={closeProjectModal} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"><X size={24} /></button>
               <h3 className="text-2xl font-bold text-[#111827] mb-2">{activeProject.title}</h3>
               <span className="text-xs font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded-md uppercase tracking-wider">{activeProject.grade}</span>
               <div className="my-6">
                 <img src={activeProject.img} alt={activeProject.title} className="w-full h-48 object-cover rounded-lg shadow-sm" />
               </div>
               <p className="text-gray-600 mb-6">{activeProject.desc}</p>
               <div className="flex justify-center">
                  <Button className={buttonStyle} onClick={() => window.open(demoLink, '_blank')}>
                    Book a Trial to Build This!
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

export default ExplorerDev;
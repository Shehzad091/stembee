import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Laptop, Award, Clock, Gamepad2, ChevronDown, 
  BookOpen, Code, Layers, Send, Download, 
  FileText, Infinity, UserCheck, HelpCircle, Puzzle, Star, CheckCircle, Zap, Layout, X, PlayCircle, BarChart, Monitor, Terminal 
} from "lucide-react"; 
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// --- DATA: Curriculum (Python) ---
const curriculumModules = [
  {
    id: 1,
    title: "Python Basics & Variables",
    subtitle: "Module 1",
    desc: "Master the basics of Python syntax, variables, and data types to build your first scripts.",
    gradient: "bg-gradient-to-r from-blue-50 to-indigo-50 hover:to-indigo-100", 
    iconColor: "text-blue-600",
    lessons: [
      {
        title: "Lesson 1: Welcome to Python!",
        topics: "Introduction to Python, IDLE, and writing your first 'Hello World' program.",
        activity: "Writing a script to print a personalized greeting."
      },
      {
        title: "Lesson 2: The Print Function & Strings",
        topics: "Working with text (strings), syntax errors, and debugging basics.",
        activity: "Creating a 'Mad Libs' style story generator."
      },
      {
        title: "Lesson 3: Variables - The Storage Boxes",
        topics: "Understanding variables, assignment, and naming conventions.",
        activity: "Building a 'Mood Ring' program using variables."
      },
      {
        title: "Lesson 4: Fun with Numbers (Integers)",
        topics: "Integers vs. Floats, basic math operators (+, -, *, /).",
        activity: "Coding a simple calculator to solve math problems."
      },
      {
        title: "Lesson 5: Advanced Math Operators",
        topics: "Modulus (%), Floor Division (//), and Exponentiation (**).",
        activity: "Calculating planetary distances using exponents."
      },
      {
        title: "Lesson 6: Comparison Operators",
        topics: "Booleans (True/False), Greater than, Less than, Equal to.",
        activity: "Writing a 'Cookie Comparison' logic script."
      }
    ]
  },
  {
    id: 2,
    title: "Logic, Lists & Loops",
    subtitle: "Module 2",
    desc: "Learn how to organize data, make decisions with code, and automate tasks.",
    gradient: "bg-gradient-to-r from-yellow-50 to-amber-50 hover:to-amber-100",
    iconColor: "text-amber-600", 
    lessons: [
      {
        title: "Lesson 1: Logical Operators",
        topics: "Using 'and', 'or', 'not' to build complex logic.",
        activity: "Building an 'Outfit Checker' program."
      },
      {
        title: "Lesson 2: Introduction to Lists",
        topics: "Creating lists, indexing, and storing multiple items.",
        activity: "Creating a digital 'Favorite Things' list."
      },
      {
        title: "Lesson 3: List Manipulation",
        topics: "Adding, removing, and slicing items in a list.",
        activity: "Coding a 'Pet Parade' to reorder animals."
      },
      {
        title: "Lesson 4: Making Decisions (If/Else)",
        topics: "Control flow using If, Elif, and Else statements.",
        activity: " designing a text-based 'Choose Your Adventure' story."
      },
      {
        title: "Lesson 5: Introduction to Loops (For)",
        topics: "Iterating through lists using For loops.",
        activity: "Building a 'Dessert Generator' to print menu items."
      },
      {
        title: "Lesson 6: The Range Function",
        topics: "Looping through numbers with range().",
        activity: "Coding a 'Rocket Countdown' timer."
      }
    ]
  },
  {
    id: 3,
    title: "Advanced Loops & Graphics",
    subtitle: "Module 3",
    desc: "Dive into visual coding with Turtle graphics and master advanced loop structures.",
    gradient: "bg-gradient-to-r from-green-50 to-emerald-50 hover:to-emerald-100",
    iconColor: "text-emerald-600", 
    lessons: [
      {
        title: "Lesson 1: While Loops",
        topics: "Understanding 'While' conditions and infinite loops.",
        activity: "Creating a 'Password Protector' security script."
      },
      {
        title: "Lesson 2: Logic in Loops",
        topics: "Using Break, Continue, and logic inside loops.",
        activity: "Developing a 'Guess the Number' game."
      },
      {
        title: "Lesson 3: Intro to Turtle Graphics",
        topics: "Importing libraries and setting up the Turtle screen.",
        activity: "Drawing your first shapes with code."
      },
      {
        title: "Lesson 4: Moving & Drawing",
        topics: "Coordinate movement, pen control, and filling shapes.",
        activity: "Drawing colorful geometric art patterns."
      },
      {
        title: "Lesson 5: Loops with Turtle",
        topics: "Using loops to draw complex repeating shapes.",
        activity: "Coding a 'Star Power' drawing script."
      },
      {
        title: "Lesson 6: Advanced Turtle Tools",
        topics: "Stamping, writing text, and random colors.",
        activity: "Creating a 'Turtle Spiral' art generator."
      }
    ]
  },
  {
    id: 4,
    title: "Game Development & Reuse",
    subtitle: "Module 4",
    desc: "Write professional reusable code with functions and build complete games.",
    gradient: "bg-gradient-to-r from-purple-50 to-violet-50 hover:to-violet-100",
    iconColor: "text-purple-600", 
    lessons: [
      {
        title: "Lesson 1: Functions Basics",
        topics: "Defining and calling functions to reuse code.",
        activity: "Writing a 'Personalized Greeter' function."
      },
      {
        title: "Lesson 2: Parameters & Arguments",
        topics: "Passing data into functions for dynamic results.",
        activity: "Building a custom 'Calculator' function."
      },
      {
        title: "Lesson 3: Return Values",
        topics: "Getting data back from functions for calculations.",
        activity: "Creating a 'Unit Converter' tool."
      },
      {
        title: "Lesson 4: Game Logic: Rock, Paper, Scissors",
        topics: "Combining logic, random choice, and user input.",
        activity: "Building a playable Rock-Paper-Scissors game."
      },
      {
        title: "Lesson 5: Game Logic: Hangman",
        topics: "String manipulation, lists, and game loops.",
        activity: "Developing a text-based Hangman game."
      },
      {
        title: "Lesson 6: Final Capstone: Turtle Race",
        topics: "Combining graphics, logic, and loops into a full game.",
        activity: "Coding a graphical 'Turtle Race' with betting!"
      }
    ]
  }
];

// --- DATA: Sidebar Features ---
const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "32 live 1:1 sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "Expert Python Developers" },
  { icon: <BookOpen className="w-4 h-4" />, text: "4 detailed modules" },
  { icon: <Terminal className="w-4 h-4" />, text: "50+ Coding Exercises" },
  { icon: <Award className="w-4 h-4" />, text: "Python Developer Certificate" },
  { icon: <Zap className="w-4 h-4" />, text: "Build Real Games" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "Live Coding Environment" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

// --- DATA: Student Projects (Python) ---
// Note: Using placeholder images or generic coding images since we don't have specific Python screenshots yet.
const studentProjects = [
  { 
    title: "Turtle Race Game", 
    grade: "Grade 6", 
    img: "/images/py1.jpg", // Placeholder
    desc: "A graphical racing game where turtles compete to the finish line using random logic." 
  },
  { 
    title: "Secret Message Decoder", 
    grade: "Grade 8", 
    img: "/images/py2.jpg", // Placeholder
    desc: "An encryption tool that scrambles and unscrambles secret messages for friends." 
  },
  { 
    title: "Rock Paper Scissors", 
    grade: "Grade 5", 
    img: "/images/py3.png", // Placeholder
    desc: "An interactive game to play against the computer with score tracking." 
  },
  { 
    title: "Space Quiz", 
    grade: "Grade 7", 
    img: "/images/py4.png", // Placeholder
    desc: "A text-based quiz app that tests knowledge about the solar system with a scoring system." 
  },
];

// --- DATA: Testimonials ---
const testimonials = [
  { 
    name: "Faizan Ahmed", 
    grade: "Grade 8", 
    role: "STEMbee Student",
    text: "Python seemed hard at first, but my instructor made it so easy. I built my own calculator app!",
    avatar: "https://images.unsplash.com/photo-1480429370139-e0132c086e2a?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mrs. Huma Zafar", 
    grade: "Parent", 
    role: "Mother of Saad (Grade 7)",
    text: "My son creates his own games now instead of just playing them. The logic skills he's learning are invaluable.",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Sarah Jenkins", 
    grade: "Grade 6", 
    role: "STEMbee Student",
    text: "I love the Turtle graphics module! I can draw amazing patterns just by typing code.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. A. Al-Mansoori", 
    grade: "Parent", 
    role: "Father of Layla (Grade 9)",
    text: "A perfect introduction to real programming. Layla is now confident enough to try more advanced coding challenges.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  }
];

const MasterBuilder = () => {
  const [openModuleId, setOpenModuleId] = useState<number | null>(null); 
  // For Python projects, we might not have a live embed like Scratch, 
  // so we'll simplify the modal or just show a message/video placeholder.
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
              <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-700 px-3 py-0.5 rounded-full text-xs font-bold border border-blue-200 mb-4">
                <Terminal className="w-3 h-3 fill-current" />
                <span>Most Popular for Teens</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                Master Builder: <br/> Python Programming <span className="text-blue-600">for Creators</span>
              </h1>
              <p className="text-base text-gray-700 max-w-lg mx-auto md:mx-0 font-medium leading-snug mt-4">
                Transition from block-based coding to real-world text programming. Build games, solve problems, and create art with Python!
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
                <span className="text-xs font-medium text-gray-600 pl-7">Grade 6-10</span>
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
                <span className="text-xs font-medium text-gray-600 pl-7">70+ activities and Projects</span>
              </div>

            </div>
          </div>
          
          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-blue-50 rounded-full filter blur-3xl opacity-50 z-0"></div>
            {/* Using a placeholder image for Python Hero, ideally you'd have a specific one */}
            <img src="/images/python.jpg" alt="Python Programming" className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white"/>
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
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">Why Learn Python?</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Python is one of the world's most popular programming languages. It's used by companies like Google, Netflix, and NASA! It's the perfect language to learn professional coding syntax while still being easy to read and fun to use.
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
                    <span className="flex items-center gap-1"><Gamepad2 className="w-4 h-4 text-[#F59E0B]"/> 50+ Activities</span>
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
                          {module.id === 1 ? <BookOpen size={28}/> : module.id === 2 ? <Code size={28}/> : module.id === 3 ? <Layout size={28}/> : <Gamepad2 size={28}/>}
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
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-blue-400 transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56"> 
                    <div className="relative overflow-hidden flex-1"> 
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                          <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-blue-500 rounded-full p-1.5 shadow-lg">
                            <Code className="text-white w-6 h-6" />
                          </motion.div>
                      </div>
                      <img src={proj.img} alt={proj.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                      <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                    </div>
                    <div className="p-2 flex flex-col justify-center bg-white h-auto">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="text-xs font-bold text-[#111827] leading-tight group-hover:text-blue-600 transition-colors line-clamp-1">{proj.title}</h4>
                        <span className="text-[8px] font-bold tracking-wider text-blue-600 uppercase bg-blue-50 px-1 py-0.5 rounded border border-blue-100 block w-fit whitespace-nowrap">{proj.grade}</span>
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
                Upon completion, your child receives a prestigious <strong>STEMbee Certified Python Developer</strong> certificate to showcase their new skills to schools and friends.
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
              className="bg-white p-6 rounded-2xl w-full max-w-md relative shadow-2xl border-4 border-blue-100 text-center"
              onClick={(e) => e.stopPropagation()}
            >
               <button onClick={closeProjectModal} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"><X size={24} /></button>
               <h3 className="text-2xl font-bold text-[#111827] mb-2">{activeProject.title}</h3>
               <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md uppercase tracking-wider">{activeProject.grade}</span>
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

export default MasterBuilder;
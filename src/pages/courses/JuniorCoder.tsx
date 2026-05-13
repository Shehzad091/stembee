import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Laptop, Award, Clock, Gamepad2, ChevronDown, 
  BookOpen, Code, Layers, Send, Download, 
  FileText, Infinity, UserCheck, HelpCircle, Puzzle, Star, CheckCircle, Zap, Layout, X, PlayCircle, BarChart, Monitor, Terminal, Brain, Lightbulb 
} from "lucide-react"; 
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// --- DATA: Curriculum (Machine Learning & AI) ---
const curriculumModules = [
  {
    id: 1,
    title: "Advanced Scratch Mechanics",
    subtitle: "Module 1",
    desc: "Master complex game logic, physics, and variables to build the 'brain' for future AI projects.",
    gradient: "bg-gradient-to-r from-red-50 to-orange-50 hover:to-orange-100", 
    iconColor: "text-red-600",
    lessons: [
      {
        title: "Lesson 1: The Art of Math",
        topics: "Geometry, Pen Extension, Nested Loops.",
        activity: "Rainbow Lines in Space: A geometric art generator."
      },
      {
        title: "Lesson 2: Advanced Movement",
        topics: "Collision detection, Conditional Logic.",
        activity: "Maze Runner: Multi-level maze with erratic enemies."
      },
      {
        title: "Lesson 3: Physics & Gravity",
        topics: "Simulating gravity, Velocity variables.",
        activity: "Shooting Hoops: Basketball simulation with physics."
      },
      {
        title: "Lesson 4: Game Polish & Mechanics",
        topics: "Screen shake, particle effects, lives management.",
        activity: "Polished Brick Breaker: Arcade-style game with effects."
      },
      {
        title: "Lesson 5: Data Structures",
        topics: "Lists (Arrays), Cloning logic.",
        activity: "Snaaaaake!: Classic game using arrays for body positions."
      },
      {
        title: "Lesson 6: Video Sensing",
        topics: "Webcam interaction, Cloning sprites.",
        activity: "Fruit Slicer: Slice flying fruits using hand motion."
      }
    ]
  },
  {
    id: 2,
    title: "AI Foundations & Text Models",
    subtitle: "Module 2",
    desc: "Understand how computers learn and train models to recognize text and numbers.",
    gradient: "bg-gradient-to-r from-blue-50 to-cyan-50 hover:to-cyan-100",
    iconColor: "text-blue-600", 
    lessons: [
      {
        title: "Lesson 1: How Machines 'Think'",
        topics: "Training Data, Bias, Neural Networks.",
        activity: "AI for Oceans & Quick Draw: Understanding AI bias."
      },
      {
        title: "Lesson 2: Intro to Supervised Learning",
        topics: "Text classification, Training buckets.",
        activity: "Smart Classroom: Controlling a virtual home with text."
      },
      {
        title: "Lesson 3: Sentiment Analysis",
        topics: "Emotional recognition, Confidence scores.",
        activity: "Alien Languages: A sprite reacting to 'friendly' vs 'mean' text."
      },
      {
        title: "Lesson 4: Learning from Numbers",
        topics: "Decision Trees, Numerical data sets.",
        activity: "Pacman Brain: Training a ghost to chase or run."
      },
      {
        title: "Lesson 5: Basics of Image Recognition",
        topics: "Computer Vision, Object sorting.",
        activity: "Car vs. Cup: A smart sorting machine."
      },
      {
        title: "Lesson 6: Complex Classification",
        topics: "Multi-class classification.",
        activity: "Pokemon Pokedex: Identifying characters from cards."
      }
    ]
  },
  {
    id: 3,
    title: "Vision, Sound & Interaction",
    subtitle: "Module 3",
    desc: "Train advanced models for image, sound, and pose detection to build smart apps.",
    gradient: "bg-gradient-to-r from-purple-50 to-fuchsia-50 hover:to-fuchsia-100",
    iconColor: "text-purple-600", 
    lessons: [
      {
        title: "Lesson 1: 'Smart' Vision Systems",
        topics: "Binary Classification, Trigger actions.",
        activity: "Laser Eyes: Trigger effects with a specific face."
      },
      {
        title: "Lesson 2: Sound Recognition",
        topics: "Audio Spectrograms, Background noise.",
        activity: "The Spy Lock: Safe opens with a secret whisper."
      },
      {
        title: "Lesson 3: Competitive AI Logic",
        topics: "Testing & Iteration.",
        activity: "Rock Paper Scissors: AI plays against you."
      },
      {
        title: "Lesson 4: Teachable Machine: Poses",
        topics: "Epochs, Batch Size, Pose detection.",
        activity: "Yoga Master: Game controlled by physical yoga poses."
      },
      {
        title: "Lesson 5: Teachable Machine: Audio",
        topics: "Audio Classes.",
        activity: "Digital Pet: Dog barks/sleeps based on claps."
      },
      {
        title: "Lesson 6: Ethical AI Design",
        topics: "Algorithmic Bias, Accessibility.",
        activity: "Accessibility Helper: Designing controls for everyone."
      }
    ]
  },
  {
    id: 4,
    title: "MIT Playground & Capstone",
    subtitle: "Module 4",
    desc: "Use pre-trained models for face/body tracking and build a final showcase project.",
    gradient: "bg-gradient-to-r from-emerald-50 to-teal-50 hover:to-teal-100",
    iconColor: "text-emerald-600", 
    lessons: [
      {
        title: "Lesson 1: Face Sensing (MIT RAISE)",
        topics: "Facial Landmarks, Pre-trained models.",
        activity: "The Emotion Mask: Digital costumes snapping to faces."
      },
      {
        title: "Lesson 2: Dancing with AI",
        topics: "Body Skeleton tracking, HCI.",
        activity: "Freeze Dance AI: Detect movement when music stops."
      },
      {
        title: "Lesson 3: Hand Sensing & Gestures",
        topics: "Hand landmarks (fingertips, palm).",
        activity: "Virtual Puppetry: Controlling characters with hands."
      },
      {
        title: "Lesson 4: Air Painting",
        topics: "Coordinate mapping, Gesture control.",
        activity: "Air Painting: Draw on screen with your finger."
      },
      {
        title: "Lesson 5: Capstone Project Build",
        topics: "Design, Prototyping, Implementation.",
        activity: "Students design and build their own AI game/tool."
      },
      {
        title: "Lesson 6: The Grand Showcase",
        topics: "Presentation, Deployment.",
        activity: "Final presentation and 'Turing Test' challenge."
      }
    ]
  }
];

// --- DATA: Sidebar Features ---
const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "24 live 1:1 sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "AI & ML Experts" },
  { icon: <BookOpen className="w-4 h-4" />, text: "4 detailed modules" },
  { icon: <Brain className="w-4 h-4" />, text: "50+ AI Projects" },
  { icon: <Award className="w-4 h-4" />, text: "AI Developer Certificate" },
  { icon: <Zap className="w-4 h-4" />, text: "Train Real Models" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "Live Coding Environment" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

// --- DATA: Student Projects (AI) ---
const studentProjects = [
  { 
    title: "Smart Home", 
    grade: "Grade 4", 
    img: "/images/ai1.png", // Placeholder
    desc: "A virtual home controlled by typing commands like 'Turn on lights' or 'It's cold'." 
  },
  { 
    title: "Yoga Master", 
    grade: "Grade 6", 
    img: "/images/ai2.png", // Placeholder
    desc: "A fitness game that uses the webcam to check if you are holding the correct yoga pose." 
  },
  { 
    title: "Face Filters", 
    grade: "Grade 5", 
    img: "/images/ai3.png", // Placeholder
    desc: "Create Snapchat-style filters that track your eyes and nose to place funny masks." 
  },
  { 
    title: "Air Canvas", 
    grade: "Grade 7", 
    img: "/images/ai4.png", // Placeholder
    desc: "Use your finger as a magic wand to paint colorful drawings in the air." 
  },
];

// --- DATA: Testimonials ---
const testimonials = [
  { 
    name: "Omar Farooq", 
    grade: "Grade 5", 
    role: "Junior Coder Student",
    text: "I taught my computer to recognize my dog! It barks when he walks by. This is magic!",
    avatar: "https://images.unsplash.com/photo-1480429370139-e0132c086e2a?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mrs. Layla Ahmed", 
    grade: "Parent", 
    role: "Mother of Zaid (Grade 6)",
    text: "STEMbee's AI course is ahead of its time. My son understands concepts like 'bias' and 'training data' better than most adults.",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Daniel Kim", 
    grade: "Grade 7", 
    role: "Junior Coder Student",
    text: "The Face Sensing projects were my favorite. I made a game that you control just by smiling!",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Dr. S. Al-Jaber", 
    grade: "Parent", 
    role: "Father of Sara (Grade 4)",
    text: "Finally, a course that teaches AI in a way kids can actually do. Sara is so proud of her 'Smart Classroom' project.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  }
];

const JuniorCoder = () => {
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
              <div className="inline-flex items-center gap-2 bg-rose-100 text-rose-700 px-3 py-0.5 rounded-full text-xs font-bold border border-rose-200 mb-4">
                <Brain className="w-3 h-3 fill-current" />
                <span>Future Ready Skills</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                Junior Coder: <br/> Machine Learning <span className="text-rose-600">& AI</span>
              </h1>
              <p className="text-base text-gray-700 max-w-lg mx-auto md:mx-0 font-medium leading-snug mt-4">
                Teach computers to see, hear, and think! Build smart games and apps using Scratch and real AI tools.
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
                <span className="text-xs font-medium text-gray-600 pl-7">Grade 3-8</span>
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
                <span className="text-xs font-medium text-gray-600 pl-7">3 months</span>
              </div>

              {/* 4. Program */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#ef4444]">
                   <FileText className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Program</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">50+ AI Projects</span>
              </div>

            </div>
          </div>
          
          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-rose-50 rounded-full filter blur-3xl opacity-50 z-0"></div>
            {/* Placeholder for AI Hero Image */}
            <img src="/images/ai.jpg" alt="AI Programming" className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white"/>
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
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">Why Learn AI?</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Artificial Intelligence is changing the world. In this course, students don't just use AI—they build it! By training their own models, kids learn how technology works, fostering critical thinking and ethical understanding.
            </p>
          </section>

          {/* CURRICULUM WITH GRADIENTS */}
          <section>
            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">Course Curriculum</h2>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-sm md:text-base font-semibold text-gray-600">
                    <span className="flex items-center gap-1"><Layout className="w-4 h-4 text-[#F59E0B]"/> 4 Modules</span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1"><FileText className="w-4 h-4 text-[#F59E0B]"/> 24 Lessons</span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1"><Gamepad2 className="w-4 h-4 text-[#F59E0B]"/> 50+ Projects</span>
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
                          {module.id === 1 ? <BookOpen size={28}/> : module.id === 2 ? <Brain size={28}/> : module.id === 3 ? <Layout size={28}/> : <Gamepad2 size={28}/>}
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
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-rose-400 transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56"> 
                    <div className="relative overflow-hidden flex-1"> 
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                          <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-rose-500 rounded-full p-1.5 shadow-lg">
                            <Brain className="text-white w-6 h-6" />
                          </motion.div>
                      </div>
                      <img src={proj.img} alt={proj.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                      <div className="absolute bottom-0 left-0 w-full h-12 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                    </div>
                    <div className="p-2 flex flex-col justify-center bg-white h-auto">
                      <div className="flex justify-between items-center mb-1">
                        <h4 className="text-xs font-bold text-[#111827] leading-tight group-hover:text-rose-600 transition-colors line-clamp-1">{proj.title}</h4>
                        <span className="text-[8px] font-bold tracking-wider text-rose-600 uppercase bg-rose-50 px-1 py-0.5 rounded border border-rose-100 block w-fit whitespace-nowrap">{proj.grade}</span>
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
                Upon completion, your child receives a prestigious <strong>STEMbee Certified AI Developer</strong> certificate to showcase their new skills to schools and friends.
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
              className="bg-white p-6 rounded-2xl w-full max-w-md relative shadow-2xl border-4 border-rose-100 text-center"
              onClick={(e) => e.stopPropagation()}
            >
               <button onClick={closeProjectModal} className="absolute top-3 right-3 text-gray-400 hover:text-gray-600 transition-colors"><X size={24} /></button>
               <h3 className="text-2xl font-bold text-[#111827] mb-2">{activeProject.title}</h3>
               <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md uppercase tracking-wider">{activeProject.grade}</span>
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

export default JuniorCoder;
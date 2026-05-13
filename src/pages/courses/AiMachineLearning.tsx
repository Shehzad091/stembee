import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Laptop, Award, Clock, Gamepad2, ChevronDown, 
  BookOpen, Code, Layers, Send, Download, 
  FileText, Infinity, UserCheck, HelpCircle, Puzzle, Star, CheckCircle, Zap, Layout, X, PlayCircle, BarChart, Monitor, Terminal, Menu 
} from "lucide-react"; 

// --- INTERNAL COMPONENTS (Replaced external imports) ---

const Button = ({ className, children, onClick = () => {} }) => (
  <button 
    onClick={onClick}
    className={`inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${className}`}
  >
    {children}
  </button>
);

const Navigation = () => (
  <nav className="border-b border-gray-100 bg-white sticky top-0 z-40">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex justify-between h-16 items-center">
        <div className="flex items-center gap-2">
           {/* Logo Placeholder */}
           <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-lg flex items-center justify-center text-white font-bold">SB</div>
           <span className="font-bold text-xl tracking-tight text-gray-900">STEMbee</span>
        </div>
        <div className="hidden md:flex space-x-8">
          <a href="#" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">Courses</a>
          <a href="#" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">About</a>
          <a href="#" className="text-gray-500 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">Contact</a>
        </div>
        <div className="hidden md:flex">
          <Button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg">
            Book Trial
          </Button>
        </div>
        <div className="md:hidden">
          <Menu className="h-6 w-6 text-gray-500" />
        </div>
      </div>
    </div>
  </nav>
);

const Footer = () => (
  <footer className="bg-gray-50 border-t border-gray-200 mt-12">
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-1">
          <span className="font-bold text-xl text-gray-900">STEMbee</span>
          <p className="mt-2 text-sm text-gray-500">Empowering the next generation of innovators through coding and AI.</p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Courses</h3>
          <ul className="mt-4 space-y-2">
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Python</a></li>
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Machine Learning</a></li>
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Web Dev</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Company</h3>
          <ul className="mt-4 space-y-2">
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">About</a></li>
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Blog</a></li>
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Careers</a></li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">Legal</h3>
          <ul className="mt-4 space-y-2">
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Privacy</a></li>
            <li><a href="#" className="text-base text-gray-500 hover:text-gray-900">Terms</a></li>
          </ul>
        </div>
      </div>
      <div className="mt-8 border-t border-gray-200 pt-8 text-center">
        <p className="text-base text-gray-400">&copy; 2024 STEMbee. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

// --- DATA: Curriculum (Machine Learning) ---
// Based on STEMbee_ML_Curriculum.md
const curriculumModules = [
  {
    id: 1,
    title: "Advanced Scratch Logic & Game Physics",
    subtitle: "Month 1",
    desc: "Master complex logic, gravity, variables, and video sensing to build the 'Brain' of an AI.",
    gradient: "bg-gradient-to-r from-blue-50 to-indigo-50 hover:to-indigo-100", 
    iconColor: "text-blue-600",
    lessons: [
      {
        title: "Lesson 1: The Art of Math",
        topics: "Pen extension, Geometry, Nested Loops.",
        activity: "Creating a 'Rainbow Lines in Space' art generator."
      },
      {
        title: "Lesson 2: Advanced Movement & Collision",
        topics: "Conditional Logic, Color Sensing, Coordinates.",
        activity: "Building a 'Maze Runner' game with moving obstacles."
      },
      {
        title: "Lesson 3: Physics & Gravity",
        topics: "Velocity variables, Gravity simulation, Trajectory.",
        activity: "Shooting Hoops with Gravity: Programming a basketball arc."
      },
      {
        title: "Lesson 4 & 5: Game Polish & Juice",
        topics: "Particle effects, Cloning, Sound design, UI.",
        activity: "Creating a 'Polished Brick Breaker' with screen shake and effects."
      },
      {
        title: "Lesson 6: Data Structures (Lists)",
        topics: "Arrays/Lists, Tracking positions.",
        activity: "Snaaaaake! Recreating the classic Snake game logic."
      },
      {
        title: "Lesson 7: Video Sensing & Cloning",
        topics: "Webcam interaction, Deletion logic.",
        activity: "Fruit Slicer (Ninja Style): Slicing fruit with hand movements."
      }
    ]
  },
  {
    id: 2,
    title: "The AI Awakening & Training Models",
    subtitle: "Month 2",
    desc: "Train your own Machine Learning models to recognize text, numbers, images, and sounds.",
    gradient: "bg-gradient-to-r from-purple-50 to-violet-50 hover:to-violet-100",
    iconColor: "text-purple-600", 
    lessons: [
      {
        title: "Lesson 1: How Machines 'Think'",
        topics: "Training Data, Bias, Neural Networks.",
        activity: "AI for Oceans (Code.org) & Google Quick Draw."
      },
      {
        title: "Lesson 2: Supervised Learning (Text)",
        topics: "Text Classification, Labels/Buckets.",
        activity: "Smart Classroom: A virtual home controlled by natural language."
      },
      {
        title: "Lesson 3: Learning from Numbers",
        topics: "Decision Trees, Numerical datasets.",
        activity: "Pacman Brain: Training the ghost to chase or run away."
      },
      {
        title: "Lesson 4: Image Recognition",
        topics: "Computer Vision, Multi-class classification.",
        activity: "Pokemon Pokedex: Identifying cards via webcam."
      },
      {
        title: "Lesson 5: Sound Recognition",
        topics: "Audio Spectrograms, Background Noise.",
        activity: "The Spy Lock: A safe that opens only for a secret whisper."
      },
      {
        title: "Lesson 6: Competitive AI",
        topics: "Testing, Iteration, Game Logic.",
        activity: "Rock Paper Scissors: Playing against a hand-reading AI."
      }
    ]
  },
  {
    id: 3,
    title: "Rapid Prototyping & Advanced Interaction",
    subtitle: "Month 3",
    desc: "Use Google's Teachable Machine and MIT's pre-trained models for body tracking and ethics.",
    gradient: "bg-gradient-to-r from-amber-50 to-orange-50 hover:to-orange-100",
    iconColor: "text-amber-600", 
    lessons: [
      {
        title: "Lesson 1: Teachable Machine Poses",
        topics: "Epochs, Batch Size, Fast Prototyping.",
        activity: "The Yoga Master: A game controlled by holding yoga poses."
      },
      {
        title: "Lesson 2: Audio Classes",
        topics: "Sound classification logic.",
        activity: "The Digital Pet: Clap to jump, Shush to sleep."
      },
      {
        title: "Lesson 3: Face Sensing (MIT RAISE)",
        topics: "Facial Landmarks (Eyes, Nose, Mouth).",
        activity: "The Emotion Mask: Digital costumes that follow your face."
      },
      {
        title: "Lesson 4: Dancing with AI",
        topics: "Body Skeleton tracking, HCI.",
        activity: "The Mirror Robot & Freeze Dance AI."
      },
      {
        title: "Lesson 5: Hand Sensing & Gestures",
        topics: "Hand landmarks, Virtual interaction.",
        activity: "Virtual Puppetry & Air Painting."
      },
      {
        title: "Lesson 6: Ethics & The Grand Showcase",
        topics: "Algorithmic Bias, Designing for people.",
        activity: "The Accessibility Helper & Final Project Presentation."
      }
    ]
  }
];

// --- DATA: Sidebar Features ---
const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "24 live 1:1 sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "Expert AI Instructors" },
  { icon: <BookOpen className="w-4 h-4" />, text: "3 Comprehensive Months" },
  { icon: <Terminal className="w-4 h-4" />, text: "50+ AI Projects" },
  { icon: <Award className="w-4 h-4" />, text: "STEMbee AI Certificate" },
  { icon: <Zap className="w-4 h-4" />, text: "Train Real Models" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "Uses ML4Kids & MIT RAISE" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

// --- DATA: Student Projects (AI/ML) ---
const studentProjects = [
  { 
    title: "Pokemon Pokedex", 
    grade: "Grade 6", 
    img: "https://images.unsplash.com/photo-1613771404784-3a5686aa2be3?auto=format&fit=crop&q=80&w=400", // Placeholder
    desc: "An intelligent app that uses the webcam to recognize Pokemon cards and speaks their stats out loud." 
  },
  { 
    title: "Yoga Master Game", 
    grade: "Grade 8", 
    img: "https://images.unsplash.com/photo-1544367563-12123d8965cd?auto=format&fit=crop&q=80&w=400", // Placeholder
    desc: "A fitness game where the character only moves if the player holds the correct yoga pose in real life." 
  },
  { 
    title: "Smart Home Assistant", 
    grade: "Grade 5", 
    img: "https://images.unsplash.com/photo-1558002038-10917738179d?auto=format&fit=crop&q=80&w=400", // Placeholder
    desc: "A virtual house that turns lights on or off based on typed natural language commands like 'It's too dark'." 
  },
  { 
    title: "Fruit Slicer Ninja", 
    grade: "Grade 7", 
    img: "https://images.unsplash.com/photo-1615486511484-92e590d9d704?auto=format&fit=crop&q=80&w=400", // Placeholder
    desc: "A motion-controlled game where players wave their actual hands to slice digital fruit on the screen." 
  },
];

// --- DATA: Testimonials (AI/ML Focus) ---
const testimonials = [
  { 
    name: "Zainab Malik", 
    grade: "Grade 7", 
    role: "STEMbee Student",
    text: "I didn't know I could teach a computer! Making the 'Rock Paper Scissors' AI that learns my moves was like magic.",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Omar Farooq", 
    grade: "Parent", 
    role: "Father of Bilal (Grade 5)",
    text: "This isn't just coding; it's future-proofing. My son now understands how facial recognition works on my phone. Incredible course.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Sarah Lee", 
    grade: "Grade 9", 
    role: "STEMbee Student",
    text: "The MIT face sensing projects were my favorite. I made a mask filter just like on Instagram!",
    avatar: "https://images.unsplash.com/photo-1480429370139-e0132c086e2a?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mrs. K. Anderson", 
    grade: "Parent", 
    role: "Mother of Ryan (Grade 6)",
    text: "He started with Scratch games, but now he's talking about neural networks and bias. STEMbee really leveled up his skills.",
    avatar: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  }
];

const MLCoursePage = () => {
  const [openModuleId, setOpenModuleId] = useState(null); 
  const [activeProject, setActiveProject] = useState(null);

  const toggleModule = (id) => {
    setOpenModuleId(openModuleId === id ? null : id);
  };

  const openProjectModal = (project) => {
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
                <Layout className="w-3 h-3 fill-current" />
                <span>Next-Gen Skills for Kids</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                Machine Learning & AI: <br/> Powered by <span className="text-purple-600">Scratch</span>
              </h1>
              <p className="text-base text-gray-700 max-w-lg mx-auto md:mx-0 font-medium leading-snug mt-4">
                Transition from standard games to creating intelligent systems. Build over 50 projects that can see, hear, and understand human movement!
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
                <span className="text-xs font-medium text-gray-600 pl-7">Ages 9-12</span>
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
                <span className="text-xs font-medium text-gray-600 pl-7">3 Months</span>
              </div>

              {/* 4. Program */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#ef4444]">
                   <FileText className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Program</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">50+ Activities</span>
              </div>

            </div>
          </div>
          
          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-purple-50 rounded-full filter blur-3xl opacity-50 z-0"></div>
            {/* AI Hero Image with better placeholder */}
            <img src="https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=800" alt="AI for Kids" className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white object-cover"/>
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
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">Why Learn AI & ML?</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Artificial Intelligence is changing the world. In this course, we don't just use AI; we build it! By combining Advanced Scratch with tools from Google and MIT, students learn how to train models, understand bias, and create games that interact with the real world using video and audio sensing.
            </p>
          </section>

          {/* CURRICULUM WITH GRADIENTS */}
          <section>
            <div className="mb-6">
                <h2 className="text-2xl md:text-3xl font-bold text-[#111827]">Course Curriculum</h2>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-sm md:text-base font-semibold text-gray-600">
                    <span className="flex items-center gap-1"><Layout className="w-4 h-4 text-[#F59E0B]"/> 3 Months</span>
                    <span className="text-gray-300">•</span>
                    <span className="flex items-center gap-1"><FileText className="w-4 h-4 text-[#F59E0B]"/> 24 Classes</span>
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
                          {module.id === 1 ? <Gamepad2 size={28}/> : module.id === 2 ? <Layers size={28}/> : <Users size={28}/>}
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
              Student AI Projects
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> 
              {studentProjects.map((proj, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => openProjectModal(proj)}>
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-purple-400 transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56"> 
                    <div className="relative overflow-hidden flex-1"> 
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                          <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-purple-600 rounded-full p-1.5 shadow-lg">
                            <Layers className="text-white w-6 h-6" />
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
                  src="https://images.unsplash.com/photo-1570616969692-54d6f58814aa?auto=format&fit=crop&q=80&w=800" 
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
                Upon completion, your child receives a prestigious <strong>STEMbee Certified AI Innovator</strong> certificate to showcase their new skills to schools and friends.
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
                    Try a FREE Class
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

export default MLCoursePage;
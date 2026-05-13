import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Laptop, Award, Clock, Gamepad2, ChevronDown, 
  BookOpen, Code, Layers, Send, Download, 
  FileText, Infinity, UserCheck, HelpCircle, Puzzle, Star, CheckCircle, Zap, Layout, X, PlayCircle, BarChart, Monitor 
} from "lucide-react"; 
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// --- DATA: Curriculum (Detailed Breakdown) ---
const curriculumModules = [
  {
    id: 1,
    title: "Scratch Basics & Motion",
    subtitle: "Module 1",
    desc: "Learn the interface, understand basic coding concepts, and master sprite movement using coordinates.",
    gradient: "bg-gradient-to-r from-orange-50 to-amber-50 hover:to-amber-100", 
    iconColor: "text-orange-500",
    lessons: [
      {
        title: "Lesson 1: Welcome to Programming & The Interface",
        topics: "What is code? Input vs. Output. Installing/Setting up Scratch. The Stage, Sprites, and Script Editor.",
        activity: "Exploring the Scratch Interface."
      },
      {
        title: "Lesson 2: Sprites & Coordinates",
        topics: "Introducing the X and Y axis (The Coordinate Plane). Adding and deleting sprites.",
        activity: "Moving a sprite to specific coordinates (0,0)."
      },
      {
        title: "Lesson 3: Motion Blocks",
        topics: "Move, Go to, and Glide blocks. Understanding direction (90, -90).",
        activity: "Making a sprite walk around the edges of the screen."
      },
      {
        title: "Lesson 4: Activity: Your First Script",
        topics: "Connecting blocks to an Event (When Green Flag Clicked).",
        activity: "Program a Llama to move and flip directions."
      },
      {
        title: "Lesson 5: Activity: Go, Llama, Go!",
        topics: "Using Change X by and Change Y by. Adding Wait blocks to see movement.",
        activity: "Creating a smooth movement script for the Llama."
      },
      {
        title: "Lesson 6: Debugging & Saving",
        topics: "What is a 'Bug'? Troubleshooting logic errors. Saving work to the computer vs. cloud.",
        activity: "Fix a broken script where the sprite moves too fast or upside down."
      }
    ]
  },
  {
    id: 2,
    title: "Looks, Sounds & Loops",
    subtitle: "Module 2",
    desc: "Make your projects interactive and fun using costumes, sounds, and repetition.",
    gradient: "bg-gradient-to-r from-orange-50 to-amber-50 hover:to-amber-100",
    iconColor: "text-orange-500", 
    lessons: [
      {
        title: "Lesson 1: Making it Fun: Looks & Costumes",
        topics: "Switching Costumes to animate sprites. Using Say and Think blocks.",
        activity: "Animate a bear waving."
      },
      {
        title: "Lesson 2: Backdrops & Sound Effects",
        topics: "Changing the Stage Backdrop. Using the Sound Library and Play Sound blocks.",
        activity: "Create a scene with a background change and sound effects."
      },
      {
        title: "Lesson 3: Activity: Home Run Hitter",
        topics: "Combining Motion, Looks, and Sound.",
        activity: "Build a baseball game where the batter hits the ball with a 'Crack!' sound."
      },
      {
        title: "Lesson 4: Introduction to Loops",
        topics: "Repeat vs. Forever loops. Why we use loops to save time.",
        activity: "Make a sprite spin 360 degrees using a loop."
      },
      {
        title: "Lesson 5: Activity: Taco Time & Dance Party",
        topics: "Looping animations.",
        activity: "Program a dog to walk to a taco. Create a dance party with music loops."
      },
      {
        title: "Lesson 6: Activity: Dodge the Stars",
        topics: "Continuous movement with Forever loops.",
        activity: "Help Ripley the astronaut dodge falling stars in space."
      }
    ]
  },
  {
    id: 3,
    title: "Variables & Logic",
    subtitle: "Module 3",
    desc: "Learn to store data (score, timers) and use conditional logic to make smart programs.",
    gradient: "bg-gradient-to-r from-orange-50 to-amber-50 hover:to-amber-100",
    iconColor: "text-orange-500", 
    lessons: [
      {
        title: "Lesson 1: Introduction to Variables",
        topics: "What is a Variable? Creating a 'Score' or 'Timer'.",
        activity: "Create a variable that changes when a sprite is clicked."
      },
      {
        title: "Lesson 2: Activity: Talk to a Sprite & Riddle Me This!",
        topics: "Input variables (Answer block).",
        activity: "Program Abby to ask your name and repeat it back. Create a Riddle game with a timer."
      },
      {
        title: "Lesson 3: Activity: Sneak Past the Shark",
        topics: "Using variables to control Speed.",
        activity: "Help Pufferfish sneak past a shark by controlling speed with variables."
      },
      {
        title: "Lesson 4: Introduction to Conditions",
        topics: "If... Then and If... Then... Else blocks. Sensing blocks (Touching color/mouse).",
        activity: "Make a sprite say 'Ouch!' only if it touches a specific color."
      },
      {
        title: "Lesson 5: Activity: What’s the Password? & Space Ride",
        topics: "Checking answers against a condition. Key press events.",
        activity: "A Castle Guard who only opens the door for the correct password. Flying a rocket with arrow keys."
      },
      {
        title: "Lesson 6: Activity: Mission Donuts!",
        topics: "Collision detection (Touching Sprite).",
        activity: "Collect donuts in space and increase the score variable."
      }
    ]
  },
  {
    id: 4,
    title: "Advanced Concepts & Game Design",
    subtitle: "Module 4",
    desc: "Master lists, event broadcasting, and build a complex final game.",
    gradient: "bg-gradient-to-r from-orange-50 to-amber-50 hover:to-amber-100",
    iconColor: "text-orange-500", 
    lessons: [
      {
        title: "Lesson 1: Data Structures (Lists)",
        topics: "Difference between Variables and Lists. Creating a List.",
        activity: "Create a 'Grocery List' in Scratch."
      },
      {
        title: "Lesson 2: Activity: Food Truck Fun & Ask Wizard Toad",
        topics: "Adding user input to lists. Randomly picking items from a list.",
        activity: "A Food Truck taking orders and a Magic Toad giving random advice."
      },
      {
        title: "Lesson 3: Event Handling (Broadcasting)",
        topics: "Broadcast and When I Receive. Communicating between sprites.",
        activity: "One sprite tells another to dance using a broadcast message."
      },
      {
        title: "Lesson 4: Activity: The Flying Ball Thief",
        topics: "Sequencing complex events using Broadcast and Wait.",
        activity: "An animation where a bird swoops down and steals a ball from two kids."
      },
      {
        title: "Lesson 5: Game Design Fundamentals",
        topics: "The 4 Game Ingredients: Objective, Operation, Obstacles, Outcome.",
        activity: "Planning the final project on paper."
      },
      {
        title: "Lesson 6: Final Project: Fire-Breathing Wand Quest!",
        topics: "Combining Movement, Variables (Health/Score), Broadcasting, and Conditions.",
        activity: "Build the full 'Wand Quest' game where a Wizard fights a Dragon to get their wand back."
      }
    ]
  }
];

// --- DATA: Sidebar Features ---
const courseFeatures = [
  { icon: <Laptop className="w-4 h-4" />, text: "24 live sessions" },
  { icon: <UserCheck className="w-4 h-4" />, text: "Expert Vetted Mentors" },
  { icon: <BookOpen className="w-4 h-4" />, text: "4 detailed modules" },
  { icon: <Puzzle className="w-4 h-4" />, text: "50+ activities & projects" },
  { icon: <Award className="w-4 h-4" />, text: "Real-world Certificates" },
  { icon: <Zap className="w-4 h-4" />, text: "Gamified learning badges" },
  { icon: <Infinity className="w-4 h-4" />, text: "Lifetime access" },
  { icon: <HelpCircle className="w-4 h-4" />, text: "Unlimited doubt sessions" },
  { icon: <Code className="w-4 h-4" />, text: "Live Coding with Instructor" },
  { icon: <FileText className="w-4 h-4" />, text: "Monthly progress reports" },
];

// --- DATA: Student Projects ---
const studentProjects = [
  { 
    title: "Dance party", 
    grade: "Grade 2", 
    img: "/images/scratch-1.png", 
    scratchId: "416617717" 
  },
  { 
    title: "Bounce the Ball", 
    grade: "Grade 5", 
    img: "/images/Scratch-2.jpg", 
    scratchId: "397445677" 
  },
  { 
    title: "Students are inventors", 
    grade: "Grade 3", 
    img: "/images/scratch-3.png", 
    scratchId: "1180298899" 
  },
  { 
    title: "Birthday card", 
    grade: "Grade 6", 
    img: "/images/scratch-4.png", 
    scratchId: "11806234" 
  },
];

// --- DATA: Testimonials ---
const testimonials = [
  { 
    name: "James", 
    grade: "Grade 1", 
    role: "STEMbee Student",
    text: "I really enjoy my Scratch classes, my teacher is very kind. I like STEMbee classes very much.",
    avatar: "https://images.unsplash.com/photo-1566004100631-35d015d6a491?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mrs. Sarah Khan", 
    grade: "Parent", 
    role: "Mother of Ali (Grade 4)",
    text: "The personalized attention my son gets at STEMbee is unmatched. He went from playing games to building them in just a few weeks!",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Amelia", 
    grade: "Grade 4", 
    role: "STEMbee Student",
    text: "I am learning to create games using the blocks. My teacher makes the class more fun for me, thank you STEMbee.",
    avatar: "https://images.unsplash.com/photo-1595152452543-e5cca283f547?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. David Chen", 
    grade: "Parent", 
    role: "Father of Lucas (Grade 6)",
    text: "STEMbee's curriculum is fantastic. It's not just about coding; it's about logic and problem-solving. Highly recommended!",
    avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Ahmed Bilal", 
    grade: "Parent", 
    role: "Father of Zainab (Grade 3)",
    text: "STEMbee has been a game-changer for Zainab. She's developing critical thinking skills that schools often miss. The instructors from Pakistan are top-notch.",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Omar Al-Fayed", 
    grade: "Parent", 
    role: "Father of Youssef (Grade 4)",
    text: "I was looking for a coding course that respects our values while teaching modern skills. STEMbee delivers perfectly. Youssef loves his projects!",
    avatar: "https://images.unsplash.com/photo-1566492031773-4f4e44671857?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Usman Tariq", 
    grade: "Parent", 
    role: "Father of Omar (Grade 5)",
    text: "As an engineer myself, I'm impressed by the curriculum. It's structured yet fun. Omar waits for his class every week.",
    avatar: "https://images.unsplash.com/photo-1556157382-97eda2d62296?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  },
  { 
    name: "Mr. Hassan Khalil", 
    grade: "Parent", 
    role: "Father of Layla (Grade 2)",
    text: "The 1:1 attention is amazing. The teacher understands how to motivate Layla perfectly. She made her own birthday card app!",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80" 
  }
];

const BeginnerBee = () => {
  const [openModuleId, setOpenModuleId] = useState<number | null>(null); 
  const [activeProject, setActiveProject] = useState<string | null>(null);

  const toggleModule = (id: number) => {
    setOpenModuleId(openModuleId === id ? null : id);
  };

  const openProjectModal = (scratchId: string) => {
    setActiveProject(scratchId);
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
              <div className="inline-flex items-center gap-2 bg-[#FFC107] bg-opacity-20 text-[#B45309] px-3 py-0.5 rounded-full text-xs font-bold border border-[#FFC107] mb-4">
                <Star className="w-3 h-3 fill-current" />
                <span>4.8/5 Rated by Parents</span>
              </div>
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-[#111827] leading-tight">
                Beginner Bee: <br/> Scratch Coding <span className="text-[#F59E0B]">Adventures</span>
              </h1>
              <p className="text-base text-gray-700 max-w-lg mx-auto md:mx-0 font-medium leading-snug mt-4">
                Join our buzzing hive! Perfect for coding newcomers using Scratch. Kids will learn logic building and creativity.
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
                <span className="text-xs font-medium text-gray-600 pl-7">Grade 1-8</span>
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
                <span className="text-xs font-medium text-gray-600 pl-7">2 - 4 months</span>
              </div>

              {/* 4. Program */}
              <div className="flex flex-col items-center md:items-start gap-1">
                <div className="flex items-center gap-2 text-[#ef4444]">
                   <FileText className="w-5 h-5" />
                   <span className="text-sm font-bold text-gray-900">Program</span>
                </div>
                <span className="text-xs font-medium text-gray-600 pl-7">50+ activities & projects</span>
              </div>

            </div>
            {/* REMOVED BUTTON FROM HERE */}
          </div>
          
          <div className="md:w-2/5 flex justify-center relative">
            <div className="absolute inset-0 bg-[#FEF3C7] rounded-full filter blur-3xl opacity-50 z-0"></div>
            <img src="/images/Scratch.jpg" alt="Scratch Programming" className="relative z-10 w-64 md:w-80 lg:w-96 drop-shadow-2xl rounded-2xl border-4 border-white"/>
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
            <h2 className="text-xl md:text-2xl font-bold text-[#111827] mb-3">What is Scratch Coding?</h2>
            <p className="text-sm md:text-base text-gray-600 leading-relaxed">
              Scratch is a free block-based programming language developed by MIT. It allows kids to drag and drop blocks to create stories, games, and animations, making coding easy and fun.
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
                          {module.id === 1 ? <BookOpen size={28}/> : module.id === 2 ? <Gamepad2 size={28}/> : module.id === 3 ? <Code size={28}/> : <Layers size={28}/>}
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
            {/* Updated Grid: 1 col mobile, 2 cols on md+ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4"> 
              {studentProjects.map((proj, i) => (
                <div key={i} className="group cursor-pointer" onClick={() => openProjectModal(proj.scratchId)}>
                  <div className="overflow-hidden rounded-lg border border-gray-100 bg-white shadow-sm hover:shadow-md hover:border-[#FFC107] transition-all duration-300 relative flex flex-col aspect-square md:aspect-auto md:h-56"> 
                    <div className="relative overflow-hidden flex-1"> {/* Image fills available space */}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 flex items-center justify-center backdrop-blur-[1px]">
                          <motion.div initial={{ scale: 0.5 }} whileHover={{ scale: 1.1 }} className="bg-[#FFC107] rounded-full p-1.5 shadow-lg">
                            <PlayCircle className="text-[#111827] w-6 h-6 fill-current" />
                          </motion.div>
                      </div>
                      <img src={proj.img} alt={proj.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                      <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-black/40 to-transparent z-10"></div>
                    </div>
                    <div className="p-3 flex flex-col justify-center bg-white h-auto">
                      <h4 className="text-sm font-bold text-[#111827] leading-tight group-hover:text-[#D97706] transition-colors line-clamp-1 text-center">{proj.title}</h4>
                      {/* Removed Grade and Button */}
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
                Upon completion, your child receives a prestigious <strong>STEMbee Certified Developer</strong> certificate to showcase their new skills to schools and friends.
              </p>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Lifetime validity
                </li>
                <li className="flex items-center gap-2 justify-center md:justify-start">
                  <CheckCircle className="w-4 h-4 text-green-600" /> Shareable on social media
                </li>
              </ul>
              {/* Button after certificate text block (inside section to keep context) */}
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

      {/* PROJECT POP-UP MODAL */}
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
              className="bg-[#111827] p-2 md:p-3 rounded-2xl w-full max-w-3xl relative shadow-2xl border border-gray-800"
              onClick={(e) => e.stopPropagation()}
            >
               <button onClick={closeProjectModal} className="absolute -top-10 right-0 md:-right-10 text-white hover:text-[#FFC107] transition-colors bg-black/50 md:bg-transparent p-1 rounded-full"><X size={32} /></button>
               <div className="relative w-full pb-[75%] rounded-xl overflow-hidden bg-black border-2 border-[#F59E0B]">
                  <iframe src={`https://scratch.mit.edu/projects/${activeProject}/embed`} allowFullScreen scrolling="no" className="absolute top-0 left-0 w-full h-full" title="Scratch Project Player"/>
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
};

export default BeginnerBee;
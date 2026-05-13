import { useState, useEffect } from 'react';
import { Lightbulb, Users, Award, Zap, Code, Puzzle, ShieldCheck, ChevronRight, GraduationCap, Cpu, Clock, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const RoboticsForSchools = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true); // Trigger animations on mount
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Background hexagons (subtle)
  const renderBackgroundHexagons = () => (
    <div className="fixed inset-0 pointer-events-none opacity-5">
      {[...Array(30)].map((_, i) => (
        <div
          key={i}
          className="absolute w-4 h-4 hexagon-tiny bg-orange-400 animate-float"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            animationDelay: `${Math.random() * 5}s`,
            transform: `translate(${mousePosition.x * 0.01}px, ${mousePosition.y * 0.01}px)`,
          }}
        />
      ))}
    </div>
  );

  const keyFeatures = [
    { icon: <Zap className="w-8 h-8 text-orange-600" />, title: "Hands-on Learning", description: "Students apply concepts immediately by building and programming real robots." },
    { icon: <Code className="w-8 h-8 text-orange-600" />, title: "Integrated Curriculum", description: "Seamlessly align with STEM, Maths, and Physics educational standards." },
    { icon: <Users className="w-8 h-8 text-orange-600" />, title: "Teacher Training", description: "Comprehensive PD workshops to empower your current teaching staff." },
    { icon: <Puzzle className="w-8 h-8 text-orange-600" />, title: "Project-Based", description: "Focus on challenging projects that foster teamwork and critical thinking." },
    { icon: <GraduationCap className="w-8 h-8 text-orange-600" />, title: "Future-Ready Skills", description: "Prepare students for careers in engineering, AI, and computer science." },
    { icon: <ShieldCheck className="w-8 h-8 text-orange-600" />, title: "Complete Support", description: "Hardware, software, and technical assistance included in every package." },
  ];

  const packages = [
    { title: "Starter Kit", target: "Elementary (Ages 6-9)", modules: ["Visual Block Coding", "Simple Machine Build", "Sensor Introduction"] },
    { title: "Advanced Builder", target: "Middle School (Ages 10-13)", modules: ["Python Programming", "Autonomous Navigation", "AI/ML Concepts"] },
    { title: "Engineering Pro", target: "High School (Ages 14+)", modules: ["Arduino Programming (C++)", "Advanced Kinematics", "Competitive Robotics Prep"] },
  ];

  const techIcons = [
     { icon: <Puzzle className="w-10 h-10 text-orange-500" />, name: "Block Coding (Scratch)" },
     { icon: <Code className="w-10 h-10 text-orange-500" />, name: "Python Programming" },
     { icon: <Cpu className="w-10 h-10 text-orange-500" />, name: "Arduino & C++" },
     { icon: <Lightbulb className="w-10 h-10 text-orange-500" />, name: "AI & Machine Learning" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 relative overflow-hidden">
      <style>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        
        @keyframes pulse-subtle {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
        .animate-pulse-subtle {
          animation: pulse-subtle 3s ease-in-out infinite;
        }
      `}</style>
      
      {renderBackgroundHexagons()}
      <Navigation />

      {/* Hero Section */}
      <section className="relative container mx-auto px-4 sm:px-6 lg:px-8 pt-16 md:pt-20 pb-12 md:pb-16">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left Side: Animated Text */}
          <div className={`relative z-10 space-y-6 md:space-y-8 ${isLoaded ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <div className="inline-flex items-center space-x-2 bg-white/70 backdrop-blur-sm text-orange-600 px-4 py-2 rounded-full shadow-lg border border-yellow-300 font-bold uppercase text-sm">
              <GraduationCap className="w-5 h-5" />
              <span>Dedicated Programs for K-12 Institutions</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 leading-tight">
              Bring the Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 drop-shadow-lg">Robotics</span> to Your School.
            </h1>

            <p className="text-lg sm:text-xl text-gray-700 font-medium max-w-2xl">
              Integrate world-class, project-based robotics and Arduino programming into your curriculum with STEMbee's complete school solution.
            </p>

            <div className="flex flex-col sm:flex-row justify-start gap-4 pt-4">
              <Link to="/Contact">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white text-base sm:text-lg font-black px-8 py-3 sm:py-6 rounded-full shadow-xl transition-all transform hover:scale-105 w-full sm:w-auto"
                >
                  Schedule a Demo &rarr;
                </Button>
              </Link>
            </div>
          </div>
          
          {/* Right Side: Image with Animated Accents */}
          <div className="relative mt-8 lg:mt-0 lg:max-w-lg lg:mx-auto">
             <div className="absolute -top-8 -left-8 w-24 h-24 honeycomb-large opacity-20 animate-spin-slow"></div>
             <div className="absolute -bottom-8 -right-8 w-16 h-16 honeycomb-small opacity-30 animate-pulse-subtle"></div>
            
            <img
              src="/images/button.png"
              alt="Students working on Arduino robotics projects"
              className="relative z-10 rounded-2xl shadow-2xl w-full h-auto object-cover border-4 border-yellow-300"
            />
          </div>
        </div>
      </section>

      {/* NEW: Key Technologies Section */}
      <section className="bg-white/70 backdrop-blur-sm py-12 md:py-20 relative border-t border-b border-yellow-200">
        <div className="container mx-auto px-4 text-center">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
              From Blocks to Circuits: What We Teach
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-12">
              Our curriculum scales with your students, taking them from simple drag-and-drop logic to complex hardware programming with Arduino.
            </p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {techIcons.map((tech) => (
                <div key={tech.name} className="flex flex-col items-center p-4">
                  <div className="p-4 bg-orange-100 rounded-full mb-3">
                    {tech.icon}
                  </div>
                  <h3 className="text-lg font-bold text-gray-800">{tech.name}</h3>
                </div>
              ))}
            </div>
        </div>
      </section>

      {/* Curriculum Packages Section (Updated) */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-10 md:mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Age-Wise Curriculum Tiers
          </h2>
          <p className="text-lg text-gray-600 max-w-4xl mx-auto">
            Choose a package that perfectly fits your students' age group and educational goals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {packages.map((pkg, index) => (
            <Card key={index} className={`relative p-6 text-center shadow-xl border-4 group transition-all duration-300 hover:scale-[1.03] ${index === 1 ? 'border-orange-400 bg-orange-50 scale-105 hover:!scale-105' : 'border-yellow-200 bg-white/90'}`}>
              <CardHeader className="p-0 mb-4">
                <div className="text-sm font-bold uppercase tracking-widest mb-2 text-red-500">{pkg.target}</div>
                <CardTitle className={`text-2xl font-black ${index === 1 ? 'text-orange-700' : 'text-gray-900'}`}>{pkg.title}</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-3">
                <h4 className="text-lg font-bold mt-4 mb-2">Key Modules:</h4>
                <ul className="space-y-1 text-left inline-block">
                  {pkg.modules.map((module, idx) => (
                    <li key={idx} className="flex items-start text-gray-700">
                      <ChevronRight className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                      <span className="ml-2">{module}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              {index === 1 && (
                <div className="absolute top-0 right-0 bg-red-500 text-white text-xs font-bold py-1 px-3 rounded-bl-lg">
                  Most Popular
                </div>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* NEW: One-Day Workshop Section */}
      <section className="bg-gradient-to-r from-orange-100 via-yellow-100 to-amber-100 py-12 md:py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            {/* Left Side: Image */}
            <div className="relative lg:max-w-lg lg:mx-auto">
              <div className="absolute -top-4 -right-4 w-16 h-16 honeycomb-small opacity-30 animate-pulse-subtle"></div>
              <img
                src="/images/analog.jpg"
                alt="Robotics workshop in session"
                className="relative z-10 rounded-2xl shadow-2xl w-full h-auto object-cover border-4 border-yellow-300"
              />
            </div>
            
            {/* Right Side: Text */}
            <div className="relative z-10 space-y-5">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-3">
                New! The STEMbee 'Robo-Rumble' Workshop 
              </h2>
              <p className="text-lg text-gray-700">
                A full-day, high-impact robotics event hosted at your school. We bring the kits, the curriculum, and the excitement. It's the perfect solution for STEM fairs, activity weeks, or a special one-day event.
              </p>
              <ul className="space-y-3 pt-3">
                <li className="flex items-center text-lg font-medium text-gray-800">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                  Full-Day Workshop (Approx. 6 hours)
                </li>
                <li className="flex items-center text-lg font-medium text-gray-800">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                  Targeted for Ages 7-16
                </li>
                <li className="flex items-center text-lg font-medium text-gray-800">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                  Features Arduino-based bots & team challenges
                </li>
                <li className="flex items-center text-lg font-medium text-gray-800">
                  <CheckCircle className="w-6 h-6 text-green-600 mr-3" />
                  All hardware and laptops provided by us!
                </li>
              </ul>
              <div className="pt-4">
                <Link to="/workshop-details">
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white text-base sm:text-lg font-bold px-8 py-3 rounded-full shadow-lg transition-all transform hover:scale-105"
                  >
                    See Experiment Details
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why Robotics in Schools Section (Renamed) */}
      <section className="bg-white/90 backdrop-blur-sm py-16 md:py-24 relative border-t border-yellow-200">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10 md:mb-16">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
              Why Partner with STEMbee?
            </h2>
             {/* 🚀 TYPO FIXED HERE 🚀 */}
            <p className="text-lg text-gray-600 max-w-4xl mx-auto">
              We provide the full ecosystem, from curriculum to continuous support, allowing your school to focus on learning.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {keyFeatures.map((feature, index) => (
              <Card 
                key={index} 
                className="group p-5 md:p-6 text-center border-2 border-yellow-100 hover:border-orange-300 transition-all duration-300 hover:shadow-2xl bg-white/90 transform hover:scale-105"
              >
                <CardHeader className="p-0 mb-4 flex flex-col items-center">
                  <div className="w-16 h-16 flex items-center justify-center bg-orange-100 rounded-full mb-3 group-hover:bg-yellow-200 transition-colors transform group-hover:scale-110">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-xl font-bold text-gray-900">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent className="p-0 text-gray-700">
                  {feature.description}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Strip */}
      <section className="bg-gradient-to-r from-orange-500 to-red-600 py-12">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-black mb-3">Ready to Build a Brighter Future?</h2>
          <p className="text-xl mb-6 font-medium">
            Contact us today to receive a detailed program proposal tailored to your school's needs.
          </p>
          <Link to="/contact">
            <Button
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 text-base sm:text-xl font-black px-10 py-3 sm:py-6 rounded-full shadow-2xl transition-all transform hover:scale-110 border-4 border-yellow-300"
            >
              Get Your Free Proposal <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default RoboticsForSchools;


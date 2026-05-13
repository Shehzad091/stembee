import { useState, useEffect } from 'react';
import { Cpu, Target, Brain, Check, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

// Data for the 8 experiments
const workshopData = [
  // --- Group 1: Junior Makers (Ages 9-11) ---
  {
    id: 1,
    title: "My First Circuit: The Blinking Light",
    ageGroup: "Ages 9-11",
    imageSrc: "/images/blink.gif", // Suggested Search: "arduino blinking led breadboard"
    objectives: [
      "Build a simple circuit on a breadboard.",
      "Understand digital output signals.",
      "Write your first 'sketch' to control an LED."
    ],
    outcome: "Students will successfully control a physical LED with code, understanding the core concept of hardware-software interaction."
  },
  {
    id: 2,
    title: "The Magic Button: Controlling Your Light",
    ageGroup: "Ages 9-11",
    imageSrc: "/images/button.png", // Suggested Search: "arduino led button circuit"
    objectives: [
      "Learn to read a digital input from a button.",
      "Use 'if' statements to make decisions in code.",
      "Combine input and output to create an interactive device."
    ],
    outcome: "Students will build a simple switch, learning how code can react to a user's physical actions."
  },
  {
    id: 3,
    title: "The Dimmer Switch: Fading with Analog",
    ageGroup: "Ages 9-11",
    imageSrc: "/images/analog.jpg", // Suggested Search: "arduino potentiometer led"
    objectives: [
      "Discover the difference between analog and digital signals.",
      "Read analog values from a potentiometer (knob).",
      "Use PWM to 'fade' an LED's brightness."
    ],
    outcome: "Students will create a functional dimmer switch, mastering analog input and output."
  },
  // --- Group 2: Advanced Builders (Ages 12-14) ---
  {
    id: 4,
    title: "Code a Rainbow: The RGB Mood Lamp",
    ageGroup: "Ages 12-14",
    imageSrc: "/images/rgb.jpg", // Suggested Search: "arduino rgb led"
    objectives: [
      "Learn how to mix Red, Green, and Blue light.",
      "Control a Common-Cathode RGB LED.",
      "Write functions to create custom colors."
    ],
    outcome: "Students will build a mood lamp capable of producing millions of colors, learning about functions and color theory."
  },
  {
    id: 5,
    title: "Musical Bots: The Ultrasonic Theremin",
    ageGroup: "Ages 12-14",
    imageSrc: "/images/ultrasonic.jpg", // Suggested Search: "arduino ultrasonic sensor buzzer"
    objectives: [
      "Use an ultrasonic sensor to measure distance.",
      "Control a piezo buzzer to create sounds.",
      "Map sensor data to a range of musical notes."
    ],
    outcome: "Students will build a 'touch-free' musical instrument, learning about sensors and data mapping."
  },
  {
    id: 6,
    title: "Robotic Motion: The Sweeping Servo",
    ageGroup: "Ages 12-14",
    imageSrc: "/images/servo.jpg", // Suggested Search: "arduino micro servo motor"
    objectives: [
      "Learn how servo motors work and how to control them.",
      "Use the Servo library to set precise angles.",
      "Create a 'sweeping' motion for a robotic arm or sensor."
    ],
    outcome: "Students will add precise, controlled movement to their projects, a key component of all robotics."
  },
  // --- Group 3: Engineering Pros (Ages 14+) ---
  {
    id: 7,
    title: "Project Greenhouse: The Auto-Watering Plant",
    ageGroup: "Ages 14+",
    imageSrc: "/images/water.jpg", // Suggested Search: "arduino soil moisture sensor pump"
    objectives: [
      "Use a soil moisture sensor to read environmental data.",
      "Control a relay or transistor to activate a water pump.",
      "Build a complete, automated system."
    ],
    outcome: "Students will build a 'smart' device that senses its environment and performs a task, just like real-world IoT."
  },
  {
    id: 8,
    title: "Robo-Racer: The Bluetooth-Controlled Car",
    ageGroup: "Ages 14+",
    imageSrc: "/images/car.jpg", // Suggested Search: "arduino bluetooth robot car"
    objectives: [
      "Assemble a 2-wheel drive robot chassis.",
      "Control two DC motors with a motor driver.",
      "Use a Bluetooth module to receive commands."
    ],
    outcome: "Students will build and program their own mobile robot, controlling it wirelessly from a smartphone app."
  }
];

const WorkshopDetails = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setIsLoaded(true); // Trigger animations on mount
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-yellow-50 to-amber-50 relative overflow-hidden">
      {/* Custom Styles for Animations */}
      <style>{`
        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
        }
        .animate-fade-in-up-staggered {
          opacity: 0;
          animation: fade-in-up 0.7s ease-out forwards;
        }
      `}</style>
      
      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src="/images/workshop-hero.jpg" // Suggested Search: "hands-on arduino workshop"
            alt="Arduino Workshop Hero" 
            className="w-full h-full object-cover opacity-20" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-orange-50 via-orange-50/80 to-transparent"></div>
        </div>

        {/* Hero Content */}
        <div className="container mx-auto px-4 relative z-10 text-center">
          <div className={`space-y-6 ${isLoaded ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <div className="inline-flex items-center space-x-2 bg-white/70 backdrop-blur-sm text-orange-600 px-4 py-2 rounded-full shadow-lg border border-yellow-300 font-bold uppercase text-sm">
              <Cpu className="w-5 h-5" />
              <span>Hands-on Arduino Experiments</span>
            </div>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gray-900 leading-tight">
              From Blinking Lights to Smart Robots
            </h1>
            <p className="text-lg sm:text-xl text-gray-700 font-medium max-w-3xl mx-auto">
              Explore our age-wise curriculum designed to take students from curious beginners to confident inventors.
            </p>
          </div>
        </div>
      </section>

      {/* Experiments Grid Section */}
      <section className="container mx-auto px-4 py-16 md:py-24">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-4">
            Our Experiment Library
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Each experiment is a project-based lesson that builds key skills in coding, electronics, and problem-solving.
          </p>
        </div>

        {/* Grid Container */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 md:gap-8">
          {workshopData.map((exp, index) => (
            <Card 
              key={exp.id} 
              className={`flex flex-col rounded-lg shadow-lg overflow-hidden transition-all duration-300 hover:shadow-2xl hover:scale-[1.03] animate-fade-in-up-staggered ${isLoaded ? '' : 'opacity-0'}`}
              style={{ animationDelay: `${isLoaded ? index * 100 : 0}ms` }}
            >
              <div className="flex-shrink-0">
                <img 
                  className="h-48 w-full object-cover" 
                  src={exp.imageSrc} 
                  alt={exp.title} 
                  onError={(e) => { (e.target as HTMLImageElement).src = 'https://placehold.co/600x400/ffe8cc/fb923c?text=STEMbee+Project'; }}
                />
              </div>
              <div className="flex-1 bg-white p-5 flex flex-col justify-between">
                <div className="flex-1">
                  <span className="inline-block bg-orange-100 text-orange-700 font-semibold px-3 py-1 rounded-full text-xs uppercase">
                    {exp.ageGroup}
                  </span>
                  <h3 className="mt-3 text-xl font-bold text-gray-900">{exp.title}</h3>
                  
                  <div className="mt-4">
                    <h4 className="font-bold text-gray-800 flex items-center">
                      <Target className="w-5 h-5 mr-2 text-orange-500" />
                      Objectives
                    </h4>
                    <ul className="mt-2 space-y-1 text-sm text-gray-600">
                      {exp.objectives.map((obj, i) => (
                        <li key={i} className="flex items-start">
                          <Check className="w-4 h-4 mr-2 text-green-600 flex-shrink-0 mt-1" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <h4 className="font-bold text-gray-800 flex items-center">
                      <Brain className="w-5 h-5 mr-2 text-orange-500" />
                      Learning Outcome
                    </h4>
                    <p className="mt-2 text-sm text-gray-600 italic">
                      {exp.outcome}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Final CTA Strip */}
      <section className="bg-gradient-to-r from-orange-500 to-red-600 py-12">
        <div className="container mx-auto px-4 text-center text-white">
          <h2 className="text-3xl font-black mb-3">Ready to Bring These to Your School?</h2>
          <p className="text-xl mb-6 font-medium">
            Contact us to book a 'Robo-Rumble' workshop or design a custom curriculum.
          </p>
          <Link to="/Contact">
            <Button
              size="lg"
              className="bg-white text-orange-600 hover:bg-gray-100 text-base sm:text-xl font-black px-10 py-3 sm:py-6 rounded-full shadow-2xl transition-all transform hover:scale-110 border-4 border-yellow-300"
            >
              Book Your Workshop <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
      
      <Footer />
    </div>
  );
};

export default WorkshopDetails;

import { useState } from 'react';
import { Clock, Users, Star, Play, CheckCircle, Award, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const GameDevelopment = () => {
  const [activeModule, setActiveModule] = useState(0);

  const courseModules = [
    { title: "Game Design Basics", duration: "3 weeks", topics: ["Game Mechanics", "Level Design", "Storytelling"] },
    { title: "Unity & C# Programming", duration: "5 weeks", topics: ["Unity Interface", "C# Scripting", "Physics Systems"] },
    { title: "2D & 3D Game Creation", duration: "4 weeks", topics: ["Sprite Animation", "3D Modeling", "Sound Integration"] }
  ];

  const features = [
    { icon: "🎮", title: "Build Real Games", desc: "Create playable games from scratch" },
    { icon: "🎨", title: "Art & Animation", desc: "Learn game art and character animation" },
    { icon: "🔧", title: "Unity Mastery", desc: "Master the world's leading game engine" },
    { icon: "🚀", title: "Publish & Share", desc: "Deploy games to multiple platforms" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-red-50">
      <Navigation />

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 honeycomb-bg opacity-20"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 bg-purple-100 px-4 py-2 rounded-full mb-6">
                <span className="text-2xl animate-bounce">🎮</span>
                <span className="text-purple-700 font-semibold">Game Development</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6">
                Create Epic
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-pink-500 block">
                  Gaming Worlds
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Transform your creative ideas into interactive gaming experiences. 
                Learn Unity, C#, and the art of game design from industry experts.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/book-trial">
                  <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white px-8 py-4 text-lg rounded-full hover:scale-105 transform transition-all shadow-xl">
                    Start Free Trial
                  </Button>
                </Link>
                <Button variant="outline" className="border-purple-300 text-purple-600 px-8 py-4 text-lg rounded-full hover:bg-purple-50">
                  <Play className="w-5 h-5 mr-2" />
                  <Link to="/courses">
                  Other Courses
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="honeycomb-large mx-auto animate-spin-slow bg-gradient-to-r from-purple-400 to-pink-400"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-6xl animate-bounce-enhanced">🎮</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Course Info */}
      <section className="py-16 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-6 mb-12">
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Clock className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                <h3 className="font-bold">12 Weeks</h3>
                <p className="text-gray-600">Duration</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Users className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                <h3 className="font-bold">195 Students</h3>
                <p className="text-gray-600">Enrolled</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Star className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                <h3 className="font-bold">4.7/5</h3>
                <p className="text-gray-600">Rating</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Award className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                <h3 className="font-bold">Certificate</h3>
                <p className="text-gray-600">Included</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid lg:grid-cols-2 gap-12">
            <div>
              <h2 className="text-3xl font-bold mb-6">Course Modules</h2>
              <div className="space-y-4">
                {courseModules.map((module, index) => (
                  <Card 
                    key={index}
                    className={`cursor-pointer transition-all ${activeModule === index ? 'ring-2 ring-purple-300 bg-purple-50' : ''}`}
                    onClick={() => setActiveModule(index)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{module.title}</h3>
                          <p className="text-gray-600 text-sm">{module.duration}</p>
                        </div>
                        <CheckCircle className="w-5 h-5 text-purple-500" />
                      </div>
                      {activeModule === index && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex flex-wrap gap-2">
                            {module.topics.map((topic, i) => (
                              <span key={i} className="bg-purple-100 text-purple-700 px-2 py-1 rounded-full text-xs">
                                {topic}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold mb-6">Why Choose Game Development?</h2>
              <div className="space-y-6">
                {features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-4">
                    <div className="text-3xl">{feature.icon}</div>
                    <div>
                      <h3 className="font-semibold text-lg">{feature.title}</h3>
                      <p className="text-gray-600">{feature.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default GameDevelopment;

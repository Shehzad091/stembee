
import { useState } from 'react';
import { Clock, Users, Star, Play, CheckCircle, Award, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const WebDevelopment = () => {
  const [activeModule, setActiveModule] = useState<number | null>(null);


  const courseModules = [
    { title: "Frontend Foundations", duration: "4 weeks", topics: ["HTML5", "CSS3", "Responsive Design"] },
    { title: "JavaScript Mastery", duration: "4 weeks", topics: ["ES6+", "DOM Manipulation", "APIs"] },
    { title: "Modern Frameworks", duration: "4 weeks", topics: ["React", "Node.js", "Database Integration"] }
  ];

  const features = [
    { icon: "🌐", title: "Full-Stack Skills", desc: "Master both frontend and backend development" },
    { icon: "📱", title: "Responsive Design", desc: "Create websites that work on all devices" },
    { icon: "⚡", title: "Modern Technologies", desc: "Learn React, Node.js, and cutting-edge tools" },
    { icon: "🚀", title: "Deploy & Launch", desc: "Take your websites live on the internet" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-blue-50">
      <Navigation />

      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 honeycomb-bg opacity-20"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center space-x-2 bg-green-100 px-4 py-2 rounded-full mb-6">
                <span className="text-2xl animate-bounce">🌐</span>
                <span className="text-green-700 font-semibold">Web Development</span>
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold mb-6">
                Build the
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-500 to-teal-500 block">
                  Digital World
                </span>
              </h1>
              <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                Master the art of web development from front to back. 
                Create stunning websites and powerful web applications that millions will use.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/book-trial">
                  <Button className="bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white px-8 py-4 text-lg rounded-full hover:scale-105 transform transition-all shadow-xl">
                    Start Free Trial
                  </Button>
                </Link>
                <Button variant="outline" className="border-green-300 text-green-600 px-8 py-4 text-lg rounded-full hover:bg-green-50">
                  <Play className="w-5 h-5 mr-2" />
                  <Link to="/courses">
                  Other Courses
                  </Link>
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="honeycomb-large mx-auto animate-spin-slow bg-gradient-to-r from-green-400 to-teal-400"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-6xl animate-bounce-enhanced">🌐</div>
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
                <Clock className="w-8 h-8 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold">16 Weeks</h3>
                <p className="text-gray-600">Duration</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Users className="w-8 h-8 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold">380 Students</h3>
                <p className="text-gray-600">Enrolled</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Star className="w-8 h-8 text-green-500 mx-auto mb-3" />
                <h3 className="font-bold">4.8/5</h3>
                <p className="text-gray-600">Rating</p>
              </CardContent>
            </Card>
            <Card className="text-center hover:scale-105 transform transition-all">
              <CardContent className="p-6">
                <Award className="w-8 h-8 text-green-500 mx-auto mb-3" />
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
                    className={`cursor-pointer transition-all ${activeModule === index ? 'ring-2 ring-green-300 bg-green-50' : ''}`}
                    onClick={() => 
  setActiveModule(activeModule === index ? null : index)
}

                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold">{module.title}</h3>
                          <p className="text-gray-600 text-sm">{module.duration}</p>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                      {activeModule === index && (
                        <div className="mt-3 pt-3 border-t">
                          <div className="flex flex-wrap gap-2">
                            {module.topics.map((topic, i) => (
                              <span key={i} className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs">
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
              <h2 className="text-3xl font-bold mb-6">Why Choose Web Development?</h2>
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

export default WebDevelopment;


import { useState } from 'react';
import { Filter, Search, Clock, Users, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const Courses = () => {
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filters = [
    { id: 'all', name: 'All Courses' },
    { id: 'kids', name: 'Kids (6-12)' },
    { id: 'teens', name: 'Teens (13-18)' },
    { id: 'adults', name: 'Adults (18+)' },
  ];

  const courses = [
    {
      id: 1,
      title: "Scratch Basics",
      description: "Learn programming fundamentals through visual coding with Scratch",
      duration: "8 weeks",
      students: 450,
      rating: 4.9,
      level: "Beginner",
      ageGroup: "kids",
      icon: "🐱",
      color: "from-green-400 to-blue-400",
      path: "/courses/beginner-bee"
    },
    {
      id: 2,
      title: "Advanced Scratch + AI/ML",
      description: "Advanced Scratch programming concepts with introduction to AI and Machine Learning",
      duration: "10 weeks",
      students: 320,
      rating: 4.8,
      level: "Intermediate",
      ageGroup: "kids",
      icon: "🤖",
      color: "from-blue-400 to-purple-400",
      path: "/courses/junior-coder"
    },
    {
      id: 3,
      title: "Python with Edublock",
      description: "Learn Python programming using the visual Edublock environment",
      duration: "12 weeks",
      students: 280,
      rating: 4.9,
      level: "Intermediate",
      ageGroup: "teens",
      icon: "🐍",
      color: "from-purple-400 to-pink-400",
      path: "/courses/pro-coder"
    },
    {
      id: 4,
      title: "Text-based Python",
      description: "Master Python programming with text-based coding and real projects",
      duration: "14 weeks",
      students: 195,
      rating: 4.7,
      level: "Advanced",
      ageGroup: "teens",
      icon: "💻",
      color: "from-orange-400 to-red-400",
      path: "/courses/master-builder"
    },
    {
      id: 5,
      title: "Web Development - HTML/CSS",
      description: "Build modern websites using HTML and CSS fundamentals",
      duration: "16 weeks",
      students: 150,
      rating: 4.8,
      level: "Beginner",
      ageGroup: "adults",
      icon: "🌐",
      color: "from-cyan-400 to-blue-400",
      path: "/courses/explorer-dev"
    }
  ];

  const filteredCourses = courses.filter(course => {
    const matchesFilter = selectedFilter === 'all' || course.ageGroup === selectedFilter;
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <Navigation />

      {/* Header Section */}
      <section className="bg-gradient-to-r from-orange-100 to-yellow-100 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Courses</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            From visual programming to web development, find the perfect course to start or advance your coding journey!
          </p>
          
          {/* Search Bar */}
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search courses..."
              className="w-full pl-10 pr-4 py-3 rounded-full border border-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/4">
            <div className="sticky top-24">
              <Card className="bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {filters.map((filter) => (
                      <button
                        key={filter.id}
                        onClick={() => setSelectedFilter(filter.id)}
                        className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                          selectedFilter === filter.id
                            ? 'bg-orange-100 text-orange-700 font-semibold'
                            : 'hover:bg-gray-100'
                        }`}
                      >
                        {filter.name}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Course Grid */}
          <div className="lg:w-3/4">
            <div className="grid md:grid-cols-2 gap-6">
              {filteredCourses.map((course) => (
                <Card 
                  key={course.id} 
                  className="group hover:shadow-2xl hover:scale-105 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-orange-200 bg-white/80 backdrop-blur-sm"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${course.color} flex items-center justify-center text-2xl mb-4 group-hover:animate-bounce`}>
                        {course.icon}
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-500">{course.level}</div>
                      </div>
                    </div>
                    <CardTitle className="text-xl font-bold text-gray-900">{course.title}</CardTitle>
                    <CardDescription className="text-gray-600">{course.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {course.duration}
                      </div>
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {course.students} students
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                        {course.rating}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Link to="/book-trial" className="flex-1">
                        <Button className="w-full bg-gradient-to-r from-orange-400 to-yellow-400 hover:from-orange-500 hover:to-yellow-500">
                          Start Free Trial
                        </Button>
                      </Link>
                      <Link to={course.path}>
                        <Button variant="outline" className="border-orange-300 text-orange-600">
                          Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {filteredCourses.length === 0 && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No courses found</h3>
                <p className="text-gray-600">Try adjusting your search or filter criteria.</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Courses;

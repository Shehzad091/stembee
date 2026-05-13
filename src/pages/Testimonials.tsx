import { Star, Play, Quote } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

const Testimonials = () => {
  const testimonials = [
    {
      id: 1,
      name: "Shehzad Ahmad", 
      role: "Parent of Mahrosh Malik, 12",
      content: "My daughters went from knowing nothing about coding to building his own games in just 3 months! The bee theme makes learning so fun, and the instructors are incredibly patient and encouraging.",
      rating: 5,
      avatar: "👩‍💼",
      location: "Rawalpindi, Pakistan",
      course: "Scratch Basics"
    },
    {
      id: 2,
      name: "RoohUllah Khan Naqvi",
      role: "Adult Learner, 15", 
      content: "As someone changing careers, STEMbee made programming accessible and enjoyable. The community support is amazing, and I landed my first tech project within 2 week!",
      rating: 5,
      avatar: "👨‍💻",
      location: "Karachi, Pakistan",
      course: "Web Developement"
    },
    {
      id: 3,
      name: "Emma Rodriguez",
      role: "Parent of Sofia, 11",
      content: "Sofia looks forward to her coding classes every week. She's learned so much and gained confidence in problem-solving. The gamified approach keeps her engaged!",
      rating: 5,
      avatar: "👩‍🏫", 
      location: "Texas, USA",
      course: "Scratch Advance "
    },
    {
      id: 4,
      name: "Minahil Ehsaan",
      role: "Student, 16",
      content: "The AI and Machine Learning course opened my eyes to so many possibilities. I'm now planning to study Computer Science in college thanks to STEMbee!",
      rating: 5,
      avatar: "👨‍🎓",
      location: "Doha, Qatar", 
      course: "Machine Learning"
    },
    {
      id: 5,
      name: "Muhammad Imran",
      role: "Parent of twins, 10 & 12",
      content: "Both my kids are learning at their own pace. The personalized approach means each child gets exactly what they need. Worth every penny!",
      rating: 5,
      avatar: "👩‍👧‍👦",
      location: "Riaz, Saudia Arabia",
      course: "Scratch Advance"
    },
    {
      id: 6,
      name: "Agha Ashfaque",
      role: "Student, 15",
      content: "I never thought I'd learn to code at my age, but Codeverse proved me wrong! The instructors are patient, and the step-by-step approach works perfectly for seniors.",
      rating: 5,
      avatar: "👨‍🦳",
      location: "Bahawalpur, Pakistan",
      course: "Python Programming"
    },

    // ✅ New Testimonials
    {
      id: 7,
      name: "Fatima Al-Harbi",
      role: "Parent of Ayesha, 13",
      content: "STEMbee's Scratch Basic course was perfect for my daughter. She went from struggling with technology to confidently building animations and games. I’m so proud!",
      rating: 5,
      avatar: "👩‍👩‍👧",
      location: "Jeddah, Saudi Arabia",
      course: "Scratch Basic"
    },
    {
      id: 8,
      name: "Omar Khalid",
      role: "Student, 12",
      content: "I joined the Python Programming course and it was amazing! I can now write my own small apps and solve coding problems. I want to become a software engineer someday.",
      rating: 5,
      avatar: "👦",
      location: "Doha, Qatar",
      course: "Python Programming"
    },
    {
      id: 9,
      name: "Zara Al-Mansoor",
      role: "Parent of Sami, 14",
      content: "Sami’s interest in AI grew so much after the Machine Learning course. STEMbee gave him the right guidance and made complex topics easy for him to understand.",
      rating: 5,
      avatar: "👩‍👦",
      location: "Muscat, Oman",
      course: "Machine Learning"
    },
    {
      id: 10,
      name: "Rizky Pratama",
      role: "Student, 13",
      content: "I loved the Web Development course! I built my first personal website and showed it to my family. Everyone was so impressed. I want to keep learning more.",
      rating: 5,
      avatar: "👨‍💻",
      location: "Jakarta, Indonesia",
      course: "Web Development"
    },
    {
      id: 11,
      name: "Priya Sharma",
      role: "Parent of Aarav, 12",
      content: "Aarav has been enjoying the Advanced Scratch classes so much! His logical thinking and creativity have improved, and he even teaches his younger cousin now.",
      rating: 5,
      avatar: "👩‍👦‍👦",
      location: "Delhi, India",
      course: "Scratch Advance"
    },
    {
      id: 12,
      name: "Lars Johansen",
      role: "Student, 14",
      content: "Thanks to STEMbee’s Python course, I can now write scripts and solve problems on my own. Coding feels exciting, and I want to use it in robotics projects in school.",
      rating: 5,
      avatar: "👦‍🔧",
      location: "Oslo, Norway",
      course: "Python Programming"
    }
  ];

  const videoTestimonials = [
    {
      id: 1,
      name: "Taylor Swift's Mom",
      role: "Parent of Taylor, 8",
      thumbnail: "https://images.unsplash.com/photo-1494790108755-2616c345e1d3?w=300&h=200&fit=crop&face=center",
      videoUrl: "#"
    },
    {
      id: 2,
      name: "John Developer", 
      role: "Career Changer",
      thumbnail: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop&face=center",
      videoUrl: "#"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-yellow-50">
      <Navigation />
      {/* Header */}
      <section className="bg-gradient-to-r from-orange-100 to-yellow-100 py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            What Our <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-yellow-500">Community</span> Says
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Real stories from real families who've discovered the joy of coding with Codeverse
          </p>
          <div className="text-6xl animate-bounce">💬</div>
        </div>
      </section>

      {/* Stats + Testimonials */}
      <section className="container mx-auto px-4 py-16">
        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-8 mb-16">
          <div className="text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">5,000+</div>
            <div className="text-gray-600">Happy Students</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">4.9/5</div>
            <div className="text-gray-600">Average Rating</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">10,000+</div>
            <div className="text-gray-600">Classes Completed</div>
          </div>
          <div className="text-center">
            <div className="text-4xl font-bold text-orange-600 mb-2">95%</div>
            <div className="text-gray-600">Parent Satisfaction</div>
          </div>
        </div>

        {/* Written Testimonials */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Student & Parent Reviews</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.id} className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-shadow relative">
                <CardContent className="p-6">
                  <div className="absolute -top-3 -left-3 w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center text-white">
                    <Quote className="w-4 h-4" />
                  </div>
                  
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-full flex items-center justify-center text-xl mr-4">
                      {testimonial.avatar}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{testimonial.name}</h4>
                      <p className="text-sm text-gray-600">{testimonial.role}</p>
                      <p className="text-xs text-gray-500">{testimonial.location}</p>
                    </div>
                  </div>
                  
                  <div className="flex mb-3">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  
                  <p className="text-gray-700 italic mb-4">"{testimonial.content}"</p>
                  
                  <div className="text-xs text-orange-600 font-medium">
                    📚 {testimonial.course}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to Create Your Own Success Story?</h2>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Join thousands of learners who have discovered the joy of coding with Codeverse
          </p>
          <Link to="/book-trial">
            <Button size="lg" className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white px-8 py-4">
              Start Your Free Trial Today
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Testimonials;

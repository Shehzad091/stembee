import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';
import { Button } from '@/components/ui/button';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8 border-t border-gray-800">
      <div className="container mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center overflow-hidden shadow-lg group-hover:scale-105 transition-transform duration-300">
                <img
                  src="/logo/logoonly.png"
                  alt="STEMbee Logo"
                  className="w-8 h-8 object-contain"
                />
              </div>
              <span className="text-2xl font-extrabold tracking-tight text-white group-hover:text-[#FFC107] transition-colors">
                STEMbee
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs">
              The buzzing coding playground where learners of all ages discover the joy of programming through interactive and fun lessons.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-[#FFC107]">Quick Links</h4>
            <ul className="space-y-3 text-sm text-gray-300">
              <li><Link to="/courses" className="hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Courses</Link></li>
              <li><Link to="/about-us" className="hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">About Us</Link></li>
              <li><Link to="/blog" className="hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Blog</Link></li>
              <li><Link to="/robotics-for-schools" className="hover:text-[#FFC107] font-semibold hover:translate-x-1 transition-all duration-200 inline-block">Robotics for Schools</Link></li>
              <li><Link to="/testimonials" className="hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Testimonials</Link></li>
              <li><Link to="/contact" className="hover:text-white hover:translate-x-1 transition-all duration-200 inline-block">Support</Link></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="font-bold text-lg mb-6 text-[#FFC107]">Contact Us</h4>
            <div className="space-y-4 text-sm text-gray-300">
              <a href="mailto:support@thestembee.com" className="flex items-start gap-3 hover:text-white transition-colors group">
                <Mail className="w-5 h-5 text-gray-500 group-hover:text-[#FFC107] transition-colors mt-0.5" />
                <span>support@thestembee.com</span>
              </a>
              <a href="tel:+923135756086" className="flex items-start gap-3 hover:text-white transition-colors group">
                <Phone className="w-5 h-5 text-gray-500 group-hover:text-[#FFC107] transition-colors mt-0.5" />
                <span>+92 (313) 5756086</span>
              </a>
              <div className="flex items-start gap-3 group">
                <MapPin className="w-5 h-5 text-gray-500 group-hover:text-[#FFC107] transition-colors mt-0.5" />
                <span>Islamabad, Pakistan</span>
              </div>
            </div>
          </div>

          {/* Newsletter / CTA */}
          <div className="flex flex-col justify-between">
            <div>
                <h4 className="font-bold text-lg mb-6 text-[#FFC107]">Stay Connected</h4>
                <div className="flex gap-4 mb-6">
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FFC107] hover:text-gray-900 transition-all duration-300 transform hover:-translate-y-1 shadow-sm">
                    <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FFC107] hover:text-gray-900 transition-all duration-300 transform hover:-translate-y-1 shadow-sm">
                    <Twitter className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 bg-gray-800 rounded-full flex items-center justify-center text-gray-400 hover:bg-[#FFC107] hover:text-gray-900 transition-all duration-300 transform hover:-translate-y-1 shadow-sm">
                    <Instagram className="w-5 h-5" />
                </a>
                </div>
            </div>
            
            <div className="mt-auto">
                <p className="text-xs text-gray-500 mb-3">Ready to start coding?</p>
                <Link to="/book-trial">
                <Button className="w-full bg-gradient-to-r from-[#EA580C] to-[#EAB308] hover:from-[#c2410c] hover:to-[#ca8a04] text-white font-bold py-6 rounded-xl shadow-lg hover:shadow-orange-500/20 transition-all text-base">
                    Start Your Journey
                </Button>
                </Link>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p>© 2025 STEMbee. All rights reserved.</p>
          <div className="flex gap-6">
              <Link to="/privacy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
              <Link to="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
          </div>
          <p className="flex items-center gap-1">
            Made with <span className="text-red-500">❤</span> by <span className="font-semibold text-gray-400">CRESCITA</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
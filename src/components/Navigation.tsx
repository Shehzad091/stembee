import logo from '@/assets/logobottomname.png';
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Sun, Moon, Menu, X, ChevronDown, User, LogOut, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';

const Navigation = () => {
  const { theme, toggleTheme } = useTheme();
  const { user, signOut, hasRole } = useAuth();
  const isAdmin = hasRole('admin');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) =>
    path === "/workshops"
      ? location.pathname.startsWith("/workshops")
      : location.pathname === path;

  const courses = [
    { title: "Scratch Basics", path: "/courses/beginner-bee", icon: "🐱" },
    { title: "Advanced Scratch + AI/ML", path: "/courses/junior-coder", icon: "🤖" },
    { title: "Python with Edublock", path: "/courses/pro-coder", icon: "🐍" },
    { title: "Text-based Python", path: "/courses/master-builder", icon: "💻" },
    { title: "Web Development - HTML/CSS", path: "/courses/explorer-dev", icon: "🌐" },
    { title: "AI-Assisted Web Development", path: "/courses/ai-assisted-web-dev", icon: "🌐" }
  ];

  const LEARN_SITE_URL = (import.meta.env.VITE_LEARN_SITE_URL as string | undefined) ?? 'https://learn.thestembee.com';

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about-us' },
    { name: 'Blog', path: '/blog' },
    { name: 'Services', path: '/services' },
    { name: 'Quizzes', path: '/quizzes' },
    { name: 'Workshops', path: '/workshops' },
  ];

  // 🛠️ FIX: Safely extract name and image from your custom StudentUser type.
  // Replace 'name' or 'avatarUrl' with the actual properties defined in your Supabase database/StudentUser interface!
  const userName = (user as any)?.name || (user as any)?.full_name || user?.email?.split('@')[0] || "Student";
  const userAvatar = (user as any)?.avatarUrl || (user as any)?.photoUrl || (user as any)?.avatar_url || null;

  return (
    <nav className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border shadow-lg">
      <div className="container mx-auto px-4 h-20 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center space-x-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-orange-100 rounded-lg shadow-md">
            <img 
              src="/logo/logoonly.png"
              alt="STEMbee Logo"
              className="w-8 h-8 sm:w-10 sm:h-10 object-contain"
            />
          </div>
          <span className="text-2xl font-bold">
            <span className="text-black dark:text-white">STEM</span>
            <span className="text-orange-600">bee</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden xl:flex items-center space-x-5 2xl:space-x-8 whitespace-nowrap ml-6">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`transition-colors hover:scale-105 transform ${
                isActive(link.path)
                  ? 'text-orange-600 font-semibold'
                  : 'text-foreground hover:text-orange-600'
              }`}
            >
              {link.name}
            </Link>
          ))}
          <a href={LEARN_SITE_URL} className="transition-colors hover:scale-105 transform text-foreground hover:text-orange-600">
            Learn
          </a>
          
          {/* Courses Dropdown */}
          <div className="relative group">
            <Link
              to="/courses"
              className={`flex items-center space-x-1 transition-colors hover:scale-105 transform px-4 py-2 rounded-lg ${
                isActive('/courses')
                  ? 'text-orange-600 font-semibold bg-orange-50 dark:bg-orange-950'
                  : 'text-foreground hover:text-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950'
              }`}
            >
              <span>Courses</span>
              <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
            </Link>
            
            <div className="absolute left-0 mt-2 w-80 bg-background border border-border shadow-2xl rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50">
              <div className="p-4">
                <Link
                  to="/courses"
                  className="block w-full px-4 py-3 text-orange-600 font-bold hover:bg-muted cursor-pointer rounded-lg mb-2 transition-colors"
                >
                  🎯 All Courses Overview
                </Link>
                <div className="border-t border-border my-2"></div>
                <div className="grid grid-cols-1 gap-1">
                  {courses.map((course, index) => (
                    <Link
                      key={index}
                      to={course.path}
                      className="flex items-center space-x-3 w-full px-4 py-3 text-foreground hover:bg-muted hover:text-orange-600 cursor-pointer text-sm rounded-lg transition-all hover:scale-105 transform"
                    >
                      <span className="text-lg">{course.icon}</span>
                      <span className="font-medium">{course.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Actions */}
        <div className="hidden xl:flex items-center space-x-3 whitespace-nowrap">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full hover:scale-110 transform transition-transform"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>

          {user ? (
            /* PROFESSIONAL LOGGED-IN DROPDOWN */
            <div className="relative group">
              <button className="flex items-center space-x-2 pl-2 pr-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
                {userAvatar ? (
                  <img src={userAvatar} alt="User" className="w-8 h-8 rounded-full border border-gray-300 object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-orange-100 dark:bg-orange-900/50 flex items-center justify-center text-orange-600">
                    <User className="w-5 h-5" />
                  </div>
                )}
                <span className="text-sm font-medium text-foreground max-w-[100px] truncate">
                  {userName}
                </span>
                <ChevronDown className="w-4 h-4 text-muted-foreground transition-transform group-hover:rotate-180" />
              </button>

              {/* User Dropdown Menu */}
              <div className="absolute right-0 mt-2 w-56 bg-background border border-border shadow-2xl rounded-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-border bg-muted/30">
                  <p className="text-sm font-semibold text-foreground truncate">{userName}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
                <div className="p-2 flex flex-col gap-1">
                  <Link
                    to="/dashboard"
                    className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-foreground hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-600 rounded-md transition-colors"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>My Dashboard</span>
                  </Link>
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-foreground hover:bg-orange-50 dark:hover:bg-orange-950/50 hover:text-orange-600 rounded-md transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin</span>
                    </Link>
                  )}
                  <button
                    onClick={signOut}
                    className="flex items-center space-x-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-md transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login">
              <Button variant="outline" className="hover:scale-105 transform transition-all">
                Login
              </Button>
            </Link>
          )}

          <Link to="/book-trial">
            <Button className="bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white hover:scale-105 transform transition-all shadow-lg">
              Book a FREE Class
            </Button>
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <div className="xl:hidden flex items-center space-x-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="rounded-full"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="xl:hidden bg-background border-t border-border shadow-lg">
          <div className="px-4 py-4 space-y-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block transition-colors ${
                  isActive(link.path)
                    ? 'text-orange-600 font-semibold'
                    : 'text-foreground hover:text-orange-600'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <a href={LEARN_SITE_URL} className="block transition-colors text-foreground hover:text-orange-600">
              Learn
            </a>
            
            {/* Mobile Courses */}
            <div>
              <Link
                to="/courses"
                className={`block font-semibold transition-colors ${
                  isActive('/courses')
                    ? 'text-orange-600'
                    : 'text-foreground hover:text-orange-600'
                }`}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Courses
              </Link>
              <div className="ml-4 mt-2 space-y-2">
                {courses.map((course, index) => (
                  <Link
                    key={index}
                    to={course.path}
                    className="flex items-center space-x-2 text-sm text-muted-foreground hover:text-orange-600 transition-colors py-1"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <span>{course.icon}</span>
                    <span>{course.title}</span>
                  </Link>
                ))}
              </div>
            </div>
            
            {/* Mobile Actions */}
            <div className="flex flex-col space-y-2 pt-4 border-t border-border">
              {user ? (
                <>
                  {/* Mobile logged-in info badge */}
                  <div className="flex items-center space-x-3 px-2 py-3 mb-2 bg-muted/50 rounded-lg">
                     {userAvatar ? (
                        <img src={userAvatar} alt="User" className="w-10 h-10 rounded-full object-cover" />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
                          <User className="w-5 h-5" />
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-semibold">{userName}</p>
                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                      </div>
                  </div>

                  <Link to="/dashboard" onClick={() => setIsMobileMenuOpen(false)}>
                    <Button variant="outline" className="w-full flex justify-start items-center gap-2">
                      <LayoutDashboard className="w-4 h-4" />
                      My Dashboard
                    </Button>
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full flex justify-start items-center gap-2">
                        <ShieldCheck className="w-4 h-4" />
                        Admin
                      </Button>
                    </Link>
                  )}
                  <Button
                    variant="ghost"
                    className="w-full flex justify-start items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/30"
                    onClick={async () => {
                      await signOut();
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </Button>
                </>
              ) : (
                <Link to="/login" onClick={() => setIsMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">
                    Login
                  </Button>
                </Link>
              )}

              <Link to="/book-trial" onClick={() => setIsMobileMenuOpen(false)}>
                <Button className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-white mt-2">
                  Book Free Trial
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navigation;

import { useState, useEffect } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { goToReturnUrl, safeReturnUrl } from "@/lib/returnTo";
import { GOOGLE_SIGN_IN_ENABLED, useAuth } from "@/contexts/AuthContext";
import { Mail, Lock, ArrowRight, Quote } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

// Inspiring quotes for the right-side slider
const QUOTES = [
  {
    text: "Coding is today's language of creativity. All our children deserve a chance to become creators instead of consumers of computer science.",
    author: "Maria Klawe",
  },
  {
    text: "The programmers of tomorrow are the wizards of the future. You are going to look like you have magic powers.",
    author: "Gabe Newell",
  },
  {
    text: "Artificial Intelligence will shape our future more powerfully than any other innovation this century. Anyone who doesn't understand it will soon find themselves feeling left behind.",
    author: "Tim Cook",
  },
];

const Login = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");
  const { user, signIn, signInWithGoogle } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentQuote, setCurrentQuote] = useState(0);

  // Auto redirect if already logged in
  useEffect(() => {
    if (user) {
      goToReturnUrl(next, () => navigate("/dashboard", { replace: true }));
    }
  }, [user, navigate, next]);

  // Handle Quote Slider Auto-Play
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % QUOTES.length);
    }, 6000); // Changes every 6 seconds
    return () => clearInterval(timer);
  }, []);

  // Email Login Handler
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    goToReturnUrl(next, () => navigate("/dashboard", { replace: true }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Global Navigation Bar */}
      <Navigation />

      {/* Main Split-Screen Content */}
      <main className="flex-grow flex w-full">
        
        {/* LEFT COLUMN: Login Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 lg:p-24">
          <div className="w-full max-w-md space-y-8">
            
            {/* Header */}
            <div className="text-center lg:text-left">
              <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Welcome back</h1>
              <p className="mt-2 text-sm text-gray-500">
                Please enter your details to sign in.
              </p>
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-6 mt-8">
              
              {/* Email Field */}
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Email address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 sm:text-sm transition-all outline-none"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  <Link to="/forgot-password" className="text-sm font-medium text-orange-600 hover:text-orange-500">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 sm:text-sm transition-all outline-none"
                    required
                  />
                </div>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-xl shadow-sm text-sm font-semibold text-white bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Signing in..." : "Sign in"}
                {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
              </button>

              {GOOGLE_SIGN_IN_ENABLED && (
                <>
              {/* Divider */}
              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">Or continue with</span>
                </div>
              </div>

              {/* Google Button */}
              <button
                type="button"
                onClick={() => signInWithGoogle(safeReturnUrl(next, window.location.origin) ?? undefined)}
                className="w-full flex items-center justify-center px-4 py-3 border border-gray-300 shadow-sm rounded-xl text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 transition-all"
              >
                {/* Google SVG Icon */}
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                Sign in with Google
              </button>
                </>
              )}
            </form>

            {/* Create Account Link */}
            <p className="mt-8 text-center text-sm text-gray-600">
              Don't have an account?{" "}
              <Link to="/signup" className="font-semibold text-orange-600 hover:text-orange-500 transition-colors">
                Create an account
              </Link>
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: AI & Coding Quotes Slider */}
        <div className="hidden lg:flex lg:w-1/2 relative bg-gradient-to-br from-orange-500 via-orange-400 to-yellow-500 overflow-hidden items-center justify-center p-12">
          
          {/* Decorative Background Elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 pointer-events-none">
            <svg className="absolute w-96 h-96 -top-10 -right-10 text-white fill-current" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path d="M45.7,-76.3C58.9,-69.3,69.1,-55.3,77.5,-40.8C85.9,-26.3,92.5,-11.2,90.4,3.1C88.3,17.4,77.5,30.9,67.3,43.3C57.1,55.7,47.5,67.1,35,74.6C22.5,82.1,7.1,85.8,-7.4,85.2C-21.9,84.6,-35.6,79.7,-48.7,72.2C-61.8,64.7,-74.3,54.6,-81.9,41.4C-89.5,28.2,-92.2,11.9,-88.9,-3.3C-85.6,-18.5,-76.3,-32.7,-65.4,-44.2C-54.5,-55.7,-42,-64.5,-28.9,-71.4C-15.8,-78.3,-2.1,-83.4,12.1,-82.2C26.3,-81,40.5,-73.5,45.7,-76.3Z" transform="translate(100 100)" />
            </svg>
            <svg className="absolute w-80 h-80 -bottom-20 -left-20 text-yellow-300 fill-current" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
              <path d="M47.7,-73.8C62.4,-65.1,75.4,-52.8,83.5,-37.8C91.6,-22.8,94.8,-5.1,91.8,11.5C88.8,28.1,79.6,43.6,66.8,54.4C54,65.2,37.6,71.3,21.5,75.1C5.4,78.9,-10.4,80.4,-25.1,76.5C-39.8,72.6,-53.4,63.3,-64.2,50.8C-75,38.3,-83,22.6,-85.4,6C-87.8,-10.6,-84.6,-28.1,-75.2,-42C-65.8,-55.9,-50.2,-66.2,-34.5,-73.4C-18.8,-80.6,-3,-84.7,6.8,-82.6C16.6,-80.5,33,-73.8,47.7,-73.8Z" transform="translate(100 100)" />
            </svg>
          </div>

          {/* Slider Container */}
          <div className="relative z-10 max-w-lg text-white">
            <Quote className="w-12 h-12 text-white/50 mb-6" />
            
            <div className="min-h-[200px] flex flex-col justify-center">
              {QUOTES.map((quote, index) => (
                <div
                  key={index}
                  className={`absolute transition-all duration-700 ease-in-out ${
                    index === currentQuote
                      ? "opacity-100 translate-y-0 relative"
                      : "opacity-0 translate-y-8 absolute inset-0 pointer-events-none"
                  }`}
                >
                  <h2 className="text-3xl md:text-4xl font-bold leading-tight mb-6">
                    "{quote.text}"
                  </h2>
                  <p className="text-lg font-medium text-white/90">
                    — {quote.author}
                  </p>
                </div>
              ))}
            </div>

            {/* Slider Indicators */}
            <div className="flex space-x-2 mt-12">
              {QUOTES.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentQuote(index)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    index === currentQuote ? "w-8 bg-white" : "w-4 bg-white/40 hover:bg-white/60"
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
          
        </div>
      </main>

      {/* Global Footer */}
      <Footer />
    </div>
  );
};

export default Login;

import { useState, useEffect, useRef } from 'react';
import { Users, Target, Award, Heart, Linkedin, Twitter, Github, ArrowRight, Sparkles, BookOpen, Globe, Trophy, Rocket } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';

/* ─────────────────────────────────────────────────
   Scroll-reveal hook (shared pattern with homepage)
   ───────────────────────────────────────────────── */
function useRevealOnScroll(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setIsVisible(true); },
      { threshold, rootMargin: '0px 0px -60px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible };
}

/* ─────────────────────────────────────────────────
   Data
   ───────────────────────────────────────────────── */
const TEAM_MEMBERS = [
  {
    name: "Shehzad Ahmed",
    role: "Python Instructor",
    bio: "Passionate about inspiring young minds to explore coding and technology.",
    avatar: "/team/Shehzad.jpeg",
    specialties: ["AI Education", "Curriculum Development"],
    emoji: "🐍",
    social: { linkedin: "#" },
  },
  {
    name: "Aqsa Ajmal",
    role: "Coding Instructor",
    bio: "5+ years in education technology with expertise in gamified learning.",
    avatar: "/team/aqsa.jpg",
    specialties: ["Scratch Programming", "Gamification"],
    emoji: "🎮",
    social: { linkedin: "#", twitter: "#", github: "#" },
  },
  {
    name: "Madiha",
    role: "Coding Instructor",
    bio: "Passionate coding instructor dedicated to making programming fun and accessible for kids.",
    avatar: "/team/madiha.jpg",
    specialties: ["Web Development", "Python"],
    emoji: "💻",
    social: { linkedin: "#", twitter: "#", github: "#" },
  },
  {
    name: "Umama",
    role: "AI Instructor",
    bio: "Teaching AI and Python with creativity and care — helping kids turn curiosity into real-world skills.",
    avatar: "/team/umama.jpg",
    specialties: ["AI Expert", "Student Counsellor"],
    emoji: "🤖",
    social: { linkedin: "#", twitter: "#", github: "#" },
  },
  {
    name: "Uzma",
    role: "HTML & CSS Instructor",
    bio: "A Robotics Teacher who helps students bring ideas to life through coding and hands-on projects.",
    avatar: "/team/uzma.jpg",
    specialties: ["Control & Robotics"],
    emoji: "🌐",
    social: { linkedin: "#", twitter: "#", github: "#" },
  },
  {
    name: "Shafaq",
    role: "ML Instructor",
    bio: "Creative designer who makes learning interfaces beautiful and intuitive.",
    avatar: "/team/shafaq.jpg",
    specialties: ["Computer Science", "Machine Learning"],
    emoji: "🧠",
    social: {},
  },
];

const MILESTONES = [
  { year: "2020", event: "STEMbee Founded", description: "Started with a vision to democratize coding education", emoji: "🌱" },
  { year: "2021", event: "1,000 Students", description: "Reached our first thousand happy learners", emoji: "🎉" },
  { year: "2022", event: "Course Advancement", description: "Launched advanced courses for all age groups", emoji: "📚" },
  { year: "2023", event: "Global Expansion", description: "Extended our buzz to 15+ countries", emoji: "🌍" },
  { year: "2024", event: "10,000+ Classes", description: "Celebrated over 10,000 successful coding sessions", emoji: "🚀" },
];

const VALUES = [
  { icon: Heart, title: "Passion for Learning", description: "We believe every person has the potential to code and create amazing things.", emoji: "❤️" },
  { icon: Users, title: "Community First", description: "Our buzzing community supports each other through every coding challenge.", emoji: "🐝" },
  { icon: Target, title: "Excellence in Teaching", description: "We maintain the highest standards in curriculum and instruction quality.", emoji: "🎯" },
  { icon: Award, title: "Real-World Impact", description: "Our graduates go on to build products that make a difference in the world.", emoji: "🏆" },
];

const STATS = [
  { value: "10,000+", label: "Students Taught", icon: Users, emoji: "👨‍🎓" },
  { value: "15+", label: "Countries", icon: Globe, emoji: "🌍" },
  { value: "10,000+", label: "Classes Delivered", icon: BookOpen, emoji: "📖" },
  { value: "4.8★", label: "Google Rating", icon: Trophy, emoji: "⭐" },
];

/* ─────────────────────────────────────────────────
   Social Link Component
   ───────────────────────────────────────────────── */
const SocialLink = ({ href, icon: Icon, bgColor }: { href?: string; icon: any; bgColor: string }) => {
  if (!href) return null;
  return (
    <a
      href={href}
      className={`w-8 h-8 ${bgColor} rounded-full flex items-center justify-center text-white 
        hover:scale-110 hover:-translate-y-0.5 transition-all duration-200 shadow-sm`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <Icon className="w-3.5 h-3.5" />
    </a>
  );
};

/* ─────────────────────────────────────────────────
   Component
   ───────────────────────────────────────────────── */
const AboutUs = () => {
  const heroSection = useRevealOnScroll(0.1);
  const missionSection = useRevealOnScroll(0.12);
  const statsSection = useRevealOnScroll(0.12);
  const valuesSection = useRevealOnScroll(0.1);
  const teamSection = useRevealOnScroll(0.08);
  const timelineSection = useRevealOnScroll(0.1);
  const ctaSection = useRevealOnScroll(0.15);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">

      {/* Decorative background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden>
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-amber-200/20 to-orange-100/10 blur-3xl" />
        <div className="absolute top-1/3 -right-60 w-[400px] h-[400px] rounded-full bg-gradient-to-tr from-sky-100/15 to-teal-100/10 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 w-[500px] h-[500px] rounded-full bg-gradient-to-br from-violet-100/10 to-pink-100/10 blur-3xl" />
      </div>

      <Navigation />

      {/* ═══════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={heroSection.ref}
        className="relative bg-section-warm py-16 sm:py-20 lg:py-24 overflow-hidden"
      >
        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 text-center
          transition-all duration-700 ease-out
          ${heroSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          <span className="pill-brand mb-4 inline-flex hover-wiggle cursor-default">
            <Sparkles className="w-3.5 h-3.5 mr-1" />
            About Us
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-[3.4rem] font-extrabold text-gray-900 leading-tight tracking-tight mb-5">
            About{' '}
            <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent animate-gradient-text">
              STEMbee
            </span>
          </h1>

          <p className="text-base sm:text-lg lg:text-xl text-gray-500 max-w-2xl mx-auto mb-8 leading-relaxed">
            We're on a mission to make coding education accessible, engaging, and effective for learners of all ages.
            Join our buzzing community and discover the joy of programming!
          </p>

          {/* Animated bee */}
          <span className="inline-block text-5xl animate-gentle-float" aria-hidden>🐝</span>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          MISSION STATEMENT
          ═══════════════════════════════════════════ */}
      <section
        ref={missionSection.ref}
        className="relative bg-section-light section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-8 transition-all duration-700 ease-out
            ${missionSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">🎯 Our Mission</span>
          </div>

          <div className={`max-w-3xl mx-auto transition-all duration-700 delay-200 ease-out
            ${missionSection.isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-6 scale-95'}`}>
            <div className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-8 sm:p-10 lg:p-12 shadow-2xl overflow-hidden">
              {/* Decorative accents */}
              <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-3xl" aria-hidden />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl" aria-hidden />
              <span className="absolute top-4 right-4 text-3xl opacity-20 animate-gentle-float" aria-hidden>🐝</span>

              <blockquote className="relative z-10 text-lg sm:text-xl lg:text-2xl text-gray-200 leading-relaxed font-medium text-center italic">
                "To create a world where everyone, regardless of age or background, can learn to code in a fun,
                supportive, and gamified environment. We believe that coding is not just about programming—it's
                about problem-solving, creativity, and building the future."
              </blockquote>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          STATS BAR
          ═══════════════════════════════════════════ */}
      <section
        ref={statsSection.ref}
        className="relative bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 py-10 sm:py-14"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
            {STATS.map((stat, i) => (
              <div
                key={i}
                className={`text-center text-white
                  transition-all duration-600 ease-out
                  ${statsSection.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: statsSection.isVisible ? `${i * 120}ms` : '0ms' }}
              >
                <span className="text-2xl mb-2 block" aria-hidden>{stat.emoji}</span>
                <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold mb-1">{stat.value}</p>
                <p className="text-sm sm:text-base font-medium text-white/80">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          VALUES SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={valuesSection.ref}
        className="relative bg-section-light section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${valuesSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">🌟 Our Values</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              The Principles That Guide Us
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              Everything we do is guided by these core beliefs
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {VALUES.map((value, index) => (
              <div
                key={index}
                className={`card-premium card-playful p-6 sm:p-8 flex flex-col items-center text-center group
                  ${valuesSection.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: valuesSection.isVisible ? `${index * 120}ms` : '0ms' }}
              >
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center mb-5 hover-wiggle cursor-default group-hover:from-amber-200 group-hover:to-orange-100 transition-all duration-300">
                  <value.icon className="w-7 h-7 text-amber-600" />
                  <span className="absolute -top-2 -right-2 text-lg" aria-hidden>{value.emoji}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{value.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TEAM SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={teamSection.ref}
        className="relative bg-section-warm section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${teamSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">👩‍🏫 Our Team</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              Meet the Brilliant Minds
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              Passionate educators who make coding fun and accessible
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {TEAM_MEMBERS.map((member, index) => (
              <Card
                key={index}
                className={`card-premium card-playful overflow-hidden group
                  ${teamSection.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: teamSection.isVisible ? `${index * 100}ms` : '0ms' }}
              >
                <CardContent className="p-6 sm:p-8 text-center relative">
                  {/* Emoji accent */}
                  <span className="absolute top-3 right-3 text-2xl opacity-60 group-hover:opacity-100 group-hover:scale-125 transition-all duration-300 hover-wiggle cursor-default" aria-hidden>
                    {member.emoji}
                  </span>

                  {/* Avatar */}
                  <div className="relative inline-block mb-5">
                    <div className="w-24 h-24 rounded-full overflow-hidden border-3 border-amber-200 shadow-lg group-hover:shadow-xl transition-all duration-300 animate-rainbow-border">
                      <img
                        src={member.avatar}
                        alt={member.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    </div>
                  </div>

                  {/* Info */}
                  <h3 className="text-xl font-bold text-gray-900 mb-1 group-hover:text-amber-600 transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-amber-600 font-semibold text-sm mb-3">{member.role}</p>
                  <p className="text-sm text-gray-500 leading-relaxed mb-4">{member.bio}</p>

                  {/* Specialties */}
                  <div className="flex flex-wrap justify-center gap-2 mb-4">
                    {member.specialties.map((specialty, idx) => (
                      <span
                        key={idx}
                        className="pill-brand text-xs"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>

                  {/* Social Links — only rendered if available */}
                  <div className="flex justify-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                    <SocialLink href={member.social.linkedin} icon={Linkedin} bgColor="bg-blue-600" />
                    <SocialLink href={(member.social as any).twitter} icon={Twitter} bgColor="bg-sky-500" />
                    <SocialLink href={(member.social as any).github} icon={Github} bgColor="bg-gray-800" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TIMELINE / OUR JOURNEY
          ═══════════════════════════════════════════ */}
      <section
        ref={timelineSection.ref}
        className="relative bg-section-light section-padding overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${timelineSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">📅 Our Journey</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              Key Milestones
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              The STEMbee story, one milestone at a time
            </p>
          </div>

          {/* Timeline */}
          <div className="max-w-3xl mx-auto relative">
            {/* Vertical connector line */}
            <div className="absolute left-8 sm:left-10 top-0 bottom-0 w-0.5 bg-gradient-to-b from-amber-300 via-orange-300 to-rose-300 z-0" />

            <div className="space-y-6 sm:space-y-8">
              {MILESTONES.map((milestone, index) => (
                <div
                  key={index}
                  className={`relative flex items-start gap-5 sm:gap-6
                    ${timelineSection.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                  style={{ animationDelay: timelineSection.isVisible ? `${index * 150}ms` : '0ms' }}
                >
                  {/* Year circle */}
                  <div className="relative z-10 flex-shrink-0">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex flex-col items-center justify-center shadow-lg shadow-amber-200/50 hover-wiggle cursor-default">
                      <span className="text-white text-xs sm:text-sm font-extrabold">{milestone.year}</span>
                      <span className="text-lg" aria-hidden>{milestone.emoji}</span>
                    </div>
                  </div>

                  {/* Content card */}
                  <div className="card-premium card-playful flex-1 p-5 sm:p-6">
                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-1">{milestone.event}</h3>
                    <p className="text-sm text-gray-500 leading-relaxed">{milestone.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          CTA SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={ctaSection.ref}
        className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 section-padding overflow-hidden"
      >
        {/* Decorative */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl" />
          <span className="absolute top-[15%] left-[10%] text-3xl animate-gentle-float opacity-20">🐝</span>
          <span className="absolute bottom-[20%] right-[12%] text-3xl animate-gentle-float-delayed opacity-15">⭐</span>
        </div>

        <div className={`container mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center
          transition-all duration-700 ease-out
          ${ctaSection.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-sm font-medium mb-6 hover-wiggle cursor-default">
            <Rocket className="w-4 h-4" />
            Join the Hive
          </span>

          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 max-w-2xl mx-auto leading-tight">
            Ready to Join Our Hive? 🐝
          </h2>
          <p className="text-gray-400 text-base sm:text-lg mb-8 max-w-lg mx-auto">
            Whether you're a student, parent, or aspiring teacher, there's a place for you in our buzzing community!
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/book-trial">
              <Button
                size="lg"
                className="btn-brand-lg btn-bouncy group animate-glow-pulse"
              >
                🎯 Start Learning Today
                <ArrowRight className="w-5 h-5 ml-1.5 transition-transform group-hover:translate-x-1.5" />
              </Button>
            </Link>
            <Link to="/services">
              <Button
                size="lg"
                variant="outline"
                className="btn-bouncy rounded-2xl px-8 py-4 text-base sm:text-lg font-bold border-2 border-white/20 text-white hover:bg-white/10 transition-all"
              >
                Our Services
              </Button>
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AboutUs;

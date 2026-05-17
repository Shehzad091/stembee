// eslint-disable react/style-prop-object
import { useState, useEffect, useRef } from 'react';
import {
  GraduationCap, Clock, Book, BookOpen, Users, Award, Sparkles,
  ArrowRight, CheckCircle, Zap, Shield, TrendingUp, Star,
  Calendar, Lightbulb, Rocket, Play, Code, Cpu, BrainCircuit
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import React from "react";

/* ─────────────────────────────────────────────────
   Intersection Observer hook for scroll animations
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
   Animated counter hook — counts up when visible
   ───────────────────────────────────────────────── */
function useCountUp(target: number, isVisible: boolean, duration = 1500) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, [isVisible, target, duration]);

  return count;
}

/* ─────────────────────────────────────────────────
   Floating decoration component
   ───────────────────────────────────────────────── */
const FloatingDecorations = () => (
  <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10" aria-hidden>
    {/* Gradient blobs */}
    <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-amber-200/25 to-orange-100/15 blur-3xl" />
    <div className="absolute top-1/2 -left-60 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-sky-100/20 to-teal-100/10 blur-3xl" />
    <div className="absolute -bottom-40 right-1/3 w-[400px] h-[400px] rounded-full bg-gradient-to-br from-violet-100/15 to-pink-100/10 blur-3xl" />

    {/* Floating icons — playful and kid-friendly */}
    <div className="absolute top-[15%] left-[8%] animate-gentle-float opacity-[0.08]">
      <Code className="w-12 h-12 text-amber-500" />
    </div>
    <div className="absolute top-[35%] right-[5%] animate-gentle-float-delayed opacity-[0.08]">
      <BrainCircuit className="w-14 h-14 text-orange-500" />
    </div>
    <div className="absolute top-[60%] left-[3%] animate-gentle-float-slow opacity-[0.06]">
      <Cpu className="w-10 h-10 text-sky-500" />
    </div>
    <div className="absolute top-[80%] right-[10%] animate-gentle-float opacity-[0.07]">
      <Rocket className="w-11 h-11 text-violet-500" />
    </div>
    <div className="absolute top-[45%] left-[85%] animate-gentle-float-delayed opacity-[0.06]">
      <Sparkles className="w-9 h-9 text-amber-400" />
    </div>

    {/* Small floating dots */}
    {[
      { top: '20%', left: '15%', size: 'w-2 h-2', color: 'bg-amber-400', delay: '0s' },
      { top: '40%', left: '90%', size: 'w-3 h-3', color: 'bg-orange-300', delay: '2s' },
      { top: '70%', left: '12%', size: 'w-2.5 h-2.5', color: 'bg-sky-300', delay: '4s' },
      { top: '55%', left: '80%', size: 'w-2 h-2', color: 'bg-violet-300', delay: '1s' },
      { top: '85%', left: '25%', size: 'w-3 h-3', color: 'bg-emerald-300', delay: '3s' },
    ].map((dot, i) => (
      <div
        key={i}
        className={`absolute ${dot.size} ${dot.color} rounded-full opacity-20 animate-gentle-float`}
        style={{ top: dot.top, left: dot.left, animationDelay: dot.delay }}
      />
    ))}
  </div>
);

/* ─────────────────────────────────────────────────
   Data
   ───────────────────────────────────────────────── */
const COURSES = [
  {
    title: "Beginner Bee",
    description: "Perfect for coding newcomers using Scratch",
    image: "/images/Scratch.jpg",
    link: "/courses/beginner-bee",
    ages: "Ages 6–10",
    grades: "Grades 2–7",
    duration: "4–5 months",
    lessons: "32 Lessons",
    activities: "50+ Activities",
    outcome: "Kids will learn logic building and creativity using fun Scratch projects.",
    accent: "from-amber-400 to-orange-400",
    accentLight: "bg-amber-50",
    badge: "bg-amber-500",
    emoji: "🐝",
  },
  {
    title: "Junior Coder",
    description: "Advanced Scratch with AI and Machine Learning",
    image: "/images/ai.jpg",
    link: "/courses/junior-coder",
    ages: "Ages 8–10",
    grades: "Grades 3–8",
    duration: "4–5 months",
    lessons: "32 Lessons",
    activities: "50+ Activities",
    outcome: "Students explore AI basics through Scratch-based interactive activities.",
    accent: "from-rose-400 to-orange-400",
    accentLight: "bg-rose-50",
    badge: "bg-rose-500",
    emoji: "🤖",
  },
  {
    title: "Pro Coder",
    description: "Learn Python using visual Edublock environment",
    image: "/images/edu.jpg",
    link: "/courses/pro-coder",
    ages: "Ages 8–12",
    grades: "Grades 5–7",
    duration: "4–5 months",
    lessons: "32 Lessons",
    activities: "50+ Activities",
    outcome: "Learn Python concepts visually and prepare for text-based programming.",
    accent: "from-sky-400 to-indigo-400",
    accentLight: "bg-sky-50",
    badge: "bg-sky-500",
    emoji: "🧩",
  },
  {
    title: "Master Builder",
    description: "Master Python with text-based coding",
    image: "/images/python.jpg",
    link: "/courses/master-builder",
    ages: "Ages 10–14",
    grades: "Grades 6–10",
    duration: "4–5 months",
    lessons: "32 Lessons",
    activities: "50+ Activities",
    outcome: "Gain real coding experience and build complete Python-based apps.",
    accent: "from-emerald-400 to-teal-400",
    accentLight: "bg-emerald-50",
    badge: "bg-emerald-500",
    emoji: "🐍",
  },
  {
    title: "Explorer Dev",
    description: "Build websites using HTML and CSS",
    image: "/images/web.jpg",
    link: "/courses/explorer-dev",
    ages: "Ages 12+",
    grades: "Grades 6–12",
    duration: "4–5 months",
    lessons: "32 Lessons",
    activities: "50+ Activities",
    outcome: "Students create and publish their first websites using real developer tools.",
    accent: "from-violet-400 to-purple-400",
    accentLight: "bg-violet-50",
    badge: "bg-violet-500",
    emoji: "🌐",
  },
];

const BENEFITS = [
  { icon: Users, title: "Personalized Attention", desc: "Interactive 1:1 or small group sessions with expert instructors.", emoji: "👩‍🏫" },
  { icon: BookOpen, title: "Fun & Engaging Curriculum", desc: "Gamified learning with points, badges, and fun challenges.", emoji: "🎮" },
  { icon: Award, title: "Real-World Certificates", desc: "Industry-recognized certificates to build their college-ready portfolio.", emoji: "🏆" },
  { icon: Sparkles, title: "Vetted Expert Mentors", desc: "Learn from experienced and background-checked coding professionals.", emoji: "⭐" },
];

const STEPS = [
  {
    icon: Calendar,
    title: "Book Your FREE Trial",
    text: "Pick a slot that works best for your family.",
    step: "01",
    emoji: "📅",
  },
  {
    icon: Lightbulb,
    title: "Attend Live Assessment",
    text: "Our expert will determine the ideal course for your child's level.",
    step: "02",
    emoji: "💡",
  },
  {
    icon: Rocket,
    title: "Launch Your Journey!",
    text: "Join the hive and begin building your future skills.",
    step: "03",
    emoji: "🚀",
  },
];

const TESTIMONIALS = [
  {
    name: "Khawar Rehman",
    role: "Parent of Mutahir, 12",
    content: "My son went from knowing nothing about coding to building his own games in just 3 months! The bee theme makes learning so fun.",
    rating: 5,
    avatar: "/testimonials/khawar.jpg",
  },
  {
    name: "Aleena Jamal",
    role: "Parent of Khalil, 10",
    content: "STEMbee is the most trustable institute to start programming and AI. My kid learns in a fun way!",
    rating: 4,
    avatar: "/testimonials/khalil.jpg",
  },
  {
    name: "Mustehsan Ali",
    role: "Parent of Sidra, 9",
    content: "Sidra looks forward to her coding classes every week. She's learned so much and gained confidence in problem-solving!",
    rating: 5,
    avatar: "/testimonials/Saleha.jpg",
  },
];

/* ─────────────────────────────────────────────────
   Component
   ───────────────────────────────────────────────── */
const Index = () => {
  // Scroll-reveal refs for each section
  const hero = useRevealOnScroll(0.1);
  const courses = useRevealOnScroll(0.08);
  const howItWorks = useRevealOnScroll(0.12);
  const whyUs = useRevealOnScroll(0.12);
  const testimonials = useRevealOnScroll(0.1);
  const finalCta = useRevealOnScroll(0.15);

  // Animated counters for hero stats
  const countryCount = useCountUp(10, hero.isVisible, 1200);
  const studentCount = useCountUp(10000, hero.isVisible, 2000);

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">

      <FloatingDecorations />
      <Navigation />

      {/* ═══════════════════════════════════════════
          HERO SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={hero.ref}
        className={`relative container mx-auto px-4 sm:px-6 lg:px-10 pt-8 pb-12 lg:pt-14 lg:pb-20
          transition-all duration-700 ease-out
          ${hero.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
      >
        {/* Soft radial glow behind hero */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80%] h-[80%] rounded-full bg-gradient-to-br from-amber-100/40 via-orange-50/20 to-transparent blur-3xl" />
        </div>

        <div className="relative z-10 grid lg:grid-cols-2 gap-8 lg:gap-14 items-center">
          {/* LEFT — Copy */}
          <div className="space-y-5 text-center lg:text-left">
            {/* Pill badge */}
            <div className={`inline-flex items-center gap-2 pill-brand transition-all duration-500 delay-200
              ${hero.isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-4'}`}>
              <Sparkles className="w-3.5 h-3.5 hover-wiggle" />
              <span>Trusted by 10,000+ students worldwide</span>
            </div>

            <h1 className={`text-3xl sm:text-4xl md:text-5xl lg:text-[3.4rem] font-extrabold text-gray-900 leading-[1.12] tracking-tight
              transition-all duration-700 delay-300
              ${hero.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              Empowering Kids with
              <span className="block bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 bg-clip-text text-transparent mt-1 animate-gradient-text">
                Coding, AI & Robotics
              </span>
            </h1>

            {/* Value props — staggered entrance */}
            <div className="space-y-2.5 pt-1">
              {[
                { icon: Zap, text: "Explore coding through live 1:1 lessons", emoji: "⚡" },
                { icon: Shield, text: "Learn AI & robotics with vetted experts", emoji: "🛡️" },
                { icon: TrendingUp, text: "Build confidence with real-world projects", emoji: "📈" },
              ].map((item, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2.5 text-[0.95rem] text-gray-600 justify-center lg:justify-start
                    transition-all duration-500
                    ${hero.isVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-6'}`}
                  style={{ transitionDelay: hero.isVisible ? `${400 + i * 100}ms` : '0ms' }}
                >
                  <span className="flex-shrink-0 w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center hover-wiggle cursor-default">
                    <item.icon className="w-4 h-4 text-amber-600" />
                  </span>
                  {item.text}
                </div>
              ))}
            </div>

            {/* CTA — bouncy buttons */}
            <div className={`flex flex-col sm:flex-row gap-3 justify-center lg:justify-start pt-3
              transition-all duration-700 delay-700
              ${hero.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <Link to="/book-trial">
                <Button
                  size="lg"
                  className="btn-brand-lg btn-bouncy group"
                >
                  🎯 Try a FREE Class
                  <ArrowRight className="w-5 h-5 ml-1 transition-transform group-hover:translate-x-1.5" />
                </Button>
              </Link>
              <Link to="/courses">
                <Button
                  size="lg"
                  variant="outline"
                  className="btn-brand-outline btn-bouncy text-base sm:text-lg px-6 py-3 sm:px-8 sm:py-4 rounded-2xl"
                >
                  <Play className="w-4 h-4 mr-1.5" />
                  View Courses
                </Button>
              </Link>
            </div>

            {/* Social proof strip — animated counters */}
            <div className={`flex flex-wrap items-center gap-5 sm:gap-8 pt-4 justify-center lg:justify-start
              transition-all duration-700 delay-[900ms]
              ${hero.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
              <div className="text-left">
                <p className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {countryCount}+
                </p>
                <p className="text-xs text-gray-500 font-medium">Countries</p>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div className="text-left">
                <p className="text-xl sm:text-2xl font-extrabold text-gray-900">
                  {studentCount.toLocaleString()}+
                </p>
                <p className="text-xs text-gray-500 font-medium">Students</p>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div className="text-left">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-gray-900 flex gap-px">
                    <span className="text-[#4285F4]">G</span>
                    <span className="text-[#EA4335]">o</span>
                    <span className="text-[#FBBC05]">o</span>
                    <span className="text-[#4285F4]">g</span>
                    <span className="text-[#34A853]">l</span>
                    <span className="text-[#EA4335]">e</span>
                  </span>
                  <span className="text-amber-400 text-sm">★★★★★</span>
                </div>
                <p className="text-xs text-gray-500 font-medium">4.8 / 5.0 Rating</p>
              </div>
            </div>
          </div>

          {/* RIGHT — Hero Image with playful float */}
          <div className={`flex justify-center lg:justify-end items-center relative
            transition-all duration-1000 delay-300
            ${hero.isVisible ? 'opacity-100 translate-x-0 scale-100' : 'opacity-0 translate-x-8 scale-95'}`}>
            <div className="absolute w-[90%] h-[90%] bg-gradient-to-tr from-amber-200/30 to-orange-100/20 rounded-3xl blur-2xl -z-10 animate-gentle-float-slow" />
            <img
              src="/images/hero.png"
              alt="Kids learning coding"
              className="relative z-10 w-full max-w-[500px] drop-shadow-xl rounded-2xl object-contain animate-subtle-float"
            />
            {/* Floating emoji decorations around hero image */}
            <span className="absolute top-4 right-4 text-3xl animate-gentle-float opacity-80 hidden lg:block" aria-hidden>🐝</span>
            <span className="absolute bottom-8 left-2 text-2xl animate-gentle-float-delayed opacity-70 hidden lg:block" aria-hidden>💻</span>
            <span className="absolute top-1/2 -right-4 text-2xl animate-gentle-float-slow opacity-60 hidden lg:block" aria-hidden>⚡</span>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          COURSES SECTION
          ═══════════════════════════════════════════ */}
      <section
        ref={courses.ref}
        id="courses"
        className="relative bg-section-warm section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${courses.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">🎓 Our Programs</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              Choose Your Child's Coding Adventure
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-2xl mx-auto">
              Structured pathways designed to take your child from beginner to confident coder
            </p>
          </div>

          {/* Course Grid — playful card entrances */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {COURSES.map((course, index) => (
              <Card
                key={index}
                className={`card-premium card-playful flex flex-col justify-between group cursor-pointer
                  ${courses.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: courses.isVisible ? `${index * 120}ms` : '0ms' }}
              >
                {/* Age Badge */}
                <div className={`absolute top-3 right-3 ${course.badge} text-white text-xs font-bold py-1 px-3 rounded-full shadow-sm z-20`}>
                  {course.ages}
                </div>

                {/* Course emoji tag */}
                <span className="absolute top-3 left-3 text-2xl z-20 hover-wiggle cursor-default drop-shadow-sm">
                  {course.emoji}
                </span>

                {/* Image */}
                <div className="relative w-full h-44 sm:h-48 overflow-hidden rounded-t-2xl">
                  <img
                    src={course.image}
                    alt={course.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
                </div>

                <div className="flex flex-col flex-grow p-5 sm:p-6">
                  <CardTitle className="text-lg sm:text-xl font-bold text-gray-900 group-hover:text-amber-600 transition-colors mb-1">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-500 mb-4">
                    {course.description}
                  </CardDescription>

                  {/* Meta grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-sm text-gray-600 mb-4">
                    {[
                      { Icon: GraduationCap, label: course.grades },
                      { Icon: Book, label: course.lessons },
                      { Icon: Clock, label: course.duration },
                      { Icon: Star, label: course.activities },
                    ].map(({ Icon, label }, i) => (
                      <div key={i} className="flex items-center gap-2 hover-buzz">
                        <Icon className="w-4 h-4 text-amber-500 flex-shrink-0" />
                        <span className="text-xs font-medium">{label}</span>
                      </div>
                    ))}
                  </div>

                  {/* Outcome */}
                  <p className="text-xs text-gray-500 leading-relaxed mb-5 flex-grow">
                    {course.outcome}
                  </p>

                  <Link to={course.link} className="mt-auto">
                    <Button className={`w-full bg-gradient-to-r ${course.accent} text-white font-bold text-sm py-2.5 rounded-xl
                      btn-bouncy shadow-sm hover:shadow-md`}>
                      Explore Curriculum
                      <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          HOW IT WORKS — with animated connectors
          ═══════════════════════════════════════════ */}
      <section
        ref={howItWorks.ref}
        className="relative bg-section-light section-padding overflow-hidden"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          {/* Header */}
          <div className={`text-center mb-12 sm:mb-16 transition-all duration-700 ease-out
            ${howItWorks.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">🛠️ Simple Process</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              How It Works
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              Three easy steps to kickstart your child's coding journey
            </p>
          </div>

          {/* Steps with animated connectors */}
          <div className="relative flex flex-col md:flex-row items-stretch justify-center gap-8 md:gap-6 lg:gap-10 max-w-4xl mx-auto">
            {/* Animated connecting line with pulsing dots (desktop) */}
            <div className="hidden md:flex absolute top-[60px] left-[20%] right-[20%] items-center z-0">
              <div className="flex-1 flex items-center gap-1">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="flex-1 h-0.5 rounded-full bg-amber-300 animate-dot-pulse"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>

            {STEPS.map((step, i) => (
              <div
                key={i}
                className={`relative flex-1 flex flex-col items-center text-center z-10
                  ${howItWorks.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: howItWorks.isVisible ? `${i * 200}ms` : '0ms' }}
              >
                {/* Step icon with playful hover */}
                <div className="relative mb-5 group">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-lg shadow-amber-200/50 hover-wiggle cursor-default transition-shadow duration-300 group-hover:shadow-xl group-hover:shadow-amber-300/40">
                    <step.icon className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                  </div>
                  {/* Step number badge */}
                  <span className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gray-900 text-white text-xs font-bold flex items-center justify-center">
                    {step.step}
                  </span>
                  {/* Floating emoji */}
                  <span className="absolute -bottom-1 -left-2 text-xl animate-gentle-float" aria-hidden>
                    {step.emoji}
                  </span>
                </div>

                <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-500 max-w-[220px]">
                  {step.text}
                </p>

                {/* Vertical connector (mobile only) */}
                {i < STEPS.length - 1 && (
                  <div className="md:hidden flex flex-col items-center gap-1 my-4">
                    {[0, 1, 2].map(j => (
                      <div
                        key={j}
                        className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-dot-pulse"
                        style={{ animationDelay: `${j * 0.3}s` }}
                      />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* CTA under steps */}
          <div className={`text-center mt-12 transition-all duration-700 delay-500
            ${howItWorks.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <Link to="/book-trial">
              <Button className="btn-brand btn-bouncy">
                📅 Book Your Trial Now
                <ArrowRight className="w-4 h-4 ml-1.5 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          WHY STEMBEE — with playful benefit cards
          ═══════════════════════════════════════════ */}
      <section
        ref={whyUs.ref}
        id="about"
        className="relative bg-section-warm section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${whyUs.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">🌟 Why Us</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              Why Choose STEMbee?
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              Everything your child needs to thrive in the digital age
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {BENEFITS.map((b, idx) => (
              <div
                key={idx}
                className={`card-premium card-playful p-6 sm:p-8 flex flex-col items-center text-center group
                  ${whyUs.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: whyUs.isVisible ? `${idx * 120}ms` : '0ms' }}
              >
                {/* Icon with emoji overlay */}
                <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-100 to-orange-50 flex items-center justify-center mb-5 hover-wiggle cursor-default group-hover:from-amber-200 group-hover:to-orange-100 transition-all duration-300">
                  <b.icon className="w-7 h-7 text-amber-600" />
                  <span className="absolute -top-2 -right-2 text-lg" aria-hidden>{b.emoji}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{b.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          TESTIMONIALS
          ═══════════════════════════════════════════ */}
      <section
        ref={testimonials.ref}
        className="relative bg-section-light section-padding"
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ease-out
            ${testimonials.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
            <span className="pill-brand mb-3 inline-flex hover-wiggle cursor-default">💬 Testimonials</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 mb-3">
              What Our Community Says
            </h2>
            <p className="text-base sm:text-lg text-gray-500 max-w-xl mx-auto">
              Real stories from real families who've joined the STEMbee hive
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {TESTIMONIALS.map((t, index) => (
              <Card
                key={index}
                className={`card-premium card-playful p-0
                  ${testimonials.isVisible ? 'animate-bouncy-pop' : 'opacity-0'}`}
                style={{ animationDelay: testimonials.isVisible ? `${index * 150}ms` : '0ms' }}
              >
                <CardContent className="p-6 sm:p-8">
                  {/* Stars with hover effect */}
                  <div className="flex gap-0.5 mb-4">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 transition-transform duration-200 hover:scale-125 cursor-default
                          ${i < t.rating ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'}`}
                      />
                    ))}
                  </div>

                  {/* Quote */}
                  <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-6">
                    "{t.content}"
                  </p>

                  {/* Author */}
                  <div className="flex items-center gap-3 pt-4 border-t border-gray-100">
                    <div className="w-11 h-11 rounded-full overflow-hidden border-2 border-amber-200 flex-shrink-0 animate-rainbow-border">
                      <img
                        src={t.avatar}
                        alt={t.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-gray-900">{t.name}</h4>
                      <p className="text-xs text-gray-500">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className={`text-center mt-10 transition-all duration-700 delay-500 ease-out
            ${testimonials.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
            <Link to="/testimonials">
              <Button variant="outline" className="btn-brand-outline btn-bouncy">
                📖 Read More Stories
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════
          FINAL CTA — with floating icons
          ═══════════════════════════════════════════ */}
      <section
        ref={finalCta.ref}
        className="relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 section-padding overflow-hidden"
      >
        {/* Decorative accents */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden>
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl" />
          {/* Floating tech emojis in dark CTA */}
          <span className="absolute top-[15%] left-[10%] text-3xl animate-gentle-float opacity-20">🐝</span>
          <span className="absolute top-[25%] right-[15%] text-2xl animate-gentle-float-delayed opacity-15">💡</span>
          <span className="absolute bottom-[20%] left-[20%] text-2xl animate-gentle-float-slow opacity-15">⭐</span>
          <span className="absolute bottom-[30%] right-[8%] text-3xl animate-gentle-float opacity-20">🚀</span>
        </div>

        <div className={`container mx-auto px-4 relative z-10 text-center
          transition-all duration-700 ease-out
          ${finalCta.isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 text-amber-300 text-sm font-medium mb-6 hover-wiggle cursor-default">
            <Rocket className="w-4 h-4" />
            Start Today — It's Free
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white mb-4 max-w-2xl mx-auto leading-tight">
            Ready to Build Your Child's Future? 🚀
          </h2>
          <p className="text-gray-400 text-base sm:text-lg mb-8 max-w-lg mx-auto">
            Join thousands of families already transforming their children's future with coding skills.
          </p>
          <Link to="/book-trial">
            <Button
              size="lg"
              className="btn-brand-lg btn-bouncy text-lg sm:text-xl px-10 sm:px-14 py-5 sm:py-6 group animate-glow-pulse"
            >
              ✅ Book Your FREE Trial Now
              <ArrowRight className="w-5 h-5 ml-2 transition-transform group-hover:translate-x-1.5" />
            </Button>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Brain,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Lightbulb,
  Target,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkshopRegistrationForm from "@/components/WorkshopRegistrationForm";

const AiKidsWorkshop = () => {
  const prefersReducedMotion = useReducedMotion();
  const revealProps = prefersReducedMotion
    ? {}
    : {
        initial: { opacity: 0, y: 24 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.55, ease: "easeOut" as const },
      };
  useEffect(() => {
    const previousTitle = document.title;
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const previousDescription = description?.content;

    document.title = "AI & Machine Learning for Kids | STEMbee";
    if (description) {
      description.content =
        "Join STEMbee’s free online AI and machine learning workshop for kids ages 8–14 on Saturday, 24 October 2026.";
    }

    return () => {
      document.title = previousTitle;
      if (description && previousDescription) description.content = previousDescription;
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50">
      <Navigation />

      <main>
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-4 py-8 text-white sm:py-20">
          <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full bg-white/10 sm:h-72 sm:w-72" />
          <div className="absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-yellow-200/20 sm:-bottom-32 sm:h-80 sm:w-80" />
          <div className="container relative mx-auto max-w-6xl">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: "easeOut" }}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-semibold sm:px-4 sm:py-2 sm:text-sm">
                <Brain className="h-4 w-4 shrink-0" />
                A free online workshop for curious students
              </span>
              <h1 className="mt-4 max-w-3xl text-3xl font-black leading-tight sm:mt-6 sm:text-5xl lg:text-6xl">
                AI &amp; Machine Learning <span className="text-yellow-200">for Kids</span>
              </h1>
              <p className="mt-3 max-w-2xl text-base text-orange-50 sm:mt-5 sm:text-xl">
                A friendly introduction to artificial intelligence and machine learning,
                created for young learners. No previous coding experience is required.
              </p>
              <div className="mt-5 flex flex-wrap gap-2 sm:mt-8 sm:gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold sm:px-4 sm:py-3 sm:text-base">
                  <CalendarDays className="h-4 w-4 shrink-0 text-yellow-200 sm:h-5 sm:w-5" />
                  Saturday, 24 October 2026
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-3 py-2 text-sm font-semibold sm:px-4 sm:py-3 sm:text-base">
                  <Clock3 className="h-4 w-4 shrink-0 text-yellow-200 sm:h-5 sm:w-5" />
                  2:00–3:00 PM PKT
                </div>
              </div>
              <p className="mt-3 text-xs text-orange-50 sm:mt-5 sm:text-sm">
                Online · Ages 8–14 · Limited to 5 students · Completely free
              </p>
            </motion.div>
          </div>
        </section>

        <section className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
          <motion.div
            {...revealProps}
            className="rounded-3xl border border-orange-100 bg-white p-5 shadow-xl shadow-orange-950/5 sm:p-8"
          >
            <WorkshopRegistrationForm slug="ai-ml-workshop-for-kids" />
          </motion.div>
        </section>

        <section className="container mx-auto max-w-6xl px-4 pb-14 sm:pb-20">
          <motion.div {...revealProps} className="mb-8 text-center">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
              The learning journey
            </p>
            <h2 className="mt-2 text-3xl font-extrabold text-slate-900 sm:text-4xl">
              What students will learn
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600">
              A welcoming first look at how machines learn from information and how AI
              can be used thoughtfully.
            </p>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            <motion.article
              {...revealProps}
              className="rounded-3xl border border-orange-100 bg-white p-6 shadow-lg shadow-orange-950/5 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-orange-700">
                <Target className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-slate-900">Workshop objectives</h3>
              <ul className="mt-4 space-y-3 text-slate-600">
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                  Understand, in simple terms, what AI and machine learning mean.
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                  Discover how examples and data help a computer recognize patterns.
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
                  Explore where AI appears in everyday life and why responsible use matters.
                </li>
              </ul>
            </motion.article>

            <motion.article
              {...revealProps}
              className="rounded-3xl border border-amber-100 bg-gradient-to-br from-amber-50 to-white p-6 shadow-lg shadow-orange-950/5 sm:p-8"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
                <Lightbulb className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-2xl font-bold text-slate-900">Expected outcomes</h3>
              <ul className="mt-4 space-y-3 text-slate-600">
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  Describe a basic example of how a machine-learning system makes a prediction.
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  Identify examples of AI they may encounter in their daily lives.
                </li>
                <li className="flex gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  Leave with new questions, confidence, and curiosity about AI.
                </li>
              </ul>
            </motion.article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AiKidsWorkshop;

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Brain,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Lightbulb,
  LoaderCircle,
  Target,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

type RegistrationForm = {
  studentName: string;
  studentAge: string;
  studentClass: string;
  city: string;
  country: string;
  codingExperience: string;
  guardianName: string;
  guardianEmail: string;
  guardianPhone: string;
  guardianConsent: boolean;
};

const FORMSPREE_ENDPOINT = "https://formspree.io/f/maeewldq";
const WORKSHOP_START = new Date("2026-10-24T14:00:00+05:00");
const isRegistrationClosed = Date.now() >= WORKSHOP_START.getTime();

const initialForm: RegistrationForm = {
  studentName: "",
  studentAge: "",
  studentClass: "",
  city: "",
  country: "",
  codingExperience: "",
  guardianName: "",
  guardianEmail: "",
  guardianPhone: "",
  guardianConsent: false,
};

const inputClassName =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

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
  const [form, setForm] = useState<RegistrationForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isRegistered, setIsRegistered] = useState(false);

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

  const updateForm = <K extends keyof RegistrationForm>(
    field: K,
    value: RegistrationForm[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.guardianName,
          email: form.guardianEmail,
          phone: form.guardianPhone,
          student_name: form.studentName,
          student_age: Number(form.studentAge),
          student_class: form.studentClass,
          city: form.city,
          country: form.country,
          coding_experience: form.codingExperience,
          guardian_consent: form.guardianConsent ? "Yes" : "No",
          workshop: "AI & Machine Learning for Kids",
          workshop_date: "Saturday, 24 October 2026",
          workshop_time: "2:00–3:00 PM Pakistan Time",
          _replyto: form.guardianEmail,
          _subject: `New AI Kids Workshop registration: ${form.studentName}`,
        }),
      });

      if (!response.ok) {
        throw new Error("Formspree could not accept your registration. Please try again.");
      }

      setIsRegistered(true);
    } catch (error) {
      console.error("Workshop Formspree submission failed:", error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't submit your registration. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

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
            {isRegistered ? (
              <div className="py-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
                <h2 className="mt-4 text-2xl font-bold text-slate-900">Registration received!</h2>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
                  Thank you for registering. STEMbee will contact the parent or guardian
                  about the workshop and online joining details Via Emails.
                </p>
              </div>
            ) : isRegistrationClosed ? (
              <div className="py-8 text-center" role="status">
                <h2 className="text-2xl font-bold text-slate-900">Registration is closed</h2>
                <p className="mt-3 text-slate-600">
                  This workshop has started or ended. Thank you for your interest!
                </p>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-slate-900">Register for the workshop</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Fields marked with <span className="text-red-600">*</span> are required.
                </p>
                <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Student’s full name <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="name"
                        maxLength={100}
                        required
                        value={form.studentName}
                        onChange={(event) => updateForm("studentName", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Student’s age <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        type="number"
                        min={8}
                        max={14}
                        step={1}
                        required
                        value={form.studentAge}
                        onChange={(event) => updateForm("studentAge", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Class <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="off"
                        maxLength={50}
                        required
                        value={form.studentClass}
                        onChange={(event) => updateForm("studentClass", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      City <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="address-level2"
                        maxLength={100}
                        required
                        value={form.city}
                        onChange={(event) => updateForm("city", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Country <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="country-name"
                        maxLength={100}
                        required
                        value={form.country}
                        onChange={(event) => updateForm("country", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Coding experience <span className="text-red-600">*</span>
                      <select
                        className={inputClassName}
                        required
                        value={form.codingExperience}
                        onChange={(event) => updateForm("codingExperience", event.target.value)}
                      >
                        <option value="" disabled>Select coding experience</option>
                        <option value="No experience">No experience</option>
                        <option value="Basic Scratch Programming">Basic Scratch Programming</option>
                        <option value="Intermediate Scratch Programming">Intermediate Scratch Programming</option>
                        <option value="Python or another programming language">Python or another programming language</option>
                      </select>
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Parent/guardian name <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="name"
                        maxLength={100}
                        required
                        value={form.guardianName}
                        onChange={(event) => updateForm("guardianName", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Parent/guardian email <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        type="email"
                        autoComplete="email"
                        maxLength={254}
                        required
                        value={form.guardianEmail}
                        onChange={(event) => updateForm("guardianEmail", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700 sm:col-span-2">
                      Parent/guardian phone number <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        type="tel"
                        autoComplete="tel"
                        maxLength={30}
                        required
                        value={form.guardianPhone}
                        onChange={(event) => updateForm("guardianPhone", event.target.value)}
                      />
                    </label>
                  </div>

                  <label className="flex items-start gap-3 rounded-xl bg-orange-50 p-4 text-sm leading-relaxed text-slate-700">
                    <input
                      className="mt-1 h-4 w-4 shrink-0 accent-orange-600"
                      type="checkbox"
                      required
                      checked={form.guardianConsent}
                      onChange={(event) => updateForm("guardianConsent", event.target.checked)}
                    />
                    <span>
                      I am the parent or guardian and give permission for this student to
                      register for and attend the online workshop.{" "}
                      <span className="text-red-600">*</span>
                    </span>
                  </label>

                  {errorMessage && (
                    <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
                      {errorMessage}
                    </p>
                  )}

                  <Button
                    className="h-12 w-full bg-orange-600 text-base font-bold hover:bg-orange-700"
                    type="submit"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <LoaderCircle className="mr-2 h-5 w-5 animate-spin" />
                        Submitting registration...
                      </>
                    ) : (
                      "Submit registration"
                    )}
                  </Button>
                  <p className="text-center text-xs text-slate-500">
                    Registration details are sent to STEMbee. Places are limited to the
                    first 5 students; this limit is not automatically enforced.
                  </p>
                </form>
              </>
            )}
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

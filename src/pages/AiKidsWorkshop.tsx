import { useEffect, useState } from "react";
import {
  Brain,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Code2,
  LoaderCircle,
  Users,
  Video,
} from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

type RegistrationForm = {
  childName: string;
  childAge: string;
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
  childName: "",
  childAge: "",
  codingExperience: "",
  guardianName: "",
  guardianEmail: "",
  guardianPhone: "",
  guardianConsent: false,
};

const inputClassName =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

const AiKidsWorkshop = () => {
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
          child_name: form.childName,
          child_age: Number(form.childAge),
          coding_experience: form.codingExperience,
          guardian_consent: form.guardianConsent ? "Yes" : "No",
          workshop: "AI & Machine Learning for Kids",
          workshop_date: "Saturday, 24 October 2026",
          workshop_time: "2:00–3:00 PM Pakistan Time",
          _replyto: form.guardianEmail,
          _subject: `New AI Kids Workshop registration: ${form.childName}`,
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
        <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-4 py-16 text-white sm:py-20">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-yellow-200/20" />
          <div className="container relative mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-sm font-semibold">
                <Brain className="h-4 w-4" />
                A free online workshop for curious kids
              </span>
              <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight sm:text-5xl lg:text-6xl">
                AI &amp; Machine Learning <span className="text-yellow-200">for Kids</span>
              </h1>
              <p className="mt-5 max-w-2xl text-lg text-orange-50 sm:text-xl">
                A friendly introduction to artificial intelligence and machine learning,
                created for young learners. No previous coding experience is required.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 font-semibold">
                  <CalendarDays className="h-5 w-5 text-yellow-200" />
                  Saturday, 24 October 2026
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-3 font-semibold">
                  <Clock3 className="h-5 w-5 text-yellow-200" />
                  2:00–3:00 PM PKT
                </div>
              </div>
              <p className="mt-5 text-sm text-orange-50">
                Online · Ages 8–14 · Only 5 student places · Completely free
              </p>
            </div>

            <div className="rounded-3xl border border-white/30 bg-white/10 p-6 shadow-xl backdrop-blur-sm sm:p-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-5 text-slate-900">
                  <Video className="h-7 w-7 text-orange-500" />
                  <p className="mt-3 font-bold">Join online</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Joining details will be sent to the parent or guardian.
                  </p>
                </div>
                <div className="rounded-2xl bg-white p-5 text-slate-900">
                  <Code2 className="h-7 w-7 text-orange-500" />
                  <p className="mt-3 font-bold">All experience levels</p>
                  <p className="mt-1 text-sm text-slate-600">
                    Tell us what coding experience your child has.
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl bg-orange-950/20 p-5">
                  <div className="flex items-center gap-3">
                    <Users className="h-6 w-6 text-yellow-200" />
                    <p className="font-bold">Small group, just 5 students</p>
                  </div>
                  <p className="mt-2 text-sm text-orange-50">
                    Places are confirmed in the order registrations are received.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="container mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:py-16 lg:grid-cols-[0.85fr_1.15fr]">
          <aside className="space-y-6">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
                Save a place
              </p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                Register your child
              </h2>
              <p className="mt-3 leading-relaxed text-slate-600">
                A parent or guardian can complete this short form. We’ll use these details
                to manage the registration and share the online joining information.
              </p>
            </div>
            <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
              <h3 className="font-bold text-slate-900">Workshop details</h3>
              <dl className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Date</dt>
                  <dd className="text-right font-semibold text-slate-800">Saturday, 24 October 2026</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Time</dt>
                  <dd className="text-right font-semibold text-slate-800">2:00–3:00 PM Pakistan Time</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Age</dt>
                  <dd className="text-right font-semibold text-slate-800">8–14 years</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Fee</dt>
                  <dd className="text-right font-semibold text-green-700">Free</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-500">Places</dt>
                  <dd className="text-right font-semibold text-slate-800">First 5 students</dd>
                </div>
              </dl>
            </div>
          </aside>

          <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-lg sm:p-8">
            {isRegistered ? (
              <div className="py-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
                <h2 className="mt-4 text-2xl font-bold text-slate-900">Registration confirmed!</h2>
                <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
                  Your child has a place in the workshop. STEMbee will contact the
                  parent or guardian with online joining details before the session.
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
                <h2 className="text-xl font-bold text-slate-900">Student registration</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Fields marked with <span className="text-red-600">*</span> are required.
                </p>
                <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="block text-sm font-semibold text-slate-700">
                      Child’s full name <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        autoComplete="name"
                        maxLength={100}
                        required
                        value={form.childName}
                        onChange={(event) => updateForm("childName", event.target.value)}
                      />
                    </label>
                    <label className="block text-sm font-semibold text-slate-700">
                      Child’s age <span className="text-red-600">*</span>
                      <input
                        className={inputClassName}
                        type="number"
                        min={8}
                        max={14}
                        step={1}
                        required
                        value={form.childAge}
                        onChange={(event) => updateForm("childAge", event.target.value)}
                      />
                    </label>
                  </div>

                  <label className="block text-sm font-semibold text-slate-700">
                    Coding experience <span className="text-red-600">*</span>
                    <select
                      className={inputClassName}
                      required
                      value={form.codingExperience}
                      onChange={(event) => updateForm("codingExperience", event.target.value)}
                    >
                      <option value="" disabled>Select an option</option>
                      <option value="none">No experience yet</option>
                      <option value="a little">A little</option>
                      <option value="some">Some experience</option>
                    </select>
                  </label>

                  <div className="border-t border-slate-100 pt-5">
                    <h3 className="font-bold text-slate-900">Parent or guardian contact</h3>
                    <div className="mt-4 grid gap-5 sm:grid-cols-2">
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
                        Email address <span className="text-red-600">*</span>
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
                        Phone number <span className="text-red-600">*</span>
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
                      I am the parent or guardian and give permission for this child to
                      register for and attend the online workshop.{" "}
                      <span className="text-red-600">*</span>
                    </span>
                  </label>

                  <p className="text-xs leading-relaxed text-slate-500">
                    Your information will be sent to STEMbee through Formspree to manage
                    the registration and contact the parent or guardian about the session.
                  </p>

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
                      "Register for the free workshop"
                    )}
                  </Button>
                  <p className="text-center text-xs text-slate-500">
                    Registration details are sent to STEMbee. Places are limited to the
                    first 5 students; this limit is not automatically enforced.
                  </p>
                </form>
              </>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default AiKidsWorkshop;

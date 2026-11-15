// src/pages/BookTrial.tsx
import React, { useEffect, useState, useMemo } from "react";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";
import { Mail, CheckCircle, ShieldCheck, Calendar, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { useNavigate } from "react-router-dom";
import { toast } from "@/components/ui/use-toast";
import {
  DEFAULT_TRIAL_SETTINGS,
  bookTrial,
  buildSlots,
  fetchBookedCounts,
  fetchTrialSettings,
  type TrialSettings,
  type TrialSlot,
} from "@/lib/trialSlots";
import { sendNotification } from "@/lib/workshops";

type Slot = TrialSlot;

type FormData = {
  name: string;
  email: string;
  phone: string;
  grade: string; // "Grade 1" ... "Grade 10"
  date: Date;
  timeSlot: string;
  /** Exact start of the chosen slot (ISO); this is what the database books. */
  slotStart: string;
};

const updateMetaTags = (title: string, description: string, image: string, url: string) => {
  if (typeof document !== "undefined") {
    const setMeta = (selector: string, value: string) => {
      const tag = document.querySelector(selector) as HTMLMetaElement | null;
      if (tag) tag.content = value;
    };
    document.title = title;
    setMeta('meta[name="description"]', description);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:image"]', image);
    setMeta('meta[property="og:url"]', url);
  }
};

const nextThreeDays = () =>
  [0, 1, 2].map((offset) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() + offset);
    return {
      date,
      dayName: date.toLocaleDateString("en-US", { weekday: "short" }),
      formattedDate: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    };
  });

const BookTrial: React.FC = () => {
  const navigate = useNavigate();

  // Get all supported time zones from the browser environment
  const allTimeZones = useMemo(() => {
    if (typeof Intl !== "undefined" && typeof (Intl as any).supportedValuesOf === "function") {
      return (Intl as any).supportedValuesOf("timeZone") as string[];
    }
    // Fallback for very old browsers
    return ["UTC", "Asia/Karachi", "Asia/Dubai", "Europe/London", "America/New_York"];
  }, []);

  const [userTimeZone, setUserTimeZone] = useState<string>("");
  const [step, setStep] = useState<1 | 2>(1); // step 1: date/time, step 2: grade & contact
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    grade: "",
    date: nextThreeDays()[0].date,
    timeSlot: "",
    slotStart: "",
  });
  const [settings, setSettings] = useState<TrialSettings>(DEFAULT_TRIAL_SETTINGS);
  const [booked, setBooked] = useState<Map<number, number>>(new Map());
  const [submitting, setSubmitting] = useState(false);

  // Slot times, capacity and what is already taken all come from the database.
  const refreshAvailability = async () => setBooked(await fetchBookedCounts());
  useEffect(() => {
    fetchTrialSettings().then(setSettings);
    refreshAvailability();
  }, []);

  useEffect(() => {
    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
      setUserTimeZone(tz);
    } catch {
      setUserTimeZone("UTC");
    }

    updateMetaTags(
      "Book Your Free AI & Coding Class - STEMbee",
      "Book a free demo class — mentors assess skills and recommend the best course for your child.",
      "https://thestembee.com/images/trial-class-preview.png",
      "https://thestembee.com/book-trial"
    );
  }, []);

  // A day is greyed out when none of its slots can be booked.
  const days = useMemo(
    () =>
      nextThreeDays().map((day) => ({
        ...day,
        frozen:
          !userTimeZone ||
          buildSlots({ day: day.date, timeZone: userTimeZone, settings, booked }).every((slot) => !slot.available),
      })),
    [userTimeZone, settings, booked],
  );

  // If the picked day has nothing left (for example, late in the evening), move to the first day that has.
  useEffect(() => {
    const picked = days.find((day) => day.date.toDateString() === formData.date.toDateString());
    const firstOpen = days.find((day) => !day.frozen);
    if (picked?.frozen && firstOpen) {
      setFormData((p) => ({ ...p, date: firstOpen.date, timeSlot: "", slotStart: "" }));
    }
  }, [days, formData.date]);

  const slots: Slot[] = useMemo(
    () => (userTimeZone ? buildSlots({ day: formData.date, timeZone: userTimeZone, settings, booked }) : []),
    [userTimeZone, formData.date, settings, booked],
  );

  const handleSelectDate = (d: Date, frozen: boolean) => {
    if (frozen) return;
    setFormData((p) => ({ ...p, date: d, timeSlot: "", slotStart: "" }));
  };

  const handleSelectTime = (s: Slot) => {
    if (!s.available) return;
    setFormData((p) => ({ ...p, timeSlot: s.time, slotStart: s.startsAt }));
  };

  const goToStep2 = () => {
    if (!formData.timeSlot) return;
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goBackToStep1 = () => {
    setStep(1);
  };

  const handlePhoneChange = (value: string) => {
    setFormData((p) => ({ ...p, phone: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.grade || !formData.name || !formData.email || !formData.phone || !formData.slotStart || submitting) {
      return;
    }

    setSubmitting(true);
    try {
      const booking = await bookTrial({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        grade: formData.grade,
        slotStart: formData.slotStart,
        timeZone: userTimeZone || "UTC",
      });
      // The confirmation email is best-effort; the booking is already saved.
      void sendNotification("trial_booking", booking.id);

      const formattedDate = new Date(formData.slotStart).toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        timeZone: userTimeZone || undefined,
      });

      navigate("/confirmation", {
        state: {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          grade: formData.grade,
          date: formattedDate,
          time: formData.timeSlot,
          timeZone: userTimeZone,
        },
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Please try again.";
      toast({ title: "Booking Failed", description: message, variant: "destructive" });

      // Someone else took the slot, or it is no longer bookable: show fresh availability.
      if (/fully booked|too soon|too far|not a trial class slot/i.test(message)) {
        await refreshAvailability();
        setFormData((p) => ({ ...p, timeSlot: "", slotStart: "" }));
        setStep(1);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const grades = Array.from({ length: 10 }, (_, i) => `Grade ${i + 1}`);

  return (
    // UPDATED: Outer container now has an AI/Tech background image with a light overlay
    <div className="min-h-screen bg-orange-50 bg-cover bg-center bg-fixed book-trial-page-bg">
      <Navigation />

      <section className="py-8 sm:py-10">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="grid lg:grid-cols-2 gap-6 items-start">
            {/* LEFT - INFO CARD */}
            <aside className="order-2 lg:order-1">
              <Card className="bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow-lg">
                <CardHeader>
                  <CardTitle className="text-2xl font-bold flex items-center gap-3">
                    <span className="text-3xl">🎯</span>
                    What you'll get
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">30-minute mentor-led demo</div>
                      <div className="text-white/90 text-sm">Live session where mentor interacts with the student.</div>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">Skill assessment</div>
                      <div className="text-white/90 text-sm">We’ll identify the best course to prepare them for the future.</div>
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold">Hands-on mini project</div>
                      <div className="text-white/90 text-sm">A small task to see how they learn in practice.</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </aside>

            {/* RIGHT - BOOKING FORM */}
            <div className="order-1 lg:order-2">
              <Card className="bg-white/95 shadow-lg border border-orange-100">
                <CardHeader>
                  <CardTitle className="text-xl font-bold">Book Your Free AI & Coding Class</CardTitle>
                </CardHeader>

                <CardContent>
                  {/* Step 1: Date & Time */}
                  {step === 1 && (
                    <div className="space-y-4">
                      {/* Dates */}
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Choose Preferred Date</div>
                        <div className="grid grid-cols-3 gap-2">
                          {days.map((d, i) => (
                            <button
                              key={i}
                              type="button"
                              onClick={() => handleSelectDate(d.date, d.frozen)}
                              className={`p-4 rounded-lg text-center transition w-full flex items-center justify-center ${
                                formData.date.toDateString() === d.date.toDateString() && !d.frozen
                                  ? "bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow font-semibold"
                                  : "bg-gray-100 text-gray-800 hover:bg-gray-200 font-semibold"
                              } ${d.frozen ? "opacity-50 cursor-not-allowed" : ""}`}
                              disabled={d.frozen}
                            >
                              <span className="text-sm">{`${d.dayName}, ${d.formattedDate}`}</span>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Time slots with GLOBAL Time Zone List */}
                      <div>
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2 gap-2">
                          <div className="text-sm font-medium text-gray-700">Choose Time Slot</div>
                          
                          <div className="flex items-center gap-2">
                             <span className="text-xs text-gray-500">Zone:</span>
                             <select 
                               aria-label="Time zone"
                               value={userTimeZone}
                               onChange={(e) => {
                                 setUserTimeZone(e.target.value);
                                 setFormData((p) => ({ ...p, timeSlot: "", slotStart: "" }));
                               }}
                               className="text-xs border border-gray-300 rounded p-1 bg-white text-gray-700 focus:ring-1 focus:ring-orange-300 outline-none max-w-[200px]"
                             >
                               {/* Map through ALL world time zones */}
                               {allTimeZones.map(tz => (
                                 <option key={tz} value={tz}>
                                   {tz.replace(/_/g, " ")}
                                 </option>
                               ))}
                             </select>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {slots.map((s, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => handleSelectTime(s)}
                              className={`p-2 rounded-lg text-sm transition ${
                                s.available ? "bg-gray-100 hover:bg-gray-200" : "bg-gray-200 text-gray-400 cursor-not-allowed"
                              } ${formData.slotStart === s.startsAt && s.available ? "bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow" : ""}`}
                              disabled={!s.available}
                              title={s.reason === "full" ? "This slot is fully booked" : undefined}
                            >
                              {s.time}
                              {s.reason === "full" && <span className="block text-[10px]">Full</span>}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          type="button"
                          onClick={goToStep2}
                          disabled={!formData.timeSlot}
                          className={`relative w-full bg-gradient-to-r from-orange-500 to-yellow-400 text-white font-semibold py-3 rounded-xl shadow-md overflow-hidden
                            hover:shadow-lg hover:scale-105 transition-transform duration-300 ease-in-out
                            ${!formData.timeSlot ? "opacity-60 cursor-not-allowed" : ""}`}
                        >
                          <span className="relative z-10">Next — Student Grade & Details →</span>

                          {!formData.timeSlot ? null : (
                            <span
                              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent 
                                         translate-x-[-100%] animate-[shimmer_3s_infinite]"
                            ></span>
                          )}
                        </Button>

                        <style>
                        {`
                          @keyframes shimmer {
                            0% { transform: translateX(-100%); }
                            100% { transform: translateX(100%); }
                          }
                        `}
                        </style>
                      </div>
                    </div>
                  )}

                  {/* Step 2: Grade & Contact */}
                  {step === 2 && (
                    <form onSubmit={handleSubmit} className="space-y-4">
                      {/* Grade selection */}
                      <div>
                        <div className="text-sm font-medium text-gray-700 mb-2">Select Grade</div>
                        <div className="grid grid-cols-5 sm:grid-cols-5 gap-2">
                          {grades.map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setFormData((p) => ({ ...p, grade: g }))}
                              className={`p-2 rounded-lg text-sm transition text-center ${
                                formData.grade === g ? "bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow" : "bg-gray-100 hover:bg-gray-200"
                              }`}
                            >
                              {g}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Contact fields */}
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                        <input
                          name="name"
                          value={formData.name}
                          onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                          required
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-300"
                          placeholder="Parent / Student full name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 text-gray-400 w-4 h-4" />
                          <input
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData((p) => ({ ...p, email: e.target.value }))}
                            required
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-300"
                            placeholder="your@email.com"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                        <PhoneInput
                          country={"pk"}
                          value={formData.phone}
                          onChange={handlePhoneChange}
                          inputProps={{ name: "phone", required: true }}
                          inputStyle={{ width: "100%" }}
                          buttonStyle={{ border: "none" }}
                          enableSearch
                        />
                      </div>

                      {/* Instructor Note */}
                      <div className="flex items-start gap-2 text-sm text-orange-500 bg-orange-50 p-2 rounded-md">
                        <Clock className="w-5 h-5 mt-0.5" />
                        <div>
                          Your assigned instructor will be available during your chosen class time. Please ensure you can attend when you book.
                        </div>
                      </div>

                      {/* Submit */}
                      <div>
                        <button
                          type="submit"
                          disabled={submitting}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-white font-semibold bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 disabled:opacity-60"
                        >
                          <CheckCircle className="w-4 h-4" />
                          {submitting ? "Booking..." : "Book My Free Trial"}
                        </button>
                      </div>

                      {/* Trust badges */}
                      <div className="flex flex-col sm:flex-row items-left justify-center gap-4 text-xs text-gray-600 mt-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500" />
                          <span>No credit card required — 100% free</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-4 h-4 text-gray-600" />
                          <span>Cancel or reschedule anytime</span>
                        </div>
                      </div>

                      {/* Back link & Timezone Display (Hidden on Mobile) */}
                      <div className="flex items-center gap-2 justify-between mt-2">
                        <button type="button" onClick={goBackToStep1} className="text-sm text-gray-600 underline">
                          ← Back to date & time
                        </button>
                        
                        {/* Hidden on mobile (hidden), visible on small screens and up (sm:block) */}
                        <div className="text-xs text-gray-500 hidden sm:block">
                            Times shown: <span className="font-semibold text-orange-600 ml-1">{userTimeZone.replace(/_/g, " ") || "UTC"}</span>
                        </div>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default BookTrial;


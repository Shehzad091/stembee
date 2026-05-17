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

type Slot = {
  timeLabel: string;
  hour: number;
  minute: number;
  time?: string; // localized label
  available?: boolean;
};

type FormData = {
  name: string;
  email: string;
  phone: string;
  grade: string; // "Grade 1" ... "Grade 10"
  date: Date;
  timeSlot: string;
};

const API_BASE = (import.meta.env.VITE_API_URL ?? "").replace(/\/$/, "");
const apiUrl = (path: string) => `${API_BASE}${path}`;
const LOCAL_API_BASE = "http://localhost:4000";
const getCandidateUrls = (path: string) =>
  API_BASE ? [apiUrl(path)] : [path, `${LOCAL_API_BASE}${path}`];
const FORMSPREE_ENDPOINT =
  import.meta.env.VITE_FORMSPREE_TRIAL_ENDPOINT ?? "https://formspree.io/f/xpwjepdo";

// UTC base slots including half-hours
const ALL_SLOTS_UTC: Slot[] = [
  { timeLabel: "13:00", hour: 13, minute: 0 },
  { timeLabel: "13:30", hour: 13, minute: 30 },
  { timeLabel: "14:00", hour: 14, minute: 0 },
  { timeLabel: "14:30", hour: 14, minute: 30 },
  { timeLabel: "15:00", hour: 15, minute: 0 },
  { timeLabel: "15:30", hour: 15, minute: 30 },
  { timeLabel: "16:00", hour: 16, minute: 0 },
  { timeLabel: "16:30", hour: 16, minute: 30 },
  { timeLabel: "17:00", hour: 17, minute: 0 },
];

const NOTICE_PERIOD_HOURS = 3; // freeze slots less than 3 hours away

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

const submitTrialToFormspree = async (
  formData: FormData,
  timeZone: string
) => {
  const preferredDate = formData.date.toDateString();
  const response = await fetch(FORMSPREE_ENDPOINT, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      form: "Trial class booking",
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      grade: formData.grade,
      preferredDate,
      dateIso: formData.date.toISOString(),
      timeSlot: formData.timeSlot,
      timeZone,
      _replyto: formData.email,
      _subject: `New trial booking: ${formData.name} on ${preferredDate}`,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to send the booking to Formspree.");
  }
};

const getNextThreeDays = () => {
  const dates: { date: Date; dayName: string; formattedDate: string; frozen: boolean }[] = [];
  const today = new Date();

  for (let i = 0; i < 3; i++) {
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + i);

    const isToday = nextDay.toDateString() === today.toDateString();
    let frozen = false;

    if (isToday) {
      const nowInHours = today.getHours() + today.getMinutes() / 60;
      const availableSlots = ALL_SLOTS_UTC.filter((slot) => {
        const slotTime = new Date();
        slotTime.setUTCHours(slot.hour, slot.minute, 0, 0);
        const localSlotHour = slotTime.getHours() + slotTime.getMinutes() / 60;
        return localSlotHour - nowInHours >= NOTICE_PERIOD_HOURS;
      });
      if (availableSlots.length === 0) frozen = true;
    }

    dates.push({
      date: nextDay,
      dayName: nextDay.toLocaleDateString("en-US", { weekday: "short" }),
      formattedDate: nextDay.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      frozen,
    });
  }
  return dates;
};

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
    date: getNextThreeDays()[0].date,
    timeSlot: "",
  });

  // localized & availability computed slots
  const [slots, setSlots] = useState<Slot[]>([]);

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

  // compute available slots for current date & timezone
  useEffect(() => {
    if (!userTimeZone) return;
    const today = new Date();
    const isToday = today.toDateString() === formData.date.toDateString();

    const computed = ALL_SLOTS_UTC.map((s) => {
      const date = new Date();
      date.setUTCHours(s.hour, s.minute, 0, 0);
      const localLabel = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
        timeZone: userTimeZone,
      }).format(date);

      let available = true;
      if (isToday) {
        const nowInHours = today.getHours() + today.getMinutes() / 60;
        const slotLocal = new Date();
        slotLocal.setUTCHours(s.hour, s.minute, 0, 0);
        const localSlotHour = slotLocal.getHours() + slotLocal.getMinutes() / 60;
        if (localSlotHour - nowInHours < NOTICE_PERIOD_HOURS) available = false;
      }

      return { ...s, time: localLabel, available };
    });

    // remove duplicates (sometimes different UTC map to same local label) — keep first available occurrence
    const seen = new Set<string>();
    const unique: Slot[] = [];
    for (const cs of computed) {
      if (!seen.has(cs.time!)) {
        seen.add(cs.time!);
        unique.push(cs);
      }
    }

    setSlots(unique);
  }, [userTimeZone, formData.date]);

  const nextThreeDays = getNextThreeDays();

  const handleSelectDate = (d: Date, frozen: boolean) => {
    if (frozen) return;
    setFormData((p) => ({ ...p, date: d, timeSlot: "" }));
  };

  const handleSelectTime = (s: Slot) => {
    if (!s.available) return;
    setFormData((p) => ({ ...p, timeSlot: s.time || "" }));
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

    if (!formData.grade || !formData.name || !formData.email || !formData.phone) {
      return;
    }

    try {
      const bookingPayload = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        grade: formData.grade,
        date: formData.date.toISOString(),
        timeSlot: formData.timeSlot,
        timeZone: userTimeZone,
      };
      const body = JSON.stringify(bookingPayload);

      let response: Response | null = null;
      let lastError: unknown = null;
      for (const url of getCandidateUrls("/api/bookings/trial")) {
        try {
          const apiResponse = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body,
          });

          if (apiResponse.ok) {
            response = apiResponse;
            break;
          }

          if (apiResponse.status === 404 || apiResponse.status === 405 || apiResponse.status >= 500) {
            lastError = new Error(`Booking API unavailable at ${url}`);
            continue;
          }

          response = apiResponse;
          break;
        } catch (error) {
          lastError = error;
        }
      }

      if (!response) {
        // Fallback: keep booking capture working even if backend is unreachable
        console.warn("Booking API unavailable, sending to Formspree instead:", lastError);
        await submitTrialToFormspree(formData, userTimeZone);

        const formattedDate = formData.date.toLocaleDateString("en-US", {
          weekday: "long",
          month: "short",
          day: "numeric",
        });

        toast({
          title: "Booking Saved",
          description: "Your booking is recorded. Email automation is temporarily unavailable.",
        });

        navigate("/confirmation", {
          state: {
            ...formData,
            date: formattedDate,
            time: formData.timeSlot,
            timeZone: userTimeZone,
            zoomLink: "https://zoom.us/j/1234567890",
          },
        });
        return;
      }
      if (!response.ok) {
        const payload = (await response.json().catch(() => ({}))) as { message?: string };
        throw new Error(payload.message ?? "Unable to submit booking request");
      }

      await submitTrialToFormspree(formData, userTimeZone).catch((error) => {
        console.warn("Booking saved, but Formspree notification failed:", error);
      });

      const payload = (await response.json()) as {
        booking: { zoomLink?: string };
        email?: { success?: boolean; skipped?: boolean; reason?: string };
      };

      const formattedDate = formData.date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
      });

      if (payload?.email?.success) {
        toast({
          title: "Booking Confirmed",
          description: "Confirmation email with Zoom link has been sent.",
        });
      } else if (payload?.email?.skipped) {
        toast({
          title: "Booking Saved",
          description: "Email sending is not configured yet.",
        });
      } else {
        toast({
          title: "Booking Saved",
          description: "Your booking is saved, but we couldn’t send the confirmation email right now.",
        });
      }

      navigate("/confirmation", {
        state: {
          ...formData,
          date: formattedDate,
          time: formData.timeSlot,
          timeZone: userTimeZone,
          zoomLink: payload?.booking?.zoomLink,
        },
      });
    } catch (err) {
      console.error("Booking failed:", err);
      toast({
        title: "Booking Failed",
        description: err instanceof Error ? err.message : "Please try again.",
        variant: "destructive",
      });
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
                          {nextThreeDays.map((d, i) => (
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
                               onChange={(e) => setUserTimeZone(e.target.value)}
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
                              } ${formData.timeSlot === s.time && s.available ? "bg-gradient-to-r from-orange-400 to-yellow-400 text-white shadow" : ""}`}
                              disabled={!s.available}
                            >
                              {s.time}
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
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-md text-white font-semibold bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Book My Free Trial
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

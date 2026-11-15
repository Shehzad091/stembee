import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import {
  fetchWorkshopBySlug,
  registerForWorkshop,
  registrationState,
  type WorkshopRegistrationResult,
} from "@/lib/workshops";

type FormState = {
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

const inputClassName =
  "mt-1.5 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-900 shadow-sm outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-200";

const Notice = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="py-8 text-center" role="status">
    <h2 className="text-2xl font-bold text-slate-900">{title}</h2>
    <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">{children}</p>
  </div>
);

/**
 * Registration for one workshop. Seats, the waiting list and closing time are
 * all decided by the database; this form only reports what it was told.
 */
const WorkshopRegistrationForm = ({ slug }: { slug: string }) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: workshop, isLoading, isError } = useQuery({
    queryKey: ["workshop", slug],
    queryFn: () => fetchWorkshopBySlug(slug),
  });

  const [form, setForm] = useState<FormState>({
    studentName: "",
    studentAge: "",
    studentClass: "",
    city: "",
    country: "",
    codingExperience: "",
    guardianName: user?.name ?? "",
    guardianEmail: user?.email ?? "",
    guardianPhone: "",
    guardianConsent: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState<WorkshopRegistrationResult | null>(null);

  const updateForm = <K extends keyof FormState>(field: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-12" role="status" aria-label="Loading registration">
        <LoaderCircle className="h-8 w-8 animate-spin text-orange-600" />
      </div>
    );
  }

  if (isError || !workshop) {
    return (
      <Notice title="Registration is unavailable">
        We could not load this workshop right now. Please try again in a moment, or contact us.
      </Notice>
    );
  }

  if (result) {
    return (
      <div className="py-8 text-center" role="status">
        <CheckCircle2 className="mx-auto h-14 w-14 text-green-600" />
        <h2 className="mt-4 text-2xl font-bold text-slate-900">
          {result.status === "confirmed" ? "Your seat is confirmed!" : "You are on the waiting list"}
        </h2>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-slate-600">
          {result.status === "confirmed"
            ? "Thank you for registering. We will email the parent or guardian the online joining details."
            : "This workshop is full, so we have added your child to the waiting list. We will email you if a seat opens."}
        </p>
      </div>
    );
  }

  const state = registrationState(workshop);

  if (state === "cancelled") {
    return <Notice title="This workshop was cancelled">We are sorry for the inconvenience. Please check our other workshops.</Notice>;
  }
  if (state === "closed") {
    return <Notice title="Registration is closed">This workshop has started or ended. Thank you for your interest!</Notice>;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const registered = await registerForWorkshop({
        workshopId: workshop.id,
        studentName: form.studentName,
        studentAge: Number(form.studentAge),
        studentGrade: form.studentClass,
        city: form.city,
        country: form.country,
        codingExperience: form.codingExperience,
        guardianName: form.guardianName,
        guardianEmail: form.guardianEmail,
        guardianPhone: form.guardianPhone,
        guardianConsent: form.guardianConsent,
      });
      setResult(registered);
      queryClient.invalidateQueries({ queryKey: ["workshop"] });
      queryClient.invalidateQueries({ queryKey: ["workshops"] });
    } catch (error) {
      setErrorMessage(
        error instanceof Error && error.message
          ? error.message
          : "We could not submit your registration. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const seatsLine =
    state === "full"
      ? "All seats are taken. You can still register to join the waiting list."
      : workshop.seatsLeft != null
        ? `${workshop.seatsLeft} of ${workshop.seat_limit} seats left.`
        : `Limited to ${workshop.seat_limit} students.`;

  return (
    <>
      <h2 className="text-2xl font-bold text-slate-900">
        {state === "full" ? "Join the waiting list" : "Register for the workshop"}
      </h2>
      <p className="mt-1 text-sm font-semibold text-orange-700" data-testid="seats-line">
        {seatsLine}
      </p>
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
              min={workshop.age_min ?? 3}
              max={workshop.age_max ?? 99}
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
          ) : state === "full" ? (
            "Join the waiting list"
          ) : (
            "Submit registration"
          )}
        </Button>
        <p className="text-center text-xs text-slate-500">
          Seats are limited to {workshop.seat_limit} students and are given in the order registrations arrive.
        </p>
      </form>
    </>
  );
};

export default WorkshopRegistrationForm;

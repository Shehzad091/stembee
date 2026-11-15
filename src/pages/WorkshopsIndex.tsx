import { useQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, Clock3, LoaderCircle, Monitor, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import {
  fetchWorkshops,
  formatAgeGroup,
  formatWorkshopDate,
  formatWorkshopTime,
  registrationState,
  type WorkshopWithSeats,
} from "@/lib/workshops";

// Workshops with their own designed page; every other workshop uses the generic one.
const hrefFor = (slug: string) => `/workshops/${slug}`;

type CardProps = { workshop: WorkshopWithSeats; past?: boolean };

const WorkshopCard = ({ workshop, past }: CardProps) => {
  const state = registrationState(workshop);
  const badge = past
    ? { text: "Past workshop", className: "bg-slate-200 text-slate-700" }
    : state === "full"
      ? { text: "Full · waiting list open", className: "bg-amber-100 text-amber-800" }
      : state === "closed"
        ? { text: "Registration closed", className: "bg-slate-200 text-slate-700" }
        : { text: workshop.is_free ? "Free workshop" : "Workshop", className: "bg-green-100 text-green-800" };

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-lg transition-shadow hover:shadow-xl">
      <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-7 sm:p-8">
        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${badge.className}`}>
          {badge.text}
        </span>
        <h3 className="mt-4 text-2xl font-extrabold text-slate-900">{workshop.title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{workshop.description}</p>
      </div>

      <div className="flex flex-1 flex-col p-7 sm:p-8">
        <dl className="grid gap-4 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <dt className="text-slate-500">Date</dt>
              <dd className="font-semibold text-slate-800">{formatWorkshopDate(workshop)}</dd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock3 className="h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <dt className="text-slate-500">Time</dt>
              <dd className="font-semibold text-slate-800">{formatWorkshopTime(workshop)}</dd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Users className="h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <dt className="text-slate-500">Age group</dt>
              <dd className="font-semibold text-slate-800">{formatAgeGroup(workshop)}</dd>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Monitor className="h-5 w-5 shrink-0 text-orange-600" />
            <div>
              <dt className="text-slate-500">{past ? "Format" : "Seats"}</dt>
              <dd className="font-semibold text-slate-800">
                {past || workshop.seatsLeft == null
                  ? workshop.format ?? "Online"
                  : `${workshop.seatsLeft} of ${workshop.seat_limit} left · ${workshop.format ?? "Online"}`}
              </dd>
            </div>
          </div>
        </dl>

        <Link className="mt-7" to={hrefFor(workshop.slug)}>
          <Button className="w-full bg-orange-600 font-bold hover:bg-orange-700 sm:w-auto">
            {past ? "Workshop details" : "Workshop details & registration"}
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </Link>
      </div>
    </article>
  );
};

const WorkshopsIndex = () => {
  const { data: workshops, isLoading, isError } = useQuery({ queryKey: ["workshops"], queryFn: fetchWorkshops });

  const now = Date.now();
  const live = (workshops ?? []).filter((w) => w.status === "published");
  const upcoming = live.filter((w) => new Date(w.starts_at).getTime() > now);
  const past = live.filter((w) => new Date(w.starts_at).getTime() <= now).reverse();

  return (
  <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50">
    <Navigation />

    <main>
      <section className="bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-4 py-16 text-center text-white sm:py-20">
        <div className="container mx-auto max-w-4xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-100">
            Learn something exciting
          </p>
          <h1 className="mt-3 text-4xl font-black sm:text-5xl">STEMbee Workshops</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-orange-50">
            Explore upcoming workshops for young makers and learners. New sessions
            will be added here, so check back for what’s coming next.
          </p>
        </div>
      </section>

      <section className="container mx-auto max-w-6xl px-4 py-12 sm:py-16">
        <div className="mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.18em] text-orange-600">
            Upcoming
          </p>
          <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
            Find your next workshop
          </h2>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12" role="status" aria-label="Loading workshops">
            <LoaderCircle className="h-8 w-8 animate-spin text-orange-600" />
          </div>
        ) : isError ? (
          <p role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-6 text-red-700">
            We could not load the workshops right now. Please try again in a moment.
          </p>
        ) : upcoming.length === 0 ? (
          <p role="status" className="rounded-2xl border border-orange-100 bg-white p-8 text-center text-slate-600">
            No workshops are scheduled right now. New sessions will be announced here.
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {upcoming.map((workshop) => (
              <WorkshopCard key={workshop.id} workshop={workshop} />
            ))}
          </div>
        )}

        {past.length > 0 && (
          <>
            <h2 className="mb-6 mt-14 text-2xl font-extrabold text-slate-900">Past workshops</h2>
            <div className="grid gap-6 md:grid-cols-2">
              {past.map((workshop) => (
                <WorkshopCard key={workshop.id} workshop={workshop} past />
              ))}
            </div>
          </>
        )}
      </section>
    </main>

    <Footer />
  </div>
  );
};

export default WorkshopsIndex;

import { ArrowRight, CalendarDays, Clock3, Monitor, Users } from "lucide-react";
import { Link } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";

const workshops = [
  {
    title: "AI & Machine Learning for Kids",
    description:
      "A free, beginner-friendly online introduction to artificial intelligence and machine learning for young learners.",
    date: "Saturday, 24 October 2026",
    time: "2:00–3:00 PM Pakistan Time",
    ageGroup: "Ages 8–14",
    format: "Online",
    href: "/workshops/ai-machine-learning-for-kids",
  },
];

const WorkshopsIndex = () => (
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

        <div className="grid gap-6 md:grid-cols-2">
          {workshops.map((workshop) => (
            <article
              key={workshop.href}
              className="flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-lg transition-shadow hover:shadow-xl"
            >
              <div className="bg-gradient-to-br from-orange-100 to-amber-100 p-7 sm:p-8">
                <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-green-800">
                  Free workshop
                </span>
                <h3 className="mt-4 text-2xl font-extrabold text-slate-900">
                  {workshop.title}
                </h3>
                <p className="mt-3 leading-relaxed text-slate-600">
                  {workshop.description}
                </p>
              </div>

              <div className="flex flex-1 flex-col p-7 sm:p-8">
                <dl className="grid gap-4 text-sm sm:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-5 w-5 shrink-0 text-orange-600" />
                    <div>
                      <dt className="text-slate-500">Date</dt>
                      <dd className="font-semibold text-slate-800">{workshop.date}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock3 className="h-5 w-5 shrink-0 text-orange-600" />
                    <div>
                      <dt className="text-slate-500">Time</dt>
                      <dd className="font-semibold text-slate-800">{workshop.time}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 shrink-0 text-orange-600" />
                    <div>
                      <dt className="text-slate-500">Age group</dt>
                      <dd className="font-semibold text-slate-800">{workshop.ageGroup}</dd>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Monitor className="h-5 w-5 shrink-0 text-orange-600" />
                    <div>
                      <dt className="text-slate-500">Format</dt>
                      <dd className="font-semibold text-slate-800">{workshop.format}</dd>
                    </div>
                  </div>
                </dl>

                <Link className="mt-7" to={workshop.href}>
                  <Button className="w-full bg-orange-600 font-bold hover:bg-orange-700 sm:w-auto">
                    Workshop details &amp; registration
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>

    <Footer />
  </div>
);

export default WorkshopsIndex;

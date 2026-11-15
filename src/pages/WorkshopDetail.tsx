import { useQuery } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Clock3, LoaderCircle, Monitor, Users } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import WorkshopRegistrationForm from "@/components/WorkshopRegistrationForm";
import { fetchWorkshopBySlug, formatAgeGroup, formatWorkshopDate, formatWorkshopTime } from "@/lib/workshops";

/** The page for any workshop that does not have its own designed page. */
const WorkshopDetail = () => {
  const { slug = "" } = useParams();
  const { data: workshop, isLoading } = useQuery({
    queryKey: ["workshop", slug],
    queryFn: () => fetchWorkshopBySlug(slug),
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 via-white to-amber-50">
      <Navigation />
      <main>
        {isLoading ? (
          <div className="flex justify-center py-24" role="status" aria-label="Loading workshop">
            <LoaderCircle className="h-8 w-8 animate-spin text-orange-600" />
          </div>
        ) : !workshop ? (
          <section className="container mx-auto max-w-2xl px-4 py-24 text-center">
            <h1 className="text-3xl font-extrabold text-slate-900">Workshop not found</h1>
            <p className="mt-3 text-slate-600">This workshop does not exist or is no longer listed.</p>
            <Link to="/workshops" className="mt-6 inline-block font-semibold text-orange-600 hover:underline">
              See all workshops
            </Link>
          </section>
        ) : (
          <>
            <section className="bg-gradient-to-br from-orange-500 via-orange-500 to-amber-400 px-4 py-12 text-white sm:py-20">
              <div className="container mx-auto max-w-4xl">
                <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-100">
                  {workshop.is_free ? "Free workshop" : "Workshop"}
                </p>
                <h1 className="mt-3 text-3xl font-black sm:text-5xl">{workshop.title}</h1>
                {workshop.description && <p className="mt-5 max-w-2xl text-lg text-orange-50">{workshop.description}</p>}
                <ul className="mt-8 grid gap-3 text-sm font-semibold sm:grid-cols-2">
                  <li className="flex items-center gap-2"><CalendarDays className="h-5 w-5 shrink-0" />{formatWorkshopDate(workshop)}</li>
                  <li className="flex items-center gap-2"><Clock3 className="h-5 w-5 shrink-0" />{formatWorkshopTime(workshop)}</li>
                  <li className="flex items-center gap-2"><Users className="h-5 w-5 shrink-0" />{formatAgeGroup(workshop)}</li>
                  <li className="flex items-center gap-2"><Monitor className="h-5 w-5 shrink-0" />{workshop.format ?? "Online"}</li>
                </ul>
              </div>
            </section>

            <section className="container mx-auto max-w-4xl px-4 py-12 sm:py-16">
              <div className="rounded-3xl border border-orange-100 bg-white p-5 shadow-xl shadow-orange-950/5 sm:p-8">
                <WorkshopRegistrationForm slug={workshop.slug} />
              </div>
            </section>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default WorkshopDetail;

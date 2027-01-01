import { Link } from "react-router-dom";
import { BookOpen, Clock, Lock, PlayCircle } from "lucide-react";
import type { AccessRow, CatalogCourse } from "@/lib/learn";

const ACCENTS = [
  "from-orange-400 to-yellow-300",
  "from-sky-400 to-cyan-300",
  "from-violet-400 to-fuchsia-300",
  "from-emerald-400 to-lime-300",
  "from-rose-400 to-orange-300",
];

const accentFor = (id: string) => ACCENTS[[...id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % ACCENTS.length];

export const AccessBadge = ({ status }: { status: AccessRow["status"] | undefined }) => {
  if (status === "active")
    return <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-bold text-green-800"><PlayCircle className="h-3.5 w-3.5" />Unlocked</span>;
  if (status === "pending")
    return <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800"><Clock className="h-3.5 w-3.5" />Waiting for approval</span>;
  return <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600"><Lock className="h-3.5 w-3.5" />Locked</span>;
};

const CourseCard = ({ course, status }: { course: CatalogCourse; status?: AccessRow["status"] }) => (
  <Link
    to={`/courses/${course.slug}`}
    className="group flex flex-col overflow-hidden rounded-3xl border-2 border-transparent bg-white shadow-md transition hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl"
  >
    {course.thumbnail_url ? (
      <img src={course.thumbnail_url} alt="" className="aspect-video w-full object-cover" />
    ) : (
      <div className={`flex aspect-video w-full items-center justify-center bg-gradient-to-br ${accentFor(course.id)}`}>
        <BookOpen className="h-14 w-14 text-white/90 transition group-hover:scale-110" aria-hidden="true" />
      </div>
    )}
    <div className="flex flex-1 flex-col gap-2 p-5">
      <div className="flex flex-wrap items-center gap-2">
        <AccessBadge status={status} />
        {course.level && <span className="text-xs font-semibold text-slate-500">{course.level}</span>}
      </div>
      <h3 className="text-lg font-extrabold leading-snug">{course.title}</h3>
      {(course.summary ?? course.description) && (
        <p className="line-clamp-2 text-sm text-slate-600">{course.summary ?? course.description}</p>
      )}
      <p className="mt-auto pt-2 text-xs font-semibold text-slate-500">
        {course.lessonCount} {course.lessonCount === 1 ? "lesson" : "lessons"} · {course.language_label}
      </p>
    </div>
  </Link>
);

export default CourseCard;

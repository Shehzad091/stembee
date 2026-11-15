import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { fetchStudentDashboard } from "@/lib/dashboard";
import { CourseProgress, EmptyState, ErrorNote, formatWhen, Loading, Section, UpcomingClasses, WorkshopList } from "./shared";

const StudentDashboard = () => {
  const { user } = useAuth();
  const userId = user!.id;
  const { data, isLoading, error } = useQuery({ queryKey: ["dashboard", "student", userId], queryFn: () => fetchStudentDashboard(userId) });

  if (isLoading) return <Loading label="Loading your dashboard" />;
  if (error || !data) return <ErrorNote error={error} />;

  if (!data.student) {
    return (
      <section aria-label="Welcome">
        <h2 className="text-xl font-bold">Welcome to STEMbee</h2>
        <EmptyState>
          Your login is not connected to a student record yet. Ask your parent or your STEMbee teacher to connect it, and your
          courses and classes will appear here.
        </EmptyState>
      </section>
    );
  }

  return (
    <>
      <Section title="My courses" action={<Button size="sm" variant="outline" asChild><Link to="/courses">Browse courses</Link></Button>}>
        {data.courses.length === 0 ? (
          <EmptyState>You are not enrolled in a course yet.</EmptyState>
        ) : (
          <div className="space-y-3">
            {data.courses.map((course) => (
              <CourseProgress key={course.enrollment_id} course={course} />
            ))}
          </div>
        )}
      </Section>

      <Section title="Upcoming classes">
        <UpcomingClasses sessions={data.upcomingSessions} emptyText="No classes are scheduled yet." />
      </Section>

      <Section title="Recent attendance">
        {data.recentAttendance.length === 0 ? (
          <EmptyState>Your attendance will appear here after your first class.</EmptyState>
        ) : (
          <ul className="divide-y rounded-lg border">
            {data.recentAttendance.map((entry) => (
              <li key={entry.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
                <div>
                  <p className="font-semibold">{entry.class_sessions?.batches?.courses?.title}</p>
                  <p className="text-sm text-muted-foreground">
                    Class {entry.class_sessions?.session_number}
                    {entry.class_sessions?.topic ? ` · ${entry.class_sessions.topic}` : ""}
                    {entry.class_sessions ? ` · ${formatWhen(entry.class_sessions.starts_at)}` : ""}
                  </p>
                </div>
                <Badge variant={entry.status === "absent" ? "destructive" : entry.status === "late" ? "secondary" : "default"}>
                  {entry.status}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section title="Workshops" action={<Button size="sm" variant="outline" asChild><Link to="/workshops">See workshops</Link></Button>}>
        <WorkshopList registrations={data.workshopRegistrations} emptyText="You are not registered for a workshop." />
      </Section>
    </>
  );
};

export default StudentDashboard;

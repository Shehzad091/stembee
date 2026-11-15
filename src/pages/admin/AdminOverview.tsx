import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getOverviewCounts } from "@/lib/admin";
import { ListState, PageHeader } from "./shared";

const AdminOverview = () => {
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "overview"], queryFn: getOverviewCounts });

  const tiles = data
    ? [
        { label: "Enrollment requests waiting", value: data.pendingEnrollments, to: "/admin/enrollments" },
        { label: "Active enrollments", value: data.activeEnrollments, to: "/admin/enrollments" },
        { label: "Students", value: data.students, to: "/admin/students" },
        { label: "Upcoming trial classes", value: data.upcomingTrials, to: "/admin/trials" },
        { label: "On a workshop waiting list", value: data.waitlisted, to: "/admin/workshops" },
      ]
    : [];

  return (
    <>
      <PageHeader title="Admin overview" description="What needs your attention today." />
      <ListState isLoading={isLoading} error={error} isEmpty={false} emptyText="">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tiles.map((tile) => (
            <Link key={tile.label} to={tile.to}>
              <Card className="transition-shadow hover:shadow-md">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">{tile.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold">{tile.value}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </ListState>
    </>
  );
};

export default AdminOverview;

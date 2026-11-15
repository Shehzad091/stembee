import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { useAuth, type AppRole } from "@/contexts/AuthContext";
import { claimGuestRecords } from "@/lib/dashboard";
import AdminOverview from "@/pages/admin/AdminOverview";
import ParentDashboard from "@/pages/dashboard/ParentDashboard";
import StudentDashboard from "@/pages/dashboard/StudentDashboard";
import InstructorDashboard from "@/pages/dashboard/InstructorDashboard";

// When an account holds several roles, the first one here is shown by default.
const ROLE_ORDER: AppRole[] = ["admin", "instructor", "parent", "student"];
const ROLE_LABEL: Record<AppRole, string> = { admin: "Admin", instructor: "Instructor", parent: "Parent", student: "Student" };

/** Which dashboard to show: the one asked for if the user holds that role, else their highest role. */
export const pickDashboardRole = (roles: AppRole[], requested: string | null): AppRole | null => {
  const held = ROLE_ORDER.filter((role) => roles.includes(role));
  return held.find((role) => role === requested) ?? held[0] ?? null;
};

const Dashboard = () => {
  const { user, roles } = useAuth();
  const [params, setParams] = useSearchParams();
  const queryClient = useQueryClient();
  const role = pickDashboardRole(roles, params.get("view"));
  const held = ROLE_ORDER.filter((r) => roles.includes(r));

  // Bookings and registrations made before signing up, with the same confirmed email, join the account.
  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    claimGuestRecords().then((claimed) => {
      if (claimed > 0) queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    });
  }, [userId, queryClient]);

  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Navigation />
      <main className="container mx-auto w-full max-w-5xl flex-grow px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="text-3xl font-bold">Hello, {user.name}</h1>
            <p className="mt-1 text-muted-foreground">
              {role ? `${ROLE_LABEL[role]} dashboard` : "Your account"}
            </p>
          </div>
          {held.length > 1 && (
            <div role="tablist" aria-label="Switch dashboard" className="flex flex-wrap gap-2">
              {held.map((r) => (
                <Button
                  key={r}
                  role="tab"
                  aria-selected={r === role}
                  size="sm"
                  variant={r === role ? "default" : "outline"}
                  onClick={() => setParams({ view: r })}
                >
                  {ROLE_LABEL[r]}
                </Button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6">
          {role === "admin" && (
            <>
              <AdminOverview />
              <Button asChild className="mt-6">
                <Link to="/admin">Open the admin console</Link>
              </Button>
            </>
          )}
          {role === "instructor" && <InstructorDashboard />}
          {role === "parent" && <ParentDashboard />}
          {role === "student" && <StudentDashboard />}
          {role === null && (
            <p role="status" className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
              Your account does not have a role yet. Please contact STEMbee and we will set it up.
            </p>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;

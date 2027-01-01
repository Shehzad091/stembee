import { NavLink, Outlet } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const links = [
  { to: "/admin", label: "Overview", end: true },
  { to: "/admin/enrollments", label: "Enrollments" },
  { to: "/admin/students", label: "Students" },
  { to: "/admin/users", label: "Users & roles" },
  { to: "/admin/courses", label: "Courses" },
  { to: "/admin/batches", label: "Batches" },
  { to: "/admin/workshops", label: "Workshops" },
  { to: "/admin/trials", label: "Trial bookings" },
  { to: "/admin/learn", label: "Learn courses", end: true },
  { to: "/admin/learn/access", label: "Learn access" },
  { to: "/admin/learn/projects", label: "Learn projects" },
];

const AdminLayout = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <Navigation />
    <div className="border-b bg-muted/30">
      <nav aria-label="Admin" className="container mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
    </div>
    <main className="container mx-auto w-full max-w-7xl flex-grow px-4 py-8">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default AdminLayout;

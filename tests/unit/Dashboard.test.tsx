import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Dashboard, { pickDashboardRole } from "@/pages/Dashboard";
import type { ParentDashboardData, StudentDashboardData, InstructorDashboardData } from "@/lib/dashboard";

const state = vi.hoisted(() => ({
  auth: { user: { id: "u1", name: "Sara", email: "sara@example.com" }, roles: ["parent"] as string[] },
  api: {
    fetchProfile: vi.fn(),
    fetchParentDashboard: vi.fn(),
    fetchStudentDashboard: vi.fn(),
    fetchInstructorDashboard: vi.fn(),
    claimGuestRecords: vi.fn(),
  },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => ({ ...state.auth, hasRole: (role: string) => state.auth.roles.includes(role), signOut: vi.fn() }),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/components/Navigation", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/pages/admin/AdminOverview", () => ({ default: () => <p>Admin overview tiles</p> }));
vi.mock("@/lib/dashboard", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/dashboard")>()),
  ...state.api,
}));

const emptyParent: ParentDashboardData = { children: [], upcomingSessions: [], workshopRegistrations: [], trialBookings: [] };

const course = (overrides = {}) => ({
  enrollment_id: "e1",
  student_id: "s1",
  batch_id: "b1",
  course_id: "c1",
  course_title: "Scratch Basics",
  batch_name: "Weekend 4 PM",
  status: "active",
  total_classes: 8,
  classes_held: 3,
  classes_attended: 2,
  classes_late: 1,
  classes_absent: 1,
  classes_remaining: 5,
  ...overrides,
});

const child = (overrides = {}) => ({
  id: "s1",
  full_name: "Zara Khan",
  grade: "Grade 5",
  school: "City School",
  date_of_birth: null,
  city: null,
  country: null,
  user_id: null,
  created_by: "u1",
  created_at: "",
  updated_at: "",
  relationship: "mother",
  courses: [course()],
  ...overrides,
});

const renderDashboard = (path = "/dashboard") =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <Dashboard />
      </MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => {
  state.auth.roles = ["parent"];
  Object.values(state.api).forEach((mock) => mock.mockReset());
  state.api.claimGuestRecords.mockResolvedValue(0);
  state.api.fetchProfile.mockResolvedValue({ id: "u1", full_name: "Sara", phone: null, profile_completed_at: null });
  state.api.fetchParentDashboard.mockResolvedValue(emptyParent);
});

describe("pickDashboardRole", () => {
  it("gives each role its own dashboard", () => {
    expect(pickDashboardRole(["parent"], null)).toBe("parent");
    expect(pickDashboardRole(["student"], null)).toBe("student");
    expect(pickDashboardRole(["instructor"], null)).toBe("instructor");
    expect(pickDashboardRole(["admin"], null)).toBe("admin");
  });

  it("prefers admin, then instructor, then parent, then student", () => {
    expect(pickDashboardRole(["student", "parent", "instructor", "admin"], null)).toBe("admin");
    expect(pickDashboardRole(["student", "parent", "instructor"], null)).toBe("instructor");
    expect(pickDashboardRole(["student", "parent"], null)).toBe("parent");
  });

  it("honours a requested view only if the user holds that role", () => {
    expect(pickDashboardRole(["admin", "parent"], "parent")).toBe("parent");
    expect(pickDashboardRole(["parent"], "admin")).toBe("parent");
    expect(pickDashboardRole([], "admin")).toBeNull();
  });
});

describe("a new parent with no records", () => {
  it("sees the four getting-started actions and nothing else", async () => {
    renderDashboard();

    const welcome = await screen.findByRole("region", { name: "Welcome" });
    const steps = within(welcome).getAllByRole("listitem");
    expect(steps.map((step) => step.querySelector("p")?.textContent)).toEqual([
      "Complete your profile",
      "Add a child",
      "Browse courses",
      "Register for a free workshop",
    ]);
    expect(within(welcome).getAllByLabelText("Not done yet")).toHaveLength(4);

    // No data sections, and no course, class or booking cards of any kind.
    expect(screen.queryByRole("region", { name: "My children" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Upcoming classes" })).not.toBeInTheDocument();
    expect(screen.queryByTestId("course-progress")).not.toBeInTheDocument();
    expect(screen.queryByText(/XP|streak|badge|certificate/i)).not.toBeInTheDocument();
  });

  it("links to the courses and workshops pages", async () => {
    renderDashboard();
    expect(await screen.findByRole("link", { name: "Browse courses" })).toHaveAttribute("href", "/courses");
    expect(screen.getByRole("link", { name: "See workshops" })).toHaveAttribute("href", "/workshops");
  });

  it("ticks the profile step once the profile is complete", async () => {
    state.api.fetchProfile.mockResolvedValue({ id: "u1", full_name: "Sara", phone: "1", profile_completed_at: "2026-01-01" });
    renderDashboard();
    const welcome = await screen.findByRole("region", { name: "Welcome" });
    expect(within(welcome).getAllByLabelText("Done")).toHaveLength(1);
  });
});

describe("a returning parent", () => {
  beforeEach(() => {
    state.api.fetchProfile.mockResolvedValue({ id: "u1", full_name: "Sara", phone: "1", profile_completed_at: "2026-01-01" });
    state.api.fetchParentDashboard.mockResolvedValue({
      ...emptyParent,
      children: [child(), child({ id: "s2", full_name: "Ali Khan", courses: [] })],
      upcomingSessions: [
        { id: "cs1", batch_id: "b1", session_number: 4, starts_at: "2030-01-05T11:00:00Z", duration_minutes: 60, topic: "Loops", meeting_url: null, status: "scheduled", batches: { name: "Weekend 4 PM", courses: { title: "Scratch Basics" } } },
      ],
      workshopRegistrations: [
        { id: "r1", status: "confirmed", student_name: "Zara Khan", workshops: { title: "AI for Kids", slug: "ai", starts_at: "2030-02-01T09:00:00Z" } },
      ],
    } as unknown as ParentDashboardData);
  });

  it("sees their own children with real class counts, and no welcome screen", async () => {
    renderDashboard();

    const zara = await screen.findByRole("article", { name: "Zara Khan" });
    expect(within(zara).getByText("Scratch Basics")).toBeInTheDocument();
    expect(within(zara).getByText("3 of 8")).toBeInTheDocument(); // held
    expect(within(zara).getByText("2 of 3 (1 late)")).toBeInTheDocument(); // attended
    expect(within(zara).getByText("5")).toBeInTheDocument(); // remaining

    const ali = screen.getByRole("article", { name: "Ali Khan" });
    expect(within(ali).getByText("Ali Khan is not enrolled in a course yet.")).toBeInTheDocument();

    expect(screen.queryByRole("region", { name: "Welcome" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Finish setting up" })).not.toBeInTheDocument();
  });

  it("sees upcoming classes and registered workshops", async () => {
    renderDashboard();
    const classes = await screen.findByRole("region", { name: "Upcoming classes" });
    expect(within(classes).getByText(/Class 4 · Loops/)).toBeInTheDocument();
    const workshops = screen.getByRole("region", { name: "Workshops" });
    expect(within(workshops).getByText("AI for Kids")).toBeInTheDocument();
    expect(within(workshops).getByText("Seat confirmed")).toBeInTheDocument();
  });

  it("asks only for this user's data", async () => {
    renderDashboard();
    await screen.findByRole("article", { name: "Zara Khan" });
    expect(state.api.fetchParentDashboard).toHaveBeenCalledWith("u1");
    expect(state.api.fetchStudentDashboard).not.toHaveBeenCalled();
    expect(state.api.fetchInstructorDashboard).not.toHaveBeenCalled();
  });
});

describe("other roles", () => {
  it("shows a student their own dashboard, with a plain message if no record is linked", async () => {
    state.auth.roles = ["student"];
    state.api.fetchStudentDashboard.mockResolvedValue({
      student: null, courses: [], upcomingSessions: [], recentAttendance: [], workshopRegistrations: [],
    } as StudentDashboardData);
    renderDashboard();

    expect(await screen.findByText(/not connected to a student record yet/)).toBeInTheDocument();
    expect(screen.getByText("Student dashboard")).toBeInTheDocument();
    expect(state.api.fetchParentDashboard).not.toHaveBeenCalled();
  });

  it("shows an instructor their own dashboard, with a plain message if they have no batches", async () => {
    state.auth.roles = ["instructor"];
    state.api.fetchInstructorDashboard.mockResolvedValue({ batches: [], sessions: [] } as InstructorDashboardData);
    renderDashboard();

    expect(await screen.findByText(/You have no batches yet/)).toBeInTheDocument();
    expect(screen.getByText("Instructor dashboard")).toBeInTheDocument();
  });

  it("shows an admin the admin overview and a link to the console", async () => {
    state.auth.roles = ["admin"];
    renderDashboard();
    expect(await screen.findByText("Admin overview tiles")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Open the admin console" })).toHaveAttribute("href", "/admin");
  });

  it("lets a user with several roles switch, defaulting to the highest", async () => {
    state.auth.roles = ["parent", "instructor"];
    state.api.fetchInstructorDashboard.mockResolvedValue({ batches: [], sessions: [] } as InstructorDashboardData);
    renderDashboard();

    expect(await screen.findByText("Instructor dashboard")).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Parent" })).toHaveAttribute("aria-selected", "false");
  });

  it("opens the requested dashboard from the address", async () => {
    state.auth.roles = ["parent", "instructor"];
    renderDashboard("/dashboard?view=parent");
    expect(await screen.findByRole("region", { name: "Welcome" })).toBeInTheDocument();
  });

  it("tells an account with no role what to do, instead of showing someone else's dashboard", async () => {
    state.auth.roles = [];
    renderDashboard();
    expect(await screen.findByText(/does not have a role yet/)).toBeInTheDocument();
    expect(state.api.fetchParentDashboard).not.toHaveBeenCalled();
  });
});

describe("no placeholder data", () => {
  it("has no hardcoded records in the dashboard source", async () => {
    const files = import.meta.glob("/src/pages/{Dashboard.tsx,dashboard/*.tsx}", { query: "?raw", import: "default", eager: true });
    expect(Object.keys(files).length).toBeGreaterThanOrEqual(5);
    for (const [path, source] of Object.entries(files)) {
      // The old dashboard's invented names, numbers and sections.
      expect(source as string, path).not.toMatch(/Ahmed Khan|Fatima Ali|Hassan Raza|Quick Learner|totalXP|currentStreak|Mock data|A\+/);
      // No literal arrays of record objects with ids.
      expect(source as string, path).not.toMatch(/\[\s*\{\s*id:\s*["']\d+["']/);
    }
  });
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import WorkshopRegistrationForm from "@/components/WorkshopRegistrationForm";
import { registrationState, type WorkshopWithSeats } from "@/lib/workshops";

const api = vi.hoisted(() => ({
  fetchWorkshopBySlug: vi.fn(),
  registerForWorkshop: vi.fn(),
}));

vi.mock("@/lib/workshops", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/workshops")>()),
  fetchWorkshopBySlug: api.fetchWorkshopBySlug,
  registerForWorkshop: api.registerForWorkshop,
}));

vi.mock("@/contexts/AuthContext", () => ({ useAuth: () => ({ user: null }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

const inDays = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString();

const workshop = (overrides: Partial<WorkshopWithSeats> = {}): WorkshopWithSeats =>
  ({
    id: "w1",
    slug: "robots",
    title: "Robots",
    description: null,
    starts_at: inDays(7),
    duration_minutes: 60,
    age_min: 8,
    age_max: 14,
    format: "Online",
    is_free: true,
    price: null,
    seat_limit: 5,
    registration_closes_at: null,
    instructor_id: null,
    status: "published",
    created_at: inDays(-1),
    updated_at: inDays(-1),
    seatsLeft: 2,
    ...overrides,
  }) as WorkshopWithSeats;

const renderForm = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <WorkshopRegistrationForm slug="robots" />
    </QueryClientProvider>,
  );

const fillAndSubmit = async (buttonName: string) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/Student’s full name/), "Zara");
  await user.type(screen.getByLabelText(/Student’s age/), "10");
  await user.type(screen.getByLabelText(/^Class/), "Grade 5");
  await user.type(screen.getByLabelText(/City/), "Lahore");
  await user.type(screen.getByLabelText(/Country/), "Pakistan");
  await user.selectOptions(screen.getByLabelText(/Coding experience/), "No experience");
  await user.type(screen.getByLabelText(/guardian name/), "Omar");
  await user.type(screen.getByLabelText(/guardian email/), "omar@example.com");
  await user.type(screen.getByLabelText(/guardian phone/), "+92 300 0000000");
  await user.click(screen.getByRole("checkbox"));
  await user.click(screen.getByRole("button", { name: buttonName }));
};

beforeEach(() => {
  api.fetchWorkshopBySlug.mockReset();
  api.registerForWorkshop.mockReset();
});

describe("registrationState", () => {
  it("is open, full, closed or cancelled", () => {
    expect(registrationState(workshop())).toBe("open");
    expect(registrationState(workshop({ seatsLeft: 0 }))).toBe("full");
    expect(registrationState(workshop({ starts_at: inDays(-1) }))).toBe("closed");
    expect(registrationState(workshop({ registration_closes_at: inDays(-1) }))).toBe("closed");
    expect(registrationState(workshop({ status: "cancelled" }))).toBe("cancelled");
  });
});

describe("WorkshopRegistrationForm", () => {
  it("shows the seats left from the database and confirms a successful registration", async () => {
    api.fetchWorkshopBySlug.mockResolvedValue(workshop());
    api.registerForWorkshop.mockResolvedValue({ id: "r1", status: "confirmed" });
    renderForm();

    expect(await screen.findByText("2 of 5 seats left.")).toBeInTheDocument();
    await fillAndSubmit("Submit registration");

    expect(await screen.findByText("Your seat is confirmed!")).toBeInTheDocument();
    expect(api.registerForWorkshop).toHaveBeenCalledWith(
      expect.objectContaining({
        workshopId: "w1",
        studentName: "Zara",
        studentAge: 10,
        guardianEmail: "omar@example.com",
        guardianConsent: true,
      }),
    );
  });

  it("offers the waiting list when the workshop is full", async () => {
    api.fetchWorkshopBySlug.mockResolvedValue(workshop({ seatsLeft: 0 }));
    api.registerForWorkshop.mockResolvedValue({ id: "r2", status: "waitlisted" });
    renderForm();

    expect(await screen.findByText(/All seats are taken/)).toBeInTheDocument();
    await fillAndSubmit("Join the waiting list");

    expect(await screen.findByText("You are on the waiting list")).toBeInTheDocument();
  });

  it("tells the truth when the last seat went while the form was being filled in", async () => {
    api.fetchWorkshopBySlug.mockResolvedValue(workshop({ seatsLeft: 1 }));
    api.registerForWorkshop.mockResolvedValue({ id: "r3", status: "waitlisted" });
    renderForm();

    await screen.findByText("1 of 5 seats left.");
    await fillAndSubmit("Submit registration");

    expect(await screen.findByText("You are on the waiting list")).toBeInTheDocument();
    expect(screen.queryByText("Your seat is confirmed!")).not.toBeInTheDocument();
  });

  it("shows the database's reason when registration is refused, and keeps the form", async () => {
    api.fetchWorkshopBySlug.mockResolvedValue(workshop());
    api.registerForWorkshop.mockRejectedValue(new Error("This child is already registered for this workshop"));
    renderForm();

    await screen.findByText("2 of 5 seats left.");
    await fillAndSubmit("Submit registration");

    expect(await screen.findByRole("alert")).toHaveTextContent("already registered");
    expect(screen.getByLabelText(/Student’s full name/)).toHaveValue("Zara");
  });

  it("shows no form once registration has closed", async () => {
    api.fetchWorkshopBySlug.mockResolvedValue(workshop({ starts_at: inDays(-1) }));
    renderForm();

    expect(await screen.findByText("Registration is closed")).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("says so when the workshop cannot be loaded, instead of showing a form that cannot work", async () => {
    api.fetchWorkshopBySlug.mockRejectedValue(new Error("network"));
    renderForm();

    await waitFor(() => expect(screen.getByText("Registration is unavailable")).toBeInTheDocument());
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});

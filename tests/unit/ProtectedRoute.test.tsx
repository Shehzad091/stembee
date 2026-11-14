import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";
import type { AppRole } from "@/contexts/AuthContext";

const auth = vi.hoisted(() => ({
  state: { user: null as { id: string } | null, loading: false, roles: [] as string[] },
}));

vi.mock("@/contexts/AuthContext", () => ({
  useAuth: () => auth.state,
}));

const renderAt = (allowedRoles?: AppRole[]) =>
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <Routes>
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={allowedRoles}>
              <p>Secret page</p>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<p>Login page</p>} />
        <Route path="/dashboard" element={<p>Dashboard page</p>} />
      </Routes>
    </MemoryRouter>,
  );

describe("ProtectedRoute", () => {
  beforeEach(() => {
    auth.state = { user: null, loading: false, roles: [] };
  });

  it("sends a logged-out visitor to the login page", () => {
    renderAt();
    expect(screen.getByText("Login page")).toBeInTheDocument();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
  });

  it("shows nothing protected while the session is still loading", () => {
    auth.state = { user: null, loading: true, roles: [] };
    renderAt();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
    expect(screen.queryByText("Login page")).not.toBeInTheDocument();
  });

  it("lets any logged-in user through when no roles are required", () => {
    auth.state = { user: { id: "u1" }, loading: false, roles: ["parent"] };
    renderAt();
    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });

  it("sends a user without the required role to their dashboard", () => {
    auth.state = { user: { id: "u1" }, loading: false, roles: ["parent"] };
    renderAt(["admin"]);
    expect(screen.getByText("Dashboard page")).toBeInTheDocument();
    expect(screen.queryByText("Secret page")).not.toBeInTheDocument();
  });

  it("lets a user with the required role through", () => {
    auth.state = { user: { id: "u1" }, loading: false, roles: ["parent", "admin"] };
    renderAt(["admin"]);
    expect(screen.getByText("Secret page")).toBeInTheDocument();
  });
});

import { Navigate } from "react-router-dom";
import { useAuth, type AppRole } from "@/contexts/AuthContext";

type Props = {
  children: JSX.Element;
  /** When given, the user must hold at least one of these roles. */
  allowedRoles?: AppRole[];
};

/**
 * Keeps logged-out users (and users without the right role) away from a page.
 * This is navigation only: what a user can actually read or change is decided
 * by row-level security in the database.
 */
const ProtectedRoute = ({ children, allowedRoles }: Props) => {
  const { user, loading, roles } = useAuth();

  if (loading) {
    return <div className="text-center mt-10">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.some((role) => roles.includes(role))) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;

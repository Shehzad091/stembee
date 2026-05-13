import { useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (!user) {
      navigate("/login", { replace: true });
    }
  }, [navigate, user]);

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navigation />
      
      <main className="flex-grow flex items-center justify-center p-8">
        <div className="w-full max-w-2xl space-y-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-2">Welcome to Your Dashboard</h1>
            <p className="text-muted-foreground">Manage your profile and courses</p>
          </div>

          <div className="bg-muted/50 border border-border p-8 rounded-lg shadow-md">
            <div className="space-y-4">
              <div className="flex justify-between items-start pb-4 border-b border-border">
                <span className="font-semibold text-foreground">Email:</span>
                <span className="text-right">{user.email}</span>
              </div>
              <div className="flex justify-between items-start pb-4 border-b border-border">
                <span className="font-semibold text-foreground">Name:</span>
                <span className="text-right">{user.name || "N/A"}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="font-semibold text-foreground">User ID:</span>
                <span className="text-right text-xs text-muted-foreground">{user.id}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Dashboard;

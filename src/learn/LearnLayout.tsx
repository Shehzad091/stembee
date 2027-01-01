import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LogOut, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { MAIN_SITE_URL, signInUrl } from "@/lib/learn";
import { useLearner } from "./LearnerContext";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");

export const Avatar = ({ name, size = "md" }: { name: string; size?: "md" | "lg" }) => (
  <span
    aria-hidden="true"
    className={`inline-flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 font-extrabold text-white shadow-sm ${
      size === "lg" ? "h-20 w-20 text-2xl" : "h-9 w-9 text-sm"
    }`}
  >
    {initials(name)}
  </span>
);

const LearnLayout = ({ children }: { children: ReactNode }) => {
  const { user, signOut } = useAuth();
  const { current, learners, choose } = useLearner();

  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-b from-amber-50 via-white to-orange-50 text-slate-900">
      <header className="sticky top-0 z-40 border-b border-orange-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link to="/" className="flex items-center gap-2" aria-label="STEMbee Learn home">
            <img src="/logo/logoonly.png" alt="" className="h-10 w-10" />
            <span className="text-xl font-extrabold">
              STEM<span className="text-orange-500">bee</span> <span className="text-slate-500">Learn</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                {current && (
                  <div className="hidden items-center gap-2 rounded-full border border-orange-100 bg-orange-50 py-1 pl-1 pr-3 sm:flex">
                    <Avatar name={current.full_name} />
                    <span className="text-sm font-semibold">{current.full_name}</span>
                  </div>
                )}
                {current && learners.length > 1 && (
                  <Button variant="outline" size="sm" onClick={() => choose(null)}>
                    <Users className="mr-1.5 h-4 w-4" />
                    Switch
                  </Button>
                )}
                <Button variant="ghost" size="sm" onClick={() => signOut()} aria-label="Sign out">
                  <LogOut className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <Button asChild size="sm" className="bg-orange-500 font-bold hover:bg-orange-600">
                <a href={signInUrl()}>Sign in</a>
              </Button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-grow px-4 py-8">{children}</main>

      <footer className="border-t border-orange-100 bg-white py-6 text-center text-sm text-slate-500">
        <a href={MAIN_SITE_URL} className="font-semibold text-orange-600 hover:underline">
          thestembee.com
        </a>
        {" · "}
        <a href={`${MAIN_SITE_URL}/privacy`} className="hover:underline">Privacy</a>
        {" · "}
        <a href={`${MAIN_SITE_URL}/terms`} className="hover:underline">Terms</a>
      </footer>
    </div>
  );
};

export default LearnLayout;

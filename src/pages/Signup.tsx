import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { goToReturnUrl, safeReturnUrl } from "@/lib/returnTo";
import { GOOGLE_SIGN_IN_ENABLED, useAuth } from "@/contexts/AuthContext";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const MIN_PASSWORD_LENGTH = 8;

export default function Signup() {
  const { user, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const next = searchParams.get("next");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [confirmationSentTo, setConfirmationSentTo] = useState("");

  useEffect(() => {
    if (user) goToReturnUrl(next, () => navigate("/dashboard", { replace: true }));
  }, [user, navigate, next]);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMsg(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
      return;
    }

    setSubmitting(true);
    const { error, needsEmailConfirmation } = await signUp(email, password, name);
    setSubmitting(false);

    if (error) {
      setErrorMsg(error.message);
    } else if (needsEmailConfirmation) {
      setConfirmationSentTo(email);
    } else {
      goToReturnUrl(next, () => navigate("/dashboard", { replace: true }));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navigation />
      <main className="flex-grow flex items-center justify-center p-6">
        <div className="w-full max-w-md rounded-xl border bg-card p-8 shadow-sm">
          {confirmationSentTo ? (
            <div role="status">
              <h1 className="text-2xl font-bold">Check your email</h1>
              <p className="mt-3 text-muted-foreground">
                We sent a confirmation link to <strong>{confirmationSentTo}</strong>. Open it to
                finish creating your account.
              </p>
            </div>
          ) : (
            <>
              <h1 className="text-2xl font-bold">Create a parent account</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                You can add your children after you sign in.
              </p>

              {errorMsg && (
                <p role="alert" className="mt-4 text-sm text-destructive">
                  {errorMsg}
                </p>
              )}

              <form onSubmit={handleSignup} className="mt-6 space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="signup-name">Full name</Label>
                  <Input
                    id="signup-name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    minLength={MIN_PASSWORD_LENGTH}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
                <Button type="submit" className="w-full" disabled={submitting}>
                  {submitting ? "Creating account..." : "Create account"}
                </Button>
                {GOOGLE_SIGN_IN_ENABLED && (
                  <Button type="button" variant="outline" className="w-full" onClick={() => signInWithGoogle(safeReturnUrl(next, window.location.origin) ?? undefined)}>
                    Continue with Google
                  </Button>
                )}
              </form>

              <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-primary hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

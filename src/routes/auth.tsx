import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [{ title: "Staff sign-in | IPAC Technologies" }, { name: "description", content: "Sign in to manage IPAC Technologies orders and products." }, { name: "robots", content: "noindex" }] }),
  component: AuthPage,
});

type Mode = "signin" | "signup" | "forgot";
const COPY: Record<Mode, { title: string; button: string }> = {
  signin: { title: "Staff sign-in", button: "Sign in" },
  signup: { title: "Create staff account", button: "Create account" },
  forgot: { title: "Reset your password", button: "Send reset link" },
};

function friendly(code: string | undefined, fallback: string) {
  if (code === "invalid_credentials") return "Wrong email or password.";
  if (code === "email_not_confirmed") return "Please confirm your email first: open the link we sent you.";
  if (code === "user_already_exists") return "This email already has an account. Sign in instead.";
  return fallback;
}

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Already signed in (or just back from the confirmation email): go straight to the admin area.
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => {
      if (data.session) void navigate({ to: "/admin", replace: true });
    });
  }, [navigate]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setNotice(null);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    const address = email.trim();
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email: address, password });
        if (err) return setError(friendly(err.code, err.message));
        await navigate({ to: "/admin", replace: true });
      } else if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({ email: address, password, options: { emailRedirectTo: `${window.location.origin}/auth` } });
        if (err) return setError(friendly(err.code, err.message));
        if (data.session) await navigate({ to: "/admin", replace: true });
        else setNotice("Check your email and open the confirmation link, then sign in here.");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: `${window.location.origin}/reset-password` });
        if (err) return setError(err.message);
        setNotice("If that email has an account, a reset link is on its way.");
      }
    } finally {
      setBusy(false);
    }
  };

  const link = "font-medium text-primary hover:underline";
  return (
    <div className="mx-auto max-w-md px-5 py-12 sm:py-16">
      <div className="rounded-xl border bg-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy">{COPY[mode].title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">This area is for IPAC Technologies staff. Customers can order without an account.</p>

        <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">Email</Label>
            <Input id="auth-email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-password">Password</Label>
              <div className="relative">
                <Input id="auth-password" type={showPassword ? "text" : "password"} autoComplete={mode === "signup" ? "new-password" : "current-password"} required minLength={mode === "signup" ? 8 : 1} value={password} onChange={(e) => setPassword(e.target.value)} className="pr-11" />
                <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-r-md">
                  {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
                </button>
              </div>
              {mode === "signup" && <p className="text-xs text-muted-foreground">At least 8 characters.</p>}
            </div>
          )}
          {error && <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
          {notice && <p role="status" className="rounded-md bg-success/10 px-3 py-2 text-sm text-success">{notice}</p>}
          <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">{busy ? "Please wait…" : COPY[mode].button}</button>
        </form>

        <div className="mt-5 flex flex-col gap-2 text-sm">
          {mode === "signin" ? (
            <>
              <button type="button" onClick={() => switchMode("forgot")} className={`${link} text-left`}>Forgot your password?</button>
              <button type="button" onClick={() => switchMode("signup")} className={`${link} text-left`}>First time here? Create your staff account</button>
            </>
          ) : (
            <button type="button" onClick={() => switchMode("signin")} className={`${link} text-left`}>Back to sign in</button>
          )}
          <Link to="/" className="text-muted-foreground hover:text-foreground">Back to the shop</Link>
        </div>
      </div>
    </div>
  );
}

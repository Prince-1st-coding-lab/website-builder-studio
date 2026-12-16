import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [{ title: "Set a new password | IPAC Technologies" }, { name: "description", content: "Choose a new password for your IPAC Technologies staff account." }, { name: "robots", content: "noindex" }] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [state, setState] = useState<"checking" | "ready" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // The emailed link carries type=recovery and signs the visitor in just long enough to choose a password.
  useEffect(() => {
    const fromLink = window.location.hash.includes("type=recovery");
    void supabase.auth.getSession().then(({ data }) => setState(fromLink || data.session ? "ready" : "invalid"));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError(err.message);
    toast.success("Password changed");
    await navigate({ to: "/admin", replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-5 py-12 sm:py-16">
      <div className="rounded-xl border bg-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-navy">Set a new password</h1>
        {state === "checking" && <p className="mt-3 text-sm text-muted-foreground">Checking your link…</p>}
        {state === "invalid" && (
          <>
            <p className="mt-3 text-sm text-muted-foreground">This reset link is not valid or has expired. Ask for a new one from the sign-in page.</p>
            <Link to="/auth" className="mt-5 inline-flex h-11 items-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">Go to sign in</Link>
          </>
        )}
        {state === "ready" && (
          <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="new-password">New password</Label>
              <Input id="new-password" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} />
              <p className="text-xs text-muted-foreground">At least 8 characters.</p>
            </div>
            {error && <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60">{busy ? "Please wait…" : "Save password"}</button>
          </form>
        )}
      </div>
    </div>
  );
}

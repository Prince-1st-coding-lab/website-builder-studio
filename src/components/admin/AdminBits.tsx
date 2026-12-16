import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { statusLabel } from "@/lib/orders";
import { cn } from "@/lib/utils";

export const formatDate = (iso: string) => new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });

const TONES: Record<string, string> = {
  pending: "bg-warning/15 text-warning",
  new: "bg-warning/15 text-warning",
  completed: "bg-success/15 text-success",
  paid: "bg-success/15 text-success",
  accepted: "bg-success/15 text-success",
  cancelled: "bg-destructive/10 text-destructive",
  refunded: "bg-destructive/10 text-destructive",
  spam: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: string }) {
  return <span className={cn("inline-flex shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", TONES[status] ?? "bg-primary/10 text-primary")}>{statusLabel(status)}</span>;
}

export function SelectField({ label, value, options, onChange, disabled = false, format = statusLabel }: { label: string; value: string; options: readonly string[]; onChange: (v: string) => void; disabled?: boolean; format?: (s: string) => string }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-medium text-muted-foreground">
      {label}
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-md border border-input bg-background px-2 text-sm text-foreground disabled:opacity-60">
        {options.map((o) => <option key={o} value={o}>{format(o)}</option>)}
      </select>
    </label>
  );
}

export function EmptyState({ children }: { children: React.ReactNode }) {
  return <div className="rounded-xl border border-dashed bg-card p-10 text-center text-sm text-muted-foreground">{children}</div>;
}

export function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="rounded-xl border bg-card p-8 text-center">
      <p className="font-semibold text-navy">This page didn't load</p>
      <p className="mt-1 text-sm text-muted-foreground">Check your connection and try again.</p>
      <button type="button" onClick={() => { void router.invalidate(); reset(); }} className="mt-4 inline-flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">Try again</button>
    </div>
  );
}

export function AdminNotFound() {
  return <EmptyState>That page doesn't exist.</EmptyState>;
}

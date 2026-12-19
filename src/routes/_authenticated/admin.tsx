import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { BarChart3, ClipboardList, LogOut, Package, Quote, ShieldAlert, Store } from "lucide-react";
import { AdminError, AdminNotFound } from "@/components/admin/AdminBits";
import { supabase } from "@/integrations/supabase/client";
import { adminRoleQuery } from "@/lib/admin";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin | IPAC Technologies" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: async ({ context }) => ({ isAdmin: await context.queryClient.fetchQuery(adminRoleQuery) }),
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: AdminLayout,
});

const links = [
  { to: "/admin", label: "Overview", icon: BarChart3, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ClipboardList },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/inquiries", label: "Quote requests", icon: Quote },
] as const;

function AdminLayout() {
  const { isAdmin, userEmail } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  };

  const signOutButton = (
    <button type="button" onClick={() => void signOut()} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-lg border border-input bg-background px-3.5 text-sm font-medium hover:bg-muted">
      <LogOut className="size-4" />Sign out
    </button>
  );

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-md px-5 py-16 text-center">
        <ShieldAlert className="mx-auto size-10 text-warning" />
        <h1 className="mt-4 text-xl font-bold text-navy">No staff access</h1>
        <p className="mt-2 text-sm text-muted-foreground">The account {userEmail} is not set up as IPAC staff.</p>
        <div className="mt-6 flex justify-center">{signOutButton}</div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-muted/30">
      <div className="mx-auto flex max-w-[1440px] gap-6 px-3 py-4 sm:px-5 lg:px-7 lg:py-7">
        <aside className="hidden w-60 shrink-0 flex-col rounded-2xl border bg-card p-4 lg:flex">
          <Link to="/" className="flex items-center gap-2 px-2 py-3 text-navy">
            <span className="grid size-9 place-items-center rounded-xl bg-navy text-primary-foreground"><Store className="size-5" /></span>
            <span><span className="block text-sm font-bold">IPAC Technologies</span><span className="block text-xs text-muted-foreground">Management</span></span>
          </Link>
          <p className="mb-2 mt-8 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
          <nav aria-label="Admin sections" className="space-y-1">
            {links.map(({ to, label, icon: Icon, ...options }) => (
              <Link key={to} to={to} activeOptions={options.exact ? { exact: true } : { includeSearch: false }} className="flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground [&.active]:bg-navy [&.active]:text-primary-foreground">
                <Icon className="size-4" />{label}
              </Link>
            ))}
          </nav>
          <div className="mt-auto rounded-xl bg-muted/70 p-3">
            <p className="truncate text-xs font-medium text-foreground">{userEmail}</p>
            <p className="mt-1 text-[11px] text-muted-foreground">Administrator account</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <header className="rounded-2xl border bg-card px-4 py-4 sm:px-5">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-primary lg:hidden">IPAC management</p>
                <h1 className="text-xl font-bold tracking-tight text-navy sm:text-2xl">Admin workspace</h1>
                <p className="mt-1 truncate text-xs text-muted-foreground">Signed in as {userEmail}</p>
              </div>
              {signOutButton}
            </div>
            <nav aria-label="Admin sections" className="mt-4 flex gap-1 overflow-x-auto border-t pt-3 lg:hidden">
              {links.map(({ to, label, icon: Icon, ...options }) => (
                <Link key={to} to={to} activeOptions={options.exact ? { exact: true } : { includeSearch: false }} className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3 text-xs font-medium text-muted-foreground hover:bg-muted [&.active]:bg-navy [&.active]:text-primary-foreground">
                  <Icon className="size-3.5" />{label}
                </Link>
              ))}
            </nav>
          </header>
          <div className="mt-4 min-w-0 rounded-2xl border bg-card p-4 sm:p-5 lg:mt-6 lg:p-6"><Outlet /></div>
        </main>
      </div>
    </div>
  );
}

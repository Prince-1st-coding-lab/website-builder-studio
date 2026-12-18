import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldAlert } from "lucide-react";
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

const tab = "inline-flex h-10 shrink-0 items-center rounded-md px-3.5 text-sm font-medium text-muted-foreground hover:bg-muted data-[status=active]:bg-navy data-[status=active]:text-primary-foreground";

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
    <button type="button" onClick={() => void signOut()} className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-input bg-background px-3.5 text-sm font-medium hover:bg-muted">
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-5">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-navy">Admin</h1>
          <p className="truncate text-sm text-muted-foreground">Signed in as {userEmail}</p>
        </div>
        {signOutButton}
      </div>
      <nav aria-label="Admin sections" className="mt-5 flex gap-1.5 overflow-x-auto border-b pb-3">
        <Link to="/admin" activeOptions={{ exact: true }} className={tab}>Overview</Link>
        <Link to="/admin/orders" activeOptions={{ includeSearch: false }} className={tab}>Orders</Link>
        <Link to="/admin/products" className={tab}>Products</Link>
        <Link to="/admin/inquiries" className={tab}>Quote requests</Link>
      </nav>
      <div className="mt-6"><Outlet /></div>
    </div>
  );
}

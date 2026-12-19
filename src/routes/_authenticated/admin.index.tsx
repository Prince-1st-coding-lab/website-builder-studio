import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, ClipboardList, Package, Quote, TrendingUp } from "lucide-react";
import { AdminError, AdminNotFound, EmptyState, formatDate, StatusBadge } from "@/components/admin/AdminBits";
import { adminInquiriesQuery, adminOrdersQuery, adminProductsQuery } from "@/lib/admin";
import { summarizeOrders } from "@/lib/admin-logic";
import { formatRWF } from "@/lib/catalog";

export const Route = createFileRoute("/_authenticated/admin/")({
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([queryClient.ensureQueryData(adminOrdersQuery), queryClient.ensureQueryData(adminProductsQuery), queryClient.ensureQueryData(adminInquiriesQuery)]);
  },
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: OverviewPage,
});

const card = "group rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm sm:p-5";

function OverviewPage() {
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);
  const { data: products } = useSuspenseQuery(adminProductsQuery);
  const { data: inquiries } = useSuspenseQuery(adminInquiriesQuery);
  const summary = summarizeOrders(orders);
  const newQuotes = inquiries.filter((q) => q.status === "new").length;
  const activeProducts = products.filter((p) => p.is_active).length;
  const recent = [...orders].sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at)).slice(0, 6);
  const metrics = [
    { label: "Pending orders", value: String(summary.newOrders), hint: "Awaiting confirmation", to: "/admin/orders", icon: ClipboardList, tone: "text-warning bg-warning/10" },
    { label: "Orders in progress", value: String(summary.inProgress), hint: "Confirmed and processing", to: "/admin/orders", icon: TrendingUp, tone: "text-primary bg-primary/10" },
    { label: "New quote requests", value: String(newQuotes), hint: `${inquiries.length} total requests`, to: "/admin/inquiries", icon: Quote, tone: "text-warning bg-warning/10" },
    { label: "Visible products", value: String(activeProducts), hint: `${products.length - activeProducts} currently hidden`, to: "/admin/products", icon: Package, tone: "text-success bg-success/10" },
  ] as const;

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-xs font-semibold uppercase tracking-[0.15em] text-primary">Business snapshot</p><h2 className="mt-1 text-xl font-bold tracking-tight text-navy">Overview</h2><p className="mt-1 text-sm text-muted-foreground">A quick look at your store activity.</p></div>
        <Link to="/products" className="text-sm font-medium text-primary hover:underline">View public shop <ArrowRight className="ml-1 inline size-4" /></Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ label, value, hint, to, icon: Icon, tone }) => (
          <Link key={label} to={to} className={card}>
            <div className="flex items-center justify-between gap-2"><p className="text-xs font-medium text-muted-foreground">{label}</p><span className={`grid size-9 place-items-center rounded-xl ${tone}`}><Icon className="size-4" /></span></div>
            <p className="mt-4 text-3xl font-bold tracking-tight text-navy">{value}</p><p className="mt-1 text-xs text-muted-foreground">{hint}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-primary">Open section <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" /></span>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-3 xl:grid-cols-[minmax(0,1.3fr)_minmax(260px,0.7fr)]">
        <div className="rounded-2xl border bg-card p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3"><div><h3 className="font-semibold text-navy">Recent orders</h3><p className="mt-1 text-xs text-muted-foreground">Latest customer activity</p></div><Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">All orders <ArrowRight className="size-3.5" /></Link></div>
          <div className="mt-4">
            {recent.length === 0 ? <EmptyState>No orders yet. New website orders will appear here.</EmptyState> : <ul className="divide-y">{recent.map((o) => <li key={o.id} className="flex items-center justify-between gap-3 py-3 first:pt-0"><div className="min-w-0"><p className="truncate text-sm font-semibold text-navy">{o.order_number} · {o.customer_name}</p><p className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)} · {formatRWF(Number(o.total))}</p></div><StatusBadge status={o.status} /></li>)}</ul>}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-4 sm:p-5">
          <h3 className="font-semibold text-navy">Sales summary</h3><p className="mt-1 text-xs text-muted-foreground">Based on orders marked completed.</p>
          <p className="mt-5 text-2xl font-bold tracking-tight text-navy">{formatRWF(summary.completedSales)}</p><p className="mt-1 text-xs text-muted-foreground">Completed sales</p>
          <div className="mt-5 grid grid-cols-2 gap-2 border-t pt-4"><div><p className="text-xs text-muted-foreground">All orders</p><p className="mt-1 text-lg font-semibold text-navy">{orders.length}</p></div><div><p className="text-xs text-muted-foreground">All products</p><p className="mt-1 text-lg font-semibold text-navy">{products.length}</p></div></div>
          <Link to="/admin/inquiries" className="mt-5 flex items-center justify-between rounded-xl bg-muted/60 p-3 text-sm hover:bg-muted"><span><span className="block font-semibold text-navy">Quote requests</span><span className="text-xs text-muted-foreground">{newQuotes} need attention</span></span><ArrowRight className="size-4 text-primary" /></Link>
        </div>
      </div>
    </section>
  );
}

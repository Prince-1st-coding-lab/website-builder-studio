import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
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

const card = "block rounded-xl border bg-card p-4 transition-colors hover:border-primary sm:p-5";

function Stat({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-2xl font-bold text-navy">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </>
  );
}

function OverviewPage() {
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);
  const { data: products } = useSuspenseQuery(adminProductsQuery);
  const { data: inquiries } = useSuspenseQuery(adminInquiriesQuery);
  const summary = summarizeOrders(orders);
  const newQuotes = inquiries.filter((q) => q.status === "new").length;
  const shown = products.filter((p) => p.is_active).length;
  const recent = orders.slice(0, 5);

  return (
    <section>
      <h2 className="text-lg font-semibold text-navy">Overview</h2>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link to="/admin/orders" search={{ status: "pending" }} className={card}>
          <Stat label="New orders" value={String(summary.newOrders)} hint="Waiting to be confirmed" />
        </Link>
        <Link to="/admin/orders" className={card}>
          <Stat label="Orders in progress" value={String(summary.inProgress)} hint="Confirmed, not yet completed" />
        </Link>
        <Link to="/admin/inquiries" className={card}>
          <Stat label="New quote requests" value={String(newQuotes)} hint={`${inquiries.length} in total`} />
        </Link>
        <Link to="/admin/products" className={card}>
          <Stat label="Products in the shop" value={String(shown)} hint={`${products.length - shown} hidden`} />
        </Link>
      </div>
      <div className="mt-3 rounded-xl border bg-card p-4 sm:p-5">
        <Stat label="Completed sales" value={formatRWF(summary.completedSales)} hint="Total of orders marked as completed" />
      </div>

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
        <h2 className="text-lg font-semibold text-navy">Latest orders</h2>
        <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">All orders<ArrowRight className="size-4" /></Link>
      </div>
      <div className="mt-4">
        {recent.length === 0 ? (
          <EmptyState>No orders yet. New orders from the website checkout appear here.</EmptyState>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {recent.map((o) => (
              <li key={o.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium text-navy">{o.order_number} · {o.customer_name}</p>
                  <p className="text-xs text-muted-foreground">{formatDate(o.created_at)} · {formatRWF(Number(o.total))}</p>
                </div>
                <StatusBadge status={o.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

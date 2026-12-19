import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { AdminError, AdminNotFound, EmptyState, formatDate, SelectField, StatusBadge } from "@/components/admin/AdminBits";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { adminOrdersQuery } from "@/lib/admin";
import { formatRWF } from "@/lib/catalog";
import { ORDER_STATUSES, PAYMENT_STATUSES, statusLabel } from "@/lib/orders";

export const Route = createFileRoute("/_authenticated/admin/orders")({
  validateSearch: z.object({ status: z.string().optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(adminOrdersQuery),
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: OrdersPage,
});

function OrdersPage() {
  const { status } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: { status: string } | { payment_status: string } }) => {
      const { error } = await supabase.from("orders").update(v.patch).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Order updated"); return queryClient.invalidateQueries({ queryKey: adminOrdersQuery.queryKey }); },
    onError: () => toast.error("Could not update the order. Please try again."),
  });

  const filter = ORDER_STATUSES.find((s) => s === status);
  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...orders].filter((o) => (!filter || o.status === filter) && (!q || [o.order_number, o.customer_name, o.customer_phone].some((v) => v.toLowerCase().includes(q)))).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  }, [orders, filter, search]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold text-navy">Orders <span className="font-normal text-muted-foreground">({shown.length})</span></h2><p className="mt-1 text-sm text-muted-foreground">Review orders, contact customers and update fulfilment.</p></div><div className="w-full sm:w-64"><SelectField label="Order status" value={filter ?? "all"} options={["all", ...ORDER_STATUSES]} format={(s) => s === "all" ? "All orders" : statusLabel(s)} onChange={(v) => void navigate({ to: ".", search: v === "all" ? {} : { status: v }, replace: true })} /></div></div>
      <div className="relative mt-4 max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order, customer or phone…" aria-label="Search orders" /></div>

      <div className="mt-4 space-y-3">
        {shown.length === 0 && <EmptyState>{orders.length === 0 ? "No orders yet. New orders from website checkout appear here." : "No orders match these filters."}</EmptyState>}
        {shown.map((o) => (
          <article key={o.id} className="rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-navy">{o.order_number}</h3><p className="mt-1 text-xs text-muted-foreground">{formatDate(o.created_at)}</p></div><StatusBadge status={o.status} /></div>
            <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div className="min-w-0 space-y-1"><p className="font-semibold text-navy">{o.customer_name}</p><p><a href={`tel:${o.customer_phone}`} className="text-primary hover:underline">{o.customer_phone}</a></p><p className="text-muted-foreground">{o.delivery_method === "delivery" ? `Delivery to: ${o.delivery_address ?? "Address not provided"}` : "Pickup from the office"}</p>{o.delivery_note && <p className="text-muted-foreground">Note: {o.delivery_note}</p>}<a href={`https://wa.me/${o.customer_phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="mt-2 inline-flex h-9 items-center rounded-lg border border-input px-3 text-xs font-semibold text-primary hover:bg-muted">Contact on WhatsApp</a></div>
              <div className="min-w-0 rounded-xl bg-muted/40 p-3"><ul className="space-y-2">{o.order_items.map((i) => <li key={i.id} className="flex justify-between gap-3"><span className="min-w-0">{i.product_name} × {i.quantity}</span><span className="shrink-0 text-muted-foreground">{formatRWF(Number(i.line_total))}</span></li>)}</ul><p className="mt-3 flex justify-between border-t pt-3 font-semibold text-navy"><span>Total (cash)</span><span>{formatRWF(Number(o.total))}</span></p></div>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 sm:max-w-md"><SelectField label="Order status" value={o.status} options={ORDER_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: o.id, patch: { status: v } })} /><SelectField label="Payment" value={o.payment_status} options={PAYMENT_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: o.id, patch: { payment_status: v } })} /></div>
          </article>
        ))}
      </div>
    </section>
  );
}

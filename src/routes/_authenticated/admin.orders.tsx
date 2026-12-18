import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { z } from "zod";
import { AdminError, AdminNotFound, EmptyState, formatDate, SelectField, StatusBadge } from "@/components/admin/AdminBits";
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
  const update = useMutation({
    mutationFn: async (v: { id: string; patch: { status: string } | { payment_status: string } }) => {
      const { error } = await supabase.from("orders").update(v.patch).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Order updated");
      return queryClient.invalidateQueries({ queryKey: adminOrdersQuery.queryKey });
    },
    onError: () => toast.error("Could not update the order. Please try again."),
  });

  const filter = ORDER_STATUSES.find((s) => s === status);
  const shown = filter ? orders.filter((o) => o.status === filter) : orders;

  return (
    <section>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3">
        <h2 className="text-lg font-semibold text-navy">Orders <span className="font-normal text-muted-foreground">({shown.length})</span></h2>
        <SelectField
          label="Show"
          value={filter ?? "all"}
          options={["all", ...ORDER_STATUSES]}
          format={(s) => (s === "all" ? "All orders" : statusLabel(s))}
          onChange={(v) => void navigate({ to: ".", search: v === "all" ? {} : { status: v }, replace: true })}
        />
      </div>

      <div className="mt-4 space-y-4">
        {shown.length === 0 && <EmptyState>{orders.length === 0 ? "No orders yet. New orders from the website checkout appear here." : "No orders with this status."}</EmptyState>}
        {shown.map((o) => (
          <article key={o.id} className="rounded-xl border bg-card p-4 sm:p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-navy">{o.order_number}</h3>
                <p className="text-xs text-muted-foreground">{formatDate(o.created_at)}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>

            <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <p className="font-medium">{o.customer_name}</p>
                <p><a href={`tel:${o.customer_phone}`} className="text-primary hover:underline">{o.customer_phone}</a></p>
                <p className="text-muted-foreground">{o.delivery_method === "delivery" ? `Delivery to: ${o.delivery_address ?? ""}` : "Pickup from the office"}</p>
                {o.delivery_note && <p className="text-muted-foreground">Note: {o.delivery_note}</p>}
              </div>
              <div className="min-w-0">
                <ul className="space-y-1">
                  {o.order_items.map((i) => (
                    <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] gap-3">
                      <span className="min-w-0">{i.product_name} × {i.quantity}</span>
                      <span className="shrink-0 text-muted-foreground">{formatRWF(Number(i.line_total))}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 flex justify-between border-t pt-2 font-semibold text-navy"><span>Total (cash)</span><span>{formatRWF(Number(o.total))}</span></p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 border-t pt-4 sm:max-w-md">
              <SelectField label="Order status" value={o.status} options={ORDER_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: o.id, patch: { status: v } })} />
              <SelectField label="Payment" value={o.payment_status} options={PAYMENT_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: o.id, patch: { payment_status: v } })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { AdminError, AdminNotFound, EmptyState, formatDate, SelectField, StatusBadge } from "@/components/admin/AdminBits";
import { supabase } from "@/integrations/supabase/client";
import { adminInquiriesQuery } from "@/lib/admin";
import { INQUIRY_STATUSES } from "@/lib/orders";

export const Route = createFileRoute("/_authenticated/admin/inquiries")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminInquiriesQuery),
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
  component: InquiriesPage,
});

function InquiriesPage() {
  const { data: inquiries } = useSuspenseQuery(adminInquiriesQuery);
  const queryClient = useQueryClient();
  const update = useMutation({
    mutationFn: async (v: { id: string; status: string }) => {
      const { error } = await supabase.from("inquiries").update({ status: v.status }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Quote request updated");
      return queryClient.invalidateQueries({ queryKey: adminInquiriesQuery.queryKey });
    },
    onError: () => toast.error("Could not update the quote request. Please try again."),
  });

  return (
    <section>
      <h2 className="text-lg font-semibold text-navy">Quote requests <span className="font-normal text-muted-foreground">({inquiries.length})</span></h2>
      <div className="mt-4 space-y-4">
        {inquiries.length === 0 && <EmptyState>No quote requests yet.</EmptyState>}
        {inquiries.map((q) => (
          <article key={q.id} className="rounded-xl border bg-card p-4 sm:p-5">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
              <div className="min-w-0">
                <h3 className="truncate font-semibold text-navy">{q.reference_code}</h3>
                <p className="text-xs text-muted-foreground">{formatDate(q.created_at)}</p>
              </div>
              <StatusBadge status={q.status} />
            </div>
            <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <p className="font-medium">{q.customer_name}{q.company_name ? ` · ${q.company_name}` : ""}</p>
                <p><a href={`tel:${q.phone}`} className="text-primary hover:underline">{q.phone}</a></p>
                <p className="truncate"><a href={`mailto:${q.email}`} className="text-primary hover:underline">{q.email}</a></p>
                {q.location && <p className="text-muted-foreground">{q.location}</p>}
              </div>
              <div className="min-w-0 space-y-1">
                <ul>{q.inquiry_items.map((i) => <li key={i.id}>{i.product_name} × {i.quantity}</li>)}</ul>
                {q.message && <p className="whitespace-pre-line text-muted-foreground">{q.message}</p>}
              </div>
            </div>
            <div className="mt-4 border-t pt-4 sm:max-w-52">
              <SelectField label="Status" value={q.status} options={INQUIRY_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: q.id, status: v })} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

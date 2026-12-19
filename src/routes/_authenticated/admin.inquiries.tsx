import { useMemo, useState } from "react";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { AdminError, AdminNotFound, EmptyState, formatDate, SelectField, StatusBadge } from "@/components/admin/AdminBits";
import { Input } from "@/components/ui/input";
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
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const update = useMutation({
    mutationFn: async (v: { id: string; status: string }) => {
      const { error } = await supabase.from("inquiries").update({ status: v.status }).eq("id", v.id);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Quote request updated"); return queryClient.invalidateQueries({ queryKey: adminInquiriesQuery.queryKey }); },
    onError: () => toast.error("Could not update the quote request. Please try again."),
  });

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...inquiries].filter((item) => (status === "all" || item.status === status) && (!q || [item.reference_code, item.customer_name, item.company_name ?? "", item.phone, item.email].some((v) => v.toLowerCase().includes(q)))).sort((a, b) => Date.parse(b.created_at) - Date.parse(a.created_at));
  }, [inquiries, search, status]);

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-xl font-bold text-navy">Quote requests <span className="font-normal text-muted-foreground">({shown.length})</span></h2><p className="mt-1 text-sm text-muted-foreground">Track customer enquiries and follow up quickly.</p></div><div className="w-full sm:w-60"><SelectField label="Request status" value={status} options={["all", ...INQUIRY_STATUSES]} format={(s) => s === "all" ? "All requests" : s.replaceAll("_", " ")} onChange={setStatus} /></div></div>
      <div className="relative mt-4 max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, reference, phone or email…" aria-label="Search quote requests" /></div>
      <div className="mt-4 space-y-3">
        {shown.length === 0 && <EmptyState>{inquiries.length === 0 ? "No quote requests yet." : "No quote requests match these filters."}</EmptyState>}
        {shown.map((q) => (
          <article key={q.id} className="rounded-2xl border bg-card p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="font-semibold text-navy">{q.reference_code}</h3><p className="mt-1 text-xs text-muted-foreground">{formatDate(q.created_at)}</p></div><StatusBadge status={q.status} /></div>
            <div className="mt-4 grid gap-4 text-sm md:grid-cols-2">
              <div className="min-w-0 space-y-1"><p className="font-semibold text-navy">{q.customer_name}{q.company_name ? ` · ${q.company_name}` : ""}</p><p><a href={`tel:${q.phone}`} className="text-primary hover:underline">{q.phone}</a></p><p className="truncate"><a href={`mailto:${q.email}`} className="text-primary hover:underline">{q.email}</a></p>{q.location && <p className="text-muted-foreground">{q.location}</p>}<div className="flex flex-wrap gap-2 pt-2"><a href={`https://wa.me/${q.phone.replace(/[^0-9]/g, "")}`} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center rounded-lg border border-input px-3 text-xs font-semibold text-primary hover:bg-muted">WhatsApp customer</a><a href={`mailto:${q.email}`} className="inline-flex h-9 items-center rounded-lg border border-input px-3 text-xs font-semibold hover:bg-muted">Email customer</a></div></div>
              <div className="min-w-0 rounded-xl bg-muted/40 p-3"><p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Requested items</p><ul className="space-y-1">{q.inquiry_items.map((i) => <li key={i.id}>{i.product_name} × {i.quantity}</li>)}</ul>{q.message && <p className="mt-3 whitespace-pre-line border-t pt-3 text-muted-foreground">{q.message}</p>}</div>
            </div>
            <div className="mt-4 border-t pt-4 sm:max-w-52"><SelectField label="Request status" value={q.status} options={INQUIRY_STATUSES} disabled={update.isPending} onChange={(v) => update.mutate({ id: q.id, status: v })} /></div>
          </article>
        ))}
      </div>
    </section>
  );
}

import type { Availability, Product } from "@/lib/catalog";
import { cn } from "@/lib/utils";

export function AvailabilityBadge({ value, kind }: { value: Availability; kind: Product["kind"] }) {
  const label = kind === "service" ? "Service" : value;
  const tone = kind === "service" ? "text-primary" : value === "In stock" ? "text-success" : value === "Limited stock" ? "text-warning" : "text-muted-foreground";
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-semibold", tone)}>
      <span className="size-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

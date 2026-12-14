import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { Fragment } from "react";

/** Page container with breadcrumbs for catalogue pages. Header and footer come from the root layout. */
export function CatalogShell({ crumbs, children }: { crumbs: ReactNode[]; children: ReactNode }) {
  return (
    <div className="mx-auto max-w-6xl px-5 py-8 md:py-12">
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground [&_a]:font-medium [&_a]:text-primary [&_a:hover]:underline">
        {crumbs.map((c, i) => (
          <Fragment key={i}>
            {i > 0 && <ChevronRight className="size-3.5 shrink-0" />}
            {c}
          </Fragment>
        ))}
      </nav>
      {children}
    </div>
  );
}

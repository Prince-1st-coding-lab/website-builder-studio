import { cn } from "@/lib/utils";

/** `image` is a URL (site-hosted /images/... path or a full https address). */
export function ProductImage({ image, alt, className, eager = false }: { image: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden bg-secondary", className)}>
      <img src={image} alt={alt} width={800} height={600} loading={eager ? "eager" : "lazy"} decoding="async" className="size-full object-cover" />
    </div>
  );
}

import { Monitor } from "lucide-react";
import { productImage } from "@/lib/catalog";
import type { ImageKey } from "@/lib/product-images";
import { cn } from "@/lib/utils";

export function ProductImage({ image, alt, className, eager = false }: { image: ImageKey; alt: string; className?: string; eager?: boolean }) {
  const src = productImage(image);
  return (
    <div className={cn("relative aspect-[4/3] overflow-hidden bg-secondary", className)}>
      {src ? (
        <img src={src} alt={alt} width={800} height={600} loading={eager ? "eager" : "lazy"} decoding="async" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center text-primary/40"><Monitor className="size-10" /></div>
      )}
    </div>
  );
}

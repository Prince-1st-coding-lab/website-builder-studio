import { createFileRoute } from "@tanstack/react-router";
import { PHOTO_BUCKET, PHOTO_PATH } from "@/lib/admin-logic";

// Product photos uploaded by staff live in a private storage bucket; this public, read-only route serves them
// under a site-relative address so they load on any host. The path shape is checked before anything is fetched.
export const Route = createFileRoute("/api/public/photos/$")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const path = params._splat ?? "";
        if (!PHOTO_PATH.test(path)) return new Response("Not found", { status: 404 });
        const url = process.env["SUPABASE_URL"] ?? (import.meta.env["VITE_SUPABASE_URL"] as string | undefined);
        const key = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined);
        if (!url || !key) return new Response("Not configured", { status: 500 });
        const headers: Record<string, string> = { apikey: key };
        if (!key.startsWith("sb_")) headers["Authorization"] = `Bearer ${key}`;
        const res = await fetch(`${url}/storage/v1/object/authenticated/${PHOTO_BUCKET}/${path}`, { headers });
        if (!res.ok || !res.body) return new Response("Not found", { status: 404 });
        return new Response(res.body, {
          headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
        });
      },
    },
  },
});

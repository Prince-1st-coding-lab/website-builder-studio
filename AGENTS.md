<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Catalog
- Product categories, subcategories and products live in src/lib/catalog.ts and render at /categories/$category and /categories/$category/$sub; why: one static source keeps home links and pages in sync.
- Products carry slug, indicative RWF price (null = price on request), availability, images[] and specs; services (kind "service") are quoted via WhatsApp, never added to the cart; why: Phase 1 is frontend-only.
- Product photos are WebP files in public/images/products/<key>.webp, resolved by key in src/lib/product-images.ts; never use Lovable asset pointers (/__l5e/ URLs); why: the site deploys to Vercel and other hosts where those URLs don't resolve.
- Vercel: vercel.json sets bun install/build; nitro auto-detects the Vercel preset there (Cloudflare is only the fallback); why: zero-config deploy.

## Layout & commerce (Phase 1, frontend only)
- Header, footer, AI assistant and WhatsApp button live in __root.tsx via src/components/site/*; why: one shared shell for every page.
- Cart is client-side (src/lib/cart.tsx, localStorage, pure rules in cart-logic.ts with tests); checkout validates with src/lib/checkout.ts and hands the order off to WhatsApp, saving nothing; why: no backend until Phase 2.
- Colours are semantic tokens in src/styles.css (navy, primary blue, whatsapp, success, warning); use them, never raw colours; why: keep the IPAC identity consistent.

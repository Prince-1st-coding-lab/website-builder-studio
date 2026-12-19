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
- Categories, subcategories and products live in the Supabase tables (categories with parent_id, products, product_images, product_specifications); src/lib/catalog.server.ts maps them to the Category tree, the root route loads it once and components read it with useCatalog() from src/lib/use-catalog.ts; why: one load keeps header, pages and cart in sync.
- Products carry slug, RWF price (null = price on request), availability and kind; services (kind "service") are quoted via WhatsApp, never added to the cart; why: services are priced per job.
- Product photos are WebP files in public/images/products/<key>.webp and image_url columns store that site-relative path; never use Lovable asset pointers (/__l5e/ URLs); why: the site deploys to Vercel and other hosts where those URLs don't resolve.
- Photos staff upload go to the private Supabase storage bucket (browser client, admin-only RLS) and are served by the public read-only route src/routes/api/public/photos.$.ts; image_url stores that site-relative route path; why: the workspace blocks public buckets and addresses must work on any host.
- Vercel: vercel.json sets bun install/build; nitro auto-detects the Vercel preset there; server code needs SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY and SUPABASE_SERVICE_ROLE_KEY set on the host; why: order saving uses the service role.

## Layout & commerce
- Header, footer, AI assistant and WhatsApp button live in __root.tsx via src/components/site/*; why: one shared shell for every page.
- Cart is client-side (src/lib/cart.tsx, localStorage, pure rules in cart-logic.ts with tests); checkout calls placeOrder (src/lib/orders.functions.ts), which calls the place_order database function through the service-role client; the browser sends only slugs and quantities and the database prices the items; why: prices must never come from the client.
- Admin access is the 'admin' row in user_roles, checked by private.is_admin() in RLS; why: roles never live on profiles.
- Colours are semantic tokens in src/styles.css (navy, primary blue, whatsapp, success, warning); use them, never raw colours; why: keep the IPAC identity consistent.
- Staff pages live under src/routes/_authenticated/ (client-only gate, redirects to /auth) and read/write through the browser Supabase client with queries in src/lib/admin.ts; RLS is the enforcement, never the service-role client; why: the session lives in the browser and admin rights must be decided by the database.

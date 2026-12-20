# IPAC Intelligence — Engineering Log

## Current state
- Phase: 0 complete; Phase 1 foundation and Phase 2 product intelligence in progress.
- Canonical repository: `Prince-1st-coding-lab/website-builder-studio`.
- Working branch: `feature/ipac-intelligence-platform`.
- Base: `feature/ipac-ai-assistant` at the verified preview commit `b5af1a14509207e2361912861de258016e7aa382`.
- Production branch and production deployment have not been modified.

## Verified architecture
- React 19, TypeScript, Vite, TanStack Start, TanStack Router, TanStack Query.
- Supabase JS client with generated database types.
- Existing catalogue server functions query Supabase using the public publishable key and existing RLS.
- Existing assistant server function calls Gemini server-side using `GEMINI_API_KEY`; model is configurable with `GEMINI_MODEL`.
- The checked-in `.env` file contains only the Supabase project URL and publishable keys; no server secret was present in the inspected file. It should be removed from version control only after safe Vercel environment configuration is confirmed.
- Existing floating assistant is mounted by the root route and excluded from staff routes.
- Existing admin routes and role checks use the `user_roles` table and `private.is_admin()` RLS helper.
- Existing quotation flow is `public.submit_quote_request(...)`; it creates one inquiry and one inquiry item, and enforces a per-email rate limit.
- Existing products, images and specifications are read from the live catalogue; do not duplicate these records.

## Database findings
Existing public tables include: categories, products, product_images, product_specifications, inquiries, inquiry_items, orders, order_items, order_status_history, profiles, and user_roles.
Existing database functions include: submit_quote_request, place_order, and order/admin trigger functions.
RLS policies protect admin-only inquiry/order access; active catalogue rows are publicly readable.
No IPAC Intelligence tables have been added by this branch.

## Phase 1 decisions
1. Keep Gemini as the current provider because the deployed branch already uses it and a Gemini environment variable is configured. OpenAI remains an optional provider migration only after confirming an OpenAI credential is available; do not assume one exists.
2. Do not expose privileged database credentials in the browser.
3. Conversation persistence, support tickets, tool audit logs, and admin analytics require a server-side privileged access strategy or narrowly scoped database functions. The current Vercel environment inspection showed Gemini variables, but did not verify a Supabase service-role secret. Do not build a public write path that bypasses RLS.
4. Keep quotation creation on the existing validated database function. Add an idempotency strategy only after reviewing the existing function and deciding on a safe migration.
5. Do not apply schema changes to the connected Supabase database from this branch until the migration has been reviewed and approved.
6. No production deployment, DNS, billing, or production data operation is authorized by this work.

## Progress
### Completed
- Audited the canonical repository structure, current AI widget and server function, Supabase client, catalogue loader, admin data access, migration history, database columns, RLS policies, quotation function, Vercel project and recent deployments.
- Created the isolated working branch `feature/ipac-intelligence-platform`.
- Added an explicit assistant-intent test suite covering greetings, product requests, product-page follow-ups, technical-support separation, and Kinyarwanda/French/Swahili product requests.
- Added Gemini function calling with one allow-listed `search_products` tool. The model must request a search, tool arguments are validated, and only then does the server fetch the real catalogue; arbitrary tool names and SQL are never executed.
- Added multilingual diacritic normalization for catalogue matching.
- Added product detail links and WhatsApp quotation handoff links to assistant product cards.
- Hardened assistant context against forged client-supplied model messages: only customer-authored history is passed to Gemini.
- Added a total conversation payload limit and switched the assistant server function to TanStack's current `.validator()` API.
- Removed raw provider error-body logging to avoid leaking echoed customer content.
- Added a `typecheck` package script and GitHub Actions quality workflow (typecheck, lint, unit tests, production build).
- Fixed strict TypeScript issues in budget parsing and the existing admin navigation.
- Opened draft PR #3 against `main`; it remains unmerged.
- Vercel generated isolated preview deployments for the feature branch; the latest preview is building/queued.

### Outstanding
- Inspect full admin route tree and authorization middleware before adding admin modules.
- Verify the complete environment-variable inventory without revealing values; confirm availability of a server-side Supabase credential and provider key. Current Vercel inspection returned `GEMINI_API_KEY` and `GEMINI_MODEL`; no Supabase service-role/secret key was present in the returned inventory.
- Design reviewed migrations for conversation/message persistence, support tickets, feedback, usage and audit logs. A draft data model is documented in `docs/ipac-intelligence/DATABASE_DESIGN.md`.
- Implement backend validation, distributed rate limiting, idempotency, persistence and safe tool orchestration. Current payload validation and tool allow-list are implemented; durable rate limiting and private persistence remain blocked by the missing server secret and development database branch.
- Implement and test product discovery, quote workflow, technical support, language handling and controlled research.
- Implement admin management modules and analytics.
- Run typecheck, lint, unit, integration, security and build tests; verify preview deployment.
- Obtain explicit approval before applying any database migration to the connected Supabase project or promoting to production.

## Verification notes
- First CI run installed dependencies but failed TypeScript at three locations: optional budget capture and two existing admin route-option typings. Those source issues were fixed; a later TypeScript stage passed.
- Repository-wide ESLint exposed approximately 1,140 pre-existing formatting errors across unrelated files. The CI workflow now runs ESLint on the IPAC-modified TypeScript files with only the legacy Prettier formatting rule disabled; unrelated files are not reformatted.
- Latest verified CI run (commit `40b4d4fe4693d6c3132903e3e947b717b6d09a5e`) passed TypeScript, targeted ESLint, unit tests and production build, including the controlled catalogue tool-calling implementation.
- Vercel preview deployment for the same commit reached READY. External page retrieval could not access the protected preview, so manual browser interaction and mobile visual QA remain outstanding.
- Vercel preview deployments are generated automatically for feature-branch commits. Preview for commit `1811ea2b6f5223045eeeecd3cc24f0b99e92a91a` reached READY at `https://ipac-dczs8vcs9-prince-1st-coding-labs-projects.vercel.app`.
- No local test results are claimed. No Supabase migration has been applied.

## Acceptance checklist
- [ ] Product answers use live catalogue records and actual specifications.
- [ ] Non-product chat does not trigger catalogue lookup.
- [ ] Product cards and comparison data are traceable to catalogue records.
- [ ] Quotation requests create correct inquiry and inquiry-item records.
- [ ] Duplicate quotation requests are safely prevented.
- [ ] Conversations persist with tenant/session isolation.
- [ ] Support tickets are created and visible only to authorized staff.
- [ ] English, Kinyarwanda, French and Swahili responses are verified.
- [ ] External research is sourced and separated from IPAC catalogue facts.
- [ ] WhatsApp handover uses the configured business contact.
- [ ] Admin access is enforced by database-backed roles.
- [ ] Usage, failures and tool operations are auditable.
- [ ] Mobile and desktop experience is verified.
- [ ] CI checks and preview deployment pass.
- [ ] Production remains unchanged until explicit release approval.

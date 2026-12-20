# IPAC Intelligence — Database Design

## Verified existing business schema
The live Supabase project already contains:
- `products`, `categories`, `product_images`, `product_specifications` — canonical catalogue.
- `inquiries`, `inquiry_items` — quotation request records.
- `profiles`, `user_roles` — user and staff-role data.
- `orders`, `order_items`, `order_status_history` — order management.

Do not create duplicate catalogue, lead, quotation, customer-profile or order tables.

## Existing quotation function finding
`public.submit_quote_request(...)` currently validates customer fields and quantity, verifies the active product slug, applies a per-email throttle (maximum five requests in a rolling 15-minute window), and inserts one inquiry plus one inquiry item.

Verified function metadata:
- `SECURITY DEFINER = false`.
- Execute grants currently include `postgres` and `service_role`, not `anon` or `authenticated`.
- It accepts only one product per call and has no idempotency key.

Therefore, the browser must not call it directly. A server-side privileged access path is required. A new multi-item RPC should create one inquiry and all inquiry_items in one transaction, accept a validated idempotency key, and preserve the existing throttling and active-product validation. It must not create online payments or alter order records.

## Proposed AI tables
All new tables must have RLS enabled. No `anon` or `authenticated` public access policies should be added. Admin read/write policies should use the existing `private.is_admin()` authorization helper. Privileged server writes must be mediated by the signed session and application authorization layer; never expose the server secret key to the browser.

### `ai_conversations`
- `id uuid primary key`
- `session_hash text unique not null` — hash of the signed anonymous session token; never store the raw token
- `user_id uuid null references auth.users(id)`
- `status text` constrained to open, handed_off, closed
- `language text` constrained to en, rw, fr, sw
- `title text null`
- `created_at`, `updated_at`, `last_activity_at`

Indexes: `session_hash` unique; `user_id, last_activity_at desc`; `status, last_activity_at desc`.

### `ai_messages`
- `id uuid primary key`
- `conversation_id uuid not null references ai_conversations(id) on delete cascade`
- `sequence integer not null`
- `role text` constrained to user, assistant, tool
- `content text not null`
- `metadata jsonb not null default '{}'`
- `created_at`

Constraints: unique `(conversation_id, sequence)`; maximum message length enforced by server validation. Avoid storing unnecessary contact details in message metadata.

### `ai_support_tickets`
- `id uuid primary key`
- `conversation_id uuid null references ai_conversations(id)`
- `customer_name`, `customer_email`, `customer_phone` nullable
- `category text`, `summary text not null`, `details text`
- `priority text` constrained to low, normal, high, urgent
- `status text` constrained to open, assigned, waiting_customer, resolved, closed
- `assigned_to uuid null references auth.users(id)`
- timestamps

Indexes: `status, created_at desc`; `assigned_to, status`; `conversation_id`.

### `ai_feedback`
- `id uuid primary key`
- `conversation_id uuid not null references ai_conversations(id) on delete cascade`
- `message_id uuid null references ai_messages(id) on delete set null`
- `rating smallint not null` constrained to 1..5
- `comment text null`
- `created_at`

### `ai_usage_logs`
- `id uuid primary key`
- `conversation_id uuid null references ai_conversations(id) on delete set null`
- `provider text not null`, `model text not null`
- `request_id text null`
- `input_tokens integer null`, `output_tokens integer null`
- `estimated_cost_usd numeric null` — populated only from verified provider pricing, never guessed
- `status text not null`, `created_at`

### `ai_tool_logs`
- `id uuid primary key`
- `conversation_id uuid null references ai_conversations(id) on delete set null`
- `tool_name text not null`, `status text not null`
- `input_summary jsonb not null default '{}'`, `output_summary jsonb not null default '{}'`
- `duration_ms integer null`, `created_at`

Do not store raw API keys, full unredacted customer messages, or unrestricted provider payloads in logs.

### `ai_knowledge_documents`
- `id uuid primary key`
- `title text not null`, `source_type text not null`
- `source_url text null`, `storage_path text null`
- `content_hash text not null`, `status text not null`
- `created_by uuid null references auth.users(id)`
- timestamps

### `ai_document_chunks`
- `id uuid primary key`
- `document_id uuid not null references ai_knowledge_documents(id) on delete cascade`
- `chunk_index integer not null`, `content text not null`
- `search_vector tsvector`
- `metadata jsonb not null default '{}'`
- unique `(document_id, chunk_index)`

Use PostgreSQL full-text search initially. The `vector` extension is available in the extension catalog but is not currently installed; pgvector should be enabled only after selecting and verifying an embedding model and dimension.

### `ai_research_sources`
- `id uuid primary key`
- `conversation_id uuid null references ai_conversations(id) on delete set null`
- `url text not null`, `title text`, `publisher text`
- `published_at timestamptz null`, `retrieved_at timestamptz not null`
- `source_type text`, `trust_level text`, `summary text`

### `ai_settings`
- `key text primary key`
- `value jsonb not null`
- `updated_by uuid null references auth.users(id)`
- `updated_at timestamptz not null`

Do not store provider secrets in this table.

## Required environment
- `GEMINI_API_KEY` and `GEMINI_MODEL` already exist in Vercel.
- `SUPABASE_URL`, `IPAC_SESSION_SECRET`, and `SUPABASE_SECRET_KEY` are configured in Vercel Preview and Development. The secret key is Sensitive and must remain server-only.
- The production Supabase project has the additive AI schema deployed. The new AI tables are empty, RLS-enabled, and admin-only for authenticated access.
- Server-side conversation persistence uses an HttpOnly signed session cookie. Only its SHA-256 hash is stored in `ai_conversations.session_hash`; raw session tokens are never written to the database.

## Migration and release gate
- This is a design document only; no SQL migration has been applied.
- A Supabase development branch is required to validate schema, RLS, RPC behavior and rollback without touching production.
- Supabase branch creation may incur compute charges. Confirm the organization and exact cost before creating it.
- Production migration and production deployment remain blocked until preview acceptance tests pass and the user explicitly authorizes release.

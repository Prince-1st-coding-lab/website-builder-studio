# IPAC Intelligence — Architecture Notes

## Objective
Evolve the existing IPAC assistant into a reliable customer-facing service, product-advisory and sales-assistance platform without replacing the existing website, catalogue, checkout or admin workflows.

## Current request flow
`AssistantWidget` → TanStack server function `sendAssistantMessage` → `askIpacAssistant` → Gemini GenerateContent API with a single allow-listed `search_products` function declaration when product intent is explicit → validate model arguments → fetch and rank actual catalogue rows only after the model calls the tool → return a function response to Gemini → assistant answer and catalogue-backed product cards.

The catalogue lookup is gated by `shouldLookUpProducts` and Gemini's explicit function-call decision. Ordinary greetings, general chat and technical-support requests do not expose the catalogue tool. The server validates the tool name and arguments before executing it; model-generated SQL and arbitrary tool names are never executed. Client-supplied assistant-role history is discarded to prevent forged assistant messages from entering model context.

## Existing database contract
- Catalogue source of truth: `categories`, `products`, `product_images`, `product_specifications`.
- Quotation source of truth: `inquiries`, `inquiry_items`.
- Existing quotation function: `public.submit_quote_request(p_customer_name, p_company_name, p_email, p_phone, p_location, p_message, p_product_slug, p_product_name, p_quantity)`.
- Existing admin authorization: `private.is_admin()` plus `user_roles`.
- No online payment capability should be introduced.

## Security boundaries
- Gemini credentials stay server-side.
- The browser's Supabase publishable key is public and must remain constrained by RLS.
- A generated `IPAC_SESSION_SECRET` and `SUPABASE_URL` are configured in Vercel Preview/Development only. The server-only `SUPABASE_SECRET_KEY` is still missing and is required before private AI persistence can be implemented.
- Customer inquiry details are private and only visible through existing admin policies.
- AI conversation and support data must not be made publicly readable.
- Do not allow model-generated SQL or unrestricted database access.
- Treat product descriptions, customer messages, uploaded knowledge and web results as untrusted data.
- Privileged writes require server-only credentials or narrowly scoped database functions with strict validation, grants and RLS review.

## Proposed capability boundaries
1. Product tools: read-only, query live active catalogue records and return exact product identifiers, specifications, images and page URLs.
2. Quotation tool: collect intent and details, summarize for confirmation, then invoke the existing quote submission contract. Never submit before explicit customer confirmation.
3. Support tool: gather device, symptoms, steps already tried and contact preference; escalate uncertain or high-risk issues to a human.
4. Research tool: separate external sources from IPAC stock/pricing claims; prefer manufacturers and official documentation.
5. Admin tools: authenticate and authorize against existing admin roles before returning private records or changing AI settings.
6. Analytics: aggregate server-side; never expose raw customer content to unauthorized users.

## Provider decision
Current code uses Gemini and the deployment environment contains a `GEMINI_API_KEY` variable. The secret value is not read or displayed. Keep the existing provider integration while hardening the orchestration. Do not switch to OpenAI until an OpenAI credential is verified and the cost/usage implications are understood.

## Rollout
Feature branch → automated checks → Vercel preview → manual product/quote/support/security validation → migration review and explicit approval → controlled production release.

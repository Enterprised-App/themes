# Enterprised themes

One of three enterprised.app projects that ship as one product: this repo, the app (`~/Documents/GitHub/enterprised-app`, Enterprised-App/app) and the website (`~/Documents/website`, Enterprised-App/website).

- Run `npm test && npm run typecheck && npm run test:themes` before finishing.
- A new theme requirement goes in `packages/testkit/src/checks.js` and in "What every theme has" in README.md.
- When a theme needs something new from the app (a store API path, binding, or store.json field), add it in the app in the same task, and update `packages/testkit/src/contract.js` and the mock in `platform.worker.js`.
- Adding or renaming a theme means updating `themes.json` and the website's theme pages.
- A push to `main` publishes builds that real stores use on their next publish. Don't push a theme that needs an app change before the app is deployed.

## Agent discovery and SEO rules (check these on every template task)

Most of this belongs to the platform, not to templates. The app's store worker (`workers/lib/seo.ts`, `platformPath`) already answers `/robots.txt`, `/sitemap.xml`, `/products.xml`, `/llms.txt`, `*.md` and `/mcp` on a store's domain, and rewrites each page's `<head>` (title, description, canonical, Open Graph, JSON-LD, markdown alternate). So a template must not build any of that.

**Required in every template (checked by `basics`, advisory today):**
- A `<title>`, a viewport meta, exactly one `<h1>` per page, alt text on every image.
- Never write your own canonical, Open Graph or JSON-LD for `/` or `/products/:id`: the platform replaces them. Only add JSON-LD for page types the platform does not cover (e.g. leads and portfolio pages).
- Never add routes at `/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/mcp`, `/chat` or `*.md`: the platform answers those first.
- Keep store text escaped (already a required check) so markdown and JSON-LD stay safe.

**Do in the platform once, never per template (open items in the app repo):**
- `Link` response headers (api-catalog, service-doc, describedby), `Accept: text/markdown` negotiation, `Content-Signal` in robots.txt, `/.well-known/*` files (api-catalog, mcp/server-card.json, agent-skills index), `agent:` meta tags and Search for Agents. Add them in the store worker next to `rewriteHead`, so every store gets them without a theme rebuild.
- WebMCP tools (`document.modelContext`): inject a script like `/chat.js` does, driven by the store's own products, instead of putting it in each template.

**Not now. Revisit only when the condition is true:**
- OAuth/OIDC discovery, protected-resource metadata, auth.md: when the store MCP or a public API accepts OAuth. Today it is a bearer token, so publishing them would be false.
- x402, MPP, Universal Commerce Protocol, ACP: when the app can take payment or create orders through that protocol. Today checkout is Razorpay or Cashfree, and no protocol is implemented. Never publish a manifest for a protocol we do not run.
- Poppy with `auth`, DNS-AID, DNSSEC: when we have an agent identity or sessions, and DNS access for the store domain. DNS records cannot come from a template.
- Declarative WebMCP on forms (`toolname`, `tooldescription` on the add-to-cart and lead forms): worth it for leads and portfolio templates only once the platform WebMCP script exists; then add it as an advisory check.

When a task touches a template's head, pages, routes or forms, re-read this list. If a "Not now" condition has become true, say so and propose the work; if a "Required" rule is missing from `checks.js`, add the check.

## Currencies
The worker (`createStoreWorker`) prices the store in the shopper's currency before any theme code runs (`packages/commerce/src/currency.ts`, from `store.currencies`). Themes must format with `money(minor, store.currency)` and never write ₹ or assume INR. Rates and parity are mirrored in the app's `workers/lib/currency-pure.ts`, the website's `lib/currency.tsx` and `billing-pure.ts`: change all four together.

## Docs websites (Manual) and Node APIs
`themes/manual` is a documentation website (`kind: "docs"`) on Fumadocs. Its pages are the store's `pages` (written in the admin's editor); a page's first tag is its sidebar group, and `docs.nav` in store.json orders groups and pages. Fumadocs needs Node APIs, so Manual's wrangler.jsonc sets `nodejs_compat`: `scripts/package.mjs` copies it into the manifest as `flags`, the testkit harness uses it, and the app's `themeBuild` passes it as `compatibility_flags`. Push Manual only after the app with that change is deployed, or its stores will fail to start.

## Collections (the store's own content)

An owner declares `collections` in `store.json` (id, name, fields) and gets a dashboard page for each. The platform adds their entries to the STORE data as `store.entries[<collection id>]`, a list of `{ id, title, ...field values }`. Themes render them like any other data: read `store.entries?.testimonials ?? []`, and render nothing when it is empty. Treat every value as untrusted text (React escapes it; never use `dangerouslySetInnerHTML` on an entry). Only `url` and `image` fields are guaranteed to be web addresses. Do not add a theme feature that needs a particular collection: it must degrade to nothing.

The shared commerce package already does the rendering: `/c/:collection` (route module `@enterprised/commerce/routes/collection`, add `route("c/:collection", "routes/collection.tsx")` to a new theme), a home-page section for collections with `home: true` (injected by `StoreDocument`), and footer links (`StoreFooter`). A theme that has its own document or footer (Tanya, Manual) must call `HomeCollections` and `collectionLinks` itself. The `collections` testkit check covers all of it.

Members: the owner can turn on `store.members.accounts` (sign in with an emailed 6-digit code, page at `/account`) and `store.members.newsletter` (a confirm-by-email box). `StoreDocument` renders both under every page (`MembersStrip`), so a theme needs only the `route("account", "routes/account.tsx")` line (re-export `@enterprised/commerce/routes/account`). The store worker (`server.ts`) keeps the session token in an HttpOnly cookie and sends it to the platform as a Bearer token; the page's scripts never see it. Do not add password fields, and do not store anything about a member in the browser. The `members` testkit check covers it.

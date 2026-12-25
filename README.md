# Enterprised themes

Storefront themes for [Enterprised](https://enterprised.app). Every theme takes payments through **Razorpay or Cashfree**, picked by the store owner (themes don't know or care which one), and checks delivery and tracks parcels through **Delhivery**.

| Theme | Preview |
| --- | --- |
| Enterprised | https://enterprised.enterprised.app |
| Kraft | https://kraft.enterprised.app |
| Noir | https://noir.enterprised.app |
| Market | https://market.enterprised.app |
| Bloom | https://bloom.enterprised.app |
| Halo | https://halo.enterprised.app |
| Linen | https://linen.enterprised.app |
| Scoop | https://scoop.enterprised.app |
| Wharf | https://wharf.enterprised.app |
| Cacao | https://cacao.enterprised.app |
| Ghani | https://ghani.enterprised.app |
| Comb | https://comb.enterprised.app |
| Orbit | https://orbit.enterprised.app |
| Tanya (portfolio) | https://tanya.enterprised.app |
| Shipfolio (portfolio) | https://shipfolio.enterprised.app |
| Verso (portfolio) | https://verso.enterprised.app |
| Umber (portfolio) | https://umber.enterprised.app |
| Keyforce (services) | https://keyforce.enterprised.app |
| Nudge (software, leads) | https://nudge.enterprised.app |
| Anvil (developer tool, leads) | https://anvil.enterprised.app |

## How a theme works

Every theme is a React Router app on Cloudflare Workers, built on `packages/commerce` (`@enterprised/commerce`): cart, checkout with coupon and referral codes, delivery check, order tracking, and the store worker.

- `themes/<id>/app/`: the theme's routes, layout and `theme.css`.
- `packages/commerce/src/routes/`: pages every theme can re-export: `/track`, `/pages/:slug`, `/blog`, `/blog/:slug`. Re-export by name (`export { loader, meta, default } from ...`), never `export *`, or React Router can't see the loader in the browser.
- `packages/commerce/src/motion/`: the minimal Motion storefront Halo, Linen, Orbit and Scoop share (`@enterprised/commerce/motion`). A theme picks its hero (`center`, `split`, `spotlight`) in `app/theme.ts` and its look in `theme.css`.
- Options such as sizes are real products with `variantOf` (the parent's id) and `option` (the label), so each has its own price and checkout needs nothing new.
- `themes/<id>/store.json`: sample data for the preview, and the starting data of a new store. Prices are in paise.
- One compiled theme serves every store that uses it. Enterprised publishes a store with its `store.json` as the `STORE` binding and the owner's `custom.css` as `CUSTOM_CSS`.
- Checkout, payment confirmation and the customer MCP server run on the Enterprised store API (the `PLATFORM` service binding), so the website, the mobile app and AI agents share one set of orders.

`themes.json` lists the themes and their preview URLs. The enterprised.app themes page reads it.

## Full-fledged templates (Tanya)

Newer templates, starting with **Tanya** (`kind: "portfolio"`), keep every component, page and style inside `themes/<id>/app/`. Nothing is re-exported from a shared package, so an owner's agent (Claude Code, Codex) can change any part of the template without touching other stores. Only the document shell, `useStore()` and the Worker come from `@enterprised/commerce`. Content comes from the store's `store.json`: for a portfolio that is `portfolio` (projects, about, contact), plus `posts`, `pages` and `contact`. The contact form posts to `/api/leads`, so messages land in the enquiries list (an email is enough; no phone needed). Images the sample store uses live in the theme's `public/`.

## Documentation websites (Manual)

**Manual** (`kind: "docs"`) is a docs website on Fumadocs: sidebar, search and a table of contents. Owners write pages in the admin's editor; the first tag of a page is its group, and `docs` in store.json (`nav: [{ group, pages: [slug…] }]`) sets the order. Pages open at `/docs/<slug>` and `/pages/<slug>`. It needs the `nodejs_compat` flag, which the build manifest carries.

## What every theme has

Product pages with a reviews section and form (photos, verified buyer badge, store replies) and product questions, product choices that don't change the price (`choices: { label, values }`, e.g. grind size), a cart sidebar and a `/cart` page (`cart: "drawer" | "page"` in the store; Kraft and Linen default to the page), `/checkout`, `/track`, `/blog`, `/pages/:slug` with About, Refunds and cancellation, Privacy policy and Terms pages, and a preview bar on the preview site. Shops also get what the owner switches on in the app, from the shared package, so no theme codes it: on-site promotions (bars, banners, countdowns, free-shipping bars, popups that collect an email), checkout offers, loyalty points and referral codes at checkout (for a signed-in member), a referral or affiliate link (`/r/<code>`, `/a/<code>`), the product types (a link to another site, a group, made to order, personalised text) and Google or passkey sign-in on `/account`. A theme's product page gets the product types by rendering `ChoicePicker`, which every theme already does. The app serves each store's `sitemap.xml` and `robots.txt`.

## Test

```sh
npm run test:themes                                   # build every theme, then test it
npm run test:themes -- halo --random 200              # one theme against 200 random stores
npm run test:themes -- --load 500 --concurrency 20    # latency with a 1000-product store
```

`packages/testkit` runs each compiled theme as Enterprised runs a store, with a mock store API, so no app is needed. It does not run a browser: clicks, the cart sidebar and form submission are not tested. Rules live in `packages/testkit/src/checks.js`; add an entry to add a rule. What themes get from the app is in `packages/testkit/src/contract.js`.

## Develop

```sh
npm install
cd themes/enterprised && npx react-router dev
npm test && npm run typecheck && npm run build
```

## Release

Previews live at `<id>.enterprised.app`. DNS is one proxied wildcard record (`*.enterprised.app`, AAAA `100::`); each theme's `wrangler.jsonc` adds its own route, so a new theme needs no DNS change.

Every push to `main` builds all themes, publishes them to the `build` branch (`<id>/manifest.json`, `server/`, `client/`, made by `scripts/package.mjs`) and deploys the previews. Stores pick up a new build the next time they publish.

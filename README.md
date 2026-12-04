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
| Orbit | https://orbit.enterprised.app |

## How a theme works

Every theme is a React Router app on Cloudflare Workers, built on `packages/commerce` (`@enterprised/commerce`): cart, checkout with coupon and referral codes, delivery check, order tracking, and the store worker.

- `themes/<id>/app/`: the theme's routes, layout and `theme.css`.
- `packages/commerce/src/routes/`: pages every theme can re-export: `/track`, `/pages/:slug`, `/blog`, `/blog/:slug`. Re-export by name (`export { loader, meta, default } from ...`), never `export *`, or React Router can't see the loader in the browser.
- `packages/commerce/src/motion/`: the minimal Motion storefront Halo, Linen and Orbit share (`@enterprised/commerce/motion`). A theme picks its hero (`center`, `split`, `spotlight`) in `app/theme.ts` and its look in `theme.css`.
- Options such as sizes are real products with `variantOf` (the parent's id) and `option` (the label), so each has its own price and checkout needs nothing new.
- `themes/<id>/store.json`: sample data for the preview, and the starting data of a new store. Prices are in paise.
- One compiled theme serves every store that uses it. Enterprised publishes a store with its `store.json` as the `STORE` binding and the owner's `custom.css` as `CUSTOM_CSS`.
- Checkout, payment confirmation and the customer MCP server run on the Enterprised store API (the `PLATFORM` service binding), so the website, the mobile app and AI agents share one set of orders.

`themes.json` lists the themes and their preview URLs. The enterprised.app themes page reads it.

## Develop

```sh
npm install
cd themes/enterprised && npx react-router dev
npm test && npm run typecheck && npm run build
```

## Release

Previews live at `<id>.enterprised.app`. DNS is one proxied wildcard record (`*.enterprised.app`, AAAA `100::`); each theme's `wrangler.jsonc` adds its own route, so a new theme needs no DNS change.

Every push to `main` builds all themes, publishes them to the `build` branch (`<id>/manifest.json`, `server/`, `client/`, made by `scripts/package.mjs`) and deploys the previews. Stores pick up a new build the next time they publish.

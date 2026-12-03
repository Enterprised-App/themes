# Enterprised themes

Storefront themes for [Enterprised](https://enterprised.app). Each folder in `themes/` is a complete, dependency-free Cloudflare Worker:

- `worker.js`: renders the store and handles checkout (Razorpay or Cashfree, chosen by the store owner)
- `store.json`: store name, currency and products (prices in the smallest unit, e.g. paise)
- `theme.css`: the look
- `wrangler.jsonc`: preview deployment only

`themes.json` lists the themes, the files a new store copies, and each live preview URL. The enterprised.app themes page reads it.

## Add a theme

1. Copy `themes/enterprised` to `themes/<id>` and change the `name` in its `wrangler.jsonc` to `enterprised-theme-<id>`.
2. Add an entry to `themes.json`.
3. Push to `main`. The workflow deploys every theme preview to workers.dev (repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).

Preview locally: `cd themes/<id> && npx wrangler dev`.

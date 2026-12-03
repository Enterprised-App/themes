# Enterprised themes

Storefront themes for [Enterprised](https://enterprised.app). Every theme takes payments through **Razorpay or Cashfree**, picked by the store owner. Themes don't know or care which one.

| Theme | Preview |
| --- | --- |
| Enterprised | https://enterprised-theme-enterprised.graycup-enterprises.workers.dev |
| Kraft | https://enterprised-theme-kraft.graycup-enterprises.workers.dev |
| Noir | https://enterprised-theme-noir.graycup-enterprises.workers.dev |

## How a theme works

Each folder in `themes/` is a complete, dependency-free Cloudflare Worker:

- `worker.js`: renders the store. Calls `handlePayments()` first.
- `payments.js`: generated copy of `lib/payments.js`. Don't edit it in place.
- `store.json`: name, tagline, currency and products. Prices are in the smallest unit (paise).
- `theme.css`: the look.
- `wrangler.jsonc`: preview deployment.

`themes.json` lists the themes, the files a store copies, and each preview URL. The enterprised.app themes page reads it.

## Payments contract

Server (`worker.js`):

```js
const res = await handlePayments(request, env, store);
if (res) return res; // serves /checkout.js, /api/checkout, /api/verify
```

Browser:

```html
<script src="/checkout.js" defer></script>
<button data-buy="product-id" data-qty="2">Buy</button>   <!-- one-click -->
<script>Checkout.buy([{ id: "a", qty: 1 }, { id: "b", qty: 3 }])</script> <!-- cart -->
```

Listen for `checkout:result` (`{ paid, orderId, cancelled }`) and `checkout:error` (`{ message }`) on `document` and show them in your theme's own style. Cashfree needs the buyer's phone. By default the browser's prompt asks for it; set `Checkout.askPhone = async () => "9876543210"` to use your own dialog (see `kraft`).

Prices are always worked out on the server from `store.json`; the browser sends only product ids and quantities. Payments are verified on the server: Razorpay by HMAC signature, Cashfree by looking up the order status.

Store environment: `PAYMENT_PROVIDER` (`razorpay` or `cashfree`), `PAYMENT_KEY_ID`, and secret `PAYMENT_KEY_SECRET`. Cashfree App IDs that start with `TEST` use the sandbox.

## Develop

```sh
cd themes/kraft
npx wrangler dev --var PAYMENT_PROVIDER:razorpay --var PAYMENT_KEY_ID:rzp_test_xxx --var PAYMENT_KEY_SECRET:xxx
```

After editing `lib/payments.js`: `node scripts/sync.mjs && node --test`.

## Add a theme

1. Copy a theme folder to `themes/<id>` and set `name` in its `wrangler.jsonc` to `enterprised-theme-<id>`.
2. Add it to `themes.json`.
3. Push to `main`. CI tests payments, checks the copies are in sync, and deploys every preview (repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`).

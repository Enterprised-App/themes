// Enterprised theme: clean neutral storefront, yellow call to action. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
import { handlePayments } from "./payments.js";
import { handleShipping } from "./shipping.js";
import store from "./store.json";
import css from "./theme.css";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (minor) => new Intl.NumberFormat("en-IN", { style: "currency", currency: store.currency }).format(minor / 100);

export default {
	async fetch(request, env) {
		const handled = (await handlePayments(request, env, store)) ?? (await handleShipping(request, env));
		if (handled) return handled;
		const { pathname } = new URL(request.url);
		if (pathname === "/theme.css") return new Response(css, { headers: { "content-type": "text/css", "cache-control": "public, max-age=300" } });
		if (pathname === "/") return new Response(page(), { headers: { "content-type": "text/html; charset=utf-8" } });
		return new Response("Not found", { status: 404 });
	},
};

function page() {
	const cards = store.products.map((p) => `
		<article class="card">
			${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}
			<div class="card-body">
				<h2>${esc(p.name)}</h2>
				<p class="muted">${esc(p.description)}</p>
				<p class="price">${money(p.price)}</p>
				<button class="btn" data-buy="${esc(p.id)}">Buy now</button>
			</div>
		</article>`).join("");
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${esc(store.name)}</title><meta name="description" content="${esc(store.tagline)}">
	<link rel="stylesheet" href="/theme.css">
	<script src="/checkout.js" defer></script>
	<script src="/shipping.js" defer></script>
</head>
<body>
	<div class="container">
		<header class="header"><a class="brand" href="/">${esc(store.name)}</a></header>
		<section class="hero"><h1>${esc(store.name)}</h1><p>${esc(store.tagline)}</p></section>
		<main class="grid">${cards}</main>
		<section class="ship" aria-label="Delivery">
			<form data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
			<form data-track><label for="ship-awb">Track your order</label><div><input id="ship-awb" name="waybill" placeholder="Tracking number" required><button class="btn">Track</button></div><output aria-live="polite"></output></form>
		</section>
		<footer class="footer">© ${new Date().getFullYear()} ${esc(store.name)}</footer>
	</div>
	<script>
		const toast = (msg) => { const t = Object.assign(document.createElement("div"), { className: "toast", role: "status", textContent: msg }); document.body.append(t); setTimeout(() => t.remove(), 4000); };
		document.addEventListener("checkout:result", (e) => e.detail.cancelled || toast(e.detail.paid ? "Payment received. Thank you!" : "Payment not completed."));
		document.addEventListener("checkout:error", (e) => toast(e.detail.message));
	</script>
</body>
</html>`;
}

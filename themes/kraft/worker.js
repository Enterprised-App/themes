// Kraft theme: warm editorial rows, serif type. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
// Pages: / (catalogue), /products/<id>, /checkout. The cart (window.Cart from checkout.js) opens from the header.
import { checkoutPage, handlePayments } from "./payments.js";
import { handleShipping } from "./shipping.js";
import store from "./store.json";
import css from "./theme.css";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (minor) => new Intl.NumberFormat("en-IN", { style: "currency", currency: store.currency }).format(minor / 100);
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });
const href = (p) => `/products/${encodeURIComponent(p.id)}`;

export default {
	async fetch(request, env) {
		const handled = (await handlePayments(request, env, store)) ?? (await handleShipping(request, env));
		if (handled) return handled;
		const { pathname } = new URL(request.url);
		if (pathname === "/theme.css") return new Response(css, { headers: { "content-type": "text/css", "cache-control": "public, max-age=300" } });
		if (pathname === "/") return html(home());
		if (pathname === "/checkout") return html(layout(`Checkout · ${store.name}`, checkoutPage(store)));
		const id = pathname.match(/^\/products\/([^/]+)\/?$/)?.[1];
		const product = id && store.products.find((p) => p.id === decodeURIComponent(id));
		if (product) return html(productPage(product));
		return html(layout("Not found", `<section class="intro"><h1>Page not found</h1><p>That page doesn't exist. <a href="/">Back to the shop</a></p></section>`), 404);
	},
};

function home() {
	const rows = store.products.map((p) => `
		<article class="row">
			<a href="${href(p)}" tabindex="-1" aria-hidden="true">${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : "<div></div>"}</a>
			<div>
				<h2><a href="${href(p)}">${esc(p.name)}</a></h2>
				<p>${esc(p.description)}</p>
				<div class="price">${money(p.price)}</div>
				<div class="buy">
					<button class="btn" data-add="${esc(p.id)}">Add to cart</button>
					<button class="btn btn-plain" data-buy-now="${esc(p.id)}">Buy now</button>
				</div>
			</div>
		</article>`).join("");
	return layout(store.name, `
		<section class="intro"><h1>${esc(store.tagline)}</h1></section>
		<main>${rows}</main>
		<section class="ship" aria-label="Delivery">
			<form data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
			<form data-track><label for="ship-awb">Track your order</label><div><input id="ship-awb" name="waybill" placeholder="Tracking number" required><button class="btn">Track</button></div><output aria-live="polite"></output></form>
		</section>`, store.tagline);
}

function productPage(p) {
	return layout(`${p.name} · ${store.name}`, `
		<a class="back" href="/">← All goods</a>
		<main class="pdp">
			${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : "<div></div>"}
			<div>
				<h1>${esc(p.name)}</h1>
				<div class="price">${money(p.price)}</div>
				<p>${esc(p.description)}</p>
				<div class="buy">
					<div class="qty"><button type="button" data-step="-1" data-for="qty" aria-label="Fewer">−</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-step="1" data-for="qty" aria-label="More">+</button></div>
					<button class="btn" data-add="${esc(p.id)}" data-qty-from="qty">Add to cart</button>
				</div>
				<button class="btn btn-plain btn-wide" data-buy-now="${esc(p.id)}" data-qty-from="qty">Buy now</button>
				<form class="ship ship-inline" data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
			</div>
		</main>`, p.description);
}

function layout(title, body, description = "") {
	// Names and prices for the cart drawer only; the server re-prices every checkout.
	const catalog = JSON.stringify(Object.fromEntries(store.products.map((p) => [p.id, { name: p.name, price: p.price, image: p.image ?? "" }]))).replace(/</g, "\\u003c");
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${esc(title)}</title>${description ? `<meta name="description" content="${esc(description)}">` : ""}
	<link rel="stylesheet" href="/theme.css">
	<script src="/checkout.js" defer></script>
	<script src="/shipping.js" defer></script>
</head>
<body>
	<div class="wrap">
		<header class="top">
			<a class="logo" href="/">${esc(store.name)}</a>
			<button class="cart-btn" id="open-cart" aria-controls="cart" aria-expanded="false">Cart (<span id="count">0</span>)</button>
		</header>
		${body}
		<footer class="foot">© ${new Date().getFullYear()} ${esc(store.name)}. Secure checkout.</footer>
	</div>

	<div class="scrim" id="scrim" hidden></div>
	<aside class="drawer" id="cart" aria-label="Cart" aria-hidden="true" inert>
		<div class="drawer-head"><h2>Your cart</h2><button class="btn btn-plain" id="close-cart">Close</button></div>
		<ul class="lines" id="lines"></ul>
		<p id="empty" class="muted">Your cart is empty.</p>
		<div id="foot"><p class="total"><span>Total</span><span id="total"></span></p><a class="btn btn-wide" href="/checkout">Checkout</a></div>
	</aside>

	<script>
		const CATALOG = ${catalog};
		const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: ${JSON.stringify(store.currency)} });
		const $ = (id) => document.getElementById(id);
		addEventListener("DOMContentLoaded", () => {
			function render() {
				const cart = Cart.get();
				const ids = Object.keys(cart).filter((id) => CATALOG[id]);
				$("count").textContent = ids.reduce((n, id) => n + cart[id], 0);
				$("lines").replaceChildren(...ids.map((id) => {
					const li = document.createElement("li");
					li.innerHTML = '<span><a></a><small></small></span><span class="qty"><button aria-label="Fewer">−</button><output></output><button aria-label="More">+</button></span>';
					const [info, qty] = li.children;
					info.children[0].textContent = CATALOG[id].name; info.children[0].href = "/products/" + encodeURIComponent(id);
					info.children[1].textContent = fmt.format(CATALOG[id].price * cart[id] / 100);
					qty.children[1].textContent = cart[id];
					qty.children[0].onclick = () => Cart.set(id, cart[id] - 1);
					qty.children[2].onclick = () => Cart.set(id, cart[id] + 1);
					return li;
				}));
				$("empty").hidden = ids.length > 0;
				$("foot").hidden = ids.length === 0;
				$("total").textContent = fmt.format(ids.reduce((s, id) => s + CATALOG[id].price * cart[id], 0) / 100);
			}
			function toggle(open) {
				$("cart").classList.toggle("open", open); $("cart").inert = !open; $("cart").setAttribute("aria-hidden", String(!open));
				$("scrim").hidden = !open; $("open-cart").setAttribute("aria-expanded", String(open));
				(open ? $("close-cart") : $("open-cart")).focus();
			}
			document.addEventListener("cart:change", render);
			document.addEventListener("cart:added", () => toggle(true));
			$("open-cart").onclick = () => toggle(true);
			$("close-cart").onclick = () => toggle(false);
			$("scrim").onclick = () => toggle(false);
			addEventListener("keydown", (e) => { if (e.key === "Escape" && $("cart").classList.contains("open")) toggle(false); });
			render();
		});
	</script>
</body>
</html>`;
}

// Noir theme: featured hero, grid, cart drawer. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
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
		if (pathname === "/checkout") return html(layout(`Checkout / ${store.name}`, `<div class="page">${checkoutPage(store)}</div>`));
		const id = pathname.match(/^\/products\/([^/]+)\/?$/)?.[1];
		const product = id && store.products.find((p) => p.id === decodeURIComponent(id));
		if (product) return html(productPage(product));
		return html(layout("Not found", `<div class="page"><h1 class="big">Not found</h1><p><a href="/">Back to the shop</a></p></div>`), 404);
	},
};

function home() {
	const [hero, ...rest] = store.products;
	const item = (p) => `
		<article class="item">
			<a href="${href(p)}" class="item-link">
				${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}
				<h2>${esc(p.name)}</h2>
			</a>
			<span class="price">${money(p.price)}</span>
			<button class="btn btn-ghost" data-add="${esc(p.id)}">Add to cart</button>
		</article>`;
	return layout(store.name, `
	${hero ? `<section class="hero">
		${hero.image ? `<img src="${esc(hero.image)}" alt="">` : "<div></div>"}
		<div class="hero-copy">
			<span class="kicker">${esc(store.tagline)}</span>
			<h1><a href="${href(hero)}">${esc(hero.name)}</a></h1>
			<p>${esc(hero.description)}</p>
			<span class="price">${money(hero.price)}</span>
			<div class="actions"><button class="btn" data-add="${esc(hero.id)}">Add to cart</button><button class="btn btn-ghost" data-buy-now="${esc(hero.id)}">Buy now</button></div>
		</div>
	</section>` : ""}
	<main class="grid">${rest.map(item).join("")}</main>
	<section class="ship" aria-label="Delivery">
		<form data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
		<form data-track><label for="ship-awb">Track your order</label><div><input id="ship-awb" name="waybill" placeholder="Tracking number" required><button class="btn">Track</button></div><output aria-live="polite"></output></form>
	</section>`, store.tagline);
}

function productPage(p) {
	return layout(`${p.name} / ${store.name}`, `
	<main class="pdp">
		${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : "<div></div>"}
		<div class="pdp-copy">
			<a class="kicker" href="/">← ALL PRODUCTS</a>
			<h1>${esc(p.name)}</h1>
			<span class="price">${money(p.price)}</span>
			<p>${esc(p.description)}</p>
			<div class="qty"><button type="button" data-step="-1" data-for="qty" aria-label="Fewer">−</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="Quantity"><button type="button" data-step="1" data-for="qty" aria-label="More">+</button></div>
			<div class="actions"><button class="btn" data-add="${esc(p.id)}" data-qty-from="qty">Add to cart</button><button class="btn btn-ghost" data-buy-now="${esc(p.id)}" data-qty-from="qty">Buy now</button></div>
			<form class="ship-inline" data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
		</div>
	</main>`, p.description);
}

function layout(title, body, description = "") {
	// Names and prices for the cart UI only; the server re-prices every checkout.
	const catalog = JSON.stringify(Object.fromEntries(store.products.map((p) => [p.id, { name: p.name, price: p.price }]))).replace(/</g, "\\u003c");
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
	<header class="bar"><a class="logo" href="/">${esc(store.name)}</a><button class="cart-btn" id="open-cart" aria-controls="cart" aria-expanded="false">CART [<span id="count">0</span>]</button></header>
	${body}
	<footer class="foot">© ${new Date().getFullYear()} ${esc(store.name)} / ALL PRICES IN ${esc(store.currency)}</footer>

	<aside class="drawer" id="cart" aria-label="Cart" aria-hidden="true" inert>
		<div style="display:flex;justify-content:space-between;align-items:center"><h2>Cart</h2><button class="cart-btn" id="close-cart">CLOSE</button></div>
		<ul class="lines" id="lines"></ul>
		<div class="total"><span>TOTAL</span><span id="total"></span></div>
		<a class="btn" id="checkout" href="/checkout">Checkout</a>
	</aside>

	<script>
		const CATALOG = ${catalog};
		const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: ${JSON.stringify(store.currency)} });
		const $ = (id) => document.getElementById(id);
		addEventListener("DOMContentLoaded", () => {
			const drawer = $("cart");
			function render() {
				const cart = Cart.get();
				const ids = Object.keys(cart).filter((id) => CATALOG[id]);
				$("count").textContent = ids.reduce((n, id) => n + cart[id], 0);
				$("lines").replaceChildren(...ids.map((id) => {
					const li = document.createElement("li");
					li.innerHTML = "<span></span><span></span>";
					li.children[0].textContent = CATALOG[id].name + " × " + cart[id];
					li.children[1].textContent = fmt.format(CATALOG[id].price * cart[id] / 100) + " ";
					const rm = Object.assign(document.createElement("button"), { textContent: "✕", ariaLabel: "Remove " + CATALOG[id].name, onclick: () => Cart.set(id, 0) });
					li.children[1].append(rm);
					return li;
				}));
				$("total").textContent = fmt.format(ids.reduce((s, id) => s + CATALOG[id].price * cart[id], 0) / 100);
				$("checkout").hidden = ids.length === 0;
			}
			const toggle = (open) => { drawer.classList.toggle("open", open); drawer.inert = !open; drawer.setAttribute("aria-hidden", String(!open)); $("open-cart").setAttribute("aria-expanded", String(open)); };
			document.addEventListener("cart:change", render);
			document.addEventListener("cart:added", () => toggle(true));
			$("open-cart").onclick = () => toggle(true);
			$("close-cart").onclick = () => toggle(false);
			addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));
			render();
		});
	</script>
</body>
</html>`;
}

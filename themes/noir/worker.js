// Noir theme: featured hero, grid, multi-item cart drawer. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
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
	const [hero, ...rest] = store.products;
	const item = (p) => `
		<article class="item">
			${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}
			<h2>${esc(p.name)}</h2>
			<span class="price">${money(p.price)}</span>
			<button class="btn btn-ghost" data-add="${esc(p.id)}">Add to cart</button>
		</article>`;
	// Names and prices for the cart UI only; the server re-prices every checkout.
	const catalog = Object.fromEntries(store.products.map((p) => [p.id, { name: p.name, price: p.price }]));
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
	<header class="bar"><a class="logo" href="/">${esc(store.name)}</a><button class="cart-btn" id="open-cart" aria-controls="cart">CART [<span id="count">0</span>]</button></header>
	${hero ? `<section class="hero">
		${hero.image ? `<img src="${esc(hero.image)}" alt="">` : "<div></div>"}
		<div class="hero-copy">
			<span class="kicker">${esc(store.tagline)}</span>
			<h1>${esc(hero.name)}</h1>
			<p>${esc(hero.description)}</p>
			<span class="price">${money(hero.price)}</span>
			<div><button class="btn" data-add="${esc(hero.id)}">Add to cart</button></div>
		</div>
	</section>` : ""}
	<main class="grid">${rest.map(item).join("")}</main>
	<section class="ship" aria-label="Delivery">
		<form data-delivery-check><label for="ship-pin">Check delivery</label><div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn">Check</button></div><output aria-live="polite"></output></form>
		<form data-track><label for="ship-awb">Track your order</label><div><input id="ship-awb" name="waybill" placeholder="Tracking number" required><button class="btn">Track</button></div><output aria-live="polite"></output></form>
	</section>
	<footer class="foot">© ${new Date().getFullYear()} ${esc(store.name)} / ALL PRICES IN ${esc(store.currency)}</footer>

	<aside class="drawer" id="cart" aria-label="Cart" aria-hidden="true" inert>
		<div style="display:flex;justify-content:space-between;align-items:center"><h2>Cart</h2><button class="cart-btn" id="close-cart">CLOSE</button></div>
		<ul class="lines" id="lines"></ul>
		<div class="total"><span>TOTAL</span><span id="total"></span></div>
		<button class="btn" id="checkout">Checkout</button>
	</aside>

	<script>
		const CATALOG = ${JSON.stringify(catalog).replace(/</g, "\\u003c")};
		const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: ${JSON.stringify(store.currency)} });
		const KEY = "noir-cart";
		let cart = (JSON.parse(localStorage.getItem(KEY) || "{}"));
		for (const id in cart) if (!CATALOG[id]) delete cart[id];
		const $ = (id) => document.getElementById(id);
		const drawer = $("cart");

		function render() {
			localStorage.setItem(KEY, JSON.stringify(cart));
			const ids = Object.keys(cart);
			$("count").textContent = ids.reduce((n, id) => n + cart[id], 0);
			$("lines").replaceChildren(...ids.map((id) => {
				const li = document.createElement("li");
				li.innerHTML = "<span></span><span></span>";
				li.children[0].textContent = CATALOG[id].name + " × " + cart[id];
				li.children[1].textContent = fmt.format(CATALOG[id].price * cart[id] / 100) + " ";
				const rm = Object.assign(document.createElement("button"), { textContent: "✕", ariaLabel: "Remove " + CATALOG[id].name, onclick: () => { delete cart[id]; render(); } });
				li.children[1].append(rm);
				return li;
			}));
			$("total").textContent = fmt.format(ids.reduce((s, id) => s + CATALOG[id].price * cart[id], 0) / 100);
			$("checkout").disabled = ids.length === 0;
		}
		const toggle = (open) => { drawer.classList.toggle("open", open); drawer.inert = !open; drawer.setAttribute("aria-hidden", String(!open)); };
		const flash = (msg) => { const f = Object.assign(document.createElement("div"), { className: "flash", role: "status", textContent: msg }); document.body.append(f); setTimeout(() => f.remove(), 3500); };

		document.addEventListener("click", (e) => {
			const add = e.target.closest("[data-add]");
			if (!add) return;
			cart[add.dataset.add] = Math.min(99, (cart[add.dataset.add] || 0) + 1);
			render(); toggle(true);
		});
		$("open-cart").onclick = () => toggle(true);
		$("close-cart").onclick = () => toggle(false);
		addEventListener("keydown", (e) => e.key === "Escape" && toggle(false));
		$("checkout").onclick = async (e) => {
			e.target.disabled = true;
			await Checkout.buy(Object.entries(cart).map(([id, qty]) => ({ id, qty })));
			e.target.disabled = false;
		};
		document.addEventListener("checkout:result", (e) => {
			if (e.detail.cancelled) return;
			if (e.detail.paid) { cart = {}; render(); toggle(false); }
			flash(e.detail.paid ? "ORDER CONFIRMED" : "PAYMENT NOT COMPLETED");
		});
		document.addEventListener("checkout:error", (e) => flash(e.detail.message));
		render();
	</script>
</body>
</html>`;
}

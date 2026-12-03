// Enterprised theme: clean neutral storefront, yellow call to action. Payments: ./payments.js (provider-agnostic). Shipping: ./shipping.js (Delhivery).
// Pages: / (catalogue), /products/<id>, /track. The cart lives in localStorage and opens from the header.
import { handlePayments } from "./payments.js";
import { handleShipping } from "./shipping.js";
import store from "./store.json";
import css from "./theme.css";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (minor) => new Intl.NumberFormat("en-IN", { style: "currency", currency: store.currency }).format(minor / 100);
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8" } });

export default {
	async fetch(request, env) {
		const handled = (await handlePayments(request, env, store)) ?? (await handleShipping(request, env));
		if (handled) return handled;
		const { pathname } = new URL(request.url);
		if (pathname === "/theme.css") return new Response(css, { headers: { "content-type": "text/css", "cache-control": "public, max-age=300" } });
		if (pathname === "/") return html(home());
		if (pathname === "/track") return html(track());
		const id = pathname.match(/^\/products\/([^/]+)\/?$/)?.[1];
		const product = id && store.products.find((p) => p.id === decodeURIComponent(id));
		if (product) return html(productPage(product));
		return html(layout("Not found", `<section class="empty"><h1>Page not found</h1><p class="muted">That page doesn't exist.</p><a class="btn" href="/">Back to the shop</a></section>`), 404);
	},
};

function home() {
	const cards = store.products.map((p) => `
		<article class="card">
			<a href="/products/${encodeURIComponent(p.id)}" class="card-link">
				${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : `<span class="img-ph"></span>`}
				<span class="card-body"><h2>${esc(p.name)}</h2><span class="muted">${esc(p.description)}</span></span>
			</a>
			<div class="card-foot"><span class="price">${money(p.price)}</span><button class="btn btn-sm" data-add="${esc(p.id)}">Add to cart</button></div>
		</article>`).join("");
	return layout(store.name, `
		<section class="hero"><h1>${esc(store.name)}</h1><p>${esc(store.tagline)}</p></section>
		<main class="grid">${cards}</main>`, store.tagline);
}

function productPage(p) {
	return layout(`${p.name} · ${store.name}`, `
		<a class="back" href="/">← All products</a>
		<main class="pdp">
			<div class="pdp-media">${p.image ? `<img src="${esc(p.image)}" alt="${esc(p.name)}">` : `<span class="img-ph"></span>`}</div>
			<div class="pdp-info">
				<h1>${esc(p.name)}</h1>
				<p class="pdp-price price">${money(p.price)}</p>
				<p class="pdp-desc">${esc(p.description)}</p>
				<div class="pdp-buy">
					<label class="qty"><span class="sr-only">Quantity</span>
						<button type="button" data-step="-1" aria-label="Fewer">−</button><input id="qty" type="number" min="1" max="99" value="1" inputmode="numeric"><button type="button" data-step="1" aria-label="More">+</button>
					</label>
					<button class="btn" data-add="${esc(p.id)}" data-qty-from="qty">Add to cart</button>
				</div>
				<button class="btn btn-ghost pdp-now" data-buy-now="${esc(p.id)}">Buy now</button>
				<form class="ship-form" data-delivery-check>
					<label for="ship-pin">Check delivery</label>
					<div><input id="ship-pin" name="pin" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" placeholder="Pincode" required><button class="btn btn-sm">Check</button></div>
					<output aria-live="polite"></output>
				</form>
			</div>
		</main>`, p.description);
}

function track() {
	return layout(`Track your order · ${store.name}`, `
		<main class="narrow">
			<h1>Track your order</h1>
			<p class="muted">Enter the tracking number from your shipping email or SMS.</p>
			<form class="ship-form" data-track>
				<label for="ship-awb" class="sr-only">Tracking number</label>
				<div><input id="ship-awb" name="waybill" placeholder="Tracking number" required autofocus><button class="btn">Track</button></div>
				<output aria-live="polite"></output>
			</form>
		</main>`);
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
	<div class="container">
		<header class="header">
			<a class="brand" href="/">${esc(store.name)}</a>
			<nav class="nav" aria-label="Store">
				<a href="/">Shop</a>
				<a href="/track">Track order</a>
				<button class="cart-btn" id="open-cart" aria-controls="cart" aria-expanded="false">
					<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
					<span>Cart</span><span class="count" id="count" aria-label="items">0</span>
				</button>
			</nav>
		</header>
		${body}
		<footer class="footer"><span>© ${new Date().getFullYear()} ${esc(store.name)}</span><a href="/track">Track your order</a></footer>
	</div>

	<div class="scrim" id="scrim" hidden></div>
	<aside class="drawer" id="cart" aria-label="Cart" aria-hidden="true" inert>
		<div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" id="close-cart" aria-label="Close cart">✕</button></div>
		<ul id="lines" class="lines"></ul>
		<p id="empty" class="muted">Your cart is empty.</p>
		<div class="drawer-foot" id="foot">
			<p class="total"><span>Total</span><span id="total" class="price"></span></p>
			<button class="btn btn-block" id="checkout">Checkout</button>
		</div>
	</aside>

	<script>
		const CATALOG = ${catalog};
		const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: ${JSON.stringify(store.currency)} });
		const $ = (id) => document.getElementById(id);
		const KEY = "cart";
		let cart = JSON.parse(localStorage.getItem(KEY) || "{}");
		for (const id in cart) if (!CATALOG[id]) delete cart[id];
		const toast = (msg) => { const t = Object.assign(document.createElement("div"), { className: "toast", role: "status", textContent: msg }); document.body.append(t); setTimeout(() => t.remove(), 4000); };

		function render() {
			localStorage.setItem(KEY, JSON.stringify(cart));
			const ids = Object.keys(cart);
			$("count").textContent = ids.reduce((n, id) => n + cart[id], 0);
			$("lines").replaceChildren(...ids.map((id) => {
				const li = document.createElement("li");
				const p = CATALOG[id];
				li.innerHTML = '<img alt=""><div><a></a><span class="muted"></span><span class="qty qty-sm"><button aria-label="Fewer">−</button><span></span><button aria-label="More">+</button></span></div><button class="icon-btn" aria-label="Remove">✕</button>';
				const [img, info, rm] = li.children;
				img.src = p.image; img.hidden = !p.image;
				info.children[0].textContent = p.name; info.children[0].href = "/products/" + encodeURIComponent(id);
				info.children[1].textContent = fmt.format(p.price * cart[id] / 100);
				const [less, n, more] = info.children[2].children;
				n.textContent = cart[id];
				less.onclick = () => { if (--cart[id] < 1) delete cart[id]; render(); };
				more.onclick = () => { cart[id] = Math.min(99, cart[id] + 1); render(); };
				rm.onclick = () => { delete cart[id]; render(); };
				rm.setAttribute("aria-label", "Remove " + p.name);
				return li;
			}));
			$("empty").hidden = ids.length > 0;
			$("foot").hidden = ids.length === 0;
			$("total").textContent = fmt.format(ids.reduce((s, id) => s + CATALOG[id].price * cart[id], 0) / 100);
		}
		function toggle(open) {
			$("cart").setAttribute("aria-hidden", String(!open)); $("cart").inert = !open;
			$("cart").classList.toggle("open", open); $("scrim").hidden = !open;
			$("open-cart").setAttribute("aria-expanded", String(open));
			if (open) $("close-cart").focus(); else $("open-cart").focus();
		}
		const qtyInput = () => Math.max(1, Math.min(99, parseInt($("qty")?.value, 10) || 1));
		document.addEventListener("click", (e) => {
			const add = e.target.closest("[data-add]");
			if (add) { cart[add.dataset.add] = Math.min(99, (cart[add.dataset.add] || 0) + (add.dataset.qtyFrom ? qtyInput() : 1)); render(); toggle(true); return; }
			const step = e.target.closest("[data-step]");
			if (step) { $("qty").value = Math.max(1, Math.min(99, qtyInput() + Number(step.dataset.step))); return; }
			const now = e.target.closest("[data-buy-now]");
			if (now && !now.disabled) { now.disabled = true; Checkout.buy([{ id: now.dataset.buyNow, qty: qtyInput() }]).finally(() => { now.disabled = false; }); }
		});
		$("open-cart").onclick = () => toggle(true);
		$("close-cart").onclick = () => toggle(false);
		$("scrim").onclick = () => toggle(false);
		document.addEventListener("keydown", (e) => { if (e.key === "Escape" && $("cart").classList.contains("open")) toggle(false); });
		$("checkout").onclick = async () => {
			const btn = $("checkout"); btn.disabled = true;
			try { await Checkout.buy(Object.entries(cart).map(([id, qty]) => ({ id, qty }))); } finally { btn.disabled = false; }
		};
		document.addEventListener("checkout:result", (e) => {
			if (e.detail.cancelled) return;
			toast(e.detail.paid ? "Payment received. Thank you!" : "Payment not completed.");
			if (e.detail.paid) { cart = {}; render(); toggle(false); }
		});
		document.addEventListener("checkout:error", (e) => toast(e.detail.message));
		render();
	</script>
</body>
</html>`;
}

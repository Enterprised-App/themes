// Provider-agnostic payments for Enterprised themes. Source of truth: lib/payments.js.
// `node scripts/sync.mjs` copies it into every theme as payments.js, so each theme stays a self-contained Worker.
//
// Theme contract:
//   Worker:  const res = await handlePayments(request, env, store); if (res) return res;
//            Render checkoutPage(store) inside the theme's layout at /checkout.
//   Page:    <script src="/checkout.js" defer></script> gives every page:
//            <button data-add="id">            add to the cart (data-qty="2" or data-qty-from="<input id>")
//            <button data-buy-now="id">        go straight to /checkout with just this product (data-buy is an alias)
//            <button data-step="1" data-for="qty">  change a quantity <input id="qty">
//            window.Cart: get() → { id: qty }, add(id, qty), set(id, qty), clear(), count()
//   Events:  document "cart:change" (detail: cart), "cart:added" ({ id, qty }), on load too.
//            "checkout:result" { paid, orderId, cancelled }, "checkout:error" { message, field }.
//   The cart is localStorage "cart". Theme scripts that use Cart should run on DOMContentLoaded (checkout.js is deferred).
// Env: PAYMENT_PROVIDER ("razorpay" | "cashfree"), PAYMENT_KEY_ID, secret PAYMENT_KEY_SECRET.
// Prices in store.json are in the smallest currency unit (paise).

const json = (data, status = 200) => Response.json(data, { status });

export class PaymentError extends Error {
	constructor(message, status = 400, extra = {}) { super(message); this.status = status; this.extra = extra; }
}

// Server-side pricing: the client only sends ids and quantities.
export function priceItems(store, items) {
	if (!Array.isArray(items) || items.length === 0 || items.length > 50) throw new PaymentError("Cart is empty");
	const lines = items.map(({ id, qty = 1 }) => {
		const product = store.products.find((p) => p.id === id);
		if (!product) throw new PaymentError(`Unknown product ${id}`);
		if (!Number.isInteger(qty) || qty < 1 || qty > 99) throw new PaymentError("Quantity must be 1-99");
		return { id, name: product.name, qty, amount: product.price * qty };
	});
	return { lines, amount: lines.reduce((sum, l) => sum + l.amount, 0) };
}

export const STATES = ["Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"];
const DIAL = [["+91", "India"], ["+1", "US / Canada"], ["+44", "UK"], ["+971", "UAE"], ["+966", "Saudi Arabia"], ["+974", "Qatar"], ["+965", "Kuwait"], ["+968", "Oman"], ["+65", "Singapore"], ["+61", "Australia"], ["+977", "Nepal"], ["+880", "Bangladesh"], ["+94", "Sri Lanka"], ["+49", "Germany"]];

// The buyer's details from the checkout form. Every order needs them; the browser checks too, but this is the check that counts.
export function cleanCustomer(c) {
	const need = (ok, field, message) => { if (!ok) throw new PaymentError(message, 400, { field }); };
	need(c && typeof c === "object", "name", "Enter your delivery details");
	const str = (k, max) => String(c[k] ?? "").trim().replace(/\s+/g, " ").slice(0, max);
	const out = {
		name: str("name", 80), dial: str("dial", 5), phone: str("phone", 20).replace(/\D/g, ""), email: str("email", 120),
		address: str("address", 300), landmark: str("landmark", 100), city: str("city", 60), state: str("state", 60), pincode: str("pincode", 6),
		country: "India", notes: str("notes", 300),
	};
	need(out.name.length >= 2, "name", "Enter your full name");
	need(DIAL.some(([d]) => d === out.dial), "dial", "Choose a country code");
	need(out.dial === "+91" ? /^[6-9]\d{9}$/.test(out.phone) : /^\d{6,14}$/.test(out.phone), "phone", "Enter a valid mobile number");
	need(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(out.email), "email", "Enter a valid email address");
	need(out.address.length >= 5, "address", "Enter your address");
	need(out.city.length >= 2, "city", "Enter your city");
	need(STATES.includes(out.state), "state", "Choose your state");
	need(/^[1-9]\d{5}$/.test(out.pincode), "pincode", "Enter a 6-digit pincode");
	return out;
}
const addressLine = (c) => [c.address, c.landmark && `Near ${c.landmark}`, c.city, `${c.state} ${c.pincode}`, c.country].filter(Boolean).join(", ");

const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

async function api(url, init) {
	const res = await fetch(url, init);
	const body = await res.json();
	if (!res.ok) throw new PaymentError("Payment provider error", 502, { provider: body });
	return body;
}

// Each adapter: createOrder → payload for the browser SDK; verify → boolean. Add a provider = add an adapter + a client branch.
export const providers = {
	razorpay: {
		sdk: "https://checkout.razorpay.com/v1/checkout.js",
		async createOrder(env, { orderId, amount, currency, store, lines, customer: c }) {
			// The order's notes carry the buyer and the delivery address, so they show in the Razorpay dashboard.
			const notes = { items: lines.map((l) => `${l.id}x${l.qty}`).join(","), name: c.name, phone: `${c.dial} ${c.phone}`, email: c.email, address: addressLine(c), notes: c.notes };
			const order = await api("https://api.razorpay.com/v1/orders", {
				method: "POST",
				headers: { authorization: `Basic ${btoa(`${env.PAYMENT_KEY_ID}:${env.PAYMENT_KEY_SECRET}`)}`, "content-type": "application/json" },
				body: JSON.stringify({ amount, currency, receipt: orderId, notes: Object.fromEntries(Object.entries(notes).filter(([, v]) => v).map(([k, v]) => [k, v.slice(0, 250)])) }),
			});
			return {
				keyId: env.PAYMENT_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency, name: store.name,
				description: lines.map((l) => `${l.name} × ${l.qty}`).join(", ").slice(0, 250),
				prefill: { name: c.name, email: c.email, contact: `${c.dial}${c.phone}` },
			};
		},
		async verify(env, { orderId, paymentId, signature }) {
			if (typeof signature !== "string" || !/^[a-f0-9]{64}$/.test(signature)) return false;
			const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYMENT_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
			const sig = Uint8Array.from(signature.match(/../g), (h) => parseInt(h, 16));
			return crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(`${orderId}|${paymentId}`)); // constant-time
		},
	},
	cashfree: {
		sdk: "https://sdk.cashfree.com/js/v3/cashfree.js",
		// Cashfree sandbox App IDs start with TEST.
		base: (env) => `https://${env.PAYMENT_KEY_ID.startsWith("TEST") ? "sandbox" : "api"}.cashfree.com/pg`,
		headers: (env) => ({ "x-client-id": env.PAYMENT_KEY_ID, "x-client-secret": env.PAYMENT_KEY_SECRET, "x-api-version": "2026-01-01", "content-type": "application/json" }),
		async createOrder(env, { orderId, amount, currency, customer: c, returnUrl }) {
			if (c.dial !== "+91") throw new PaymentError("This store takes payment from Indian (+91) mobile numbers only", 400, { field: "phone" });
			const order = await api(`${this.base(env)}/orders`, {
				method: "POST",
				headers: this.headers(env),
				body: JSON.stringify({
					order_id: orderId,
					order_amount: amount / 100,
					order_currency: currency,
					customer_details: { customer_id: `c_${c.phone}`, customer_phone: c.phone, customer_name: c.name, customer_email: c.email },
					order_note: addressLine(c).slice(0, 200),
					order_tags: Object.fromEntries(Object.entries({ address: c.address, landmark: c.landmark, city: c.city, state: c.state, pincode: c.pincode, notes: c.notes }).filter(([, v]) => v)),
					order_meta: { return_url: `${returnUrl}?order_id={order_id}` },
				}),
			});
			return { mode: env.PAYMENT_KEY_ID.startsWith("TEST") ? "sandbox" : "production", paymentSessionId: order.payment_session_id };
		},
		async verify(env, { orderId }) {
			if (!/^ord_[a-f0-9]{20}$/.test(orderId ?? "")) return false;
			const order = await api(`${this.base(env)}/orders/${orderId}`, { headers: this.headers(env) });
			return order.order_status === "PAID";
		},
	},
};

export async function handlePayments(request, env, store) {
	const url = new URL(request.url);
	if (url.pathname === "/checkout.js") return new Response(CLIENT, { headers: { "content-type": "text/javascript", "cache-control": "public, max-age=300" } });
	if (request.method !== "POST" || (url.pathname !== "/api/checkout" && url.pathname !== "/api/verify")) return null;

	const provider = providers[env.PAYMENT_PROVIDER];
	if (!provider || !env.PAYMENT_KEY_ID || !env.PAYMENT_KEY_SECRET) return json({ error: "Payments are not set up for this store yet." }, 503);
	try {
		const body = await request.json();
		if (url.pathname === "/api/verify") return json({ paid: await provider.verify(env, body) });
		const { lines, amount } = priceItems(store, body.items);
		const customer = cleanCustomer(body.customer);
		const orderId = `ord_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;
		const payload = await provider.createOrder(env, { orderId, amount, currency: store.currency, store, lines, customer, returnUrl: url.origin + "/checkout" });
		return json({ provider: env.PAYMENT_PROVIDER, sdk: provider.sdk, ...payload });
	} catch (e) {
		if (e instanceof PaymentError) {
			if (e.status >= 500) console.error(e.message, JSON.stringify(e.extra));
			return json({ error: e.message, field: e.extra.field }, e.status);
		}
		if (e instanceof SyntaxError) return json({ error: "Invalid request" }, 400);
		throw e;
	}
}

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
const field = (label, input, cls = "") => `<label class="co-field ${cls}"><span>${label}</span>${input}</label>`;

// The /checkout page body. Themes wrap it in their own layout and style the .co-* classes.
export function checkoutPage(store) {
	const catalog = JSON.stringify(Object.fromEntries(store.products.map((p) => [p.id, { name: p.name, price: p.price, image: p.image ?? "" }]))).replace(/</g, "\\u003c");
	return `<div class="co">
	<div class="co-grid" data-co-grid>
		<section class="co-main">
			<h1>Checkout</h1>
			<form id="co-form" class="co-form" data-currency="${esc(store.currency)}">
				<fieldset><legend>Contact</legend>
					${field("Full name", `<input name="name" autocomplete="name" required minlength="2" maxlength="80">`)}
					<div class="co-row co-phone">
						${field("Country code", `<select name="dial" autocomplete="tel-country-code" required>${DIAL.map(([d, c]) => `<option value="${d}">${c} (${d})</option>`).join("")}</select>`)}
						${field("Mobile number", `<input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" required pattern="[0-9 ]{6,16}" maxlength="16">`)}
					</div>
					${field("Email", `<input name="email" type="email" autocomplete="email" required maxlength="120">`)}
				</fieldset>
				<fieldset><legend>Delivery address</legend>
					${field("Address", `<textarea name="address" rows="3" autocomplete="street-address" required minlength="5" maxlength="300" placeholder="House or flat number, building, street, area"></textarea>`)}
					${field(`Landmark <small>(optional)</small>`, `<input name="landmark" maxlength="100" placeholder="Near…">`)}
					<div class="co-row co-row-3">
						${field("Pincode", `<input name="pincode" inputmode="numeric" autocomplete="postal-code" required pattern="[1-9][0-9]{5}" maxlength="6">`)}
						${field("City", `<input name="city" autocomplete="address-level2" required minlength="2" maxlength="60">`)}
						${field("State", `<select name="state" autocomplete="address-level1" required><option value="">Select</option>${STATES.map((st) => `<option>${st}</option>`).join("")}</select>`)}
					</div>
					<output class="co-hint" data-co-pin aria-live="polite"></output>
					<p class="co-hint">Country: India. We deliver within India only.</p>
				</fieldset>
				<fieldset><legend>Order notes <small>(optional)</small></legend>
					${field(`<span class="co-sr">Order notes</span>`, `<textarea name="notes" rows="3" maxlength="300" placeholder="Delivery instructions, a gift message…"></textarea>`)}
				</fieldset>
			</form>
		</section>
		<aside class="co-summary" aria-label="Order summary">
			<h2>Order summary</h2>
			<ul class="co-lines" data-co-lines></ul>
			<p class="co-total"><span>Total</span><span data-co-total></span></p>
			<button class="btn btn-block co-pay" form="co-form" data-co-pay>Pay</button>
			<p class="co-error" role="alert" data-co-error></p>
			<p class="co-hint">You'll pay on a secure page from our payment partner.</p>
		</aside>
	</div>
	<section class="co-message" data-co-empty hidden><h1>Your cart is empty</h1><p>Add something you like, then come back here to check out.</p><a class="btn" href="/">Continue shopping</a></section>
	<section class="co-message" data-co-done hidden><h1>Thank you!</h1><p>Your order is confirmed. Your order number is <strong data-co-order></strong>. Keep it for any questions about your order.</p><a class="btn" href="/">Continue shopping</a></section>
	<script type="application/json" id="co-catalog">${catalog}</script>
</div>`;
}

// Browser side, served at /checkout.js. Theme-agnostic: no styles, only behaviour and events.
const CLIENT = `(() => {
	const emit = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
	const post = (path, body) => fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
	const loaded = {};
	const load = (src) => loaded[src] ??= new Promise((ok, fail) => document.head.append(Object.assign(document.createElement("script"), { src, onload: ok, onerror: fail })));
	const result = (r) => emit("checkout:result", r);
	const clamp = (n) => Math.max(1, Math.min(99, parseInt(n, 10) || 1));

	const KEY = "cart";
	const Cart = {
		get() { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } },
		save(cart) { localStorage.setItem(KEY, JSON.stringify(cart)); emit("cart:change", cart); },
		add(id, qty = 1) { const c = Cart.get(); c[id] = Math.min(99, (c[id] || 0) + clamp(qty)); Cart.save(c); emit("cart:added", { id, qty }); },
		set(id, qty) { const c = Cart.get(); if (qty < 1) delete c[id]; else c[id] = Math.min(99, qty); Cart.save(c); },
		clear() { Cart.save({}); },
		count() { return Object.values(Cart.get()).reduce((n, q) => n + q, 0); },
	};
	window.Cart = Cart;
	addEventListener("storage", (e) => { if (e.key === KEY) emit("cart:change", Cart.get()); });
	addEventListener("DOMContentLoaded", () => emit("cart:change", Cart.get()));

	const Checkout = {
		async buy(items, opts = {}) {
			try {
				const o = await post("/api/checkout", { items, customer: opts.customer });
				if (o.error) return emit("checkout:error", { message: o.error, field: o.field });
				await load(o.sdk);
				if (o.provider === "razorpay") {
					new Razorpay({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: o.name, description: o.description, prefill: o.prefill,
						handler: (r) => post("/api/verify", { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature })
							.then(({ paid }) => result({ paid, orderId: r.razorpay_order_id })),
						modal: { ondismiss: () => result({ paid: false, orderId: o.orderId, cancelled: true }) } }).open();
				} else if (o.provider === "cashfree") {
					Cashfree({ mode: o.mode }).checkout({ paymentSessionId: o.paymentSessionId, redirectTarget: "_self" });
				}
			} catch {
				emit("checkout:error", { message: "Something went wrong. Please try again." });
			}
		},
	};
	window.Checkout = Checkout;

	const qtyOf = (el) => { const src = el.dataset.qtyFrom && document.getElementById(el.dataset.qtyFrom); return clamp(src ? src.value : el.dataset.qty); };
	document.addEventListener("click", (e) => {
		const add = e.target.closest("[data-add]");
		if (add) return Cart.add(add.dataset.add, qtyOf(add));
		const now = e.target.closest("[data-buy-now], [data-buy]");
		if (now) return location.assign("/checkout?buy=" + encodeURIComponent(now.dataset.buyNow || now.dataset.buy) + "&qty=" + qtyOf(now));
		const step = e.target.closest("[data-step]");
		const input = step && document.getElementById(step.dataset.for || "qty");
		if (input) input.value = clamp(Number(input.value) + Number(step.dataset.step));
	});

	// The /checkout page (checkoutPage() in payments.js).
	const form = document.getElementById("co-form");
	if (form) {
		const $ = (s) => document.querySelector(s);
		const catalog = JSON.parse(document.getElementById("co-catalog").textContent);
		const q = new URLSearchParams(location.search);
		const single = q.get("buy");
		const items = single && catalog[single]
			? [{ id: single, qty: clamp(q.get("qty")) }]
			: Object.entries(Cart.get()).filter(([id]) => catalog[id]).map(([id, qty]) => ({ id, qty: clamp(qty) }));
		const fmt = new Intl.NumberFormat("en-IN", { style: "currency", currency: form.dataset.currency });
		const total = items.reduce((s, i) => s + catalog[i.id].price * i.qty, 0);
		const pay = $("[data-co-pay]"), error = $("[data-co-error]");
		const payLabel = "Pay " + fmt.format(total / 100);
		const show = (which) => { $("[data-co-grid]").hidden = true; $(which).hidden = false; scrollTo(0, 0); };

		$("[data-co-lines]").replaceChildren(...items.map(({ id, qty }) => {
			const p = catalog[id], li = document.createElement("li");
			li.innerHTML = "<img alt=''><span><b></b><small></small></span><span></span>";
			const [img, info, amount] = li.children;
			img.src = p.image; img.hidden = !p.image;
			info.children[0].textContent = p.name;
			info.children[1].textContent = "Qty " + qty;
			amount.textContent = fmt.format(p.price * qty / 100);
			return li;
		}));
		$("[data-co-total]").textContent = fmt.format(total / 100);
		pay.textContent = payLabel;
		if (!items.length && !q.get("order_id")) show("[data-co-empty]");

		try { const saved = JSON.parse(localStorage.getItem("checkout:details") || "{}"); for (const k in saved) if (form.elements[k]) form.elements[k].value = saved[k]; } catch {}

		const pin = form.elements.pincode, out = $("[data-co-pin]");
		pin.addEventListener("input", async () => {
			const v = pin.value.trim();
			out.textContent = "";
			if (!/^[1-9]\\d{5}$/.test(v)) return;
			const r = await fetch("/api/delivery?pin=" + v).then((res) => res.json()).catch(() => ({}));
			if (v !== pin.value.trim() || r.error || r.serviceable === undefined) return; // shipping not set up: say nothing
			out.textContent = r.serviceable ? "We deliver to " + (r.city || "this pincode") + (r.cod ? ". Cash on delivery available." : ".") : "We may not deliver to this pincode yet.";
			if (r.city && !form.elements.city.value) form.elements.city.value = r.city.toLowerCase().replace(/\\b\\w/g, (ch) => ch.toUpperCase());
		});
		form.addEventListener("input", (e) => e.target.removeAttribute("aria-invalid"));
		form.addEventListener("submit", async (e) => {
			e.preventDefault();
			error.textContent = "";
			const customer = Object.fromEntries(new FormData(form));
			const { notes, ...remember } = customer;
			localStorage.setItem("checkout:details", JSON.stringify(remember));
			sessionStorage.setItem("checkout:pending", single ? "buy" : "cart");
			pay.disabled = true; pay.textContent = "Processing…";
			await Checkout.buy(items, { customer });
			pay.disabled = false; pay.textContent = payLabel;
		});
		document.addEventListener("checkout:error", (e) => {
			error.textContent = e.detail.message;
			const f = e.detail.field && form.elements[e.detail.field];
			if (f) { f.setAttribute("aria-invalid", "true"); f.focus(); }
		});
		document.addEventListener("checkout:result", (e) => {
			pay.disabled = false; pay.textContent = payLabel;
			if (e.detail.cancelled) return;
			if (!e.detail.paid) { error.textContent = "Payment wasn't completed. You can try again."; return; }
			if (sessionStorage.getItem("checkout:pending") !== "buy") Cart.clear();
			sessionStorage.removeItem("checkout:pending");
			$("[data-co-order]").textContent = e.detail.orderId;
			show("[data-co-done]");
		});
	}

	// Redirect-based providers (Cashfree) come back to /checkout?order_id=
	const returned = new URLSearchParams(location.search).get("order_id");
	if (returned) {
		history.replaceState(null, "", location.pathname);
		const pay = document.querySelector("[data-co-pay]");
		if (pay) { pay.disabled = true; pay.textContent = "Confirming payment…"; }
		post("/api/verify", { orderId: returned }).then(({ paid }) => result({ paid, orderId: returned }));
	}
})();`;

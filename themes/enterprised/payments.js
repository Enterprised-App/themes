// Provider-agnostic payments for Enterprised themes. Source of truth: lib/payments.js.
// `node scripts/sync.mjs` copies it into every theme as payments.js, so each theme stays a self-contained Worker.
//
// Theme contract:
//   Worker:  const res = await handlePayments(request, env, store); if (res) return res;
//   Page:    <script src="/checkout.js" defer></script>, then either
//            <button data-buy="product-id" data-qty="1">  or  Checkout.buy([{ id, qty }])
//   Events:  document "checkout:result" { detail: { paid, orderId } }, "checkout:error" { detail: { message } }
//            Override Checkout.askPhone = async () => "9876543210" to replace the default prompt (Cashfree needs a phone).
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
		async createOrder(env, { orderId, amount, currency, store, lines }) {
			const order = await api("https://api.razorpay.com/v1/orders", {
				method: "POST",
				headers: { authorization: `Basic ${btoa(`${env.PAYMENT_KEY_ID}:${env.PAYMENT_KEY_SECRET}`)}`, "content-type": "application/json" },
				body: JSON.stringify({ amount, currency, receipt: orderId, notes: { items: lines.map((l) => `${l.id}x${l.qty}`).join(",").slice(0, 250) } }),
			});
			return { keyId: env.PAYMENT_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency, name: store.name, description: lines.map((l) => `${l.name} × ${l.qty}`).join(", ").slice(0, 250) };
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
		headers: (env) => ({ "x-client-id": env.PAYMENT_KEY_ID, "x-client-secret": env.PAYMENT_KEY_SECRET, "x-api-version": "2023-08-01", "content-type": "application/json" }),
		async createOrder(env, { orderId, amount, currency, phone, returnUrl }) {
			if (!/^\d{10}$/.test(phone ?? "")) throw new PaymentError("Enter a 10-digit phone number", 400, { needs: "phone" });
			const order = await api(`${this.base(env)}/orders`, {
				method: "POST",
				headers: this.headers(env),
				body: JSON.stringify({
					order_id: orderId,
					order_amount: amount / 100,
					order_currency: currency,
					customer_details: { customer_id: `c_${phone}`, customer_phone: phone },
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
		const orderId = `ord_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;
		const payload = await provider.createOrder(env, { orderId, amount, currency: store.currency, store, lines, phone: body.phone, returnUrl: url.origin + "/" });
		return json({ provider: env.PAYMENT_PROVIDER, sdk: provider.sdk, ...payload });
	} catch (e) {
		if (e instanceof PaymentError) {
			if (e.status >= 500) console.error(e.message, JSON.stringify(e.extra));
			return json({ error: e.message, needs: e.extra.needs }, e.status);
		}
		if (e instanceof SyntaxError) return json({ error: "Invalid request" }, 400);
		throw e;
	}
}

// Browser side, served at /checkout.js. Theme-agnostic: no styles, only events.
const CLIENT = `(() => {
	const emit = (type, detail) => document.dispatchEvent(new CustomEvent(type, { detail }));
	const post = (path, body) => fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
	const loaded = {};
	const load = (src) => loaded[src] ??= new Promise((ok, fail) => document.head.append(Object.assign(document.createElement("script"), { src, onload: ok, onerror: fail })));
	const result = (r) => emit("checkout:result", r);

	const Checkout = {
		askPhone: async () => prompt("Phone number for this order (10 digits)"),
		async buy(items, opts = {}) {
			try {
				let o = await post("/api/checkout", { items, phone: opts.phone });
				if (o.needs === "phone") {
					const phone = await Checkout.askPhone();
					if (!phone) return;
					o = await post("/api/checkout", { items, phone: phone.replace(/\\D/g, "").slice(-10) });
				}
				if (o.error) return emit("checkout:error", { message: o.error });
				await load(o.sdk);
				if (o.provider === "razorpay") {
					new Razorpay({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: o.name, description: o.description,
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

	document.addEventListener("click", async (e) => {
		const btn = e.target.closest("[data-buy]");
		if (!btn || btn.disabled) return;
		btn.disabled = true;
		try { await Checkout.buy([{ id: btn.dataset.buy, qty: Number(btn.dataset.qty || 1) }]); } finally { btn.disabled = false; }
	});

	// Redirect-based providers (Cashfree) come back with ?order_id=
	const returned = new URLSearchParams(location.search).get("order_id");
	if (returned) {
		history.replaceState(null, "", location.pathname);
		post("/api/verify", { orderId: returned }).then(({ paid }) => result({ paid, orderId: returned }));
	}
})();`;

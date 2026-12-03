// Enterprised storefront theme. One dependency-free Worker: renders store.json, styles from theme.css,
// and takes payments through whichever provider the store owner connected (razorpay | cashfree).
// Env (set by the platform on deploy): PAYMENT_PROVIDER, PAYMENT_KEY_ID, secret PAYMENT_KEY_SECRET.
import store from "./store.json";
import css from "./theme.css";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const money = (minor) => new Intl.NumberFormat("en-IN", { style: "currency", currency: store.currency }).format(minor / 100);
const json = (data, status = 200) => Response.json(data, { status });

export default {
	async fetch(request, env) {
		const url = new URL(request.url);
		try {
			if (request.method === "POST" && url.pathname === "/api/checkout") return await checkout(request, env, url);
			if (request.method === "POST" && url.pathname === "/api/verify") return await verify(request, env);
		} catch (e) {
			console.error(e);
			return json({ error: "Payment provider error" }, 502);
		}
		if (url.pathname === "/theme.css") return new Response(css, { headers: { "content-type": "text/css", "cache-control": "public, max-age=300" } });
		if (url.pathname === "/") return new Response(page(env), { headers: { "content-type": "text/html; charset=utf-8" } });
		return new Response("Not found", { status: 404 });
	},
};

const cashfreeBase = (env) => `https://${env.PAYMENT_KEY_ID.startsWith("TEST") ? "sandbox" : "api"}.cashfree.com/pg`;
const cashfreeHeaders = (env) => ({ "x-client-id": env.PAYMENT_KEY_ID, "x-client-secret": env.PAYMENT_KEY_SECRET, "x-api-version": "2023-08-01", "content-type": "application/json" });

async function checkout(request, env, url) {
	if (!env.PAYMENT_PROVIDER || !env.PAYMENT_KEY_ID || !env.PAYMENT_KEY_SECRET) return json({ error: "Payments are not set up for this store yet." }, 503);
	const { productId, phone } = await request.json();
	const product = store.products.find((p) => p.id === productId); // price always comes from the server copy
	if (!product) return json({ error: "Unknown product" }, 400);
	const orderId = `ord_${crypto.randomUUID().replaceAll("-", "").slice(0, 20)}`;

	if (env.PAYMENT_PROVIDER === "razorpay") {
		const res = await fetch("https://api.razorpay.com/v1/orders", {
			method: "POST",
			headers: { authorization: `Basic ${btoa(`${env.PAYMENT_KEY_ID}:${env.PAYMENT_KEY_SECRET}`)}`, "content-type": "application/json" },
			body: JSON.stringify({ amount: product.price, currency: store.currency, receipt: orderId, notes: { productId } }),
		});
		const order = await res.json();
		if (!res.ok) throw new Error(JSON.stringify(order));
		return json({ provider: "razorpay", keyId: env.PAYMENT_KEY_ID, orderId: order.id, amount: order.amount, currency: order.currency, name: store.name, description: product.name });
	}

	if (env.PAYMENT_PROVIDER === "cashfree") {
		if (!/^\d{10}$/.test(phone ?? "")) return json({ error: "Enter a 10-digit phone number" }, 400);
		const res = await fetch(`${cashfreeBase(env)}/orders`, {
			method: "POST",
			headers: cashfreeHeaders(env),
			body: JSON.stringify({
				order_id: orderId,
				order_amount: product.price / 100,
				order_currency: store.currency,
				customer_details: { customer_id: `c_${phone}`, customer_phone: phone },
				order_meta: { return_url: `${url.origin}/?order_id={order_id}` },
				order_tags: { productId },
			}),
		});
		const order = await res.json();
		if (!res.ok) throw new Error(JSON.stringify(order));
		return json({ provider: "cashfree", mode: env.PAYMENT_KEY_ID.startsWith("TEST") ? "sandbox" : "production", paymentSessionId: order.payment_session_id });
	}
	return json({ error: "Unsupported payment provider" }, 500);
}

async function verify(request, env) {
	const body = await request.json();
	if (env.PAYMENT_PROVIDER === "razorpay") {
		const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.PAYMENT_KEY_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
		const sig = Uint8Array.from((body.signature ?? "").match(/../g) ?? [], (h) => parseInt(h, 16));
		const paid = await crypto.subtle.verify("HMAC", key, sig, new TextEncoder().encode(`${body.orderId}|${body.paymentId}`));
		return json({ paid });
	}
	if (env.PAYMENT_PROVIDER === "cashfree") {
		if (!/^ord_[a-f0-9]{20}$/.test(body.orderId ?? "")) return json({ paid: false });
		const res = await fetch(`${cashfreeBase(env)}/orders/${body.orderId}`, { headers: cashfreeHeaders(env) });
		const order = await res.json();
		return json({ paid: order.order_status === "PAID" });
	}
	return json({ paid: false });
}

function page(env) {
	const cards = store.products.map((p) => `
		<article class="card">
			${p.image ? `<img src="${esc(p.image)}" alt="" loading="lazy">` : ""}
			<div class="card-body">
				<h2>${esc(p.name)}</h2>
				<p class="muted">${esc(p.description ?? "")}</p>
				<p class="price">${money(p.price)}</p>
				<button class="btn" data-buy="${esc(p.id)}">Buy now</button>
			</div>
		</article>`).join("");
	const sdk = { razorpay: "https://checkout.razorpay.com/v1/checkout.js", cashfree: "https://sdk.cashfree.com/js/v3/cashfree.js" }[env.PAYMENT_PROVIDER];
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${esc(store.name)}</title><meta name="description" content="${esc(store.tagline ?? "")}">
	<link rel="stylesheet" href="/theme.css">
	${sdk ? `<script src="${sdk}" defer></script>` : ""}
</head>
<body>
	<div class="container">
		<header class="header"><a class="brand" href="/">${esc(store.name)}</a></header>
		<section class="hero"><h1>${esc(store.name)}</h1><p>${esc(store.tagline ?? "")}</p></section>
		<main class="grid">${cards}</main>
		<footer class="footer">© ${new Date().getFullYear()} ${esc(store.name)}</footer>
	</div>
	<script type="module">
		const toast = (msg) => { const t = Object.assign(document.createElement("div"), { className: "toast", role: "status", textContent: msg }); document.body.append(t); setTimeout(() => t.remove(), 4000); };
		const post = (path, body) => fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json());
		const done = ({ paid }) => toast(paid ? "Payment received. Thank you!" : "Payment not completed.");

		const returned = new URLSearchParams(location.search).get("order_id"); // Cashfree redirects back here
		if (returned) { history.replaceState(null, "", "/"); post("/api/verify", { orderId: returned }).then(done); }

		document.addEventListener("click", async (e) => {
			const btn = e.target.closest("[data-buy]");
			if (!btn) return;
			btn.disabled = true;
			try {
				const phone = ${JSON.stringify(env.PAYMENT_PROVIDER)} === "cashfree" ? prompt("Phone number for the order (10 digits)") : undefined;
				if (phone === null) return;
				const o = await post("/api/checkout", { productId: btn.dataset.buy, phone });
				if (o.error) return toast(o.error);
				if (o.provider === "razorpay") {
					new Razorpay({ key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: o.name, description: o.description,
						handler: (r) => post("/api/verify", { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature }).then(done) }).open();
				} else if (o.provider === "cashfree") {
					Cashfree({ mode: o.mode }).checkout({ paymentSessionId: o.paymentSessionId, redirectTarget: "_self" });
				}
			} catch { toast("Something went wrong. Please try again."); }
			finally { btn.disabled = false; }
		});
	</script>
</body>
</html>`;
}

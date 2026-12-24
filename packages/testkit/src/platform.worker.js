// A stand-in for the Enterprised store API (enterprised-app: workers/lib/store-api.ts), so a theme can be tested with no
// app running. It prices from the same STORE data the theme gets and answers in the app's shapes, without taking payment.
// Every reply carries x-mock-received: "<METHOD> <path> source=<x-enterprised-source>" so tests can see what arrived.
// Coupon TEST10 takes 10% off; any other code is refused the way the app refuses it ({ error, field: "coupon" }).
// One automatic discount is always on: buy one, get one free of the same product (so one item gets nothing).

const json = (body, request, status = 200) => {
	const u = new URL(request.url);
	return Response.json(body, { status, headers: { "x-mock-received": `${request.method} ${u.pathname} source=${request.headers.get("x-enterprised-source") ?? ""}` } });
};

function price(store, items, coupon) {
	if (!Array.isArray(items) || !items.length) return { error: "Your cart is empty" };
	const lines = [];
	for (const i of items) {
		const [id] = String(i?.id).split("::");
		const product = store.products.find((p) => p.id === id);
		if (!product) return { error: `No product ${i?.id}` };
		const qty = Math.max(1, Math.min(99, Number(i.qty) || 1));
		lines.push({ id: product.id, name: product.name, price: product.price, qty, total: product.price * qty });
	}
	const subtotal = lines.reduce((s, l) => s + l.total, 0);
	if (coupon && String(coupon).toUpperCase() !== "TEST10") return { error: "That code isn't valid", field: "coupon" };
	const free = lines.map((l) => ({ id: l.id, amount: Math.floor(l.qty / 2) * l.price })).filter((l) => l.amount);
	const bogo = free.reduce((s, l) => s + l.amount, 0);
	const off = coupon ? Math.round(subtotal / 10) : 0;
	// As in the app: a coupon is used alone, so the better of the two wins.
	const useCode = off > bogo;
	const discount = Math.max(off, bogo);
	const discounts = !discount ? [] : [useCode ? { id: "coupon", name: "10% off", code: "TEST10", amount: off, lines: [], delivery: false } : { id: "bogo", name: "Buy 1 get 1 free", amount: bogo, lines: free, delivery: false }];
	// A store with delivery, COD and GST set up, so checkout shows all of them.
	const shipping = 5000, codFee = 4000, total = subtotal - discount + shipping;
	const extras = { reminders: true, shipping, codFee: 0, cod: { available: true, fee: codFee }, tax: { included: Math.round((total * 18) / 118), lines: [] } };
	return { lines, subtotal, discount, discounts, ...extras, total, currency: store.currency, ...(useCode ? { coupon: { code: "TEST10", label: "10% off" } } : coupon ? { couponNote: "A better offer is already applied to your cart." } : {}) };
}

let orders = 1000;

const HOSTILE_REVIEW = { name: "<img src=x onerror=alert(1)>", rating: 5, text: "</script><script>alert(1)</script>", date: "2026-12-01T00:00:00.000Z", verified: true, photos: [], reply: { text: "<b onmouseover=alert(1)>", date: "2026-12-02T00:00:00.000Z" } };

export default {
	async fetch(request, env) {
		const path = new URL(request.url).pathname.replace(/^\/api\/v1\/stores\/[^/]+/, "");
		const store = env.STORE ?? { name: "Test store", currency: "INR", products: [] };
		const multipart = request.headers.get("content-type")?.startsWith("multipart/form-data");
		const form = multipart ? await request.formData().catch(() => null) : null;
		const body = request.method !== "POST" ? null : multipart ? form && { ...Object.fromEntries(form), photoBytes: await Promise.all(form.getAll("photos").map(async (f) => [...new Uint8Array(await f.arrayBuffer())])) } : await request.json().catch(() => null);
		if (request.method === "POST" && !body) return json({ error: "Invalid JSON" }, request, 400);

		if (path === "/cart" && request.method === "POST") {
			const r = price(store, body.items, body.coupon);
			if (!r.error && body.method === "cod") { r.codFee = r.cod.fee; r.total += r.codFee; }
			return json(r, request, r.error ? 400 : 200);
		}
		if (path === "/cart/save" && request.method === "POST") return body.email ? json({ saved: true }, request) : json({ error: "Enter a valid email address" }, request, 400);
		if (path === "/checkout" && request.method === "POST") {
			const r = price(store, body.items, body.coupon);
			if (r.error) return json(r, request, 400);
			if (!body.customer?.email) return json({ error: "Enter your email", field: "email" }, request, 400);
			const id = crypto.randomUUID();
			const order = { id, number: ++orders, subtotal: r.subtotal, discount: r.discount, shipping: r.shipping, codFee: 0, total: r.total, currency: r.currency };
			if (body.method === "cod") return json({ order: { ...order, codFee: r.cod.fee, total: r.total + r.cod.fee }, provider: "cod", sdk: null }, request);
			return json({
				order,
				provider: "razorpay", sdk: "https://checkout.razorpay.com/v1/checkout.js",
				keyId: "rzp_test_mock", orderId: `order_mock_${id.slice(0, 8)}`, amount: r.total, currency: r.currency, name: store.name,
			}, request);
		}
		if (path === "/checkout/verify" && request.method === "POST") return json({ paid: true, number: orders, referralCode: null }, request);
		// Reviews as anyone could write them: themes must show the text as text.
		if (path === "/reviews" && request.method === "GET") return json({ reviews: [HOSTILE_REVIEW], rating: { count: 1, average: 5 }, next: null }, request);
		// photoBytes is echoed so a test can see the photo arrived unchanged. Nothing new is public until approved.
		if (path === "/reviews") return json({ review: { name: body.name, rating: Number(body.rating), text: body.text, date: new Date().toISOString() }, pending: true, ...(body.photoBytes ? { photoBytes: body.photoBytes } : {}) }, request);
		if (path === "/questions" && request.method === "GET") return json({ questions: [] }, request);
		if (path === "/questions") return json({ pending: true }, request);
		if (path === "/leads") return json({ ok: true }, request);
		if (path === "/mcp") return json({ jsonrpc: "2.0", id: body?.id ?? null, result: { mock: true } }, request);
		return json({ error: "Not found" }, request, 404);
	},
};

// A stand-in for the Enterprised store API (enterprised-app: workers/lib/store-api.ts), so a theme can be tested with no
// app running. It prices from the same STORE data the theme gets and answers in the app's shapes, without taking payment.
// Every reply carries x-mock-received: "<METHOD> <path> source=<x-enterprised-source>" so tests can see what arrived.
// Coupon TEST10 takes 10% off; any other code is refused the way the app refuses it ({ error, field: "coupon" }).
// Growth, as the app answers it (workers/lib/growth.ts, store-api.ts): a signed-in member (any Bearer token) has 500 points
// worth ₹50 (the cart takes up to that many with `points`, as one more discount); one checkout offer ("offer_bump") is
// always there and is taken by sending its id in `offers`; promotions come from GET /promos. /cart answers with
// `received`: what growth fields arrived, so a test can see them.
// One automatic discount is always on: buy one, get one free of the same product (so one item gets nothing).

const json = (body, request, status = 200) => {
	const u = new URL(request.url);
	return Response.json(body, { status, headers: { "x-mock-received": `${request.method} ${u.pathname} source=${request.headers.get("x-enterprised-source") ?? ""}` } });
};

const HOSTILE = '<img src=x onerror=alert(1)>';
const PROMOS = [
	{ id: "promo_bar", kind: "bar", frequency: "session", endsAt: null, content: { title: "Free delivery this week", body: HOSTILE, cta: "Shop now", url: "/" } },
	{ id: "promo_pop", kind: "popup", frequency: "day", endsAt: null, content: { title: "Get 10% off", body: "Join our list", cta: "Join", url: "javascript:alert(1)", capturePercent: 10 } },
];

function price(store, items, coupon, growth = {}) {
	if (!Array.isArray(items) || !items.length) return { error: "Your cart is empty" };
	const lines = [];
	for (const i of items) {
		const [id] = String(i?.id).split("::");
		const product = store.products.find((p) => p.id === id);
		if (!product) return { error: `No product ${i?.id}` };
		const qty = Math.max(1, Math.min(99, Number(i.qty) || 1));
		lines.push({ id: product.id, name: product.name, price: product.price, qty, total: product.price * qty });
	}
	if (coupon && String(coupon).toUpperCase() !== "TEST10") return { error: "That code isn't valid", field: "coupon" };
	const free = lines.map((l) => ({ id: l.id, amount: Math.floor(l.qty / 2) * l.price })).filter((l) => l.amount);
	const bogo = free.reduce((s, l) => s + l.amount, 0);
	const subtotal0 = lines.reduce((s, l) => s + l.total, 0);
	const off = coupon ? Math.round(subtotal0 / 10) : 0;
	// Offer: its product (the first product) joins the cart at 20% off, on top of the other discounts.
	const offer = growth.offers?.includes("offer_bump") ? store.products[0] : null;
	if (offer) lines.push({ id: offer.id, name: offer.name, price: offer.price, qty: 1, total: offer.price });
	const subtotal = lines.reduce((s, l) => s + l.total, 0);
	const offerOff = offer ? Math.max(1, Math.round(offer.price / 5)) : 0;
	const points = growth.member && growth.points > 0 ? Math.min(growth.points, 500) : 0;
	const pointsOff = points * 10;
	// As in the app: a coupon is used alone, so the better of the two wins.
	const useCode = off > bogo;
	const discount = Math.max(off, bogo);
	const discounts = (!discount ? [] : [useCode ? { id: "coupon", name: "10% off", code: "TEST10", amount: off, lines: [], delivery: false } : { id: "bogo", name: "Buy 1 get 1 free", amount: bogo, lines: free, delivery: false }])
		.concat(offerOff ? [{ id: "growth:offer:offer_bump", name: "Add-on offer", amount: offerOff, lines: [], delivery: false }] : [])
		.concat(pointsOff ? [{ id: "growth:loyalty", name: `${points} loyalty points`, amount: pointsOff, lines: [], delivery: false }] : []);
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

		const growth = body && { offers: body.offers, points: body.points, member: !!request.headers.get("authorization") };
		if (path === "/cart" && request.method === "POST") {
			const r = price(store, body.items, body.coupon, growth);
			r.received = { ref: body.ref ?? null, points: body.points ?? null, offers: body.offers ?? null, member: growth.member, personalisation: body.items?.map((i) => i.personalisation ?? null) };
			if (!r.error && body.method === "cod") { r.codFee = r.cod.fee; r.total += r.codFee; }
			return json(r, request, r.error ? 400 : 200);
		}
		if (path === "/cart/save" && request.method === "POST") return body.email ? json({ saved: true }, request) : json({ error: "Enter a valid email address" }, request, 400);
		if (path === "/checkout" && request.method === "POST") {
			const r = price(store, body.items, body.coupon, growth);
			if (r.error) return json(r, request, 400);
			// As the app does: a personalised product needs its text.
			const bare = body.items.find((i) => store.products.find((p) => p.id === String(i.id).split("::")[0])?.type === "personalised" && !String(i.personalisation ?? "").trim());
			if (bare) return json({ error: "Your text is needed", field: "personalisation" }, request, 400);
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
		// On-site promotions, checkout offers, sign-in methods and a member's rewards (the app's shapes).
		if (path === "/promos" && request.method === "GET") return json({ promos: PROMOS }, request);
		if (/^\/promos\/[^/]+\/event$/.test(path)) return ["shown", "closed", "clicked"].includes(body?.event) ? json({ ok: true }, request) : json({ error: "event is shown, closed or clicked" }, request, 400);
		if (/^\/promos\/[^/]+\/capture$/.test(path)) return body?.email ? json({ code: "WELCOME-AB12CD", percent: 10 }, request) : json({ error: "Enter a valid email address" }, request, 400);
		if (path === "/offers") return json({ offers: store.products.length ? [{ id: "offer_bump", kind: "bump", name: HOSTILE, placement: "checkout", productId: store.products[0].id, productName: store.products[0].name, price: store.products[0].price, offerPrice: Math.round(store.products[0].price * 0.8), discountBp: 2000, preTicked: false, currency: store.currency }] : [] }, request);
		if (path === "/members/methods") return json({ accounts: true, email: true, google: false, passkey: true, phone: { comingSoon: true }, apple: { comingSoon: true } }, request);
		if (path === "/growth/me" && request.method === "GET") return request.headers.get("authorization") ? json({ loyalty: { available: 500, lifetime: 500, value: 5000, tier: { name: HOSTILE }, next: null, ratio: { points: 10, minor: 100 }, minRedeem: 0, history: [] }, referral: { code: null, friend: { kind: "percent", value: 10 }, minPaidOrders: 1 } }, request) : json({ error: "Sign in first" }, request, 401);
		if (path === "/growth/me/referral") return json({ code: "ASHA10", status: "active" }, request);
		if (/^\/[ra]\/[^/]+$/.test(path)) return new Response(null, { status: 302, headers: { location: `${request.headers.get("x-enterprised-origin")}/`, "set-cookie": "ent_ref=FRIEND1; Max-Age=2592000; Path=/; SameSite=Lax", "x-mock-received": `GET ${path} origin=${request.headers.get("x-enterprised-origin")}` } });
		if (path === "/leads") return json({ ok: true }, request);
		if (path === "/mcp") return json({ jsonrpc: "2.0", id: body?.id ?? null, result: { mock: true } }, request);
		return json({ error: "Not found" }, request, 404);
	},
};

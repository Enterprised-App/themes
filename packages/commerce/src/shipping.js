// Delhivery shipping for Enterprised themes, server side: pincode delivery check and parcel tracking.
// handleShipping() answers GET /api/delivery?pin= and /api/track?waybill=; the browser side is shipping.tsx.
// Env: DELHIVERY_TOKEN (secret), DELHIVERY_MODE ("production" | "staging"). Without them the API says shipping isn't set up.
// API: one.delhivery.com/developer-portal (B2C: pincode serviceability, shipment tracking).

const json = (data, status = 200, headers = {}) => Response.json(data, { status, headers });
const host = (env) => (env.DELHIVERY_MODE === "staging" ? "https://staging-express.delhivery.com" : "https://track.delhivery.com");

async function delhivery(env, path) {
	const res = await fetch(host(env) + path, { headers: { authorization: `Token ${env.DELHIVERY_TOKEN}`, accept: "application/json" } });
	if (!res.ok) throw new Error(`Delhivery ${res.status}`);
	return res.json();
}

export async function pincode(env, pin) {
	const data = await delhivery(env, `/c/api/pin-codes/json/?filter_codes=${pin}`);
	const code = data.delivery_codes?.[0]?.postal_code;
	if (!code) return { serviceable: false };
	// A remark (e.g. "Embargo") means temporarily not serviceable.
	return { serviceable: !code.remarks && (code.pre_paid === "Y" || code.cod === "Y"), cod: code.cod === "Y", city: code.city };
}

export async function track(env, waybill) {
	const data = await delhivery(env, `/api/v1/packages/json/?waybill=${encodeURIComponent(waybill)}`);
	const s = data.ShipmentData?.[0]?.Shipment;
	if (!s) return null;
	return { status: s.Status?.Status, location: s.Status?.StatusLocation, updatedAt: s.Status?.StatusDateTime };
}

export async function handleShipping(request, env) {
	const url = new URL(request.url);
	if (request.method !== "GET" || (url.pathname !== "/api/delivery" && url.pathname !== "/api/track")) return null;
	if (!env.DELHIVERY_TOKEN) return json({ error: "Shipping isn't set up for this store yet." }, 503);

	try {
		if (url.pathname === "/api/delivery") {
			const pin = url.searchParams.get("pin") ?? "";
			if (!/^\d{6}$/.test(pin)) return json({ error: "Enter a 6-digit pincode" }, 400);
			// Cache per pincode for a day so the check can't be used to burn the store's Delhivery quota.
			const cacheKey = new Request(`${url.origin}/api/delivery?pin=${pin}`);
			const cached = await caches.default.match(cacheKey);
			if (cached) return cached;
			const res = json(await pincode(env, pin), 200, { "cache-control": "public, max-age=86400" });
			await caches.default.put(cacheKey, res.clone());
			return res;
		}
		const waybill = url.searchParams.get("waybill") ?? "";
		if (!/^[A-Za-z0-9]{6,20}$/.test(waybill)) return json({ error: "Enter a valid tracking number" }, 400);
		const result = await track(env, waybill);
		return result ? json(result) : json({ error: "No shipment found with that tracking number" }, 404);
	} catch (e) {
		console.error(e);
		return json({ error: "Couldn't reach Delhivery. Please try again." }, 502);
	}
}

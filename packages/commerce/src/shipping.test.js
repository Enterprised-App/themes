import assert from "node:assert/strict";
import { test } from "node:test";
import { handleShipping, pincode, track } from "./shipping.js";

const get = (path, env) => handleShipping(new Request(`https://shop.test${path}`), env);
const env = { DELHIVERY_TOKEN: "t", DELHIVERY_MODE: "staging" };

async function withFetch(body, fn) {
	const real = globalThis.fetch;
	const calls = [];
	globalThis.fetch = async (url, init) => { calls.push({ url, auth: init.headers.authorization }); return Response.json(body); };
	try { return await fn(calls); } finally { globalThis.fetch = real; }
}

test("routes: falls through, serves client, 503 without token, validates input", async () => {
	assert.equal(await get("/", env), null);
	assert.equal(await get("/shipping.js", {}), null); // the browser side is React now
	assert.equal((await get("/api/delivery?pin=110001", {})).status, 503);
	assert.equal((await get("/api/delivery?pin=12", env)).status, 400);
	assert.equal((await get("/api/track?waybill=../x", env)).status, 400);
});

test("pincode: serviceable, embargoed, unknown", async () => {
	const code = (over) => ({ delivery_codes: [{ postal_code: { cod: "Y", pre_paid: "Y", city: "Delhi", remarks: "", ...over } }] });
	await withFetch(code({}), async (calls) => {
		assert.deepEqual(await pincode(env, "110001"), { serviceable: true, cod: true, city: "Delhi" });
		assert.equal(calls[0].url, "https://staging-express.delhivery.com/c/api/pin-codes/json/?filter_codes=110001");
		assert.equal(calls[0].auth, "Token t");
	});
	await withFetch(code({ remarks: "Embargo" }), async () => assert.equal((await pincode(env, "110001")).serviceable, false));
	await withFetch({ delivery_codes: [] }, async () => assert.deepEqual(await pincode(env, "999999"), { serviceable: false }));
});

test("track: status and location", async () => {
	await withFetch({ ShipmentData: [{ Shipment: { Status: { Status: "In Transit", StatusLocation: "Gurgaon_Hub", StatusDateTime: "2026-12-01T10:00:00" } } }] }, async () => {
		assert.deepEqual(await track(env, "1234567890"), { status: "In Transit", location: "Gurgaon_Hub", updatedAt: "2026-12-01T10:00:00" });
	});
	await withFetch({ ShipmentData: [] }, async () => assert.equal(await track(env, "1234567890"), null));
});

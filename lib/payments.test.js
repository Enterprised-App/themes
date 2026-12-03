// node --test lib/
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { cleanCustomer, handlePayments, priceItems } from "./payments.js";

const customer = { name: "Asha Rao", dial: "+91", phone: "98765 43210", email: "asha@example.com", address: "12 MG Road, Indiranagar", city: "Bengaluru", state: "Karnataka", pincode: "560038" };

const store = { name: "T", currency: "INR", products: [{ id: "a", name: "A", price: 49900 }, { id: "b", name: "B", price: 100 }] };
const call = (path, body, env) => handlePayments(new Request(`https://shop.test${path}`, { method: "POST", body: JSON.stringify(body) }), env, store);

test("prices come from the store, not the client", () => {
	assert.equal(priceItems(store, [{ id: "a", qty: 2 }, { id: "b" }]).amount, 99900);
	assert.throws(() => priceItems(store, []), /empty/);
	assert.throws(() => priceItems(store, [{ id: "zzz" }]), /Unknown/);
	assert.throws(() => priceItems(store, [{ id: "a", qty: 0 }]), /Quantity/);
	assert.throws(() => priceItems(store, [{ id: "a", qty: 1.5 }]), /Quantity/);
});

test("unconfigured store returns 503, other routes fall through", async () => {
	assert.equal((await call("/api/checkout", { items: [{ id: "a" }] }, {})).status, 503);
	assert.equal(await call("/", {}, {}), null);
	assert.equal((await handlePayments(new Request("https://shop.test/checkout.js"), {}, store)).status, 200);
});

test("razorpay signature verification", async () => {
	const env = { PAYMENT_PROVIDER: "razorpay", PAYMENT_KEY_ID: "rzp_test_x", PAYMENT_KEY_SECRET: "s3cret" };
	const signature = createHmac("sha256", "s3cret").update("order_1|pay_1").digest("hex");
	assert.deepEqual(await (await call("/api/verify", { orderId: "order_1", paymentId: "pay_1", signature }, env)).json(), { paid: true });
	assert.deepEqual(await (await call("/api/verify", { orderId: "order_2", paymentId: "pay_1", signature }, env)).json(), { paid: false });
	assert.deepEqual(await (await call("/api/verify", { orderId: "order_1", paymentId: "pay_1", signature: "zz" }, env)).json(), { paid: false });
});

test("checkout details are validated on the server", () => {
	assert.equal(cleanCustomer(customer).phone, "9876543210");
	assert.throws(() => cleanCustomer(undefined), /delivery details/);
	assert.throws(() => cleanCustomer({ ...customer, phone: "12345" }), /mobile/);
	assert.throws(() => cleanCustomer({ ...customer, pincode: "012345" }), /pincode/);
	assert.throws(() => cleanCustomer({ ...customer, state: "Atlantis" }), /state/);
	assert.throws(() => cleanCustomer({ ...customer, email: "nope" }), /email/);
});

test("cashfree order: details required, rupee amount, sandbox for TEST ids", async () => {
	const env = { PAYMENT_PROVIDER: "cashfree", PAYMENT_KEY_ID: "TEST123", PAYMENT_KEY_SECRET: "s" };
	const noDetails = await call("/api/checkout", { items: [{ id: "a" }] }, env);
	assert.equal(noDetails.status, 400);
	assert.equal((await noDetails.json()).field, "name");

	const realFetch = globalThis.fetch;
	let sent;
	globalThis.fetch = async (url, init) => { sent = { url, body: JSON.parse(init.body) }; return Response.json({ payment_session_id: "sess" }); };
	try {
		const res = await (await call("/api/checkout", { items: [{ id: "a", qty: 2 }], customer }, env)).json();
		assert.equal(sent.url, "https://sandbox.cashfree.com/pg/orders");
		assert.equal(sent.body.order_amount, 998);
		assert.equal(sent.body.customer_details.customer_name, "Asha Rao");
		assert.match(sent.body.order_note, /Bengaluru, Karnataka 560038/);
		assert.deepEqual([res.provider, res.mode, res.paymentSessionId], ["cashfree", "sandbox", "sess"]);
	} finally {
		globalThis.fetch = realFetch;
	}
});

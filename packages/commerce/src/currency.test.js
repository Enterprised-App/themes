import test from "node:test";
import assert from "node:assert/strict";
import { inCurrency, shopperCurrency } from "./currency.ts";

const store = { name: "S", currency: "INR", currencies: ["USD"], products: [{ id: "a", name: "A", price: 59900 }] };
test("shoppers see converted prices only in currencies the store sells in", () => {
	assert.equal(shopperCurrency(store, "US"), "USD");
	assert.equal(shopperCurrency(store, "DE"), "INR");
	assert.equal(shopperCurrency(store, "IN"), "INR");
	assert.equal(inCurrency(store, "USD").products[0].price, 1400);
	assert.equal(inCurrency(store, "INR"), store);
});

test("the shopper's pick beats their country, but only for currencies the store sells in", () => {
	assert.equal(shopperCurrency(store, "IN", "USD"), "USD");
	assert.equal(shopperCurrency(store, "US", "INR"), "INR");
	assert.equal(shopperCurrency(store, "US", "EUR"), "USD");
	const shown = inCurrency(store, "USD");
	assert.equal(shopperCurrency(shown, "IN", "INR"), "INR"); // a converted store still knows its own currency
});

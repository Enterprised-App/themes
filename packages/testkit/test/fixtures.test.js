import assert from "node:assert/strict";
import { test } from "node:test";
import { large, random } from "../src/fixtures.js";

test("fixtures are repeatable, with unique ids and real parents", () => {
	for (const store of [large(500), random(7)]) {
		const ids = new Set(store.products.map((p) => p.id));
		assert.equal(ids.size, store.products.length);
		for (const p of store.products) if (p.variantOf) assert.ok(ids.has(p.variantOf));
	}
	assert.deepEqual(random(42), random(42));
	assert.notDeepEqual(random(42), random(43));
});

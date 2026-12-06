// Stores to test a theme with. A theme must render every one of them: real stores are this varied, and the owner edits
// store.json by hand. Shapes follow packages/commerce/src/types.ts (prices in paise).

/** A small seeded random number generator, so a failing random store can be rebuilt from its seed. */
export function rng(seed) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const WORDS = ["coffee", "linen", "cotton", "brass", "clay", "teak", "indigo", "saffron", "jute", "silk", "copper", "honey", "masala", "khadi", "terracotta", "chai", "neem", "sandal"];
const IMAGE = (n) => `https://picsum.photos/seed/${n}/800/800`;

/** Only what a store must have. */
export const minimal = () => ({ name: "Minimal Store", currency: "INR", products: [{ id: "only", name: "Only Product", price: 49900 }] });

/** Every optional field filled in. */
export function full() {
	const products = [
		{ id: "beans-250", name: "House Beans", price: 49900, image: IMAGE(1), category: "Coffee", badge: "Bestseller", option: "250g", description: "A medium roast.", choices: { label: "Grind", values: ["Whole beans", "Espresso"] },
			details: [{ title: "Tasting notes", body: "Cocoa, jaggery." }], reviews: [{ name: "Asha", rating: 5, text: "Lovely.", date: "2026-11-02" }, { name: "Ravi", rating: 4, text: "Good." }] },
		{ id: "beans-500", name: "House Beans", price: 89900, variantOf: "beans-250", option: "500g", image: IMAGE(1) },
		{ id: "mug", name: "Clay Mug", price: 34950, image: IMAGE(2), category: "Mugs" },
	];
	return {
		name: "Full Store", tagline: "Everything filled in", intro: "A store with every optional field.", currency: "INR", heroImage: IMAGE(3),
		highlights: [{ title: "Free shipping", text: "Over ₹999" }, { title: "COD", text: "Pay on delivery" }, { title: "Returns", text: "7 days" }],
		products,
		pages: [{ slug: "about", title: "About us", body: ["We roast in small batches."] }, { slug: "shipping", title: "Shipping", body: ["3 to 5 days."] }],
		posts: [{ slug: "brewing", title: "How to brew", excerpt: "Pour-over basics.", date: "2026-11-20", image: IMAGE(4), body: ["Grind medium-fine."], products: ["beans-250"] }],
		faqs: [{ q: "Do you ship abroad?", a: "Not yet." }],
		cart: "page",
		contact: { email: "hello@example.com", phone: "+91 98765 43210", whatsapp: "+919876543210", address: "Bengaluru", instagram: "example" },
	};
}

/** Strings that break careless rendering: markup, quotes, right-to-left and wide text, very long words, odd prices. */
export const HOSTILE = '<script>alert("x")</script>';
export function edge() {
	return {
		name: `Edge & "Quotes" ${HOSTILE}`, tagline: "शुद्ध · نقي · 純粋 · 🌶️", currency: "INR",
		products: [
			{ id: "xss", name: `Tee ${HOSTILE}`, price: 1, description: `<img src=x onerror=alert(1)> ${"long ".repeat(400)}` },
			{ id: "long-name", name: "Supercalifragilisticexpialidocious".repeat(6), price: 99999999, image: "" },
			{ id: "orphan-option", name: "Orphan option", price: 1000, variantOf: "does-not-exist", option: "XL" },
			{ id: "no-reviews", name: "No reviews", price: 250, reviews: [] },
			{ id: "id with spaces/and slash", name: "Odd id", price: 500 },
		],
		pages: [{ slug: "empty", title: "Empty page", body: [] }],
		posts: [{ slug: "orphan-links", title: "Links to nothing", excerpt: "", date: "not a date", body: [""], products: ["does-not-exist"] }],
		faqs: [], highlights: [],
	};
}

/** A big catalogue: n products across categories, a fifth of them options of another product. */
export function large(n = 1000, seed = 1) {
	const r = rng(seed);
	const pick = (a) => a[Math.floor(r() * a.length)];
	const products = [];
	for (let i = 0; i < n; i++) {
		const parent = i > 0 && r() < 0.2 ? products[Math.floor(r() * i)] : null;
		const base = parent?.variantOf ? products.find((p) => p.id === parent.variantOf) : parent;
		products.push({
			id: `p-${i}`, name: base ? base.name : `${pick(WORDS)} ${pick(WORDS)} ${i}`, price: 100 * (1 + Math.floor(r() * 50000)),
			...(base ? { variantOf: base.id, option: `Option ${i}` } : { category: `Category ${i % 25}`, image: IMAGE(i) }),
			...(r() < 0.3 ? { reviews: Array.from({ length: 1 + Math.floor(r() * 20) }, (_, k) => ({ name: `Buyer ${k}`, rating: 1 + Math.floor(r() * 5), text: "Fine." })) } : {}),
		});
	}
	return {
		name: `Large Store (${n})`, currency: "INR", products,
		pages: Array.from({ length: 30 }, (_, i) => ({ slug: `page-${i}`, title: `Page ${i}`, body: ["Text."] })),
		posts: Array.from({ length: 200 }, (_, i) => ({ slug: `post-${i}`, title: `Post ${i}`, excerpt: "An excerpt.", date: "2026-11-01", body: ["Body."] })),
	};
}

/** A random but valid store, rebuilt exactly from its seed. */
export function random(seed) {
	const r = rng(seed);
	const maybe = (p, v) => (r() < p ? v() : undefined);
	const n = 1 + Math.floor(r() * 40);
	const products = Array.from({ length: n }, (_, i) => ({
		id: `r${seed}-${i}`, name: `${WORDS[Math.floor(r() * WORDS.length)]} ${i}`, price: 1 + Math.floor(r() * 5_000_000),
		image: maybe(0.7, () => IMAGE(seed * 100 + i)), category: maybe(0.6, () => `Cat ${Math.floor(r() * 5)}`),
		badge: maybe(0.2, () => "New"), description: maybe(0.5, () => "Made by hand."),
		details: maybe(0.3, () => [{ title: "Care", body: "Hand wash." }]),
		reviews: maybe(0.3, () => [{ name: "A", rating: 1 + Math.floor(r() * 5), text: "Ok." }]),
	}));
	for (const p of products) if (products.length > 1 && r() < 0.15) { const base = products[0]; if (p !== base && !base.variantOf) Object.assign(p, { variantOf: base.id, option: `Size ${p.id}` }); }
	return {
		name: `Random Store ${seed}`, currency: "INR", products,
		tagline: maybe(0.5, () => "A random store"), intro: maybe(0.5, () => "Intro text."), heroImage: maybe(0.5, () => IMAGE(seed)),
		pages: maybe(0.5, () => [{ slug: "about", title: "About", body: ["Hi."] }]),
		posts: maybe(0.5, () => [{ slug: "hello", title: "Hello", excerpt: "First post.", date: "2026-01-01", body: ["Hi."] }]),
		faqs: maybe(0.5, () => [{ q: "Q?", a: "A." }]),
		contact: maybe(0.5, () => ({ email: "a@example.com" })),
	};
}

/** The fixtures every theme is checked with, by name. The theme's own store.json is added by the runner as "sample". */
export const FIXTURES = { minimal, full, edge, large: () => large(1000) };

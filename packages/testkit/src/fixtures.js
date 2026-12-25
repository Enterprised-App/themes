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
		// One of each product type the app has: sold elsewhere, a group, made to order, and personalised.
		{ id: "guide", name: "Brewing Guide", price: 29900, type: "external", externalUrl: "https://books.example.com/brewing", buttonText: "Buy on Books" },
		{ id: "gift-set", name: "Gift Set", price: 0, type: "grouped", children: ["beans-250", "mug"] },
		{ id: "table", name: "Oak Table", price: 1200000, type: "madeToOrder", leadDays: 14, depositPct: 30 },
		{ id: "engraved-mug", name: "Engraved Mug", price: 49900, type: "personalised", promptLabel: "Name to engrave" },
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
			{ id: "xss", name: `Tee ${HOSTILE}`, price: 1, reviews: [{ name: HOSTILE, rating: 5, text: `<img src=x onerror=alert(1)> ${HOSTILE}` }], description: `<img src=x onerror=alert(1)> ${"long ".repeat(400)}` },
			{ id: "long-name", name: "Supercalifragilisticexpialidocious".repeat(6), price: 99999999, image: "" },
			{ id: "orphan-option", name: "Orphan option", price: 1000, variantOf: "does-not-exist", option: "XL" },
			{ id: "no-reviews", name: "No reviews", price: 250, reviews: [] },
			{ id: "id with spaces/and slash", name: "Odd id", price: 500 },
			// Owner text in a product type: shown as text, and a link that is not https is dropped.
			{ id: "bad-link", name: "Elsewhere", price: 100, type: "external", externalUrl: "javascript:alert(1)", buttonText: HOSTILE },
			{ id: "bad-prompt", name: "Personal", price: 100, type: "personalised", promptLabel: HOSTILE },
			{ id: "bad-group", name: "Group", price: 0, type: "grouped", children: ["xss", "does-not-exist"] },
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
// A store's own collection (testimonials) with its entries, as the platform adds them to the store data. The edge one is hostile.
const withCollections = (make, hostile) => () => ({
	...make(),
	members: { accounts: true, newsletter: true },
	collections: [{ id: "testimonials", name: hostile ? `Words ${HOSTILE}` : "Testimonials", titleField: "name", page: true, home: true, form: true, api: false, fields: [{ key: "name", label: "Name", type: "text" }, { key: "quote", label: "Quote", type: "longtext" }, { key: "site", label: "Website", type: "url" }, { key: "stars", label: "Stars", type: "number" }, { key: "featured", label: "Featured", type: "boolean" }] }],
	entries: { testimonials: [{ id: "t1", title: hostile ? HOSTILE : "Meera S.", name: hostile ? HOSTILE : "Meera S.", quote: hostile ? `<img src=x onerror=alert(1)> ${HOSTILE}` : "Great coffee.", site: hostile ? "javascript:alert(1)" : "https://example.com", stars: 5, featured: true }] },
});
export const FIXTURES = { minimal, full: withCollections(full), edge: withCollections(edge, true), large: () => large(1000) };

// --- leads websites (kind "leads"): services and cities instead of products ---

const slugOf = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const svc = (name, text) => ({ slug: slugOf(name), name, ...(text ? { text } : {}) });
const city = (name, text) => ({ slug: slugOf(name), name, ...(text ? { text } : {}) });

/** Only what a leads website must have: a name, the kind, one service and one city. */
export const leadsMinimal = () => ({ name: "Minimal Leads", currency: "INR", kind: "leads", products: [], leads: { services: [svc("Repair")], cities: [city("Mumbai")] } });

/** Every optional field filled in. */
export const leadsFull = () => ({
	name: "Full Leads", tagline: "Repairs at your door", intro: "Tell us what you need.", currency: "INR", kind: "leads", products: [],
	highlights: [{ title: "Quote first", text: "Before we start." }, { title: "Doorstep", text: "We come to you." }],
	leads: { cta: "Get a quote", thanks: "We will call you.", askCompany: true, services: [svc("Laptop repair", "Screens and batteries."), svc("Data recovery"), svc("Virus removal", "Clean up.")], cities: [city("Mumbai", "Serving all of Mumbai."), city("New Delhi"), city("Bengaluru")] },
	faqs: [{ q: "How do I book?", a: "Send the form." }],
	pages: [{ slug: "about", title: "About us", body: ["A small team."] }, { slug: "privacy", title: "Privacy", body: ["We keep your details private."] }, { slug: "terms", title: "Terms", body: ["Quotes first."] }],
	posts: [{ slug: "tips", title: "Laptop care tips", excerpt: "Keep it cool.", date: "2026-11-20", body: ["Clean the vents."] }],
	contact: { email: "hello@example.com", phone: "+91 98765 43210", whatsapp: "+919876543210", address: "Mumbai" },
});

/** Strings that break careless rendering, in places only a leads website has. */
export const leadsEdge = () => ({
	name: `Edge & "Quotes" ${HOSTILE}`, tagline: `शुद्ध · نقي ${HOSTILE}`, currency: "INR", kind: "leads", products: [],
	leads: { cta: HOSTILE, thanks: HOSTILE, services: [{ slug: "xss", name: `Fix ${HOSTILE}`, text: `<img src=x onerror=alert(1)>` }, svc("Supercalifragilisticexpialidocious".repeat(4))], cities: [{ slug: "city-xss", name: `City ${HOSTILE}` }, city("Odd — city")] },
	faqs: [{ q: HOSTILE, a: "<img src=x>" }], contact: { phone: HOSTILE, whatsapp: "not a number" },
});

/** Leads fixtures, by name. The theme's own store.json is added by the runner as "sample". */
export const LEADS_FIXTURES = { minimal: leadsMinimal, full: withCollections(leadsFull), edge: withCollections(leadsEdge, true) };

// --- portfolio websites (kind "portfolio"): projects, an about page and a contact form instead of products ---

const project = (title, extra = {}) => ({ slug: slugOf(title), title, cover: "/images/cover.jpg", ...extra });

/** Only what a portfolio website must have: a name, the kind and one project. */
export const portfolioMinimal = () => ({ name: "Minimal Portfolio", currency: "EUR", kind: "portfolio", products: [], portfolio: { projects: [project("First project")] } });

/** Every optional field filled in. */
export const portfolioFull = () => ({
	name: "Full Portfolio", tagline: "Designer in Lisbon", intro: "Brands and packaging.", currency: "EUR", kind: "portfolio", products: [],
	portfolio: {
		role: "Designer", label: "Portfolio 2026", workIntro: "Selected work.", facts: [{ label: "Based in", value: "Lisbon" }], aboutHeading: "Twelve years of design.", aboutText: "One person to talk to.",
		projects: [project("Coffee identity", { category: "Brand", year: "2025", client: "Coffee Co", role: "Lead", summary: "A quiet identity.", challenge: "No face.", approach: "One wordmark.", approachImage: "/images/a.jpg", outcome: "Sold out.", outcomeImage: "/images/o.jpg" }), project("Skincare packaging"), project("Poster season")],
		about: { lead: "Independent designer.", image: "/images/about.jpg", imageAlt: "A desk", paragraphs: ["I design identities."], experience: [{ period: "2019 — Now", title: "Independent", place: "Lisbon" }], tools: [{ name: "Identity", tools: "Figma", note: "Marks" }], steps: [{ title: "Brief", text: "A call." }] },
		contact: { heading: "Say hello.", replyTime: "Two days", cta: "Write to me.", thanks: "Thanks.", services: ["Brand identity", "Packaging"], budgets: ["Under €5k", "€5k+"] },
		links: [{ label: "Instagram", href: "https://instagram.com" }],
		heroLines: ["Brands and packaging", "2026"],
		services: [{ title: "Brand identity", text: "Marks and systems.", price: 500000, image: "/images/s.jpg" }, { title: "Packaging", text: "Boxes and labels." }],
		process: [{ title: "Listen", duration: "Week 1", text: "A long call." }, { title: "Make", text: "The work." }],
		testimonials: [{ quote: "Clear and calm.", name: "Ana P.", role: "Founder", image: "/images/t.jpg" }, { quote: "Fast.", name: "Rui M." }],
		stats: [{ value: "12", label: "Years" }, { value: "60+", label: "Brands" }],
	},
	pages: [{ slug: "privacy", title: "Privacy", body: ["We keep your details private."] }, { slug: "terms", title: "Terms", body: ["Projects are agreed in writing."] }],
	posts: [{ slug: "notes", title: "Why I sketch first", excerpt: "Paper is cheap.", date: "2026-11-20", tags: ["Process"], body: ["Sketch on paper."] }],
	contact: { email: "hello@example.com", phone: "+351 912 345 678", address: "Lisbon", instagram: "studio" },
});

/** Strings that break careless rendering, in places only a portfolio website has. */
export const portfolioEdge = () => ({
	name: `Edge & "Quotes" ${HOSTILE}`, tagline: `شuد ${HOSTILE}`, currency: "EUR", kind: "portfolio", products: [],
	portfolio: {
		label: HOSTILE, facts: [{ label: HOSTILE, value: HOSTILE }], aboutHeading: HOSTILE, aboutText: `*${HOSTILE}*`, contact: { heading: HOSTILE, services: [HOSTILE], thanks: HOSTILE },
		heroLines: [HOSTILE, HOSTILE], services: [{ title: HOSTILE, text: HOSTILE, price: 0 }], process: [{ title: HOSTILE, duration: HOSTILE, text: HOSTILE }], testimonials: [{ quote: HOSTILE, name: HOSTILE, role: HOSTILE }], stats: [{ value: HOSTILE, label: HOSTILE }],
		projects: [{ slug: "xss", title: `Work ${HOSTILE}`, category: HOSTILE, summary: `<img src=x onerror=alert(1)>`, cover: "/images/c.jpg", challenge: HOSTILE }, project("Supercalifragilisticexpialidocious".repeat(4))],
	},
	contact: { email: HOSTILE, phone: HOSTILE },
});

/** Portfolio fixtures, by name. The theme's own store.json is added by the runner as "sample". */
export const PORTFOLIO_FIXTURES = { minimal: portfolioMinimal, full: portfolioFull, edge: portfolioEdge };

// --- docs websites (kind "docs"): pages in a sidebar, grouped by their first tag ---

const doc = (title, extra = {}) => ({ slug: slugOf(title), title, body: [`About ${title}.`], ...extra });

/** Only what a docs website must have: a name, the kind and one page. */
export const docsMinimal = () => ({ name: "Minimal Docs", currency: "EUR", kind: "docs", products: [], pages: [doc("Welcome")] });

/** Groups, an order, descriptions, headings and a page written in the editor (html). */
export const docsFull = () => ({
	name: "Full Docs", tagline: "Everything about Full", intro: "Guides and references.", currency: "EUR", kind: "docs", products: [],
	docs: { nav: [{ group: "Start", pages: ["install", "welcome"] }, { group: "Guides" }] },
	pages: [
		doc("Welcome", { tags: ["Start"], description: "Begin here." }),
		doc("Install", { tags: ["Start"], body: ["Install it.", "## Requirements", "Node 20."] }),
		{ slug: "configure", title: "Configure", tags: ["Guides"], body: [], html: "<p>Set it up.</p><h2>Options</h2><p>Many.</p><h3>One</h3><p>Single.</p>" },
		doc("Deploy", { tags: ["Guides"] }),
		doc("Untagged page"),
	],
});

/** Strings that break careless rendering, in the places a docs website shows text. */
export const docsEdge = () => ({
	name: `Edge & "Quotes" ${HOSTILE}`, tagline: HOSTILE, currency: "EUR", kind: "docs", products: [],
	docs: { nav: [{ group: HOSTILE, pages: ["xss"] }] },
	pages: [
		{ slug: "xss", title: `Page ${HOSTILE}`, tags: [HOSTILE], description: HOSTILE, body: [HOSTILE, `<img src=x onerror=alert(1)>`, `## ${HOSTILE}`] },
		doc("Supercalifragilisticexpialidocious".repeat(4)),
	],
});

/** Docs fixtures, by name. The theme's own store.json is added by the runner as "sample". */
export const DOCS_FIXTURES = { minimal: docsMinimal, full: docsFull, edge: docsEdge };

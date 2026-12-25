// What a theme is tested for. To add a theme rule, add an entry to CHECKS or STATIC_CHECKS: nothing else changes.
//   { id, level: "required" | "advisory", about, run(ctx) }
// run throws (use assert) when the theme breaks the rule. A broken "required" rule fails the run; "advisory" only warns.
// CHECKS run against a running theme, once per fixture: ctx = { theme, store, fixture, page(path), post(path, body) }.
// STATIC_CHECKS run once per theme on its files: ctx = { theme, root, distDir, manifest, themes }.
import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import { FORWARDED, MAX_SERVER_BYTES, MEMBER_PATHS, PUBLIC_READS, SOURCE_HEADER } from "./contract.js";
import { HOSTILE } from "./fixtures.js";

const CSS_MARK = ".testkit-custom-css{color:#123456}";
export const CUSTOM_CSS = CSS_MARK;

const escapeText = (s) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
const money = (minor, currency) => new Intl.NumberFormat("en-IN", { style: "currency", currency, minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(minor / 100);
// React separates adjacent text with <!-- -->.
const text = (html) => html.replaceAll("<!-- -->", "");

const ok = async (ctx, path) => {
	const r = await ctx.page(path);
	assert.equal(r.status, 200, `GET ${path} answered ${r.status}`);
	return text(r.html);
};
const listed = (store) => store.products.filter((p) => !p.variantOf);
// A handful of items spread over a list, so a big catalogue is sampled rather than walked.
const some = (list = [], n = 5) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * (list.length - 1)) / (n - 1))]));

export const CHECKS = [
	{ id: "home", kind: "both", level: "required", about: "The home page renders with the store's name", async run(ctx) {
		const html = await ok(ctx, "/");
		assert.ok(html.includes(escapeText(ctx.store.name)), "store name is missing from /");
	} },
	{ id: "product", level: "required", about: "Product pages render with the product's name and price", async run(ctx) {
		for (const p of some(listed(ctx.store))) {
			const html = await ok(ctx, `/products/${encodeURIComponent(p.id)}`);
			assert.ok(html.includes(escapeText(p.name)), `name of ${p.id} is missing`);
			assert.ok(html.includes(money(p.price, ctx.store.currency)), `price of ${p.id} (${money(p.price, ctx.store.currency)}) is missing`);
		}
	} },
	{ id: "checkout-and-track", level: "required", about: "/checkout and /track render", async run(ctx) {
		await ok(ctx, "/checkout");
		await ok(ctx, `/checkout?buy=${encodeURIComponent(ctx.store.products[0].id)}&qty=2`);
		await ok(ctx, "/track");
	} },
	{ id: "cart-page", level: "required", about: "/cart renders, for stores that use a cart page", async run(ctx) {
		assert.ok((await ok(ctx, "/cart")).includes('class="cart-page"'), "no cart page at /cart");
	} },
	{ id: "reviews", level: "required", about: "Every product page has a reviews section with a form", async run(ctx) {
		for (const p of some(listed(ctx.store), 3)) assert.ok((await ok(ctx, `/products/${encodeURIComponent(p.id)}`)).includes('class="review-form"'), `no review form on ${p.id}`);
	} },
	{ id: "review-uploads", level: "required", about: "A review's photos reach the store API byte for byte, and questions can be read and asked", async run(ctx) {
		const bytes = [0xff, 0xd8, 0xff, 0x00, 0x80, 0xfe, 0x0a, 0x0d];
		const form = new FormData();
		for (const [k, v] of Object.entries({ product: ctx.store.products[0].id, name: "A", rating: "5", text: "Good" })) form.set(k, v);
		form.append("photos", new Blob([new Uint8Array(bytes)], { type: "image/jpeg" }), "p.jpg");
		const sent = await ctx.upload("/api/reviews", form);
		assert.deepEqual((await sent.json()).photoBytes, [bytes], "the photo changed on the way");
		for (const path of ["/api/reviews?product=x", "/api/questions?product=x"]) assert.equal((await ctx.page(path)).status, 200, `GET ${path}`);
	} },
	{ id: "option-prices", level: "required", about: "Options show their price only when the prices differ", async run(ctx) {
		for (const p of listed(ctx.store).slice(0, 40)) {
			const options = [p, ...ctx.store.products.filter((x) => x.variantOf === p.id)];
			if (options.length < 2) continue;
			const html = await ok(ctx, `/products/${encodeURIComponent(p.id)}`);
			const picker = html.match(/<fieldset class="options">.*?<\/fieldset>/s)?.[0];
			if (!picker) continue; // this theme lists options another way
			assert.equal(picker.includes("<small>"), options.some((o) => o.price !== p.price), `option prices on ${p.id}`);
		}
	} },
	{ id: "choices", level: "required", about: "A product with choices (e.g. grind size) offers them on its page", async run(ctx) {
		for (const p of some(listed(ctx.store).filter((x) => x.choices), 3)) {
			const html = await ok(ctx, `/products/${encodeURIComponent(p.id)}`);
			for (const value of p.choices.values) assert.ok(html.includes(`value="${escapeText(value)}"`), `${p.id}: choice ${value} is not offered`);
		}
	} },
	{ id: "not-found", kind: "both", level: "required", about: "Unknown pages, products and posts answer 404, not 200 or 500: the platform applies the store's redirects to a 404", async run(ctx) {
		for (const path of ["/no-such-page", "/products/no-such-product", "/pages/no-such-page", "/blog/no-such-post"]) assert.equal((await ctx.page(path)).status, 404, `GET ${path}`);
	} },
	{ id: "custom-css", kind: "both", level: "required", about: "The owner's custom.css is on the page", async run(ctx) {
		assert.ok((await ok(ctx, "/")).includes(CSS_MARK), "CUSTOM_CSS is not in the page");
	} },
	{ id: "no-preview-bar", kind: "both", level: "required", about: "A real store never shows the theme preview bar", async run(ctx) {
		assert.ok(!(await ok(ctx, "/")).includes('class="preview-bar"'), "preview bar shown on a store");
	} },
	{ id: "escaping", level: "required", about: "Store text is never rendered as markup", async run(ctx) {
		if (ctx.fixture !== "edge") return;
		for (const path of ["/", "/products/xss", "/checkout?buy=xss"]) {
			const html = await ok(ctx, path);
			assert.ok(!html.includes(HOSTILE) && !html.includes("<img src=x"), `unescaped store text on ${path}`);
		}
	} },
	{ id: "forwarding", level: "required", about: "Cart, checkout, verify and MCP reach the store API", async run(ctx) {
		for (const [from, to] of Object.entries(FORWARDED)) {
			const r = await ctx.post(from, { items: [{ id: ctx.store.products[0].id, qty: 1 }], customer: { email: "a@example.com" } });
			assert.equal(r.headers.get("x-mock-received"), `POST /api/v1/stores/test-store${to} source=${SOURCE_HEADER[1]}`, `POST ${from}`);
		}
	} },
	{ id: "discounts", level: "required", about: "An automatic discount comes through /api/cart: buy one get one does nothing for one item", async run(ctx) {
		const p = ctx.store.products[0];
		const price = async (qty) => (await ctx.post("/api/cart", { items: [{ id: p.id, qty }] })).json();
		assert.equal((await price(1)).discount, 0, "one item");
		const two = await price(2);
		assert.deepEqual([two.discount, two.discounts?.[0]?.amount], [p.price, p.price], "two items");
	} },
	{ id: "assets", kind: "both", level: "required", about: "Every stylesheet and script a page links is served", async run(ctx) {
		const html = await ok(ctx, "/");
		const links = [...new Set([...html.matchAll(/(?:href|src)="(\/assets\/[^"]+)"/g)].map((m) => m[1]))];
		assert.ok(links.length, "no built assets are linked from /");
		for (const path of links) assert.equal((await ctx.page(path)).status, 200, `GET ${path}`);
	} },
	{ id: "content-pages", kind: "both", level: "required", about: "The store's pages and blog posts have routes", async run(ctx) {
		for (const p of some(ctx.store.pages, 3)) await ok(ctx, `/pages/${p.slug}`);
		if (!ctx.store.posts?.length) return;
		await ok(ctx, "/blog");
		for (const p of some(ctx.store.posts, 3)) await ok(ctx, `/blog/${p.slug}`);
	} },
	{ id: "collections", kind: "both", level: "required", about: "A store's own collections show on a page and on the home page, as plain text, and 404 when absent", async run(ctx) {
		const col = ctx.store.collections?.[0];
		if (!col) return;
		const html = await ok(ctx, `/c/${col.id}`);
		assert.ok(html.includes(escapeText(ctx.store.entries[col.id][0].title)), `entry of /c/${col.id} is missing`);
		assert.ok(!html.includes("<img src=x") && !html.includes(HOSTILE), "an entry was rendered as markup");
		assert.ok(!html.includes('href="javascript:'), "a javascript: link was rendered");
		assert.ok(html.includes(`/api/forms/${col.id}`) || html.includes("c-form"), "the collection form is missing"); // col.form is on in the fixtures
		assert.equal((await ctx.page("/c/does-not-exist")).status, 404, "an unknown collection should be a 404");
		const home = await ok(ctx, "/");
		assert.ok(!home.includes("<img src=x") && !home.includes(HOSTILE), "an entry was rendered as markup on the home page");
	} },
	{ id: "members", kind: "both", level: "required", about: "Sign in and the newsletter box show only when the owner turned them on", async run(ctx) {
		const on = ctx.store.members ?? {};
		const home = await ok(ctx, "/");
		if (!on.accounts) assert.equal((await ctx.page("/account")).status, 404, "/account should be a 404 when sign in is off");
		else {
			const html = await ok(ctx, "/account");
			assert.ok(html.includes("Sign in"), "/account has no sign-in page");
			assert.ok(home.includes('href="/account"'), "no sign-in link on the page");
		}
		assert.equal(home.includes('class="m-news"'), on.newsletter === true, on.newsletter ? "the newsletter box is missing" : "a newsletter box shows although it is off");
	} },
	{ id: "growth-forwarding", level: "required", about: "Promotions, offers, sign-in methods, rewards and referral links reach the store API; a member's cookie goes with the cart and checkout, and a referral link keeps its cookie", async run(ctx) {
		const seen = (r) => r.headers.get("x-mock-received");
		for (const [from, to] of Object.entries(PUBLIC_READS)) assert.equal(seen(await ctx.get(from)), `GET /api/v1/stores/test-store${to} source=web`, `GET ${from}`);
		assert.equal(seen(await ctx.post("/api/promos/promo_pop/capture", { email: "a@example.com" })), "POST /api/v1/stores/test-store/promos/promo_pop/capture source=web", "promotion capture");
		assert.equal(seen(await ctx.post("/api/promos/promo_bar/event", { event: "shown" })), "POST /api/v1/stores/test-store/promos/promo_bar/event source=web", "promotion event");
		// Nobody is signed in: rewards say so. With the cookie, the token is sent on.
		assert.equal((await ctx.get("/api/growth/me")).status, 401, "rewards without a member");
		const member = { cookie: "ent_member=mt_" + "a".repeat(64) };
		assert.equal((await ctx.get("/api/growth/me", member)).status, 200, "rewards with a member");
		assert.ok(MEMBER_PATHS["/api/growth/me/referral"], "contract lists the referral path");
		const p = ctx.store.products[0];
		const cart = await (await ctx.post("/api/cart", { items: [{ id: p.id, qty: 1 }], points: 100, ref: "FRIEND1" }, member)).json();
		assert.equal(cart.received.member, true, "the member's token did not reach /api/cart");
		assert.equal(cart.discounts.find((d) => d.id === "growth:loyalty")?.amount, 1000, "points were not taken off");
		const anon = await (await ctx.post("/api/cart", { items: [{ id: p.id, qty: 1 }], points: 100 })).json();
		assert.equal(anon.received.member, false, "a visitor must not be treated as a member");
		const link = await ctx.get("/r/FRIEND1", {}, "manual");
		assert.equal(link.status, 302, "a referral link redirects");
		assert.match(link.headers.get("set-cookie") ?? "", /ent_ref=FRIEND1/, "the referral cookie is kept");
		assert.equal(new URL(link.headers.get("location"), "http://x").pathname, "/", "a referral link ends at the store");
	} },
	{ id: "growth-checkout", level: "required", about: "Checkout shows the owner's offer as text, asks for personalised text, and sends the referral cookie, offers and points", async run(ctx) {
		const html = await ok(ctx, "/checkout");
		assert.ok(html.includes("co-form"), "no checkout form");
		// Offers and points load in the browser; the page must not break while they do, and the markup stays escaped.
		assert.ok(!html.includes("<img src=x"), "an offer was rendered as markup");
		const p = ctx.store.products[0];
		const withOffer = await (await ctx.post("/api/cart", { items: [{ id: p.id, qty: 1 }], offers: ["offer_bump"] })).json();
		assert.ok(withOffer.discounts.some((d) => d.id === "growth:offer:offer_bump"), "an accepted offer was not priced");
		assert.equal(withOffer.lines.length, 2, "an accepted offer's product is not in the quote");
		const mine = ctx.store.products.find((x) => x.type === "personalised");
		if (!mine) return;
		const order = (personalisation) => ctx.post("/api/checkout", { items: [{ id: mine.id, qty: 1, personalisation }], customer: { email: "a@example.com" } });
		assert.equal((await order("")).status, 400, "a personalised product was ordered without its text");
		assert.equal((await order("Asha")).status, 200, "a personalised product was refused with its text");
	} },
	{ id: "product-types", level: "required", about: "Product types show their extras on the product page as plain text: a link out, a group, a lead time, a box for text", async run(ctx) {
		const page = (id) => ok(ctx, `/products/${encodeURIComponent(id)}`);
		for (const p of ctx.store.products.filter((x) => x.type)) {
			const html = await page(p.id);
			assert.ok(!html.includes("<img src=x") && !html.includes(HOSTILE), `${p.id}: owner text was rendered as markup`);
			assert.ok(!html.includes('href="javascript:'), `${p.id}: a javascript: link was rendered`);
			if (p.type === "external") {
				const safe = /^https:\/\//.test(p.externalUrl);
				assert.equal(html.includes(`href="${escapeText(p.externalUrl)}"`), safe, safe ? `${p.id}: no link to the other site` : `${p.id}: an unsafe link was kept`);
			}
			if (p.type === "madeToOrder") assert.ok(html.includes(`about ${p.leadDays} days`), `${p.id}: no lead time`);
			if (p.type === "personalised") assert.ok(html.includes("<textarea"), `${p.id}: no box for the buyer's text`);
			if (p.type === "grouped") for (const id of (p.children ?? []).filter((c) => ctx.store.products.some((x) => x.id === c))) assert.ok(html.includes(`href="/products/${encodeURIComponent(id)}"`), `${p.id}: no link to ${id}`);
		}
	} },
	{ id: "page-links", kind: "both", level: "required", about: "The home page links to the store's pages", async run(ctx) {
		const html = await ok(ctx, "/");
		for (const p of (ctx.store.pages ?? []).filter((x) => ["about", "privacy"].includes(x.slug))) assert.ok(html.includes(`href="/pages/${p.slug}"`), `no link to ${p.slug}`);
	} },
	{ id: "basics", kind: "both", level: "advisory", about: "The page has a title, a viewport, one h1 and alt text on images", async run(ctx) {
		const html = await ok(ctx, "/");
		assert.ok(/<title>[^<]+<\/title>/.test(html), "no <title>");
		assert.ok(/name="viewport"/.test(html), "no viewport meta");
		assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, "expected one h1 on /");
		const bare = (html.match(/<img\b[^>]*>/g) ?? []).filter((tag) => !/\balt=/.test(tag));
		assert.equal(bare.length, 0, `${bare.length} images without alt`);
	} },
	{ id: "page-weight", kind: "both", level: "advisory", about: "The home page's HTML stays under 1 MB, however big the catalogue", async run(ctx) {
		const bytes = Buffer.byteLength((await ctx.page("/")).html);
		assert.ok(bytes < 1024 * 1024, `/ is ${(bytes / 1024 / 1024).toFixed(1)} MB`);
	} },

	// --- leads websites ---
	{ id: "leads-pages", kind: "leads", level: "required", about: "Every service, city and service-in-city page renders with its name and the enquiry form", async run(ctx) {
		const { services, cities } = ctx.store.leads;
		const pairs = some(services.flatMap((s) => cities.map((c) => [s, c])), 6);
		for (const s of some(services, 3)) { const html = await ok(ctx, `/${s.slug}`); assert.ok(html.includes(escapeText(s.name)), `name of /${s.slug} is missing`); assert.ok(html.includes('class="lead-form'), `no form on /${s.slug}`); }
		for (const c of some(cities, 3)) { const html = await ok(ctx, `/${c.slug}`); assert.ok(html.includes(escapeText(c.name)), `name of /${c.slug} is missing`); assert.ok(html.includes('class="lead-form'), `no form on /${c.slug}`); }
		for (const [s, c] of pairs) { const html = await ok(ctx, `/${s.slug}/${c.slug}`); assert.ok(html.includes(escapeText(s.name)) && html.includes(escapeText(c.name)), `/${s.slug}/${c.slug} is missing the service or city name`); }
	} },
	{ id: "leads-form", kind: "leads", level: "required", about: "The home page has the enquiry form, and it posts to the store API", async run(ctx) {
		const html = await ok(ctx, "/");
		assert.ok(html.includes('class="lead-form'), "no enquiry form on /");
		for (const name of ["name", "phone"]) assert.ok(html.includes(`name="${name}"`), `no ${name} field`);
		const r = await ctx.post("/api/leads", { name: "Asha", phone: "9876543210", message: "Hello", path: "/" });
		assert.equal(r.headers.get("x-mock-received"), `POST /api/v1/stores/test-store/leads source=${SOURCE_HEADER[1]}`, "POST /api/leads");
	} },
	{ id: "leads-company", kind: "leads", level: "required", about: "A company field shows only when the store asks for it", async run(ctx) {
		assert.equal((await ok(ctx, "/")).includes('name="company"'), !!ctx.store.leads.askCompany, "company field");
	} },
	{ id: "leads-404", kind: "leads", level: "required", about: "Unknown services and cities answer 404", async run(ctx) {
		for (const path of ["/no-such-service", "/no-such-service/no-such-city", `/${ctx.store.leads.services[0].slug}/no-such-city`]) assert.equal((await ctx.page(path)).status, 404, `GET ${path}`);
	} },
	{ id: "leads-whatsapp", kind: "leads", level: "required", about: "A store with a WhatsApp number shows the WhatsApp button", async run(ctx) {
		const html = await ok(ctx, "/");
		const digits = (ctx.store.contact?.whatsapp ?? "").replace(/\D/g, "");
		assert.equal(html.includes('class="lead-wa"'), !!digits, "WhatsApp button");
		if (digits) assert.ok(html.includes(`https://wa.me/${digits}`), "WhatsApp link");
	} },
	{ id: "leads-escaping", kind: "leads", level: "required", about: "Store text is never rendered as markup", async run(ctx) {
		if (ctx.fixture !== "edge") return;
		for (const path of ["/", "/xss", "/city-xss", "/xss/city-xss"]) {
			const html = await ok(ctx, path);
			assert.ok(!html.includes(HOSTILE) && !html.includes("<img src=x"), `unescaped store text on ${path}`);
		}
	} },
	{ id: "leads-structured-data", kind: "leads", level: "advisory", about: "City pages carry LocalBusiness structured data that stays valid JSON", async run(ctx) {
		const html = await ok(ctx, `/${ctx.store.leads.cities[0].slug}`);
		const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
		assert.ok(ld, "no JSON-LD");
		assert.equal(JSON.parse(ld)["@type"], "LocalBusiness");
	} },
	// --- docs websites ---
	{ id: "docs-pages", kind: "docs", level: "required", about: "The home page and every docs page render, with the page's title", async run(ctx) {
		await ok(ctx, "/");
		for (const p of some(ctx.store.pages, 6)) {
			const html = await ok(ctx, `/docs/${p.slug}`);
			assert.ok(html.includes(escapeText(p.title)), `title of /docs/${p.slug} is missing`);
		}
	} },
	{ id: "docs-404", kind: "docs", level: "required", about: "Unknown docs pages answer 404", async run(ctx) {
		assert.equal((await ctx.page("/docs/no-such-page")).status, 404, "GET /docs/no-such-page");
	} },
	{ id: "docs-search", kind: "docs", level: "required", about: "/api/search finds a page by its title", async run(ctx) {
		const p = ctx.store.pages[0];
		const r = await ctx.page(`/api/search?query=${encodeURIComponent(p.title.split(" ")[0])}`);
		assert.equal(r.status, 200, "GET /api/search");
		assert.ok(Array.isArray(JSON.parse(r.html)), "search did not answer with a list");
	} },
	{ id: "docs-escaping", kind: "docs", level: "required", about: "Store text is never rendered as markup", async run(ctx) {
		if (ctx.fixture !== "edge") return;
		for (const path of ["/", "/docs/xss"]) {
			const html = await ok(ctx, path);
			assert.ok(!html.includes("<img src=x"), `markup from the store survived on ${path}`);
			assert.ok(!html.includes(HOSTILE), `${HOSTILE} was not escaped on ${path}`);
		}
	} },
	// --- portfolio websites ---
	{ id: "portfolio-pages", kind: "portfolio", level: "required", about: "The work, about and contact pages and every project page render", async run(ctx) {
		for (const path of ["/work", "/about", "/contact"]) await ok(ctx, path);
		for (const p of some(ctx.store.portfolio.projects, 4)) {
			const html = await ok(ctx, `/work/${p.slug}`);
			assert.ok(html.includes(escapeText(p.title.split(" ")[0])), `title of /work/${p.slug} is missing`); // the h1 animates word by word, so check its first word
			assert.ok(html.includes(p.cover), `cover of /work/${p.slug} is missing`);
		}
	} },
	{ id: "portfolio-404", kind: "portfolio", level: "required", about: "Unknown projects answer 404", async run(ctx) {
		assert.equal((await ctx.page("/work/no-such-project")).status, 404, "GET /work/no-such-project");
	} },
	{ id: "portfolio-form", kind: "portfolio", level: "required", about: "The contact page has the enquiry form, and it posts to the store API", async run(ctx) {
		const html = await ok(ctx, "/contact");
		assert.ok(html.includes("<form"), "no form on /contact");
		for (const name of ["name", "email", "message"]) assert.ok(html.includes(`name="${name}"`), `no ${name} field`);
		const r = await ctx.post("/api/leads", { name: "Asha", email: "asha@example.com", message: "Hello", path: "/contact" });
		assert.equal(r.headers.get("x-mock-received"), `POST /api/v1/stores/test-store/leads source=${SOURCE_HEADER[1]}`, "POST /api/leads");
	} },
	{ id: "portfolio-escaping", kind: "portfolio", level: "required", about: "Store text is never rendered as markup", async run(ctx) {
		if (ctx.fixture !== "edge") return;
		for (const path of ["/", "/work", "/work/xss", "/about", "/contact"]) {
			const html = await ok(ctx, path);
			assert.ok(!html.includes(HOSTILE) && !html.includes("<img src=x"), `unescaped store text on ${path}`);
		}
	} },

];

const json = (path) => JSON.parse(readFileSync(path, "utf8"));

export const STATIC_CHECKS = [
	{ id: "registered", kind: "both", level: "required", about: "The theme is listed in themes.json with a name, description and preview", run({ theme, themes }) {
		const entry = themes.find((t) => t.id === theme);
		assert.ok(entry, `${theme} is not in themes.json`);
		for (const key of ["name", "description", "preview"]) assert.ok(entry[key], `themes.json: ${theme} has no ${key}`);
		assert.equal(entry.preview, `https://${theme}.enterprised.app`);
	} },
	{ id: "sample-store", kind: "shop", level: "required", about: "store.json is a valid store that a new store can start from", run({ theme, root }) {
		const path = join(root, "themes", theme, "store.json");
		assert.ok(existsSync(path), "no store.json");
		const s = json(path);
		assert.ok(s.name && s.currency && s.products?.length, "store.json needs name, currency and products");
		const ids = new Set(s.products.map((p) => p.id));
		assert.equal(ids.size, s.products.length, "product ids repeat");
		for (const p of s.products) {
			assert.ok(p.id && p.name && Number.isInteger(p.price) && p.price > 0, `product ${p.id}: id, name and a price in paise are required`);
			assert.ok(!s.cart || ["drawer", "page"].includes(s.cart), `cart must be "drawer" or "page"`);
			if (p.variantOf) assert.ok(ids.has(p.variantOf), `product ${p.id}: variantOf ${p.variantOf} does not exist`);
		}
	} },
	{ id: "policy-pages", kind: "shop", level: "required", about: "A new store starts with about, refunds and cancellation, privacy and terms pages", run({ theme, root }) {
		const slugs = (json(join(root, "themes", theme, "store.json")).pages ?? []).map((p) => p.slug);
		for (const slug of ["about", "returns", "privacy", "terms"]) assert.ok(slugs.includes(slug), `no "${slug}" page in store.json`);
	} },
	{ id: "leads-sample-store", kind: "leads", level: "required", about: "store.json is a valid leads website that a new store can start from", run({ theme, root }) {
		const s = json(join(root, "themes", theme, "store.json"));
		assert.equal(s.kind, "leads", 'store.json needs "kind": "leads"');
		assert.ok(s.name && s.leads?.services?.length && s.leads?.cities?.length, "store.json needs a name, services and cities");
		const slugs = [...s.leads.services, ...s.leads.cities].map((x) => x.slug);
		assert.equal(new Set(slugs).size, slugs.length, "service and city slugs must all be different");
		for (const x of [...s.leads.services, ...s.leads.cities]) assert.ok(x.name && /^[a-z0-9-]+$/.test(x.slug), `${x.slug}: a name and a slug of lowercase letters, numbers and dashes`);
	} },
	{ id: "leads-policy-pages", kind: "leads", level: "required", about: "A new leads website starts with about, privacy and terms pages", run({ theme, root }) {
		const slugs = (json(join(root, "themes", theme, "store.json")).pages ?? []).map((p) => p.slug);
		for (const slug of ["about", "privacy", "terms"]) assert.ok(slugs.includes(slug), `no "${slug}" page in store.json`);
	} },
	{ id: "portfolio-sample-store", kind: "portfolio", level: "required", about: "store.json is a valid portfolio website that a new store can start from", run({ theme, root }) {
		const s = json(join(root, "themes", theme, "store.json"));
		assert.equal(s.kind, "portfolio", 'store.json needs "kind": "portfolio"');
		assert.ok(s.name && s.portfolio?.projects?.length, "store.json needs a name and projects");
		const slugs = s.portfolio.projects.map((x) => x.slug);
		assert.equal(new Set(slugs).size, slugs.length, "project slugs must all be different");
		for (const x of s.portfolio.projects) assert.ok(x.title && x.cover && /^[a-z0-9-]+$/.test(x.slug), `${x.slug}: a title, a cover and a slug of lowercase letters, numbers and dashes`);
		for (const x of s.portfolio.projects) for (const img of [x.cover, x.approachImage, x.outcomeImage].filter((i) => i?.startsWith("/"))) assert.ok(existsSync(join(root, "themes", theme, "public", img)), `${x.slug}: ${img} is not in public/`);
	} },
	{ id: "portfolio-policy-pages", kind: "portfolio", level: "required", about: "A new portfolio website starts with privacy and terms pages", run({ theme, root }) {
		const slugs = (json(join(root, "themes", theme, "store.json")).pages ?? []).map((p) => p.slug);
		for (const slug of ["privacy", "terms"]) assert.ok(slugs.includes(slug), `no "${slug}" page in store.json`);
	} },
	{ id: "docs-sample-store", kind: "docs", level: "required", about: "store.json is a valid docs website that a new store can start from", run({ theme, root }) {
		const s = json(join(root, "themes", theme, "store.json"));
		assert.equal(s.kind, "docs", 'store.json needs "kind": "docs"');
		assert.ok(s.name && s.pages?.length, "store.json needs a name and pages");
		const slugs = s.pages.map((x) => x.slug);
		assert.equal(new Set(slugs).size, slugs.length, "page slugs must all be different");
		for (const x of s.pages) assert.ok(x.title && /^[a-z0-9-]+$/.test(x.slug), `${x.slug}: a title and a slug of lowercase letters, numbers and dashes`);
	} },
	{ id: "preview-route", kind: "both", level: "required", about: "wrangler.jsonc serves the preview at <id>.enterprised.app", run({ theme, root }) {
		assert.ok(readFileSync(join(root, "themes", theme, "wrangler.jsonc"), "utf8").includes(`"${theme}.enterprised.app/*"`), "preview route is missing");
	} },
	{ id: "server-size", kind: "both", level: "required", about: "The server bundle fits in a Worker", run({ distDir, manifest }) {
		const gz = manifest.server.reduce((s, p) => s + gzipSync(readFileSync(join(distDir, "server", p))).length, 0);
		assert.ok(gz < MAX_SERVER_BYTES, `${(gz / 1024 / 1024).toFixed(1)} MB compressed`);
	} },
	{ id: "client-size", kind: "both", level: "advisory", about: "The browser downloads under 1 MB of compressed JS and CSS in total", run({ distDir, manifest }) {
		const gz = manifest.client.filter((p) => /\.(js|css)$/.test(p)).reduce((s, p) => s + gzipSync(readFileSync(join(distDir, "client", p))).length, 0);
		assert.ok(gz < 1024 * 1024, `${Math.round(gz / 1024)} KB`);
	} },
	{ id: "store-binding-size", kind: "both", level: "advisory", about: "The sample store fits Cloudflare's documented 5 KB per variable (the app deploys it as the STORE variable)", run({ theme, root }) {
		const bytes = Buffer.byteLength(JSON.stringify(json(join(root, "themes", theme, "store.json"))));
		assert.ok(bytes <= 5 * 1024, `${(bytes / 1024).toFixed(1)} KB`);
	} },
	{ id: "asset-files", kind: "both", level: "required", about: "Every asset in the build manifest exists", run({ distDir, manifest }) {
		for (const p of manifest.client) assert.ok(statSync(join(distDir, "client", p)).isFile(), p);
	} },
];

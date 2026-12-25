// npm run test:themes -- [theme ids...] [--random N] [--seed S] [--load N] [--concurrency C] [--jobs J]
//   --random N       also render N random stores per theme (a failure names its seed; rerun with --seed S --random 1)
//   --load N         send N requests to each theme with the 1000-product store and report latency
//   --concurrency C  requests in flight during --load (default 20)
//   --jobs J         themes tested at once (default 4)
// Needs the build: npm run build && node scripts/package.mjs (npm run test:themes does both first).
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { CHECKS, CUSTOM_CSS, STATIC_CHECKS } from "./checks.js";
import { FIXTURES, LEADS_FIXTURES, PORTFOLIO_FIXTURES, DOCS_FIXTURES, large, random } from "./fixtures.js";
import { readManifest, startTheme } from "./harness.js";

const root = resolve(fileURLToPath(import.meta.url), "../../../..");
const { values, positionals } = parseArgs({ allowPositionals: true, options: {
	random: { type: "string", default: "0" }, seed: { type: "string", default: "1" }, load: { type: "string", default: "0" },
	concurrency: { type: "string", default: "20" }, jobs: { type: "string", default: "4" },
} });
const number = (name) => { const n = Number(values[name]); if (!Number.isInteger(n) || n < 0) throw new Error(`--${name} must be a whole number`); return n; };

const all = readdirSync(join(root, "themes")).filter((d) => statSync(join(root, "themes", d)).isDirectory());
const themes = JSON.parse(readFileSync(join(root, "themes.json"), "utf8"));
const ids = positionals.length ? positionals : all;
const unknown = ids.filter((id) => !all.includes(id));
if (unknown.length) throw new Error(`No such theme: ${unknown.join(", ")}`);

async function testTheme(theme) {
	const distDir = join(root, "dist", theme);
	if (!existsSync(join(distDir, "manifest.json"))) throw new Error(`${theme} is not built: npm run build && node scripts/package.mjs`);
	const failures = [];
	let passed = 0;
	const check = async (rule, where, ctx) => {
		try { await rule.run(ctx); passed++; }
		catch (e) { failures.push({ level: rule.level, rule: rule.id, where, message: e.message.split("\n")[0] }); }
	};

	const sample = JSON.parse(readFileSync(join(root, "themes", theme, "store.json"), "utf8"));
	const kind = ["leads", "portfolio", "docs"].includes(sample.kind) ? sample.kind : "shop"; // leads, portfolio and docs websites have no products, cart or checkout
	const applies = (rule) => (rule.kind ?? "shop") === kind || rule.kind === "both";
	for (const rule of STATIC_CHECKS.filter(applies)) await check(rule, "files", { theme, root, distDir, manifest: readManifest(distDir), themes });

	const stores = [["sample", sample], ...Object.entries({ leads: LEADS_FIXTURES, portfolio: PORTFOLIO_FIXTURES, docs: DOCS_FIXTURES }[kind] ?? FIXTURES).map(([name, make]) => [name, make()])];
	for (let i = 0; i < (kind === "shop" ? number("random") : 0); i++) stores.push([`random seed ${number("seed") + i}`, random(number("seed") + i)]);

	const running = await startTheme(distDir, { store: sample, customCss: CUSTOM_CSS });
	let load;
	try {
		for (const [fixture, store] of stores) {
			await running.setStore(store, CUSTOM_CSS);
			const cache = new Map();
			const page = (path) => {
				if (!cache.has(path)) cache.set(path, running.fetch(path, { redirect: "manual" }).then(async (r) => ({ status: r.status, headers: r.headers, html: await r.text() })));
				return cache.get(path);
			};
			const post = (path, body, headers = {}) => running.fetch(path, { method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
			const get = (path, headers = {}, redirect = "follow") => running.fetch(path, { headers, redirect });
			const upload = (path, form) => running.fetch(path, { method: "POST", body: form });
			const ctx = { theme, store, fixture, page, post, get, upload };
			// Random stores are about rendering: the other fixtures already cover the rest.
			const rules = fixture.startsWith("random") ? CHECKS.filter((c) => ["home", "product", "checkout-and-track"].includes(c.id)) : CHECKS.filter(applies);
			for (const rule of rules) await check(rule, fixture, ctx);
			const errors = running.logs().filter((l) => l.level === "error");
			if (errors.length) failures.push({ level: "required", rule: "no-errors", where: fixture, message: String(errors[0].message).split("\n")[0] });
			running.clearLogs();
		}
		if (number("load") && kind === "shop") load = await loadTest(running, number("load"), Math.max(1, number("concurrency")));
		if (load?.failed) failures.push({ level: "required", rule: "load", where: "large", message: `${load.failed} of ${load.requests} requests failed` });
	} finally {
		await running.close();
	}

	// The theme's own preview: no STORE and no store API.
	const preview = await startTheme(distDir, { platform: false });
	try {
		await check({ id: "preview", level: "required", async run() {
			const home = await preview.fetch("/");
			const html = await home.text();
			if (home.status !== 200) throw new Error(`GET / answered ${home.status}`);
			const cart = await preview.fetch("/api/cart", { method: "POST", body: "{}" });
			if (cart.status !== 503) throw new Error(`checkout on a preview answered ${cart.status}, expected 503`);
			const delivery = await preview.fetch("/api/delivery?pin=110001");
			if (delivery.status !== 503) throw new Error(`delivery check without a token answered ${delivery.status}, expected 503`);
		} }, "preview", {});
		await check({ id: "preview-bar", level: "required", async run() {
			for (const path of kind === "docs" ? ["/"] : kind === "portfolio" ? ["/", "/about"] : kind === "leads" ? ["/", "/pages/about"] : ["/", "/cart", "/checkout", "/track", "/pages/about"]) if (!(await (await preview.fetch(path)).text()).includes('class="preview-bar"')) throw new Error(`no preview bar on ${path}`);
		} }, "preview", {});
	} finally {
		await preview.close();
	}
	return { theme, passed, failures, load };
}

// Latency here is this machine's, not Cloudflare's: use it to compare themes and catch regressions.
async function loadTest(running, requests, concurrency) {
	const store = large(1000);
	await running.setStore(store, CUSTOM_CSS);
	const paths = ["/", `/products/${store.products[0].id}`, "/checkout", "/track"];
	const times = [];
	let next = 0, failed = 0;
	const started = performance.now();
	await Promise.all(Array.from({ length: concurrency }, async () => {
		while (next < requests) {
			const path = paths[next++ % paths.length];
			const t = performance.now();
			try { const r = await running.fetch(path); await r.arrayBuffer(); if (r.status !== 200) failed++; }
			catch { failed++; }
			times.push(performance.now() - t);
		}
	}));
	times.sort((a, b) => a - b);
	const at = (q) => Math.round(times[Math.min(times.length - 1, Math.floor(q * times.length))]);
	return { requests, failed, p50: at(0.5), p95: at(0.95), perSecond: Math.round(requests / ((performance.now() - started) / 1000)) };
}

const queue = [...ids];
const results = [];
const jobs = number("load") ? 1 : Math.max(1, number("jobs")); // one at a time under load, so timings are comparable
await Promise.all(Array.from({ length: jobs }, async () => {
	for (let theme; (theme = queue.shift()); ) {
		try { results.push(await testTheme(theme)); }
		catch (e) { results.push({ theme, passed: 0, failures: [{ level: "required", rule: "run", where: "-", message: e.message.split("\n")[0] }] }); }
	}
}));

let failed = false;
for (const r of results.sort((a, b) => a.theme.localeCompare(b.theme))) {
	const required = r.failures.filter((f) => f.level === "required");
	failed ||= required.length > 0;
	console.log(`\n${required.length ? "FAIL" : "ok  "} ${r.theme}: ${r.passed} passed, ${required.length} failed, ${r.failures.length - required.length} warnings`);
	if (r.load) console.log(`     load: ${r.load.requests} requests, ${r.load.failed} failed, p50 ${r.load.p50} ms, p95 ${r.load.p95} ms, ${r.load.perSecond}/s`);
	// One line per broken rule, with the first store that broke it and how many others did.
	const grouped = Map.groupBy(r.failures, (f) => `${f.level} ${f.rule}`);
	for (const [key, list] of grouped) console.log(`     ${key.startsWith("required") ? "✗" : "!"} ${list[0].rule} [${list.map((f) => f.where).slice(0, 4).join(", ")}${list.length > 4 ? `, +${list.length - 4}` : ""}]: ${list[0].message}`);
}
process.exitCode = failed ? 1 : 0;

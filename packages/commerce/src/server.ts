// The Worker every theme exports. The store's data and custom CSS arrive as bindings when Enterprised publishes the store
// (STORE: JSON, CUSTOM_CSS: text), so one compiled theme serves every store that uses it. The theme's own store.json is
// the sample data its preview uses.
// Checkout, payment confirmation and the customer MCP server are the platform's store API (PLATFORM service binding,
// STORE_SLUG), so the website, the mobile app and agents share one backend and one set of orders.
import { createRequestHandler, type ServerBuild } from "react-router";
import { handleShipping } from "./shipping.js";
import { inCurrency, pickedCurrency, shopperCurrency } from "./currency";
import type { StoreData } from "./types";

declare module "react-router" {
	interface AppLoadContext {
		store: StoreData;
		customCss: string;
		/** True on a theme's own preview (no STORE binding), never on a real store. */
		preview: boolean;
	}
}

export type StoreEnv = { STORE?: StoreData; CUSTOM_CSS?: string; STORE_SLUG?: string; PLATFORM?: Fetcher } & Record<string, unknown>;

// Store path → store API path.
const FORWARD: Record<string, string> = { "/api/cart": "/cart", "/api/cart/save": "/cart/save", "/api/checkout": "/checkout", "/api/verify": "/checkout/verify", "/api/reviews": "/reviews", "/api/questions": "/questions", "/api/leads": "/leads", "/mcp": "/mcp" };

// Members: the session token lives in an HttpOnly cookie, so the page's scripts never see it.
const COOKIE = "ent_member";
const MEMBER_PATHS: Record<string, string> = { "/api/members/code": "/members/code", "/api/members/verify": "/members/verify", "/api/members/me": "/members/me", "/api/members/logout": "/members/logout", "/api/newsletter": "/newsletter",
	// Other ways in (Google, passkeys): each answers { token, member } like /members/verify, so the cookie is set the same way.
	"/api/members/oauth/google/options": "/members/oauth/google/options", "/api/members/oauth/google": "/members/oauth/google", "/api/members/passkey/options": "/members/passkey/options", "/api/members/passkey/authenticate": "/members/passkey/authenticate",
	// Points, tier and the member's referral code (growth.ts).
	"/api/growth/me": "/growth/me", "/api/growth/me/referral": "/growth/me/referral" };
const SIGN_IN = new Set(["/api/members/verify", "/api/members/oauth/google", "/api/members/passkey/authenticate"]);
// Public reads the storefront needs: on-site promotions, checkout offers, which sign-in methods are on.
const PUBLIC_GET: Record<string, string> = { "/api/promos": "/promos", "/api/offers": "/offers", "/api/members/methods": "/members/methods" };
const cookieOf = (request: Request, name: string) => request.headers.get("cookie")?.split(/;\s*/).map((c) => c.split("=")).find(([k]) => k === name)?.[1];
const setCookie = (request: Request, value: string, maxAge: number) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; SameSite=Lax${new URL(request.url).protocol === "https:" ? "; Secure" : ""}`;

async function members(request: Request, env: StoreEnv, path: string, to: string, store: StoreData) {
	const post = request.method === "POST";
	if (!post && !(request.method === "GET" && (path === "/api/members/me" || path === "/api/growth/me"))) return Response.json({ error: "Not found" }, { status: 404 });
	// A page on another site cannot send JSON without a preflight, so this also keeps cross-site form posts out.
	if (post && !request.headers.get("content-type")?.includes("application/json")) return Response.json({ error: "Send JSON" }, { status: 415 });
	const token = cookieOf(request, COOKIE);
	const res = await forward(request, env, to, store, token ? { authorization: `Bearer ${token}` } : undefined);
	const out = new Headers({ "content-type": "application/json", "cache-control": "no-store" });
	let text = await res.text();
	if (SIGN_IN.has(path) && res.ok) {
		const { token: fresh, ...rest } = JSON.parse(text) as { token?: string };
		if (fresh) { out.append("set-cookie", setCookie(request, fresh, 30 * 86400)); text = JSON.stringify(rest); }
	}
	if (path === "/api/members/logout") out.append("set-cookie", setCookie(request, "", 0));
	return new Response(text, { status: res.status, headers: out });
}

async function forward(request: Request, env: StoreEnv, to: string, store: StoreData, extra?: Record<string, string>) {
	if (!env.PLATFORM || !env.STORE_SLUG) return Response.json({ error: "Not available in this preview." }, { status: 503 });
	const headers = new Headers({ "content-type": request.headers.get("content-type") ?? "application/json", "x-enterprised-source": "web" });
	// The shopper's address, so the store API can limit how often one person posts a review.
	const ip = request.headers.get("cf-connecting-ip");
	if (ip) headers.set("x-enterprised-ip", ip);
	// Which currency to price the cart in; the store API only accepts one the store sells in.
	for (const [k, v] of Object.entries(extra ?? {})) headers.set(k, v);
	headers.set("x-enterprised-currency", shopperCurrency(store, (request as { cf?: { country?: string } }).cf?.country, pickedCurrency(request)));
	// Bytes, not text: a review form carries photos.
	const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.arrayBuffer();
	return env.PLATFORM.fetch(`https://localhost/api/v1/stores/${env.STORE_SLUG}${to}${new URL(request.url).search}`, { method: request.method, headers, body, redirect: "manual" });
}

export function createStoreWorker(sample: StoreData, build: () => Promise<ServerBuild>, mode?: string) {
	const render = createRequestHandler(build, mode);
	return {
		async fetch(request: Request, env: StoreEnv) {
			const path = new URL(request.url).pathname;
			const to = FORWARD[path] ?? (/^\/api\/forms\/[a-z][a-z0-9-]{0,29}$/.test(path) ? path.replace("/api", "") : undefined); // a collection's form
			const base = env.STORE ?? sample;
			if (MEMBER_PATHS[path]) return members(request, env, path, MEMBER_PATHS[path], base);
			// The cart and checkout carry the signed-in member (loyalty points need it); the token stays in the cookie.
			const token = cookieOf(request, COOKIE);
			if (to && (request.method === "POST" || to === "/mcp" || to === "/reviews" || to === "/questions")) return forward(request, env, to, base, token && (to === "/cart" || to === "/checkout") ? { authorization: `Bearer ${token}` } : undefined);
			// Promotions and offers: reads, plus a promotion's event and email capture.
			const promo = path.match(/^\/api\/promos\/([A-Za-z0-9_-]{1,60})\/(event|capture)$/);
			if (request.method === "GET" && PUBLIC_GET[path]) return forward(request, env, PUBLIC_GET[path], base);
			if (request.method === "POST" && promo) return forward(request, env, `/promos/${promo[1]}/${promo[2]}`, base);
			// Referral (/r/<code>) and affiliate (/a/<code>) links: the platform sets the ent_ref cookie and sends the visitor home.
			const link = path.match(/^\/([ra])\/([A-Za-z0-9_-]{1,40})$/);
			if (request.method === "GET" && link) return forward(request, env, path, base, { "x-enterprised-origin": new URL(request.url).origin });
			// /api/delivery and /api/track (Delhivery); everything else is a page, priced in the shopper's currency.
			const store = inCurrency(base, shopperCurrency(base, (request as { cf?: { country?: string } }).cf?.country, pickedCurrency(request)));
			return (await handleShipping(request, env)) ?? render(request, { store, customCss: env.CUSTOM_CSS ?? "", preview: !env.STORE });
		},
	};
}

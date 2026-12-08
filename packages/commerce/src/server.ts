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
const FORWARD: Record<string, string> = { "/api/cart": "/cart", "/api/checkout": "/checkout", "/api/verify": "/checkout/verify", "/api/reviews": "/reviews", "/api/leads": "/leads", "/mcp": "/mcp" };

async function forward(request: Request, env: StoreEnv, to: string, store: StoreData) {
	if (!env.PLATFORM || !env.STORE_SLUG) return Response.json({ error: "Not available in this preview." }, { status: 503 });
	const headers = new Headers({ "content-type": request.headers.get("content-type") ?? "application/json", "x-enterprised-source": "web" });
	// The shopper's address, so the store API can limit how often one person posts a review.
	const ip = request.headers.get("cf-connecting-ip");
	if (ip) headers.set("x-enterprised-ip", ip);
	// Which currency to price the cart in; the store API only accepts one the store sells in.
	headers.set("x-enterprised-currency", shopperCurrency(store, (request as { cf?: { country?: string } }).cf?.country, pickedCurrency(request)));
	const body = request.method === "GET" || request.method === "HEAD" ? undefined : await request.text();
	return env.PLATFORM.fetch(`https://localhost/api/v1/stores/${env.STORE_SLUG}${to}${new URL(request.url).search}`, { method: request.method, headers, body });
}

export function createStoreWorker(sample: StoreData, build: () => Promise<ServerBuild>, mode?: string) {
	const render = createRequestHandler(build, mode);
	return {
		async fetch(request: Request, env: StoreEnv) {
			const path = new URL(request.url).pathname;
			const to = FORWARD[path] ?? (/^\/api\/forms\/[a-z][a-z0-9-]{0,29}$/.test(path) ? path.replace("/api", "") : undefined); // a collection's form
			const base = env.STORE ?? sample;
			if (to && (request.method === "POST" || to === "/mcp" || to === "/reviews")) return forward(request, env, to, base);
			// /api/delivery and /api/track (Delhivery); everything else is a page, priced in the shopper's currency.
			const store = inCurrency(base, shopperCurrency(base, (request as { cf?: { country?: string } }).cf?.country, pickedCurrency(request)));
			return (await handleShipping(request, env)) ?? render(request, { store, customCss: env.CUSTOM_CSS ?? "", preview: !env.STORE });
		},
	};
}

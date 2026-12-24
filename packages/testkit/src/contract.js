// What a compiled theme gets from Enterprised and what it must give back. This mirrors how the app deploys a store
// (enterprised-app: workers/lib/platform.ts, deploy() and themeBuild()). When the app changes any of this, change it here
// in the same task, so themes are tested against what stores actually run.

/** The compatibility date every store is deployed with. */
export const COMPATIBILITY_DATE = "2025-10-08";

/** The service name the PLATFORM binding points at. */
export const PLATFORM_SERVICE = "enterprised-app";

/** Bindings a store's worker gets on deploy. STORE and CUSTOM_CSS are absent on a theme's own preview. */
export const BINDINGS = {
	STORE: "json: the store's store.json",
	CUSTOM_CSS: "text: the owner's custom.css, added after the theme's styles",
	STORE_SLUG: "text: the store's slug",
	PLATFORM: `service: the store API (${PLATFORM_SERVICE})`,
	DELHIVERY_TOKEN: "secret, optional: shipping credentials from Integrations",
	DELHIVERY_MODE: "text, optional: staging or production",
};

/** Store paths the worker forwards to the store API at /api/v1/stores/<slug><to>, query string included. GET is forwarded only for /mcp, /reviews and /questions. POST /api/reviews is multipart (photos) and is passed on byte for byte. /api/leads is the enquiry form of a leads website. */
export const FORWARDED = { "/api/cart": "/cart", "/api/cart/save": "/cart/save", "/api/checkout": "/checkout", "/api/verify": "/checkout/verify", "/api/reviews": "/reviews", "/api/questions": "/questions", "/api/leads": "/leads", "/mcp": "/mcp" };

/** The header the worker adds to every forwarded request. */
export const SOURCE_HEADER = ["x-enterprised-source", "web"];

/** The build Enterprised deploys: dist/<id>/manifest.json, made by scripts/package.mjs. */
export const MANIFEST = { main: "index.js", serverDir: "server", clientDir: "client" };

/** Workers size limit for a compressed script on the paid plan. The uncompressed bundle is checked against it as a ceiling. */
export const MAX_SERVER_BYTES = 10 * 1024 * 1024;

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

/** Public GETs the worker forwards (enterprised-app: workers/lib/store-api.ts): on-site promotions (/promos?path=&device=&visitor=), checkout offers (/offers?placement=checkout&items=<id>:<qty>,…) and which sign-in methods are on. A promotion's POST /api/promos/<id>/event ({ event: shown|closed|clicked }) and /capture ({ email }) are forwarded too. */
export const PUBLIC_READS = { "/api/promos": "/promos", "/api/offers": "/offers", "/api/members/methods": "/members/methods" };

/** Member paths: the worker keeps the member's token in the HttpOnly ent_member cookie and sends it as a Bearer token. Sign-in answers ({ token, member }) become the cookie. /api/cart and /api/checkout carry the Bearer token too, so loyalty points can be spent. */
export const MEMBER_PATHS = { "/api/members/code": "/members/code", "/api/members/verify": "/members/verify", "/api/members/me": "/members/me", "/api/members/logout": "/members/logout", "/api/members/oauth/google/options": "/members/oauth/google/options", "/api/members/oauth/google": "/members/oauth/google", "/api/members/passkey/options": "/members/passkey/options", "/api/members/passkey/authenticate": "/members/passkey/authenticate", "/api/growth/me": "/growth/me", "/api/growth/me/referral": "/growth/me/referral" };

/** What a cart or checkout may carry beyond items, customer and coupon: ref (the ent_ref cookie), points (to spend), offers (ids accepted), and per item `personalisation` (text, for a personalised product). A cart answers with growth: { pointsUsed, friendDiscount, offers } and its discounts name what was used. */
export const CART_GROWTH_FIELDS = ["ref", "points", "offers", "items[].personalisation"];

/** Tracked links on the store's own domain: /r/<code> (referral) and /a/<code> (affiliate). The worker forwards them with x-enterprised-origin; the app sets the ent_ref cookie and answers 302 to the store. */
export const TRACKED_LINKS = ["/r/:code", "/a/:code"];

/** Product types in store.json (enterprised-app: workers/lib/product-types-pure.ts). A simple product has no `type`. */
export const PRODUCT_TYPES = ["grouped", "external", "madeToOrder", "personalised"];

/** The header the worker adds to every forwarded request. */
export const SOURCE_HEADER = ["x-enterprised-source", "web"];

/** The build Enterprised deploys: dist/<id>/manifest.json, made by scripts/package.mjs. */
export const MANIFEST = { main: "index.js", serverDir: "server", clientDir: "client" };

/** Workers size limit for a compressed script on the paid plan. The uncompressed bundle is checked against it as a ceiling. */
export const MAX_SERVER_BYTES = 10 * 1024 * 1024;

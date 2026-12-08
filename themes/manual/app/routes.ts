import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("docs/*", "routes/doc.tsx"),
	// Every Enterprised website has its pages at /pages/<slug>; here that is the same page as /docs/<slug>.
	route("pages/:slug", "routes/doc.tsx", { id: "page-alias" }),
	route("api/search", "routes/search.ts"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

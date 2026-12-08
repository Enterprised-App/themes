import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("pages/:slug", "routes/page.tsx"),
	route("blog", "routes/blog.tsx"),
	route("c/:collection", "routes/collection.tsx"),
	route("account", "routes/account.tsx"),
	route("blog/:slug", "routes/post.tsx"),
	route(":service/:city", "routes/combo.tsx"),
	route(":slug", "routes/place.tsx"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

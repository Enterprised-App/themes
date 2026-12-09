import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("products/:id", "routes/product.tsx"),
	route("cart", "routes/cart.tsx"),
	route("checkout", "routes/checkout.tsx"),
	route("track", "routes/track.tsx"),
	route("pages/:slug", "routes/page.tsx"),
	route("blog", "routes/blog.tsx"),
	route("c/:collection", "routes/collection.tsx"),
	route("account", "routes/account.tsx"),
	route("blog/:slug", "routes/post.tsx"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

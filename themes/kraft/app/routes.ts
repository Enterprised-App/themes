import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("products/:id", "routes/product.tsx"),
	route("checkout", "routes/checkout.tsx"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

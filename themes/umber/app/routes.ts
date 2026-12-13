import { index, route, type RouteConfig } from "@react-router/dev/routes";

export default [
	index("routes/home.tsx"),
	route("work", "routes/work.tsx"),
	route("work/:slug", "routes/project.tsx"),
	route("about", "routes/about.tsx"),
	route("contact", "routes/contact.tsx"),
	route("blog", "routes/blog.tsx"),
	route("blog/:slug", "routes/post.tsx"),
	route("pages/:slug", "routes/page.tsx"),
	route("c/:collection", "routes/collection.tsx"),
	route("account", "routes/account.tsx"),
	route("*", "routes/not-found.tsx"),
] satisfies RouteConfig;

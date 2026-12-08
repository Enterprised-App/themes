import { createSearchAPI } from "fumadocs-core/search/server";
import type { Route } from "./+types/search";
import { docPages, textOf } from "../lib/docs";

// The index is built from the store's pages on each request (docs are small), so a published change is searchable at once.
export async function loader({ request, context }: Route.LoaderArgs) {
	const api = createSearchAPI("simple", {
		indexes: docPages(context.store).map((p) => ({ title: p.title, description: p.description, url: `/docs/${p.slug}`, id: p.slug, content: textOf(p) })),
	});
	return api.GET(request);
}

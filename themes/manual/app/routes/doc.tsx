import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import type { Route } from "./+types/doc";
import { docPages, renderPage, sourceOf } from "../lib/docs";
import { SiteShell } from "../components/site-shell";

export async function loader({ params, context }: Route.LoaderArgs) {
	const source = sourceOf(context.store);
	const slug = (params.slug ?? params["*"] ?? "").split("/").filter(Boolean)[0];
	const page = slug ? source.getPage([slug]) : undefined;
	const doc = docPages(context.store).find((p) => p.slug === slug);
	if (!page || !doc) throw new Response("Not found", { status: 404 });
	return { slug, title: doc.title, description: doc.description ?? "", ...renderPage(doc), pageTree: await source.serializePageTree(source.getPageTree()) };
}

export const meta: MetaFunction = ({ data, matches }) => {
	const d = data as { slug: string; title: string; description: string } | undefined;
	if (!d) return [{ title: "Page not found" }];
	const store = storeFromMatches(matches);
	return [{ title: `${d.title} | ${store.name}` }, { tagName: "link", rel: "canonical", href: `/docs/${d.slug}` }, ...(d.description ? [{ name: "description", content: d.description }] : [])];
};

export default function Doc({ loaderData }: Route.ComponentProps) {
	const { pageTree } = useFumadocsLoader(loaderData);
	return (
		<SiteShell tree={pageTree}>
			<DocsPage toc={loaderData.toc}>
				<DocsTitle>{loaderData.title}</DocsTitle>
				{loaderData.description && <DocsDescription>{loaderData.description}</DocsDescription>}
				<DocsBody><div dangerouslySetInnerHTML={{ __html: loaderData.html }} /></DocsBody>
			</DocsPage>
		</SiteShell>
	);
}

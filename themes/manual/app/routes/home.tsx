import { Link } from "react-router";
import { DocsBody, DocsDescription, DocsPage, DocsTitle } from "fumadocs-ui/layouts/docs/page";
import { storeFromMatches, useStore } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { useFumadocsLoader } from "fumadocs-core/source/client";
import type { Route } from "./+types/home";
import { groupsOf, sourceOf, type DocPage } from "../lib/docs";
import { SiteShell } from "../components/site-shell";

export async function loader({ context }: Route.LoaderArgs) {
	const source = sourceOf(context.store);
	const groups = groupsOf(context.store).map((g) => ({ group: g.group, pages: g.pages.map((p: DocPage) => ({ slug: p.slug, title: p.title, description: p.description ?? "" })) }));
	return { groups, pageTree: await source.serializePageTree(source.getPageTree()) };
}

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return [{ title: s.tagline ? `${s.name} | ${s.tagline}` : s.name }, { name: "description", content: s.intro ?? s.tagline ?? `${s.name} documentation` }];
};

export default function Home({ loaderData }: Route.ComponentProps) {
	const { groups, pageTree } = useFumadocsLoader(loaderData);
	const store = useStore();
	return (
		<SiteShell tree={pageTree}>
			<DocsPage toc={[]}>
				<DocsTitle>{store.name}</DocsTitle>
				{(store.intro ?? store.tagline) && <DocsDescription>{store.intro ?? store.tagline}</DocsDescription>}
				<DocsBody>
					{groups.map((g) => (
						<section key={g.group}>
							<h2>{g.group}</h2>
							<ul>{g.pages.map((p) => <li key={p.slug}><Link to={`/docs/${p.slug}`}>{p.title}</Link>{p.description && <>: {p.description}</>}</li>)}</ul>
						</section>
					))}
				</DocsBody>
			</DocsPage>
		</SiteShell>
	);
}

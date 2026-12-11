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
	const first = groups[0]?.pages[0];
	const pageCount = groups.reduce((count, group) => count + group.pages.length, 0);
	return (
		<SiteShell tree={pageTree}>
			<DocsPage toc={[]} breadcrumb={{ enabled: false }} footer={{ enabled: false }} tableOfContent={{ enabled: false }} className="manual-home">
				<div className="manual-kicker"><span>THE DOCUMENTATION</span><span>{String(pageCount).padStart(2, "0")} ARTICLES / {String(groups.length).padStart(2, "0")} CHAPTERS</span></div>
				<DocsTitle>{store.name}</DocsTitle>
				{(store.intro ?? store.tagline) && <DocsDescription>{store.intro ?? store.tagline}</DocsDescription>}
				{first && <Link className="manual-start" to={`/docs/${first.slug}`}>
                    <div className="manual-start-copy"><span className="manual-label">START HERE</span><h2>{first.title}</h2><p>{first.description || "Begin with the first chapter and find your way from there."}</p><span className="manual-start-action">Open the guide <span aria-hidden="true">↗</span></span></div>
                    <div className="manual-book" aria-hidden="true"><div className="manual-book-cover"><span>{store.name}</span><svg viewBox="0 0 100 100" fill="none"><path d="M20 20h60v60H20zM35 20v60M20 35h60M35 50h45M35 65h45" stroke="currentColor"/><circle cx="57" cy="57" r="13" fill="currentColor" fillOpacity=".08"/></svg><span>FIELD NOTES<br/>& REFERENCE</span></div></div>
                </Link>}
                <div className="manual-index-heading"><span className="manual-label">EXPLORE THE MANUAL</span><span>A place for every answer.</span></div>
                <DocsBody>
					{groups.map((g, index) => (
						<section className="manual-group" key={g.group}>
							<div className="manual-chapter"><span>{String(index + 1).padStart(2, "0")}</span><h2>{g.group}</h2><span>{g.pages.length} {g.pages.length === 1 ? "article" : "articles"}</span></div>
							<ul className="manual-page-grid">{g.pages.map((p) => <li key={p.slug}><Link to={`/docs/${p.slug}`}><span className="manual-card-title">{p.title}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg></span>{p.description && <span className="manual-card-description">{p.description}</span>}</Link></li>)}</ul>
						</section>
					))}
				</DocsBody>
                <div className="manual-endnote"><span>Read. Build. Make it your own.</span><Link to={first ? `/docs/${first.slug}` : "/"}>Back to the beginning <span aria-hidden="true">↑</span></Link></div>
			</DocsPage>
		</SiteShell>
	);
}

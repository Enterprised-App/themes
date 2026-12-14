import { Link, useSearchParams } from "react-router";
import { listed, previewHead, storeFromMatches, useStore } from "@enterprised/commerce";
import { Card } from "../components/card";
import { Quiz } from "../components/quiz";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Cacao") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

export default function Home() {
	const store = useStore();
	const [params] = useSearchParams();
	const only = params.get("category");
	const all = listed(store.products);
	const categories = [...new Set(all.map((p) => p.category ?? "Products"))];
	const shown = only ? categories.filter((c) => c === only) : categories;
	const about = store.pages?.find((p) => p.slug === "about");
	const posts = [...(store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
	return (
		<main id="shop">
			<h1 className="home-title">{store.tagline ?? store.name}</h1>
			<nav className="tabs" aria-label="Categories">
				<Link to="/" preventScrollReset aria-current={only ? undefined : "page"}>All</Link>
				{categories.map((c) => <Link key={c} to={`/?category=${encodeURIComponent(c)}`} preventScrollReset aria-current={only === c ? "page" : undefined}>{c}</Link>)}
			</nav>
			{shown.map((c) => (
				<section key={c} className="shelf">
					<h2>{c}</h2>
					<div className="tiles-grid">{all.filter((p) => (p.category ?? "Products") === c).map((p) => <Card key={p.id} product={p} />)}</div>
				</section>
			))}
			<Quiz />
			{!!store.highlights?.length && <section className="section"><div className="tiles">{store.highlights.map((h) => <div key={h.title}><h3>{h.title}</h3><p>{h.text}</p></div>)}</div></section>}
			{about && <section className="story"><h2>{about.title}</h2>{about.body.map((t) => <p key={t}>{t}</p>)}</section>}
			{posts.length > 0 && (
				<section className="section">
					<h2>From the blog</h2>
					<ul className="posts">{posts.map((p) => (
						<li key={p.slug} className="post-card"><Link to={`/blog/${p.slug}`}>{p.image && <img src={p.image} alt="" loading="lazy" />}<h3>{p.title}</h3><p>{p.excerpt}</p></Link></li>
					))}</ul>
					<p><Link to="/blog">All posts</Link></p>
				</section>
			)}
		</main>
	);
}

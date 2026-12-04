// /blog: the store's posts, newest first.
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";

export function loader({ context }: LoaderFunctionArgs<AppLoadContext>) {
	const posts = [...(context.store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date));
	if (!posts.length) throw data("Not found", { status: 404 });
	return { posts, storeName: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `Journal · ${data.storeName}` }, { name: "description", content: `Guides, stories and news from ${data.storeName}.` }] : [];

export default function Blog() {
	const { posts } = useLoaderData<typeof loader>();
	return (
		<main className="page">
			<h1>Journal</h1>
			<p className="lead">Guides, stories and news from the shop.</p>
			<ul className="posts">{posts.map((p) => (
				<li key={p.slug} className="post-card">
					<Link to={`/blog/${p.slug}`}>
						{p.image && <img src={p.image} alt="" loading="lazy" />}
						<time dateTime={p.date}>{new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time>
						<h2>{p.title}</h2>
						<p>{p.excerpt}</p>
						<span className="more">Read more →</span>
					</Link>
				</li>
			))}</ul>
		</main>
	);
}

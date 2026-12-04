// /blog/:slug: one post, the products it mentions, and the other posts.
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { money, productHref } from "../types";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const { store } = context;
	const post = store.posts?.find((p) => p.slug === params.slug);
	if (!post) throw data("Not found", { status: 404 });
	const products = (post.products ?? []).map((id) => store.products.find((p) => p.id === id)).filter((p) => p !== undefined);
	return { post, products, currency: store.currency, storeName: store.name, more: (store.posts ?? []).filter((p) => p.slug !== post.slug).slice(0, 2) };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `${data.post.title} · ${data.storeName}` }, { name: "description", content: data.post.excerpt }, { property: "og:type", content: "article" }, ...(data.post.image ? [{ property: "og:image", content: data.post.image }] : [])] : [];

export default function PostPage() {
	const { post, products, currency, more } = useLoaderData<typeof loader>();
	return (
		<main className="page page-narrow prose">
			<Link className="back" to="/blog">← Journal</Link>
			<time dateTime={post.date}>{new Date(post.date).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time>
			<h1>{post.title}</h1>
			{post.image && <img className="post-hero" src={post.image} alt="" />}
			{post.body.map((para, i) => <p key={i}>{para}</p>)}
			{products.length > 0 && (
				<aside className="post-products" aria-label="Products in this post"><h2>Shop the post</h2><ul>{products.map((p) => (
					<li key={p.id}><Link to={productHref(p)}>{p.image && <img src={p.image} alt="" loading="lazy" />}<span>{p.name}<small>{money(p.price, currency)}</small></span></Link></li>
				))}</ul></aside>
			)}
			{more.length > 0 && <nav className="page-more" aria-label="More posts"><h2>Keep reading</h2><ul>{more.map((p) => <li key={p.slug}><Link to={`/blog/${p.slug}`}>{p.title}</Link></li>)}</ul></nav>}
		</main>
	);
}

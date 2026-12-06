// /pages/:slug: about, shipping, returns, privacy, terms, contact — from store.pages.
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const page = context.store.pages?.find((p) => p.slug === params.slug);
	if (!page) throw data("Not found", { status: 404 });
	return { page, storeName: context.store.name, others: (context.store.pages ?? []).filter((p) => p.slug !== page.slug) };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: `${data.page.title} · ${data.storeName}` }, { name: "description", content: data.page.body?.[0]?.slice(0, 155) ?? "" }] : [];

export default function InfoPage() {
	const { page, others } = useLoaderData<typeof loader>();
	return (
		<main className="page page-narrow prose">
			<h1>{page.title}</h1>
			{page.html ? <div dangerouslySetInnerHTML={{ __html: page.html }} /> : page.body?.map((para, i) => <p key={i}>{para}</p>)}
			{others.length > 0 && <nav className="page-more" aria-label="More pages"><h2>More from us</h2><ul>{others.map((p) => <li key={p.slug}><Link to={`/pages/${p.slug}`}>{p.title}</Link></li>)}<li><Link to="/track">Track your order</Link></li></ul></nav>}
		</main>
	);
}

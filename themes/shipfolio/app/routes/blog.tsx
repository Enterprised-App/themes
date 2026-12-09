import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Appear, Reveal, Words } from "../components/animate";
import { meta as pageMeta } from "../components/ui";
import { date } from "../lib/site";

export function loader({ context }: LoaderFunctionArgs<AppLoadContext>) {
	const posts = [...(context.store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date));
	if (!posts.length) throw data("Not found", { status: 404 });
	return { posts, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`Blog · ${data.name}`, `Notes and writing from ${data.name}.`) : []);

export default function Blog() {
	const { posts } = useLoaderData<typeof loader>();
	return (
		<div className="container-page pt-13 pb-18 md:pt-21 md:pb-24 lg:pt-26 lg:pb-30">
			<Appear delay={0.1} y={10} duration={0.8}><p className="text-label">Blog</p></Appear>
			<Words as="h1" onLoad text="Notes" className="text-hero mt-8" />
			<div className="mt-10 md:mt-14 lg:mt-18">
				{posts.map((p) => (
					<Reveal key={p.slug}>
						<Link to={`/blog/${p.slug}`} className="group grid gap-2 border-t border-line py-[21px] md:grid-cols-[200px_1fr] md:gap-6">
							<time dateTime={p.date} className="text-label">{date(p.date)}</time>
							<div>
								<h2 className="text-title transition-colors duration-250 group-hover:text-accent">{p.title}</h2>
								<p className="text-small mt-2 max-w-[620px] text-muted">{p.excerpt}</p>
							</div>
						</Link>
					</Reveal>
				))}
			</div>
		</div>
	);
}

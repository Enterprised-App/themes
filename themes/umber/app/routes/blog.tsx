import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Reveal } from "../components/animate";
import { PageHead } from "../components/page-head";
import { Arrow, meta as pageMeta } from "../components/ui";
import { date } from "../lib/site";

export function loader({ context }: LoaderFunctionArgs<AppLoadContext>) {
	const posts = [...(context.store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date));
	if (!posts.length) throw data("Not found", { status: 404 });
	return { posts, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`Notes · ${data.name}`, `Notes on brand, type and making things from ${data.name}.`) : []);

export default function Blog() {
	const { posts } = useLoaderData<typeof loader>();
	return (
		<>
			<PageHead title="Field Notes" left="On brand, type & making things" right={`${posts.length} entries`} />
			{posts.map((p, i) => (
				<Reveal key={p.slug} delay={Math.min(i, 4) * 0.04}>
					<Link to={`/blog/${p.slug}`} className="group cell grid items-center gap-5 border-b border-rule py-7 md:grid-cols-[120px_1fr_200px] md:gap-8 md:py-9">
						<div className="text-mono"><time dateTime={p.date}>{date(p.date)}</time>{p.tags?.[0] && <p className="mt-1">{p.tags[0]}</p>}</div>
						<div>
							<h2 className="text-title transition-colors group-hover:text-ash md:text-[34px]">{p.title}</h2>
							<p className="text-body mt-2 max-w-[620px]">{p.excerpt}</p>
						</div>
						<div className="hidden items-center justify-end gap-5 md:flex">
							{p.image && <div className="h-[90px] w-[130px] overflow-hidden"><img src={p.image} alt="" className="size-full object-cover transition-transform duration-[1.2s] group-hover:scale-105" /></div>}
							<Arrow />
						</div>
					</Link>
				</Reveal>
			))}
		</>
	);
}

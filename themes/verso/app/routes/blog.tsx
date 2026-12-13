import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Flip, Reveal } from "../components/animate";
import { PageHead } from "../components/page-head";
import { meta as pageMeta } from "../components/ui";
import { date } from "../lib/site";

export function loader({ context }: LoaderFunctionArgs<AppLoadContext>) {
	const posts = [...(context.store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date));
	if (!posts.length) throw data("Not found", { status: 404 });
	return { posts, name: context.store.name };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`Blog · ${data.name}`, `Essays and notes from ${data.name}.`) : []);

export default function Blog() {
	const { posts } = useLoaderData<typeof loader>();
	return (
		<div className="pb-24 md:pb-32">
			<PageHead label="Blog" title="From the studio." lead="Essays, notes and perspectives on brand, design and the craft of telling better stories." />
			<div className="container-page mt-14 grid gap-x-5 gap-y-12 md:mt-20 md:grid-cols-3">
				{posts.map((p, i) => (
					<Flip key={p.slug} delay={(i % 3) * 0.1}>
						<Link to={`/blog/${p.slug}`} className="group block">
							<div className="relative aspect-square overflow-hidden bg-mist">
								{p.image && <img src={p.image} alt="" className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />}
								<p className="absolute top-4 left-4 flex items-center gap-2 text-[12px] font-semibold tracking-[-0.02em] text-paper uppercase mix-blend-difference">
									{p.tags?.[0] && <><span>{p.tags[0]}</span><span className="size-1 rounded-full bg-current opacity-60" /></>}
									<time dateTime={p.date}>{date(p.date)}</time>
								</p>
							</div>
							<h2 className="text-title mt-4 md:text-[22px] lg:text-[24px]">{p.title}</h2>
							<p className="text-body mt-2 text-muted">{p.excerpt}</p>
						</Link>
					</Flip>
				))}
			</div>
		</div>
	);
}

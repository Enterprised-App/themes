import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Fade, Title, Reveal } from "../components/animate";
import { meta as pageMeta } from "../components/ui";
import { date } from "../lib/site";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const post = context.store.posts?.find((p) => p.slug === params.slug);
	if (!post) throw data("Not found", { status: 404 });
	return { post, name: context.store.name, more: (context.store.posts ?? []).filter((p) => p.slug !== post.slug).slice(0, 2) };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => (data ? pageMeta(`${data.post.title} · ${data.name}`, data.post.excerpt) : []);

export default function PostPage() {
	const { post, more } = useLoaderData<typeof loader>();
	return (
		<article>
			<header className="cell border-b border-rule py-16 text-center md:py-24">
				<Fade delay={0.6}><p className="text-note">/<time dateTime={post.date}>{date(post.date)}</time>{post.tags?.[0] ? ` — ${post.tags[0]}` : ""}</p></Fade>
				<h1 className="text-big mx-auto mt-8 max-w-[1000px] text-balance"><Title onLoad delay={0.1} parts={[{ text: post.title }]} /></h1>
			</header>
			{post.image && <div className="cell border-b border-rule py-6 md:py-8"><Fade delay={0.4}><div className="h-[260px] overflow-hidden md:h-[480px] lg:h-[620px]"><img src={post.image} alt="" className="size-full object-cover" /></div></Fade></div>}
			<div className="cell grid gap-6 border-b border-rule py-14 md:py-20 lg:grid-cols-[0.4fr_1fr]">
				<p className="serif text-[22px] italic">{post.excerpt}</p>
				<div className="grid max-w-[680px] gap-6">{post.body.map((para, i) => <Reveal key={i}><p className="text-[18px] leading-[1.65] text-bone/85">{para}</p></Reveal>)}</div>
			</div>
			{more.length > 0 && (
				<nav aria-label="More notes">
					<div className="cell border-b border-rule py-7"><p className="text-mono">Keep reading</p></div>
					{more.map((p) => <Link key={p.slug} to={`/blog/${p.slug}`} className="cell text-title block border-b border-rule py-6 transition-colors hover:text-ash">{p.title}</Link>)}
				</nav>
			)}
		</article>
	);
}

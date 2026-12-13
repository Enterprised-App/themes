import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Reveal, Rise, Zoom } from "../components/animate";
import { Button, meta as pageMeta } from "../components/ui";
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
		<article className="container-page pt-32 pb-24 md:pt-40 md:pb-32">
			<Rise y={30}>
				<p className="flex items-center gap-2 text-[12px] font-semibold tracking-[-0.02em] text-muted uppercase md:text-[14px]">
					{post.tags?.[0] && <><span>{post.tags[0]}</span><span className="size-1 rounded-full bg-current opacity-60" /></>}
					<time dateTime={post.date}>{date(post.date)}</time>
				</p>
			</Rise>
			<Rise y={80} delay={0.1}><h1 className="text-display mt-5 max-w-[980px]">{post.title}</h1></Rise>
			{post.image && <Rise delay={0.25} className="mt-12"><Zoom src={post.image} alt="" className="h-72 bg-mist md:h-130 lg:h-160" /></Rise>}
			<div className="mx-auto mt-14 grid max-w-[680px] gap-6">
				{post.body.map((para, i) => <p key={i} className="text-[17px] leading-[1.55] tracking-[-0.02em] text-[#333] md:text-[19px]">{para}</p>)}
			</div>
			{more.length > 0 && (
				<nav aria-label="More posts" className="mx-auto mt-20 max-w-[680px]">
					<p className="text-label text-muted">Keep reading</p>
					{more.map((p) => <Reveal key={p.slug}><Link to={`/blog/${p.slug}`} className="text-title block border-b border-black/10 py-5 hover:opacity-60">{p.title}</Link></Reveal>)}
					<div className="mt-10"><Button to="/blog" look="outlineDark">All posts</Button></div>
				</nav>
			)}
		</article>
	);
}

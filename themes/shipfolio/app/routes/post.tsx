import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { Appear, Words } from "../components/animate";
import { meta as pageMeta, underline } from "../components/ui";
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
		<div className="container-page pt-[51px] pb-20 md:pt-[83px] md:pb-26 lg:pt-[103px] lg:pb-[142px]">
			<Link to="/blog" className={underline}>← All posts</Link>
			<p className="text-label mt-8"><time dateTime={post.date}>{date(post.date)}</time></p>
			<Words as="h1" onLoad text={post.title} className="text-section mt-8 max-w-[900px]" />
			{post.image && <Appear delay={0.45} className="mt-12"><img src={post.image} alt="" className="h-70 w-full rounded-lg object-cover md:h-115 md:rounded-[10px] lg:h-160" /></Appear>}
			<div className="text-prose mt-12 grid max-w-[680px] gap-6">{post.body.map((para, i) => <p key={i}>{para}</p>)}</div>
			{more.length > 0 && (
				<nav aria-label="More posts" className="mt-20 md:mt-30">
					<p className="text-label mb-4">Keep reading</p>
					{more.map((p) => <Link key={p.slug} to={`/blog/${p.slug}`} className="text-title block border-t border-line py-4 hover:text-accent">{p.title}</Link>)}
				</nav>
			)}
		</div>
	);
}

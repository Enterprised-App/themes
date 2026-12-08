import { ArrowLeft, ArrowRight } from "lucide-react";
import { motion, useScroll } from "motion/react";
import { useRef } from "react";
import { data, Link, useLoaderData } from "react-router";
import { storeFromMatches } from "@enterprised/commerce";
import { Reveal, Words } from "../components/animate";
import { PostMeta } from "../components/blog/meta";
import { Cta } from "../components/cta";
import { meta as pageMeta } from "../components/ui";
import type { AppLoadContext, LoaderFunctionArgs, MetaFunction } from "react-router";

export function loader({ params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const posts = context.store.posts ?? [];
	const index = posts.findIndex((p) => p.slug === params.slug);
	if (index < 0) throw data(null, { status: 404 });
	return { post: posts[index], previous: posts[index - 1], next: posts[index + 1] };
}

export const meta: MetaFunction<typeof loader> = ({ data, matches }) => (data ? pageMeta(`${data.post.title} | ${storeFromMatches(matches).name}`, data.post.excerpt) : []);

const pager = "inline-flex items-center gap-2 text-[15px] font-medium transition-colors hover:text-brand";

export default function PostPage() {
	const { post, previous, next } = useLoaderData<typeof loader>();
	const article = useRef<HTMLElement>(null);
	const { scrollYProgress } = useScroll({ target: article, offset: ["start start", "end end"] });

	return (
		<>
			{/* Reading progress */}
			<motion.div
				aria-hidden
				className="bg-accent fixed inset-x-0 top-0 z-[60] h-1 origin-left"
				style={{ scaleX: scrollYProgress }}
			/>
			<article ref={article} className="pt-12 pb-14 lg:pt-16">
				<header className="mx-auto max-w-[720px] px-5 text-center">
					<PostMeta post={post} className="justify-center" />
					<Words
						as="h1"
						text={post.title}
						className="mt-6 text-[36px] leading-[1.08] tracking-[-0.04em] text-balance md:text-[48px] lg:text-[56px]"
					/>
					<Reveal delay={0.2}>
						<p className="text-lead mx-auto mt-5 max-w-[440px]">{post.excerpt}</p>
					</Reveal>
				</header>

				{post.image && (
				<Reveal delay={0.3} className="mx-auto mt-10 max-w-[1040px] px-5">
					<img
						src={post.image}
						alt=""
						className="aspect-[4/3] w-full rounded-[20px] bg-cream object-cover md:aspect-[25/13] lg:rounded-3xl"
					/>
				</Reveal>
				)}

				<div className="mx-auto mt-12 max-w-[720px] px-5 text-[17px] leading-[1.7] text-ink/80 lg:mt-16">
					{post.body.map((para, i) => (
						<Reveal key={i} className={i ? "mt-6" : ""}>
							<p>{para}</p>
						</Reveal>
					))}

					<nav
						aria-label="More articles"
						className="mt-10 flex flex-col gap-4 border-t border-line pt-6 text-ink md:flex-row md:justify-between md:gap-8"
					>
						{previous && (
							<Link to={`/blog/${previous.slug}`} className={pager}>
								<ArrowLeft aria-hidden className="size-4 shrink-0" />
								{previous.title}
							</Link>
						)}
						{next && (
							<Link to={`/blog/${next.slug}`} className={`${pager} md:ml-auto md:text-right`}>
								{next.title}
								<ArrowRight aria-hidden className="size-4 shrink-0" />
							</Link>
						)}
					</nav>
				</div>
			</article>
			<Cta />
		</>
	);
}

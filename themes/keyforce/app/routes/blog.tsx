import { storeFromMatches } from "@enterprised/commerce";
import { Link, type MetaFunction } from "react-router";
import { Reveal, Words } from "../components/animate";
import { PostMeta } from "../components/blog/meta";
import { Cta } from "../components/cta";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Blog | ${s.name}`, `Practical guides on AI strategy, automation, agents and training from ${s.name}.`);
};

const zoom = "size-full object-cover transition-transform duration-500 group-hover:scale-105";

export default function Blog() {
	const { posts, name } = useSite();
	const [featured, ...rest] = posts;
	if (!featured) return <section className="wrap py-24 text-center"><h1 className="text-hero">{name} Blog</h1><p className="text-lead mt-4">No posts yet.</p></section>;
	return (
		<>
			<section className="wrap pt-14 pb-16 lg:pt-16 lg:pb-24">
				<header className="text-center">
					<Words as="h1" text={`The ${name} Blog`} className="text-hero" />
					<Reveal delay={0.2}>
						<p className="text-lead mx-auto mt-4 max-w-[440px]">
							Practical guides on AI strategy, automation, agents and training, written from real client work.
						</p>
					</Reveal>
				</header>

				<Reveal delay={0.3} className="mt-10 border-b border-line pb-10 lg:mt-16 lg:pb-12">
					<Link to={`/blog/${featured.slug}`} className="group grid items-center gap-6 md:grid-cols-2 lg:gap-12">
						<div className="aspect-[28/17] overflow-hidden rounded-[22px] bg-cream">
							<img src={featured.image} alt="" className={zoom} />
						</div>
						<div>
							<PostMeta post={featured} />
							<h2 className="mt-4 text-[30px] leading-[1.15] tracking-[-0.035em] group-hover:text-brand lg:text-[40px]">
								{featured.title}
							</h2>
							<p className="text-lead mt-4">{featured.excerpt}</p>
						</div>
					</Link>
				</Reveal>

				<ul className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2 lg:mt-16 lg:grid-cols-3">
					{rest.map((post, i) => (
						<li key={post.slug}>
							<Reveal delay={(i % 3) * 0.1}>
								<Link to={`/blog/${post.slug}`} className="group block">
									<div className="aspect-[26/15] overflow-hidden rounded-[18px] bg-cream">
										<img src={post.image} alt="" loading="lazy" className={zoom} />
									</div>
									<PostMeta post={post} className="mt-4" />
									<h2 className="mt-3 text-lg leading-[1.25] tracking-[-0.02em] group-hover:text-brand">{post.title}</h2>
									<p className="mt-3 text-sm leading-[1.4] text-muted">{post.excerpt}</p>
								</Link>
							</Reveal>
						</li>
					))}
				</ul>
			</section>
			<Cta />
		</>
	);
}

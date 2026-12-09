import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Link } from "react-router";
import { Appear, Reveal, Words } from "../components/animate";
import { ContactForm } from "../components/contact-form";
import { Button, Fact, meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(s.tagline ? `${s.name}: ${s.tagline}` : s.name, s.intro ?? s.tagline ?? s.name);
};

export default function Home() {
	const { store, p, projects, contact } = useSite();
	const featured = projects.slice(0, 4);
	const facts = p.facts ?? [];
	const tag = store.tagline ?? store.name;
	const cut = Math.max(tag.indexOf(" ", Math.floor(tag.length / 2.4)), 0) || tag.length;
	return (
		<div className="container-page pt-12 pb-18 md:pt-19 md:pb-24 lg:pt-24 lg:pb-35">
			<section>
				{p.label && <Appear delay={0.1} y={10} duration={0.8}><p className="card-shadow inline-flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-xs font-medium"><span className="size-2.5 rounded-full bg-[#2fc15a]" />{p.label}</p></Appear>}
				<Appear delay={0.2} y={24} duration={0.9}>
					<h1 className="text-hero mt-8"><span className="text-black/50">{tag.slice(0, cut)}</span><br />{tag.slice(cut + 1)}</h1>
				</Appear>
				<div className="mt-10 flex flex-col gap-7 md:gap-8 lg:flex-row lg:items-end lg:justify-between">
					<Appear delay={0.45} className="max-w-[620px]"><p className="text-value text-black/55">{store.intro ?? store.tagline}</p></Appear>
					<Appear delay={0.6} className="flex flex-col items-start gap-2.5 md:flex-row lg:gap-1.5">
						<Button to="/contact">Start a project</Button>
						{projects.length > 0 && <Button to="/work" outline>See the work</Button>}
					</Appear>
				</div>
			</section>

			{featured.length > 0 && (
				<section className="pt-30 md:pt-40 lg:pt-50">
					<Reveal><p className="text-label">(01) Selected work</p></Reveal>
					<Words text="Recent projects" className="text-section mt-3.5" />
					<div className="mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
						{featured.map((pr) => (
							<Reveal key={pr.slug} y={24}>
								<Link to={`/work/${pr.slug}`} className="block">
									<img src={pr.cover} alt={pr.title} className="card-shadow h-60 w-full rounded-2xl object-cover transition-transform duration-500 hover:-rotate-1 hover:scale-[1.015] md:h-75 lg:h-105" />
									<h3 className="text-title mt-4">{pr.title}</h3>
									<p className="mt-4 text-[15px] leading-[1.6] tracking-[-0.005em] text-balance text-muted md:text-base">{[pr.category, pr.summary].filter(Boolean).join(": ")}</p>
								</Link>
							</Reveal>
						))}
					</div>
				</section>
			)}

			{(p.aboutHeading || facts.length > 0) && (
				<section className="grid pt-43 md:pt-61 lg:grid-cols-2 lg:gap-x-16 lg:pt-80">
					<div>
						<Reveal><p className="text-label">(02) About</p></Reveal>
						{p.aboutHeading && <Words text={p.aboutHeading} className="text-section mt-7 max-w-[720px] lg:mt-4 lg:max-w-[500px]" />}
						{p.aboutText && <Reveal className="mt-7 max-w-[500px] lg:mt-10 lg:max-w-none"><p className="text-value text-muted">{p.aboutText}</p></Reveal>}
					</div>
					<div className="mt-12 grid content-start gap-10 md:mt-14 lg:mt-12">
						{facts.map((f) => <Reveal key={f.label}><Fact label={f.label}>{f.value}</Fact></Reveal>)}
					</div>
				</section>
			)}

			<section className="pt-45 md:pt-57 lg:pt-75">
				<Reveal><p className="text-label">(03) Contact</p></Reveal>
				<Words text={p.contact?.heading ?? "Let’s make something good."} className="text-section mt-3.5" />
				<div className="mt-12 grid gap-16 md:gap-18 lg:grid-cols-[360px_1fr]">
					<div className="grid content-start gap-10 pt-4.5">
						{contact.email && <Fact label="Email"><a href={`mailto:${contact.email}`} className="flex h-11 w-fit items-center hover:text-accent">{contact.email}</a></Fact>}
						{contact.address && <Fact label="Studio">{contact.address}</Fact>}
						{p.contact?.replyTime && <Fact label="Reply time">{p.contact.replyTime}</Fact>}
					</div>
					<ContactForm extended />
				</div>
			</section>
		</div>
	);
}

import { BuiltWithBadge, collectionLinks } from "@enterprised/commerce";
import { Link } from "react-router";
import { useSite } from "../lib/site";
import { cascade, Reveal, Slide } from "./animate";
import { useLinks } from "./nav";
import { Pill, splitTitle } from "./ui";

const flink = "flex h-[27px] w-fit items-center text-[15px] text-ash transition-colors duration-300 hover:text-bone";

/** The closing call to action, shown above the footer on every page but the contact page. */
export function Commission() {
	const { p } = useSite();
	const [a, b] = splitTitle(p.contact?.heading ?? "Have a story worth telling?");
	return (
		<section className="cell overflow-x-clip border-b border-rule py-24 text-center md:py-36">
			<Reveal><p className="text-note">/{p.contact?.cta ?? "Commissions, collaborations & kind words"}</p></Reveal>
			<h2 className="text-big mt-8"><Slide from="left">{a}</Slide>{b && <Slide from="right" delay={0.12} className="italic">{b}</Slide>}</h2>
			<Reveal delay={0.45} className="mt-12"><Pill to="/contact">Start a project</Pill></Reveal>
		</section>
	);
}

export function Footer() {
	const { store, p, contact } = useSite();
	const links = useLinks();
	const social = p.links ?? [];
	// The store's Instagram handle, unless the links already include Instagram.
	const ig = contact.instagram && !social.some((l) => /instagram/i.test(l.label)) ? [{ label: "Instagram", href: `https://instagram.com/${contact.instagram}` }] : [];
	const elsewhere = [...social, ...ig];
	const own = collectionLinks(store);
	const legal = (store.pages ?? []).filter((x) => ["about", "privacy", "terms"].includes(x.slug));
	const cols: { title: string; body: React.ReactNode }[] = [
		{ title: "Studio", body: <p className="text-body max-w-[300px]">{store.intro ?? store.tagline ?? store.name}</p> },
		{ title: "Index", body: <>{links.map((l) => <Link key={l.to} to={l.to} className={flink}>{l.label}</Link>)}{own.map((c) => <Link key={c.id} to={`/c/${c.id}`} className={flink}>{c.name}</Link>)}</> },
		{ title: "Elsewhere", body: <>{elsewhere.map((l) => <a key={l.label} href={l.href} rel="noreferrer" className={flink}>{l.label}</a>)}</> },
		{ title: "Contact", body: <>{contact.email && <a href={`mailto:${contact.email}`} className={`${flink} break-all`}>{contact.email}</a>}{contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className={flink}>{contact.phone}</a>}{contact.address && <p className="text-body">{contact.address}</p>}</> },
	];
	// Hairlines between columns: stacked on phones, two by two on tablets, one row on desktops.
	const edges = ["", "border-t md:border-t-0 md:border-l", "border-t lg:border-t-0 lg:border-l", "border-t md:border-l lg:border-t-0"];
	return (
		<footer>
			<div className="grid border-b border-rule md:grid-cols-2 lg:grid-cols-4">
				{cols.map((c, i) => (
					<Reveal key={c.title} delay={cascade[i]} y={12} className={`cell border-rule py-8 md:py-10 ${edges[i]}`}>
						<p className="text-mono">{c.title}</p>
						<div className="mt-5 grid">{c.body}</div>
					</Reveal>
				))}
			</div>
			<div className="cell flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between">
				<p className="text-mono">© {new Date().getFullYear()} {store.name} — All rights reserved</p>
				<div className="flex flex-wrap items-center gap-x-5 gap-y-2">
					{legal.map((x) => <Link key={x.slug} to={`/pages/${x.slug}`} className="text-mono hover:text-bone">{x.title}</Link>)}
					{store.badge && <BuiltWithBadge />}
				</div>
			</div>
		</footer>
	);
}

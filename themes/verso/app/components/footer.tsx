import { BuiltWithBadge, collectionLinks } from "@enterprised/commerce";
import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router";
import { useSite } from "../lib/site";
import { Roll } from "./animate";
import { useLinks } from "./nav";
import { Button, fit } from "./ui";

const link = "group flex h-8 w-fit items-center text-[18px] font-medium tracking-[-0.02em] md:text-[20px]";

export function Footer() {
	const { store, p, contact } = useSite();
	const links = useLinks();
	const social = p.links ?? [];
	// The store's Instagram handle, unless the links already include Instagram.
	const ig = contact.instagram && !social.some((l) => /instagram/i.test(l.label)) ? [{ label: "Instagram", href: `https://instagram.com/${contact.instagram}` }] : [];
	const elsewhere = [...social, ...ig];
	const own = collectionLinks(store);
	const legal = (store.pages ?? []).filter((x) => ["about", "privacy", "terms"].includes(x.slug));
	const ref = useRef<HTMLDivElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
	const y = useTransform(scrollYProgress, [0, 1], ["40%", "0%"]);

	return (
		<footer className="overflow-hidden bg-mist pt-20 md:pt-28">
			<div className="container-page grid gap-14 lg:grid-cols-[1fr_auto] lg:gap-24">
				<div className="max-w-[560px]">
					<h2 className="text-heading">{p.contact?.cta ?? "Have a project in mind?"}</h2>
					<p className="text-lead mt-3">{store.tagline ?? `Tell ${store.name} about it.`}</p>
					<div className="mt-8"><Button to="/contact">Start a project</Button></div>
					<p className="mt-10 flex flex-wrap gap-x-4 gap-y-1 text-[12px] font-semibold tracking-[-0.01em] text-faint uppercase">
						<span>© {new Date().getFullYear()} {store.name}</span>
						{legal.map((x) => <Link key={x.slug} to={`/pages/${x.slug}`} className="text-muted hover:text-ink">{x.title}</Link>)}
					</p>
					{store.badge && <p className="mt-6"><BuiltWithBadge /></p>}
				</div>
				<div>
					<div className="grid grid-cols-2 gap-x-16 gap-y-1 md:gap-x-28">
						<nav aria-label="Footer" className="grid content-start">
							{links.map((l) => <Link key={l.to} to={l.to} className={link}><Roll text={l.label} /></Link>)}
							{own.map((c) => <Link key={c.id} to={`/c/${c.id}`} className={link}><Roll text={c.name} /></Link>)}
						</nav>
						<div className="grid content-start">
							{elsewhere.map((l) => <a key={l.label} href={l.href} rel="noreferrer" className={link}><Roll text={l.label} /></a>)}
						</div>
					</div>
					<div className="mt-14">
						{contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="block font-num text-[20px] font-semibold tracking-[-0.04em] text-muted hover:text-ink md:text-[24px]">{contact.phone}</a>}
						{contact.email && <a href={`mailto:${contact.email}`} className="text-heading mt-2 block break-all hover:opacity-70">{contact.email}</a>}
						{contact.address && <p className="text-lead mt-3">{contact.address}</p>}
					</div>
				</div>
			</div>
			<div ref={ref} className="mt-16 overflow-hidden md:mt-24" aria-hidden="true">
				<motion.p style={{ y, ...fit(store.name) }} className="text-giant -mb-[0.18em] text-center whitespace-nowrap text-[#dcdcdc]">{store.name}</motion.p>
			</div>
		</footer>
	);
}

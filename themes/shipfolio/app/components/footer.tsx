import { BuiltWithBadge } from "@enterprised/commerce";
import { Link } from "react-router";
import { useSite } from "../lib/site";

export function Footer() {
	const { store, p, contact } = useSite();
	const links = [...(p.links ?? []), ...(contact.instagram ? [{ label: "Instagram", href: `https://instagram.com/${contact.instagram}` }] : [])];
	const legal = (store.pages ?? []).filter((x) => x.slug === "privacy" || x.slug === "terms");
	return (
		<footer className="container-page pt-20 pb-10 md:pt-24 lg:pt-30 lg:pb-8">
			<div className="border-t border-line pt-10 md:pt-12 lg:pt-14">
				{contact.email && (
					<>
						<p className="text-label">{p.contact?.cta ?? "Have a project in mind? Write to me."}</p>
						<a href={`mailto:${contact.email}`} className="display mt-6 flex h-11 w-fit items-center text-[28px] font-normal! tracking-[-0.04em] transition-colors duration-250 hover:text-accent md:text-[38px] lg:text-[44px]">{contact.email}</a>
					</>
				)}
				{links.length > 0 && (
					<div className="mt-10 flex flex-wrap gap-x-5 md:mt-12 md:gap-x-6 lg:mt-14 lg:gap-x-7">
						{links.map((l) => <a key={l.label} href={l.href} rel="noreferrer" className="flex h-11 items-center text-[15px] font-medium transition-colors duration-250 hover:text-accent">{l.label}</a>)}
					</div>
				)}
				<p className="text-small mt-7 flex flex-wrap gap-x-4 text-muted">
					<span>© {new Date().getFullYear()} {store.name}{contact.address ? ` · ${contact.address}` : ""}</span>
					{legal.map((x) => <Link key={x.slug} to={`/pages/${x.slug}`} className="hover:text-ink">{x.title}</Link>)}
				</p>
				{store.badge && <p className="mt-7"><BuiltWithBadge /></p>}
			</div>
		</footer>
	);
}

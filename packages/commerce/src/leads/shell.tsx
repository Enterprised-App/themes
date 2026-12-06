// Header and footer for the leads themes.
import type { ReactNode } from "react";
import { Link, NavLink } from "react-router";
import { BuiltWithBadge, siteHref } from "../content";
import type { StoreData } from "../types";
import { cityHref, leadsOf } from "./data";

export type LeadsTheme = { id: string; name: string; hero: "split" | "center" };

const digits = (n?: string) => (n ?? "").replace(/\D/g, "");
const wa = (n: string, store: string) => `https://wa.me/${digits(n)}?text=${encodeURIComponent(`Hi ${store}, I have an enquiry.`)}`;
const tel = (p: string) => `tel:${p.replace(/[^\d+]/g, "")}`;

export function leadsShell(theme: LeadsTheme) {
	return function Shell({ store, children }: { store: StoreData; children: ReactNode }) {
		const { services, cities } = leadsOf(store);
		const phone = store.contact?.phone;
		const page = (slug: string) => store.pages?.find((p) => p.slug === slug);
		return (
			<div className="leads" data-hero={theme.hero}>
				<a className="skip" href="#main">Skip to content</a>
				<header className="lead-top">
					<div className="wrap lead-top-in">
						<Link className="lead-logo" to="/">{store.name}</Link>
						<nav className="lead-nav" aria-label="Main">
							{services.length > 0 && <Link to="/#services">Services</Link>}
							{cities.length > 0 && <Link to="/#areas">Areas</Link>}
							{page("about") && <NavLink to="/pages/about">About</NavLink>}
							{store.posts?.length ? <NavLink to="/blog">Blog</NavLink> : null}
						</nav>
						<div className="lead-top-cta">
							{phone && <a className="lead-call" href={tel(phone)}>{phone}</a>}
							<Link className="lead-btn" to="/#quote">{store.leads?.cta ?? "Get in touch"}</Link>
						</div>
					</div>
				</header>
				<main id="main">{children}</main>
				<footer className="lead-foot">
					<div className="wrap">
						<div className="lead-foot-cols">
							<div><strong>{store.name}</strong>{store.tagline && <p>{store.tagline}</p>}</div>
							{cities.length > 0 && <nav aria-label="Areas we serve"><h2>Areas we serve</h2><ul>{cities.slice(0, 12).map((c) => <li key={c.slug}><Link to={cityHref(c)}>{c.name}</Link></li>)}</ul></nav>}
							<address>
								<h2>Contact</h2>
								{store.contact?.phone && <a href={tel(store.contact.phone)}>{store.contact.phone}</a>}
								{digits(store.contact?.whatsapp) && <a href={`https://wa.me/${digits(store.contact?.whatsapp)}`} rel="noreferrer" target="_blank">WhatsApp</a>}
								{store.contact?.email && <a href={`mailto:${store.contact.email}`}>{store.contact.email}</a>}
								{store.contact?.address && <span>{store.contact.address}</span>}
							</address>
						</div>
						<div className="lead-foot-base">
							<span>© {new Date().getFullYear()} {store.name}</span>
							<span>{page("privacy") && <Link to="/pages/privacy">Privacy</Link>} {page("terms") && <Link to="/pages/terms">Terms</Link>}</span>
							<a href={siteHref("/", theme.id, "footer")} rel="noreferrer" target="_blank">Website by Enterprised</a>
						</div>
						{store.badge && <p className="lead-badge"><BuiltWithBadge /></p>}
					</div>
				</footer>
				{digits(store.contact?.whatsapp) && (
					<a className="lead-wa" href={wa(store.contact!.whatsapp!, store.name)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
						<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" /></svg>
						<span>WhatsApp</span>
					</a>
				)}
			</div>
		);
	};
}

// Blocks the leads pages share. Plain markup with stable class names; each theme styles them.
import { Link } from "react-router";
import type { LeadCity, LeadService, StoreData } from "../types";
import { cityHref, comboHref, ldJson, serviceHref } from "./data";

export const JsonLd = ({ data }: { data: unknown }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(data) }} />;

export function ServiceGrid({ title, id, services, href = serviceHref }: { title: string; id?: string; services: LeadService[]; href?: (s: LeadService) => string }) {
	if (!services.length) return null;
	return (
		<section className="lead-section" id={id}><div className="wrap">
			<h2>{title}</h2>
			<ul className="lead-grid">{services.map((s) => <li key={s.slug}><Link to={href(s)}><strong>{s.name}</strong>{s.text && <span>{s.text}</span>}</Link></li>)}</ul>
		</div></section>
	);
}

export function CityList({ title, id, cities, href = cityHref }: { title: string; id?: string; cities: LeadCity[]; href?: (c: LeadCity) => string }) {
	if (!cities.length) return null;
	return (
		<section className="lead-section lead-alt" id={id}><div className="wrap">
			<h2>{title}</h2>
			<ul className="lead-pills">{cities.map((c) => <li key={c.slug}><Link to={href(c)}>{c.name}</Link></li>)}</ul>
		</div></section>
	);
}

export function Points({ store }: { store: StoreData }) {
	if (!store.highlights?.length) return null;
	return (
		<section className="lead-section"><div className="wrap">
			<ul className="lead-points">{store.highlights.map((h) => <li key={h.title}><strong>{h.title}</strong><span>{h.text}</span></li>)}</ul>
		</div></section>
	);
}

export function Faqs({ store }: { store: StoreData }) {
	if (!store.faqs?.length) return null;
	return (
		<section className="lead-section"><div className="wrap lead-narrow">
			<h2>Frequently asked questions</h2>
			{store.faqs.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
		</div></section>
	);
}

/** "Mumbai", "Delhi" … on a service's page link to that service in each city; the same pair the other way round on a city's page. */
export const comboService = (c: LeadCity) => (s: LeadService) => comboHref(s, c);
export const comboCity = (s: LeadService) => (c: LeadCity) => comboHref(s, c);

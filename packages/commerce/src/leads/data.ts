// What the pages of a leads website are made of: services, cities, and the page for each pair.
import type { LeadCity, LeadService, StoreData } from "../types";

export const leadsOf = (store: StoreData) => ({ services: store.leads?.services ?? [], cities: store.leads?.cities ?? [] });
export const findService = (store: StoreData, slug?: string): LeadService | undefined => leadsOf(store).services.find((s) => s.slug === slug);
export const findCity = (store: StoreData, slug?: string): LeadCity | undefined => leadsOf(store).cities.find((c) => c.slug === slug);

export const serviceHref = (s: LeadService) => `/${s.slug}`;
export const cityHref = (c: LeadCity) => `/${c.slug}`;
export const comboHref = (s: LeadService, c: LeadCity) => `/${s.slug}/${c.slug}`;

/** Every page the website has beyond the home page, for sitemaps and tests. */
export function leadPaths(store: StoreData): string[] {
	const { services, cities } = leadsOf(store);
	return [...services.map(serviceHref), ...cities.map(cityHref), ...services.flatMap((s) => cities.map((c) => comboHref(s, c)))];
}

/** Escapes text for a JSON-LD script: "<" can't close the tag. */
export const ldJson = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");

/** Local business structured data for a page. Only what the store has told us. */
export function businessLd(store: StoreData, url: string, areas: string[]) {
	return {
		"@context": "https://schema.org", "@type": "LocalBusiness", name: store.name, url,
		...(store.tagline ? { description: store.tagline } : {}),
		...(store.contact?.phone ? { telephone: store.contact.phone } : {}),
		...(store.contact?.email ? { email: store.contact.email } : {}),
		...(store.contact?.address ? { address: store.contact.address } : {}),
		...(areas.length ? { areaServed: areas.map((name) => ({ "@type": "City", name })) } : {}),
	};
}

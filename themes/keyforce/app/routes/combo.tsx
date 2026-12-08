// /<service>/<city>: one service in one city, for people searching for exactly that.
import { businessLd, comboHref, findCity, findService, ldJson } from "@enterprised/commerce/leads";
import { Link, useLoaderData } from "react-router";
import { Cta } from "../components/cta";
import { Faq } from "../components/faq";
import { LeadHero } from "../components/lead-hero";
import { Eyebrow } from "../components/ui";
import { useSite } from "../lib/site";

export { loader, meta } from "@enterprised/commerce/leads/routes/combo";
import type { loader } from "@enterprised/commerce/leads/routes/combo";

export default function Combo() {
	const { origin, service: sSlug, city: cSlug, heading, text } = useLoaderData<typeof loader>();
	const { store, services, cities } = useSite();
	const service = findService(store, sSlug)!;
	const city = findCity(store, cSlug)!;
	const more = [
		...cities.filter((c) => c.slug !== cSlug).map((c) => ({ key: `c${c.slug}`, to: comboHref(service, c), label: `${service.name} in ${c.name}` })),
		...services.filter((s) => s.slug !== sSlug).map((s) => ({ key: `s${s.slug}`, to: comboHref(s, city), label: `${s.name} in ${city.name}` })),
	];
	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(businessLd(store, origin + comboHref(service, city), [city.name])) }} />
			<LeadHero id="quote" service={service.name} city={city.name} eyebrow={<><Link to="/">{store.name}</Link> / <Link to={`/${service.slug}`}>{service.name}</Link> / {city.name}</>} title={heading} lead={text} />
			{more.length > 0 && (
				<section className="wrap py-14 lg:py-20">
					<Eyebrow>More from {store.name}</Eyebrow>
					<ul className="mt-5 flex flex-wrap gap-3">
						{more.map((l) => <li key={l.key}><Link to={l.to} className="inline-flex rounded-full border border-line px-4 py-2 text-[15px] font-medium hover:bg-cream">{l.label}</Link></li>)}
					</ul>
				</section>
			)}
			<Faq />
			<Cta />
		</>
	);
}

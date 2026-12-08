// /<slug>: the page for one service, or for one city.
import { businessLd, findCity, findService, ldJson } from "@enterprised/commerce/leads";
import { Link, useLoaderData } from "react-router";
import { Cta } from "../components/cta";
import { Faq } from "../components/faq";
import { LeadHero } from "../components/lead-hero";
import { Eyebrow } from "../components/ui";
import { useSite } from "../lib/site";

export { loader, meta } from "@enterprised/commerce/leads/routes/place";
import type { loader } from "@enterprised/commerce/leads/routes/place";

export default function Place() {
	const { origin, slug, kind, name, text } = useLoaderData<typeof loader>();
	const { store, services, cities } = useSite();
	const service = findService(store, slug);
	const city = findCity(store, slug);
	const list = kind === "city" ? services.map((s) => ({ key: s.slug, to: `/${s.slug}/${city!.slug}`, label: s.name })) : cities.map((c) => ({ key: c.slug, to: `/${service!.slug}/${c.slug}`, label: c.name }));
	return (
		<>
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(businessLd(store, `${origin}/${slug}`, city ? [city.name] : cities.map((c) => c.name))) }} />
			<LeadHero id="quote" service={service?.name} city={city?.name} eyebrow={<><Link to="/">{store.name}</Link> / {name}</>} title={kind === "city" ? `${store.name} in ${name}` : name} lead={text} />
			{list.length > 0 && (
				<section className="wrap py-14 lg:py-20">
					<Eyebrow>{kind === "city" ? `Our services in ${name}` : `Where we offer ${name.toLowerCase()}`}</Eyebrow>
					<ul className="mt-5 flex flex-wrap gap-3">
						{list.map((l) => <li key={l.key}><Link to={l.to} className="inline-flex rounded-full border border-line px-4 py-2 text-[15px] font-medium hover:bg-cream">{l.label}</Link></li>)}
					</ul>
				</section>
			)}
			<Faq />
			<Cta />
		</>
	);
}

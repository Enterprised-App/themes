// /<service>/<city>: one service in one city, for people searching for exactly that.
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { useStore } from "../../document";
import { businessLd, cityHref, comboHref, findCity, findService, leadsOf, serviceHref } from "../data";
import { LeadForm } from "../form";
import { CityList, Faqs, JsonLd, ServiceGrid } from "../ui";

export function loader({ request, params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const store = context.store;
	const service = findService(store, params.service);
	const city = findCity(store, params.city);
	if (store.kind !== "leads" || !service || !city) throw data("Not found", { status: 404 });
	const text = [service.text, city.text].filter(Boolean).join(" ") || `${store.name} offers ${service.name.toLowerCase()} in ${city.name}. Tell us what you need and we will get back to you.`;
	return { origin: new URL(request.url).origin, service: service.slug, city: city.slug, title: `${service.name} in ${city.name} | ${store.name}`, heading: `${service.name} in ${city.name}`, text };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: data.title }, { name: "description", content: data.text.slice(0, 160) }] : [];

export default function Combo() {
	const { origin, service: sSlug, city: cSlug, heading, text } = useLoaderData<typeof loader>();
	const store = useStore();
	const { services, cities } = leadsOf(store);
	const service = findService(store, sSlug)!;
	const city = findCity(store, cSlug)!;
	return (
		<>
			<JsonLd data={businessLd(store, origin + comboHref(service, city), [city.name])} />
			<section className="lead-hero"><div className="wrap lead-hero-in">
				<div className="lead-hero-copy">
					<p className="lead-crumbs"><Link to="/">{store.name}</Link> / <Link to={serviceHref(service)}>{service.name}</Link> / {city.name}</p>
					<h1>{heading}</h1>
					<p className="lead-intro">{text}</p>
				</div>
				<LeadForm id="quote" service={service.name} city={city.name} />
			</div></section>
			<CityList title={`${service.name} in other areas`} cities={cities.filter((c) => c.slug !== cSlug)} href={(c) => comboHref(service, c)} />
			<ServiceGrid title={`More services in ${city.name}`} services={services.filter((s) => s.slug !== sSlug)} href={(s) => comboHref(s, city)} />
			<Faqs store={store} />
			<p className="wrap lead-back"><Link to={cityHref(city)}>All services in {city.name}</Link></p>
		</>
	);
}

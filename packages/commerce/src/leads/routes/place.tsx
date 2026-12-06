// /<slug>: the page for one service, or for one city. A service lists the cities it is offered in, a city lists the services.
import { data, Link, useLoaderData, type AppLoadContext, type LoaderFunctionArgs, type MetaFunction } from "react-router";
import { useStore } from "../../document";
import { businessLd, findCity, findService, leadsOf } from "../data";
import { LeadForm } from "../form";
import { CityList, comboCity, comboService, Faqs, JsonLd, ServiceGrid } from "../ui";

export function loader({ request, params, context }: LoaderFunctionArgs<AppLoadContext>) {
	const store = context.store;
	const service = findService(store, params.slug);
	const city = findCity(store, params.slug);
	if (store.kind !== "leads" || (!service && !city)) throw data("Not found", { status: 404 });
	const name = service?.name ?? city!.name;
	const title = service ? `${service.name} | ${store.name}` : `${store.name} in ${name}`;
	const text = service?.text ?? city?.text ?? (service ? `${store.name} offers ${service.name.toLowerCase()}. Tell us what you need and we will get back to you.` : `${store.name} serves ${name}. Tell us what you need and we will get back to you.`);
	return { origin: new URL(request.url).origin, slug: params.slug!, kind: service ? "service" as const : "city" as const, name, title, text };
}

export const meta: MetaFunction<typeof loader> = ({ data }) => data ? [{ title: data.title }, { name: "description", content: data.text.slice(0, 160) }] : [];

export default function Place() {
	const { origin, slug, kind, name, text } = useLoaderData<typeof loader>();
	const store = useStore();
	const { services, cities } = leadsOf(store);
	const service = findService(store, slug);
	const city = findCity(store, slug);
	return (
		<>
			<JsonLd data={businessLd(store, `${origin}/${slug}`, city ? [city.name] : cities.map((c) => c.name))} />
			<section className="lead-hero"><div className="wrap lead-hero-in">
				<div className="lead-hero-copy">
					<p className="lead-crumbs"><Link to="/">{store.name}</Link> / {name}</p>
					<h1>{kind === "city" ? `${store.name} in ${name}` : name}</h1>
					<p className="lead-intro">{text}</p>
				</div>
				<LeadForm id="quote" service={service?.name} city={city?.name} />
			</div></section>
			{kind === "city" ? <ServiceGrid title={`Our services in ${name}`} services={services} href={comboService(city!)} /> : <CityList title={`Where we offer ${name.toLowerCase()}`} cities={cities} href={comboCity(service!)} />}
			<Faqs store={store} />
		</>
	);
}

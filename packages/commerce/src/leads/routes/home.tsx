// The home page of a leads website: what you do, the form, your services, the areas you serve.
import type { AppLoadContext, LoaderFunctionArgs, MetaFunction } from "react-router";
import { useLoaderData } from "react-router";
import { storeFromMatches } from "../../document";
import { useStore } from "../../document";
import { businessLd, leadsOf } from "../data";
import { LeadForm } from "../form";
import { CityList, Faqs, JsonLd, Points, ServiceGrid } from "../ui";

/** The home page's title and description. A theme's own preview site ranks for the theme's name instead. */
export const homeMetaFor = (themeName: string): MetaFunction => ({ matches }) => {
	const store = storeFromMatches(matches);
	const preview = (matches[0] as { loaderData: { preview: boolean } }).loaderData.preview;
	if (preview) return [{ title: `${themeName} theme: free lead generation website theme | Enterprised` }, { name: "description", content: `${themeName} is a free Enterprised theme for a website that collects enquiries, with a page for every service and city. Preview it live, then open your own.` }];
	return [{ title: store.tagline ? `${store.name} | ${store.tagline}` : store.name }, { name: "description", content: (store.intro ?? store.tagline ?? "").slice(0, 160) }];
};

export const loader = ({ request }: LoaderFunctionArgs<AppLoadContext>) => ({ origin: new URL(request.url).origin });

export default function LeadsHome() {
	const { origin } = useLoaderData<typeof loader>();
	const store = useStore();
	const { services, cities } = leadsOf(store);
	return (
		<>
			<JsonLd data={businessLd(store, origin, cities.map((c) => c.name))} />
			<section className="lead-hero"><div className="wrap lead-hero-in">
				<div className="lead-hero-copy">
					<h1>{store.tagline ?? store.name}</h1>
					{store.intro && <p className="lead-intro">{store.intro}</p>}
				</div>
				<LeadForm id="quote" />
			</div></section>
			<Points store={store} />
			<ServiceGrid title="Our services" id="services" services={services} />
			<CityList title="Areas we serve" id="areas" cities={cities} />
			<Faqs store={store} />
		</>
	);
}

import { Link, useSearchParams } from "react-router";
import { listed, money, previewHead, productHref, storeFromMatches, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Ghani") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

const STEPS = [
	{ title: "Choose your oil", text: "Each product page says which seed it is pressed from and how to use it." },
	{ title: "Pick your bottle", text: "Choose the size that suits your kitchen and pay online." },
	{ title: "Pressed and sent", text: "We press in small batches and pack your order for the trip." },
];

export default function Home() {
	const store = useStore();
	const [params] = useSearchParams();
	const only = params.get("category");
	const all = listed(store.products).filter((p) => !only || p.category === only);
	const shown = only || params.has("all") ? all : all.slice(0, 8);
	// The tagline's part after the first comma is set lighter, as a second line.
	const [lead, ...rest] = (store.tagline ?? store.name).split(",");
	const email = store.contact?.email;
	return (
		<main>
			<section className="split">
				<div>
					<h1>{lead}{rest.length > 0 && <>,<span>{rest.join(",")}</span></>}</h1>
					{store.intro && <p>{store.intro}</p>}
					<a className="btn" href="#shop">Shop products</a>
				</div>
				{store.heroImage && <img src={store.heroImage} alt="" />}
			</section>
			<section className="section centred" id="shop">
				<h2>{only ?? "Featured products"}</h2>
				<div className="plain-grid">
					{shown.map((p) => (
						<Link key={p.id} to={productHref(p)} className="plain">
							{p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="img-ph" />}
							<h3>{p.name}</h3>
							<p>From {money(p.price, store.currency)}{p.option && ` / ${p.option}`}</p>
						</Link>
					))}
				</div>
				{shown.length < all.length && <Link className="btn btn-ghost" to="/?all=1#shop">View all products</Link>}
			</section>
			<section className="band centred">
				<h2>How it works</h2>
				<ol>{(store.highlights?.length ? store.highlights : STEPS).map((s) => <li key={s.title}><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
			</section>
			<section className="band dark centred">
				<h2>Buying in bulk?</h2>
				<p>We supply kitchens, cafes and shops.</p>
				<div className="actions">
					<Link className="btn" to="/pages/wholesale">Explore wholesale</Link>
					{email && <a className="btn btn-ghost" href={`mailto:${email}`}>Request a sample</a>}
				</div>
			</section>
		</main>
	);
}

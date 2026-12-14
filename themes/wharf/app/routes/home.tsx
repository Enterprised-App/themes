import { Link, useSearchParams } from "react-router";
import { Accordion, listed, money, previewHead, productHref, storeFromMatches, useStore } from "@enterprised/commerce";
import type { Route } from "./+types/home";

export const meta: Route.MetaFunction = ({ matches }) => {
	const store = storeFromMatches(matches);
	return previewHead(matches, "Wharf") ?? [{ title: store.name }, { name: "description", content: store.tagline ?? "" }];
};

export default function Home() {
	const store = useStore();
	const [params] = useSearchParams();
	const only = params.get("category");
	const groups = new Map<string, typeof store.products>();
	for (const p of listed(store.products)) {
		const key = p.category ?? "Products";
		if (only && key !== only) continue;
		groups.set(key, [...(groups.get(key) ?? []), p]);
	}
	const email = store.contact?.email;
	const whatsapp = store.contact?.whatsapp?.replace(/\D/g, "");
	return (
		<main>
			<section className="lede">
				<h1>{store.tagline ?? store.name}</h1>
				{store.intro && <p>{store.intro}</p>}
				<div className="actions">
					<a className="btn" href="#products">Buy products</a>
					<Link className="btn btn-ghost" to="/pages/wholesale">Wholesale terms</Link>
				</div>
			</section>
			<div id="products">
				{[...groups].map(([name, products]) => (
					<section key={name} className="section">
						<h2>{name}</h2>
						<div className="lots">
							{products.map((p) => (
								<Link key={p.id} className="lot" to={productHref(p)}>
									<span className="lot-media">{p.image ? <img src={p.image} alt="" loading="lazy" /> : <span className="img-ph" />}{p.badge && <em>{p.badge}</em>}</span>
									<h3>{p.name}</h3>
									<span className="lot-meta"><span>From {money(p.price, store.currency)}</span>{p.option && <span>Pack: {p.option}</span>}</span>
								</Link>
							))}
						</div>
					</section>
				))}
			</div>
			{!!store.highlights?.length && (
				<section className="section ruled">
					<h2>Why buy from us</h2>
					<div className="tiles">{store.highlights.map((h) => <div key={h.title}><h3>{h.title}</h3><p>{h.text}</p></div>)}</div>
				</section>
			)}
			{!!store.faqs?.length && <section className="section ruled"><h2>Questions buyers ask</h2><Accordion items={store.faqs} /></section>}
			{(email || whatsapp) && (
				<section className="section ruled">
					<h2>Buying in bulk?</h2>
					<p className="muted">Tell us the product, quantity and delivery city.</p>
					<div className="actions">
						{email && <a className="btn" href={`mailto:${email}`}>Email us</a>}
						{whatsapp && <a className="btn btn-ghost" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a>}
					</div>
				</section>
			)}
		</main>
	);
}

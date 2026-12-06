// Home page for the motion themes: hero, promises, filterable products, reviews, journal, questions, closing call to action.
import { AnimatePresence } from "motion/react";
import { Link, useNavigate, useSearchParams, type MetaFunction } from "react-router";
import { useCart } from "../cart";
import { Accordion, Reviews, Stars, storeReviews } from "../content";
import { previewHead, storeFromMatches, useStore } from "../document";
import { averageRating, buyNowHref, listed, money, optionsOf, productHref, type Product, type StoreData } from "../types";
import type { ThemeConfig } from "./shell";
import { ease, m, Reveal, tap } from "./ui";

export const homeMeta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return [{ title: s.tagline ? `${s.name} | ${s.tagline}` : s.name }, { name: "description", content: s.intro ?? s.tagline ?? "" }];
};

/** homeMeta for a theme; its own preview site gets the theme's name in the title. */
export const homeMetaFor = (themeName: string): MetaFunction => (args) => previewHead(args.matches, themeName) ?? homeMeta(args);

export function MotionHome({ theme }: { theme: ThemeConfig }) {
	const store = useStore();
	const products = listed(store.products);
	const reviews = storeReviews(store);
	const posts = [...(store.posts ?? [])].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
	return (
		<main>
			<Hero store={store} theme={theme} featured={products[0]} />
			{store.highlights?.length ? (
				<section className="wrap highlights" aria-label="Why shop with us">
					{store.highlights.map((h, i) => <Reveal key={h.title} delay={i * 0.08} className="highlight"><h2>{h.title}</h2><p>{h.text}</p></Reveal>)}
				</section>
			) : null}
			<Shop store={store} products={theme.hero === "spotlight" ? products.slice(1) : products} />
			{reviews.length > 0 && <Reveal as="section" className="wrap band"><Reviews reviews={reviews} limit={6} /></Reveal>}
			{posts.length > 0 && (
				<section className="wrap band" aria-labelledby="journal-title">
					<div className="band-head"><h2 id="journal-title">From the journal</h2><Link to="/blog" className="link-more">All posts →</Link></div>
					<ul className="posts">{posts.map((p, i) => (
						<Reveal as="li" key={p.slug} delay={i * 0.08} className="post-card">
							<Link to={`/blog/${p.slug}`}>{p.image && <img src={p.image} alt="" loading="lazy" />}<h3>{p.title}</h3><p>{p.excerpt}</p><span className="more">Read more →</span></Link>
						</Reveal>
					))}</ul>
				</section>
			)}
			{store.faqs?.length ? (
				<section className="wrap band faq" aria-labelledby="faq-title">
					<Reveal><h2 id="faq-title">Questions, answered</h2><p className="muted">Anything else? {store.pages?.some((p) => p.slug === "contact") ? <Link to="/pages/contact">Get in touch</Link> : "Write to us"} and we'll reply within a day.</p></Reveal>
					<Accordion items={store.faqs} />
				</section>
			) : null}
			<Reveal as="section" className="wrap closing">
				<h2>{store.pages?.some((p) => p.slug === "about") ? `The story behind ${store.name}` : `Thanks for visiting ${store.name}`}</h2>
				<p>{store.pages?.find((p) => p.slug === "about")?.body[0] ?? store.intro}</p>
				<div className="actions">
					<m.a {...tap} className="btn" href="#shop">Shop all products</m.a>
					{store.pages?.some((p) => p.slug === "about") && <m.span {...tap} className="btn-wrap"><Link className="btn btn-plain" to="/pages/about">Read our story</Link></m.span>}
				</div>
			</Reveal>
		</main>
	);
}

function Hero({ store, theme, featured }: { store: StoreData; theme: ThemeConfig; featured?: Product }) {
	const cart = useCart();
	const navigate = useNavigate();
	const words = (store.tagline || store.name).split(" ");
	const title = <h1>{words.map((w, i) => <m.span key={i} className="word" initial={{ opacity: 0, y: "0.4em" }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.05 * i, ease }}>{w} </m.span>)}</h1>;
	const ctas = (
		<m.div className="actions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, duration: 0.6, ease }}>
			<m.a {...tap} className="btn" href="#shop">Shop the collection</m.a>
			{store.pages?.some((p) => p.slug === "about") ? <m.span {...tap} className="btn-wrap"><Link className="btn btn-plain" to="/pages/about">Our story</Link></m.span> : null}
		</m.div>
	);
	const intro = store.intro && <m.p className="lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25, duration: 0.6 }}>{store.intro}</m.p>;
	const image = store.heroImage ?? featured?.image;
	if (theme.hero === "spotlight" && featured) {
		const rating = averageRating(featured.reviews);
		return (
			<section className="hero hero-spotlight wrap">
				<div className="hero-copy">{title}{intro}{ctas}</div>
				<m.div className="spot" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease }}>
					{featured.image && <Link to={productHref(featured)} tabIndex={-1} aria-hidden="true"><img src={featured.image} alt="" /></Link>}
					<div className="spot-body">
						{featured.badge && <span className="badge">{featured.badge}</span>}
						<h2><Link to={productHref(featured)}>{featured.name}</Link></h2>
						{rating > 0 && <p className="rating"><Stars rating={rating} size="sm" /> {rating.toFixed(1)} · {featured.reviews!.length} review{featured.reviews!.length > 1 ? "s" : ""}</p>}
						<p className="price">{money(featured.price, store.currency)}{optionsOf(store.products, featured).length > 1 && <small> onwards</small>}</p>
						<div className="actions">
							<m.button {...tap} className="btn" onClick={() => cart.add(featured.id)}>Add to cart</m.button>
							<m.button {...tap} className="btn btn-plain" onClick={() => navigate(buyNowHref(featured.id))}>Buy now</m.button>
						</div>
					</div>
				</m.div>
			</section>
		);
	}
	return (
		<section className={`hero hero-${theme.hero} wrap`}>
			<div className="hero-copy">{title}{intro}{ctas}</div>
			{image && <m.div className="hero-img" initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, ease }}><img src={image} alt="" /></m.div>}
		</section>
	);
}

function Shop({ store, products }: { store: StoreData; products: Product[] }) {
	const [params, setParams] = useSearchParams();
	const cats = [...new Set(products.map((p) => p.category).filter(Boolean))] as string[];
	const pick = cats.includes(params.get("category") ?? "") ? params.get("category")! : "All";
	const shown = pick === "All" ? products : products.filter((p) => p.category === pick);
	return (
		<section id="shop" className="wrap shop" aria-labelledby="shop-title">
			<div className="band-head">
				<h2 id="shop-title">{pick === "All" ? "Shop all" : pick}</h2>
				{cats.length > 1 && (
					<div className="pills" role="group" aria-label="Filter by category">
						{["All", ...cats].map((c) => (
							<m.button {...tap} key={c} aria-pressed={pick === c} onClick={() => setParams(c === "All" ? {} : { category: c }, { preventScrollReset: true, replace: true })}>{c}</m.button>
						))}
					</div>
				)}
			</div>
			<AnimatePresence mode="wait">
				<m.ul key={pick} className="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
					{shown.map((p, i) => <Card key={p.id} p={p} store={store} i={i} />)}
				</m.ul>
			</AnimatePresence>
		</section>
	);
}

function Card({ p, store, i }: { p: Product; store: StoreData; i: number }) {
	const cart = useCart();
	const opts = optionsOf(store.products, p);
	const rating = averageRating(p.reviews);
	return (
		<m.li className="card" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.05, ease }}>
			<Link to={productHref(p)} className="card-img" tabIndex={-1} aria-hidden="true">
				{p.image ? <m.img src={p.image} alt="" loading="lazy" whileHover={{ scale: 1.04 }} transition={{ duration: 0.5, ease }} /> : <div />}
				{p.badge && <span className="badge">{p.badge}</span>}
			</Link>
			<div className="card-body">
				<h3><Link to={productHref(p)}>{p.name}</Link></h3>
				{rating > 0 && <p className="rating"><Stars rating={rating} size="sm" /> <span>{rating.toFixed(1)} ({p.reviews!.length})</span></p>}
				<p className="price">{opts.length > 1 ? `From ${money(Math.min(...opts.map((o) => o.price)), store.currency)}` : money(p.price, store.currency)}</p>
				{opts.length > 1
					? <Link className="btn btn-plain btn-sm" to={productHref(p)}>Choose {opts.length} options</Link>
					: <m.button {...tap} className="btn btn-sm" onClick={() => cart.add(p.id)}>Add to cart</m.button>}
			</div>
		</m.li>
	);
}

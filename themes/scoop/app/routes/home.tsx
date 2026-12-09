import { listed, money, productHref, useStore, type Product } from "@enterprised/commerce";
import { homeMetaFor, MotionHome, m } from "@enterprised/commerce/motion";
import { Link } from "react-router";
import { theme } from "../theme";

export const meta = homeMetaFor(theme.name);

const ease = [0.2, 0.7, 0.2, 1] as const;
const find = (ps: Product[], id: string) => ps.find((p) => p.id === id);
const strip = ["Lamps", "Vases", "Chairs", "Glassware", "New drops"];
const spots = [{ id: "pouf", x: "8%", y: "55%" }, { id: "wavy", x: "52%", y: "30%" }, { id: "tango", x: "36%", y: "72%" }];

function Top() {
	const store = useStore();
	const ps = listed(store.products);
	const cards = (["mallow", "wavy", "cherry"] as const).map((id) => find(ps, id)).filter(Boolean) as Product[];
	const fresh = ps.filter((p) => p.badge === "New").slice(0, 3);
	const row = [...strip, ...strip];
	return (
		<>
			<section className="sc-hero">
				<m.p aria-hidden className="sc-word" initial={{ y: "18%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease }}>{store.name}</m.p>
				{cards.map((p, i) => (
					<m.div key={p.id} className={`sc-s sc-s${i + 1}`} initial={{ opacity: 0, y: 90 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -10, scale: 1.04 }} transition={{ delay: 0.35 + i * 0.12, type: "spring", stiffness: 120, damping: 16 }}>
						<Link to={productHref(p)}><img src={p.image} alt={p.name} /></Link>
					</m.div>
				))}
				<m.div className="sc-sticker" initial={{ scale: 0, rotate: 0 }} animate={{ scale: 1, rotate: 160 }} transition={{ delay: 0.9, type: "spring", stiffness: 160, damping: 12 }}>New drop!</m.div>
				<p className="sc-copy">{store.tagline}<br />{store.intro}</p>
				<a className="btn sc-cta" href="#shop">Shop drop 07 →</a>
			</section>
			<div className="sc-marquee" aria-hidden><div className="sc-track">{[0, 1].flatMap((k) => row.map((w, i) => <span key={`${k}-${i}`}>{w} ✿</span>))}</div></div>
			<section className="sc-fresh wrap">
				<p className="sc-eyebrow">Drop 07 · New objects</p>
				<h2>Fresh out <em>of the</em> freezer</h2>
				<div className="sc-fgrid">
					{fresh.map((p, i) => (
						<m.div key={p.id} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
							<Link to={productHref(p)} className="sc-fcard">
								<span className="sc-fimg"><img src={p.image} alt={p.name} loading="lazy" /><b className="sc-tag sc-new">New</b><b className="sc-tag">{p.category}</b></span>
								<span className="sc-fmeta"><strong>{p.name}</strong><em>{money(p.price, store.currency)}</em></span>
							</Link>
						</m.div>
					))}
				</div>
			</section>
			<section className="sc-room">
				<div className="sc-pic">
					<img src="/images/room.svg" alt="A lilac room with a red chair, a yellow vase and a round window" />
					{spots.map((s, i) => { const p = find(ps, s.id); return p ? (
						<m.div key={s.id} style={{ position: "absolute", left: s.x, top: s.y }} initial={{ opacity: 0, scale: 0.7 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 * i, type: "spring" }}>
							<Link className="sc-pill" to={productHref(p)}><i>+</i>{p.name} · {money(p.price, store.currency)}</Link>
						</m.div>) : null; })}
				</div>
				<div className="sc-rcopy">
					<p className="sc-eyebrow">Shop the room</p>
					<h2>Turn the <em>volume</em> up.</h2>
					<p>Every piece in this room is in the shop. Tap a tag to see it, or take the whole look home.</p>
					<a className="btn sc-cream" href="#shop">Shop the look →</a>
				</div>
			</section>
		</>
	);
}

export default function Home() {
	return (
		<>
			<Top />
			<MotionHome theme={theme} />
		</>
	);
}

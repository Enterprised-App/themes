import { listed, money, productHref, useStore, type Product } from "@enterprised/commerce";
import { homeMetaFor, MotionHome, m } from "@enterprised/commerce/motion";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import { Link } from "react-router";
import { theme } from "../theme";

export const meta = homeMetaFor(theme.name);

const ease = [0.2, 0.7, 0.2, 1] as const;
const find = (ps: Product[], id: string) => ps.find((p) => p.id === id);
const words = ["Loud", "objects", "for", "quiet", "rooms."];
const strip = ["Lamps", "Vases", "Chairs", "Glassware", "New drops"];
const spots = [{ id: "pouf", x: "24%", y: "62%" }, { id: "wavy", x: "69%", y: "58%" }, { id: "tango", x: "74%", y: "28%" }];

function Top() {
	const store = useStore();
	const [open, setOpen] = useState<string | null>(null);
	const ps = listed(store.products);
	const cards = (["mallow", "wavy", "cherry"] as const).map((id) => find(ps, id)).filter(Boolean) as Product[];
	const fresh = ps.filter((p) => p.badge === "New").slice(0, 3);
	const row = [...strip, ...strip, ...strip, ...strip];
	return (
		<>
			<section className="sc-hero">
				<div className="wrap sc-grid">
					<div>
						<span className="sc-eyebrow">Drop 07 · New objects</span>
						<p aria-hidden className="sc-h1">
							{words.map((w, i) => <m.span key={w} style={{ display: "inline-block", marginRight: "0.25em" }} initial={{ opacity: 0, y: "0.5em", rotate: -3 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ duration: 0.7, delay: 0.06 * i, ease }}>{i === 3 ? <em>{w}</em> : w}</m.span>)}
						</p>
						<m.p className="sc-lead" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{store.intro}</m.p>
						<m.div style={{ marginTop: "2rem" }} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.65 }}><a className="sc-btn" href="#shop">Shop drop 07 →</a></m.div>
					</div>
					<div className="sc-collage" aria-label="Featured objects">
						{cards.map((p, i) => (
							<m.a key={p.id} href={productHref(p)} initial={{ opacity: 0, scale: 0.85, y: 40 }} animate={{ opacity: 1, scale: 1, y: 0 }} whileHover={{ rotate: 0, scale: 1.04 }} transition={{ delay: 0.3 + i * 0.12, type: "spring", stiffness: 120, damping: 16 }}>
								<img src={p.image} alt={p.name} />
							</m.a>
						))}
						<m.div className="sc-sticker" initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 12 }} transition={{ delay: 0.9, type: "spring" }}>{store.highlights?.[1]?.title}</m.div>
					</div>
				</div>
			</section>
			<div className="sc-marquee" aria-hidden><div className="sc-track">{[0, 1].flatMap((k) => row.map((w, i) => <span key={`${k}-${i}`}>{w} ●</span>))}</div></div>
			<section className="sc-sec">
				<div className="wrap">
					<div className="sc-head"><h2>Fresh out of the freezer</h2><a className="sc-btn sc-ghost" href="#shop">See all objects →</a></div>
					<div className="sc-fgrid">
						{fresh.map((p, i) => (
							<m.div key={p.id} initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}>
								<Link to={productHref(p)} className="sc-fcard">
									<span className="sc-fimg"><img src={p.image} alt={p.name} loading="lazy" /><b className="sc-tag">New</b></span>
									<span className="sc-fmeta"><strong>{p.name}</strong><em>{money(p.price, store.currency)}</em></span>
								</Link>
							</m.div>
						))}
					</div>
				</div>
			</section>
			<section className="sc-sec">
				<div className="wrap sc-split">
					<div className="sc-room">
						<img src="/images/room.svg" alt="A lilac room with a red chair, a yellow vase and a round window" />
						{spots.map((s) => { const p = find(ps, s.id); return p ? (
							<div key={s.id} style={{ position: "absolute", left: s.x, top: s.y }}>
								<m.button type="button" className="sc-hot" aria-expanded={open === s.id} aria-label={`Show ${p.name}`} onClick={() => setOpen(open === s.id ? null : s.id)} animate={{ rotate: open === s.id ? 45 : 0 }} whileHover={{ scale: 1.12 }}>+</m.button>
								<AnimatePresence>{open === s.id && <m.div initial={{ opacity: 0, y: 8, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8, scale: 0.92 }}><Link className="sc-pop" to={productHref(p)}>{p.name} · {money(p.price, store.currency)}</Link></m.div>}</AnimatePresence>
							</div>) : null; })}
					</div>
					<div className="sc-copy">
						<span className="sc-eyebrow">Shop the room</span>
						<h2>Turn the volume up.</h2>
						<p className="sc-lead">Every piece in this room is in the shop. Tap a plus to see it, or take the whole look home.</p>
						<div style={{ marginTop: "2rem" }}><a className="sc-btn sc-red" href="#shop">Shop the look →</a></div>
					</div>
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

// The product card: a panel of tasting notes slides down on hover, "Why this one?" opens a sheet, and pack sizes are picked in place.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { money, productHref, useCart, useStore, type Product } from "@enterprised/commerce";

/** A product's details section by title, e.g. "Tasting notes" or "Process". The owner edits these in the store. */
export const detail = (p: Product, title: string) => p.details?.find((d) => d.title.toLowerCase() === title.toLowerCase())?.body;
export const notesOf = (p: Product) => (detail(p, "Tasting notes") ?? "").split(",").map((n) => n.trim()).filter(Boolean);
const grams = (label?: string) => Number(label?.match(/^([\d.]+)\s*g$/i)?.[1]) || Number(label?.match(/^([\d.]+)\s*kg$/i)?.[1]) * 1000 || 0;

function Why({ product }: { product: Product }) {
	const ref = useRef<HTMLDialogElement>(null);
	const [open, setOpen] = useState(false);
	const [shown, setShown] = useState(0);
	const notes = notesOf(product);
	const process = detail(product, "Process");
	const text = [product.description, notes.length && `Expect notes of ${notes.join(", ").toLowerCase()}.`, process].filter(Boolean).join("\n");
	// The text types itself in, a few characters at a time.
	useEffect(() => {
		if (!open) return setShown(0);
		ref.current?.showModal();
		const id = setInterval(() => setShown((n) => (n >= text.length ? (clearInterval(id), n) : n + 3)), 16);
		return () => clearInterval(id);
	}, [open, text]);
	if (!text) return null;
	return (
		<>
			<button type="button" className="why" onClick={() => setOpen(true)}>Why this one?</button>
			<dialog ref={ref} className="sheet" aria-label={`Why ${product.name}?`} onClose={() => setOpen(false)} onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
				<div>
					<span className="grip" aria-hidden />
					<h2>Why {product.name}?</h2>
					<p>{text.slice(0, shown)}{shown < text.length && <span className="caret" aria-hidden />}</p>
					<form method="dialog"><button className="sheet-close" aria-label="Close">✕</button></form>
				</div>
			</dialog>
		</>
	);
}

export function Card({ product }: { product: Product }) {
	const store = useStore();
	const cart = useCart();
	const options = [product, ...store.products.filter((p) => p.variantOf === product.id)];
	const [picked, setPicked] = useState(product.id);
	const p = options.find((o) => o.id === picked) ?? product;
	const notes = notesOf(product);
	const perGram = (o: Product) => (grams(o.option) ? o.price / grams(o.option) : 0);
	const saving = perGram(p) && perGram(product) ? Math.round((1 - perGram(p) / perGram(product)) * 100) : 0;
	const soon = product.badge?.toLowerCase() === "coming soon";
	return (
		<article className="tile">
			<Link to={productHref(product)} className="tile-media">
				{product.image ? <img src={product.image} alt="" loading="lazy" /> : <span className="img-ph" />}
				{soon ? <span className="soon">Coming soon</span> : product.badge && <em>{product.badge}</em>}
				{notes.length > 0 && (
					<span className="peek">
						<span className="peek-head"><b>{product.category}</b>{product.option && <small>{product.option}</small>}</span>
						<span className="peek-notes">{notes.map((n) => <i key={n}>{n}</i>)}</span>
					</span>
				)}
			</Link>
			<div className="tile-body">
				<h3><Link to={productHref(product)}>{product.name}</Link></h3>
				<Why product={product} />
				{options.length > 1 && <div className="chips" role="radiogroup" aria-label="Pack size">{options.map((o) => <button key={o.id} type="button" role="radio" className="chip" aria-checked={o.id === p.id} onClick={() => setPicked(o.id)}>{o.option ?? o.name}</button>)}</div>}
				<div className="tile-foot">
					<span>{money(p.price, store.currency)}{saving > 0 && <small> Save {saving}%</small>}</span>
					{!soon && <button type="button" className="btn btn-sm" onClick={() => cart.add(p.id)}>Add to cart</button>}
				</div>
			</div>
		</article>
	);
}

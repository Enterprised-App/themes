// Product search, opened from the header or with Cmd/Ctrl+K.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { listed, money, productHref, useStore } from "@enterprised/commerce";

export function Search() {
	const store = useStore();
	const ref = useRef<HTMLDialogElement>(null);
	const [q, setQ] = useState("");
	useEffect(() => {
		const key = (e: KeyboardEvent) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ref.current?.showModal(); } };
		addEventListener("keydown", key);
		return () => removeEventListener("keydown", key);
	}, []);
	const found = listed(store.products).filter((p) => `${p.name} ${p.category ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())).slice(0, 8);
	const close = () => ref.current?.close();
	return (
		<>
			<button type="button" className="search-btn" onClick={() => ref.current?.showModal()}><span>Search products…</span><kbd>⌘K</kbd></button>
			<dialog ref={ref} className="search" aria-label="Search products" onClose={() => setQ("")} onClick={(e) => e.target === e.currentTarget && close()}>
				<div>
					<input type="search" placeholder="Search products…" aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
					<ul>{found.map((p) => <li key={p.id}><Link to={productHref(p)} onClick={close}><span>{p.name}</span><span>{money(p.price, store.currency)}</span></Link></li>)}</ul>
					{!found.length && <p>No products match.</p>}
				</div>
			</dialog>
		</>
	);
}

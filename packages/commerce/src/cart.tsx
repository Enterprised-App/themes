// The cart: product ids and quantities in localStorage ("cart"), shared by every tab. Prices always come from the store,
// and the server prices the order again at checkout.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useNavigate } from "react-router";
import { lineId, lineProduct, safeHref, type CartStyle, type Product } from "./types";

const KEY = "cart";
type Quantities = Record<string, number>;
const clamp = (n: number) => Math.max(1, Math.min(99, Math.floor(n) || 1));
const read = (): Quantities => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };

type Cart = {
	/** False until the cart has been read from this browser; don't show "empty" before then. */
	ready: boolean;
	lines: { product: Product; qty: number; amount: number }[];
	count: number;
	total: number;
	/** Adds, then shows the cart (sidebar or page). quiet: add only. */
	add(id: string, qty?: number, quiet?: boolean): void;
	set(id: string, qty: number): void;
	clear(): void;
	/** Whether the theme's cart drawer is open. */
	open: boolean;
	/** Opens or closes the cart. In a store set to a cart page, opening goes to /cart instead. */
	setOpen(open: boolean): void;
};
const CartContext = createContext<Cart | null>(null);

export function CartProvider({ products, style = "drawer", children }: { products: Product[]; style?: CartStyle; children: ReactNode }) {
	const navigate = useNavigate();
	const [qty, setQty] = useState<Quantities>({});
	const [ready, setReady] = useState(false);
	const [open, setOpen] = useState(false);
	useEffect(() => {
		setQty(read());
		setReady(true);
		const sync = (e: StorageEvent) => { if (e.key === KEY) setQty(read()); };
		addEventListener("storage", sync);
		return () => removeEventListener("storage", sync);
	}, []);
	const save = useCallback((next: Quantities) => { localStorage.setItem(KEY, JSON.stringify(next)); setQty(next); }, []);

	const value = useMemo<Cart>(() => {
		const show = (next: boolean) => { if (next && style === "page") navigate("/cart"); else setOpen(next); };
		const lines = Object.entries(qty).flatMap(([key, n]) => { const product = lineProduct(products, lineId(products, key)); return product && n ? [{ product: { ...product, id: key }, qty: n, amount: product.price * n }] : []; });
		return {
			ready, lines, open, setOpen: show,
			count: lines.reduce((n, l) => n + l.qty, 0),
			total: lines.reduce((s, l) => s + l.amount, 0),
			add(key, n = 1, quiet) {
				// An external product never enters a cart (the store API refuses it): go to the other site. A group is chosen from its page.
				const sold = products.find((p) => p.id === key.split("::")[0]);
				if (sold?.type === "external") { const to = safeHref(sold.externalUrl); if (to) window.open(to, "_blank", "noopener"); return; }
				if (sold?.type === "grouped") { document.getElementById("product-group")?.scrollIntoView({ behavior: "smooth" }); return; }
				const id = lineId(products, key); const cur = read(); save({ ...cur, [id]: Math.min(99, (cur[id] ?? 0) + clamp(n)) }); if (!quiet) show(true); },
			set(id, n) { const { [id]: _, ...rest } = read(); save(n < 1 ? rest : { ...rest, [id]: Math.min(99, n) }); },
			clear() { save({}); },
		};
	}, [products, qty, ready, open, save, style, navigate]);
	return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
	const cart = useContext(CartContext);
	if (!cart) throw new Error("useCart needs a <CartProvider> (put it in the theme's root layout)");
	return cart;
}

/** A quantity picker: − [n] +. Styled by the theme's .qty class. */
export function Quantity({ value, onChange, className = "qty", label = "Quantity" }: { value: number; onChange(n: number): void; className?: string; label?: string }) {
	return (
		<div className={className}>
			<button type="button" onClick={() => onChange(clamp(value - 1))} aria-label="Fewer">−</button>
			<input type="number" min={1} max={99} inputMode="numeric" aria-label={label} value={value} onChange={(e) => onChange(clamp(Number(e.target.value)))} />
			<button type="button" onClick={() => onChange(clamp(value + 1))} aria-label="More">+</button>
		</div>
	);
}

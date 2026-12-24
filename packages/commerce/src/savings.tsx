// What each offer saved, as the store's server worked it out (/api/cart). Automatic discounts need no code.
export type Saving = { id: string; name: string; amount: number; delivery?: boolean };

export function Savings({ quote, format }: { quote: { discount?: number; discounts?: Saving[] } | null; format: (minor: number) => string }) {
	// An older store backend sends only the total.
	const list: Saving[] = quote?.discounts ?? (quote?.discount ? [{ id: "discount", name: "Discount", amount: quote.discount }] : []);
	return list.map((s) => <p key={s.id} className="co-discount cart-saving"><span>{s.name}</span><span>{s.delivery ? "Free delivery" : `−${format(s.amount)}`}</span></p>);
}

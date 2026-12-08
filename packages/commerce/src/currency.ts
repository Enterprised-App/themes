// Shoppers in a country the store sells to see converted prices. The owner picks the extra currencies (store.json `currencies`);
// the platform converts the same way at checkout (enterprised-app workers/lib/currency-pure.ts): change them together.
// shortcut: rates are set by hand, so review them each quarter.
import type { StoreData } from "./types";

const RATE: Record<string, number> = { INR: 1, USD: 85, EUR: 92, GBP: 108 }; // ₹ per unit
const PARITY = 2; // a shopper abroad pays this much more than the straight conversion from ₹
const EURO = "AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES".split(" ");

const currencyOf = (country?: string | null) => (!country || country === "IN" ? "INR" : country === "GB" ? "GBP" : EURO.includes(country) ? "EUR" : "USD");

function convert(minor: number, from: string, to: string) {
	const v = ((minor / 100) * RATE[from] / RATE[to]) * (from === "INR" ? PARITY : 1);
	return v >= 5 ? Math.round(v) * 100 : Math.round(v * 100);
}

/** The currency this shopper pays in: theirs if the store sells in it, else the store's own. */
export function shopperCurrency(store: StoreData, country?: string | null, picked?: string | null) {
	const base = store.baseCurrency ?? store.currency;
	const on = [base, ...(store.currencies ?? [])];
	// The shopper's own pick (the switcher's cookie) wins over their country.
	const want = picked && on.includes(picked) ? picked : currencyOf(country);
	return want !== base && RATE[base] && on.includes(want) ? want : base;
}

/** The `cur` cookie the store's currency switcher sets. */
export const pickedCurrency = (request: Request) => /(?:^|; )cur=([A-Z]{3})/.exec(request.headers.get("cookie") ?? "")?.[1] ?? null;

/** The store with prices in the shopper's currency. */
export function inCurrency(store: StoreData, cur: string): StoreData {
	if (cur === (store.baseCurrency ?? store.currency)) return store;
	const base = store.baseCurrency ?? store.currency;
	return { ...store, currency: cur, baseCurrency: base, products: store.products.map((p) => ({ ...p, price: convert(p.price, base, cur) })) };
}

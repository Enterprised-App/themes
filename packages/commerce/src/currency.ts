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
export function shopperCurrency(store: StoreData, country?: string | null) {
	const want = currencyOf(country);
	return want !== store.currency && RATE[store.currency] && store.currencies?.includes(want) ? want : store.currency;
}

/** The store with prices in the shopper's currency. */
export function inCurrency(store: StoreData, cur: string): StoreData {
	if (cur === store.currency) return store;
	return { ...store, currency: cur, products: store.products.map((p) => ({ ...p, price: convert(p.price, store.currency, cur) })) };
}

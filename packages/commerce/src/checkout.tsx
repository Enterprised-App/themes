// The /checkout page: contact, delivery address and order notes, an order summary, and payment through the store's
// Razorpay or Cashfree account (POST /api/checkout, then the provider's own checkout) or cash on delivery. The store
// API prices it (POST /api/cart). Themes style the .co-* classes.
// ?buy=<id>&qty=<n> checks out one product (Buy now) and leaves the cart alone; otherwise it checks out the cart.
import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router";
import { useCart } from "./cart";
import { DIAL, STATES } from "./fields";
// ?cart=<id>:<qty>,… (links from the store's customer MCP) replaces the cart, then checks out as usual.
import { lineId, lineProduct, money, safeHref, type StoreData } from "./types";
import { PersonalisationBox, personalisation } from "./product-kind";
import { Savings } from "./savings";

type Order = Record<string, any>;
const post = (path: string, body: unknown): Promise<Order> =>
	fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then((r) => r.json() as Promise<Order>);
const scripts: Record<string, Promise<unknown>> = {};
const load = (src: string) => (scripts[src] ??= new Promise((ok, fail) => { document.head.appendChild(Object.assign(document.createElement("script"), { src, onload: ok, onerror: fail })); }));
const DETAILS = "checkout:details"; // what the buyer typed last time, minus notes
const PENDING = "checkout:pending"; // "cart" or "buy": whether to empty the cart once paid
const ATTEMPT = "checkout:attempt"; // { order, key }: pressing pay again for the same order gets the same one back
const refCookie = () => document.cookie.match(/(?:^|;\s*)ent_ref=([^;]+)/)?.[1]; // set when a visitor came by a referral or affiliate link
type Offer = { id: string; name: string; productName: string; price: number; offerPrice: number; discountBp: number | null; preTicked?: boolean };
type Loyalty = { available: number; value: number; tier?: { name: string } | null; ratio: { points: number; minor: number }; minRedeem: number };

export function Checkout({ store }: { store: StoreData }) {
	const cart = useCart();
	const [params, setParams] = useSearchParams();
	const form = useRef<HTMLFormElement>(null);
	const [error, setError] = useState<{ message: string; field?: string } | null>(null);
	const [busy, setBusy] = useState<string | null>(null);
	const [done, setDone] = useState<number | null>(null);
	const [pinNote, setPinNote] = useState("");
	const [referral, setReferral] = useState<string | null>(null);
	// The store backend prices the order (delivery, cash on delivery, GST, stock) and checks it again at payment.
	const [quote, setQuote] = useState<Order | null>(null);
	const [toConfirm, setToConfirm] = useState(false); // a COD order that waits for the buyer to confirm by email
	const [method, setMethod] = useState<"online" | "cod">("online");
	const [place, setPlace] = useState({ state: "", pincode: "" });
	const [code, setCode] = useState("");
	const [applied, setApplied] = useState<{ code: string; label: string } | null>(null);
	const [codeError, setCodeError] = useState("");
	const [linkedCode, setLinkedCode] = useState<string | null>(null); // from ?coupon=, applied once the cart is loaded
	const [remind, setRemind] = useState(false); // consent to cart reminders, off until ticked
	const [offers, setOffers] = useState<Offer[]>([]); // the owner's checkout offers (a bump: "add this for less")
	const [taken, setTaken] = useState<string[]>([]);
	const [loyalty, setLoyalty] = useState<Loyalty | null>(null); // the signed-in member's points, if the store has a loyalty programme
	const [usePoints, setUsePoints] = useState(false);

	const buy = params.get("buy");
	const single = buy ? lineProduct(store.products, lineId(store.products, buy)) : undefined;
	const items = single
		? [{ product: single, qty: Math.max(1, Math.min(99, Number(params.get("qty")) || 1)) }]
		: cart.lines.map(({ product, qty }) => ({ product, qty }));
	const total = items.reduce((s, i) => s + i.product.price * i.qty, 0);
	const fmt = (minor: number) => money(minor, store.currency);

	const buyer = () => {
		const v = (name: string) => (form.current?.elements.namedItem(name) as HTMLInputElement | null)?.value.trim() || undefined;
		return { email: v("email"), state: v("state"), city: v("city"), pincode: v("pincode") };
	};
	const cartItems = () => items.map((i) => ({ id: i.product.id, qty: i.qty, ...(i.product.type === "personalised" ? { personalisation: personalisation.get(i.product.id) } : {}) }));
	// What the store's growth tools need with a price or an order: the referral cookie, points to spend and offers taken. The member is the signed-in cookie, never sent from here.
	const growth = () => ({ ref: refCookie(), points: usePoints && loyalty ? loyalty.available : undefined, offers: taken.length ? taken : undefined });
	const priceFor = (coupon?: string): Promise<Order> => post("/api/cart", { items: cartItems(), coupon, buyer: buyer(), method: method === "cod" ? "cod" : undefined, ...growth() });
	async function applyCode(value = code) {
		setCodeError("");
		if (!value.trim()) return setApplied(null);
		const r = await priceFor(value).catch((): Order => ({ error: "Couldn't check that code. Try again." }));
		if (r.error) { setApplied(null); return setCodeError(r.error); }
		setApplied(r.coupon ?? null);
		setQuote(r);
	}
	// Price again when anything the total depends on changes.
	const cartKey = items.map((i) => `${i.product.id}:${i.qty}`).join(",");
	useEffect(() => {
		if (!items.length) return;
		if (linkedCode) { applyCode(linkedCode); setLinkedCode(null); return; }
		let stale = false;
		priceFor(applied?.code).then((r) => {
			if (stale) return;
			if (r.error && r.field === "coupon") { setApplied(null); return setCodeError(r.error); }
			setQuote(r.error ? null : r);
			setError(r.error ? { message: r.error, field: r.field } : (e) => (e?.field ? e : null));
			if (!r.error && !r.cod?.available) setMethod("online");
		}, () => { if (!stale) setQuote(null); });
		return () => { stale = true; };
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cartKey, linkedCode, applied?.code, method, place.state, place.pincode, taken.join(","), usePoints]);

	// Offers for this cart, and the signed-in member's points. Both are quiet when the store has none (or in a preview).
	useEffect(() => {
		if (!items.length || single) return;
		fetch(`/api/offers?placement=checkout&items=${encodeURIComponent(cartKey)}`).then((r) => (r.ok ? (r.json() as Promise<{ offers?: Offer[] }>) : { offers: [] })).then((r: { offers?: Offer[] }) => {
			setOffers(r.offers ?? []);
			setTaken((t) => t.filter((id) => r.offers?.some((o) => o.id === id)).concat((r.offers ?? []).filter((o) => o.preTicked && !t.includes(o.id)).map((o) => o.id)));
		}).catch(() => setOffers([]));
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cartKey]);
	useEffect(() => {
		if (!store.members?.accounts) return;
		fetch("/api/growth/me").then((r) => (r.ok ? (r.json() as Promise<{ loyalty?: Loyalty }>) : {})).then((r: { loyalty?: Loyalty }) => setLoyalty(r.loyalty && r.loyalty.available > 0 ? r.loyalty : null)).catch(() => {});
	}, [store.members?.accounts]);
	const payable = quote?.total ?? total;

	// Cart reminders (stores that send them answer /api/cart with reminders: true). Nothing is sent to the store until the
	// box is ticked; unticking it takes the consent back.
	function saveCart(consent = remind) {
		const email = form.current?.elements.namedItem("email") as HTMLInputElement | null;
		if (!quote?.reminders || single || !items.length || !email?.value || !email.validity.valid) return;
		post("/api/cart/save", { email: email.value.trim(), items: cartItems(), consent }).catch(() => {});
	}
	useEffect(() => {
		if (remind) saveCart();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [cartKey]);

	function finish(paid: boolean, number?: number, referralCode?: string | null) {
		setBusy(null);
		if (!paid) return setError({ message: "Payment wasn't completed. You can try again." });
		if (sessionStorage.getItem(PENDING) !== "buy") cart.clear();
		sessionStorage.removeItem(PENDING);
		sessionStorage.removeItem(ATTEMPT);
		personalisation.clear();
		setDone(number ?? 0);
		setReferral(referralCode ?? null);
		scrollTo(0, 0);
	}

	// Fill in last time's details, and finish a redirect-based payment (Cashfree and Stripe come back to /checkout?order_id=).
	useEffect(() => {
		try {
			const saved = JSON.parse(localStorage.getItem(DETAILS) || "{}");
			for (const [k, v] of Object.entries(saved)) {
				const el = form.current?.elements.namedItem(k);
				if (el && "value" in el && !el.value) el.value = String(v);
			}
			setPlace({ state: String(saved.state ?? ""), pincode: String(saved.pincode ?? "") });
		} catch { /* nothing saved */ }
		const shared = params.get("cart");
		if (shared) {
			cart.clear();
			for (const part of shared.split(",")) { const at = part.lastIndexOf(":"); const id = at > 0 ? part.slice(0, at) : part; const n = at > 0 ? part.slice(at + 1) : 1; if (lineProduct(store.products, id)) cart.add(id, Number(n) || 1, true); }
			setParams({}, { replace: true });
		}
		const linked = params.get("coupon");
		if (linked) { setCode(linked.toUpperCase()); setLinkedCode(linked); }
		const returned = params.get("order_id");
		if (returned) {
			setParams({}, { replace: true });
			setBusy("Confirming payment…");
			post("/api/verify", { orderId: returned }).then(({ paid, number, referralCode }) => finish(paid, number, referralCode), () => finish(false));
		}
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	async function checkPincode(pin: string) {
		setPinNote("");
		if (!/^[1-9]\d{5}$/.test(pin)) return;
		setPlace((p) => ({ ...p, pincode: pin }));
		const r: Order = await fetch(`/api/delivery?pin=${pin}`).then((res) => res.json() as Promise<Order>).catch(() => ({}));
		if (r.error || r.serviceable === undefined) return; // shipping not set up: say nothing
		setPinNote(r.serviceable ? `We deliver to ${r.city || "this pincode"}${r.cod ? ". Cash on delivery available." : "."}` : "We may not deliver to this pincode yet.");
		const city = form.current?.elements.namedItem("city") as HTMLInputElement | null;
		if (r.city && city && !city.value) city.value = String(r.city).toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
	}

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError(null);
		const { pay: _pay, ...customer } = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
		const { notes: _, ...remember } = customer;
		localStorage.setItem(DETAILS, JSON.stringify(remember));
		sessionStorage.setItem(PENDING, single ? "buy" : "cart");
		setBusy("Processing…");
		try {
			const body = { items: cartItems(), customer, coupon: applied?.code, method: method === "cod" ? "cod" : undefined, ...growth() };
			const order = JSON.stringify(body);
			const last = JSON.parse(sessionStorage.getItem(ATTEMPT) ?? "null") as { order: string; key: string } | null;
			const idempotencyKey = last?.order === order ? last.key : crypto.randomUUID();
			sessionStorage.setItem(ATTEMPT, JSON.stringify({ order, key: idempotencyKey }));
			const o = await post("/api/checkout", { ...body, idempotencyKey });
			if (o.field === "attempt") sessionStorage.removeItem(ATTEMPT);
			if (o.error) {
				setBusy(null);
				if (o.field === "coupon") { setApplied(null); setCodeError(o.error); return; }
				setError({ message: o.error, field: o.field });
				const el = o.field && form.current?.elements.namedItem(o.field);
				if (el instanceof HTMLElement) el.focus();
				return;
			}
			if (o.provider === "test") return finish(true, o.order.number); // test mode: a practice order, nothing to pay
			if (o.provider === "cod") { setToConfirm(!!o.confirm); return finish(true, o.order.number); } // placed: paid on delivery
			if (o.provider === "stripe") return location.assign(o.url); // Stripe's own page; it comes back with ?order_id=
			await load(o.sdk);
			const w = window as any;
			if (o.provider === "razorpay") {
				new w.Razorpay({
					key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: o.name, description: o.description, prefill: o.prefill,
					handler: (r: Order) => post("/api/verify", { orderId: r.razorpay_order_id, paymentId: r.razorpay_payment_id, signature: r.razorpay_signature })
						.then(({ paid, number, referralCode }) => finish(paid, number, referralCode), () => finish(false)),
					modal: { ondismiss: () => setBusy(null) },
				}).open();
			} else if (o.provider === "cashfree") {
				w.Cashfree({ mode: o.mode }).checkout({ paymentSessionId: o.paymentSessionId, redirectTarget: "_self" });
			}
		} catch {
			setBusy(null);
			setError({ message: "Something went wrong. Please try again." });
		}
	}

	// Some stores take part of a cash on delivery order online first.
	const advance: number = method === "cod" ? quote?.cod?.advance ?? 0 : 0;
	if (done) return (
		<div className="co"><section className="co-message"><h1>Thank you!</h1><p>{toConfirm ? "Check your email and confirm your order, or it will be cancelled." : "Your order is confirmed."} Your order number is <strong>#{done}</strong>. Keep it for any questions about your order.</p>
			{referral && <p className="co-referral">Share your code <strong>{referral}</strong> with friends: they get a discount on their first order, and you get a reward when they buy.</p>}
			<Link className="btn" to="/">Continue shopping</Link></section></div>
	);
	if (cart.ready && !items.length && !busy) return (
		<div className="co"><section className="co-message"><h1>Your cart is empty</h1><p>Add something you like, then come back here to check out.</p><Link className="btn" to="/">Continue shopping</Link></section></div>
	);

	// An external product is sold on its own site and a group is chosen from its page: neither can be paid for here.
	const stray = items.find((i) => i.product.type === "external" || i.product.type === "grouped")?.product;
	if (stray) {
		const href = stray.type === "external" ? safeHref(stray.externalUrl) : undefined;
		return <div className="co"><section className="co-message"><h1>{stray.name}</h1><p>{stray.type === "external" ? "This product is sold on another website." : "Choose the products you want from this group's page."}</p>{href ? <a className="btn" href={href} target="_blank" rel="noopener sponsored">{stray.buttonText || "Buy now"}</a> : <Link className="btn" to={`/products/${encodeURIComponent(stray.id)}`}>Choose products</Link>}</section></div>;
	}
	const invalid = (name: string) => (error?.field === name ? true : undefined);
	const clear = (name: string) => () => { if (error?.field === name) setError(null); };
	const field = (label: React.ReactNode, input: React.ReactNode, className = "") => <label className={`co-field ${className}`}><span>{label}</span>{input}</label>;
	return (
		<div className="co">
			<div className="co-grid">
				<section className="co-main">
					<h1>Checkout</h1>
					<form ref={form} id="co-form" className="co-form" onSubmit={submit}>
						<fieldset><legend>Contact</legend>
							{field("Full name", <input name="name" autoComplete="name" required minLength={2} maxLength={80} aria-invalid={invalid("name")} onInput={clear("name")} />)}
							<div className="co-row co-phone">
								{field("Country code", <select name="dial" autoComplete="tel-country-code" required aria-invalid={invalid("dial")}>{DIAL.map(([d, c]) => <option key={d} value={d}>{c} ({d})</option>)}</select>)}
								{field("Mobile number", <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[0-9 ]{6,16}" maxLength={16} aria-invalid={invalid("phone")} onInput={clear("phone")} />)}
							</div>
							{field("Email", <input name="email" type="email" autoComplete="email" required maxLength={120} aria-invalid={invalid("email")} onInput={clear("email")} onBlur={() => remind && saveCart()} />)}
							{quote?.reminders && !single && <label className="co-field"><span><input type="checkbox" checked={remind} onChange={(e) => { setRemind(e.target.checked); saveCart(e.target.checked); }} style={{ width: "auto", marginRight: ".5rem" }} />Email me a reminder if I don't finish my order</span></label>}
							{quote?.tax && field(<>GSTIN <small>(optional, for a business invoice)</small></>, <input name="gstin" maxLength={15} autoCapitalize="characters" aria-invalid={invalid("gstin")} onInput={clear("gstin")} />)}
						</fieldset>
						<fieldset><legend>Delivery address</legend>
							{field("Address", <textarea name="address" rows={3} autoComplete="street-address" required minLength={5} maxLength={300} placeholder="House or flat number, building, street, area" aria-invalid={invalid("address")} onInput={clear("address")} />)}
							{field(<>Landmark <small>(optional)</small></>, <input name="landmark" maxLength={100} placeholder="Near…" />)}
							<div className="co-row co-row-3">
								{field("Pincode", <input name="pincode" inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" maxLength={6} aria-invalid={invalid("pincode")} onInput={(e) => { clear("pincode")(); checkPincode(e.currentTarget.value.trim()); }} />)}
								{field("City", <input name="city" autoComplete="address-level2" required minLength={2} maxLength={60} aria-invalid={invalid("city")} onInput={clear("city")} />)}
								{field("State", <select name="state" autoComplete="address-level1" required defaultValue="" aria-invalid={invalid("state")} onChange={(e) => { const state = e.target.value; setPlace((p) => ({ ...p, state })); }}><option value="">Select</option>{STATES.map((s) => <option key={s}>{s}</option>)}</select>)}
							</div>
							<output className="co-hint" aria-live="polite">{pinNote}</output>
							<p className="co-hint">Country: India. We deliver within India only.</p>
						</fieldset>
						{quote?.cod && <fieldset><legend>Payment</legend>
							<label className="co-field"><input type="radio" name="pay" value="online" checked={method === "online"} onChange={() => setMethod("online")} style={{ width: "auto", marginRight: ".5rem" }} />Pay online now</label>
							<label className="co-field"><input type="radio" name="pay" value="cod" checked={method === "cod"} disabled={!quote.cod.available} onChange={() => setMethod("cod")} style={{ width: "auto", marginRight: ".5rem" }} />Cash on delivery{quote.cod.fee > 0 && ` (+${fmt(quote.cod.fee)})`}{quote.cod.advance > 0 && `, ${fmt(quote.cod.advance)} paid online first`}</label>
							{!quote.cod.available && <p className="co-hint">{quote.cod.reason}</p>}
						</fieldset>}
						<fieldset><legend>Order notes <small>(optional)</small></legend>
							{field(<span className="co-sr">Order notes</span>, <textarea name="notes" rows={3} maxLength={300} placeholder="Delivery instructions, a gift message…" />)}
						</fieldset>
					</form>
				</section>
				<aside className="co-summary" aria-label="Order summary">
					<h2>Order summary</h2>
					<ul className="co-lines">
						{items.map(({ product: p, qty }) => (
							<li key={p.id}>
								<img alt="" src={p.image} hidden={!p.image} />
								<span><b>{p.name}</b><small>Qty {qty}</small>{p.type === "personalised" && <PersonalisationBox product={p} onChange={() => setError(null)} />}</span>
								<span>{fmt(p.price * qty)}</span>
							</li>
						))}
						{/* An accepted offer's product is added by the store, so it shows in the quote and not in the cart. */}
						{(quote?.lines ?? []).filter((l: Order) => !items.some((i) => i.product.id === l.id)).map((l: Order) => (
							<li key={l.id}><span /><span><b>{l.name}</b><small>Qty {l.qty}</small></span><span>{fmt(l.amount)}</span></li>
						))}
					</ul>
					{offers.map((o) => (
						<label key={o.id} className="co-offer"><input type="checkbox" checked={taken.includes(o.id)} onChange={(e) => setTaken(e.target.checked ? [...taken, o.id] : taken.filter((x) => x !== o.id))} />
							<span><b>{o.name}</b>{" "}Add {o.productName}{store.baseCurrency ? "" : ` for ${fmt(o.offerPrice)}`}{!store.baseCurrency && o.offerPrice < o.price && <> <s>{fmt(o.price)}</s></>}</span></label>
					))}
					{loyalty && <label className="co-points"><input type="checkbox" checked={usePoints} onChange={(e) => setUsePoints(e.target.checked)} />
						<span>Use my {loyalty.available.toLocaleString("en-IN")} points{loyalty.tier ? ` (${loyalty.tier.name})` : ""}{!store.baseCurrency && <>, worth up to {fmt(loyalty.value)}</>}</span></label>}
					<form className="co-coupon" onSubmit={(e) => { e.preventDefault(); applyCode(); }}>
						<label htmlFor="co-code">Coupon or referral code</label>
						<div>
							<input id="co-code" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCodeError(""); }} autoCapitalize="characters" maxLength={30} aria-invalid={codeError ? true : undefined} aria-describedby="co-code-note" />
							{applied ? <button type="button" className="btn btn-ghost" onClick={() => { setApplied(null); setCode(""); }}>Remove</button> : <button className="btn btn-ghost" disabled={!code.trim()}>Apply</button>}
						</div>
						<output id="co-code-note" aria-live="polite" className={codeError ? "co-error" : "co-hint"}>{codeError || (applied ? `${applied.code}: ${applied.label}` : quote?.couponNote ?? "")}</output>
					</form>
					<Savings quote={quote} format={fmt} />
					{quote?.shipping > 0 && <p className="co-discount"><span>Delivery</span><span>{fmt(quote!.shipping)}</span></p>}
					{quote?.codFee > 0 && <p className="co-discount"><span>Cash on delivery fee</span><span>{fmt(quote!.codFee)}</span></p>}
					<p className="co-total"><span>Total</span><span>{fmt(payable)}</span></p>
					{quote?.tax && <p className="co-hint">Includes {fmt(quote.tax.included)} GST</p>}
					<button className="btn btn-block co-pay" form="co-form" disabled={!!busy || !items.length}>{busy ?? (advance ? `Pay ${fmt(advance)} now` : method === "cod" ? `Place order · ${fmt(payable)}` : `Pay ${fmt(payable)}`)}</button>
					<p className="co-error" role="alert">{error?.message}</p>
					<p className="co-hint">{advance ? `You'll pay the other ${fmt(payable - advance)} when your order arrives.` : method === "cod" ? "You'll pay when your order arrives." : "You'll pay on a secure page from our payment partner."}</p>
				</aside>
			</div>
		</div>
	);
}

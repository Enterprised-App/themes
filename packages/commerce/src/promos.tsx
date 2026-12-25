// The owner's on-site promotions (bars, banners, countdowns, free-shipping bars, popups that collect an email), from
// /api/promos. The store decides what shows where; this only draws it and remembers, in this browser, what the visitor
// closed (the platform counts shown, closed and clicked). Text is plain text; a link is used only if it is / or https://.
import { useEffect, useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router";
import { useCart } from "./cart";
import { money, type StoreData } from "./types";

type Promo = { id: string; kind: "banner" | "popup" | "slidein" | "bar" | "countdown" | "shippingbar"; frequency: "always" | "session" | "day" | "week"; content: { title: string; body?: string; cta?: string; url?: string; until?: number; freeShippingFrom?: number; capturePercent?: number } };
const HOLD = { day: 86400e3, week: 7 * 86400e3 };
const seenKey = (id: string) => `promo:${id}`;
const hidden = (p: Promo) => {
	try {
		if (p.frequency === "always") return false;
		if (p.frequency === "session") return sessionStorage.getItem(seenKey(p.id)) !== null;
		const at = Number(localStorage.getItem(seenKey(p.id)));
		return !!at && Date.now() - at < HOLD[p.frequency];
	} catch { return false; }
};
const remember = (p: Promo) => { try { (p.frequency === "session" ? sessionStorage : localStorage).setItem(seenKey(p.id), String(Date.now())); } catch { /* private mode */ } };
const event = (id: string, name: "shown" | "closed" | "clicked") => fetch(`/api/promos/${id}/event`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ event: name }) }).catch(() => {});
const href = (url?: string) => (url && /^(\/(?!\/)|https:\/\/)/.test(url) ? url : undefined);

function Countdown({ until }: { until: number }) {
	const [left, setLeft] = useState<number | null>(null);
	useEffect(() => { const tick = () => setLeft(Math.max(0, until - Math.floor(Date.now() / 1000))); tick(); const t = setInterval(tick, 1000); return () => clearInterval(t); }, [until]);
	if (left === null || left <= 0) return null;
	const d = Math.floor(left / 86400), h = Math.floor((left % 86400) / 3600), m = Math.floor((left % 3600) / 60), s = left % 60;
	return <span className="promo-time"> {d > 0 && `${d}d `}{String(h).padStart(2, "0")}:{String(m).padStart(2, "0")}:{String(s).padStart(2, "0")}</span>;
}

function Capture({ promo }: { promo: Promo }) {
	const [state, setState] = useState<{ code?: string; percent?: number; error?: string; busy?: boolean }>({});
	async function send(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setState({ busy: true });
		const email = new FormData(e.currentTarget).get("email");
		const r = await fetch(`/api/promos/${promo.id}/capture`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).then(async (res) => ({ ok: res.ok, data: (await res.json().catch(() => ({}))) as { code?: string; percent?: number; error?: string } })).catch(() => null);
		setState(r?.ok ? { code: r.data.code, percent: r.data.percent } : { error: r?.data.error ?? "Something went wrong. Please try again." });
	}
	if (state.code) return <p role="status">Your code is <strong>{state.code}</strong> ({state.percent}% off, for one order). <Link to={`/checkout?coupon=${encodeURIComponent(state.code)}`}>Use it at checkout</Link></p>;
	return (
		<form className="promo-capture" onSubmit={send}>
			<label>Your email<input name="email" type="email" required maxLength={254} autoComplete="email" /></label>
			<button type="submit" disabled={state.busy}>{state.busy ? "Sending…" : `Get ${promo.content.capturePercent}% off`}</button>
			{state.error && <p role="alert">{state.error}</p>}
		</form>
	);
}

export function Promos({ store }: { store: StoreData }) {
	const { pathname } = useLocation();
	const cart = useCart();
	const [promos, setPromos] = useState<Promo[]>([]);
	const [closed, setClosed] = useState<string[]>([]);
	const ready = cart.ready;
	useEffect(() => {
		if (!ready || /^\/(checkout|pay)(\/|$)/.test(pathname)) return setPromos([]);
		const visited = (() => { try { const v = localStorage.getItem("visited"); localStorage.setItem("visited", "1"); return v; } catch { return null; } })();
		const q = new URLSearchParams({ path: pathname, device: matchMedia("(max-width: 700px)").matches ? "mobile" : "desktop", ...(visited ? { visitor: "returning" } : { visitor: "new" }) });
		fetch(`/api/promos?${q}`).then((r) => (r.ok ? (r.json() as Promise<{ promos?: Promo[] }>) : { promos: [] })).then((r: { promos?: Promo[] }) => {
			const show = (r.promos ?? []).filter((p) => !hidden(p));
			setPromos(show);
			show.forEach((p) => { event(p.id, "shown"); if (p.frequency === "session") remember(p); });
		}).catch(() => setPromos([]));
		// The cart's size is not a reason to ask again: it is read when the page opens.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [pathname, ready]);

	const close = (p: Promo) => { remember(p); event(p.id, "closed"); setClosed([...closed, p.id]); };
	const shown = promos.filter((p) => !closed.includes(p.id));
	const strips = shown.filter((p) => ["banner", "bar", "countdown", "shippingbar"].includes(p.kind));
	const dialogs = shown.filter((p) => p.kind === "popup" || p.kind === "slidein").slice(0, 1);

	const cta = (p: Promo) => {
		const link = href(p.content.url), go = () => { event(p.id, "clicked"); remember(p); };
		if (!p.content.cta || !link) return null;
		return link.startsWith("/") ? <Link to={link} onClick={go}>{p.content.cta}</Link> : <a href={link} rel="noopener" onClick={go}>{p.content.cta}</a>;
	};
	const text = (p: Promo) => {
		const c = p.content;
		if (p.kind === "shippingbar" && c.freeShippingFrom) {
			const left = c.freeShippingFrom - cart.total;
			return <span>{left > 0 ? `Add ${money(left, store.currency)} more for free delivery.` : "You get free delivery."}</span>;
		}
		return <><strong>{c.title}</strong>{c.body && <> <span>{c.body}</span></>}{p.kind === "countdown" && c.until && <Countdown until={c.until} />} {cta(p)}</>;
	};
	return (
		<>
			{strips.map((p) => (
				<div key={p.id} className={`promo promo-${p.kind}`} role="region" aria-label="Offer">
					<p>{text(p)}</p>
					<button type="button" className="promo-close" aria-label="Close this offer" onClick={() => close(p)}>×</button>
				</div>
			))}
			{dialogs.map((p) => (
				<aside key={p.id} className={`promo promo-${p.kind}`} role="dialog" aria-label={p.content.title} onKeyDown={(e) => e.key === "Escape" && close(p)}>
					<button type="button" className="promo-close" aria-label="Close this offer" onClick={() => close(p)}>×</button>
					<h2>{p.content.title}</h2>
					{p.content.body && <p>{p.content.body}</p>}
					{p.content.capturePercent ? <Capture promo={p} /> : p.content.cta && href(p.content.url) ? <p>{cta(p)}</p> : null}
				</aside>
			))}
		</>
	);
}

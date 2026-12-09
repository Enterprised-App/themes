import { useStore } from "@enterprised/commerce";
import { homeMetaFor } from "@enterprised/commerce/leads";
import LeadsHome, { loader } from "@enterprised/commerce/leads/routes/home";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { theme } from "../theme";

export { loader };
export const meta = homeMetaFor(theme.name);

const tones = ["lime", "blue", "green", "orange", "lilac"];
const typed = ["Rewrite the renewal brief", "Summarise the Orchid Foods thread", "Draft a follow-up for Meera"];
const asks = [
	{ q: "Which deals could slip this month?", a: ["Orchid Foods: no reply in 9 days", "Brightline: a new approver was added", "Both are marked at risk with a next step"] },
	{ q: "Who is waiting on a reply?", a: ["Kabir asked about annual pricing on Monday", "Tara is waiting for the contract", "Two threads quiet for 3 days"] },
	{ q: "What did we promise Meera?", a: ["A revised quote by Thursday", "An intro to the onboarding lead", "Both are on tomorrow's list"] },
];
const results = [
	{ tone: "orange", title: "High value deals", text: "Deals with strong recent activity." },
	{ tone: "blue", title: "Stalled deals", text: "Opportunities with no activity in 7 days." },
	{ tone: "green", title: "Low engagement", text: "Reply rates falling on open deals." },
	{ tone: "lilac", title: "Accounts at risk", text: "Engagement dropping on key accounts." },
];

function useTyping(lines: string[]) {
	const [text, setText] = useState(lines[0]);
	useEffect(() => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let li = 0, ci = 0, del = false, t: ReturnType<typeof setTimeout>;
		const step = () => {
			const line = lines[li];
			if (!del) { ci++; setText(line.slice(0, ci)); if (ci === line.length) { del = true; t = setTimeout(step, 1800); return; } t = setTimeout(step, 70); }
			else { ci -= 2; if (ci <= 0) { ci = 0; del = false; li = (li + 1) % lines.length; setText(""); t = setTimeout(step, 350); return; } setText(line.slice(0, ci)); t = setTimeout(step, 28); }
		};
		setText(""); t = setTimeout(step, 600);
		return () => clearTimeout(t);
	}, [lines]);
	return text;
}

function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		if (typeof IntersectionObserver === "undefined") { el.classList.add("in"); return; }
		const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("in"); io.disconnect(); } }, { threshold: 0.15 });
		io.observe(el);
		return () => io.disconnect();
	}, []);
	return <div ref={ref} className={`nd-reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>{children}</div>;
}

const Arrow = () => <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 7h10M8 3l4 4-4 4" /></svg>;
const Search = ({ s = 24 }: { s?: number }) => <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M16.5 16.5L21 21" /></svg>;

function Hero() {
	const store = useStore();
	const text = useTyping(typed);
	return (
		<section className="nd-hero">
			<p className="nd-display" aria-hidden="true">{store.tagline}</p>
			<p className="nd-body">{store.intro}</p>
			<a className="nd-btn" href="#quote">{store.leads?.cta ?? "Get started"} <Arrow /></a>
			<div className="nd-blue">
				<div className="nd-dots" aria-hidden="true" />
				<div className="nd-ask" aria-label="Product preview">
					<div className="nd-q"><Search /><span>{text}<i className="nd-caret" /></span></div>
					<div className="nd-chips">
						<div className="nd-file"><div className="nd-th tone-lime nd-ppat" /><div><b>Renewal Notes</b><small>Shared doc</small></div></div>
						<div className="nd-file"><div className="nd-th tone-green nd-xpat" /><div><b>Pricing Sheet</b><small>Spreadsheet</small></div></div>
					</div>
					<div className="nd-foot"><span className="nd-addf">+ Add files</span><span className="nd-send" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 19V5M6 11l6-6 6 6" /></svg></span></div>
				</div>
			</div>
		</section>
	);
}

function Features() {
	const store = useStore();
	const items = store.leads?.services ?? [];
	const ref = useRef<HTMLDivElement>(null);
	const [i, setI] = useState(0);
	useEffect(() => {
		const el = ref.current;
		if (!el) return;
		const on = () => { const max = el.scrollWidth - el.clientWidth; setI(max <= 0 ? 0 : Math.round((el.scrollLeft / max) * (items.length - 1))); };
		on();
		el.addEventListener("scroll", on, { passive: true });
		let down = false, x0 = 0, s0 = 0;
		const md = (e: MouseEvent) => { down = true; x0 = e.pageX; s0 = el.scrollLeft; };
		const mm = (e: MouseEvent) => { if (!down) return; el.classList.add("drag"); el.scrollLeft = s0 - (e.pageX - x0); };
		const mu = () => { down = false; el.classList.remove("drag"); };
		el.addEventListener("mousedown", md); window.addEventListener("mousemove", mm); window.addEventListener("mouseup", mu);
		return () => { el.removeEventListener("scroll", on); el.removeEventListener("mousedown", md); window.removeEventListener("mousemove", mm); window.removeEventListener("mouseup", mu); };
	}, [items.length]);
	const go = (n: number) => { const el = ref.current; if (el) el.scrollTo({ left: ((el.scrollWidth - el.clientWidth) * n) / Math.max(1, items.length - 1), behavior: "smooth" }); };
	if (!items.length) return null;
	return (
		<section className="nd-sec" id="features">
			<span className="nd-mono nd-eyebrow">Everything in sync</span>
			<Reveal><h2 className="nd-h2">{store.highlights?.[0]?.title ?? store.name}, with clear next steps built in</h2></Reveal>
			<div className="nd-carousel" ref={ref} tabIndex={0} role="region" aria-label="Features">
				{items.map((s, k) => (
					<article className="nd-fcard" key={s.slug}>
						<div className={`nd-top tone-${tones[k % tones.length]} nd-xpat`} />
						<div className="nd-in"><h3>{s.name}</h3><p>{s.text}</p></div>
					</article>
				))}
			</div>
			<div className="nd-dotnav" role="group" aria-label="Feature cards">{items.map((s, k) => <button key={s.slug} type="button" aria-label={`Show ${s.name}`} aria-current={k === i} onClick={() => go(k)} />)}</div>
		</section>
	);
}

function Chart() {
	return (
		<svg viewBox="0 0 400 190" aria-label="Forecast chart" role="img">
			<g stroke="#eee"><path d="M0 180h400" /><path d="M120 0v180M240 0v180" strokeDasharray="2 4" /></g>
			<path className="nd-draw" d="M0 150C30 100 40 70 80 70S130 170 170 160S220 20 270 20S330 150 400 150" fill="none" stroke="#9ce586" strokeWidth="2" />
			<path className="nd-draw" d="M0 170C20 80 50 50 80 60S140 150 190 150S250 100 300 40S340 20 400 60" fill="none" stroke="#8ccaff" strokeWidth="2" style={{ transitionDelay: "0.3s" }} />
		</svg>
	);
}

function Rows() {
	const store = useStore();
	const h = store.highlights ?? [];
	const [n, setN] = useState(0);
	const stage = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const el = stage.current;
		if (!el || typeof IntersectionObserver === "undefined") return el?.classList.add("seen");
		const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add("seen"); io.disconnect(); } }, { threshold: 0.3 });
		io.observe(el);
		return () => io.disconnect();
	}, []);
	if (h.length < 3) return null;
	return (
		<section className="nd-rows" aria-label="How it works">
			<div className="nd-row">
				<div className="nd-txt"><h3>{h[0].title}</h3><p>{h[0].text}</p></div>
				<div className="nd-stage"><div className="nd-mock nd-askc">
					<div className="nd-mock-in"><Search s={14} /><span>{asks[n].q}</span><span className="nd-kbd nd-mono">⌘K</span></div>
					<div className="nd-pills" role="group" aria-label="Sample questions">{asks.map((a, k) => <button type="button" key={a.q} className="nd-pill" aria-pressed={n === k} onClick={() => setN(k)}>{a.q}</button>)}</div>
					<div key={n} className="nd-ans" role="status">{asks[n].a.map((l) => <div key={l}><i />{l}</div>)}</div>
				</div></div>
			</div>
			<div className="nd-row">
				<div className="nd-txt"><h3>{h[1].title}</h3><p>{h[1].text}</p></div>
				<div className="nd-stage" ref={stage}><div>
					<div className="nd-mock nd-fc"><span>Forecast</span><Chart /><div className="nd-legend"><span><i style={{ background: "#9ce586" }} />In progress</span><span><i style={{ background: "#8ccaff" }} />New</span></div></div>
					<div className="nd-moved"><i><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M5 12l5 5L20 7" /></svg></i>5 deals moved to closing</div>
				</div></div>
			</div>
			<div className="nd-row">
				<div className="nd-txt"><h3>{h[2].title}</h3><p>{h[2].text}</p></div>
				<div className="nd-stage"><div className="nd-mock">
					<div className="nd-mock-in"><Search s={14} /><span>Deals likely to close this month</span><span className="nd-kbd nd-mono">⌘K</span></div>
					<div style={{ padding: "8px 0" }}>{results.map((x) => <div className="nd-res" key={x.title}><span className={`nd-ic tone-${x.tone}`} /><span><b>{x.title}</b><small>{x.text}</small></span></div>)}</div>
				</div></div>
			</div>
		</section>
	);
}

function Journey() {
	const store = useStore();
	return (
		<section className="nd-journey">
			<Reveal className="nd-fan">
				<div className="a"><svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="130" fill="#5a5c5b" /><circle cx="35" cy="95" r="26" fill="#d6c2b3" /><rect y="100" width="100" height="30" fill="#8a7a74" /></svg></div>
				<div className="b"><svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="130" fill="#14181a" /><path d="M10 130c3-30 22-42 40-42s37 12 40 42z" fill="#2c3438" /><path d="M36 92l14 18 14-18z" fill="#f3efe8" /><ellipse cx="50" cy="62" rx="16" ry="20" fill="#e0b394" /><path d="M32 60c0-26 12-32 18-32s18 6 18 32c-4-12-10-16-18-16s-14 4-18 16z" fill="#1c1513" /></svg></div>
				<div className="c"><svg viewBox="0 0 100 130" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="100" height="130" fill="#bdb4a8" /><rect y="90" width="100" height="40" fill="#8b7459" /><circle cx="52" cy="48" r="17" fill="#e3b898" /><path d="M30 130c2-26 12-40 24-40s22 14 24 40z" fill="#e7dcc8" /></svg></div>
			</Reveal>
			<Reveal className="nd-jt">
				<span className="nd-mono">Our journey</span>
				<h2 className="nd-h2">This is {store.name}. {store.tagline}.</h2>
				<p className="nd-body">{store.intro}</p>
				<Link to="/pages/about" className="nd-btn">About us <Arrow /></Link>
			</Reveal>
		</section>
	);
}

export default function Home() {
	return (
		<>
			<Hero />
			<Features />
			<Rows />
			<Journey />
			<LeadsHome />
		</>
	);
}

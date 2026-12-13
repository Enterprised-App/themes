import type { ReactNode } from "react";
import { Link } from "react-router";
import { Reveal, Rule } from "./animate";

export function Arrow({ className = "size-3.5" }: { className?: string }) {
	return (
		<svg viewBox="0 0 24 24" className={`${className} transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			<path d="M5 12h14m-6-6 6 6-6 6" />
		</svg>
	);
}

export const pill = "group inline-flex h-11 items-center gap-3 rounded-full border border-bone/30 px-5 text-[14px] font-medium text-bone transition-colors duration-500 hover:border-bone hover:bg-bone hover:text-night md:h-12 md:px-6";

/** The rounded outline button with an arrow. */
export function Pill({ to, children, className = "" }: { to: string; children: ReactNode; className?: string }) {
	const external = /^(https?:|mailto:|tel:)/.test(to);
	const inner = <>{children}<Arrow /></>;
	return external ? <a href={to} className={`${pill} ${className}`}>{inner}</a> : <Link to={to} className={`${pill} ${className}`}>{inner}</Link>;
}

/** A row across the frame: a label on the left, a note on the right, a hairline under it. */
export function RowHead({ label, note }: { label: string; note?: string }) {
	return (
		<div className="relative">
			<div className="cell flex items-center justify-between gap-6 py-7 md:py-9">
				<Reveal delay={0.3} y={12}><p className="text-strong">{label}</p></Reveal>
				{note && <Reveal delay={0.42} y={12}><p className="text-body">{note}</p></Reveal>}
			</div>
			<Rule className="absolute inset-x-0 bottom-0" />
		</div>
	);
}

/** A two-line display heading: the first part upright, the last word or words in italics. */
export function splitTitle(text: string): [string, string] {
	const words = text.trim().split(/\s+/);
	if (words.length < 2) return [text, ""];
	const cut = Math.ceil(words.length / 2);
	return [words.slice(0, cut).join(" "), words.slice(cut).join(" ")];
}

export function meta(title: string, description: string) {
	return [{ title }, { name: "description", content: description }];
}

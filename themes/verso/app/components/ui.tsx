import type { ReactNode } from "react";
import { Link } from "react-router";
import { Roll } from "./animate";

const base = "group inline-flex h-[42px] items-center justify-center px-5 text-[13px] font-semibold tracking-[-0.02em] uppercase transition-colors duration-300 md:h-[46px] md:px-6 md:text-[14px]";
const looks = {
	dark: "bg-ink text-paper hover:bg-[#222]",
	light: "bg-paper text-ink hover:bg-mist",
	outline: "border border-paper text-paper hover:bg-paper hover:text-ink",
	outlineDark: "border border-ink text-ink hover:bg-ink hover:text-paper",
};
export type Look = keyof typeof looks;
export const buttonClass = (look: Look = "dark") => `${base} ${looks[look]}`;

/** A square, uppercase button whose letters roll on hover. */
export function Button({ to, children, look = "dark", className = "" }: { to: string; children: string; look?: Look; className?: string }) {
	const external = /^(https?:|mailto:|tel:)/.test(to);
	const cls = `${buttonClass(look)} ${className}`;
	return external ? <a href={to} className={cls}><Roll text={children} /></a> : <Link to={to} className={cls}><Roll text={children} /></Link>;
}

export function Arrow({ left = false, className = "size-4" }: { left?: boolean; className?: string }) {
	return (
		<svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
			{left ? <path d="M19 12H5m6-6-6 6 6 6" /> : <path d="M5 12h14m-6-6 6 6-6 6" />}
		</svg>
	);
}

/** A small uppercase label above a big heading. */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
	return <p className={`text-label ${className}`}>{children}</p>;
}

/** A font size that keeps a giant one-line name inside the screen width. */
export const fit = (text: string, max = 17.5) => ({ fontSize: `min(${max}vw, ${(196 / Math.max(text.length, 1)).toFixed(2)}vw)` });

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

export function meta(title: string, description: string) {
	return [{ title }, { name: "description", content: description }];
}

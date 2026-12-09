import type { ReactNode } from "react";
import { Link } from "react-router";

export function Arrow() {
	return (
		<svg
			viewBox="0 0 24 24"
			className="size-3.5 transition-transform duration-300 group-hover:rotate-45"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M6 18 13.1 10.9M8.25 6H18v9.75Z" />
		</svg>
	);
}

export const pill =
	"group inline-flex h-[50px] items-center justify-center gap-3.5 rounded-full border px-6 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-300";
export const pillDark = `${pill} border-ink bg-ink text-paper hover:border-accent hover:bg-accent`;

export function Button({
	to,
	children,
	outline,
}: {
	to: string;
	children: ReactNode;
	outline?: boolean;
}) {
	return (
		<Link
			to={to}
			className={
				outline
					? `${pill} border-ink hover:border-accent hover:bg-accent hover:text-paper`
					: pillDark
			}
		>
			{children}
			<Arrow />
		</Link>
	);
}

export const underline =
	"text-[15px] font-medium tracking-[-0.01em] underline underline-offset-4 transition-colors duration-250 hover:text-accent";

/** A hairline with a small label and a value under it. */
export function Fact({ label, children }: { label: string; children: ReactNode }) {
	return (
		<div className="border-t border-line pt-2">
			<p className="text-label">{label}</p>
			<div className="text-value mt-2">{children}</div>
		</div>
	);
}

export function meta(title: string, description: string) {
	return [{ title }, { name: "description", content: description }];
}

import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { Reveal, Words } from "./animate";

const variants = {
	primary: "bg-brand text-white shadow-[0_10px_24px_-12px_#0a4132] hover:bg-brand-dark",
	light: "bg-white text-ink shadow-[0_10px_24px_-12px_#0004] hover:bg-cream",
	glass: "bg-white/12 text-white hover:bg-white/22",
	outline: "border border-line bg-white text-ink hover:bg-cream",
};
export type Variant = keyof typeof variants;

export const buttonClass = (variant: Variant = "primary") =>
	`inline-flex h-[47px] items-center justify-center gap-2 rounded-full px-6 text-[15px] font-medium transition-colors duration-200 ${variants[variant]}`;

export function Button({
	to,
	children,
	variant = "primary",
	className = "",
}: {
	to: string;
	children: ReactNode;
	variant?: Variant;
	className?: string;
}) {
	return (
		<Link to={to} className={`${buttonClass(variant)} ${className}`}>
			{children}
		</Link>
	);
}

export function Eyebrow({ children, className = "text-muted" }: { children: ReactNode; className?: string }) {
	return <p className={`text-xs font-semibold tracking-[0.08em] uppercase ${className}`}>{children}</p>;
}

const tones = { mint: "bg-mint", lime: "bg-lime", coral: "bg-coral", amber: "bg-amber", teal: "bg-teal" };
export type Tone = keyof typeof tones;

/** Small coloured icon square with an optional label. */
export function Tag({ icon: Icon, tone = "mint", children }: { icon: LucideIcon; tone?: Tone; children?: ReactNode }) {
	return (
		<span className="inline-flex items-center gap-2 text-sm font-medium">
			<span className={`grid size-6 place-items-center rounded-[7px] text-ink ${tones[tone]}`}>
				<Icon className="size-3.5" />
			</span>
			{children}
		</span>
	);
}

/** Centred eyebrow + heading + lead used above most sections. */
export function SectionHeading({
	eyebrow,
	title,
	lead,
	as = "h2",
}: {
	eyebrow?: string;
	title: string;
	lead?: string;
	as?: "h1" | "h2";
}) {
	return (
		<div className="mx-auto max-w-[720px] text-center">
			{eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
			<Words as={as} text={title} className="text-h2 mt-4" />
			{lead && (
				<Reveal delay={0.15}>
					<p className="text-lead mx-auto mt-4 max-w-[520px]">{lead}</p>
				</Reveal>
			)}
		</div>
	);
}

/** Gradient hero panel for inner pages. */
export function PageHero({
	eyebrow,
	title,
	lead,
	children,
}: {
	eyebrow: string;
	title: string;
	lead: string;
	children?: ReactNode;
}) {
	return (
		<section className="panel bg-hero mt-4 px-5 py-16 text-center text-white lg:py-24">
			<Eyebrow className="text-white/80">{eyebrow}</Eyebrow>
			<Words as="h1" text={title} className="text-hero mx-auto mt-5 max-w-[680px]" />
			<Reveal delay={0.25}>
				<p className="mx-auto mt-5 max-w-[540px] text-base leading-[1.55] text-white/90 md:text-lg">{lead}</p>
			</Reveal>
			{children && (
				<Reveal delay={0.4} className="mt-7 flex flex-wrap justify-center gap-3">
					{children}
				</Reveal>
			)}
		</section>
	);
}

/** White "app window" used for the product mock-ups. */
export function MockCard({
	title,
	subtitle,
	icon: Icon,
	children,
	step,
	caption,
	className = "",
}: {
	title: string;
	subtitle: string;
	icon: LucideIcon;
	children: ReactNode;
	/** 1-4: how many progress bars are filled. */
	step?: number;
	caption?: string;
	className?: string;
}) {
	return (
		<div className={`w-full max-w-[360px] rounded-[18px] bg-white p-4 text-left text-ink shadow-[0_16px_40px_-12px_#0c1f184d] ${className}`}>
			<div className="flex items-center gap-2.5">
				<span className="grid size-8 place-items-center rounded-lg bg-cream">
					<Icon className="size-4" />
				</span>
				<div className="min-w-0 flex-1">
					<p className="truncate text-[13px] font-semibold">{title}</p>
					<p className="truncate text-[11px] text-muted">{subtitle}</p>
				</div>
				<span className="flex items-center gap-1.5 rounded-full border border-line px-2 py-0.5 text-[11px]">
					<span className="size-1.5 rounded-full bg-teal" />
					Live
				</span>
			</div>
			<div className="mt-3">{children}</div>
			{step !== undefined && (
				<div className="mt-3">
					<div className="grid grid-cols-4 gap-1.5">
						{[1, 2, 3, 4].map((i) => (
							<span key={i} className={`h-0.5 rounded-full ${i <= step ? "bg-ink" : "bg-line"}`} />
						))}
					</div>
					{caption && <p className="mt-2 text-[11px] text-muted">{caption}</p>}
				</div>
			)}
		</div>
	);
}

export function meta(title: string, description: string) {
	return [{ title }, { name: "description", content: description }];
}

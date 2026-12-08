import { Check, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MockCard } from "../ui";

/** Index that auto-advances while the ref'd element is on screen. Selecting restarts the timer. */
export function useCycle<T extends Element = HTMLDivElement>(count: number, ms: number) {
	const ref = useRef<T>(null);
	const inView = useInView(ref, { amount: 0.3 });
	const reduced = useReducedMotion();
	const [index, setIndex] = useState(0);
	const running = inView && !reduced;
	useEffect(() => {
		if (!running) return;
		const t = setTimeout(() => setIndex((index + 1) % count), ms);
		return () => clearTimeout(t);
	}, [index, running, count, ms]);
	return { ref, index, setIndex, running };
}

export type MockDef = {
	icon: LucideIcon;
	title: string;
	subtitle: string;
	/** Four [caption, screen] pairs. */
	steps: [string, ReactNode][];
};

/** A MockCard that plays through its four screens. */
export function Mock({ def, className }: { def: MockDef; className?: string }) {
	const { ref, index } = useCycle(def.steps.length, 2600);
	const [caption, screen] = def.steps[index];
	return (
		<div ref={ref} className={`flex w-full min-w-0 justify-center ${className ?? ""}`}>
			<MockCard
				icon={def.icon}
				title={def.title}
				subtitle={def.subtitle}
				step={index + 1}
				caption={`Step ${index + 1} of 4 · ${caption}`}
			>
				<div className="h-[232px] overflow-hidden">
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={index}
							initial="hidden"
							animate="shown"
							exit={{ opacity: 0, transition: { duration: 0.15 } }}
							variants={{ shown: { transition: { staggerChildren: 0.09 } } }}
							className="grid grid-cols-1 gap-1.5"
						>
							{screen}
						</motion.div>
					</AnimatePresence>
				</div>
			</MockCard>
		</div>
	);
}

export function Item({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<motion.div
			className={`min-w-0 ${className}`}
			variants={{ hidden: { opacity: 0, y: 8 }, shown: { opacity: 1, y: 0 } }}
		>
			{children}
		</motion.div>
	);
}

export const Head = ({ title, aside }: { title: string; aside?: ReactNode }) => (
	<Item className="flex items-center justify-between gap-2 pb-0.5">
		<span className="truncate text-xs font-semibold">{title}</span>
		<span className="shrink-0 text-[11px] text-muted">{aside}</span>
	</Item>
);

const avatarTones = ["bg-mint", "bg-amber", "bg-lime", "bg-coral"];

/** Monogram avatar. */
export function Avatar({ name, className = "size-7 text-[10px]" }: { name: string; className?: string }) {
	const initials = name
		.split(" ")
		.map((w) => w[0])
		.slice(0, 2)
		.join("");
	return (
		<span
			className={`grid shrink-0 place-items-center rounded-full font-semibold text-ink ${avatarTones[name.charCodeAt(0) % 4]} ${className}`}
		>
			{initials}
		</span>
	);
}

const pills = {
	plain: "border-line bg-white text-ink",
	good: "border-transparent bg-mint/30 text-brand-dark",
	warn: "border-transparent bg-amber/35 text-ink",
	bad: "border-transparent bg-coral/25 text-ink",
	solid: "border-transparent bg-brand text-white",
};

export const Pill = ({ children, tone = "plain" }: { children: ReactNode; tone?: keyof typeof pills }) => (
	<span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap ${pills[tone]}`}>
		{children}
	</span>
);

export function Row({
	icon: Icon,
	avatar,
	title,
	sub,
	aside,
	active,
}: {
	icon?: LucideIcon;
	avatar?: string;
	title: string;
	sub?: string;
	aside?: ReactNode;
	active?: boolean;
}) {
	return (
		<Item
			className={`flex items-center gap-2.5 rounded-[10px] border px-2.5 py-1.5 ${active ? "border-teal bg-mint/15" : "border-line"}`}
		>
			{avatar && <Avatar name={avatar} />}
			{Icon && (
				<span className="grid size-7 shrink-0 place-items-center rounded-lg bg-cream">
					<Icon className="size-3.5" />
				</span>
			)}
			<div className="min-w-0 flex-1">
				<p className="truncate text-xs font-medium">{title}</p>
				{sub && <p className="truncate text-[10.5px] text-muted">{sub}</p>}
			</div>
			{aside}
		</Item>
	);
}

export const Figures = ({ items }: { items: [string, string, string?][] }) => (
	<Item className="grid grid-cols-3 gap-1.5">
		{items.map(([label, value, note]) => (
			<div key={label} className="min-w-0 rounded-[10px] bg-cream px-2 py-1.5">
				<p className="truncate text-[9.5px] font-semibold tracking-wide text-muted uppercase">{label}</p>
				<p className="truncate font-display text-lg leading-tight font-semibold">{value}</p>
				{note && <p className="truncate text-[9.5px] text-teal">{note}</p>}
			</div>
		))}
	</Item>
);

export const Note = ({ children, icon: Icon = Check }: { children: ReactNode; icon?: LucideIcon }) => (
	<Item className="flex items-center gap-2 rounded-[10px] bg-mint/20 px-2.5 py-2 text-[11px] font-medium">
		<Icon className="size-3.5 shrink-0 text-brand" />
		<span className="min-w-0">{children}</span>
	</Item>
);

export const Bubble = ({ children }: { children: ReactNode }) => (
	<Item className="rounded-[10px] border border-line px-3 py-2 text-[12.5px] leading-snug">{children}</Item>
);

export const Bars = ({ data, height = 64 }: { data: [string, number][]; height?: number }) => (
	<Item className="flex items-end gap-1.5 pt-1">
		{data.map(([label, v], i) => (
			<div key={i} className="flex min-w-0 flex-1 flex-col items-center gap-1">
				<div className="flex w-full items-end" style={{ height }}>
					<motion.span
						className="bg-accent block w-full rounded-[4px]"
						initial={{ height: 0 }}
						animate={{ height: `${v}%` }}
						transition={{ delay: 0.15 + i * 0.05, duration: 0.6 }}
					/>
				</div>
				{label && <span className="truncate text-[9.5px] text-muted">{label}</span>}
			</div>
		))}
	</Item>
);

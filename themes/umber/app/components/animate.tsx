// Motion for Umber. The source uses soft 12–16px fade-ups in cascades (.1s → .66s) on a long ease;
// on top of that each kind of element has its own effect: the hero title sharpens out of a blur word by word,
// page titles fade in letter by letter, hairlines draw across, pictures open upwards, and the closing line slides in from both sides.
import { animate, motion, useInView, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/** The source's easing: a long, soft settle. */
export const ease = [0.16, 1, 0.3, 1] as const;
/** The source's cascade: the delays it gives one element after another in a section. */
export const cascade = [0.1, 0.3, 0.42, 0.54, 0.66];
const seen = { once: true, amount: 0.15 } as const;

/** Fades up a little, once, when the page loads. */
export function Fade({ children, className, delay = 0, y = 12 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
	return <motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 1, ease }}>{children}</motion.div>;
}

/** Fades up a little the first time it scrolls into view. */
export function Reveal({ children, className, delay = 0, y = 16 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
	return <motion.div className={className} initial={{ opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }} viewport={seen} transition={{ delay, duration: 1, ease }}>{children}</motion.div>;
}

type Part = { text: string; italic?: boolean; className?: string };

/**
 * A display title, one line per part. "words": each word rises and sharpens out of a blur.
 * "chars": letters fade in one after another. Plays on load (`onLoad`) or when scrolled into view.
 */
export function Title({ parts, mode = "words", onLoad = false, delay = 0 }: { parts: Part[]; mode?: "words" | "chars"; onLoad?: boolean; delay?: number }) {
	const step = mode === "words" ? 0.09 : 0.022;
	const hidden = mode === "words" ? { opacity: 0, y: "0.18em", filter: "blur(12px)" } : { opacity: 0, filter: "blur(4px)" };
	const shown = { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: mode === "words" ? 1.2 : 0.8, ease } };
	const play = onLoad ? { animate: "shown" } : { whileInView: "shown", viewport: { once: true, amount: 0.4 } };
	return (
		<>
			<span className="sr-only">{parts.map((p) => p.text).join(" ")}</span>
			<motion.span aria-hidden="true" className="block" initial="hidden" {...play} transition={{ staggerChildren: step, delayChildren: delay }}>
				{parts.filter((p) => p.text).map((p, k) => (
					<span key={k} className={`block ${p.italic ? "italic" : ""} ${p.className ?? ""}`}>
						{(mode === "words" ? p.text.split(" ") : [...p.text]).map((t, i, all) => (
							<motion.span key={i} className="inline-block whitespace-pre" variants={{ hidden, shown }}>
								{t}{mode === "words" && i < all.length - 1 ? " " : ""}
							</motion.span>
						))}
					</span>
				))}
			</motion.span>
		</>
	);
}

/** One line that slides in from the side as it comes into view. */
export function Slide({ children, from, className = "", delay = 0 }: { children: ReactNode; from: "left" | "right"; className?: string; delay?: number }) {
	return (
		<motion.span className={`block ${className}`} initial={{ opacity: 0, x: from === "left" ? -90 : 90 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ delay, duration: 1.3, ease }}>
			{children}
		</motion.span>
	);
}

/** A paragraph whose words come up from faint, left to right, the first time it is read. */
export function TypeOn({ text, className }: { text: string; className?: string }) {
	const words = text.split(" ");
	// *Words between asterisks* are set in italics.
	let inside = false;
	const italic = words.map((w) => {
		if (w.startsWith("*")) inside = true;
		const on = inside;
		if (w.length > 1 && w.endsWith("*")) inside = false;
		return on;
	});
	return (
		<p className={className}>
			<span className="sr-only">{text.replace(/\*/g, "")}</span>
			<motion.span aria-hidden="true" initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }} transition={{ staggerChildren: 0.028 }}>
				{words.map((w, i) => (
					<motion.span key={i} variants={{ hidden: { opacity: 0.12 }, shown: { opacity: 1, transition: { duration: 0.5 } } }} className={italic[i] ? "italic" : ""}>
						{w.replace(/\*/g, "")}{" "}
					</motion.span>
				))}
			</motion.span>
		</p>
	);
}

/** A hairline that draws itself across from the left. */
export function Rule({ className = "", delay = 0 }: { className?: string; delay?: number }) {
	return <motion.span aria-hidden="true" className={`block h-px origin-left bg-rule ${className}`} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay, duration: 1.4, ease }} />;
}

/** A picture that opens upwards from its bottom edge while settling from a slight zoom. */
export function Clip({ src, alt, className = "", delay = 0 }: { src: string; alt: string; className?: string; delay?: number }) {
	// The wrapper is what gets watched: a fully clipped element never counts as visible.
	return (
		<motion.div className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.2 }}>
			<motion.div className="size-full overflow-hidden" variants={{ hidden: { clipPath: "inset(100% 0% 0% 0%)" }, shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { delay, duration: 1.3, ease } } }}>
				<motion.img src={src} alt={alt} loading="lazy" decoding="async" className="size-full object-cover" variants={{ hidden: { scale: 1.18 }, shown: { scale: 1, transition: { delay, duration: 1.8, ease } } }} />
			</motion.div>
		</motion.div>
	);
}

/** A number that counts up from zero when it comes into view. Text that is not a number shows as it is. */
export function CountUp({ value, className, delay = 0 }: { value: string; className?: string; delay?: number }) {
	const ref = useRef<HTMLSpanElement>(null);
	const inView = useInView(ref, { once: true, amount: 0.6 });
	const n = Number.parseInt(value, 10);
	const pad = /^0\d/.test(value) ? value.match(/^\d+/)![0].length : 0;
	const suffix = Number.isNaN(n) ? "" : value.replace(/^\d+/, "");
	const mv = useMotionValue(0);
	const text = useTransform(mv, (v) => String(Math.round(v)).padStart(pad, "0") + suffix);
	useEffect(() => {
		if (inView && !Number.isNaN(n)) animate(mv, n, { duration: 1.8, delay, ease });
	}, [inView, n, mv, delay]);
	if (Number.isNaN(n)) return <span className={className}>{value}</span>;
	return <motion.span ref={ref} className={className}>{text}</motion.span>;
}

/** A picture uncovered by a pale panel that slides up and away. */
export function Wipe({ children, className = "" }: { children: ReactNode; className?: string }) {
	return (
		<div className={`relative overflow-hidden ${className}`}>
			<motion.div initial={{ scale: 1.15 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.6, ease }} className="size-full">{children}</motion.div>
			<motion.div aria-hidden="true" className="absolute inset-0 origin-top bg-bone" initial={{ scaleY: 1 }} whileInView={{ scaleY: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 1.1, ease }} />
		</div>
	);
}

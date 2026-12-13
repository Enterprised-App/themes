// Motion for Verso. Each kind of element has its own effect, taken from the source template:
// text blocks spring up, headings rise word by word, pictures settle from a zoom, cards flip up in 3D,
// and a few things are tied to the scroll position (parallax, converging headline, word highlight).
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useEffect, useRef, type ReactNode } from "react";

/** The source's springs. */
export const spring = { type: "spring", stiffness: 150, damping: 30, mass: 1 } as const;
export const soft = { type: "spring", stiffness: 100, damping: 30, mass: 1 } as const;
export const snappy = { type: "spring", stiffness: 200, damping: 30, mass: 1 } as const;
export const ease = [0.22, 1, 0.36, 1] as const;
const once = { once: true, amount: 0.35 } as const;

/** Rises into place once, when the page loads. Only for the top of a page. */
export function Rise({ children, className, delay = 0, y = 80 }: { children: ReactNode; className?: string; delay?: number; y?: number }) {
	return (
		<motion.div className={className} initial={{ opacity: 0, y }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay }}>
			{children}
		</motion.div>
	);
}

/** A block of text that springs up 40px the first time it comes into view. Stagger siblings with `delay`. */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
	return (
		<motion.div className={className} initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={once} transition={{ ...spring, delay }}>
			{children}
		</motion.div>
	);
}

/** A heading whose words rise one after another. The words keep the heading's own wrapping. */
export function Words({ text, as: Tag = "h2", className, delay = 0 }: { text: string; as?: "h1" | "h2" | "h3" | "p"; className?: string; delay?: number }) {
	const words = text.split(" ");
	return (
		<Tag className={className}>
			<span className="sr-only">{text}</span>
			<motion.span aria-hidden="true" initial="hidden" whileInView="shown" viewport={once} transition={{ staggerChildren: 0.045, delayChildren: delay }}>
				{words.map((w, i) => (
					<motion.span key={i} className="inline-block whitespace-pre" variants={{ hidden: { opacity: 0, y: "0.6em" }, shown: { opacity: 1, y: 0, transition: snappy } }}>
						{w}{i < words.length - 1 ? " " : ""}
					</motion.span>
				))}
			</motion.span>
		</Tag>
	);
}

/** A picture that settles from a 1.2 zoom when it comes into view, inside its own frame. */
export function Zoom({ src, alt, className = "", imgClassName = "" }: { src: string; alt: string; className?: string; imgClassName?: string }) {
	return (
		<div className={`overflow-hidden ${className}`}>
			<motion.img src={src} alt={alt} loading="lazy" decoding="async" className={`size-full object-cover ${imgClassName}`} initial={{ scale: 1.2 }} whileInView={{ scale: 1 }} viewport={{ once: true, amount: 0.2 }} transition={soft} />
		</div>
	);
}

/** A card that flips up out of the page, tilted back 45° in perspective. */
export function Flip({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y: 100, rotateX: 45, transformPerspective: 1200 }}
			whileInView={{ opacity: 1, y: 0, rotateX: 0, transformPerspective: 1200 }}
			viewport={{ once: true, amount: 0.25 }}
			transition={{ ...soft, delay: 0.1 + delay }}
		>
			{children}
		</motion.div>
	);
}

/** Drifts down as the section scrolls away, so the content behind seems slower than the page. */
export function Parallax({ children, className, distance = 150 }: { children: ReactNode; className?: string; distance?: number }) {
	const ref = useRef<HTMLDivElement>(null);
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
	const y = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : distance]);
	return <motion.div ref={ref} style={{ y }} className={className}>{children}</motion.div>;
}

/** Two halves of a line that slide in from opposite sides as the section scrolls up to the middle of the screen. */
export function Converge({ left, right, className, target }: { left: ReactNode; right: ReactNode; className?: string; target: React.RefObject<HTMLElement | null> }) {
	const reduce = useReducedMotion();
	const { scrollYProgress } = useScroll({ target, offset: ["start end", "center center"] });
	const a = useTransform(scrollYProgress, [0, 1], [reduce ? "0vw" : "-35vw", "0vw"]);
	const b = useTransform(scrollYProgress, [0, 1], [reduce ? "0vw" : "35vw", "0vw"]);
	return (
		<span className={className}>
			<motion.span style={{ x: a }} className="block will-change-transform md:inline-block">{left}</motion.span>{" "}
			<motion.span style={{ x: b }} className="block will-change-transform md:inline-block">{right}</motion.span>
		</span>
	);
}

/** Text whose letters roll up on hover, one after another. Put it inside an element with the `group` class. */
export function Roll({ text, className = "" }: { text: string; className?: string }) {
	const chars = [...text];
	const layer = (below: boolean) => (
		<span aria-hidden="true" className={`flex ${below ? "absolute inset-x-0 top-full" : ""}`}>
			{chars.map((c, i) => (
				<span key={i} className="inline-block whitespace-pre transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full" style={{ transitionDelay: `${i * 18}ms` }}>
					{c}
				</span>
			))}
		</span>
	);
	return (
		<span className={`relative inline-flex overflow-hidden ${className}`}>
			<span className="sr-only">{text}</span>
			{layer(false)}
			{layer(true)}
		</span>
	);
}

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
	const opacity = useTransform(progress, range, [0.28, 1]);
	return <motion.span style={{ opacity }}>{word} </motion.span>;
}

/** A paragraph that lights up word by word as it scrolls through the screen. */
export function ScrollWords({ text, className }: { text: string; className?: string }) {
	const ref = useRef<HTMLParagraphElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.45"] });
	const words = text.split(" ");
	return (
		<p ref={ref} className={className}>
			<span className="sr-only">{text}</span>
			<span aria-hidden="true">{words.map((w, i) => <Word key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}</span>
		</p>
	);
}

/**
 * A heavily blurred copy of a picture, for a backdrop. It is drawn once into a tiny canvas and stretched,
 * so the browser never runs a blur filter while the page scrolls.
 */
export function Backdrop({ src, className = "" }: { src: string; className?: string }) {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		const canvas = ref.current;
		if (!canvas) return;
		const img = new Image();
		img.decoding = "async";
		img.src = src;
		img.onload = () => {
			const ctx = canvas.getContext("2d");
			if (!ctx) return;
			const w = canvas.width, h = canvas.height;
			const r = Math.max(w / img.width, h / img.height);
			const dw = img.width * r, dh = img.height * r;
			ctx.filter = "blur(2px)";
			ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
			canvas.dataset.ready = "";
		};
	}, [src]);
	return <canvas ref={ref} width={48} height={32} aria-hidden="true" className={`opacity-0 transition-opacity duration-700 data-ready:opacity-100 ${className}`} />;
}

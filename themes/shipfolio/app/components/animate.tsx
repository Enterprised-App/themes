import { motion } from "motion/react";
import { Fragment, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades up once when the page loads. */
export function Appear({
	children,
	className,
	delay,
	y = 18,
	duration = 1,
}: {
	children: ReactNode;
	className?: string;
	delay: number;
	y?: number;
	duration?: number;
}) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ delay, duration, ease }}
		>
			{children}
		</motion.div>
	);
}

/** Fades up each time it scrolls into view. */
export function Reveal({
	children,
	className,
	y = 12,
}: {
	children: ReactNode;
	className?: string;
	y?: number;
}) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ amount: 0.15 }}
			transition={{ duration: 0.8, ease }}
		>
			{children}
		</motion.div>
	);
}

const word = {
	hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
	shown: { opacity: 1, y: 0, filter: "blur(0px)" },
};

/** Heading that comes in word by word. */
export function Words({
	text,
	as = "h2",
	className,
	onLoad = false,
}: {
	text: string;
	as?: "h1" | "h2";
	className?: string;
	onLoad?: boolean;
}) {
	const Tag = as === "h1" ? motion.h1 : motion.h2;
	const words = text.split(" ");
	const stagger = onLoad ? 0.15 : 0.05;
	return (
		<Tag
			className={className}
			initial="hidden"
			{...(onLoad
				? { animate: "shown" }
				: { whileInView: "shown", viewport: { once: true, amount: 0.3 } })}
		>
			{words.map((w, i) => (
				<Fragment key={i}>
					<motion.span
						className="inline-block"
						variants={word}
						transition={{ delay: i * stagger, duration: onLoad ? 1.1 : 1, ease }}
					>
						{w}
					</motion.span>
					{i < words.length - 1 && " "}
				</Fragment>
			))}
		</Tag>
	);
}

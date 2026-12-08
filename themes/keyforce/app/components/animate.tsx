import { motion } from "motion/react";
import { Fragment, type ReactNode } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

/** Fades up the first time it scrolls into view. */
export function Reveal({
	children,
	className,
	delay = 0,
	y = 20,
}: {
	children: ReactNode;
	className?: string;
	delay?: number;
	y?: number;
}) {
	return (
		<motion.div
			className={className}
			initial={{ opacity: 0, y }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, amount: 0.15 }}
			transition={{ delay, duration: 0.8, ease }}
		>
			{children}
		</motion.div>
	);
}

const word = {
	hidden: { opacity: 0, y: 24, filter: "blur(10px)" },
	shown: { opacity: 1, y: 0, filter: "blur(0px)" },
};

/** Heading that comes in word by word. */
export function Words({
	text,
	as = "h2",
	className,
}: {
	text: string;
	as?: "h1" | "h2" | "h3";
	className?: string;
}) {
	const Tag = motion[as];
	const words = text.split(" ");
	return (
		<Tag className={className} initial="hidden" whileInView="shown" viewport={{ once: true, amount: 0.3 }}>
			{words.map((w, i) => (
				<Fragment key={i}>
					<motion.span
						className="inline-block"
						variants={word}
						transition={{ delay: i * 0.06, duration: 0.9, ease }}
					>
						{w}
					</motion.span>
					{i < words.length - 1 && " "}
				</Fragment>
			))}
		</Tag>
	);
}

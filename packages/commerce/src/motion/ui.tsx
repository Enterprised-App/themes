// Small Motion helpers for the minimal motion themes. LazyMotion + the m components keep Motion at ~5kb;
// MotionConfig reducedMotion="user" drops movement for people who ask for less.
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import * as m from "motion/react-m";
import type { ReactNode } from "react";

export { m };
export const ease = [0.22, 1, 0.36, 1] as const;
export const tap = { whileTap: { scale: 0.97 }, whileHover: { y: -1 }, transition: { type: "spring", stiffness: 500, damping: 30 } } as const;

export function MotionRoot({ children }: { children: ReactNode }) {
	return <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>;
}

/** Fades and lifts its children in once, when they scroll into view. */
export function Reveal({ children, delay = 0, className, as = "div" }: { children: ReactNode; delay?: number; className?: string; as?: "div" | "section" | "li" }) {
	const C = m[as];
	return <C className={className} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.6, delay, ease }}>{children}</C>;
}

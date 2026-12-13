import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { useSite } from "../../lib/site";
import { Parallax, Rise, spring } from "../animate";
import { Arrow, fit } from "../ui";

const CYCLE = 5000;

/** Cycles through the studio's services in a dark glass card, with a progress bar and arrows. */
function ServiceTicker() {
	const { p } = useSite();
	const items = (p.services ?? []).slice(0, 6);
	const [i, setI] = useState(0);
	useEffect(() => {
		if (items.length < 2) return;
		const t = setTimeout(() => setI((n) => (n + 1) % items.length), CYCLE);
		return () => clearTimeout(t);
	}, [i, items.length]);
	if (!items.length) return null;
	const go = (d: number) => setI((n) => (n + d + items.length) % items.length);
	const s = items[i];
	return (
		<div className="w-full bg-[#2a0504]/85 p-4 text-paper md:w-[340px] md:p-5">
			<div className="h-px w-full bg-white/25">
				<motion.div key={i} className="h-px bg-white" initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: CYCLE / 1000, ease: "linear" }} />
			</div>
			<div className="mt-3 flex items-center justify-between">
				<div className="flex gap-1">
					<button type="button" onClick={() => go(-1)} aria-label="Previous service" className="grid size-7 cursor-pointer place-items-center hover:bg-white/10"><Arrow left className="size-3.5" /></button>
					<button type="button" onClick={() => go(1)} aria-label="Next service" className="grid size-7 cursor-pointer place-items-center hover:bg-white/10"><Arrow className="size-3.5" /></button>
				</div>
				<span className="font-num text-[13px] font-medium">{String(i + 1).padStart(2, "0")}/{String(items.length).padStart(2, "0")}</span>
			</div>
			<div className="relative mt-3 h-[78px] overflow-hidden">
				<AnimatePresence mode="popLayout" initial={false}>
					<motion.div key={i} initial={{ opacity: 0, y: 24, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -24, filter: "blur(6px)" }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
						<p className="text-[20px] leading-[1.2] font-semibold tracking-[-0.04em]">{s.title}</p>
						<p className="mt-1.5 line-clamp-2 text-[14px] leading-[1.3] tracking-[-0.03em] text-white/75">{s.text}</p>
					</motion.div>
				</AnimatePresence>
			</div>
		</div>
	);
}

export function Hero() {
	const { store, p } = useSite();
	const lines = p.heroLines ?? [];
	return (
		<section className="grain relative flex min-h-[640px] flex-col overflow-hidden bg-[#5a0f0c] text-paper h-svh">
			{store.heroImage && (
				<motion.img src={store.heroImage} alt="" fetchPriority="high" className="absolute inset-0 size-full object-cover" initial={{ opacity: 0, scale: 1.2 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...spring, delay: 0.15 }} />
			)}
			<div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/45" />
			<Parallax className="relative container-page pt-24 md:pt-28">
				<Rise y={200} delay={0.5}>
					<h1 className="text-giant text-center whitespace-nowrap" style={fit(store.name)}>{store.name}</h1>
				</Rise>
			</Parallax>
			<div className="relative container-page mt-auto flex flex-col gap-8 pb-20 md:flex-row md:items-end md:justify-between md:pb-10">
				<Rise y={80} delay={0.75}>
					{p.label && <p className="serif text-[30px] leading-[1.3] font-medium tracking-[-0.03em] md:text-[40px]">{p.label}</p>}
					{lines.length > 0 && (
						<div className="mt-5 grid gap-0.5">
							{lines.map((l) => <p key={l} className="text-[13px] leading-[1.2] font-semibold tracking-[-0.03em] text-white/80 uppercase md:text-[14px]">{l}</p>)}
						</div>
					)}
				</Rise>
				<Rise y={80} delay={0.9} className="w-full md:w-auto"><ServiceTicker /></Rise>
			</div>
		</section>
	);
}

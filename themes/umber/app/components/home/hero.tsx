import { AnimatePresence, motion } from "motion/react";
import { useRef, useState, type PointerEvent } from "react";
import { useSite } from "../../lib/site";
import { ease, Fade, Title } from "../animate";
import { splitTitle } from "../ui";

type Drop = { id: number; x: number; y: number; src: string; tilt: number };

/** Pictures of the work that follow the cursor across the hero and fade behind it. */
function useTrail(images: string[]) {
	const [drops, setDrops] = useState<Drop[]>([]);
	const last = useRef({ x: 0, y: 0, n: 0, id: 0 });
	function move(e: PointerEvent<HTMLElement>) {
		if (e.pointerType !== "mouse" || !images.length) return;
		const box = e.currentTarget.getBoundingClientRect();
		const x = e.clientX - box.left, y = e.clientY - box.top;
		const l = last.current;
		if (Math.hypot(x - l.x, y - l.y) < 90) return;
		l.x = x; l.y = y;
		const drop = { id: ++l.id, x, y, src: images[l.n++ % images.length], tilt: (Math.random() - 0.5) * 8 };
		setDrops((d) => [...d.slice(-7), drop]);
		setTimeout(() => setDrops((d) => d.filter((x) => x.id !== drop.id)), 900);
	}
	return { drops, move };
}

export function Hero() {
	const { store, p, projects } = useSite();
	const [a, b] = splitTitle(store.tagline ?? store.name);
	const [left, right] = p.heroLines ?? [];
	const images = projects.flatMap((x) => [x.cover, x.approachImage, x.outcomeImage]).filter((x): x is string => !!x);
	const { drops, move } = useTrail(images);
	return (
		<section onPointerMove={move} className="relative flex min-h-[560px] items-center justify-center overflow-hidden border-b border-rule md:min-h-[640px] lg:min-h-[700px]">
			<div aria-hidden="true" className="pointer-events-none absolute inset-0">
				<AnimatePresence>
					{drops.map((d) => (
						<motion.img
							key={d.id}
							src={d.src}
							alt=""
							className="absolute h-[190px] w-[150px] -translate-x-1/2 -translate-y-1/2 object-cover md:h-[240px] md:w-[190px]"
							style={{ left: d.x, top: d.y }}
							initial={{ opacity: 0, scale: 0.6, rotate: d.tilt }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.9, filter: "blur(6px)" }}
							transition={{ duration: 0.6, ease }}
						/>
					))}
				</AnimatePresence>
			</div>
			<div className="cell relative grid w-full place-items-center gap-6 py-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-10">
				{left && <Fade delay={1.1} className="order-2 text-center lg:order-none lg:justify-self-end lg:text-right"><p className="text-note max-w-[260px] lg:mt-24">/{left}</p></Fade>}
				<h1 className="text-hero text-center">
					<Title onLoad delay={0.2} parts={[{ text: a }, { text: b, italic: true, className: "lg:pl-[0.4em]" }]} />
				</h1>
				{right && <Fade delay={1.2} className="order-3 text-center lg:order-none lg:justify-self-start lg:text-left"><p className="text-note max-w-[140px] text-[15px] normal-case lg:mt-24">/{right}</p></Fade>}
			</div>
		</section>
	);
}

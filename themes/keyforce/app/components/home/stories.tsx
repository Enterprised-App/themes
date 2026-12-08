import { ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Words } from "../animate";
import { Eyebrow } from "../ui";
import { Avatar, useCycle } from "./parts";

// Placeholder stories: every person and company here is invented.
const stories = [
	["62% faster content output", "We now publish more in a week than we did in a month.", "Priya Nair", "Head of Marketing at Quillstack"],
	["$120k in new pipeline", "The AI found leads we never would have reached.", "Daniel Ortiz", "Sales Lead at Mosaiq"],
	["2 hires we didn’t need", "It felt like adding a full ops team overnight.", "Emma Walsh", "CEO at Fernmoor"],
	["5x higher reply rate", "Every message reads like we wrote it by hand.", "Leo Hartman", "Growth Lead at Paperkite"],
	["90% fewer manual reports", "Monday reporting went from three hours to zero.", "Aisha Bello", "Ops Manager at Tesselry"],
	["40+ hours saved every month", "Keyforce took the busywork we dreaded off our plate.", "Sofia Marin", "COO at Halvard Labs"],
	["3x more qualified leads", "Our outreach finally feels personal, and it runs itself.", "Marcus Reid", "Founder at Brimstead"],
];

const sides = ["bg-deep", "bg-warm", "bg-accent"];

export function Stories() {
	const { ref, index, setIndex } = useCycle(stories.length, 6000);
	const count = stories.length;
	const go = (i: number) => setIndex((i + count) % count);
	const [result, quote, name, role] = stories[index];

	return (
		<section className="panel bg-hero overflow-hidden py-14 text-center lg:py-20">
			<div className="text-white">
				<Eyebrow className="text-white/80">Customer stories</Eyebrow>
				<Words text="Real clients. Real results." className="text-h2 mx-auto mt-4 max-w-[320px] px-4" />
			</div>

			<div ref={ref} className="mt-10 flex items-stretch justify-center gap-3 px-3">
				{[-2, -1].map((o) => (
					<Side key={o} offset={o} index={index} go={go} />
				))}
				<div className="w-full max-w-[640px] min-w-0">
					<AnimatePresence mode="wait" initial={false}>
						<motion.figure
							key={index}
							drag="x"
							dragConstraints={{ left: 0, right: 0 }}
							dragSnapToOrigin
							onDragEnd={(_, info) => {
								if (Math.abs(info.offset.x) > 60) go(index + (info.offset.x < 0 ? 1 : -1));
							}}
							initial={{ opacity: 0, x: 40 }}
							animate={{ opacity: 1, x: 0 }}
							exit={{ opacity: 0, x: -40 }}
							transition={{ duration: 0.3 }}
							className="grid h-full min-h-[400px] cursor-grab grid-cols-1 gap-4 rounded-[24px] bg-white p-3 text-left md:min-h-[330px] md:grid-cols-[1.2fr_1fr]"
						>
							<div className="order-2 flex flex-col px-2 pb-2 md:order-1 md:py-3">
								<h3 className="text-h3">{result}</h3>
								<blockquote className="mt-auto pt-6 font-display text-xl leading-snug lg:text-2xl">“{quote}”</blockquote>
								<figcaption className="mt-5 flex flex-wrap gap-2 text-xs">
									<span className="rounded-md bg-cream px-2 py-1 font-medium">{name}</span>
									<span className="rounded-md bg-cream px-2 py-1 text-muted">{role}</span>
								</figcaption>
							</div>
							<div className={`order-1 grid min-h-36 place-items-center rounded-2xl md:order-2 ${sides[index % 3]}`}>
								<Avatar name={name} className="size-24 font-display text-3xl ring-8 ring-white/30" />
							</div>
						</motion.figure>
					</AnimatePresence>
				</div>
				{[1, 2].map((o) => (
					<Side key={o} offset={o} index={index} go={go} />
				))}
			</div>

			<div className="mt-7 flex items-center justify-center gap-1">
				<button type="button" aria-label="Previous story" onClick={() => go(index - 1)} className="grid size-8 cursor-pointer place-items-center rounded-full bg-white/80">
					<ChevronLeft className="size-4" />
				</button>
				{stories.map((s, i) => (
					<button key={s[2]} type="button" aria-label={`Story ${i + 1}`} aria-current={i === index} onClick={() => go(i)} className="cursor-pointer px-0.5 py-3">
						<span className={`block h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-night" : "w-1.5 bg-white/70"}`} />
					</button>
				))}
				<button type="button" aria-label="Next story" onClick={() => go(index + 1)} className="grid size-8 cursor-pointer place-items-center rounded-full bg-white/80">
					<ChevronRight className="size-4" />
				</button>
			</div>
			<p className="mt-3 px-4 text-xs font-medium text-white">Illustrative stories. Replace with real customer quotes.</p>
		</section>
	);
}

/** Narrow preview of a neighbouring story. */
function Side({ offset, index, go }: { offset: number; index: number; go: (i: number) => void }) {
	const i = (index + offset + stories.length) % stories.length;
	return (
		<button
			type="button"
			tabIndex={-1}
			aria-hidden
			onClick={() => go(index + offset)}
			className={`w-14 shrink-0 cursor-pointer self-center rounded-2xl bg-white p-1.5 max-md:hidden ${Math.abs(offset) === 2 ? "h-44 max-lg:hidden" : "h-60"}`}
		>
			<span className={`grid size-full place-items-center rounded-xl ${sides[i % 3]}`}>
				<Avatar name={stories[i][2]} className="size-8 text-[11px]" />
			</span>
		</button>
	);
}

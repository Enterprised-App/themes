import { CalendarDays, Clock, type LucideIcon } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Reveal, Words } from "../animate";
import { Button, Tag, type Tone } from "../ui";

const photos = [
	["/images/team-2.jpg", "top-0 right-[3%] h-[78%] w-[64%] rotate-2"],
	["/images/work-2.jpg", "bottom-[7%] left-0 h-[56%] w-[48%] -rotate-6"],
	["/images/work-3.jpg", "right-0 bottom-0 h-[44%] w-[38%] rotate-3"],
];

function Chip({
	icon,
	tone,
	title,
	text,
	className,
	delay,
}: {
	icon: LucideIcon;
	tone: Tone;
	title: string;
	text: string;
	className: string;
	delay: number;
}) {
	const still = useReducedMotion();
	return (
		<motion.div
			className={`absolute flex items-center gap-2.5 rounded-xl bg-white py-2 pr-4 pl-2.5 text-ink shadow-lg ${className}`}
			animate={still ? undefined : { y: [0, -8, 0] }}
			transition={{ duration: 5, delay, repeat: Infinity, ease: "easeInOut" }}
		>
			<Tag icon={icon} tone={tone} />
			<span>
				<span className="block text-[13px] font-semibold">{title}</span>
				<span className="block text-[11px] text-muted">{text}</span>
			</span>
		</motion.div>
	);
}

export function AboutHero() {
	return (
		<section className="panel bg-hero mt-4 overflow-hidden py-14 text-white lg:py-24">
			<div className="mx-auto grid max-w-[1312px] items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.35fr_1fr] lg:px-16">
				<div>
					<Words as="h1" text="We give teams their time back." className="text-hero max-w-[760px]" />
					<Reveal delay={0.25}>
						<p className="mt-5 max-w-[470px] text-base leading-[1.55] text-white/90 md:text-lg">
							Keyforce is a team of 40 operators, engineers and trainers. We build AI into the tools you already use,
							then teach your people to run it.
						</p>
					</Reveal>
					<Reveal delay={0.35} className="mt-8 flex flex-wrap gap-3">
						<Button to="/contact" variant="light">
							Book a free audit
						</Button>
						<Button to="/services" variant="glass">
							Explore our services
						</Button>
					</Reveal>
					<Reveal delay={0.45} className="mt-8 flex items-center gap-4">
						<span className="flex -space-x-2.5" aria-hidden>
							{["bg-mint", "bg-lime", "bg-amber", "bg-coral"].map((bg, i) => (
								<span
									key={bg}
									className={`grid size-[34px] place-items-center rounded-full border-2 border-white text-[11px] font-semibold text-ink ${bg}`}
								>
									{"ABCD"[i]}
								</span>
							))}
						</span>
						<span>
							<span className="block text-sm font-semibold">Trusted by 140+ teams</span>
							<span className="block text-xs text-white/80">4.9/5 average client rating (placeholder)</span>
						</span>
					</Reveal>
				</div>
				<div className="relative mx-auto aspect-[10/11] w-full max-w-[460px]">
					{photos.map(([src, position], i) => (
						<motion.img
							key={src}
							src={src}
							alt=""
							className={`absolute rounded-[18px] border-4 border-white object-cover shadow-xl ${position}`}
							initial={{ opacity: 0, scale: 0.9 }}
							animate={{ opacity: 1, scale: 1 }}
							transition={{ delay: 0.2 + i * 0.15, duration: 0.7 }}
						/>
					))}
					<Chip
						icon={CalendarDays}
						tone="mint"
						title="Founded in 2021"
						text="Brooklyn, New York"
						className="top-[10%] left-0"
						delay={0}
					/>
					<Chip
						icon={Clock}
						tone="amber"
						title="38k hours saved"
						text="for clients last year"
						className="right-[6%] -bottom-3"
						delay={1.5}
					/>
				</div>
			</div>
		</section>
	);
}

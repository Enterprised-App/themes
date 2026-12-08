import { ChartLine, CircleCheck, Mail, PenLine, Zap } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Reveal, Words } from "../animate";
import { Button, Tag } from "../ui";
import { analyticsMock, contentMock, leadMock, outreachMock } from "./mocks";
import { Mock, useCycle } from "./parts";

const tabs = [
	{
		name: "Automation",
		icon: Zap,
		tone: "lime",
		title: "Workflows that run while you sleep",
		text: "We connect your tools and automate the repetitive steps, so leads, tasks and follow-ups move on their own.",
		mock: leadMock,
		bg: "bg-accent",
	},
	{
		name: "Outreach",
		icon: Mail,
		tone: "coral",
		title: "Outreach that sounds like you",
		text: "AI researches every prospect, writes a personal opener and follows up on schedule, then routes replies to your inbox.",
		mock: outreachMock,
		bg: "bg-warm",
	},
	{
		name: "Content",
		icon: PenLine,
		tone: "amber",
		title: "On-brand content on autopilot",
		text: "Drafts in your voice, a calendar that fills itself, and one click to publish across every channel.",
		mock: contentMock,
		bg: "bg-deep",
	},
	{
		name: "Analytics",
		icon: ChartLine,
		tone: "mint",
		title: "Reports that write themselves",
		text: "Every week, a clear recap of what moved and why, with the next steps already written for you.",
		mock: analyticsMock,
		bg: "bg-accent",
	},
] as const;

const DURATION = 10400;

export function Hero() {
	const { ref, index, setIndex, running } = useCycle(tabs.length, DURATION);
	const tab = tabs[index];

	return (
		<section className="panel bg-hero relative mt-4 overflow-hidden px-3 pt-14 pb-5 text-center text-white md:px-6 lg:pt-[72px] lg:pb-14">
			<motion.div
				aria-hidden
				className="pointer-events-none absolute -top-20 -left-60 size-[760px] rounded-full bg-[radial-gradient(closest-side,#06362bcc,transparent)]"
				animate={{ x: [0, 80, 0], y: [0, 40, 0] }}
				transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
			/>
			<motion.div
				aria-hidden
				className="pointer-events-none absolute -right-52 bottom-0 size-[680px] rounded-full bg-[radial-gradient(closest-side,#d9f26bb3,transparent)]"
				animate={{ x: [0, -70, 0], y: [0, -50, 0] }}
				transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
			/>
			<div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-b from-transparent from-55% to-white/85" />

			<div className="relative">
				<Words as="h1" text="Put AI to work across your whole business." className="text-hero mx-auto max-w-[720px]" />
				<Reveal delay={0.25}>
					<p className="mx-auto mt-5 max-w-[620px] px-2 text-base leading-[1.55] text-white/90 md:text-lg">
						We find where AI saves you time, build the automations and agents to do it, and train your team to run them,
						without hiring a single engineer.
					</p>
				</Reveal>
				<Reveal delay={0.35} className="mt-8 flex flex-wrap justify-center gap-3">
					<Button to="/contact" variant="light">
						Book a free audit
					</Button>
					<Button to="/services" variant="glass">
						Explore services
					</Button>
				</Reveal>
				<Reveal delay={0.45}>
					<p className="mt-4 flex items-center justify-center gap-1.5 text-[13px] text-white/85">
						<CircleCheck className="size-3.5" /> Free 30-minute audit · No commitment
					</p>
				</Reveal>

				<Reveal delay={0.5}>
					<div ref={ref}>
						<div className="mt-8 flex justify-center gap-3" role="group" aria-label="Services">
							{tabs.map((t, i) => (
								<button
									key={t.name}
									type="button"
									aria-label={t.name}
									aria-pressed={i === index}
									title={t.name}
									onClick={() => setIndex(i)}
									className={`relative grid size-11 cursor-pointer place-items-center rounded-xl transition-colors ${i === index ? "bg-white text-brand shadow-lg" : "bg-white/15 text-white hover:bg-white/25"}`}
								>
									<t.icon className="size-[18px]" />
									{i === index && (
										<>
											<span className="absolute -bottom-[22px] left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-[3px] bg-cream" />
											<span className="absolute inset-x-2.5 bottom-1.5 h-0.5 overflow-hidden rounded-full bg-line">
												{running && (
													<motion.span
														className="block h-full origin-left bg-teal"
														initial={{ scaleX: 0 }}
														animate={{ scaleX: 1 }}
														transition={{ duration: DURATION / 1000, ease: "linear" }}
													/>
												)}
											</span>
										</>
									)}
								</button>
							))}
						</div>

						<div className="relative mx-auto mt-3.5 max-w-[916px] rounded-[22px] bg-cream p-3 text-left text-ink shadow-[0_30px_60px_-30px_#06362b80] md:p-5">
							<AnimatePresence mode="wait" initial={false}>
								<motion.div
									key={tab.name}
									initial={{ opacity: 0, y: 14 }}
									animate={{ opacity: 1, y: 0 }}
									exit={{ opacity: 0, y: -10 }}
									transition={{ duration: 0.3 }}
									className="grid grid-cols-1 items-center gap-5 md:grid-cols-2 md:gap-6"
								>
									<div className="px-2 pt-3 md:pt-0">
										<Tag icon={tab.icon} tone={tab.tone}>
											{tab.name}
										</Tag>
										<h2 className="text-h3 mt-3">{tab.title}</h2>
										<p className="mt-3 text-[15px] leading-relaxed text-muted">{tab.text}</p>
									</div>
									<div className={`min-w-0 rounded-2xl p-3 md:p-6 ${tab.bg}`}>
										<Mock def={tab.mock} />
									</div>
								</motion.div>
							</AnimatePresence>
						</div>
					</div>
				</Reveal>
			</div>
		</section>
	);
}

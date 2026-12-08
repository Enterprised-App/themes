import {
	ArrowUpRight,
	Award,
	BellRing,
	BookOpen,
	ChartLine,
	GraduationCap,
	ListChecks,
	MessageCircle,
	MessageSquare,
	Plug,
	Sparkles,
	Users,
	Workflow,
	Zap,
	type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Reveal, Words } from "../animate";
import { Tag, type Tone } from "../ui";
import { anomalyMock, analyticsMock, askMock, followUpMock, integrationsMock, leadMock, templateMock, trainingMock } from "./mocks";
import { Mock, useCycle, type MockDef } from "./parts";

type Feature = { icon: LucideIcon; title: string; text: string; mock: MockDef };

const operations: Feature[] = [
	{ icon: Workflow, title: "Workflows built around your tools", text: "Connect your CRM, inbox, and apps. We map your process and automate every repetitive step, end to end.", mock: leadMock },
	{ icon: ListChecks, title: "Ready-made automation templates", text: "From lead capture to client onboarding, launch proven workflows in days instead of building from scratch.", mock: templateMock },
	{ icon: MessageCircle, title: "Automated email & task follow-ups", text: "Reminders, follow-ups, and handoffs run on their own, so nothing slips through the cracks.", mock: followUpMock },
	{ icon: Plug, title: "Works wherever your team works", text: "Plug into Slack, HubSpot, Notion, and 100+ tools your team already uses every day.", mock: integrationsMock },
];

const reports: Feature[] = [
	{ icon: ChartLine, title: "Weekly performance recaps", text: "Every Monday, get a clear recap of what moved: traffic, leads, and revenue, with next steps already written.", mock: analyticsMock },
	{ icon: BellRing, title: "Instant anomaly alerts", text: "AI watches your channels around the clock and flags sudden drops or spikes before they cost you.", mock: anomalyMock },
	{ icon: Plug, title: "Works with your stack", text: "Pulls data from GA4, Meta, Google Ads, HubSpot, and Stripe. No spreadsheets, no manual exports.", mock: integrationsMock },
	{ icon: MessageSquare, title: "Ask your data anything", text: "Type a question in plain English and get a chart and a clear answer in seconds.", mock: askMock },
];

/** Selectable list on the left driving the mock-up on the right. */
function FeatureShowcase({
	tag,
	tagIcon,
	tone,
	badge,
	title,
	features,
}: {
	tag: string;
	tagIcon: LucideIcon;
	tone: Tone;
	badge?: string;
	title: string;
	features: Feature[];
}) {
	const { ref, index, setIndex } = useCycle(features.length, 10400);
	return (
		<div ref={ref} className="wrap grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
			<div>
				<div className="flex items-center gap-2">
					<Tag icon={tagIcon} tone={tone}>
						{tag}
					</Tag>
					{badge && <span className="rounded-md bg-lime px-2 py-0.5 text-[11px] font-semibold">{badge}</span>}
				</div>
				<Words text={title} className="text-h2 mt-4 max-w-[440px]" />
				<ul className="mt-8">
					{features.map((f, i) => {
						const open = i === index;
						return (
							<li key={f.title} className="relative border-b border-line">
								<button
									type="button"
									aria-expanded={open}
									onClick={() => setIndex(i)}
									className={`flex w-full cursor-pointer items-center gap-3 pt-5 text-left text-base font-medium transition-colors ${open ? "" : "pb-5 text-ink/45 hover:text-ink"}`}
								>
									<f.icon className="size-4 shrink-0" />
									{f.title}
								</button>
								<AnimatePresence initial={false}>
									{open && (
										<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
											<div className="flex items-end gap-4 pt-2 pb-5">
												<p className="flex-1 text-[15px] leading-relaxed text-muted">{f.text}</p>
												<span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink/5">
													<ArrowUpRight className="size-3.5" />
												</span>
											</div>
										</motion.div>
									)}
								</AnimatePresence>
							</li>
						);
					})}
				</ul>
			</div>
			<Reveal className="min-w-0">
				<div className="bg-accent mx-auto flex min-h-[420px] max-w-[500px] items-center rounded-[24px] p-3 md:p-8">
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={features[index].title}
							initial={{ opacity: 0, scale: 0.96 }}
							animate={{ opacity: 1, scale: 1 }}
							exit={{ opacity: 0, scale: 0.97 }}
							transition={{ duration: 0.25 }}
							className="w-full min-w-0"
						>
							<Mock def={features[index].mock} />
						</motion.div>
					</AnimatePresence>
				</div>
			</Reveal>
		</div>
	);
}

export function Operations() {
	return (
		<section className="py-16 lg:py-24">
			<FeatureShowcase tag="Automation" tagIcon={Zap} tone="lime" title="A smarter way to run your operations" features={operations} />
		</section>
	);
}

export function Reports() {
	return (
		<section className="panel bg-cream py-14 lg:py-20">
			<FeatureShowcase tag="AI Reports" tagIcon={Sparkles} tone="mint" badge="New" title="Actionable insights from every campaign" features={reports} />
		</section>
	);
}

const training = [
	[Users, "Role-based workshops", "Live sessions for sales, ops, and support, built around the tools each team already uses."],
	[BookOpen, "Prompt playbooks", "Ready-to-use prompt libraries and SOPs your team can copy on day one."],
	[Award, "Office hours & certification", "Ongoing Q&A and a simple certification so adoption sticks after training ends."],
] as const;

export function Training() {
	return (
		<section id="ai-training" className="wrap grid scroll-mt-24 grid-cols-1 items-center gap-10 py-16 lg:grid-cols-2 lg:gap-16 lg:py-24">
			<div className="lg:order-2">
				<Tag icon={GraduationCap} tone="coral">
					AI Training
				</Tag>
				<Words text="Turn your whole team into confident AI users" className="text-h2 mt-4 max-w-[440px]" />
				<div className="mt-8">
					{training.map(([Icon, title, text], i) => (
						<Reveal key={title} delay={i * 0.1} className="border-t border-line py-5">
							<h3 className="flex items-center gap-3 font-sans text-base">
								<Icon className="size-4 shrink-0" />
								{title}
							</h3>
							<p className="mt-2 pl-7 text-[15px] leading-relaxed text-muted">{text}</p>
						</Reveal>
					))}
				</div>
			</div>
			<Reveal className="min-w-0">
				<div className="bg-accent mx-auto flex min-h-[460px] max-w-[500px] items-center rounded-[24px] p-3 md:p-8">
					<Mock def={trainingMock} />
				</div>
			</Reveal>
		</section>
	);
}

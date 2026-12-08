import { Check } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { Reveal, Words } from "../animate";
import { Button, Eyebrow } from "../ui";
import { analyticsMock, contentMock, leadMock, outreachMock } from "./mocks";
import { Mock } from "./parts";

const cards = [
	{
		name: "Automation",
		short: "Replace the busywork.",
		text: "Replace repetitive tasks with AI workflows. We map your processes, connect your tools, and let automations handle the busywork.",
		points: ["AI maps your manual workflows", "Zapier, Make & n8n connected", "Triggers fire in real time"],
		mock: leadMock,
		bg: "bg-accent",
	},
	{
		name: "Outreach",
		short: "Reach the right people, on time.",
		text: "Reach the right people, on time. AI researches prospects, writes the opener and keeps the sequence moving.",
		points: ["Research on every prospect", "Personal email and LinkedIn steps", "Replies routed to your inbox"],
		mock: outreachMock,
		bg: "bg-warm",
	},
	{
		name: "Content",
		short: "On-brand content, on autopilot.",
		text: "On-brand content, on autopilot. A voice trained on your best work drafts, schedules and publishes.",
		points: ["Trained on your brand voice", "Calendar that fills itself", "Publish to every channel"],
		mock: contentMock,
		bg: "bg-deep",
	},
	{
		name: "Analytics",
		short: "Know what’s working, and why.",
		text: "Know what’s working, and why. Your sources roll up into one dashboard with a recap written for you.",
		points: ["GA4, HubSpot and Stripe connected", "Weekly recap in plain English", "Sent to Slack every Monday"],
		mock: analyticsMock,
		bg: "bg-accent",
	},
];

export function BuiltFor() {
	const [active, setActive] = useState(0);
	return (
		<section className="panel bg-cream py-14 lg:py-20">
			<div className="wrap">
				<div className="mx-auto max-w-[720px] text-center">
					<Eyebrow>AI growth services</Eyebrow>
					<Words text="Built for teams whose growth runs on AI" className="text-h2 mt-4" />
					<Reveal delay={0.15}>
						<p className="text-lead mx-auto mt-4 max-w-[560px]">
							Growth takes more than one tool. Keyforce builds the AI systems behind your automation, outreach, content,
							and analytics, so your team can focus on what matters.
						</p>
						<Button to="/contact" className="mt-7">
							Book a free audit
						</Button>
					</Reveal>
				</div>

				<Reveal className="mt-12 flex flex-col gap-3 lg:h-[660px] lg:flex-row">
					{cards.map((c, i) => {
						const open = i === active;
						return (
							<motion.article
								key={c.name}
								layout
								transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
								onMouseEnter={() => setActive(i)}
								className={`relative flex min-w-0 flex-col overflow-hidden rounded-[22px] bg-white ${open ? "shadow-[0_20px_44px_-20px_#0c1f1840] lg:flex-[2.4]" : "lg:flex-1"}`}
							>
								<motion.h3 layout="position">
									<button
										type="button"
										aria-expanded={open}
										onClick={() => setActive(i)}
										onFocus={() => setActive(i)}
										className="w-full cursor-pointer px-5 pt-5 text-left text-2xl"
									>
										{c.name}
									</button>
								</motion.h3>
								<motion.p layout="position" className={`px-5 pt-2 text-sm leading-relaxed text-muted ${open ? "" : "pb-5"}`}>
									{open ? c.text : c.short}
								</motion.p>
								{open ? (
									<motion.div
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										transition={{ delay: 0.25, duration: 0.4 }}
										className="flex flex-1 flex-col"
									>
										<ul className="grid gap-2.5 px-5 pt-4">
											{c.points.map((p) => (
												<li key={p} className="flex items-center gap-2.5 text-sm">
													<span className="grid size-5 shrink-0 place-items-center rounded-md bg-mint">
														<Check className="size-3" />
													</span>
													{p}
												</li>
											))}
										</ul>
										<div className={`m-2 mt-auto rounded-2xl p-2 md:p-4 ${c.bg}`}>
											<Mock def={c.mock} />
										</div>
									</motion.div>
								) : (
									<div aria-hidden className="relative mt-auto hidden h-52 lg:block">
										<span className="bg-accent absolute -bottom-6 -left-4 size-36 rounded-full opacity-30" />
										<span className="bg-accent absolute -right-6 bottom-4 size-36 rounded-full opacity-30" />
										<span className="absolute bottom-0 left-5 h-24 w-[30%] rounded-t-lg bg-white/90" />
										<span className="absolute right-5 bottom-0 h-32 w-[30%] rounded-t-lg bg-white/90" />
									</div>
								)}
							</motion.article>
						);
					})}
				</Reveal>
			</div>
		</section>
	);
}

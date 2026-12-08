import { ChartLine, CircleCheck, GraduationCap, Mail, Newspaper, PencilRuler, Search, Zap } from "lucide-react";
import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Reveal, Words } from "../components/animate";
import { Cta } from "../components/cta";
import { AnalyticsMock, AutomationMock, ContentMock, OutreachMock } from "../components/services/mocks";
import { Button, meta as pageMeta, PageHero, SectionHeading, Tag } from "../components/ui";

export const meta: MetaFunction = ({ matches }) => pageMeta(`Services | ${storeFromMatches(matches).name}`, "Automation, outreach, content and analytics, built into the tools your team already uses.");

const services = [
	{
		id: "automation",
		name: "Automation",
		icon: Zap,
		tone: "mint",
		bg: "bg-accent",
		Mock: AutomationMock,
		title: "Hand the repetitive steps to a workflow",
		body: "We map how work moves through your team today, then automate the steps nobody should be doing by hand. New leads, follow-ups and handoffs keep moving after hours.",
		points: [
			["Process mapping", "We sit with your team for a week and document every manual step."],
			["Connected to your stack", "Built on Zapier, Make or n8n, wired into your CRM and inbox."],
			["Monitored after launch", "Every run is logged, and failures alert us before they reach you."],
		],
	},
	{
		id: "outreach",
		name: "Outreach",
		icon: Mail,
		tone: "teal",
		bg: "bg-deep",
		Mock: OutreachMock,
		title: "Outreach that sounds like you wrote it",
		body: "AI researches each prospect and drafts a first message in your voice. You approve the sequence once, and follow-ups go out on schedule.",
		points: [
			["Prospect research", "Role, company news and recent posts, pulled in before a word is written."],
			["Personalized at scale", "Each email and LinkedIn note references something real about the reader."],
			["Replies land in your inbox", "Interested leads are routed to the right rep with the thread attached."],
		],
	},
	{
		id: "content",
		name: "Content",
		icon: Newspaper,
		tone: "coral",
		bg: "bg-warm",
		Mock: ContentMock,
		title: "A full content calendar from one brief",
		body: "We train a model on your past writing, so drafts start close to finished. Approved posts are scheduled and published to every channel for you.",
		points: [
			["Trained on your voice", "Your best posts, decks and emails become the style guide."],
			["Drafts in minutes", "Blog posts, ad copy and social captions arrive ready for review."],
			["Auto-publish", "Approved pieces go live on LinkedIn, X, Instagram and Facebook."],
		],
	},
	{
		id: "analytics",
		name: "Analytics",
		icon: ChartLine,
		tone: "lime",
		bg: "bg-hero",
		Mock: AnalyticsMock,
		title: "One dashboard for every channel",
		body: "Traffic, leads and revenue sit in one view. Each Monday you get a short written recap of what changed and what to do next.",
		points: [
			["Live dashboards", "Every channel updates in one place, with no spreadsheets to maintain."],
			["Weekly recaps", "A plain-English summary lands in your inbox every Monday."],
			["Anomaly alerts", "Sudden drops or spikes are flagged the same day."],
		],
	},
] as const;

const steps = [
	[Search, "mint", "Audit", "We map your workflows and find where AI saves the most time."],
	[PencilRuler, "lime", "Design", "We plan the systems, data access and guardrails with your team."],
	[Zap, "amber", "Build", "We ship automations and agents inside the tools you already use."],
	[GraduationCap, "coral", "Train", "We train your people so the new way of working sticks."],
] as const;

export default function Services() {
	return (
		<>
			<PageHero
				eyebrow="Services"
				title="Four AI systems. One team to run them."
				lead="Automation, outreach, content and analytics, built into the tools your team already uses. Here is what each one does."
			>
				<Button to="/contact" variant="light">
					Book a free audit
				</Button>
				<Button to="/pricing" variant="glass">
					See pricing
				</Button>
			</PageHero>

			<section className="wrap py-16 lg:py-24 [&_h2]:text-balance">
				<SectionHeading
					eyebrow="What we do"
					title="Each service, shown the way it runs"
					lead="No slides. These are the same flows we set up for clients, step by step."
				/>
				<div className="mx-auto mt-14 grid max-w-[1000px] gap-20 lg:mt-20 lg:gap-28">
					{services.map(({ id, name, icon, tone, bg, Mock, title, body, points }, i) => (
						<article key={id} id={id} className="grid scroll-mt-24 items-center gap-8 md:grid-cols-2 md:gap-10 lg:gap-[100px]">
							<Reveal y={32} className={`min-w-0 ${i % 2 ? "md:order-2" : ""}`}>
								<div className={`grid place-items-center rounded-3xl px-3 py-8 lg:min-h-[464px] lg:px-10 ${bg}`}>
									<Mock />
								</div>
							</Reveal>
							<Reveal delay={0.1} className="min-w-0">
								<Tag icon={icon} tone={tone}>
									{name}
								</Tag>
								<Words as="h3" text={title} className="text-h2 mt-5 md:text-[34px] lg:text-[44px]" />
								<p className="text-lead mt-5">{body}</p>
								<ul className="mt-6">
									{points.map(([point, detail], j) => (
										<li key={point} className="border-t border-line">
											<Reveal delay={0.15 + j * 0.1} y={12} className="flex gap-3 py-4">
												<CircleCheck className="mt-0.5 size-4 shrink-0 text-brand" />
												<div>
													<p className="font-medium">{point}</p>
													<p className="mt-1 text-[15px] leading-normal text-muted">{detail}</p>
												</div>
											</Reveal>
										</li>
									))}
								</ul>
							</Reveal>
						</article>
					))}
				</div>
			</section>

			<section className="pb-8 [&_h2]:text-balance">
				<div className="wrap">
					<SectionHeading
						eyebrow="How we work"
						title="A simple path from idea to impact"
						lead="Every engagement follows the same four steps, so you always know what comes next."
					/>
				</div>
				<ol className="panel mt-10 grid gap-px overflow-hidden bg-line md:grid-cols-2 lg:grid-cols-4">
					{steps.map(([icon, tone, title, text], i) => (
						<li key={title} className="bg-cream p-7 lg:py-10">
							<Reveal delay={i * 0.12}>
								<Tag icon={icon} tone={tone} />
								<p className="mt-6 font-display text-[44px] leading-none font-semibold tracking-[-0.035em]">0{i + 1}</p>
								<h3 className="mt-3 text-xl">{title}</h3>
								<p className="mt-3 text-[15px] leading-normal text-muted">{text}</p>
							</Reveal>
						</li>
					))}
				</ol>
			</section>

			<Cta />
		</>
	);
}

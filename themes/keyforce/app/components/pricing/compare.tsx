import { Check, GraduationCap, Info, Search, ShieldCheck, Zap } from "lucide-react";
import { Reveal, Words } from "../animate";
import { Button, Tag, type Tone } from "../ui";

const columns = [
	["AI Audit", "Get started"],
	["Launch", "Get started"],
	["AI Partner", "Get started"],
	["Enterprise", "Talk to us"],
];

/** One value per column: true = included, false = not included, string = shown as is. */
type Row = [feature: string, hint: string, values: (boolean | string)[]];

const all = [true, true, true, true];
const fromLaunch = [false, true, true, true];
const fromPartner = [false, false, true, true];
const enterprise = [false, false, false, true];

const sections: { title: string; icon: typeof Search; tone: Tone; rows: Row[] }[] = [
	{
		title: "Discovery",
		icon: Search,
		tone: "mint",
		rows: [
			["Two-week workflow audit", "We shadow your team and document how work gets done.", all],
			["Stakeholder interviews", "Short sessions with the people who own each process.", all],
			["ROI estimate per use case", "Hours and cost saved for every opportunity we find.", all],
			["90-day AI roadmap", "What to build first, second and third.", all],
		],
	},
	{
		title: "Build",
		icon: Zap,
		tone: "lime",
		rows: [
			["Live automations", "Workflows running in production.", [false, "Up to 3", "Unlimited", "Unlimited"]],
			["CRM & tool integrations", "Connected to the systems you already use.", fromLaunch],
			["Custom AI agents", "Agents built for your own tasks and data.", fromPartner],
			["Monthly automation sprints", "New workflows shipped every month.", fromPartner],
			["Monitoring & alerts", "Failed runs are flagged to us.", fromLaunch],
		],
	},
	{
		title: "Training",
		icon: GraduationCap,
		tone: "coral",
		rows: [
			["Team onboarding session", "A walkthrough of everything we ship.", fromLaunch],
			["Role-based workshops", "Hands-on training for each team.", fromPartner],
			["Prompt playbooks & SOPs", "Written guides your team can reuse.", fromPartner],
			["On-site training days", "We train your people in your office.", enterprise],
		],
	},
	{
		title: "Support & Security",
		icon: ShieldCheck,
		tone: "teal",
		rows: [
			["Email support", "Reach us by email.", all],
			["Priority Slack support", "A shared channel with faster replies.", fromPartner],
			["Dedicated AI lead", "One named person who owns your roadmap.", enterprise],
			["SSO & data residency", "Single sign-on and a choice of data region.", enterprise],
			["SLA-backed response times", "Response times written into your contract.", enterprise],
		],
	},
];

// Below md the feature name takes its own line, so the four plans stay on screen.
const grid = "grid grid-cols-4 md:grid-cols-[2.5fr_repeat(4,1fr)]";

export function Compare() {
	return (
		<section className="wrap pt-8 lg:pt-12">
			<Words text="Compare plans" className="text-h2 text-center" />
			<div role="table" aria-label="Compare plans" className="mt-10 lg:mt-14">
				<div role="row" className={`sticky top-[73px] z-20 border-b border-line bg-white py-3 ${grid}`}>
					<span role="columnheader" aria-label="Feature" className="max-md:hidden" />
					{columns.map(([name, cta]) => (
						<div key={name} role="columnheader" className="min-w-0 px-0.5 text-center md:px-2">
							<p className="text-[13px] font-medium whitespace-nowrap md:text-base">{name}</p>
							<Button
								to="/contact"
								variant={name === "AI Partner" ? "primary" : "outline"}
								className="mt-2 h-8! w-full max-w-[96px] px-1! text-[11px]! whitespace-nowrap md:text-xs!"
							>
								{cta}
							</Button>
						</div>
					))}
				</div>

				{sections.map(({ title, icon, tone, rows }) => (
					<div key={title} role="rowgroup">
						<Reveal>
							<div role="row" className="border-b border-line pt-8 pb-3">
								<div role="rowheader">
									<Tag icon={icon} tone={tone}>
										<span className="text-base">{title}</span>
									</Tag>
								</div>
							</div>
							{rows.map(([feature, hint, values]) => (
								<div key={feature} role="row" className={`items-center border-b border-line py-3 transition-colors hover:bg-cream/60 ${grid}`}>
									<div role="rowheader" className="col-span-4 flex items-center gap-1.5 text-sm font-medium max-md:mb-2 md:col-span-1">
										{feature}
										<button type="button" aria-label={hint} className="group relative cursor-help p-0.5 text-muted">
											<Info className="size-3.5" />
											<span
												aria-hidden
												className="pointer-events-none invisible absolute bottom-full left-1/2 z-10 mb-1.5 w-44 -translate-x-1/2 rounded-lg bg-night px-3 py-2 text-left text-xs font-normal text-white opacity-0 transition-opacity group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100"
											>
												{hint}
											</span>
										</button>
									</div>
									{values.map((value, i) => (
										<div key={columns[i][0]} role="cell" className="flex justify-center text-sm">
											{value === true ? (
												<Check className="size-4 text-teal" aria-label="Included" />
											) : value === false ? (
												<span className="text-muted" aria-label="Not included" role="img">
													—
												</span>
											) : (
												value
											)}
										</div>
									))}
								</div>
							))}
						</Reveal>
					</div>
				))}
			</div>
		</section>
	);
}

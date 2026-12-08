import { CalendarCheck, Check, ChartLine, Newspaper, PenLine, Send, Sparkles, TrendingUp, Zap, type LucideIcon } from "lucide-react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { MockCard } from "../ui";

/** Product mock-up that steps through its four screens while on screen. */
function Flow({
	title,
	subtitle,
	icon,
	screens,
}: {
	title: string;
	subtitle: string;
	icon: LucideIcon;
	screens: [caption: string, body: ReactNode][];
}) {
	const ref = useRef<HTMLDivElement>(null);
	const inView = useInView(ref, { amount: 0.5 });
	const reduced = useReducedMotion();
	const [i, setI] = useState(2);

	useEffect(() => {
		if (!inView || reduced) return;
		const timer = setInterval(() => setI((n) => (n + 1) % screens.length), 2800);
		return () => clearInterval(timer);
	}, [inView, reduced, screens.length]);

	return (
		<div ref={ref} className="flex w-full justify-center">
			<MockCard title={title} subtitle={subtitle} icon={icon} step={i + 1} caption={`Step ${i + 1} of 4 · ${screens[i][0]}`}>
				<div className="h-[232px] overflow-hidden rounded-xl border border-line p-3">
					<AnimatePresence mode="wait" initial={false}>
						<motion.div
							key={i}
							className="flex h-full flex-col"
							initial={{ opacity: 0, y: 10 }}
							animate={{ opacity: 1, y: 0 }}
							exit={{ opacity: 0, y: -8 }}
							transition={{ duration: 0.25 }}
						>
							{screens[i][1]}
						</motion.div>
					</AnimatePresence>
				</div>
			</MockCard>
		</div>
	);
}

const avatarTones = ["bg-mint", "bg-amber", "bg-lime", "bg-coral"];

function Avatar({ name, tone = 0 }: { name: string; tone?: number }) {
	return (
		<span className={`grid size-6 shrink-0 place-items-center rounded-full text-[9px] font-semibold ${avatarTones[tone % 4]}`}>
			{name
				.split(" ")
				.map((w) => w[0])
				.join("")}
		</span>
	);
}

function Pill({ children, className = "bg-cream" }: { children: ReactNode; className?: string }) {
	return (
		<span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium ${className}`}>{children}</span>
	);
}

function Head({ title, children }: { title: string; children?: ReactNode }) {
	return (
		<div className="mb-2 flex items-center justify-between gap-2">
			<p className="truncate text-xs font-semibold">{title}</p>
			{children}
		</div>
	);
}

function Rows({ rows }: { rows: [name: string, detail: string, pill?: string, tone?: string][] }) {
	return (
		<ul className="grid gap-1.5">
			{rows.map(([name, detail, pill, tone], i) => (
				<motion.li
					key={name}
					initial={{ opacity: 0, x: -8 }}
					animate={{ opacity: 1, x: 0 }}
					transition={{ delay: 0.1 + i * 0.08 }}
					className="flex items-center gap-2 rounded-lg bg-cream/60 px-2 py-1"
				>
					<Avatar name={name} tone={i} />
					<span className="min-w-0 flex-1">
						<span className="block truncate text-[11px] font-semibold">{name}</span>
						<span className="block truncate text-[10px] text-muted">{detail}</span>
					</span>
					{pill && <Pill className={tone ?? "bg-white"}>{pill}</Pill>}
				</motion.li>
			))}
		</ul>
	);
}

function Recipient({ name, badge }: { name: string; badge: string }) {
	return (
		<div className="flex items-center gap-2 border-b border-line pb-2 text-[11px]">
			<span className="text-muted">To</span>
			<Avatar name={name} />
			<span className="flex-1 truncate font-medium">{name}</span>
			<Pill className="bg-lime">
				<Sparkles className="size-3" />
				{badge}
			</Pill>
		</div>
	);
}

export function AutomationMock() {
	return (
		<Flow
			title="Lead follow-up"
			subtitle="Workflow · runs 24/7"
			icon={Zap}
			screens={[
				[
					"New lead captured",
					<>
						<Head title="New leads">
							<Pill>HubSpot</Pill>
						</Head>
						<Rows
							rows={[
								["Sarah Chen", "Acme Co · Website form", "New", "bg-lime"],
								["Marcus Lee", "Lumen Labs · Referral", "Qualified"],
								["Ana Ruiz", "Orbit · LinkedIn", "Contacted"],
								["Priya Kapoor", "Hexa · Webinar", "Nurture"],
							]}
						/>
					</>,
				],
				[
					"Lead scored and qualified",
					<>
						<Rows rows={[["Sarah Chen", "Head of Ops · Acme Co", "92", "bg-lime"]]} />
						<div className="mt-3 grid grid-cols-3 gap-2">
							{[
								["Company", "Acme Co"],
								["Team size", "120"],
								["Intent", "High"],
							].map(([k, v]) => (
								<div key={k} className="rounded-lg border border-line p-2">
									<p className="text-[9px] text-muted uppercase">{k}</p>
									<p className="text-xs font-semibold">{v}</p>
								</div>
							))}
						</div>
						<p className="mt-3 rounded-lg bg-mint/25 p-2 text-[11px]">Visited pricing 3× this week · high intent</p>
						<div className="mt-auto flex gap-1.5">
							<Pill>SaaS</Pill>
							<Pill>Series B</Pill>
							<Pill>US</Pill>
							<span className="flex-1" />
							<Pill className="bg-lime">Qualified</Pill>
						</div>
					</>,
				],
				[
					"AI drafts a reply",
					<>
						<Recipient name="Sarah Chen" badge="AI draft" />
						<p className="mt-2 text-xs font-semibold">Quick idea for Acme’s ops team</p>
						<motion.p
							className="mt-2 text-[13px] leading-relaxed text-muted"
							initial={{ clipPath: "inset(0 0 100% 0)" }}
							animate={{ clipPath: "inset(0 0 0% 0)" }}
							transition={{ duration: 1.2, delay: 0.2 }}
						>
							Hi Sarah, thanks for reaching out! Teams your size save about 12 hours a week with us.
						</motion.p>
						<div className="mt-auto flex items-center justify-between text-[11px]">
							<span className="flex items-center gap-1 text-muted">
								<PenLine className="size-3" />
								Rewrite
							</span>
							<span className="flex items-center gap-1.5 rounded-full bg-brand px-3 py-1.5 font-medium text-white">
								Send
								<Send className="size-3" />
							</span>
						</div>
					</>,
				],
				[
					"Reply sent in 2 minutes",
					<>
						<p className="flex items-center gap-1.5 text-[11px] text-muted">
							<Check className="size-3.5 text-teal" />
							Email sent · 2 min after sign-up
						</p>
						<div className="mt-3 rounded-lg bg-cream p-2.5">
							<div className="flex items-center gap-2 text-[11px] font-semibold">
								<Avatar name="Sarah Chen" />
								<span className="flex-1">Sarah Chen</span>
								<span className="font-normal text-muted">now</span>
							</div>
							<p className="mt-1.5 text-xs">Thursday at 10:30 works for me!</p>
						</div>
						<div className="mt-auto flex items-center gap-3 rounded-lg border border-line p-2.5">
							<div className="text-center">
								<p className="text-[9px] text-muted">THU</p>
								<p className="font-display text-2xl leading-none">14</p>
							</div>
							<div className="min-w-0 flex-1">
								<p className="truncate text-[11px] font-semibold">Intro call with Sarah Chen</p>
								<p className="truncate text-[10px] text-muted">Thu · 10:30 – 11:00 · Google Meet</p>
							</div>
							<CalendarCheck className="size-4 text-teal" aria-label="Booked" />
						</div>
					</>,
				],
			]}
		/>
	);
}

export function OutreachMock() {
	return (
		<Flow
			title="Outbound campaign"
			subtitle="Email + LinkedIn · 128 leads"
			icon={Send}
			screens={[
				[
					"Researching each prospect",
					<>
						<Head title="Found a hook for each one">
							<Pill>128 leads</Pill>
						</Head>
						<Rows
							rows={[
								["Jordan Blake", "Raised a $20M Series B"],
								["Mia Torres", "Hiring 4 SDRs this month"],
								["Dev Patel", "Posted about RevOps"],
							]}
						/>
					</>,
				],
				[
					"Sequence scheduled",
					<>
						<Head title="Sequence for Jordan">
							<Pill className="bg-lime">Active</Pill>
						</Head>
						<ul className="grid gap-2">
							{[
								["Day 1 · Email", "Congrats on the Series B", "Sent"],
								["Day 3 · LinkedIn", "Connection request + note", "Scheduled"],
								["Day 6 · Email", "Short follow-up", "Scheduled"],
							].map(([day, what, status]) => (
								<li key={day} className="flex items-center gap-2 rounded-lg border border-line px-2.5 py-2">
									<span className="min-w-0 flex-1">
										<span className="block text-[11px] font-semibold">{day}</span>
										<span className="block truncate text-[10px] text-muted">{what}</span>
									</span>
									<Pill className={status === "Sent" ? "bg-mint" : "bg-cream"}>{status}</Pill>
								</li>
							))}
						</ul>
					</>,
				],
				[
					"Writing a personal opener",
					<>
						<Recipient name="Jordan Blake" badge="Personalized" />
						<p className="mt-2 text-xs font-semibold">Congrats on the Series B, Jordan</p>
						<p className="mt-2 text-[13px] leading-snug">
							<span className="box-decoration-clone bg-lime/60">Saw Northwind just raised its Series B. Congrats to you and the team!</span>
						</p>
						<p className="mt-2 text-[13px] text-muted">Here’s a faster way to scale outbound.</p>
						<p className="mt-auto flex items-center gap-1.5 text-[11px] text-muted">
							<Sparkles className="size-3" />
							Opener based on this week’s news
						</p>
					</>,
				],
				[
					"Replies routed to your inbox",
					<>
						<Head title="Replies">
							<span className="text-[10px] text-muted">Routed to your inbox</span>
						</Head>
						<Rows
							rows={[
								["Jordan Blake", "Let’s talk Tuesday", "Interested", "bg-lime"],
								["Mia Torres", "Can you share pricing?", "Question", "bg-amber"],
							]}
						/>
						<div className="mt-auto grid grid-cols-3 gap-2">
							{[
								["Open rate", "68%"],
								["Reply rate", "24%"],
								["Meetings", "9"],
							].map(([k, v]) => (
								<div key={k} className="rounded-lg bg-cream p-2">
									<p className="text-[9px] text-muted uppercase">{k}</p>
									<p className="font-display text-xl">{v}</p>
								</div>
							))}
						</div>
					</>,
				],
			]}
		/>
	);
}

const week: [day: string, date: number, slot?: [top: number, time: string, label: string]][] = [
	["Mon", 16, [4, "9:00", "Poll"]],
	["Tue", 17, [44, "12:00", "Tips"]],
	["Wed", 18, [64, "15:00", "Case"]],
	["Thu", 19],
	["Fri", 20, [22, "10:00", "Recap"]],
];

export function ContentMock() {
	return (
		<Flow
			title="Content studio"
			subtitle="Brand voice · 240 posts trained"
			icon={Newspaper}
			screens={[
				[
					"Taking your brief",
					<>
						<Rows rows={[["Keyforce voice", "Trained on 240 posts · clear, upbeat"]]} />
						<p className="mt-3 rounded-lg border border-line p-2.5 text-xs leading-relaxed">
							Write a launch post for LinkedIn about Keyforce 2.0. Keep it upbeat.
						</p>
						<div className="mt-auto flex flex-wrap gap-1.5">
							<Pill className="bg-mint">LinkedIn post</Pill>
							<Pill>Tone: upbeat</Pill>
							<Pill>Short</Pill>
							<Pill>Add image</Pill>
						</div>
					</>,
				],
				[
					"Drafting in your voice",
					<>
						<Head title="Draft · just now">
							<Pill className="bg-lime">On brand · 96%</Pill>
						</Head>
						<p className="text-[13px]">Meet Keyforce 2.0: automations that run while you sleep.</p>
						<div className="bg-accent mt-3 grid flex-1 place-items-center rounded-lg">
							<span className="font-display text-xl">Keyforce 2.0</span>
						</div>
					</>,
				],
				[
					"Finding the best time slot",
					<>
						<Head title="November · Week 47">
							<Pill>Finding a slot</Pill>
						</Head>
						<div className="grid flex-1 grid-cols-5 divide-x divide-line rounded-lg border border-line">
							{week.map(([day, date, slot]) => (
								<div key={day} className="flex flex-col items-center px-1 pt-2">
									<p className="text-[9px] text-muted uppercase">{day}</p>
									<p className={`mt-1 grid size-5 place-items-center rounded-full text-[10px] ${slot ? "" : "bg-ink text-white"}`}>{date}</p>
									<div className="relative mt-2 w-full flex-1">
										{slot ? (
											<div className="absolute inset-x-0 rounded-md bg-cream p-1" style={{ top: slot[0] }}>
												<p className="text-[9px] text-muted">{slot[1]}</p>
												<p className="truncate text-[10px] font-semibold">{slot[2]}</p>
											</div>
										) : (
											<motion.div
												className="h-10 rounded-md border border-teal bg-mint/20"
												animate={{ opacity: [0.3, 1, 0.3] }}
												transition={{ duration: 1.4, repeat: Infinity }}
											/>
										)}
									</div>
								</div>
							))}
						</div>
					</>,
				],
				[
					"Scheduled for Thu 9:00 AM",
					<>
						<Head title="Launch post">
							<Pill className="bg-lime">Thu · 9:00 AM</Pill>
						</Head>
						<ul className="grid gap-2">
							{["LinkedIn", "X", "Instagram", "Facebook"].map((channel, i) => (
								<li key={channel} className="flex items-center justify-between rounded-lg border border-line px-2.5 py-2 text-[11px]">
									<span className="font-semibold">{channel}</span>
									<motion.span
										className="flex items-center gap-1 text-muted"
										initial={{ opacity: 0 }}
										animate={{ opacity: 1 }}
										transition={{ delay: 0.3 + i * 0.25 }}
									>
										<Check className="size-3 text-teal" />
										Queued
									</motion.span>
								</li>
							))}
						</ul>
					</>,
				],
			]}
		/>
	);
}

const series = [
	["Leads", "bg-teal", "stroke-teal", "M0 62 L40 58 L80 52 L120 54 L160 42 L200 34 L240 16 L280 8"],
	["Revenue", "bg-coral", "stroke-coral", "M0 66 L40 64 L80 58 L120 52 L160 50 L200 42 L240 34 L280 28"],
	["Traffic", "bg-amber", "stroke-amber", "M0 70 L40 66 L80 68 L120 62 L160 60 L200 56 L240 52 L280 46"],
] as const;

function Chart() {
	return (
		<>
			<div className="grid grid-cols-3 gap-1.5">
				{[
					["Leads", "1,284", "38%"],
					["Revenue", "$86k", "21%"],
					["Traffic", "42k", "12%"],
				].map(([k, v, up]) => (
					<div key={k} className="rounded-lg bg-cream p-2">
						<p className="text-[9px] text-muted uppercase">{k}</p>
						<p className="font-display text-lg leading-tight">{v}</p>
						<p className="flex items-center gap-0.5 text-[9px] text-brand">
							<TrendingUp className="size-2.5" />
							{up} this week
						</p>
					</div>
				))}
			</div>
			<div className="mt-3 flex items-center gap-3 text-[10px]">
				{series.map(([label, dot]) => (
					<span key={label} className="flex items-center gap-1">
						<span className={`size-1.5 rounded-full ${dot}`} />
						{label}
					</span>
				))}
				<span className="ml-auto text-muted">Last 8 weeks</span>
			</div>
			<svg viewBox="0 0 280 76" preserveAspectRatio="none" className="mt-2 min-h-0 w-full flex-1" aria-hidden>
				{series.map(([label, , stroke, d]) => (
					<motion.path
						key={label}
						d={d}
						fill="none"
						strokeWidth={2}
						className={stroke}
						initial={{ pathLength: 0 }}
						animate={{ pathLength: 1 }}
						transition={{ duration: 1.2, delay: 0.2 }}
					/>
				))}
			</svg>
		</>
	);
}

export function AnalyticsMock() {
	return (
		<Flow
			title="Growth dashboard"
			subtitle="Weekly report · 3 sources"
			icon={ChartLine}
			screens={[
				[
					"Connecting your apps",
					<>
						<Head title="Data sources">
							<span className="text-[10px] text-muted">Connecting 3 apps</span>
						</Head>
						<Rows
							rows={[
								["Google Analytics", "Website traffic", "Linked", "bg-mint"],
								["HubSpot", "Leads and deals", "Linked", "bg-mint"],
								["Stripe", "Payments", "Linked", "bg-mint"],
							]}
						/>
					</>,
				],
				["Revenue and traffic added", <Chart />],
				[
					"AI spots what changed",
					<>
						<Chart />
						<div className="mt-2 flex items-center gap-2 rounded-lg bg-night px-2.5 py-1.5 text-white">
							<Sparkles className="size-3.5 text-lime" />
							<p className="text-[10px]">
								<span className="font-semibold">Leads +38%</span> · Spike from LinkedIn ads
							</p>
						</div>
					</>,
				],
				[
					"Weekly recap sent",
					<>
						<Head title="Weekly recap · Week of Nov 10">
							<Pill className="bg-lime">Ready</Pill>
						</Head>
						<ul className="grid gap-2.5 text-xs">
							{["Leads up 38% from LinkedIn ads", "Revenue hit $86k, a quarter high", "Tip: shift $2k to LinkedIn ads"].map((line) => (
								<li key={line} className="flex gap-2">
									<Check className="mt-0.5 size-3.5 shrink-0 text-teal" />
									{line}
								</li>
							))}
						</ul>
						<div className="mt-auto rounded-lg bg-cream p-2.5">
							<p className="text-[11px] font-semibold">Sent to #growth</p>
							<p className="text-[10px] text-muted">Every Monday at 9:00 AM</p>
						</div>
					</>,
				],
			]}
		/>
	);
}

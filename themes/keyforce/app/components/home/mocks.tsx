import {
	AtSign,
	BarChart3,
	BookOpen,
	Calendar,
	CalendarCheck,
	ChartLine,
	CircleDollarSign,
	ClipboardList,
	Copy,
	FileSignature,
	GraduationCap,
	Hash,
	Mail,
	MessageSquare,
	PenLine,
	Plug,
	Search,
	Send,
	Siren,
	Sparkles,
	Users,
	Video,
	Workflow,
	Zap,
} from "lucide-react";
import { Avatar, Bars, Bubble, Figures, Head, Item, Note, Pill, Row, type MockDef } from "./parts";

export const leadMock: MockDef = {
	icon: Zap,
	title: "Lead follow-up",
	subtitle: "Workflow · runs 24/7",
	steps: [
		[
			"New leads captured",
			<>
				<Head title="New leads" aside="HubSpot" />
				<Row active avatar="Sarah Chen" title="Sarah Chen" sub="Acme Co · Website form" aside={<Pill tone="good">New</Pill>} />
				<Row avatar="Marcus Lee" title="Marcus Lee" sub="Lumen Labs · Referral" aside={<Pill>Qualified</Pill>} />
				<Row avatar="Ana Ruiz" title="Ana Ruiz" sub="Orbit · LinkedIn" aside={<Pill>Contacted</Pill>} />
				<Row avatar="Priya Kapoor" title="Priya Kapoor" sub="Hexa · Webinar" aside={<Pill>Nurture</Pill>} />
			</>,
		],
		[
			"Scored as high intent",
			<>
				<Row avatar="Sarah Chen" title="Sarah Chen" sub="Head of Ops · Acme Co" aside={<Pill tone="good">92</Pill>} />
				<Figures items={[["Company", "Acme"], ["Team size", "120"], ["Intent", "High"]]} />
				<Note icon={Sparkles}>Visited pricing 3× this week · high intent</Note>
				<Item className="flex flex-wrap gap-1.5 pt-1">
					<Pill>SaaS</Pill>
					<Pill>Series B</Pill>
					<Pill>US</Pill>
					<Pill tone="good">Qualified</Pill>
				</Item>
			</>,
		],
		[
			"AI drafts a reply",
			<>
				<Head title="To Sarah Chen" aside="AI draft" />
				<Item className="text-[13px] font-semibold">Quick idea for Acme’s ops team</Item>
				<Bubble>Hi Sarah, thanks for reaching out! Teams your size save about 12 hours a week with us.</Bubble>
				<Item className="flex justify-between pt-2">
					<Pill>Rewrite</Pill>
					<Pill tone="solid">Send</Pill>
				</Item>
			</>,
		],
		[
			"Meeting booked",
			<>
				<Note icon={Send}>Email sent · 2 min after sign-up</Note>
				<Row avatar="Sarah Chen" title="Sarah Chen" sub="Thursday at 10:30 works for me!" aside={<span className="text-[10.5px] text-muted">now</span>} />
				<Row active icon={CalendarCheck} title="Intro call with Sarah Chen" sub="Thu · 10:30 – 11:00 · Google Meet" aside={<Pill tone="good">Booked</Pill>} />
			</>,
		],
	],
};

export const outreachMock: MockDef = {
	icon: Mail,
	title: "Outreach engine",
	subtitle: "Email + LinkedIn · personalised",
	steps: [
		[
			"Building the list",
			<>
				<Head title="Prospects" aside="128 leads" />
				<Row avatar="Jordan Blake" title="Jordan Blake" sub="CEO · Northwind" />
				<Row avatar="Mia Torres" title="Mia Torres" sub="COO · Lumen Labs" />
				<Row avatar="Dev Patel" title="Dev Patel" sub="Founder · Orbit" />
				<Item className="pt-1 text-right">
					<Pill tone="solid">Personalize 3</Pill>
				</Item>
			</>,
		],
		[
			"Researching each one",
			<>
				<Head title="Found a hook for each one" />
				<Row avatar="Jordan Blake" title="Jordan Blake" sub="Raised a $20M Series B" aside={<Pill tone="good">Ready</Pill>} />
				<Row avatar="Mia Torres" title="Mia Torres" sub="Hiring 4 SDRs this month" aside={<Pill tone="good">Ready</Pill>} />
				<Row avatar="Dev Patel" title="Dev Patel" sub="Posted about RevOps" aside={<Pill tone="warn">Researching…</Pill>} />
			</>,
		],
		[
			"Opener written",
			<>
				<Head title="To Jordan Blake" aside="Personalized" />
				<Item className="text-[13px] font-semibold">Congrats on the Series B, Jordan</Item>
				<Bubble>Saw Northwind just raised its Series B. Congrats to you and the team! Here’s a faster way to scale outbound.</Bubble>
				<Note icon={Sparkles}>Opener based on this week’s news</Note>
			</>,
		],
		[
			"Replies routed to your inbox",
			<>
				<Head title="Replies" aside="Routed to your inbox" />
				<Row avatar="Jordan Blake" title="Jordan Blake" sub="Let’s talk Tuesday" aside={<Pill tone="good">Interested</Pill>} />
				<Row avatar="Mia Torres" title="Mia Torres" sub="Can you share pricing?" aside={<Pill tone="warn">Question</Pill>} />
				<Figures items={[["Open rate", "68%"], ["Reply rate", "24%"], ["Meetings", "9"]]} />
			</>,
		],
	],
};

export const contentMock: MockDef = {
	icon: PenLine,
	title: "Content studio",
	subtitle: "Keyforce voice · on brand",
	steps: [
		[
			"Writing from a prompt",
			<>
				<Row icon={Sparkles} title="Keyforce voice" sub="Trained on 240 posts · clear, upbeat" />
				<Bubble>Write a launch post for LinkedIn about Keyforce 2.0. Keep it upbeat.</Bubble>
				<Item className="flex flex-wrap gap-1.5 pt-1">
					<Pill tone="good">LinkedIn post</Pill>
					<Pill>Tone: upbeat</Pill>
					<Pill>Short</Pill>
					<Pill>Add image</Pill>
				</Item>
			</>,
		],
		[
			"Draft ready",
			<>
				<Row avatar="Key Force" title="Keyforce" sub="Draft · just now" aside={<Pill tone="good">On brand · 96%</Pill>} />
				<Bubble>Meet Keyforce 2.0: automations that run while you sleep.</Bubble>
				<Item className="bg-deep grid h-24 place-items-center rounded-[10px] font-display text-2xl text-lime">2.0</Item>
			</>,
		],
		[
			"Finding a slot",
			<>
				<Head title="November" aside="Week 47" />
				<Item className="grid grid-cols-5 gap-1">
					{["Poll", "Tips", "Case", "Launch", "Recap"].map((t, i) => (
						<div key={t} className={`min-w-0 rounded-lg px-1 py-2 text-center ${i === 3 ? "bg-lime" : "bg-cream"}`}>
							<p className="text-[9.5px] text-muted">{["Mon", "Tue", "Wed", "Thu", "Fri"][i]}</p>
							<p className="text-sm font-semibold">{16 + i}</p>
							<p className="mt-3 truncate text-[9.5px] font-medium">{t}</p>
						</div>
					))}
				</Item>
				<Note icon={Calendar}>Launch post · Thu · 9:00 AM</Note>
			</>,
		],
		[
			"Published everywhere",
			<>
				<Head title="Launch post" aside="Thu · 9:00 AM" />
				{["LinkedIn", "X", "Instagram", "Facebook"].map((n, i) => (
					<Row key={n} title={n} aside={<Pill tone={i < 3 ? "good" : "warn"}>{i < 3 ? "Posted" : "Posting…"}</Pill>} />
				))}
			</>,
		],
	],
};

export const analyticsMock: MockDef = {
	icon: ChartLine,
	title: "Growth dashboard",
	subtitle: "Weekly report · 3 sources",
	steps: [
		[
			"Connecting your data",
			<>
				<Head title="Data sources" aside="Connecting 3 apps" />
				<Row icon={ChartLine} title="Google Analytics" sub="Website traffic" aside={<Pill tone="good">Connected</Pill>} />
				<Row icon={Users} title="HubSpot" sub="Leads and deals" aside={<Pill tone="good">Connected</Pill>} />
				<Row icon={CircleDollarSign} title="Stripe" sub="Payments" aside={<Pill tone="warn">Syncing</Pill>} />
			</>,
		],
		[
			"Revenue and traffic added",
			<>
				<Figures items={[["Leads", "1,284", "+38% this week"], ["Revenue", "$86k", "+21% this week"], ["Traffic", "42k", "+12% this week"]]} />
				<Head title="Leads" aside="Last 8 weeks" />
				<Bars data={[30, 38, 34, 50, 47, 62, 70, 96].map((v) => ["", v])} height={90} />
				<Note icon={Sparkles}>Leads +38% · spike from LinkedIn ads</Note>
			</>,
		],
		[
			"Writing the recap",
			<>
				<Row icon={ClipboardList} title="Weekly recap" sub="Week of Nov 10" aside={<Pill tone="good">Ready</Pill>} />
				<Bubble>Leads up 38% from LinkedIn ads</Bubble>
				<Bubble>Revenue hit $86k, a quarter high</Bubble>
				<Bubble>Tip: shift $2k to LinkedIn ads</Bubble>
			</>,
		],
		[
			"Sent to your team",
			<>
				<Row active icon={Hash} title="Sent to #growth" sub="Every Monday at 9:00 AM" aside={<Pill tone="good">Sent</Pill>} />
				<Figures items={[["Leads", "1,284"], ["Revenue", "$86k"], ["Traffic", "42k"]]} />
				<Note>No spreadsheets, no manual exports</Note>
			</>,
		],
	],
};

export const templateMock: MockDef = {
	icon: Workflow,
	title: "Template library",
	subtitle: "40+ ready-made workflows",
	steps: [
		[
			"Pick a template",
			<>
				<Head title="Popular templates" aside="40+ ready to use" />
				<Row icon={Users} title="Lead capture" sub="6 steps · Sales" />
				<Row active icon={FileSignature} title="Client onboarding" sub="4 steps · Ops" aside={<Pill tone="good">Popular</Pill>} />
				<Row icon={CircleDollarSign} title="Invoice reminders" sub="3 steps · Finance" />
				<Row icon={MessageSquare} title="Support triage" sub="5 steps · Support" />
			</>,
		],
		[
			"Review the steps",
			<>
				<Head title="Client onboarding" aside="4 steps · no code" />
				<Row active icon={FileSignature} title="Contract signed in HubSpot" aside={<Pill>Trigger</Pill>} />
				<Row icon={Hash} title="Create a client Slack channel" aside={<Pill>Action</Pill>} />
				<Row icon={Mail} title="Send the welcome kit" aside={<Pill>Action</Pill>} />
				<Row icon={Calendar} title="Book the kickoff call" aside={<Pill>Action</Pill>} />
			</>,
		],
		[
			"Connecting your apps",
			<>
				<Head title="Connect your apps" aside="1 of 3 connected" />
				<Row icon={Users} title="HubSpot" sub="Deals and contracts" aside={<Pill tone="good">Connected</Pill>} />
				<Row icon={Hash} title="Slack" sub="Client channels" aside={<Pill tone="solid">Connect</Pill>} />
				<Row icon={Calendar} title="Calendly" sub="Kickoff booking" aside={<Pill>Connect</Pill>} />
			</>,
		],
		[
			"Launched in 2 days",
			<>
				<Head title="First run" aside="Client onboarding" />
				{[
					["Contract signed in HubSpot", "10:42"],
					["Slack channel created", "10:42"],
					["Welcome kit sent", "10:43"],
					["Kickoff booked for Thursday", "10:44"],
				].map(([t, time]) => (
					<Note key={t}>
						{t} <span className="text-muted">· {time}</span>
					</Note>
				))}
			</>,
		],
	],
};

export const followUpMock: MockDef = {
	icon: Mail,
	title: "Follow-up assistant",
	subtitle: "Email + tasks · runs every day",
	steps: [
		[
			"Spotting quiet deals",
			<>
				<Head title="Open deals" aside="12 active" />
				<Row active avatar="Lumen Labs" title="Lumen Labs" sub="Proposal sent · Mon" aside={<Pill tone="warn">No reply · 3d</Pill>} />
				<Row avatar="North Wind" title="Northwind" sub="Contract out · Tue" aside={<Pill>On track</Pill>} />
				<Row avatar="Orbit" title="Orbit" sub="Demo done · Wed" aside={<Pill tone="good">Replied</Pill>} />
			</>,
		],
		[
			"Sent and opened",
			<>
				<Item className="text-[13px] font-semibold">Following up on the proposal</Item>
				<Bubble>Hi Mia, did the proposal reach you? Happy to walk your team through it this week.</Bubble>
				<Note icon={Send}>Sent 9:00 AM · Opened 9:14 AM</Note>
				<Figures items={[["Sent", "48"], ["Replies", "18"], ["Overdue", "1"]]} />
			</>,
		],
		[
			"Client replied",
			<>
				<Row avatar="Mia Torres" title="Mia Torres" sub="Looks good! Can you loop in our CFO?" />
				<Note icon={Sparkles}>AI turned this reply into a task</Note>
				<Row active icon={ClipboardList} title="Send pricing to Lumen’s CFO" sub="From Mia’s reply · due today" />
				<Item className="flex justify-between pt-1">
					<Pill>Assigned to Ana</Pill>
					<Pill tone="bad">High priority</Pill>
				</Item>
			</>,
		],
		[
			"Team notified",
			<>
				<Row icon={Sparkles} title="Keyforce AI" sub="Posted in Slack · 9:42" aside={<Pill>App</Pill>} />
				<Bubble>
					<b>@Ana</b> new task: send pricing to the Lumen Labs CFO.
				</Bubble>
				<Row icon={ClipboardList} title="Send pricing to Lumen’s CFO" sub="In progress · Ana" aside={<Pill tone="good">On it</Pill>} />
			</>,
		],
	],
};

const apps = [
	["Slack", Hash],
	["HubSpot", Users],
	["Notion", BookOpen],
	["GA4", BarChart3],
	["Stripe", CircleDollarSign],
	["Meta", AtSign],
	["Zoom", Video],
	["Zapier", Zap],
] as const;

export const integrationsMock: MockDef = {
	icon: Plug,
	title: "Integrations",
	subtitle: "100+ apps · two-way sync",
	steps: [
		[
			"Picking your tools",
			<>
				<Item className="flex items-center gap-2 rounded-[10px] bg-cream px-2.5 py-2 text-xs text-muted">
					<Search className="size-3.5" /> Search 100+ apps
				</Item>
				<Item className="grid grid-cols-4 gap-1.5">
					{apps.map(([name, Icon], i) => (
						<div key={name} className={`grid min-w-0 justify-items-center gap-1 rounded-[10px] border py-2.5 ${i < 6 ? "border-teal bg-mint/15" : "border-line"}`}>
							<Icon className="size-4" />
							<span className="max-w-full truncate text-[10px]">{name}</span>
						</div>
					))}
				</Item>
				<Item className="flex items-center justify-between pt-2">
					<span className="text-[11px] text-muted">Pick the tools you use</span>
					<Pill tone="solid">Connect 6 apps</Pill>
				</Item>
			</>,
		],
		[
			"Secure sign-in",
			<>
				<Head title="Connecting your apps" aside="Secure sign-in" />
				{apps.slice(0, 4).map(([name, Icon], i) => (
					<Row key={name} icon={Icon} title={name} aside={<Pill tone={i < 3 ? "good" : "warn"}>{i < 3 ? "Connected" : "Connecting…"}</Pill>} />
				))}
			</>,
		],
		[
			"12,480 records synced",
			<>
				<Item className="relative mx-auto h-44 w-full max-w-[260px]">
					<svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full stroke-teal" aria-hidden>
						{[[10, 15], [50, 8], [90, 15], [10, 85], [50, 92], [90, 85]].map(([x, y]) => (
							<line key={`${x}-${y}`} x1="50" y1="50" x2={x} y2={y} vectorEffect="non-scaling-stroke" strokeDasharray="4 4" />
						))}
					</svg>
					{apps.slice(0, 6).map(([name, Icon], i) => (
						<span
							key={name}
							title={name}
							className="absolute grid size-9 -translate-1/2 place-items-center rounded-xl border border-line bg-white shadow-sm"
							style={{ left: `${[10, 50, 90, 10, 50, 90][i]}%`, top: `${i < 3 ? (i === 1 ? 10 : 17) : i === 4 ? 90 : 83}%` }}
						>
							<Icon className="size-4" />
						</span>
					))}
					<span className="absolute top-1/2 left-1/2 grid size-12 -translate-1/2 place-items-center rounded-2xl bg-night font-display font-semibold text-lime">K</span>
				</Item>
				<Note>12,480 records synced · 0 errors · just now</Note>
			</>,
		],
		[
			"All in sync",
			<>
				<Head title="Live activity" aside="Running" />
				<Row icon={CircleDollarSign} title="Payment received" sub="$24,000 · Lumen Labs" aside={<span className="text-[10.5px] text-muted">10:02</span>} />
				<Row icon={Users} title="Deal marked as won" sub="Lumen Labs · annual plan" aside={<span className="text-[10.5px] text-muted">10:02</span>} />
				<Row icon={Hash} title="Posted in #sales" sub="New deal won: Lumen Labs, $24k" aside={<span className="text-[10.5px] text-muted">10:03</span>} />
				<Row icon={BookOpen} title="Client page created" sub="Onboarding checklist added" aside={<span className="text-[10.5px] text-muted">10:03</span>} />
			</>,
		],
	],
};

export const anomalyMock: MockDef = {
	icon: Siren,
	title: "Anomaly alerts",
	subtitle: "AI monitoring · around the clock",
	steps: [
		[
			"Drop detected",
			<>
				<Item className="flex items-end justify-between">
					<div>
						<p className="text-[10px] font-semibold text-muted uppercase">Checkout conversion</p>
						<p className="font-display text-2xl font-semibold">3.8%</p>
					</div>
					<Pill tone="bad">Dropping</Pill>
				</Item>
				<Bars data={[["1:00", 82], ["", 86], ["1:30", 80], ["", 84], ["2:00", 72], ["", 48], ["Now", 34]]} />
				<Note icon={Siren}>About $1,200 in sales at risk per hour</Note>
			</>,
		],
		[
			"AI finds the likely cause",
			<>
				<Row icon={Siren} title="Checkout conversion down 18%" sub="Last hour · since 2:14 PM" />
				<Note icon={Sparkles}>AI found the likely cause</Note>
				<Bubble>Stripe payment errors since 2:14 PM</Bubble>
				<Item className="flex flex-wrap gap-1.5 pt-1">
					<Pill tone="bad">212 failed payments</Pill>
					<Pill>Mobile Safari only</Pill>
				</Item>
			</>,
		],
		[
			"Team notified in Slack",
			<>
				<Head title="Notify the right people" aside="Owns checkout" />
				<Item className="flex flex-wrap items-center gap-1.5">
					<Avatar name="Leo H" />
					<Avatar name="Priya N" />
					<Pill>#eng-oncall</Pill>
				</Item>
				<Row icon={Sparkles} title="Keyforce AI" sub="Sent 2:16 PM" aside={<Pill>App</Pill>} />
				<Bubble>Checkout down 18% since 2:14 PM. Stripe errors. @Leo can you check?</Bubble>
			</>,
		],
		[
			"Back to normal",
			<>
				<Figures items={[["Conversion", "3.4%"], ["Fixed", "2:31"], ["Status", "OK"]]} />
				<Bars data={[34, 40, 58, 66, 74, 80, 84].map((v) => ["", v])} />
				<Note>Fix shipped by Leo · checking that it holds</Note>
			</>,
		],
	],
};

export const askMock: MockDef = {
	icon: MessageSquare,
	title: "Ask your data",
	subtitle: "GA4 · HubSpot · Stripe",
	steps: [
		[
			"Plain English in",
			<>
				<Head title="Ask your data anything" />
				<Item className="flex flex-wrap gap-1.5">
					<Pill>Top channel last month?</Pill>
					<Pill>Why did leads drop?</Pill>
					<Pill>Forecast next quarter</Pill>
				</Item>
				<Item className="mt-16 flex items-center gap-2 rounded-[10px] border border-teal px-3 py-2 text-xs">
					<span className="min-w-0 flex-1">Which channel drove the most revenue last month?</span>
					<Send className="size-4 shrink-0 text-brand" />
				</Item>
			</>,
		],
		[
			"Answer with a chart",
			<>
				<Bubble>LinkedIn drove the most: $42k, or 43% of all revenue.</Bubble>
				<Head title="October revenue" aside="+21% vs Sep" />
				<Bars data={[["LinkedIn", 96], ["Google", 62], ["Email", 40], ["Organic", 30]]} height={90} />
			</>,
		],
		[
			"Asking a follow-up",
			<>
				<Head title="Revenue by channel" aside="Oct vs Sep" />
				<Bars data={[["LinkedIn", 96], ["", 70], ["Google", 62], ["", 58], ["Email", 40], ["", 34]]} height={110} />
				<Note icon={Sparkles}>Compare to September: up 21%</Note>
			</>,
		],
		[
			"Shared with the team",
			<>
				<Row icon={Hash} title="#growth" sub="12 members" aside={<Pill tone="solid">Share</Pill>} />
				<Row icon={Send} title="Post to #growth" aside={<span className="text-[10.5px] text-muted">9:12 AM</span>} />
				<Row active icon={ClipboardList} title="Add to Monday recap" aside={<Pill tone="good">Updates daily</Pill>} />
			</>,
		],
	],
};

export const trainingMock: MockDef = {
	icon: GraduationCap,
	title: "Team AI program",
	subtitle: "Workshops · playbooks · certification",
	steps: [
		[
			"Tracks for every role",
			<>
				<Head title="AI Fundamentals" aside="4 weeks · 3 role tracks" />
				<Row icon={Users} title="Sales track" sub="Prospecting and CRM" aside={<Pill>+15</Pill>} />
				<Row icon={Workflow} title="Ops track" sub="Inbox and reporting" aside={<Pill>+13</Pill>} />
				<Row icon={MessageSquare} title="Support track" sub="Replies and triage" aside={<Pill>+13</Pill>} />
				<Item className="pt-1 text-right">
					<Pill tone="solid">Invite team</Pill>
				</Item>
			</>,
		],
		[
			"Live workshop in progress",
			<>
				<Item className="bg-deep grid h-28 place-items-center rounded-[10px] text-white">
					<div className="text-center">
						<Video className="mx-auto size-6 text-lime" />
						<p className="mt-2 text-xs font-medium">Ops workshop · Week 1</p>
						<p className="text-[10.5px] text-white/70">38 joined</p>
					</div>
				</Item>
				<Row avatar="Dev Patel" title="Dev" sub="Can it draft replies in our tone?" />
				<Note>Recording and slides shared</Note>
			</>,
		],
		[
			"Copied on day one",
			<>
				<Head title="Prompt playbooks" aside="24 ready to use" />
				<Row active icon={Mail} title="Reply to a new lead" sub="Sales · used 128 times" aside={<Pill tone="solid">Copied</Pill>} />
				<Row icon={ClipboardList} title="Summarize a client call" sub="Ops · used 96 times" aside={<Pill>Copy</Pill>} />
				<Row icon={ChartLine} title="Draft the weekly report" sub="Ops · used 88 times" aside={<Pill>Copy</Pill>} />
				<Note icon={Copy}>Copied to clipboard · 312 uses this week</Note>
			</>,
		],
		[
			"Team certified",
			<>
				<Figures items={[["Certified", "36/50"], ["AI usage", "3.4×"], ["Hours/wk", "120"]]} />
				<Row icon={MessageSquare} title="Office hours · Fridays 2 PM" sub="12 questions answered this week" />
				<Row icon={Calendar} title="Next cohort starts Dec 2" sub="8 on the waitlist" />
			</>,
		],
	],
};

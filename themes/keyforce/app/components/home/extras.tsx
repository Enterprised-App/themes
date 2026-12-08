import {
	ArrowRight,
	Bot,
	Brain,
	Calendar,
	Check,
	CircleDollarSign,
	Cloud,
	CreditCard,
	Globe,
	Hash,
	Hexagon,
	Leaf,
	MessagesSquare,
	Mountain,
	Network,
	NotebookText,
	PenTool,
	Briefcase,
	ShoppingBag,
	Sparkle,
	Triangle,
	Users,
	Video,
	Waves,
	Zap,
	Headset,
	Orbit,
} from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router";
import { Reveal, Words } from "../animate";
import { PricingCards } from "../pricing-cards";
import { Eyebrow } from "../ui";

// Invented placeholder wordmarks, not real companies.
const logos = [
	[Mountain, "Northbeam"],
	[Waves, "Quillstack"],
	[Hexagon, "Halvard"],
	[Triangle, "Mosaiq"],
	[Leaf, "Fernmoor"],
	[Orbit, "Orvane"],
	[Sparkle, "Tesselry"],
] as const;

export function Logos() {
	return (
		<section className="wrap py-16 text-center lg:py-20">
			<Eyebrow>Trusted by teams putting AI to work</Eyebrow>
			<ul className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-5 lg:gap-x-9">
				{logos.map(([Icon, name], i) => (
					<li key={name}>
						<Reveal delay={i * 0.06} y={10} className="flex items-center gap-1.5 font-display text-lg font-semibold tracking-[-0.03em] text-ink/45">
							<Icon className="size-5" />
							{name}
						</Reveal>
					</li>
				))}
			</ul>
		</section>
	);
}

const tools = [
	[
		["Zoom", Video],
		["Meet", Calendar],
		["Slack", Hash],
		["Teams", MessagesSquare],
		["Chrome", Globe],
		["Notion", NotebookText],
		["HubSpot", Network],
		["Salesforce", Cloud],
		["Zapier", Zap],
	],
	[
		["OpenAI", Bot],
		["Anthropic", Brain],
		["LinkedIn", Briefcase],
		["Stripe", CircleDollarSign],
		["PayPal", CreditCard],
		["Shopify", ShoppingBag],
		["Figma", PenTool],
		["Intercom", Headset],
		["Attio", Users],
	],
] as const;

export function Integrations() {
	return (
		<section className="panel bg-cream py-14 text-center lg:py-20">
			<div className="wrap">
				<Eyebrow>150+ integrations</Eyebrow>
				<Words text="Connect Keyforce with the tools you already use" className="text-h2 mx-auto mt-4 max-w-[680px]" />
				<Reveal delay={0.15}>
					<p className="text-lead mx-auto mt-4 max-w-[480px]">
						Our AI systems plug straight into your existing stack, so nothing has to change on day one.
					</p>
					<Link to="/services" className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-medium hover:text-brand">
						View all integrations <ArrowRight className="size-4" />
					</Link>
				</Reveal>
				<div className="mt-10 grid gap-3">
					{tools.map((row, r) => (
						<ul key={r} className="flex flex-wrap justify-center gap-2.5 lg:gap-3">
							{row.map(([name, Icon], i) => (
								<motion.li
									key={name}
									initial={{ opacity: 0, scale: 0.7 }}
									whileInView={{ opacity: 1, scale: 1 }}
									viewport={{ once: true }}
									transition={{ delay: (r * 5 + i) * 0.035 }}
									whileHover={{ y: -4 }}
									className="grid size-[76px] place-content-center justify-items-center gap-1.5 rounded-2xl border border-line bg-white shadow-sm md:size-[70px] lg:size-[88px]"
								>
									<Icon className="size-6 text-brand" />
									<span className="text-[11px] font-medium">{name}</span>
								</motion.li>
							))}
						</ul>
					))}
				</div>
			</div>
		</section>
	);
}

export function Pricing() {
	return (
		<section className="wrap pt-16 lg:pt-24">
			<div className="mb-10 grid items-end gap-5 lg:grid-cols-[1fr_320px] lg:gap-16">
				<Words text="Pick the engagement that fits where you are with AI" className="text-h2 max-w-[540px]" />
				<Reveal delay={0.15}>
					<p className="text-[15px] leading-relaxed text-muted">
						Start with a fixed-scope audit, ship your first automations, then keep improving with a monthly AI partner.
					</p>
					<div className="mt-3 flex flex-wrap gap-2">
						{["Fixed-scope pricing", "No long-term lock-in"].map((t) => (
							<span key={t} className="flex items-center gap-1.5 rounded-lg bg-cream px-2.5 py-1 text-xs font-medium">
								<Check className="size-3 text-teal" />
								{t}
							</span>
						))}
					</div>
				</Reveal>
			</div>
			<PricingCards />
			<p className="mt-6 text-center text-xs text-muted">
				All plans include a dedicated implementation lead. Prices in USD, excluding taxes.
			</p>
		</section>
	);
}

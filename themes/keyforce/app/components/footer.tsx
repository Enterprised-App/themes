import { Link } from "react-router";
import { useSite } from "../lib/site";
import { Logo } from "./logo";

type Column = { title: string; links: [string, string][] }[];

const columns: Column[] = [
	[
		{
			title: "Services",
			links: [["Automation", "/services"], ["Outreach", "/services"], ["Content", "/services"], ["Analytics", "/services"], ["AI Training", "/#ai-training"]],
		},
		{
			title: "Features",
			links: [["Workflow templates", "/services"], ["Email follow-ups", "/services"], ["AI weekly reports", "/services"], ["Anomaly alerts", "/services"], ["Ask your data", "/services"], ["Team certification", "/#ai-training"]],
		},
	],
	[
		{
			title: "Integrations",
			links: [["HubSpot", "/services"], ["Slack", "/services"], ["Notion", "/services"], ["Stripe", "/services"], ["Zapier", "/services"], ["All integrations", "/services"]],
		},
		{ title: "Solutions", links: [["For startups", "/pricing"], ["For growing teams", "/pricing"], ["For enterprises", "/pricing"]] },
	],
	[
		{ title: "Resources", links: [["Blog", "/blog"], ["Pricing", "/pricing"], ["FAQ", "/#faq"]] },
		{ title: "Support", links: [["Contact us", "/contact"], ["Book a free audit", "/contact"]] },
		{ title: "Company", links: [["About us", "/pages/about"], ["Careers", "/pages/about"]] },
	],
];

export function Footer() {
	const { name, pages } = useSite();
	const legal = pages.filter((p) => p.slug !== "about");
	return (
		<footer className="panel mt-8 mb-3 bg-night text-white lg:mb-8">
			<div className="wrap py-12 lg:py-20">
				<div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
					<div className="flex flex-col justify-between gap-8">
						<p className="max-w-[320px] font-display text-3xl leading-[1.1] font-medium tracking-[-0.03em]">
							Put AI to work where it matters.
						</p>
						<Logo />
					</div>
					<div className="grid grid-cols-2 gap-x-14 gap-y-8 md:grid-cols-3">
						{columns.map((groups, i) => (
							<div key={i} className="grid content-start gap-7">
								{groups.map((g) => (
									<div key={g.title}>
										<p className="text-sm font-semibold">{g.title}</p>
										<ul className="mt-3 grid gap-2.5">
											{g.links.map(([label, to]) => (
												<li key={label}>
													<Link to={to} className="text-xs font-medium text-white/80 hover:text-lime">
														{label}
													</Link>
												</li>
											))}
										</ul>
									</div>
								))}
							</div>
						))}
					</div>
				</div>
				<div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-white/12 pt-8 text-xs text-white/70">
					<div className="flex gap-6">
						{legal.map((p) => <Link key={p.slug} to={`/pages/${p.slug}`}>{p.title}</Link>)}
						<Link to="/contact">Contact</Link>
					</div>
					<p>© {new Date().getFullYear()} {name}. All rights reserved.</p>
				</div>
			</div>
		</footer>
	);
}

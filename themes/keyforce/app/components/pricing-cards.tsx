import { Check, GraduationCap, LifeBuoy, Search, Zap, type LucideIcon } from "lucide-react";
import { Reveal } from "./animate";
import { Button, Tag } from "./ui";
import { useSite } from "../lib/site";

const icons: Record<string, LucideIcon> = { Discovery: Search, Build: Zap, Training: GraduationCap, Support: LifeBuoy };

export function PricingCards() {
	const { plans } = useSite();
	return (
		<div className="grid gap-4 lg:grid-cols-3 lg:items-end">
			{plans.map((plan, i) => {
				const hot = plan.popular;
				return (
					<Reveal key={plan.name} delay={i * 0.1}>
						<div className={`rounded-3xl p-1.5 ${hot ? "bg-deep text-white shadow-xl" : "bg-cream"}`}>
							{hot && <p className="px-3 pt-1 pb-2 text-[11px] font-semibold tracking-widest text-lime uppercase">Most popular</p>}
							<div className={`rounded-[18px] p-5 ${hot ? "bg-white/10" : "bg-white shadow-sm"}`}>
								<h3 className="text-2xl">{plan.name}</h3>
								<p className={`text-xs ${hot ? "text-white/70" : "text-muted"}`}>{plan.kind}</p>
								<p className="mt-8 flex items-baseline gap-1">
									{plan.from && <span className="text-xs opacity-60">From</span>}
									<span className="font-display text-5xl font-semibold tracking-[-0.04em]">{plan.price}</span>
									<span className="text-xs opacity-60">{plan.unit}</span>
								</p>
								<Button to="/contact" variant={hot ? "light" : "primary"} className="mt-4 w-full">
									{plan.cta}
								</Button>
							</div>
							<div className="p-4">
								<p className="text-xs opacity-60">{plan.intro}</p>
								{plan.groups.map((g) => (
									<div key={g.title} className={`mt-3 border-b pb-3 last:border-0 ${hot ? "border-white/12" : "border-line"} ${g.excluded ? "opacity-40" : ""}`}>
										<Tag icon={icons[g.title]}>
											{g.title}
											{g.excluded && <span className="rounded bg-line px-1.5 text-[10px] text-ink">Not included</span>}
										</Tag>
										<ul className="mt-2.5 grid gap-2.5">
											{g.items.map((item) => (
												<li key={item} className="flex gap-2 text-sm">
													<Check className={`mt-0.5 size-3.5 shrink-0 ${hot ? "text-lime" : "text-teal"}`} />
													{item}
												</li>
											))}
										</ul>
									</div>
								))}
							</div>
						</div>
					</Reveal>
				);
			})}
		</div>
	);
}

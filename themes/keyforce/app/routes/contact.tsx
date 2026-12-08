import { storeFromMatches } from "@enterprised/commerce";
import { Globe, Mail, Phone } from "lucide-react";
import type { MetaFunction } from "react-router";
import { Reveal } from "../components/animate";
import { Cta } from "../components/cta";
import { LeadHero } from "../components/lead-hero";
import { Stats } from "../components/stats";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Contact | ${s.name}`, `Tell ${s.name} about your team and goals, and find where AI fits in your business.`);
};

export default function Contact() {
	const { store } = useSite();
	const c = store.contact ?? {};
	const details = [c.email && ([Mail, c.email, `mailto:${c.email}`] as const), c.phone && ([Phone, c.phone, `tel:${c.phone.replace(/[^\d+]/g, "")}`] as const), c.address && ([Globe, c.address] as const)].filter(Boolean) as (readonly [typeof Mail, string, string?])[];
	return (
		<>
			<LeadHero eyebrow="Contact us" title="Let’s find where AI fits in your business" lead="Tell us a little about your team and goals. We’ll set up a free 30-minute call to map your biggest opportunities and answer any questions.">
				<ul className="mt-6 space-y-3 [text-shadow:0_1px_8px_#06362b80]">
					{details.map(([Icon, text, href], i) => (
						<li key={text}>
							<Reveal delay={0.3 + i * 0.08} className="flex items-center gap-3 font-medium">
								<Icon className="size-[18px] shrink-0" />
								{href ? <a href={href}>{text}</a> : text}
							</Reveal>
						</li>
					))}
				</ul>
			</LeadHero>
			<Stats />
			<Cta />
		</>
	);
}

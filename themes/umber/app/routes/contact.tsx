import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Reveal } from "../components/animate";
import { ContactForm } from "../components/contact-form";
import { PageHead } from "../components/page-head";
import { meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Contact · ${s.name}`, `Start a project with ${s.name}.`);
};

export default function Contact() {
	const { p, contact } = useSite();
	const facts = [
		["Email", contact.email && <a href={`mailto:${contact.email}`} className="break-all hover:text-bone">{contact.email}</a>],
		["Phone", contact.phone && <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="hover:text-bone">{contact.phone}</a>],
		["Studio", contact.address],
		["Reply time", p.contact?.replyTime],
	].filter((f) => f[1]);
	return (
		<>
			<PageHead title={p.contact?.heading ?? "Have a story worth telling?"} left={p.contact?.cta ?? "Commissions, collaborations & kind words"} />
			<div className="grid border-b border-rule lg:grid-cols-[0.55fr_1fr]">
				<div className="cell grid content-start gap-8 border-b border-rule py-10 md:py-14 lg:border-r lg:border-b-0">
					{facts.map(([label, value]) => (
						<Reveal key={label as string}>
							<p className="text-mono">{label}</p>
							<div className="mt-3 text-[17px] text-ash">{value}</div>
						</Reveal>
					))}
				</div>
				<div className="cell py-10 md:py-14"><Reveal><ContactForm /></Reveal></div>
			</div>
		</>
	);
}

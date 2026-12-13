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

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
	return (
		<div className="border-t border-black pt-3">
			<p className="text-[12px] font-semibold tracking-[-0.02em] text-faint uppercase">{label}</p>
			<div className="mt-2 text-[18px] font-semibold tracking-[-0.03em] md:text-[20px]">{children}</div>
		</div>
	);
}

export default function Contact() {
	const { p, contact } = useSite();
	return (
		<>
			<PageHead label="Contact" title={p.contact?.heading ?? "Let’s talk."} lead={p.contact?.cta} />
			<div className="container-page mt-14 grid gap-14 pb-20 md:mt-20 md:pb-28 lg:grid-cols-[360px_1fr] lg:gap-20">
				<Reveal className="grid content-start gap-8">
					{contact.email && <Fact label="Email"><a href={`mailto:${contact.email}`} className="break-all hover:opacity-60">{contact.email}</a></Fact>}
					{contact.phone && <Fact label="Phone"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="font-num hover:opacity-60">{contact.phone}</a></Fact>}
					{contact.address && <Fact label="Studio">{contact.address}</Fact>}
					{p.contact?.replyTime && <Fact label="Reply time">{p.contact.replyTime}</Fact>}
				</Reveal>
				<Reveal delay={0.1}><ContactForm /></Reveal>
			</div>
		</>
	);
}

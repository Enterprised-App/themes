import { storeFromMatches } from "@enterprised/commerce";
import type { MetaFunction } from "react-router";
import { Appear, Words } from "../components/animate";
import { ContactForm } from "../components/contact-form";
import { Fact, meta as pageMeta } from "../components/ui";
import { useSite } from "../lib/site";

export const meta: MetaFunction = ({ matches }) => {
	const s = storeFromMatches(matches);
	return pageMeta(`Contact · ${s.name}`, `Start a project with ${s.name}.`);
};

export default function Contact() {
	const { p, contact } = useSite();
	return (
		<div className="container-page pt-13 pb-18 md:pt-21 md:pb-24 lg:pt-26 lg:pb-30">
			<Appear delay={0.1} y={10} duration={0.8}><p className="text-label">Contact</p></Appear>
			<Words as="h1" onLoad text="Say hello." className="text-hero mt-8" />
			<Appear delay={0.45} className="mt-10 grid gap-16 md:mt-14 md:gap-18 lg:mt-18 lg:grid-cols-[360px_1fr] lg:gap-16">
				<div className="grid content-start gap-10 pt-4.5">
					{contact.email && <Fact label="Email"><a href={`mailto:${contact.email}`} className="underline underline-offset-4 hover:text-accent">{contact.email}</a></Fact>}
					{contact.phone && <Fact label="Phone"><a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="underline underline-offset-4 hover:text-accent">{contact.phone}</a></Fact>}
					{contact.address && <Fact label="Studio">{contact.address}</Fact>}
					{p.contact?.replyTime && <Fact label="Reply time">{p.contact.replyTime}</Fact>}
				</div>
				<ContactForm />
			</Appear>
		</div>
	);
}

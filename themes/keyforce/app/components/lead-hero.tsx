// A green hero panel with the enquiry form beside a heading: the contact page, and the page for each service and city.
import type { ReactNode } from "react";
import { Reveal, Words } from "./animate";
import { LeadForm } from "./lead-form";
import { Eyebrow } from "./ui";

export function LeadHero({ eyebrow, title, lead, service, city, id, as = "h1", children }: { as?: "h1" | "h2"; eyebrow: ReactNode; title: string; lead: string; service?: string; city?: string; id?: string; children?: ReactNode }) {
	return (
		<section className="panel bg-hero mt-4 py-8 text-white md:py-14 lg:py-20">
			<div className="mx-auto grid max-w-[1312px] items-center gap-10 px-4 md:px-8 lg:grid-cols-[460px_1fr] lg:gap-[72px] lg:px-16">
				<Reveal className="mx-auto w-full max-w-[560px]"><LeadForm id={id} service={service} city={city} /></Reveal>
				<div className="mx-auto w-full max-w-[560px] pb-4 lg:max-w-[700px] lg:pb-0">
					<Eyebrow className="text-white/90">{eyebrow}</Eyebrow>
					<Words as={as} text={title} className="text-h2 mt-4 max-w-[600px] [text-shadow:0_1px_12px_#06362b55]" />
					<Reveal delay={0.2}><p className="mt-5 text-base leading-[1.55] md:text-lg [text-shadow:0_1px_8px_#06362b80]">{lead}</p></Reveal>
					{children}
				</div>
			</div>
		</section>
	);
}

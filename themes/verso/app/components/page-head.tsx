import type { ReactNode } from "react";
import { Rise, Words } from "./animate";

/** The top of an inner page: a small label, a big heading and an optional lead. */
export function PageHead({ label, title, lead, children }: { label?: string; title: string; lead?: string; children?: ReactNode }) {
	return (
		<div className="container-page pt-32 md:pt-40">
			{label && <Rise y={30}><p className="text-label text-muted">{label}</p></Rise>}
			<Words as="h1" delay={0.1} text={title} className="mt-5 max-w-[1000px] text-[52px] leading-[0.95] font-semibold tracking-[-0.055em] md:text-[88px] lg:text-[120px]" />
			{lead && <Rise y={40} delay={0.25}><p className="text-lead mt-6 max-w-[560px] md:text-[18px]">{lead}</p></Rise>}
			{children}
		</div>
	);
}

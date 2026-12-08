import { Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useSite } from "../lib/site";
import { SectionHeading } from "./ui";

export function Faq() {
	const [open, setOpen] = useState<number | null>(null);
	const { faqs } = useSite();
	if (!faqs.length) return null;
	return (
		<section id="faq" className="wrap scroll-mt-24 py-16 lg:py-24">
			<SectionHeading eyebrow="FAQ" title="Frequently asked questions" />
			<div className="mx-auto mt-10 max-w-[768px]">
				{faqs.map(({ q, a }, i) => (
					<div key={q} className="border-b border-line">
						<button
							type="button"
							aria-expanded={open === i}
							onClick={() => setOpen(open === i ? null : i)}
							className="flex w-full cursor-pointer items-center gap-4 py-5 text-left text-[15px] font-medium md:text-base"
						>
							<span className="grid size-8 shrink-0 place-items-center rounded-lg bg-cream">
								<Plus className={`size-4 transition-transform ${open === i ? "rotate-45" : ""}`} />
							</span>
							{q}
						</button>
						<AnimatePresence initial={false}>
							{open === i && (
								<motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
									<p className="pb-5 pl-12 text-[15px] leading-relaxed text-muted">{a}</p>
								</motion.div>
							)}
						</AnimatePresence>
					</div>
				))}
			</div>
		</section>
	);
}

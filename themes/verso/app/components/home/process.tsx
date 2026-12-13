import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useSite } from "../../lib/site";
import { snappy, Words } from "../animate";

/** Black band: the steps of a project. The open step is white; the others wait in grey until hovered or tapped. */
export function Process({ heading = "A refined process built on clarity." }: { heading?: string }) {
	const { p } = useSite();
	const steps = p.process ?? [];
	const [open, setOpen] = useState(0);
	if (!steps.length) return null;
	return (
		<section className="bg-ink py-20 text-paper md:py-28 lg:py-32">
			<div className="container-page">
				<div className="lg:pl-[calc(25%+10px)]">
					<Words text={heading} className="text-display max-w-[700px]" />
				</div>
				<div className="mt-14 md:mt-20">
					{steps.map((s, i) => {
						const on = open === i;
						return (
							<motion.div key={s.title} initial={{ opacity: 0, x: -32 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, amount: 0.6 }} transition={{ ...snappy, delay: i * 0.06 }}>
								<button
									type="button"
									onMouseEnter={() => setOpen(i)}
									onFocus={() => setOpen(i)}
									onClick={() => setOpen(i)}
									aria-expanded={on}
									className={`grid w-full cursor-pointer grid-cols-[48px_1fr_auto] items-baseline gap-x-4 border-b border-white/15 py-6 text-left transition-colors duration-500 md:grid-cols-[1fr_3fr_auto] md:py-7 ${on ? "text-paper" : "text-white/45"}`}
								>
									<span className="font-num text-[14px] font-semibold">{String(i + 1).padStart(3, "0")}</span>
									<span>
										<span className="block text-[24px] leading-[1.3] font-semibold tracking-[-0.04em] md:text-[30px]">{s.title}</span>
										<AnimatePresence initial={false}>
											{on && (
												<motion.span className="block overflow-hidden" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
													<span className="text-body block max-w-[520px] pt-4 text-white/80 md:text-[16px]">{s.text}</span>
												</motion.span>
											)}
										</AnimatePresence>
									</span>
									{s.duration ? <span className="text-[12px] font-semibold tracking-[-0.02em] uppercase md:text-[14px]">{s.duration}</span> : <span />}
								</button>
							</motion.div>
						);
					})}
				</div>
			</div>
		</section>
	);
}

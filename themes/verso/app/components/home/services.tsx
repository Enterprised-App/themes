import { money } from "@enterprised/commerce";
import { motion } from "motion/react";
import { useState } from "react";
import { useSite } from "../../lib/site";
import { Flip, spring } from "../animate";
import { Arrow } from "../ui";

type Service = { title: string; text: string; price?: number; image?: string };

function Card({ s, n, currency }: { s: Service; n: number; currency: string }) {
	return (
		<div className="grid h-full gap-5 bg-paper p-4 md:grid-cols-[1fr_1fr] md:gap-8 md:p-5 lg:p-6">
			<div className="flex flex-col p-1 md:p-3">
				<p className="text-[12px] font-semibold tracking-[-0.03em] text-faint uppercase">What we offer</p>
				<h3 className="text-heading mt-2">{s.title}</h3>
				<p className="text-body mt-5 text-muted md:mt-8 md:text-[16px]">{s.text}</p>
				{s.price != null && (
					<div className="mt-8 md:mt-auto md:pt-10">
						<p className="text-[12px] font-semibold tracking-[-0.03em] text-faint uppercase">Starting at</p>
						<p className="mt-1.5 font-num text-[32px] leading-none font-semibold tracking-[-0.04em] md:text-[40px]">{money(s.price, currency)}</p>
					</div>
				)}
			</div>
			<div className="relative min-h-[220px] overflow-hidden bg-mist md:min-h-[360px]">
				{s.image && <img src={s.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />}
				<p className="absolute top-4 right-4 text-[12px] font-semibold tracking-[-0.02em] text-paper uppercase mix-blend-difference md:text-[14px]">Service {String(n).padStart(2, "0")}</p>
			</div>
		</div>
	);
}

/** A carousel of service cards; the neighbours peek in at the sides, turned away. */
export function Services() {
	const { store, p } = useSite();
	const items = p.services ?? [];
	const [i, setI] = useState(0);
	if (!items.length) return null;
	const go = (d: number) => setI((n) => (n + d + items.length) % items.length);
	const offset = (k: number) => {
		let d = k - i;
		if (d > items.length / 2) d -= items.length;
		if (d < -items.length / 2) d += items.length;
		return d;
	};
	return (
		<section aria-label="Services" className="overflow-hidden bg-mist py-20 md:py-28">
			<h2 className="sr-only">Services</h2>
			<Flip className="relative mx-auto h-[640px] max-w-[1440px] [perspective:1600px] md:h-[520px]">
				{items.map((s, k) => {
					const d = offset(k);
					const hidden = Math.abs(d) > 1;
					return (
						<motion.div
							key={s.title}
							aria-hidden={d !== 0}
							inert={d !== 0}
							className="absolute inset-y-0 left-1/2 w-[88vw] max-w-[1130px] md:w-[78vw]"
							initial={false}
							animate={{ x: `calc(-50% + ${d * 104}%)`, rotateY: d * -18, scale: d === 0 ? 1 : 0.9, opacity: hidden ? 0 : d === 0 ? 1 : 0.85 }}
							transition={spring}
						>
							<Card s={s} n={k + 1} currency={store.currency} />
						</motion.div>
					);
				})}
				{items.length > 1 && (
					<>
						<button type="button" onClick={() => go(-1)} aria-label="Previous service" className="absolute top-1/2 left-3 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink text-paper transition-transform hover:scale-110 md:left-[7%]"><Arrow left /></button>
						<button type="button" onClick={() => go(1)} aria-label="Next service" className="absolute top-1/2 right-3 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink text-paper transition-transform hover:scale-110 md:right-[7%]"><Arrow /></button>
					</>
				)}
			</Flip>
		</section>
	);
}

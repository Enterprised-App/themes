import { useSite } from "../../lib/site";
import { Reveal, ScrollWords, Zoom } from "../animate";
import { Button, initials } from "../ui";

/** Black band: a picture and a button on the left, the studio's statement lighting up word by word on the right. */
export function Statement() {
	const { store, p } = useSite();
	const a = p.about ?? {};
	if (!p.aboutHeading && !p.aboutText) return null;
	return (
		<section className="bg-ink py-20 text-paper md:py-28 lg:py-32">
			<div className="container-page grid gap-12 lg:grid-cols-[1fr_1.35fr] lg:gap-20">
				<Reveal className="flex flex-col items-start gap-8">
					{a.image && (
						<div className="relative aspect-square w-full max-w-[280px] md:max-w-[320px]">
							<Zoom src={a.image} alt={a.imageAlt ?? ""} className="absolute inset-0" />
							<p className="serif absolute inset-0 grid place-items-center text-[30px] font-medium tracking-[-0.03em] italic md:text-[34px]">{store.name.split(" ")[0]}</p>
						</div>
					)}
					<Button to="/about" look="outline">More about us</Button>
				</Reveal>
				<div>
					{p.aboutHeading && <ScrollWords text={p.aboutHeading} className="text-statement" />}
					{p.aboutText && <ScrollWords text={p.aboutText} className="text-statement mt-10 md:mt-14" />}
					{a.lead && (
						<Reveal className="mt-12 flex items-center gap-4">
							<span className="grid size-11 place-items-center rounded-full bg-white/10 text-[13px] font-semibold">{initials(store.name)}</span>
							<div className="text-[15px] leading-[1.3] tracking-[-0.04em]">
								<p>{store.name}</p>
								<p className="text-white/70">{a.lead}</p>
							</div>
						</Reveal>
					)}
				</div>
			</div>
		</section>
	);
}

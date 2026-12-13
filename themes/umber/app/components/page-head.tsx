import { Fade, Title } from "./animate";
import { splitTitle } from "./ui";

/** The top of an inner page: a centred serif title, the end of it in italics, with small notes either side. */
export function PageHead({ title, left, right }: { title: string; left?: string; right?: string }) {
	const [a, b] = splitTitle(title);
	return (
		<section className="cell grid place-items-center gap-5 border-b border-rule py-20 md:py-28 lg:grid-cols-[1fr_auto_1fr] lg:gap-10 lg:py-36">
			<Fade delay={0.8} className="order-2 text-center lg:order-none lg:justify-self-end lg:text-right">{left && <p className="text-note max-w-[240px] whitespace-pre-line">/{left}</p>}</Fade>
			<h1 className="text-big text-center lg:text-[128px]"><Title onLoad mode="chars" delay={0.1} parts={[{ text: a }, { text: b, italic: true }]} /></h1>
			<Fade delay={0.9} className="order-3 text-center lg:order-none lg:justify-self-start lg:text-left">{right && <p className="text-note max-w-[200px] whitespace-pre-line">/{right}</p>}</Fade>
		</section>
	);
}

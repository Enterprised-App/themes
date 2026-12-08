import { Reveal, Words } from "../animate";

/** Single-column layout for the store's plain pages (privacy, terms…). */
export function Legal({ title, paragraphs, html }: { title: string; paragraphs: string[]; html?: string }) {
	return (
		<article className="mx-auto max-w-[720px] px-5 pt-14 pb-20 lg:pt-20 lg:pb-28">
			<Words as="h1" text={title} className="text-[40px] leading-[1.1] tracking-[-0.035em] md:text-[56px]" />
			<Reveal delay={0.15} className="mt-8 grid gap-5 text-[17px] leading-[1.7] break-words text-ink/80">
				{html ? <div dangerouslySetInnerHTML={{ __html: html }} /> : paragraphs.map((p, i) => <p key={i}>{p}</p>)}
			</Reveal>
		</article>
	);
}

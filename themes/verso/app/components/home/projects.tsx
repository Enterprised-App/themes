import { motion, useScroll, useTransform } from "motion/react";
import { useRef } from "react";
import { Link } from "react-router";
import type { Project } from "../../lib/site";
import { Backdrop } from "../animate";

/** One project as a full-screen panel. Panels stick and stack: the next slides over the one before. */
function Panel({ project, index }: { project: Project; index: number }) {
	const ref = useRef<HTMLAnchorElement>(null);
	const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
	const x = useTransform(scrollYProgress, [0, 1], ["5%", "-35%"]);
	const scale = useTransform(scrollYProgress, [0, 0.5], [0.86, 1]);
	return (
		<Link ref={ref} to={`/work/${project.slug}`} style={{ zIndex: index + 1 }} className="group sticky top-0 flex h-svh min-h-[640px] flex-col items-center justify-center overflow-hidden bg-ink text-paper">
				<Backdrop src={project.cover} className="absolute inset-0 size-full" />
				<div className="absolute inset-0 bg-black/25" />
				<motion.p aria-hidden="true" style={{ x }} className="serif pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 will-change-transform text-[30vw] leading-none tracking-[-0.06em] whitespace-nowrap text-white/45 md:text-[14vw]">
					{`${project.title} ${project.title} ${project.title}`}
				</motion.p>
				<motion.div style={{ scale }} className="relative w-[min(82vw,58svh)] max-w-[620px] md:w-[min(52vw,62svh)]">
					<div className="aspect-square w-full overflow-hidden">
						<img src={project.cover} alt={project.title} loading="lazy" decoding="async" className="size-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
					</div>
					<div className="mt-4 flex items-start justify-between gap-6">
						<div>
							<h3 className="text-title">{project.title}</h3>
							{project.summary && <p className="text-body mt-2 max-w-[340px] text-white/80">{project.summary}</p>}
						</div>
						{project.year && <span className="font-num text-[14px] font-semibold">{project.year}</span>}
					</div>
				</motion.div>
		</Link>
	);
}

export function Projects({ items }: { items: Project[] }) {
	if (!items.length) return null;
	return (
		<section aria-label="Selected work" className="relative">
			<h2 className="sr-only">Selected work</h2>
			{items.map((p, i) => <Panel key={p.slug} project={p} index={i} />)}
		</section>
	);
}

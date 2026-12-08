import { BookOpen, Lock, MessageCircle, Target, Users, Zap } from "lucide-react";
import { Reveal } from "../animate";
import { SectionHeading, Tag } from "../ui";

const rules = [
	[
		Target,
		"mint",
		"Outcomes over output",
		"We track hours saved and revenue moved, not tasks completed.",
		"Every project starts with one number we agree to move.",
	],
	[
		Users,
		"amber",
		"Humans in the loop",
		"AI handles the routine work and flags the rest. People make the calls that matter.",
		"Every workflow has a named owner and a clear off switch.",
	],
	[
		BookOpen,
		"lime",
		"Teach, don’t hoard",
		"Your team learns to run, fix and extend what we build, so you need us less.",
		"Every build ships with a playbook and a live training session.",
	],
	[
		Zap,
		"coral",
		"Ship in weeks",
		"Small releases that work beat a perfect plan. You see progress early and often.",
		"We demo something working every Friday.",
	],
	[
		Lock,
		"teal",
		"Private by default",
		"Your data stays in your tools, and we only ask for the access we need.",
		"Access is reviewed and removed at every handoff.",
	],
	[
		MessageCircle,
		"mint",
		"Say the hard thing",
		"If AI isn’t the right fix, we say so, even when it costs us the project.",
		"About 1 in 5 audits ends with “don’t automate this yet.”",
	],
] as const;

export function Values() {
	return (
		<section className="panel bg-cream py-14 lg:py-20">
			<div className="wrap">
				<SectionHeading
					eyebrow="What we believe"
					title="Six rules we work by."
					lead="They decide who we hire, what we build and when we tell a client not to automate something yet."
				/>
				<div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
					{rules.map(([icon, tone, title, text, practice], i) => (
						<Reveal key={title} delay={(i % 3) * 0.1} className="flex flex-col rounded-[20px] bg-white p-6 shadow-sm">
							<Tag icon={icon} tone={tone} />
							<h3 className="mt-5 text-xl tracking-[-0.02em]">{title}</h3>
							<p className="mt-3 text-sm leading-[1.55] text-muted">{text}</p>
							<div className="mt-auto pt-6">
								<div className="border-t border-line pt-4">
									<p className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">In practice</p>
									<p className="mt-1.5 text-[13px] font-medium">{practice}</p>
								</div>
							</div>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}

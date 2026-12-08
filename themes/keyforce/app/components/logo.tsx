import { useSite } from "../lib/site";

export function Logo() {
	const { name } = useSite();
	return (
		<span className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.03em]">
			<svg viewBox="0 0 32 24" className="h-5 w-auto" fill="none" stroke="currentColor" strokeWidth="3.5" aria-hidden="true">
				<circle cx="9" cy="12" r="6.5" />
				<path d="M15.5 12H30M23 12v6M28.5 12v4.5" />
			</svg>
			{name}
		</span>
	);
}

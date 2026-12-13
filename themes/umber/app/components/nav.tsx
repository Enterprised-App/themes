import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSite } from "../lib/site";
import { ease } from "./animate";
import { Pill } from "./ui";

export function useLinks() {
	const { hasBlog } = useSite();
	return [{ to: "/work", label: "Work" }, { to: "/about", label: "About" }, ...(hasBlog ? [{ to: "/blog", label: "Notes" }] : []), { to: "/contact", label: "Contact" }];
}

const link = "relative flex h-11 items-center text-[15px] text-ash transition-colors duration-300 hover:text-bone after:absolute after:inset-x-0 after:bottom-2.5 after:h-px after:origin-left after:scale-x-0 after:bg-current after:transition-transform after:duration-500 hover:after:scale-x-100";

export function Nav() {
	const { store, p } = useSite();
	const links = useLinks();
	const [open, setOpen] = useState(false);
	const { pathname } = useLocation();
	useEffect(() => setOpen(false), [pathname]);
	useEffect(() => {
		if (!open) return;
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
		};
	}, [open]);

	return (
		<header className="sticky top-0 z-50 border-b border-rule bg-night/90 backdrop-blur-md">
			<nav aria-label="Main" className="cell grid h-[72px] grid-cols-[1fr_auto] items-center md:h-[88px] lg:grid-cols-[1fr_auto_1fr]">
				<Link to="/" className="flex h-11 items-center gap-2 text-[15px]">
					<span className="font-semibold text-bone/90">{store.name}</span>
					{p.role && <span className="hidden gap-2 md:flex"><span className="text-ash/60">/</span><span className="text-ash">{p.role}</span></span>}
				</Link>
				<div className="hidden gap-7 lg:flex">{links.map((l) => <Link key={l.to} to={l.to} className={link}>{l.label}</Link>)}</div>
				<div className="flex justify-end">
					<div className="hidden lg:block"><Pill to="/contact" className="h-10!">Start a project</Pill></div>
					<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="h-11 cursor-pointer text-[15px] text-bone lg:hidden">{open ? "Close" : "Menu"}</button>
				</div>
			</nav>
			<AnimatePresence>
				{open && (
					<motion.div className="fixed inset-x-0 top-[73px] bottom-0 bg-night px-5 pt-8 md:top-[89px] md:px-8 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
						{links.map((l, i) => (
							<motion.div key={l.to} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06, duration: 0.8, ease }}>
								<Link to={l.to} className={`serif block border-b border-rule py-3 text-[44px] leading-tight ${i % 2 ? "italic" : ""}`}>{l.label}</Link>
							</motion.div>
						))}
						<div className="mt-8"><Pill to="/contact">Start a project</Pill></div>
					</motion.div>
				)}
			</AnimatePresence>
		</header>
	);
}

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSite } from "../lib/site";

const ease = [0.22, 1, 0.36, 1] as const;

/** Floating pill: wide with inline links at the top of the page, collapsing to the name and menu dots after scrolling. */
export function Nav() {
	const { store, contact, hasBlog } = useSite();
	const links = [{ to: "/work", label: "Work" }, { to: "/about", label: "About" }, ...(hasBlog ? [{ to: "/blog", label: "Blog" }] : []), { to: "/contact", label: "Contact" }];
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);
	const { pathname } = useLocation();

	useEffect(() => setOpen(false), [pathname]);
	useEffect(() => {
		const on = () => setScrolled(window.scrollY > 48);
		on();
		window.addEventListener("scroll", on, { passive: true });
		return () => window.removeEventListener("scroll", on);
	}, []);
	useEffect(() => {
		const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
		window.addEventListener("keydown", k);
		return () => window.removeEventListener("keydown", k);
	}, []);

	const wide = !scrolled;
	return (
		<>
			<header className="sticky top-4 z-50 flex h-0 items-start justify-center px-4">
				<nav aria-label="Main" data-wide={wide} className="card-shadow w-[232px] shrink-0 overflow-hidden rounded-[28px] border border-line bg-white/85 backdrop-blur-xl transition-[width] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:data-[wide=true]:w-[550px]">
					<div className="flex h-[54px] items-center justify-between pr-4 pl-5">
						<Link to="/" className="display text-sm font-medium tracking-tight whitespace-nowrap">{store.name}</Link>
						<div className={`items-center gap-4 text-sm font-medium ${wide ? "hidden md:flex" : "hidden"}`}>
							{links.slice(0, -1).map((l) => <Link key={l.to} to={l.to} className="hover:opacity-60">{l.label}</Link>)}
							<Link to="/contact" className="card-shadow -mr-3 rounded-full border border-line bg-paper px-4 py-2">Contact</Link>
						</div>
						<button type="button" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen(!open)} className={`flex cursor-pointer gap-1 p-2 ${wide ? "md:hidden" : ""}`}>
							{[0, 1, 2].map((i) => <motion.span key={i} animate={{ opacity: open || i === 1 ? 1 : 0.35, scale: open && i !== 1 ? 0.8 : 1 }} className="size-1.5 rounded-full bg-ink" />)}
						</button>
					</div>
					<AnimatePresence initial={false}>
						{open && (
							<motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease }} className="px-2 pb-2">
								{links.map((l) => <li key={l.to}><Link to={l.to} className="block rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-paper">{l.label}</Link></li>)}
							</motion.ul>
						)}
					</AnimatePresence>
				</nav>
			</header>
			<AnimatePresence>
				{scrolled && (
					<motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.4, ease }} className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
						<div className="card-shadow flex items-center gap-2 rounded-full border border-line bg-white/80 p-2 backdrop-blur-xl">
							<div className="hidden pr-3 pl-4 md:block"><p className="text-sm leading-tight font-medium">Speak to me</p><p className="text-xs leading-tight text-muted">Email or send a brief</p></div>
							{contact.email && <a href={`mailto:${contact.email}`} className="flex h-10 items-center rounded-full bg-ink px-4 text-sm font-medium text-white">Email</a>}
							<Link to="/contact" className="card-shadow flex h-10 items-center rounded-full bg-white px-4 text-sm font-medium">Start a project</Link>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</>
	);
}

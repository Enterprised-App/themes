import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSite } from "../lib/site";

export function Nav() {
	const { store, p, contact, hasBlog } = useSite();
	const links = [{ to: "/work", label: "Work" }, { to: "/about", label: "About" }, ...(hasBlog ? [{ to: "/blog", label: "Blog" }] : []), { to: "/contact", label: "Contact" }];
	const [open, setOpen] = useState(false);
	const { pathname } = useLocation();

	useEffect(() => setOpen(false), [pathname]);

	useEffect(() => {
		if (!open) return;
		const desktop = window.matchMedia("(min-width: 1200px)");
		const close = () => setOpen(false);
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
		document.body.style.overflow = "hidden";
		window.addEventListener("keydown", onKey);
		desktop.addEventListener("change", close);
		return () => {
			document.body.style.overflow = "";
			window.removeEventListener("keydown", onKey);
			desktop.removeEventListener("change", close);
		};
	}, [open]);

	return (
		<header className="sticky top-0 z-50">
			<nav className={`flex h-16 items-center justify-between px-5 md:px-8 lg:h-18 lg:px-10 ${open ? "bg-paper" : "bg-paper/86 backdrop-blur-[14px]"}`}>
				<div className="flex items-center gap-10">
					<Link to="/" onClick={() => setOpen(false)} className="display flex h-11 items-center text-xl tracking-[-0.03em]">{store.name}</Link>
					{p.role && <span className="text-label hidden lg:block">{p.role}</span>}
				</div>
				<div className="hidden gap-5 lg:flex">
					{links.map((l) => (
						<Link key={l.to} to={l.to} className="flex h-11 items-center px-1.5 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-250 hover:text-accent">{l.label}</Link>
					))}
				</div>
				<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="h-11 min-w-11 cursor-pointer rounded text-right text-[15px] font-medium lg:hidden">
					{open ? "Close" : "Menu"}
				</button>
			</nav>
			<AnimatePresence>
				{open && (
					<motion.div className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto bg-paper px-5 pt-7 md:px-8 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
						{links.map((l, i) => (
							<motion.div key={l.to} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05, type: "spring", bounce: 0.2, duration: 0.4 }}>
								<Link to={l.to} onClick={() => setOpen(false)} className="display block text-5xl leading-[59px] tracking-[-0.04em]">{l.label}</Link>
							</motion.div>
						))}
						{contact.email && <a href={`mailto:${contact.email}`} className="mt-4 inline-block text-sm text-muted">{contact.email}</a>}
					</motion.div>
				)}
			</AnimatePresence>
		</header>
	);
}

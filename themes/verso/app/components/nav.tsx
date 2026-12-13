import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { useSite } from "../lib/site";
import { Roll, spring } from "./animate";

export function useLinks() {
	const { hasBlog } = useSite();
	return [{ to: "/", label: "Home" }, { to: "/about", label: "About" }, { to: "/work", label: "Works" }, { to: "/contact", label: "Contact" }, ...(hasBlog ? [{ to: "/blog", label: "Blog" }] : [])];
}

/** Pages that open on a dark photograph get white navigation. */
export const onDark = (pathname: string) => pathname === "/" || pathname.startsWith("/work/");

/** The row of links at the top of every page. It scrolls away with the page; the menu button stays. */
export function TopNav() {
	const links = useLinks();
	const { store } = useSite();
	const { pathname } = useLocation();
	const light = onDark(pathname);
	return (
		<header className={`absolute inset-x-0 top-0 z-40 ${light ? "text-paper" : "text-ink"}`}>
			<nav aria-label="Main" className="container-page flex h-20 items-center justify-between md:justify-center">
				<Link to="/" className="serif text-[22px] tracking-[-0.03em] md:hidden">{store.name}</Link>
				<div className="hidden gap-7 md:flex">
					{links.map((l) => (
						<Link key={l.to} to={l.to} className="group flex h-11 items-center text-[12px] font-semibold tracking-[-0.01em] uppercase md:text-[13px]">
							<Roll text={l.label} />
						</Link>
					))}
				</div>
			</nav>
		</header>
	);
}

/** A small square button fixed at the bottom of the screen that opens the full menu. */
export function MenuButton() {
	const links = useLinks();
	const { contact } = useSite();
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
		<>
			<AnimatePresence>
				{open && (
					<motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={() => setOpen(false)}>
						<nav aria-label="Menu" className="flex flex-col items-center gap-1.5 text-paper" onClick={(e) => e.stopPropagation()}>
							{links.map((l, i) => (
								<motion.div key={l.to} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} transition={{ ...spring, delay: i * 0.05 }}>
									<Link to={l.to} onClick={() => setOpen(false)} className="group block text-[32px] leading-[1.2] font-medium tracking-[-0.03em] md:text-[40px]">
										<Roll text={l.label} />
									</Link>
								</motion.div>
							))}
							{contact.email && (
								<motion.a href={`mailto:${contact.email}`} className="text-label mt-8 text-paper/60 hover:text-paper" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
									{contact.email}
								</motion.a>
							)}
						</nav>
					</motion.div>
				)}
			</AnimatePresence>
			<button
				type="button"
				onClick={() => setOpen(!open)}
				aria-expanded={open}
				aria-label={open ? "Close menu" : "Open menu"}
				className="fixed bottom-5 left-1/2 z-[60] flex h-[35px] w-[50px] -translate-x-1/2 cursor-pointer flex-col items-center justify-center gap-[4px] border border-white/20 bg-black/60 backdrop-blur-md transition-colors hover:bg-black md:bottom-6"
			>
				<span className={`h-px w-[29px] bg-white transition-transform duration-300 ${open ? "translate-y-[5px] rotate-45" : ""}`} />
				<span className={`h-px w-[29px] bg-white transition-opacity duration-300 ${open ? "opacity-0" : ""}`} />
				<span className={`h-px w-[29px] bg-white transition-transform duration-300 ${open ? "-translate-y-[5px] -rotate-45" : ""}`} />
			</button>
		</>
	);
}

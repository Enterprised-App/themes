import { Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Logo } from "./logo";
import { Button } from "./ui";

const links = [
	["/services", "Services"],
	["/pricing", "Pricing"],
	["/pages/about", "About"],
	["/blog", "Blog"],
];

export function Nav() {
	const [open, setOpen] = useState(false);
	const { pathname } = useLocation();
	useEffect(() => setOpen(false), [pathname]);

	return (
		<header className="sticky top-0 z-50 border-b border-line/60 bg-white">
			<nav className="mx-auto flex h-[72px] max-w-[1344px] items-center justify-between px-5 md:px-8">
				<Link to="/" onClick={() => setOpen(false)}>
					<Logo />
				</Link>
				<div className="hidden gap-8 md:flex">
					{links.map(([to, label]) => (
						<NavLink
							key={to}
							to={to}
							className={({ isActive }) =>
								`border-b-2 py-1 text-[15px] font-medium transition-colors hover:text-brand ${isActive ? "border-brand" : "border-transparent text-ink/80"}`
							}
						>
							{label}
						</NavLink>
					))}
				</div>
				<Button to="/contact" className="max-md:hidden">
					Book a call
				</Button>
				<button type="button" className="p-2 md:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
					{open ? <X /> : <Menu />}
				</button>
			</nav>
			<AnimatePresence>
				{open && (
					<motion.div
						initial={{ height: 0 }}
						animate={{ height: "auto" }}
						exit={{ height: 0 }}
						className="overflow-hidden border-t border-line md:hidden"
					>
						<div className="flex flex-col gap-1 p-5">
							{links.map(([to, label]) => (
								<Link key={to} to={to} onClick={() => setOpen(false)} className="py-2.5 text-lg font-medium">
									{label}
								</Link>
							))}
							<Button to="/contact" className="mt-3">
								Book a call
							</Button>
						</div>
					</motion.div>
				)}
			</AnimatePresence>
		</header>
	);
}

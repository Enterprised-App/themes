import { useEffect } from "react";
import { useLocation } from "react-router";

// Content is visible without JS. Only below-the-fold elements opt into reveal.
export function PageMotion() {
 const { pathname } = useLocation();
 useEffect(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const elements = [...document.querySelectorAll<HTMLElement>(".fix-guide-layout, .fix-care > div, .fix-service, .fix-steps > div, .fix-promises > div, .fix-contact > div, .fix-faq > div, .lead-grid > li, .lead-points > li")];
  const observer = new IntersectionObserver(entries => {
   entries.forEach(({target,isIntersecting}) => {
    if (isIntersecting) { target.classList.remove("fix-await"); target.classList.add("fix-revealed"); observer.unobserve(target); }
   });
  }, {threshold: .08});
  elements.forEach((element,i) => {
   if (element.getBoundingClientRect().top < innerHeight) return;
   element.style.setProperty("--reveal-delay", `${i % 4 * 65}ms`);
   element.classList.add("fix-await"); observer.observe(element);
  });
  return () => { observer.disconnect(); elements.forEach(e => {e.classList.remove("fix-await", "fix-revealed"); e.style.removeProperty("--reveal-delay");}); };
 }, [pathname]);
 return null;
}

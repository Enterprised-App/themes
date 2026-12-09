import type { CSSProperties } from "react";

const paths = {
 laptop: <><rect x="4" y="3" width="16" height="12" rx="2"/><path d="m4 15-2 5h20l-2-5M9 20h6"/></>,
 desktop: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8m-4-4v4M2 13h20"/></>,
 drive: <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="12" cy="11" r="4"/><path d="m12 11 4 4M7 17h.01"/></>,
 shield: <><path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6Z"/><path d="m8 12 3 3 5-6"/></>,
 arrow: <><path d="M7 17 17 7M7 7h10v10"/></>,
 down: <><path d="M12 4v16m-6-6 6 6 6-6"/></>,
 check: <path d="m5 12 4 4L19 6"/>,
 tool: <><path d="M14 6a5 5 0 0 0-6 6L3 17a3 3 0 0 0 4 4l5-5a5 5 0 0 0 6-6l-4 4-4-4Z"/></>,
};
export type IconName = keyof typeof paths;
export function Icon({ name, className, style }: { name: IconName; className?: string; style?: CSSProperties }) {
 return <svg className={className} style={style} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
export const serviceIcon = (slug: string): IconName => ({"laptop-repair":"laptop", "desktop-repair":"desktop", "data-recovery":"drive", "virus-removal":"shield"} as Record<string, IconName>)[slug] ?? "tool";

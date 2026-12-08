import type { Post } from "@enterprised/commerce";
import { date, minutes } from "../../lib/site";

/** Publish date and reading time. */
export function PostMeta({ post, className = "" }: { post: Post; className?: string }) {
	return (
		<p className={`flex flex-wrap items-center gap-3 text-[13px] text-muted ${className}`}>
			<time dateTime={post.date}>{date(post.date)}</time>
			<span aria-hidden>·</span>
			<span>{minutes(post.body)} min read</span>
		</p>
	);
}

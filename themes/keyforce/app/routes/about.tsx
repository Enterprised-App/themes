import { AboutHero } from "../components/about/hero";
import { Leadership, Life } from "../components/about/people";
import { Numbers, Story, Timeline } from "../components/about/story";
import { Values } from "../components/about/values";
import { Cta } from "../components/cta";
import { meta as pageMeta } from "../components/ui";

export const meta = () =>
	pageMeta("About | Keyforce", "Meet Keyforce: operators, engineers and trainers who help teams put AI to work.");

export default function About() {
	return (
		<>
			<AboutHero />
			<Story />
			<Numbers />
			<Timeline />
			<Values />
			<Life />
			<Leadership />
			<Cta />
		</>
	);
}

import { homeMetaFor, MotionHome } from "@enterprised/commerce/motion";
import { theme } from "../theme";

export const meta = homeMetaFor(theme.name);
export default function Home() {
	return <MotionHome theme={theme} />;
}

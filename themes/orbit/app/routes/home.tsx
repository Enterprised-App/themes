import { homeMeta, MotionHome } from "@enterprised/commerce/motion";
import { theme } from "../theme";

export const meta = homeMeta;
export default function Home() {
	return <MotionHome theme={theme} />;
}

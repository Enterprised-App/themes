import { homeMetaFor } from "@enterprised/commerce/leads";
import { theme } from "../theme";

export { loader, default } from "@enterprised/commerce/leads/routes/home";
export const meta = homeMetaFor(theme.name);

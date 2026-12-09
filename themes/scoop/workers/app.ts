import { createStoreWorker } from "@enterprised/commerce/server";
import sample from "../store.json";

export default createStoreWorker(sample, () => import("virtual:react-router/server-build"), import.meta.env.MODE);

import { createStoreWorker } from "@enterprised/commerce/server";
import type { StoreData } from "@enterprised/commerce";
import sample from "../store.json";

export default createStoreWorker(sample as StoreData, () => import("virtual:react-router/server-build"), import.meta.env.MODE);

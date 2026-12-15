import { y as searchSimple, z as searchAdvanced, a as join, A as load, E as create, B as BASE_PATH } from "./server-build-CvKhnAnU.js";
import { u as useSearch } from "./search-default-C7YYUxFT.js";
import { a as reactExports } from "./worker-entry-DHcSm7yV.js";
import "node:events";
const cache = /* @__PURE__ */ new Map();
async function loadDB(from, initDB = () => create({ schema: { _: "string" } })) {
  const res = await fetch(from);
  if (!res.ok) throw new Error(`failed to fetch exported search indexes from ${from}, make sure the search database is exported and available for client.`);
  const data = await res.json();
  const map = /* @__PURE__ */ new Map();
  if (data.type === "i18n") {
    await Promise.all(Object.entries(data.data).map(async ([k, v]) => {
      const db2 = await initDB(k);
      load(db2, v);
      map.set(k, {
        type: v.type,
        db: db2
      });
    }));
    return {
      map,
      unified: false,
      i18n: true
    };
  }
  const db = await initDB();
  load(db, data);
  map.set("", {
    type: data.type,
    db
  });
  return {
    map,
    unified: true,
    i18n: data.i18n === true
  };
}
function getDBCached({ from = join(BASE_PATH, "/api/search"), initDB, initOrama }) {
  const cacheKey = from;
  const cached = cache.get(cacheKey);
  if (cached) return cached;
  const result = loadDB(from, initDB ?? initOrama);
  cache.set(cacheKey, result);
  return result;
}
async function searchStatic(options, query) {
  const { tag, locale, search } = options;
  const { map, unified, i18n } = await getDBCached(options);
  let db;
  let filterLocale;
  if (unified) {
    db = map.get("");
    if (i18n) filterLocale = locale;
  } else {
    db = map.get(locale ?? "");
    if (!db) {
      console.warn(`failed to find search data for "${locale}", available: ${Array.from(map.keys())}.`);
      db = map.values().next().value;
    }
  }
  if (!db) return [];
  if (db.type === "simple") return searchSimple(db.db, query, search, filterLocale);
  return searchAdvanced(db.db, query, tag, search, filterLocale);
}
function staticClient(options = {}) {
  return {
    deps: [String(options.tag), options.locale],
    search: (query) => searchStatic(options, query)
  };
}
function useStaticSearch({ from, locale, tag, ...rest } = {}) {
  const latest = reactExports.useRef(rest);
  latest.current = rest;
  const tags = String(tag ?? "");
  const run = reactExports.useCallback((query) => searchStatic({
    ...latest.current,
    from,
    locale,
    tag: tags ? tags.split(",") : void 0
  }, query), [
    from,
    locale,
    tags
  ]);
  return useSearch(run, rest);
}
const oramaStaticClient = staticClient;
export {
  oramaStaticClient,
  staticClient,
  useStaticSearch
};

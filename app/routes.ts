import { type RouteConfig, type RouteConfigEntry, route, index, prefix, layout } from "@react-router/dev/routes";

const files = import.meta.glob("./routes/**/*.tsx");
const paths = Object.keys(files).map(p => p.replace("./routes/", "").replace(/\.tsx$/, ""));

const buildRoutes = (dir = ""): RouteConfigEntry[] => {
  const inDir = paths.filter(p => p.startsWith(dir) && !p.slice(dir.length).includes("/"));
  const subDirs = [...new Set(paths.filter(p => p.startsWith(dir) && p.slice(dir.length).includes("/")).map(p => p.slice(dir.length).split("/")[0]))];
  const out: RouteConfigEntry[] = [];

  for (const sub of subDirs) {
    const subPath = dir + sub + "/";
    const children = buildRoutes(subPath);
    const hasLayout = paths.includes(subPath + "_layout");
    if (hasLayout) out.push(route(sub, `routes/${subPath}_layout.tsx`, children));
    else out.push(...prefix(sub, children));
  }

  for (const p of inDir) {
    const name = p.slice(dir.length);
    if (name === "_layout") continue;
    const file = `routes/${p}.tsx`;
    if (name === "_index") { out.push(index(file)); continue; }
    const match = name.match(/^\[(.+)\]$/);
    out.push(route(match ? `:${match[1]}` : name, file));
  }

  return out;
};

const routes = buildRoutes();
export default (paths.includes("_layout") ? [layout("routes/_layout.tsx", routes)] : routes) satisfies RouteConfig;

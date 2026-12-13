export const railColumns = 6;
export const railRows = 5;
export type RailId = "platform" | "cloud" | "observatory" | "hidden";
type Direction = "east" | "south" | "west" | "north";
type Face = "/" | "\\";
type Point = readonly [x: number, y: number];

interface Mirror { at: Point; face: Face }
export interface RailRoute {
  id: RailId;
  title: string;
  task: string;
  arrival: string;
  hint: string;
  source: Point;
  station: Point;
  fragment: Point;
  mirrors: readonly Mirror[];
  rocks: readonly Point[];
}

const routes: Record<RailId, RailRoute> = {
  platform: {
    id: "platform", title: "月台試車", task: "第一班夜車要出站了。轉動鏡面，讓光照到橘色信號燈。",
    arrival: "精靈們上了車，夜車駛向第一座浮島。", hint: "看光束從哪一側照進鏡子。轉動鏡子，看看反射光往上還是往下。",
    source: [0, 2], station: [2, 0], fragment: [2, 4],
    mirrors: [{ at: [2, 2], face: "\\" }], rocks: [],
  },
  cloud: {
    id: "cloud", title: "雲崖夜橋", task: "光被岩柱擋住了。沿著夜橋的鏡子，把光送到對岸信號燈。",
    arrival: "夜橋的燈重新亮起，列車平安越過雲海。", hint: "先看離光源最近的鏡子。讓光越過岩柱後，再找下一面鏡子。",
    source: [0, 3], station: [4, 0], fragment: [4, 4],
    mirrors: [{ at: [2, 3], face: "\\" }, { at: [2, 1], face: "/" }, { at: [4, 1], face: "\\" }],
    rocks: [[2, 4]],
  },
  observatory: {
    id: "observatory", title: "月輪天文台", task: "信號燈在遠處。轉動幾面不同位置的鏡子，引光繞過岩柱。",
    arrival: "列車送到望遠鏡零件。天文台的觀星窗全亮了。", hint: "沿著光走，直到斷在岩柱或離開盤面。從光最後經過的那面鏡子開始調整。",
    source: [0, 2], station: [5, 1], fragment: [3, 1],
    mirrors: [{ at: [1, 2], face: "\\" }, { at: [1, 3], face: "/" }, { at: [4, 3], face: "\\" }, { at: [4, 1], face: "\\" }],
    rocks: [[0, 3], [4, 4], [2, 2]],
  },
  hidden: {
    id: "hidden", title: "碎星祕站", task: "碎片拼出一座藏在夜色裡的月台。讓光轉過五面鏡子，帶精靈們到祕站。",
    arrival: "精靈在祕站點亮一片星海，送給你夜車長徽章。", hint: "先讓第一段光沿左側轉進盤面，再一道一道接過去。想找碎片時，可以讓中段的光轉向另一邊。",
    source: [0, 4], station: [5, 0], fragment: [0, 3],
    mirrors: [{ at: [1, 4], face: "\\" }, { at: [1, 1], face: "\\" }, { at: [3, 1], face: "/" },
      { at: [3, 3], face: "/" }, { at: [5, 3], face: "\\" }],
    rocks: [[3, 0], [0, 1], [5, 4]],
  },
};

export const railOrder = ["platform", "cloud", "observatory", "hidden"] as const;
const delta: Record<Direction, Point> = { east: [1, 0], south: [0, 1], west: [-1, 0], north: [0, -1] };
const reflected: Record<Face, Record<Direction, Direction>> = {
  "/": { east: "north", north: "east", west: "south", south: "west" },
  "\\": { east: "south", north: "west", west: "north", south: "east" },
};
const otherFace = (face: Face): Face => face === "/" ? "\\" : "/";
export const equalPoint = (a: Point, b: Point) => a[0] === b[0] && a[1] === b[1];

export function railRoute(id: RailId, returnTrip: boolean): RailRoute {
  const route = routes[id];
  if (!returnTrip) return route;
  const flip = ([x, y]: Point): Point => [x, railRows - y - 1];
  return { ...route, source: flip(route.source), station: flip(route.station), fragment: flip(route.fragment),
    mirrors: route.mirrors.map(mirror => ({ at: flip(mirror.at), face: otherFace(mirror.face) })), rocks: route.rocks.map(flip) };
}

type BeamEnd = "station" | "fragment" | "rock" | "edge" | "loop";
type Ray = { points: Point[]; end: BeamEnd; touched: number[] };

export function traceLight(route: RailRoute, faces: readonly Face[]): Ray {
  const points: Point[] = [route.source];
  const touched: number[] = [];
  const states = new Set<string>();
  let current = route.source;
  let direction: Direction = "east";
  while (true) {
    const [dx, dy] = delta[direction];
    const [x, y] = current;
    const next: Point = [x + dx, y + dy];
    points.push(next);
    if (next[0] < 0 || next[0] >= railColumns || next[1] < 0 || next[1] >= railRows) return { points, touched, end: "edge" };
    if (equalPoint(next, route.station)) return { points, touched, end: "station" };
    if (equalPoint(next, route.fragment)) return { points, touched, end: "fragment" };
    if (route.rocks.some(rock => equalPoint(next, rock)) || equalPoint(next, route.source)) return { points, touched, end: "rock" };
    const key = `${next[0]}:${next[1]}:${direction}`;
    if (states.has(key)) return { points, touched, end: "loop" };
    states.add(key);
    const mirror = route.mirrors.findIndex(item => equalPoint(item.at, next));
    if (mirror !== -1) {
      direction = reflected[faces[mirror]][direction];
      touched.push(mirror);
    }
    current = next;
  }
}

export interface RailRun {
  id: RailId;
  returnTrip: boolean;
  faces: Face[];
  hinted: boolean;
  phase: "signal" | "arrived";
}

export interface RailProgress {
  cleared: RailId[];
  fragments: RailId[];
  returning: RailId[];
  independent: RailId[];
  active: RailRun | null;
  gilded?: boolean;
}

export type RailEvent =
  | { type: "rail-start"; id: RailId }
  | { type: "rail-turn"; mirror: number }
  | { type: "rail-hint" }
  | { type: "rail-collect" }
  | { type: "rail-depart" }
  | { type: "rail-livery" }
  | { type: "rail-map" };

export const freshRail: RailProgress = { cleared: [], fragments: [], returning: [], independent: [], active: null };

export function railOpen(progress: RailProgress, id: RailId) {
  if (id === "platform") return true;
  if (id === "hidden") return progress.cleared.includes("cloud") && progress.cleared.includes("observatory") &&
    progress.fragments.filter(fragment => fragment !== "hidden").length >= 2;
  return progress.cleared.includes("platform");
}

export function railReducer(progress: RailProgress, event: RailEvent): RailProgress {
  if (event.type === "rail-livery") return progress.cleared.includes("hidden")
    ? { ...progress, gilded: !progress.gilded } : progress;
  if (event.type === "rail-start") {
    if (progress.active || !railOrder.includes(event.id) || !railOpen(progress, event.id)) return progress;
    const returnTrip = progress.cleared.includes(event.id);
    const route = railRoute(event.id, returnTrip);
    return { ...progress, active: { id: event.id, returnTrip, faces: route.mirrors.map(mirror => mirror.face), hinted: false, phase: "signal" } };
  }
  const active = progress.active;
  if (!active) return progress;
  if (event.type === "rail-map") return active.phase === "arrived" ? { ...progress, active: null } : progress;
  if (active.phase === "arrived") return progress;
  if (event.type === "rail-turn") {
    if (!Number.isInteger(event.mirror) || event.mirror < 0 || event.mirror >= active.faces.length) return progress;
    return { ...progress, active: { ...active, faces: active.faces.map((face, index) => index === event.mirror ? otherFace(face) : face) } };
  }
  if (event.type === "rail-hint") return active.hinted ? progress : { ...progress, active: { ...active, hinted: true } };
  const end = traceLight(railRoute(active.id, active.returnTrip), active.faces).end;
  const add = (ids: RailId[]) => ids.includes(active.id) ? ids : [...ids, active.id];
  if (event.type === "rail-collect" && end === "fragment" && !progress.fragments.includes(active.id)) {
    return { ...progress, fragments: add(progress.fragments) };
  }
  if (event.type !== "rail-depart" || end !== "station") return progress;
  return { ...progress, cleared: add(progress.cleared),
    returning: active.returnTrip ? add(progress.returning) : progress.returning,
    independent: active.hinted ? progress.independent : add(progress.independent), active: { ...active, phase: "arrived" } };
}

export function isRailProgress(value: unknown): value is RailProgress {
  if (typeof value !== "object" || value === null) return false;
  const pick = value as Partial<RailProgress>;
  const validIds = (ids: unknown): ids is RailId[] => Array.isArray(ids) && new Set(ids).size === ids.length &&
    Array.from(ids).every(id => railOrder.includes(id));
  const { cleared, fragments, returning, independent, active, gilded } = pick;
  if (!validIds(cleared) || !validIds(fragments) || !validIds(returning) || !validIds(independent) ||
    [...returning, ...independent].some(id => !cleared.includes(id))) return false;
  if (gilded !== undefined && (typeof gilded !== "boolean" || !cleared.includes("hidden"))) return false;
  const progress = { cleared, fragments, returning, independent, active: null };
  if ([...cleared, ...fragments].some(id => !railOpen(progress, id))) return false;
  if (active === null) return true;
  if (typeof active !== "object" || !railOrder.includes(active.id) || !railOpen(progress, active.id) ||
    typeof active.returnTrip !== "boolean" || typeof active.hinted !== "boolean" ||
    !Array.isArray(active.faces) || Array.from(active.faces).some(face => face !== "/" && face !== "\\")) return false;
  const route = railRoute(active.id, active.returnTrip);
  if (active.faces.length !== route.mirrors.length) return false;
  if (active.phase === "signal") return active.returnTrip === cleared.includes(active.id);
  return active.phase === "arrived" && cleared.includes(active.id) && (!active.returnTrip || returning.includes(active.id)) &&
    (active.hinted || independent.includes(active.id)) && traceLight(route, active.faces).end === "station";
}

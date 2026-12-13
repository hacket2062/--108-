export const routes = {
  water: {
    name: "潮閘水道", short: "水道", action: "分流一整槽能源", parts: 8, interval: 8, first: 3, revisit: 5,
    platform: 1, beacon: 2, hazards: [1, 2], award: "潮紋救援徽記",
    description: "把一整槽分成八份，分給兩座閘門。開門後，避開偏向右側的星潮。",
  },
  lift: {
    name: "浮輪升降台", short: "升降台", action: "平衡兩側浮輪", parts: 4, interval: 8, first: 2, revisit: 1,
    platform: 0, beacon: 2, hazards: [0, 2], award: "浮輪救援徽記",
    description: "兩個整體一樣大，刻度不同。找出等量的星力，讓升降台平穩升起。",
  },
  ridge: {
    name: "迷霧回航線", short: "回航線", action: "校準秘密航標", parts: 3, interval: 6, first: 2, revisit: 1,
    platform: 2, beacon: 0, hazards: [0, 2], award: "潮環探路者",
    description: "兩條救援線接通後，新航標在迷霧中亮起。用三等份與六等份對準航向。",
  },
} as const;

export type Route = keyof typeof routes;
export type Lane = 0 | 1 | 2;
export type Tool = "shield" | "spirit" | "guardian" | "dragon";
export const lanes = [0, 1, 2] as const;
export const laneNames = ["左岸", "中央環", "右岸"] as const;

export const rescueTools = {
  shield: { name: "折光板", art: "wand", detail: "保護部署位置的隊伍和平台。" },
  spirit: { name: "數光接力", art: "spirit", detail: "同時維持平台與部署位置的隊伍。" },
  guardian: { name: "月冠結界", art: "guardian", detail: "保護部署位置及相鄰區域。" },
  dragon: { name: "藍晶龍接應", art: "dragon", detail: "接應隊伍及指定區域，亦可飛往信標線。" },
} as const;

export interface RescueRun {
  route: Route;
  phase: "energy" | "deploy" | "review";
  revisit: boolean;
  energy: number;
  lane: Lane;
  target: Lane;
  tool: Tool;
  tries: number;
  cleared: boolean;
}

export interface RescueState {
  badges: Route[];
  beacons: Route[];
  active: RescueRun | null;
}

export type RescueEvent =
  | { type: "rescue-start"; route: Route }
  | { type: "rescue-energy"; shift: -1 | 1 }
  | { type: "rescue-power" }
  | { type: "rescue-lane"; lane: Lane }
  | { type: "rescue-target"; lane: Lane }
  | { type: "rescue-tool"; tool: Tool }
  | { type: "rescue-deploy" }
  | { type: "rescue-return" };

export const initialRescue: RescueState = { badges: [], beacons: [], active: null };
export const routeOpen = (state: RescueState, route: Route) =>
  Object.hasOwn(routes, route) && (route !== "ridge" || (state.badges.includes("water") && state.badges.includes("lift")));

export function goalEnergy(run: RescueRun) {
  const route = routes[run.route];
  return run.revisit ? route.revisit : route.first;
}

export function energyReady(run: RescueRun) {
  const route = routes[run.route];
  return run.route === "water" ? run.energy === goalEnergy(run) : run.energy * route.parts === goalEnergy(run) * route.interval;
}

export function availableTool(tool: Tool, worn: readonly string[]) {
  return tool === "shield" || worn.includes(tool);
}

export function rescueLoadout(state: RescueState, worn: readonly string[]) {
  return state.badges.length > 0 && !worn.includes("spirit") ? [...worn, "spirit"] : worn;
}

export function rescueZone(run: Pick<RescueRun, "route" | "revisit">) {
  const route = routes[run.route];
  const position = (lane: Lane) => run.revisit ? lanes[2 - lane] : lane;
  return { platform: position(route.platform), beacon: position(route.beacon), hazards: route.hazards.map(position) };
}

export function assess(run: RescueRun, worn: readonly string[]) {
  const route = rescueZone(run);
  const threatened = (lane: Lane) => route.hazards.includes(lane);
  const protectedByTool = (lane: Lane) => lane === run.target ||
    (run.tool === "guardian" && Math.abs(lane - run.target) <= 1);
  const platform = !threatened(route.platform) || protectedByTool(route.platform) || run.tool === "spirit";
  const team = !threatened(run.lane) || protectedByTool(run.lane) || run.tool === "dragon" || worn.includes("mantle");
  return { team, platform, beacon: team && platform && run.lane === route.beacon };
}

export function rescueReducer(state: RescueState, event: RescueEvent, worn: readonly string[]): RescueState {
  if (event.type === "rescue-start") {
    if (!routeOpen(state, event.route) || (state.active && !state.active.cleared)) return state;
    const revisit = state.badges.includes(event.route);
    const route = rescueZone({ route: event.route, revisit });
    const shelter = lanes.find(lane => !route.hazards.includes(lane)) ?? 1;
    return { ...state, active: {
      route: event.route, phase: "energy", revisit,
      energy: 0, lane: route.beacon, target: shelter, tool: "shield", tries: 0, cleared: false,
    } };
  }
  const run = state.active;
  if (!run) return state;
  if (event.type === "rescue-return" && run.cleared) return { ...state, active: null };
  if (event.type === "rescue-energy" && run.phase === "energy") {
    const next = run.energy + event.shift;
    return next >= 0 && next <= routes[run.route].interval
      ? { ...state, active: { ...run, energy: next, tries: 0 } } : state;
  }
  if (event.type === "rescue-power" && run.phase === "energy") {
    return { ...state, active: energyReady(run)
      ? { ...run, phase: "deploy", tries: 0 }
      : { ...run, tries: Math.min(999, run.tries + 1) } };
  }
  if (run.phase !== "deploy") return state;
  if (event.type === "rescue-lane" && lanes.includes(event.lane)) return { ...state, active: { ...run, lane: event.lane, tries: 0 } };
  if (event.type === "rescue-target" && lanes.includes(event.lane)) return { ...state, active: { ...run, target: event.lane, tries: 0 } };
  if (event.type === "rescue-tool" && Object.hasOwn(rescueTools, event.tool) && availableTool(event.tool, worn)) {
    return { ...state, active: { ...run, tool: event.tool, tries: 0 } };
  }
  if (event.type === "rescue-deploy") {
    const outcome = assess(run, worn);
    if (!availableTool(run.tool, worn) || !outcome.team || !outcome.platform) {
      return { ...state, active: { ...run, tries: Math.min(999, run.tries + 1) } };
    }
    const add = (items: Route[]) => items.includes(run.route) ? items : [...items, run.route];
    return {
      badges: add(state.badges), beacons: outcome.beacon ? add(state.beacons) : state.beacons,
      active: { ...run, phase: "review", cleared: true },
    };
  }
  return state;
}

export function isRescueState(value: unknown): value is RescueState {
  if (typeof value !== "object" || value === null) return false;
  const validRoute = (item: unknown): item is Route => typeof item === "string" && Object.hasOwn(routes, item);
  const list = (items: unknown): items is Route[] =>
    Array.isArray(items) && new Set(items).size === items.length && items.every(validRoute);
  const { badges, beacons, active } = value as Partial<RescueState>;
  if (!list(badges) || !list(beacons) || !beacons.every(route => badges.includes(route)) ||
    (badges.includes("ridge") && (!badges.includes("water") || !badges.includes("lift")))) return false;
  if (active === null) return true;
  if (typeof active !== "object" || !validRoute(active.route) ||
    !routeOpen({ badges, beacons, active: null }, active.route) ||
    !["energy", "deploy", "review"].includes(active.phase) ||
    !Number.isInteger(active.energy) || active.energy < 0 || active.energy > routes[active.route].interval ||
    !Number.isInteger(active.tries) || active.tries < 0 || active.tries > 999 ||
    !lanes.includes(active.lane) || !lanes.includes(active.target) || !Object.hasOwn(rescueTools, active.tool) ||
    typeof active.revisit !== "boolean" || typeof active.cleared !== "boolean" ||
    (active.revisit && !badges.includes(active.route))) return false;
  if (active.phase !== "energy" && !energyReady(active)) return false;
  return (active.phase === "review") === active.cleared && (!active.cleared || badges.includes(active.route));
}

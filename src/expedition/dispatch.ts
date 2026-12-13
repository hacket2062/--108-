export const dispatchTiers = [1, 2, 3] as const;
export type DispatchTier = typeof dispatchTiers[number];
export const dispatchTitles = { 1: "雲港見習", 2: "雲港調度", 3: "雲航領隊" } as const;

export interface DispatchMission {
  id: string;
  tier: DispatchTier;
  title: string;
  order: string;
  kind: "passengers" | "crystals";
  total: number;
  group: number;
  reward: string;
}

export const dispatchMissions: readonly DispatchMission[] = [
  { id: "morning", tier: 1, title: "晨光站開航", order: "12 位旅客要過橋，每艘坐 4 人。派最少的飛艇，把大家都接走。", kind: "passengers", total: 12, group: 4, reward: "晨光站的旅客抵達學園。" },
  { id: "windsong", tier: 1, title: "風鈴站接人", order: "20 位樂手等著去廣場，每艘坐 5 人。派最少的飛艇，把整團都接走。", kind: "passengers", total: 20, group: 5, reward: "風鈴樂團趕上了演出。" },
  { id: "lantern", tier: 1, title: "燈塔換班", order: "15 位守塔員要換班，每艘坐 3 人。派最少的飛艇，把大家都送到燈塔。", kind: "passengers", total: 15, group: 3, reward: "燈塔順利換班，航道亮了。" },
  { id: "cloudbridge", tier: 2, title: "雲橋停駛", order: "雲橋停駛了，17 位旅客改搭飛艇。每艘最多坐 5 人，派最少的飛艇，把大家都接走。", kind: "passengers", total: 17, group: 5, reward: "最後兩位旅客也抵達了。" },
  { id: "patrol", tier: 2, title: "巡航隊出發", order: "碼頭有 19 顆星晶，每艘巡航艇要裝滿 4 顆才能起飛。出發的飛艇要盡量多。", kind: "crystals", total: 19, group: 4, reward: "巡航隊出港，剩下的星晶留在碼頭。" },
  { id: "festival", tier: 2, title: "雲霧嘉年華", order: "23 位訪客等著去嘉年華。每艘最多坐 6 人，派最少的飛艇，把大家都接走。", kind: "passengers", total: 23, group: 6, reward: "最後一艘艇也把訪客送到了。" },
  { id: "islands", tier: 3, title: "一趟接兩島", order: "青葉島有 13 位旅客，霧松島有 9 位旅客。飛艇可以接完一島再去另一島，每艘最多坐 6 人。用最少的飛艇把兩島的旅客都接走。", kind: "passengers", total: 13 + 9, group: 6, reward: "兩島的旅客都抵達同一個港口。" },
  { id: "reserve", tier: 3, title: "留給燈塔的星晶", order: "碼頭有 26 顆星晶，其中 3 顆必須留給燈塔。每艘巡航艇要裝滿 5 顆才能起飛。出發的飛艇要盡量多。", kind: "crystals", total: 26 - 3, group: 5, reward: "巡航艇都裝滿了，燈塔也留到備用能源。" },
  { id: "beacon", tier: 3, title: "避開逆風航道", order: "兩站分別有 14 位和 10 位旅客。平時每艘坐 6 人，今天逆風，每艘要空出 1 個座位。用最少的飛艇把兩站的旅客都接走。", kind: "passengers", total: 14 + 10, group: 6 - 1, reward: "飛艇留了安全空位，所有旅客平安抵達。" },
];

export interface DispatchRun {
  missionId: string;
  ships: number;
  misses: number;
  hinted: boolean;
  checked: boolean;
  phase: "planning" | "launched";
}

export interface DispatchState {
  completed: string[];
  independent: string[];
  active: DispatchRun | null;
}

export type DispatchEvent =
  | { type: "dispatch-start"; tier: DispatchTier }
  | { type: "dispatch-change"; delta: -1 | 1 }
  | { type: "dispatch-hint" }
  | { type: "dispatch-launch" }
  | { type: "dispatch-return" };

export const initialDispatch: DispatchState = { completed: [], independent: [], active: null };
export const maxDispatchShips = 6;
export const dispatchMission = (id: string) => dispatchMissions.find((mission) => mission.id === id);
export const requiredShips = (mission: DispatchMission) => mission.kind === "passengers"
  ? Math.ceil(mission.total / mission.group) : Math.floor(mission.total / mission.group);

export function tierProgress(state: DispatchState, tier: DispatchTier) {
  return dispatchMissions.filter((mission) => mission.tier === tier && state.independent.includes(mission.id)).length;
}

export const dispatchBadges = (state: DispatchState) => dispatchTiers.filter((tier) => tierProgress(state, tier) >= 2);

export function dispatchUnlocked(state: DispatchState, tier: DispatchTier, level: number) {
  return level >= tier && dispatchTiers.filter((earlier) => earlier < tier).every((earlier) => tierProgress(state, earlier) >= 2);
}

function nextMission(state: DispatchState, tier: DispatchTier) {
  const available = dispatchMissions.filter((mission) => mission.tier === tier);
  return available.find((mission) => !state.completed.includes(mission.id)) ??
    available.find((mission) => !state.independent.includes(mission.id)) ?? available[0];
}

export function dispatchReducer(state: DispatchState, event: DispatchEvent, level: number): DispatchState {
  if (event.type === "dispatch-start") {
    if (state.active || !dispatchTiers.includes(event.tier) || !dispatchUnlocked(state, event.tier, level)) return state;
    const mission = nextMission(state, event.tier);
    return { ...state, active: { missionId: mission.id, ships: 0, misses: 0, hinted: false, checked: false, phase: "planning" } };
  }
  const run = state.active;
  if (!run) return state;
  if (run.phase === "launched") return event.type === "dispatch-return" ? { ...state, active: null } : state;
  if (event.type === "dispatch-change") {
    if (event.delta !== 1 && event.delta !== -1) return state;
    const ships = run.ships + event.delta;
    if (ships < 0 || ships > maxDispatchShips) return state;
    return { ...state, active: { ...run, ships, checked: false } };
  }
  if (event.type === "dispatch-hint" && !run.hinted) return { ...state, active: { ...run, hinted: true } };
  if (event.type !== "dispatch-launch" || !run.ships || run.checked) return state;
  const mission = dispatchMission(run.missionId)!;
  if (run.ships !== requiredShips(mission)) {
    return { ...state, active: { ...run, misses: Math.min(999, run.misses + 1), checked: true } };
  }
  const add = (ids: string[]) => ids.includes(mission.id) ? ids : [...ids, mission.id];
  return {
    completed: add(state.completed),
    independent: run.hinted || run.misses ? state.independent : add(state.independent),
    active: { ...run, phase: "launched" },
  };
}

export function isDispatchState(value: unknown): value is DispatchState {
  if (typeof value !== "object" || value === null) return false;
  const { completed, independent, active } = value as Partial<DispatchState>;
  const validIds = (ids: unknown): ids is string[] => Array.isArray(ids) && new Set(ids).size === ids.length &&
    ids.every((id) => typeof id === "string" && dispatchMission(id));
  if (!validIds(completed) || !validIds(independent) || !independent.every((id) => completed.includes(id))) return false;
  const state = { completed, independent, active: null };
  if (completed.some((id) => !dispatchUnlocked(state, dispatchMission(id)!.tier, 3))) return false;
  if (active === null) return true;
  if (typeof active !== "object" || typeof active.missionId !== "string") return false;
  const mission = dispatchMission(active.missionId);
  if (!mission || !dispatchUnlocked(state, mission.tier, 3) ||
    !Number.isInteger(active.ships) || active.ships < 0 || active.ships > maxDispatchShips ||
    !Number.isInteger(active.misses) || active.misses < 0 || active.misses > 999 ||
    typeof active.hinted !== "boolean" || typeof active.checked !== "boolean") return false;
  if (active.phase === "launched") {
    return !active.checked && active.ships === requiredShips(mission) && completed.includes(mission.id) &&
      (active.hinted || active.misses > 0 || independent.includes(mission.id));
  }
  return active.phase === "planning" && (!active.checked ||
    (active.misses > 0 && active.ships > 0 && active.ships !== requiredShips(mission)));
}

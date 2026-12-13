import { campaign, equipment, type Aid, type Encounter, type Item } from "./campaign";
import { initialRescue, isRescueState, rescueLoadout, rescueReducer, type RescueEvent, type RescueState } from "./rescue";
import { dispatchBadges, dispatchReducer, initialDispatch, isDispatchState, type DispatchEvent, type DispatchState } from "./dispatch";
import { freshRail, isRailProgress, railReducer, type RailEvent, type RailProgress } from "./nightRail";

export const QUEST_KEY = "zhiguang_108_fraction_expedition_v1";
export const QUEST_BACKUP = QUEST_KEY + "_last_good";
const MAX_LENSES = 3;
const secretIndex = campaign.length - 1;
const rewards = Object.fromEntries(equipment.map(item => [item.id, item.unlock]));
const toggleItems = ["wand", "mantle", "guardian", "spirit", "dragon"] as const;
type Equipped = (typeof toggleItems)[number];

interface Run {
  stage: number;
  encounter: number;
  tiles: boolean[];
  phase: "play" | "review" | "victory";
  aid: Aid | null;
  usedAid: boolean;
  misses: number;
}

export interface QuestSave {
  version: 1;
  cleared: number;
  worn: Equipped[];
  lensesUsed: number;
  active: Run | null;
  rescue?: RescueState;
  dispatch?: DispatchState;
  rail?: RailProgress;
}

export type QuestEvent =
  | { type: "start"; stage: number }
  | { type: "toggle"; tile: number }
  | { type: "aid"; aid: Aid }
  | { type: "equip"; item: Equipped }
  | { type: "cast" }
  | { type: "next" }
  | RescueEvent
  | DispatchEvent
  | RailEvent;

export const freshQuest: QuestSave = { version: 1, cleared: 0, worn: [], lensesUsed: 0, active: null };

export function rank(save: QuestSave) {
  const milestones = save.cleared + dispatchBadges(save.dispatch ?? initialDispatch).length + (save.rail?.cleared.length ?? 0);
  return { level: 1 + milestones, experience: milestones * 30 };
}

export function lensCount(save: QuestSave) {
  return save.cleared >= rewards.lens ? MAX_LENSES - save.lensesUsed : 0;
}

export function owns(save: QuestSave, item: Item) {
  return save.cleared >= rewards[item];
}

export function isStageVisible(save: QuestSave, stage: number) {
  return stage >= 0 && stage < campaign.length && (stage !== secretIndex || save.cleared >= secretIndex);
}

const initialTiles = (room: Encounter) => Array.from({ length: room.parts * room.wholes }, (_, slot) => slot < room.initial);
export const lit = (tiles: readonly boolean[]) => tiles.filter(Boolean).length;
export const usable = (room: Encounter, slot: number) => room.action === "fill" || slot < room.initial;
export function completeWholes(room: Encounter, tiles: readonly boolean[]) {
  return Array.from({ length: room.wholes }, (_, index) =>
    tiles.slice(index * room.parts, (index + 1) * room.parts).every(Boolean)).filter(Boolean).length;
}

export function solved(room: Encounter, tiles: readonly boolean[]) {
  return lit(tiles) === room.goal &&
    (room.action === "drain" || completeWholes(room, tiles) === Math.floor(room.goal / room.parts));
}

function firstRun(stage: number): Run {
  return { stage, encounter: 0, tiles: initialTiles(campaign[stage].encounters[0]), phase: "play", aid: null, usedAid: false, misses: 0 };
}

export function aidAvailable(save: QuestSave, aid: Aid) {
  return aid === "hint" || (aid === "lens" ? lensCount(save) > 0 : save.worn.includes(aid));
}

export function questReducer(save: QuestSave, event: QuestEvent): QuestSave {
  if (event.type === "rail-start" || event.type === "rail-turn" || event.type === "rail-hint" ||
    event.type === "rail-collect" || event.type === "rail-depart" || event.type === "rail-livery" || event.type === "rail-map") {
    const before = save.rail ?? freshRail;
    const rail = railReducer(before, event);
    return rail === before ? save : { ...save, rail };
  }
  if (event.type === "dispatch-start" || event.type === "dispatch-change" || event.type === "dispatch-hint" ||
    event.type === "dispatch-launch" || event.type === "dispatch-return") {
    const before = save.dispatch ?? initialDispatch;
    const dispatch = dispatchReducer(before, event, rank(save).level);
    return dispatch === before ? save : { ...save, dispatch };
  }
  if (event.type === "rescue-start" || event.type === "rescue-energy" || event.type === "rescue-power" ||
    event.type === "rescue-lane" || event.type === "rescue-target" || event.type === "rescue-tool" ||
    event.type === "rescue-deploy" || event.type === "rescue-return") {
    const before = save.rescue ?? initialRescue;
    const rescue = rescueReducer(before, event, rescueLoadout(before, save.worn));
    return rescue === before ? save : { ...save, rescue };
  }
  if (event.type === "start") {
    if (!Number.isInteger(event.stage) || !isStageVisible(save, event.stage) || event.stage > save.cleared) return save;
    return { ...save, active: firstRun(event.stage) };
  }
  if (event.type === "equip") {
    if (!toggleItems.includes(event.item) || !owns(save, event.item)) return save;
    const worn = save.worn.includes(event.item) ? save.worn.filter(item => item !== event.item) : [...save.worn, event.item];
    const rescue = save.rescue;
    if (rescue?.active?.phase === "deploy" && rescue.active.tool === event.item && !rescueLoadout(rescue, worn).includes(event.item)) {
      return { ...save, worn, rescue: { ...rescue, active: { ...rescue.active, tool: "shield", tries: 0 } } };
    }
    return { ...save, worn };
  }
  const run = save.active;
  if (!run) return save;
  const room = campaign[run.stage].encounters[run.encounter];
  if (event.type === "next" && run.phase === "review") {
    const next = campaign[run.stage].encounters[run.encounter + 1];
    if (!next) return { ...save, cleared: Math.max(save.cleared, run.stage + 1), active: { ...run, phase: "victory" } };
    return {
      ...save,
      active: { ...run, encounter: run.encounter + 1, tiles: initialTiles(next), phase: "play", aid: null, misses: 0 },
    };
  }
  if (run.phase !== "play") return save;
  if (event.type === "toggle" && Number.isInteger(event.tile) && event.tile >= 0 && event.tile < run.tiles.length && usable(room, event.tile)) {
    return { ...save, active: { ...run, tiles: run.tiles.map((value, index) => index === event.tile ? !value : value) } };
  }
  if (event.type === "cast") {
    return solved(room, run.tiles)
      ? { ...save, active: { ...run, phase: "review" } }
      : { ...save, active: { ...run, misses: Math.min(run.misses + 1, 999) } };
  }
  if (event.type === "aid" && aidAvailable(save, event.aid) && run.aid !== event.aid) {
    return {
      ...save, lensesUsed: save.lensesUsed + (event.aid === "lens" ? 1 : 0),
      active: { ...run, aid: event.aid, usedAid: true },
    };
  }
  return save;
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function bounded(value: unknown, limit: number): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0 && value <= limit;
}

export function isQuestSave(value: unknown): value is QuestSave {
  if (!record(value) || value.version !== 1 || !bounded(value.cleared, campaign.length) ||
    !bounded(value.lensesUsed, value.cleared < rewards.lens ? 0 : MAX_LENSES) || !Array.isArray(value.worn)) return false;
  const { cleared, worn, active } = value;
  if (value.rescue !== undefined && !isRescueState(value.rescue)) return false;
  if (value.dispatch !== undefined && !isDispatchState(value.dispatch)) return false;
  if (value.rail !== undefined && !isRailProgress(value.rail)) return false;
  if (new Set(worn).size !== worn.length ||
    worn.some(item => !toggleItems.includes(item) || cleared < rewards[item])) return false;
  if (active === null) return true;
  if (!record(active) || !bounded(active.stage, Math.min(cleared, secretIndex)) ||
    !bounded(active.encounter, campaign[active.stage].encounters.length - 1) ||
    !(active.phase === "play" || active.phase === "review" || active.phase === "victory") ||
    typeof active.usedAid !== "boolean" || !bounded(active.misses, 999)) return false;
  const room = campaign[active.stage].encounters[active.encounter];
  if (!Array.isArray(active.tiles) || active.tiles.length !== room.parts * room.wholes ||
    !active.tiles.every((tile, slot) => typeof tile === "boolean" && (!tile || usable(room, slot)))) return false;
  if (active.aid !== null &&
    (!active.usedAid || typeof active.aid !== "string" ||
      (active.aid !== "hint" && (!Object.hasOwn(rewards, active.aid) || cleared < rewards[active.aid])))) return false;
  if (active.aid === "lens" && value.lensesUsed === 0) return false;
  if (active.phase !== "play" && !solved(room, active.tiles)) return false;
  return active.phase !== "victory" || (active.stage < cleared && active.encounter === campaign[active.stage].encounters.length - 1);
}

type StoragePort = Pick<Storage, "getItem" | "setItem">;

export function readQuest(storage: StoragePort): { raw: string | null; save: QuestSave } {
  const raw = storage.getItem(QUEST_KEY);
  if (raw === null) return { raw, save: freshQuest };
  const save: unknown = JSON.parse(raw);
  if (!isQuestSave(save)) throw new Error("遠征存檔格式無法辨識。");
  return { raw, save };
}

export function writeQuest(storage: StoragePort, expectedRaw: string | null, save: QuestSave) {
  if (!isQuestSave(save)) throw new Error("無法驗證遠征紀錄。");
  const previous = readQuest(storage);
  if (previous.raw !== expectedRaw) throw new Error("另一個分頁已更新遠征。請重新載入。");
  const raw = JSON.stringify(save);
  if (previous.raw !== null) {
    storage.setItem(QUEST_BACKUP, previous.raw);
    if (storage.getItem(QUEST_BACKUP) !== previous.raw) throw new Error("遠征備份未能驗證。");
  }
  storage.setItem(QUEST_KEY, raw);
  if (storage.getItem(QUEST_KEY) !== raw) throw new Error("遠征紀錄未能保存。");
  return { raw, save };
}

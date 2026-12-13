import assert from "node:assert/strict";
import test from "node:test";
import { campaign } from "./campaign";
import { freshQuest, isQuestSave, isStageVisible, lensCount, owns, QUEST_BACKUP, QUEST_KEY,
  questReducer, rank, readQuest, writeQuest, type QuestSave } from "./progress";
import { assess, energyReady, initialRescue, rescueZone, routeOpen } from "./rescue";
import { dispatchMissions, requiredShips, type DispatchTier } from "./dispatch";
import { freshRail, isRailProgress, railOrder, railRoute, traceLight, type RailId, type RailRoute } from "./nightRail";

function finish(save: QuestSave, stage: number) {
  let next = questReducer(save, { type: "start", stage });
  for (const encounter of campaign[stage].encounters) {
    for (let idx = Math.min(encounter.goal, encounter.initial); idx < Math.max(encounter.goal, encounter.initial); idx++) {
      next = questReducer(next, { type: "toggle", tile: idx });
      assert.ok(isQuestSave(next));
    }
    next = questReducer(next, { type: "cast" });
    assert.equal(next.active?.phase, "review");
    next = questReducer(next, { type: "next" });
    assert.ok(isQuestSave(next));
  }
  return next;
}

test("three main stages reveal the secret, grants are deterministic and replays cannot farm rewards", () => {
  assert.equal(isStageVisible(freshQuest, 3), false);
  assert.equal(questReducer(freshQuest, { type: "start", stage: 3 }), freshQuest);
  assert.equal(questReducer(freshQuest, { type: "equip", item: "wand" }), freshQuest);
  const bridge = finish(freshQuest, 0);
  assert.equal(owns(bridge, "wand"), true);
  assert.equal(owns(bridge, "spirit"), true);
  assert.deepEqual(rank(bridge), { level: 2, experience: 30 });
  const forge = finish(bridge, 1);
  assert.equal(lensCount(forge), 3);
  const vault = finish(forge, 2);
  assert.equal(owns(vault, "guardian"), true);
  assert.equal(isStageVisible(vault, 3), true);
  const secret = finish(vault, 3);
  assert.equal(owns(secret, "dragon"), true);
  const replayed = finish(secret, 1);
  assert.deepEqual(rank(replayed), { level: 5, experience: 120 });
  assert.equal(lensCount(replayed), 3);
});

test("separated groups with the same total need regrouping, and drain tasks cannot add new tiles", () => {
  let save = questReducer(finish(freshQuest, 0), { type: "start", stage: 1 });
  for (const slot of [0, 1, 2, 3, 4, 5, 6]) save = questReducer(save, { type: "toggle", tile: slot });
  save = questReducer(questReducer(save, { type: "cast" }), { type: "next" });
  for (const slot of [0, 1, 2, 3, 6, 7, 8, 9]) save = questReducer(save, { type: "toggle", tile: slot });
  const miss = questReducer(save, { type: "cast" });
  assert.equal(miss.active?.phase, "play");
  assert.equal(miss.active?.misses, 1);
  assert.deepEqual(miss.active?.tiles, save.active?.tiles);
  for (const slot of [4, 5, 8, 9]) save = questReducer(save, { type: "toggle", tile: slot });
  assert.equal(questReducer(save, { type: "cast" }).active?.phase, "review");
  const drain = questReducer(finish(finish(freshQuest, 0), 1), { type: "start", stage: 2 });
  assert.equal(questReducer(drain, { type: "toggle", tile: 7 }), drain);
  assert.equal(questReducer(drain, { type: "next" }), drain);
});

test("equipped aids preserve the learner's board and lens consumption cannot repeat from the same active hint", () => {
  const ready = finish(finish(freshQuest, 0), 1);
  let save = questReducer(ready, { type: "start", stage: 2 });
  assert.equal(questReducer(save, { type: "aid", aid: "wand" }), save);
  save = questReducer(save, { type: "equip", item: "wand" });
  const wand = questReducer(save, { type: "aid", aid: "wand" });
  assert.equal(wand.active?.usedAid, true);
  assert.deepEqual(wand.active?.tiles, save.active?.tiles);
  const lens = questReducer(wand, { type: "aid", aid: "lens" });
  assert.equal(lensCount(lens), 2);
  assert.equal(questReducer(lens, { type: "aid", aid: "lens" }), lens);
  assert.deepEqual(lens.active?.tiles, save.active?.tiles);
});

test("verified quest writes preserve prior data, reject stale tabs and leave unreadable originals in place", () => {
  const entries = new Map<string, string>();
  const storage = {
    getItem: (key: string) => entries.get(key) ?? null,
    setItem: (key: string, value: string) => { entries.set(key, value); },
  };
  const first = writeQuest(storage, null, questReducer(freshQuest, { type: "start", stage: 0 }));
  const second = writeQuest(storage, first.raw, questReducer(first.save, { type: "toggle", tile: 0 }));
  assert.equal(entries.get(QUEST_BACKUP), first.raw);
  assert.deepEqual(readQuest(storage), second);
  assert.throws(() => writeQuest(storage, first.raw, first.save), /另一個分頁/);
  entries.set(QUEST_KEY, '{"version":99}');
  assert.throws(() => writeQuest(storage, second.raw, second.save));
  assert.equal(entries.get(QUEST_KEY), '{"version":99}');
});

test("rescue unlocks routes through fraction energy and tactical protection, and preserves legacy saves", () => {
  assert.ok(isQuestSave(freshQuest));
  assert.equal(routeOpen(initialRescue, "ridge"), false);
  let save = questReducer(freshQuest, { type: "rescue-start", route: "water" });
  assert.equal(questReducer(save, { type: "rescue-start", route: "lift" }), save);
  save = questReducer(save, { type: "rescue-power" });
  assert.equal(save.rescue?.active?.phase, "energy");
  for (let i = 0; i < 3; i++) save = questReducer(save, { type: "rescue-energy", shift: 1 });
  save = questReducer(save, { type: "rescue-power" });
  assert.equal(save.rescue?.active?.phase, "deploy");
  assert.deepEqual(assess(save.rescue!.active!, []), { team: false, platform: false, beacon: false });
  save = questReducer(save, { type: "rescue-target", lane: 1 });
  save = questReducer(save, { type: "rescue-deploy" });
  assert.equal(save.rescue?.active?.phase, "deploy");
  save = questReducer(save, { type: "rescue-lane", lane: 0 });
  save = questReducer(save, { type: "rescue-deploy" });
  assert.deepEqual(save.rescue?.badges, ["water"]);
  assert.ok(isQuestSave(save));

  save = questReducer(save, { type: "rescue-return" });
  save = questReducer(save, { type: "rescue-start", route: "lift" });
  for (let i = 0; i < 4; i++) save = questReducer(save, { type: "rescue-energy", shift: 1 });
  assert.equal(energyReady(save.rescue!.active!), true);
  save = questReducer(save, { type: "rescue-power" });
  save = questReducer(save, { type: "rescue-tool", tool: "spirit" });
  save = questReducer(save, { type: "rescue-target", lane: 2 });
  save = questReducer(save, { type: "rescue-deploy" });
  assert.deepEqual(save.rescue?.beacons, ["lift"]);
  assert.equal(routeOpen(save.rescue!, "ridge"), true);
  assert.ok(isQuestSave(save));

  save = questReducer(save, { type: "rescue-return" });
  save = questReducer(save, { type: "rescue-start", route: "water" });
  assert.equal(save.rescue?.active?.revisit, true);
  assert.deepEqual(rescueZone(save.rescue!.active!).hazards, [1, 0]);
  assert.equal(isQuestSave({ ...save, rescue: { ...save.rescue!, beacons: ["ridge"] } }), false);
});

function dispatchPlan(save: QuestSave, count: number) {
  let next = save;
  const current = save.dispatch?.active?.ships ?? 0;
  const delta = count > current ? 1 : -1;
  for (let i = 0; i < Math.abs(count - current); i++) next = questReducer(next, { type: "dispatch-change", delta });
  assert.ok(isQuestSave(next));
  return questReducer(next, { type: "dispatch-launch" });
}

function dispatchRun(save: QuestSave, tier: DispatchTier, count: number) {
  const start = questReducer(save, { type: "dispatch-start", tier });
  const result = dispatchPlan(start, count);
  assert.equal(result.dispatch?.active?.phase, "launched");
  assert.ok(isQuestSave(result));
  return questReducer(result, { type: "dispatch-return" });
}

test("cloud harbor calculates nine target plans and distinguishes passengers from full supply loads", () => {
  assert.equal(new Set(dispatchMissions.map((item) => item.id)).size, 9);
  assert.deepEqual(dispatchMissions.map(requiredShips), [3, 4, 5, 4, 4, 4, 4, 4, 5]);
  const cloudbridge = dispatchMissions.find((item) => item.id === "cloudbridge")!;
  const patrol = dispatchMissions.find((item) => item.id === "patrol")!;
  assert.equal(requiredShips(cloudbridge) * cloudbridge.group >= cloudbridge.total, true);
  assert.equal(requiredShips(patrol) * patrol.group <= patrol.total, true);
});

test("cloud harbor unlocks higher tiers only after distinct independent plans, with no repeat experience", () => {
  assert.equal(questReducer(freshQuest, { type: "dispatch-start", tier: 2 }), freshQuest);
  const veteran = finish(freshQuest, 0);
  assert.equal(questReducer(veteran, { type: "dispatch-start", tier: 2 }), veteran);
  const training = dispatchRun(dispatchRun(freshQuest, 1, 3), 1, 4);
  assert.deepEqual(rank(training), { level: 2, experience: 30 });
  assert.equal(questReducer(training, { type: "dispatch-start", tier: 3 }), training);
  const advanced = dispatchRun(dispatchRun(training, 2, 4), 2, 4);
  assert.deepEqual(rank(advanced), { level: 3, experience: 60 });
  const expert = dispatchRun(dispatchRun(advanced, 3, 4), 3, 4);
  const practice = dispatchRun(dispatchRun(expert, 1, 5), 1, 3);
  assert.deepEqual(rank(expert), { level: 4, experience: 90 });
  assert.deepEqual(rank(practice), rank(expert));
});

test("cloud harbor keeps coached successes out of independent progression and validly resumes in progress", () => {
  let save = questReducer(freshQuest, { type: "dispatch-start", tier: 1 });
  save = dispatchPlan(save, 1);
  assert.equal(save.dispatch?.active?.misses, 1);
  assert.equal(questReducer(save, { type: "dispatch-launch" }), save);
  save = dispatchPlan(save, 2);
  assert.equal(save.dispatch?.active?.misses, 2);
  assert.ok(isQuestSave(JSON.parse(JSON.stringify(save))));
  const success = dispatchPlan(save, 3);
  assert.deepEqual(success.dispatch?.completed, ["morning"]);
  assert.deepEqual(success.dispatch?.independent, []);
  assert.ok(isQuestSave(success));
  assert.equal(isQuestSave({ ...success, dispatch: { ...success.dispatch, independent: ["reserve"] } }), false);
  save = questReducer(success, { type: "dispatch-return" });
  save = questReducer(save, { type: "dispatch-start", tier: 1 });
  assert.equal(save.dispatch?.active?.missionId, "windsong");
  save = questReducer(save, { type: "dispatch-hint" });
  save = dispatchPlan(save, 4);
  assert.deepEqual(save.dispatch?.independent, []);
  assert.deepEqual(rank(save), { level: 1, experience: 0 });
});

function lightConfigurations(route: RailRoute) {
  return Array.from({ length: 2 ** route.mirrors.length }, (_, bits) =>
    route.mirrors.map((_, index) => ((bits >> index) & 1) ? "/" as const : "\\" as const));
}

test("every railway board has a reachable station and fragment in both orientations, with finite ray tracing", () => {
  for (const id of railOrder) {
    for (const returnTrip of [false, true]) {
      const route = railRoute(id, returnTrip);
      const rays = lightConfigurations(route).map(faces => traceLight(route, faces));
      assert.ok(rays.some(ray => ray.end === "station"), `${id}, ${returnTrip}: station`);
      assert.ok(rays.some(ray => ray.end === "fragment"), `${id}, ${returnTrip}: fragment`);
      assert.ok(rays.every(ray => ray.points.length <= 6 * 5 * 4 + 2));
      assert.notEqual(traceLight(route, route.mirrors.map(mirror => mirror.face)).end, "station");
    }
  }
  const route = railRoute("platform", false);
  assert.deepEqual(traceLight(route, ["/"]), { points: [[0, 2], [1, 2], [2, 2], [2, 1], [2, 0]], end: "station", touched: [0] });
  assert.deepEqual(traceLight(route, ["\\"]), { points: [[0, 2], [1, 2], [2, 2], [2, 3], [2, 4]], end: "fragment", touched: [0] });
});

function aimSignal(save: QuestSave, target: "station" | "fragment") {
  const run = save.rail!.active!;
  const route = railRoute(run.id, run.returnTrip);
  const match = lightConfigurations(route).find(faces => traceLight(route, faces).end === target)!;
  return run.faces.reduce((current, face, mirror) => {
    const next = match[mirror] === face ? current : questReducer(current, { type: "rail-turn", mirror });
    assert.ok(isQuestSave(next));
    return next;
  }, save);
}

function makeRailTrip(save: QuestSave, id: RailId, collect: boolean) {
  let next = questReducer(save, { type: "rail-start", id });
  if (collect) {
    next = aimSignal(next, "fragment");
    next = questReducer(next, { type: "rail-collect" });
  }
  next = aimSignal(next, "station");
  next = questReducer(next, { type: "rail-depart" });
  assert.ok(isQuestSave(next));
  assert.equal(next.rail?.active?.phase, "arrived");
  return questReducer(next, { type: "rail-map" });
}

test("railway supports either branch and a mirrored route, and secret access requires both termini and two fragments", () => {
  assert.equal(questReducer(freshQuest, { type: "rail-start", id: "cloud" }), freshQuest);
  const tutorial = makeRailTrip(freshQuest, "platform", true);
  const moon = makeRailTrip(tutorial, "observatory", true);
  assert.equal(questReducer(moon, { type: "rail-start", id: "hidden" }), moon);
  const bridge = makeRailTrip(moon, "cloud", false);
  const returning = makeRailTrip(bridge, "cloud", true);
  assert.deepEqual(returning.rail?.returning, ["cloud"]);
  assert.deepEqual(rank(bridge), rank(returning));
  const secret = makeRailTrip(returning, "hidden", true);
  assert.deepEqual(secret.rail?.cleared, ["platform", "observatory", "cloud", "hidden"]);
  assert.deepEqual(secret.rail?.fragments, ["platform", "observatory", "cloud", "hidden"]);
  assert.equal(rank(secret).experience, 120);
  assert.equal(questReducer(bridge, { type: "rail-livery" }), bridge);
  const gilded = questReducer(secret, { type: "rail-livery" });
  assert.ok(isQuestSave(gilded));
  assert.equal(gilded.rail?.gilded, true);
  assert.deepEqual(rank(secret), rank(gilded));
});

test("railway validates in-flight and completed state, and a hint does not count as an independent arrival", () => {
  assert.ok(isRailProgress(freshRail));
  let save = questReducer(freshQuest, { type: "rail-start", id: "platform" });
  assert.equal(questReducer(save, { type: "rail-depart" }), save);
  assert.equal(questReducer(save, { type: "rail-map" }), save);
  save = questReducer(save, { type: "rail-hint" });
  save = aimSignal(save, "station");
  assert.ok(isQuestSave(JSON.parse(JSON.stringify(save))));
  const arrived = questReducer(save, { type: "rail-depart" });
  assert.deepEqual(arrived.rail?.independent, []);
  assert.ok(isQuestSave(arrived));
  assert.equal(isRailProgress({ ...arrived.rail, cleared: ["hidden"] }), false);
  assert.equal(isRailProgress({ ...arrived.rail, active: { ...arrived.rail?.active, faces: ["\\"] } }), false);
  assert.equal(isRailProgress({ ...arrived.rail, active: { ...arrived.rail?.active, faces: new Array(1) } }), false);
});

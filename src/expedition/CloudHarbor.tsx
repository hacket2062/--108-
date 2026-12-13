import { useEffect, useRef, useState } from "react";
import { ArrowRight, Gem, LockKeyhole, Minus, Plus, Ship, Sparkles, UsersRound } from "lucide-react";
import harbor from "../art/quest/cloud-harbor.webp";
import ferry from "../art/quest/cloud-ferry.webp";
import { WrittenCalculation } from "../unit/WrittenCalculation";
import { QuestPortrait } from "./QuestArt";
import {
  dispatchBadges, dispatchMission, dispatchTiers, dispatchTitles, dispatchUnlocked, maxDispatchShips,
  tierProgress, type DispatchEvent, type DispatchMission, type DispatchRun, type DispatchState,
} from "./dispatch";
import "./cloudHarbor.css";

const tierDetails = {
  1: "安排座位，把整隊旅客送到目的地。",
  2: "接走最後幾位旅客，或派出裝滿能源的船隊。",
  3: "同時接兩島、應對載重變化，替燈塔留好能源。",
} as const;
const tierArt = { 1: "wand", 2: "mantle", 3: "guardian" } as const;

export function HarborFerry() {
  const [failed, setFailed] = useState(false);
  return failed ? <Ship className="harbor-ferry" aria-hidden="true" /> :
    <img src={ferry} className="harbor-ferry" alt="" draggable={false} onError={() => setFailed(true)} />;
}

export function HarborBadges({ state }: { state: DispatchState }) {
  const badges = dispatchBadges(state);
  if (!badges.length) return null;
  return <section className="harbor-badges" aria-label="雲港徽章">
    <h2>雲港徽章</h2>
    <ul>{badges.map((tier) => <li key={tier}><QuestPortrait art={tierArt[tier]} />{dispatchTitles[tier]}</li>)}</ul>
  </section>;
}

function Fleet({ mission, run, guided }: { mission: DispatchMission; run: DispatchRun; guided: boolean }) {
  const Icon = mission.kind === "passengers" ? UsersRound : Gem;
  const remaining = Math.max(0, mission.total - run.ships * mission.group);
  return <div className="harbor-fleet" aria-label="停機坪">
    <div className="harbor-roster">
      <Icon size={21} aria-hidden="true" />
      <p>{guided ? mission.kind === "passengers" ? `尚未安排 ${remaining} 人` : `碼頭剩下 ${remaining} 顆可用星晶` : "船隊等候調度"}</p>
    </div>
    {run.ships === 0 ? <p className="harbor-empty">點「加一艘」安排飛艇。</p> : <ul className="harbor-ships" data-launched={run.phase === "launched"}>
      {Array.from({ length: run.ships }, (_, index) => {
        const filled = Math.min(mission.group, Math.max(0, mission.total - index * mission.group));
        return <li key={index} aria-label={guided ? `第 ${index + 1} 艘，已安排 ${filled}／${mission.group}` : `第 ${index + 1} 艘`}>
          <HarborFerry />
          <span>第 {index + 1} 艘</span>
          {guided && <span className="harbor-slots" aria-hidden="true">{Array.from({ length: mission.group }, (_, slot) =>
            <i key={slot} data-filled={slot < filled} />)}</span>}
        </li>;
      })}
    </ul>}
  </div>;
}

function launchFeedback(mission: DispatchMission, ships: number) {
  const room = ships * mission.group;
  if (mission.kind === "passengers") {
    if (room < mission.total) return `還有 ${mission.total - room} 位旅客沒位子。重新調度，再接上他們。`;
    return "所有旅客都有位子，試試少派一艘，留一艘給其他港口。";
  }
  return room > mission.total ? `星晶少了 ${room - mission.total} 顆。有飛艇還沒裝滿，先調整船隊。`
    : `碼頭還有 ${mission.total - room} 顆可用星晶。看看還能不能裝滿另一艘。`;
}

function HarborRun({ mission, run, state, busy, send }: {
  mission: DispatchMission; run: DispatchRun; state: DispatchState; busy: boolean; send: (event: DispatchEvent) => void;
}) {
  const result = useRef<HTMLHeadingElement>(null);
  const launched = run.phase === "launched";
  useEffect(() => { if (launched) result.current?.focus(); }, [launched]);
  const automaticGuide = run.misses >= 2;
  const guided = launched || mission.tier === 1 || automaticGuide || run.hinted;
  const quotient = Math.floor(mission.total / mission.group);
  const remainder = mission.total % mission.group;
  const explanation = mission.kind === "passengers" && remainder > 0
    ? `先坐滿 ${quotient} 艘，還有 ${remainder} 人要搭最後一艘。`
    : mission.kind === "crystals" ? `裝滿 ${quotient} 艘。剩下 ${remainder} 顆，留在碼頭。`
    : `剛好坐滿 ${quotient} 艘，所有旅客都搭上了。`;

  return <section className="harbor-mission" aria-label="飛艇調度">
    <div className="harbor-order">
      <h2>{mission.title}</h2>
      <p>{mission.order}</p>
    </div>
    <Fleet mission={mission} run={run} guided={guided} />
    {launched ? <section className="harbor-result">
      <h2 tabIndex={-1} ref={result}>船隊出發！</h2>
      <p>{mission.reward}</p>
      <p className="harbor-explanation"><strong>{mission.total} ÷ {mission.group} = {quotient}{remainder ? ` 餘 ${remainder}` : ""}</strong><br />{explanation}</p>
      <details className="harbor-calculation"><summary>看除法直式</summary>
        <WrittenCalculation operation="÷" operands={[mission.total, mission.group]} draft={`${quotient}:${remainder}`} />
      </details>
      <p>{!run.hinted && run.misses === 0 ? `一次完成，${dispatchTitles[mission.tier]} ${Math.min(2, tierProgress(state, mission.tier))}／2。`
        : "調度成功。回到碼頭，再試另一個任務。"}</p>
      <button type="button" className="quest-primary" disabled={busy} onClick={() => send({ type: "dispatch-return" })}>回到碼頭</button>
    </section> : <div className="harbor-actions">
      <div className="harbor-fleet-controls" aria-label="調度飛艇數量">
        <button type="button" className="quest-secondary" disabled={busy || run.ships === 0}
          onClick={() => send({ type: "dispatch-change", delta: -1 })}><Minus size={18} aria-hidden="true" />少一艘</button>
        <output aria-live="polite">{run.ships} 艘</output>
        <button type="button" className="quest-secondary" disabled={busy || run.ships === maxDispatchShips}
          onClick={() => send({ type: "dispatch-change", delta: 1 })}><Plus size={18} aria-hidden="true" />加一艘</button>
      </div>
      <p className="harbor-feedback" role="status">{run.checked ? launchFeedback(mission, run.ships) : ""}</p>
      {(run.hinted || automaticGuide) && <p className="harbor-guide">
        {mission.kind === "passengers" ? `數光畫出座位圖。把 ${mission.total} 人按每艘 ${mission.group} 個位子分開，別漏掉等船的旅客。`
          : `數光畫出裝載圖。用 ${mission.total} 顆可用星晶，每 ${mission.group} 顆裝滿一艘，數一數還能派幾艘。`}
      </p>}
      {(run.hinted || automaticGuide) && <details className="harbor-calculation"><summary>打開除法直式</summary>
        <WrittenCalculation operation="÷" operands={[mission.total, mission.group]} draft="" />
      </details>}
      <div className="harbor-action-row">
        {!run.hinted && !automaticGuide && <button type="button" className="quest-secondary" disabled={busy}
          onClick={() => send({ type: "dispatch-hint" })}><Sparkles size={18} aria-hidden="true" />請數光幫忙</button>}
        <button type="button" className="quest-primary" disabled={busy || run.ships === 0 || run.checked}
          onClick={() => send({ type: "dispatch-launch" })}>確認出航 <ArrowRight size={18} aria-hidden="true" /></button>
      </div>
    </div>}
  </section>;
}

export function CloudHarbor({ state, level, busy, send }: {
  state: DispatchState; level: number; busy: boolean; send: (event: DispatchEvent) => void;
}) {
  const run = state.active;
  const mission = run ? dispatchMission(run.missionId) : undefined;
  return <section className="cloud-harbor" aria-labelledby="harbor-title">
    <div className="quest-stage-hero harbor-hero">
      <img className="quest-backdrop" src={harbor} alt="" onError={(event) => { event.currentTarget.hidden = true; }} />
      <div className="quest-stage-title"><h1 id="harbor-title">雲港接駁</h1><p>{mission ? dispatchTitles[mission.tier] : "這一班，由你來調度。"}</p></div>
    </div>
    {run && mission ? <HarborRun key={mission.id} mission={mission} run={run} state={state} busy={busy} send={send} /> : <>
      <div className="harbor-tiers" aria-label="雲港任務">
        {dispatchTiers.map((tier) => {
          const available = dispatchUnlocked(state, tier, level);
          const progress = Math.min(2, tierProgress(state, tier));
          return <button key={tier} type="button" className="quest-zone" disabled={busy || !available}
            onClick={() => send({ type: "dispatch-start", tier })}>
            <QuestPortrait art={tierArt[tier]} className="quest-zone-art" />
            <span className="quest-zone-copy"><strong>{dispatchTitles[tier]}</strong><span>{tierDetails[tier]}</span>
              <span className="quest-zone-status">{available ? progress === 2 ? "已獲徽章 · 再航行" : `一次完成 ${progress}／2` : <>
                <LockKeyhole size={15} aria-hidden="true" /> Lv. {tier} 並取得上一階徽章</>}</span>
            </span>
          </button>;
        })}
      </div>
      <HarborBadges state={state} />
    </>}
  </section>;
}

import { ArrowRight, Check, Compass, Flag, Minus, Plus, Shield, Waves, Wind } from "lucide-react";
import storm from "../art/quest/rescue-storm.webp";
import { QuestPortrait } from "./QuestArt";
import {
  assess, availableTool, goalEnergy, laneNames, lanes, rescueLoadout, rescueTools, rescueZone, routeOpen, routes,
  type RescueEvent, type RescueRun, type RescueState, type Route, type Tool,
} from "./rescue";
import "./rescue.css";

const routeIds = Object.keys(routes) as Route[];
const tools = Object.keys(rescueTools) as Tool[];
const art = { water: "spirit", lift: "guardian", ridge: "dragon" } as const;
type Send = (event: RescueEvent) => void;

function StormArt() {
  return <img src={storm} alt="" className="rescue-storm" onError={event => { event.currentTarget.hidden = true; }} />;
}

function EnergyBar({ name, total, filled }: { name: string; total: number; filled: number }) {
  return <div className="rescue-energy-bar">
    <p><strong>{name}</strong><span className="font-math">{filled}/{total}</span></p>
    <div className="rescue-segments" style={{ gridTemplateColumns: `repeat(${total},minmax(0,1fr))` }} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => <i key={index} data-filled={index < filled} />)}
    </div>
  </div>;
}

function Energy({ run, busy, send }: { run: RescueRun; busy: boolean; send: Send }) {
  const route = routes[run.route];
  const target = goalEnergy(run);
  const shared = run.route === "water";
  const second = route.interval - run.energy;
  return <section className="rescue-panel">
    <h2>{route.action}</h2>
    <p>{shared
      ? `同一槽共有 ${route.parts} 份。左閘需要 ${target}/${route.parts}，右閘需要 ${route.parts - target}/${route.parts}。移動星力，讓兩閘都開啟。`
      : `左側是 ${target}/${route.parts}。右側的整輪一樣大，分成 ${route.interval} 份。把右側調成相同的長度。`}</p>
    <div className="rescue-meters" data-water={shared}>
      <EnergyBar name={shared ? "左閘" : "左側參考"} total={route.parts} filled={shared ? run.energy : target} />
      <EnergyBar name={shared ? "右閘" : "右側浮輪"} total={route.interval} filled={shared ? second : run.energy} />
    </div>
    <div className="quest-actions">
      <button className="quest-secondary" type="button" disabled={busy || run.energy === 0}
        onClick={() => send({ type: "rescue-energy", shift: -1 })}><Minus size={17} aria-hidden="true" />{shared ? "移一份到右閘" : "減一份"}</button>
      <button className="quest-secondary" type="button" disabled={busy || run.energy === route.interval}
        onClick={() => send({ type: "rescue-energy", shift: 1 })}><Plus size={17} aria-hidden="true" />{shared ? "移一份到左閘" : "加一份"}</button>
    </div>
    {run.tries > 0 && <p role="status" className="rescue-alert">{shared
      ? "兩側合起來一直是 8/8。把左閘調到指定的份數，再看右閘剩多少。"
      : "整輪的長度相同，可以直接比兩條亮起來的長度。右邊每一小份比較短。"}</p>}
    <button className="quest-primary" type="button" disabled={busy}
      onClick={() => send({ type: "rescue-power" })}>{shared ? "開啟水門" : "啟動浮輪"} <ArrowRight size={17} aria-hidden="true" /></button>
  </section>;
}

function Deployment({ run, busy, send, worn }: { run: RescueRun; busy: boolean; send: Send; worn: readonly string[] }) {
  const route = rescueZone(run);
  const safety = assess(run, worn);
  return <section className="rescue-panel">
    <h2>接應救援隊</h2>
    <p>看風浪預告，安排隊伍站位與工具。隊伍和平台都要安全。抵達信標時也能帶回額外收藏。</p>
    <div className="rescue-lanes" aria-label="救援站位">
      {lanes.map(lane => {
        const risky = route.hazards.includes(lane);
        return <div className="rescue-lane" data-threat={risky} key={lane}>
          <p><strong>{laneNames[lane]}</strong><span>{risky ? "有星潮" : "避風"}</span></p>
          <div className="rescue-lane-scene">
            {run.lane === lane && <QuestPortrait art="explorer" className="rescue-mini" />}
            {run.target === lane && <QuestPortrait art={rescueTools[run.tool].art} className="rescue-mini" />}
            {lane === route.platform && <span><Shield size={15} aria-hidden="true" /> 平台</span>}
            {lane === route.beacon && <span><Flag size={15} aria-hidden="true" /> 信標</span>}
          </div>
          <button className="quest-secondary" aria-pressed={run.lane === lane} type="button" disabled={busy}
            onClick={() => send({ type: "rescue-lane", lane })}>站這裡<span className="sr-only">{laneNames[lane]}</span></button>
          <button className="quest-secondary" aria-pressed={run.target === lane} type="button" disabled={busy}
            onClick={() => send({ type: "rescue-target", lane })}>放工具<span className="sr-only">{laneNames[lane]}</span></button>
        </div>;
      })}
    </div>
    <div className="quest-assists" aria-label="救援工具">
      {tools.filter(tool => availableTool(tool, worn)).map(tool => (
        <button className="quest-secondary" aria-pressed={run.tool === tool} key={tool} type="button" disabled={busy}
          onClick={() => send({ type: "rescue-tool", tool })}>
          <QuestPortrait art={rescueTools[tool].art} className="quest-assist-art" />{rescueTools[tool].name}
        </button>
      ))}
    </div>
    <p>{rescueTools[run.tool].detail}{worn.includes("mantle") && " 已穿戴星紋披風，隊伍站位可承受星潮。"}</p>
    {run.tries > 0 && <p role="status" className="rescue-alert">{!safety.platform
      ? "平台還在星潮範圍。把工具靠近平台，再查看隊伍位置。"
      : "隊伍還在星潮範圍。移到避風位置，或用工具一起保護。"}</p>}
    <button className="quest-primary" type="button" disabled={busy}
      onClick={() => send({ type: "rescue-deploy" })}>出發救援 <ArrowRight size={17} aria-hidden="true" /></button>
  </section>;
}

export function RescueMission({ state, worn, send, busy, back }: {
  state: RescueState; worn: readonly string[]; send: Send; busy: boolean; back: () => void;
}) {
  const run = state.active;
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [run?.route, run?.phase]);
  if (!run) return <section className="rescue">
    <div className="rescue-banner">
      <StormArt />
      <div className="rescue-title"><p>星潮警報</p><h1 ref={heading} tabIndex={-1}>潮環救援</h1><p>兩條通道都被星潮截斷。用分數能源打通一條路，把隊員帶回學園。</p></div>
      <QuestPortrait art="explorer" className="rescue-hero" />
    </div>
    <div className="rescue-progress"><p>{state.badges.length} / 3 枚救援徽記</p><p>{state.beacons.length} / 3 枚航路信標</p></div>
    <div className="rescue-routes">
      {routeIds.map(id => {
        if (!routeOpen(state, id)) return null;
        const route = routes[id];
        return <article className="rescue-route" key={id}>
          <QuestPortrait art={art[id]} className="quest-item-art" />
          <div><h2>{route.name}</h2>
            <p>{route.description}</p>
            {state.badges.includes(id) && <p className="quest-item-status"><Check size={16} aria-hidden="true" />{route.award}{state.beacons.includes(id) && " · 已取得信標"}</p>}
            <button className="quest-secondary" type="button" disabled={busy} onClick={() => send({ type: "rescue-start", route: id })}>
              {state.badges.includes(id) ? "回航" : "選擇"}{route.name}<ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </article>;
      })}
    </div>
    <button type="button" className="quest-text-action" onClick={back}>回遠征地圖</button>
  </section>;

  const route = routes[run.route];
  const target = goalEnergy(run);
  const summary = run.route === "water"
    ? `左閘 ${target}/8 和右閘 ${8 - target}/8 合起來剛好是一整槽。`
    : `${target}/${route.parts} 和 ${run.energy}/${route.interval} 雖然份數不同，佔同樣大小的整輪長度一致。`;
  return <section className="rescue">
    <div className="rescue-banner rescue-compact">
      <StormArt />
      <div className="rescue-title">
        <p>{run.revisit ? "回航救援" : "潮環救援"} · {run.phase === "energy" ? "校準能源" : run.phase === "deploy" ? "部署與接應" : "救援完成"}</p>
        <h1 ref={heading} tabIndex={-1}>{route.name}</h1>
      </div>
      <QuestPortrait art={run.phase === "review" ? rescueTools[run.tool].art : art[run.route]} className="rescue-hero" />
    </div>
    {run.phase === "energy" ? <Energy run={run} busy={busy} send={send} />
      : run.phase === "deploy" ? <Deployment run={run} busy={busy} send={send} worn={rescueLoadout(state, worn)} />
      : <section className="rescue-panel rescue-result">
        <h2><Check aria-hidden="true" size={24} /> 隊員安全回來了</h2>
        <p>{summary}</p>
        <p className="quest-reward">{route.award}已登錄{state.beacons.includes(run.route) && " · 航路信標已登錄"}</p>
        {state.badges.length === 1 && <p>數光加入救援隊。下次部署時，可請牠同時維持平台和接應位置。</p>}
        {run.route !== "ridge" && routeOpen(state, "ridge") && <p>兩條救援線都已接通。新的迷霧回航線出現在地圖上。</p>}
        <button className="quest-primary" type="button" disabled={busy} onClick={() => send({ type: "rescue-return" })}>
          回救援路線 <Compass size={18} aria-hidden="true" />
        </button>
      </section>}
    <div className="rescue-progress"><p><Waves size={17} aria-hidden="true" /> {state.badges.length} 枚救援徽記</p><p><Wind size={17} aria-hidden="true" /> {state.beacons.length} 枚航路信標</p></div>
    <button type="button" className="quest-text-action" onClick={back}>回遠征地圖</button>
  </section>;
}
import { useEffect, useRef } from "react";

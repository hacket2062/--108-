import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Award, Check, Gem, Lamp, LockKeyhole, Mountain, RotateCw, Sparkles, TrainFront } from "lucide-react";
import stationArt from "../art/quest/night-station.webp";
import engineArt from "../art/quest/night-locomotive.webp";
import medalArt from "../art/quest/night-conductor.webp";
import { QuestPortrait } from "./QuestArt";
import {
  equalPoint, railColumns, railOpen, railOrder, railRoute, railRows, traceLight,
  type RailEvent, type RailId, type RailProgress, type RailRoute, type RailRun,
} from "./nightRail";
import "./nightExpress.css";

const thumbnails = { platform: "lens", cloud: "spirit", observatory: "guardian", hidden: "chest" } as const;
const beamMessage = {
  station: "信號燈亮了，列車可以出發！",
  fragment: "光照到了星弦碎片。",
  rock: "光被擋住了。試著讓光繞過去。",
  edge: "光照出了盤面。轉一面鏡子，把光引回來。",
  loop: "光在鏡子之間繞圈。轉動其中一面鏡子，改變它的路線。",
} as const;

export function NightEngine({ className = "" }: { className?: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <TrainFront className={`night-engine ${className}`} aria-hidden="true" /> :
    <img className={`night-engine ${className}`} src={engineArt} alt="" draggable={false} onError={() => setFailed(true)} />;
}

function ConductorMedal({ gilded, busy, send }: { gilded: boolean; busy: boolean; send: (event: RailEvent) => void }) {
  const [failed, setFailed] = useState(false);
  return <div className="night-medal">
    {failed ? <Award className="night-medal-art" aria-hidden="true" /> :
      <img className="night-medal-art" src={medalArt} alt="" onError={() => setFailed(true)} />}
    <div><strong>夜車長徽章</strong><p>戴上後，夜車會留下金色星光。</p>
      <button type="button" className="quest-secondary" disabled={busy} aria-pressed={gilded}
        onClick={() => send({ type: "rail-livery" })}>佩戴夜車長徽章</button>
    </div>
  </div>;
}

export function RailCollection({ progress, busy, send }: { progress: RailProgress; busy: boolean; send: (event: RailEvent) => void }) {
  if (!progress.cleared.length && !progress.fragments.length) return null;
  return <section className="night-collection" aria-label="夜車收藏">
    <h2>夜車收藏</h2>
    <p><Gem size={18} aria-hidden="true" /> 星弦碎片 {progress.fragments.length}／4</p>
    {progress.cleared.includes("hidden") && <ConductorMedal gilded={Boolean(progress.gilded)} busy={busy} send={send} />}
    {progress.returning.length > 0 && <p><RotateCw size={18} aria-hidden="true" /> 回航信號 {progress.returning.length}／4</p>}
  </section>;
}

function RailMap({ progress, busy, send }: { progress: RailProgress; busy: boolean; send: (event: RailEvent) => void }) {
  const isNew = !progress.cleared.includes("platform");
  const mapIds: readonly RailId[] = isNew ? railOrder.slice(0, 3) : railOrder;
  return <>
    <section className="quest-hero night-hero">
      <img className="quest-backdrop" src={stationArt} alt="" onError={event => { event.currentTarget.hidden = true; }} />
      <div className="quest-hero-content">
        <h1>追光夜車</h1>
        <p>夜班要發車了。用鏡子點亮信號，送精靈穿過雲海。</p>
        {isNew && <button type="button" className="quest-primary" disabled={busy} onClick={() => send({ type: "rail-start", id: "platform" })}>
          登上夜車 <ArrowRight size={18} aria-hidden="true" />
        </button>}
      </div>
    </section>
    <section className="night-map" aria-labelledby="night-map-title">
      <header><h2 id="night-map-title">夜車路線</h2><span><Gem size={18} aria-hidden="true" /> {progress.fragments.length}／4 枚星弦</span></header>
      <div className="night-routes">
        {mapIds.map(id => {
          const open = railOpen(progress, id);
          const complete = progress.cleared.includes(id);
          const route = railRoute(id, false);
          const concealed = id === "hidden" && !open;
          return <button key={id} className="quest-zone night-route" type="button" disabled={busy || !open}
            onClick={() => send({ type: "rail-start", id })}>
            <QuestPortrait art={thumbnails[id]} className="quest-zone-art" />
            <span className="quest-zone-copy"><strong>{concealed ? "??? 祕密月台" : route.title}</strong>
              <span>{concealed ? "通過夜橋和天文台，再集到兩枚星弦。" : complete ? "盤面上下翻轉，換個方向重新點亮信號。" : route.task}</span>
              <span className="quest-zone-status">{complete ? <><Check size={15} aria-hidden="true" /> 回航挑戰</> :
                open ? "可出發" : <><LockKeyhole size={15} aria-hidden="true" /> {concealed ? "等候解鎖" : "先完成月台試車"}</>}</span>
            </span>
            {progress.fragments.includes(id) && <Gem className="night-route-gem" size={19} aria-label="已收藏星弦" />}
          </button>;
        })}
      </div>
    </section>
    {progress.cleared.length > 0 && <RailCollection progress={progress} busy={busy} send={send} />}
  </>;
}

const gridCells = Array.from({ length: railRows * railColumns }, (_, index) => [index % railColumns, Math.floor(index / railColumns)] as const);
const center = (index: number) => index * 100 + 50;

function SignalBoard({ route, run, beam, busy, send, collected }: {
  route: RailRoute; run: RailRun; beam: ReturnType<typeof traceLight>; busy: boolean; send: (event: RailEvent) => void; collected: boolean;
}) {
  const coords = beam.points.map(([x, y]) => `${center(x)},${center(y)}`).join(" ");
  return <div className="night-board" aria-label="星光轉向盤">
    <svg className="night-rays" viewBox={`0 0 ${railColumns * 100} ${railRows * 100}`} aria-hidden="true">
      <polyline className="night-ray-glow" points={coords} />
      <polyline className="night-ray-main" points={coords} />
      <polyline className="night-ray-pulse" points={coords} />
    </svg>
    <div className="night-board-grid" style={{ "--rail-columns": railColumns } as CSSProperties}>
      {gridCells.map(at => {
        const key = at.join(":");
        const mirror = route.mirrors.findIndex(item => equalPoint(item.at, at));
        if (mirror >= 0) {
          const rising = run.faces[mirror] === "/";
          return <div key={key} className="night-cell night-switch">
            <button type="button" className="night-mirror" data-beam={beam.touched.includes(mirror)}
              data-mirror={mirror} data-face={run.faces[mirror]} disabled={busy || run.phase === "arrived"}
              aria-label={`鏡子 ${mirror + 1}，第 ${at[1] + 1} 列第 ${at[0] + 1} 欄，${rising ? "左下到右上" : "左上到右下"}。轉動鏡面`}
              onClick={() => send({ type: "rail-turn", mirror })}>
              <span className="night-glass" aria-hidden="true" />
              <span className="night-mirror-number" aria-hidden="true">{mirror + 1}</span>
            </button>
          </div>;
        }
        if (equalPoint(route.source, at)) return <div className="night-cell" key={key}>
          <span className="night-node night-source" aria-label="光源向右" role="img"><Sparkles size={21} aria-hidden="true" /></span>
        </div>;
        if (equalPoint(route.station, at)) return <div className="night-cell" key={key}>
          <span className="night-node night-signal" role="img" data-lit={beam.end === "station"}
            aria-label={beam.end === "station" ? "信號燈已亮" : "信號燈未亮"}><Lamp size={22} aria-hidden="true" /></span>
        </div>;
        if (equalPoint(route.fragment, at)) return <div className="night-cell" key={key}>
          <span className="night-node night-fragment" role="img" data-lit={beam.end === "fragment"}
            aria-label={collected ? "碎片已收藏" : "星弦碎片"}>{collected ? <Check size={19} aria-hidden="true" /> : <Gem size={20} aria-hidden="true" />}</span>
        </div>;
        if (route.rocks.some(rock => equalPoint(rock, at))) return <div className="night-cell" key={key}>
          <span className="night-node night-rock" role="img" aria-label="遮光岩柱"><Mountain size={23} aria-hidden="true" /></span>
        </div>;
        return <div className="night-cell" key={key} />;
      })}
    </div>
  </div>;
}

function RailRunScreen({ progress, run, busy, send }: {
  progress: RailProgress; run: RailRun; busy: boolean; send: (event: RailEvent) => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  const arrival = useRef<HTMLHeadingElement>(null);
  const route = railRoute(run.id, run.returnTrip);
  const beam = traceLight(route, run.faces);
  const { end } = beam;
  const arrived = run.phase === "arrived";
  const collected = progress.fragments.includes(run.id);
  useEffect(() => { title.current?.focus(); }, []);
  useEffect(() => { if (arrived) arrival.current?.focus(); }, [arrived]);

  return <article className="night-run">
    <header className="quest-stage-hero night-banner" data-route={run.id}>
      <img className="quest-backdrop" src={stationArt} alt="" onError={event => { event.currentTarget.hidden = true; }} />
      <div className="quest-stage-title"><p>{run.returnTrip ? "追光夜車・回航" : "追光夜車"}</p>
        <h1 tabIndex={-1} ref={title}>{route.title}</h1></div>
    </header>
    <section className="night-workspace" aria-label="夜車任務" data-gilded={Boolean(progress.gilded)}>
      {!arrived && <p className="night-task">{route.task}</p>}
      <div className="night-board-card">
        <div className="night-legend"><span><Lamp size={17} aria-hidden="true" /> 信號燈</span><span><Gem size={17} aria-hidden="true" /> 星弦碎片</span></div>
        <SignalBoard route={route} run={run} beam={beam} busy={busy} send={send} collected={collected} />
      </div>
      <div className="night-console">
        <div className="night-track" data-arrived={arrived} aria-hidden="true"><NightEngine /></div>
        {arrived ? <div className="night-arrival">
          <h2 tabIndex={-1} ref={arrival}>夜車抵達！</h2>
          <p>{run.returnTrip ? "回航信號已登錄。你從另一個方向把光送到了。" : route.arrival}</p>
          <p className="night-learning">光沿直線前進，遇到光滑的鏡面會反射。轉動鏡面就能改變反射光的方向。</p>
          {run.id === "hidden" && !run.returnTrip && <ConductorMedal gilded={Boolean(progress.gilded)} busy={busy} send={send} />}
          <button type="button" className="quest-primary" disabled={busy} onClick={() => send({ type: "rail-map" })}>回夜車路線 <ArrowRight size={18} aria-hidden="true" /></button>
        </div> : <>
          <p className="night-status" data-end={end} role="status">{end === "fragment" && collected ? "這枚星弦已收藏。把光轉向信號燈吧！" : beamMessage[end]}</p>
          {run.hinted && <aside className="night-guide"><QuestPortrait art="spirit" /><p>{route.hint}</p></aside>}
          <div className="night-actions">
            {!run.hinted && <button type="button" className="quest-secondary" disabled={busy} onClick={() => send({ type: "rail-hint" })}>
              <Sparkles size={18} aria-hidden="true" />問數光
            </button>}
            {end === "fragment" && !collected && <button type="button" className="quest-secondary night-gather" disabled={busy} onClick={() => send({ type: "rail-collect" })}>
              <Gem size={18} aria-hidden="true" />收下星弦
            </button>}
            <button type="button" className="quest-primary" disabled={busy || end !== "station"}
              onClick={() => send({ type: "rail-depart" })}><TrainFront size={18} aria-hidden="true" />發車！</button>
          </div>
        </>}
      </div>
    </section>
  </article>;
}

export function NightExpress({ progress, busy, send }: { progress: RailProgress; busy: boolean; send: (event: RailEvent) => void }) {
  if (progress.active) return <RailRunScreen key={progress.active.id} progress={progress} run={progress.active} busy={busy} send={send} />;
  return <RailMap progress={progress} busy={busy} send={send} />;
}

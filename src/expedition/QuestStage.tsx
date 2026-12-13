import { useEffect, useRef } from "react";
import { ArrowRight, Check, Lightbulb, Sparkles } from "lucide-react";
import { campaign, equipment, type Encounter } from "./campaign";
import { aidAvailable, completeWholes, lensCount, lit, rank, solved, usable, type QuestEvent, type QuestSave } from "./progress";
import { QuestBackdrop, QuestPortrait } from "./QuestArt";

const maxStage = campaign.length - 1;
const aidLabels = { wand: "揮動法杖", mantle: "披風界線", lens: "使用透鏡", guardian: "守護神祈願", spirit: "問問數光", dragon: "召喚藍晶龍" };

function nextTile(room: Encounter, tiles: readonly boolean[]) {
  if (solved(room, tiles)) return -1;
  if (lit(tiles) > room.goal) return tiles.findIndex(tile => tile);
  if (room.action === "drain") return tiles.findIndex((tile, i) => !tile && usable(room, i));
  return tiles.findIndex(tile => !tile);
}

function guidance(room: Encounter, tiles: readonly boolean[]) {
  const count = lit(tiles);
  if (solved(room, tiles)) return "星片已經到位。再啟動一次機關。";
  if (count === room.goal) return "總份數到了。把星片集中，先完成一整框，再送出剩下的星力。";
  if (room.action === "drain") {
    return count > room.goal ? "還有多餘星力。再移開幾片，看看剩幾份。" : "移走的份數太多了。點回星片，就能放回原來的位置。";
  }
  return count > room.goal ? "星片放得太多。點一下發亮的星片，可以收回。" : "星力還差一些。再點幾片，確認分母說的是每框的等份數。";
}

export function QuestStage({ save, send, busy, back }: {
  save: QuestSave; send: (event: QuestEvent) => void; busy: boolean; back: () => void;
}) {
  const run = save.active!;
  const stage = campaign[run.stage];
  const room = stage.encounters[run.encounter];
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [run.stage, run.encounter, run.phase]);
  const total = lit(run.tiles);
  const filledWholes = completeWholes(room, run.tiles);
  const helper = run.aid === "guardian" || run.aid === "spirit" || run.aid === "dragon" ? run.aid : null;
  const showBoundary = run.aid === "mantle" || run.aid === "guardian";
  const highlighted = run.aid === "wand" || run.aid === "dragon" ? nextTile(room, run.tiles) : -1;
  const canAct = !busy && run.phase === "play";
  const fail = run.phase === "play" && run.misses > 0 ? guidance(room, run.tiles) : "";

  if (run.phase === "victory") {
    return <section className="quest-victory" data-quest-victory>
      <QuestBackdrop key={run.stage} area={run.stage} />
      <div className="quest-victory-content">
        <QuestPortrait art={run.stage === maxStage ? "dragon" : "chest"} className="quest-victory-art" />
        <h1 ref={heading} tabIndex={-1}>遠征成功</h1>
        <p>{stage.name}</p>
        <p className="quest-reward">{stage.reward}</p>
        <p>目前 Lv. {rank(save).level} · {rank(save).experience} 探索經驗</p>
        <p>{run.usedAid ? "本關有使用探索支援。" : "本關自行完成機關。"}</p>
        <div className="quest-actions">
          {run.stage < maxStage && <button className="quest-primary" type="button" disabled={busy}
            onClick={() => send({ type: "start", stage: run.stage + 1 })}>前往下一關 <ArrowRight size={18} aria-hidden="true" /></button>}
          <button className="quest-secondary" type="button" onClick={back}>回遠征地圖</button>
        </div>
      </div>
    </section>;
  }

  return <section className="quest-stage">
    <div className="quest-stage-hero">
      <QuestBackdrop key={run.stage} area={run.stage} />
      <div className="quest-stage-title">
        <p>{run.encounter + 1} / {stage.encounters.length} 座機關</p>
        <h1 ref={run.phase === "play" ? heading : undefined} tabIndex={-1}>{stage.name}</h1>
      </div>
      <QuestPortrait key={run.phase === "review" ? "explorer" : helper ?? "sentinel"}
        art={run.phase === "review" ? "explorer" : helper ?? "sentinel"}
        className={helper || run.phase === "review" ? "quest-stage-actor summoned" : "quest-stage-actor"} />
    </div>
    <div className="quest-workspace">
      <div className="quest-board">
        <p className="quest-objective">{room.objective}</p>
        <p className="quest-board-numbers"><strong>星力 <span>{total}/{room.parts}</span></strong>
          {room.wholes > 1 && <span>完整輪 {filledWholes}</span>}
          {room.action === "drain" && <span>已移走 {room.initial - total} 片</span>}
          <span>每框 {room.parts} 等份</span>
        </p>
        {Array.from({ length: room.wholes }, (_, group) => (
          <div className="quest-whole" data-guided={showBoundary} key={group}>
            <div className="quest-whole-label">
              <span>{room.wholes === 1 ? "星力槽" : `第 ${group + 1} 框`}</span>
              {run.tiles.slice(group * room.parts, (group + 1) * room.parts).every(Boolean) && <span><Check size={16} aria-hidden="true" /> 一個整體</span>}
            </div>
            <div className="quest-tiles">
              {run.tiles.slice(group * room.parts, (group + 1) * room.parts).map((tile, index) => {
                const slot = group * room.parts + index;
                return <button type="button" key={slot} aria-label={`第 ${group + 1} 框第 ${index + 1} 片`}
                  aria-pressed={tile} disabled={!canAct || !usable(room, slot)} data-quest-tile={slot}
                  data-next={highlighted === slot} data-outline={run.aid === "lens" && slot < room.goal}
                  onClick={() => send({ type: "toggle", tile: slot })}><span aria-hidden="true" /></button>;
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="quest-control">
        {run.phase === "review" ? (
          <div className="quest-explanation" data-quest-review>
            <h2 ref={heading} tabIndex={-1}><Check aria-hidden="true" size={25} />{
              run.stage === 0 ? "浮橋已接通" : run.stage === 1 ? "星盤亮起來了" : run.stage === 2 ? "水位穩住了" : "星門打開了"
            }</h2>
            <p>{room.explanation}</p>
            <button className="quest-primary" type="button" disabled={busy}
              onClick={() => send({ type: "next" })}>{run.encounter + 1 === stage.encounters.length ? "領取通關成果" : "繼續前進"} <ArrowRight size={18} aria-hidden="true" /></button>
          </div>
        ) : <>
          <div className="quest-live" aria-live="polite">{fail && <p>{fail}</p>}</div>
          <button className="quest-primary quest-cast" type="button" disabled={!canAct}
            onClick={() => send({ type: "cast" })}><Sparkles size={20} aria-hidden="true" />
            {run.stage === 0 ? "啟動浮橋" : run.stage === 1 ? "啟動星盤" : "送出星力"}</button>
          <div className="quest-assists">
            <button className="quest-secondary" type="button" disabled={!canAct} aria-pressed={run.aid === "hint"}
              onClick={() => send({ type: "aid", aid: "hint" })}><Lightbulb size={18} aria-hidden="true" /> 看提示</button>
            {equipment.filter(item => aidAvailable(save, item.id)).map(item => (
              <button className="quest-secondary" type="button" key={item.id} disabled={!canAct}
                aria-pressed={run.aid === item.id} onClick={() => send({ type: "aid", aid: item.id })}>
                <QuestPortrait art={item.id} className="quest-assist-art" />
                {aidLabels[item.id]}{item.id === "lens" && `（${lensCount(save)}）`}
              </button>
            ))}
          </div>
          <div className="quest-live" role="status">{run.aid && <p>
            {run.aid === "mantle" || run.aid === "guardian" ? "每個框是一個整體。沿著亮起的邊界數一數整框與多出的份數。" : room.clue}
          </p>}</div>
        </>}
        <button className="quest-text-action" type="button" onClick={back}>回遠征地圖</button>
      </div>
    </div>
  </section>;
}

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Compass, LockKeyhole, PackageOpen, Ship, Star, TrainFront, Waves } from "lucide-react";
import { campaign, equipment } from "./campaign";
import { freshQuest, isStageVisible, lensCount, owns, QUEST_BACKUP, QUEST_KEY, questReducer,
  rank, readQuest, writeQuest, type QuestEvent, type QuestSave } from "./progress";
import { QuestBackdrop, QuestPortrait } from "./QuestArt";
import { QuestStage } from "./QuestStage";
import { RescueMission } from "./RescueMission";
import { initialRescue } from "./rescue";
import { CloudHarbor, HarborBadges, HarborFerry } from "./CloudHarbor";
import { initialDispatch } from "./dispatch";
import { NightEngine, NightExpress, RailCollection } from "./NightExpress";
import { freshRail } from "./nightRail";
import "./expedition.css";

type Screen = "map" | "collection" | "stage" | "rescue" | "dispatch" | "rail";
type StorageState = ReturnType<typeof readQuest>;
const zoneArt = ["wand", "mantle", "guardian", "chest"] as const;

function startingState(): StorageState & { issue: string } {
  try {
    return { ...readQuest(localStorage), issue: "" };
  } catch {
    return { raw: null, save: freshQuest, issue: "無法讀取遠征紀錄。可先下載現有存檔與備份。" };
  }
}

function Collection({ save, busy, send }: { save: QuestSave; busy: boolean; send: (event: QuestEvent) => void }) {
  return <section className="quest-collection">
    <h1>遠征收藏</h1>
    <div className="quest-item-grid">
      {equipment.map(item => {
        const unlocked = owns(save, item.id);
        const equipped = item.id !== "lens" && save.worn.includes(item.id);
        return <article key={item.id} className="quest-item" data-unlocked={unlocked}>
          <QuestPortrait art={item.id} className="quest-item-art" />
          <div className="quest-item-copy">
            <p className="quest-category">{item.category}</p>
            <h2>{item.name}</h2>
            <p>{item.description}</p>
            {!unlocked ? <p className="quest-item-status"><LockKeyhole size={15} aria-hidden="true" /> {item.unlock === campaign.length ? "探索密徑後解鎖" : `第 ${item.unlock} 關獎勵`}</p>
              : item.id === "lens" ? <p className="quest-item-status">剩下 {lensCount(save)} 枚</p>
              : <button className="quest-secondary" type="button" disabled={busy} aria-pressed={equipped}
                onClick={() => send({ type: "equip", item: item.id })}>
                {equipped ? "已啟用" : "啟用"}<span className="sr-only">{item.name}</span>
              </button>}
          </div>
        </article>;
      })}
    </div>
    <HarborBadges state={save.dispatch ?? initialDispatch} />
    <RailCollection progress={save.rail ?? freshRail} busy={busy} send={send} />
  </section>;
}

function ExpeditionMap({ save, enter, busy, openRescue, openHarbor, openRail }: {
  save: QuestSave; enter: (stage: number) => void; busy: boolean; openRescue: () => void; openHarbor: () => void; openRail: () => void;
}) {
  const current = save.active && save.active.phase !== "victory" ? save.active.stage : null;
  const suggested = current ?? Math.min(save.cleared, campaign.length - 1);
  return <>
    <section className="quest-hero">
      <QuestBackdrop />
      <div className="quest-hero-content">
        <h1>浮島分數遠征</h1>
        <p>跟星羽穿過浮橋、修好星盤，解鎖星門密徑。</p>
        <button className="quest-primary" type="button" disabled={busy} onClick={() => enter(suggested)}>
          {current !== null ? "接續遠征" : save.cleared === 0 ? "開啟遠征" : save.cleared < campaign.length ? "繼續遠征" : "再探星門"}<ArrowRight size={18} aria-hidden="true" />
        </button>
      </div>
      <QuestPortrait art="explorer" className="quest-cover-actor" />
    </section>
    <button type="button" className="quest-zone night-entry" onClick={openRail}>
      <NightEngine />
      <span className="quest-zone-copy">
        <strong>{save.rail?.active ? "接續追光夜車" : "登上追光夜車"}</strong>
        <span>轉出光路，點亮信號，帶精靈穿過雲海。</span>
      </span>
      <ArrowRight size={21} className="quest-route-arrow" aria-hidden="true" />
    </button>
    <button type="button" className="quest-zone harbor-entry" onClick={openHarbor}>
      <span className="quest-zone-art harbor-portrait" aria-hidden="true"><HarborFerry /></span>
      <span className="quest-zone-copy">
        <strong>{save.dispatch?.active ? "接續雲港接駁" : "前往雲港接駁"}</strong>
        <span>調度飛艇、安排旅客和能源，取得雲港徽章。</span>
      </span>
      <ArrowRight size={21} className="quest-route-arrow" aria-hidden="true" />
    </button>
    <button type="button" className="quest-zone rescue-entry" onClick={openRescue}>
      <QuestPortrait art="guardian" className="quest-zone-art" />
      <span className="quest-zone-copy">
        <strong>{save.rescue?.active ? "接續潮環救援" : "前往潮環救援"}</strong>
        <span>選擇水道或升降台。校準分數能源，再部署工具接應隊伍。</span>
      </span>
      <ArrowRight size={21} className="quest-route-arrow" aria-hidden="true" />
    </button>
    <section className="quest-map" aria-labelledby="quest-route-title">
      <div className="quest-map-heading">
        <h2 id="quest-route-title">遠征路線</h2>
        <p>{save.cleared} / {campaign.length} 關已完成</p>
      </div>
      <div className="quest-zones">
        {campaign.map((stage, index) => {
          if (!isStageVisible(save, index)) return null;
          const ready = index <= save.cleared && (current === null || current === index);
          return <button key={stage.name} type="button" className="quest-zone" disabled={busy || !ready} onClick={() => enter(index)}>
            <QuestPortrait art={zoneArt[index]} className="quest-zone-art" />
            <span className="quest-zone-copy">
              <strong>{stage.name}</strong>
              <span>{stage.description}</span>
              {index < save.cleared ? <span className="quest-zone-status"><Check size={15} aria-hidden="true" /> 已過關</span>
                : ready ? <span className="quest-zone-status">{current === index ? "進行中" : "可探索"}</span>
                : <span className="quest-zone-status"><LockKeyhole size={15} aria-hidden="true" /> {current !== null ? "遠征進行中" : "完成前一關開啟"}</span>}
            </span>
            {ready && <ArrowRight size={21} className="quest-route-arrow" aria-hidden="true" />}
          </button>;
        })}
      </div>
    </section>
  </>;
}

export default function FractionExpedition() {
  const [initial] = useState(startingState);
  const [save, setSave] = useState(initial.save);
  const [screen, setScreen] = useState<Screen>(() => {
    const mission = new URLSearchParams(location.search).get("mission");
    if (mission === "dispatch" || mission === "rescue" || mission === "rail") return mission;
    if (mission === "fraction") return initial.save.active ? "stage" : "map";
    if (initial.save.active) return "stage";
    if (initial.save.dispatch?.active) return "dispatch";
    if (initial.save.rail?.active) return "rail";
    return initial.save.rescue?.active ? "rescue" : "map";
  });
  const [issue, setIssue] = useState(initial.issue);
  const [busy, setBusy] = useState(false);
  const store = useRef<StorageState>(initial);
  const pending = useRef(false);
  const blocked = useRef(Boolean(initial.issue));
  const top = useRef<HTMLDivElement>(null);

  function fail(message: string) {
    blocked.current = true;
    setIssue(message);
  }

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea === localStorage && (event.key === QUEST_KEY || event.key === null) &&
        localStorage.getItem(QUEST_KEY) !== store.current.raw) fail("另一個分頁已更新遠征。請重新載入。");
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function show(next: Screen) {
    setScreen(next);
    const url = new URL(location.href);
    if (next === "rescue" || next === "dispatch" || next === "rail") url.searchParams.set("mission", next);
    else url.searchParams.delete("mission");
    if (url.href !== location.href) history.replaceState(history.state, "", url);
    top.current?.scrollIntoView({ block: "start" });
  }

  async function send(event: QuestEvent) {
    if (pending.current || blocked.current) return;
    pending.current = true;
    setBusy(true);
    try {
      const transact = () => {
        const next = questReducer(store.current.save, event);
        if (next === store.current.save) return;
        store.current = writeQuest(localStorage, store.current.raw, next);
        setSave(next);
        if (event.type === "start") show("stage");
        if (event.type === "next" || event.type === "rescue-start" || event.type === "rescue-return" ||
          event.type === "dispatch-start" || event.type === "dispatch-return" || event.type === "rail-map" ||
          (event.type === "rescue-power" && next.rescue?.active?.phase === "deploy") ||
          (event.type === "rescue-deploy" && next.rescue?.active?.phase === "review")) {
          top.current?.scrollIntoView({ block: "start" });
        }
      };
      if (navigator.locks) await navigator.locks.request(QUEST_KEY, transact);
      else transact();
    } catch (error) {
      fail(error instanceof Error && error.message.startsWith("另一個分頁") ? error.message : "遠征進度未能保存。可先下載現有存檔與備份。");
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function enter(stage: number) {
    if (save.active?.stage === stage && save.active.phase !== "victory") show("stage");
    else void send({ type: "start", stage });
  }

  function exportProgress() {
    try {
      const data = { primary: localStorage.getItem(QUEST_KEY), backup: localStorage.getItem(QUEST_BACKUP) };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = "zhiguang-expedition-progress.json";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      fail("瀏覽器未能讀取遠征存檔。");
    }
  }

  const explorer = rank(save);
  return <div className="quest" ref={top}>
    <main className="quest-shell">
      <header className="quest-header">
        <a href="/unit-lab" className="quest-school"><ArrowLeft size={18} aria-hidden="true" /> 回學園</a>
        <div className="quest-player">
          <QuestPortrait art="explorer" className="quest-avatar" />
          <span>星羽 <strong>Lv. {explorer.level}</strong></span>
          <span className="quest-xp"><Star size={15} aria-hidden="true" /> {explorer.experience} 經驗</span>
        </div>
        <nav className="quest-nav" aria-label="遠征導覽">
          <button type="button" aria-current={screen === "map" ? "page" : undefined} onClick={() => show("map")}>
            <Compass size={18} aria-hidden="true" /> 地圖
          </button>
          <button type="button" aria-current={screen === "rescue" ? "page" : undefined} onClick={() => show("rescue")}>
            <Waves size={18} aria-hidden="true" /> 救援
          </button>
          <button type="button" aria-current={screen === "dispatch" ? "page" : undefined} onClick={() => show("dispatch")}>
            <Ship size={18} aria-hidden="true" /> 雲港
          </button>
          <button type="button" aria-current={screen === "rail" ? "page" : undefined} onClick={() => show("rail")}>
            <TrainFront size={18} aria-hidden="true" /> 夜車
          </button>
          <button type="button" aria-current={screen === "collection" ? "page" : undefined} onClick={() => show("collection")}>
            <PackageOpen size={18} aria-hidden="true" /> 收藏
          </button>
        </nav>
      </header>
      {issue ? <section className="quest-issue">
        <h1>遠征存檔待檢查</h1>
        <p role="alert">{issue}</p>
        <div className="quest-actions">
          <button type="button" className="quest-primary" onClick={() => location.reload()}>重新載入</button>
          <button type="button" className="quest-secondary" onClick={exportProgress}>下載存檔與備份</button>
        </div>
      </section> : screen === "collection" ? <Collection save={save} busy={busy} send={send} />
        : screen === "stage" && save.active ? <QuestStage save={save} busy={busy} send={send} back={() => show("map")} />
        : screen === "rescue" ? <RescueMission state={save.rescue ?? initialRescue} worn={save.worn}
          busy={busy} send={send} back={() => show("map")} />
        : screen === "dispatch" ? <CloudHarbor state={save.dispatch ?? initialDispatch} level={explorer.level} busy={busy} send={send} />
        : screen === "rail" ? <NightExpress progress={save.rail ?? freshRail} busy={busy} send={send} />
        : <ExpeditionMap save={save} enter={enter} busy={busy} openRescue={() => show("rescue")} openHarbor={() => show("dispatch")} openRail={() => show("rail")} />}
      <footer className="quest-footer">{screen === "rail" ? "本機試玩 · 四上自然光反射候選內容待審" :
        screen === "dispatch" ? "本機試玩 · 四上除法候選內容待審" :
        screen === "rescue" ? "本機試玩 · 分數操作與等量觀察待審" : "本機試玩 · 康軒四上分數候選內容待審"}</footer>
    </main>
  </div>;
}

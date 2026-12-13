import { ArrowRight, Compass } from "lucide-react";
import { useEffect, useState } from "react";
import { academyLandscape } from "../art/academyArtAssets";
import harbor from "../art/quest/cloud-harbor.webp";
import station from "../art/quest/night-station.webp";
import storm from "../art/quest/rescue-storm.webp";
import { QUEST_KEY, readQuest, type QuestSave } from "../expedition/progress";
import "./adventureLanding.css";

const routes = [
  { id: "rail", href: "/fraction-expedition?mission=rail", title: "追光夜車", cta: "登上追光夜車", scene: station,
    note: "轉動鏡面點亮信號，送精靈穿過夜色。", mobile: "" },
  { id: "dispatch", href: "/fraction-expedition?mission=dispatch", title: "雲港接駁", cta: "接下雲港接駁任務", scene: harbor,
    note: "調度飛艇，接走旅客，贏得雲港徽章。", mobile: "" },
  { id: "rescue", href: "/fraction-expedition?mission=rescue", title: "潮環救援", cta: "前往潮環救援", scene: storm,
    note: "開起潮閘，帶夥伴穿過星潮。", mobile: "" },
  { id: "fraction", href: "/fraction-expedition?mission=fraction", title: "浮島分數遠征", cta: "開啟浮島分數遠征", scene: academyLandscape.wide,
    note: "修好星盤，開啟藏在浮島的星門。", mobile: academyLandscape.mobile },
] as const;

function getQuestSnapshot(): QuestSave | null {
  try { return readQuest(localStorage).save; } catch { return null; }
}

function routeProgress(id: (typeof routes)[number]["id"], save: QuestSave | null) {
  switch (id) {
    case "rail": return save?.rail?.active ? "接續夜車任務" : "";
    case "dispatch": return save?.dispatch?.active ? "接續接駁任務" : "";
    case "rescue": return save?.rescue?.active ? "接續救援任務" : "";
    case "fraction": return save?.active?.phase === "play" || save?.active?.phase === "review" ? "接續浮島遠征" : "";
  }
}

export function AdventureLanding() {
  const [save, setSave] = useState(getQuestSnapshot);
  useEffect(() => {
    const sync = () => setSave(getQuestSnapshot());
    const onStorage = (event: StorageEvent) => { if (event.key === QUEST_KEY || event.key === null) sync(); };
    window.addEventListener("pageshow", sync);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  return <section className="adventure-landing" aria-labelledby="adventure-landing-title">
    <h2 id="adventure-landing-title"><Compass size={22} aria-hidden="true" />出發去冒險</h2>
    <div className="adventure-cards">
      {routes.map((route, index) => {
        const resume = routeProgress(route.id, save);
        return <a href={route.href} key={route.id} className="adventure-card" data-featured={index === 0}
          aria-label={resume || route.cta}>
          <picture aria-hidden="true">
            {route.mobile && <source media="(max-width: 45rem)" srcSet={route.mobile} />}
            <img src={route.scene} alt="" decoding="async" loading={index === 0 ? "eager" : "lazy"}
              onError={(event) => { event.currentTarget.hidden = true; }} />
          </picture>
          <div className="adventure-card-copy">
            <h3>{route.title}</h3>
            <p>{route.note}</p>
            <span>{resume || "出發"} <ArrowRight size={18} aria-hidden="true" /></span>
          </div>
        </a>;
      })}
    </div>
  </section>;
}

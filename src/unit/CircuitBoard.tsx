import { useState } from "react";
import { Lightbulb } from "lucide-react";

export function CircuitBoard() {
  const [joined, setJoined] = useState(false);
  const [closed, setClosed] = useState(false);
  const lit = joined && closed;
  const toggleClass = "min-h-11 rounded-xl border border-[#819ab3] bg-white px-3 py-2 font-semibold aria-pressed:bg-[#dceafb]";
  return (
    <section aria-label="燈泡電路模擬" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <div className="flex items-center gap-3">
        <Lightbulb aria-hidden="true" size={32}
          className={lit ? "shrink-0 rounded-full bg-[#f8d768] p-1 text-[#443100]" : "shrink-0 p-1 text-[#37526d]"} />
        <p aria-live="polite" className="font-bold">{lit ? "燈泡亮了，形成通路。" : "燈泡不亮，電路有斷開的地方。"}</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 230 94" className="mx-auto block w-full max-w-80">
        <g fill="none" stroke={lit ? "#9c650d" : "#294d79"} strokeWidth="3" strokeLinecap="round">
          <path d="M19 34V17H100 M126 17H211V35 M211 59V77H130 M100 77H19V59" />
          <line x1="100" y1="17" x2={joined ? "126" : "114"} y2="17" />
          <line x1="100" y1="77" x2={closed ? "130" : "119"} y2={closed ? "77" : "64"} />
          <circle cx="211" cy="47" r="12" fill={lit ? "#f8d768" : "white"} />
          <path d="m205 41 12 12 m0-12-12 12 M8 34h22 M13 59h12 M19 34v5 M19 54v5" />
        </g>
        <text x="40" y="54" fill="#37526d" fontSize="13">電池</text>
        <text x="113" y="44" textAnchor="middle" fill="#37526d" fontSize="13">導線</text>
        <text x="148" y="89" fill="#37526d" fontSize="13">開關</text>
      </svg>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={toggleClass} aria-pressed={joined} onClick={() => setJoined(!joined)}>接上導線</button>
        <button type="button" className={toggleClass} aria-pressed={closed} onClick={() => setClosed(!closed)}>閉合開關</button>
      </div>
      <p className="text-sm text-[#37526d]">導線{joined ? "已接上" : "有缺口"} · 開關{closed ? "已閉合" : "已打開"}</p>
    </section>
  );
}

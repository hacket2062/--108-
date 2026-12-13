import { useState } from "react";
import { Lightbulb } from "lucide-react";

const samples = [
  { name: "銅片", conducts: true },
  { name: "乾木片", conducts: false },
  { name: "鋁片", conducts: true },
  { name: "塑膠片", conducts: false },
];

const pad = "min-h-11 rounded-xl border border-[#819ab3] bg-white px-3 py-2 font-semibold aria-pressed:bg-[#dceafb]";

function Lamp({ lit, label }: { lit: boolean; label: string }) {
  return (
    <span className="inline-flex items-center gap-2 font-bold">
      <Lightbulb size={24} aria-hidden="true" className={lit ? "shrink-0 rounded-full bg-[#f8d768] p-1 text-[#443100]" : "shrink-0 text-[#37526d]"} />
      {label}{lit ? "亮" : "不亮"}
    </span>
  );
}

export function ConductorBoard() {
  const [chosen, choose] = useState("");
  const selected = samples.find(sample => sample.name === chosen);
  return (
    <section aria-label="材料導電測試" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="font-semibold">選一片材料，放進模擬電路的缺口。</p>
      <div className="flex flex-wrap gap-2">
        {samples.map(sample => (
          <button key={sample.name} type="button" className={pad} aria-pressed={sample.name === chosen}
            onClick={() => choose(sample.name)}>{sample.name}</button>
        ))}
      </div>
      <div aria-live="polite" className="flex flex-wrap items-center gap-x-3">
        {selected ? <><span>缺口放入{selected.name}。</span><Lamp lit={selected.conducts} label="燈泡" /></>
          : <span>缺口還沒有放入材料。</span>}
      </div>
    </section>
  );
}

export function LampLayoutBoard() {
  const [parallel, setParallel] = useState(false);
  const [connected, setConnected] = useState(true);
  const secondLit = connected || parallel;
  return (
    <section aria-label="燈泡串並聯模擬" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <div className="flex flex-wrap gap-2" aria-label="選擇接法">
        <button type="button" className={pad} aria-pressed={!parallel} onClick={() => setParallel(false)}>用串聯</button>
        <button type="button" className={pad} aria-pressed={parallel} onClick={() => setParallel(true)}>用並聯</button>
        <button type="button" className={pad} aria-pressed={!connected} onClick={() => setConnected(!connected)}>移開甲燈</button>
      </div>
      <svg aria-hidden="true" viewBox="0 0 232 100" className="mx-auto block w-full max-w-80">
        <g fill="none" stroke="#294d79" strokeWidth="3" strokeLinecap="round">
          <path d="M22 43V24H69 M95 24H145 M171 24H212V80H22V60 M11 43H33 M15 60H29" />
          {parallel && <path d="M58 24V53H145 M171 53H197V24" />}
        </g>
        {parallel && <line x1="144" x2="172" y1="24" y2="24" stroke="#294d79" strokeWidth="3" />}
        {(connected ? [[82, 24, "甲", true], [158, parallel ? 53 : 24, "乙", secondLit]]
          : [[158, parallel ? 53 : 24, "乙", secondLit]]).map(([x, y, label, lit]) => (
          <g key={String(label)}>
            <circle cx={Number(x)} cy={Number(y)} r="13" fill={lit ? "#f8d768" : "white"} stroke="#294d79" strokeWidth="2" />
            <text x={Number(x)} y={Number(y) + 5} textAnchor="middle" fontSize="13" fill="#172b44">{label}</text>
          </g>
        ))}
      </svg>
      <div aria-live="polite" className="flex flex-wrap items-center gap-3">
        <Lamp lit={connected} label="甲燈" />
        <Lamp lit={secondLit} label="乙燈" />
      </div>
      <p className="text-sm text-[#37526d]">{parallel ? "兩盞燈分在兩條路線。" : "兩盞燈在同一條路線。"} {connected ? "甲燈接上。" : "甲燈已移開。"}</p>
    </section>
  );
}

export function BatteryLayoutBoard() {
  const [parallel, setParallel] = useState(false);
  const cells = parallel ? [[117, 28], [117, 70]] : [[78, 49], [151, 49]];
  return (
    <section aria-label="兩顆電池的模擬" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="font-semibold">兩顆相同的 1.5 V 電池</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={pad} aria-pressed={!parallel} onClick={() => setParallel(false)}>看電池串聯</button>
        <button type="button" className={pad} aria-pressed={parallel} onClick={() => setParallel(true)}>看電池並聯</button>
      </div>
      <svg aria-hidden="true" viewBox="0 0 234 100" className="mx-auto block w-full max-w-80">
        <g fill="none" stroke="#294d79" strokeWidth="3" strokeLinecap="round">
          {parallel
            ? <path d="M18 49H48V28H186V70H48V49 M186 49H216" />
            : <path d="M18 49H216" />}
        </g>
        {cells.map(([x, y], index) => (
          <g key={index}>
            <rect x={x - 25} y={y - 13} width="50" height="26" rx="4" fill="#e4effb" stroke="#294d79" strokeWidth="2" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fill="#172b44">{index === 0 ? "電池甲" : "電池乙"}</text>
          </g>
        ))}
      </svg>
      <p aria-live="polite" className="font-bold">
        {parallel ? "兩條支路，模擬讀值 1.5 V。" : "一條路線，模擬讀值 3.0 V。"}
      </p>
      <p className="text-sm text-[#37526d]">讀值採兩顆規格相同的理想電池模型。</p>
    </section>
  );
}

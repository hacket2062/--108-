import { useState } from "react";
import { CONGRUENCE_ANSWERS } from "./congruenceContent";

export function CongruenceBoard({ pieceScale }: { pieceScale: number }) {
  const [aligned, setAligned] = useState(false);
  const polygon = "0,0 90,0 28,-57";
  const first = "translate(20 85)";
  const second = (aligned ? first : "translate(153 24) rotate(90)") + ` scale(${pieceScale})`;

  return (
    <section aria-label="三角拼片疊合" className="space-y-2 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="text-sm"><span className="font-semibold text-[#294d79]">甲（實線）</span>　<span className="font-semibold text-[#8b5302]">乙（虛線）</span></p>
      <svg aria-hidden="true" viewBox="0 0 240 126" className="mx-auto block w-full max-w-72">
        <polygon points={polygon} transform={first} fill="#dceafb" stroke="#294d79" strokeWidth="3" />
        <polygon points={polygon} transform={second} fill="none" stroke="#8b5302" strokeDasharray="6 4" strokeWidth="3" />
      </svg>
      <button type="button" aria-pressed={aligned} onClick={() => setAligned(!aligned)}
        className="min-h-11 rounded-lg border border-[#9fb3c7] bg-white px-3 py-2 font-semibold text-[#1e3a5f]">
        試著疊合
      </button>
      <p aria-live="polite" className="text-sm text-[#37526d]">
        {aligned
          ? pieceScale === 1 ? "對齊後，三個頂點和三條邊都在同一位置。" : "對齊後，乙的另外兩個頂點沒有貼到甲的頂點。"
          : "乙擺在甲旁邊，而且轉過方向。"}
      </p>
    </section>
  );
}

export function CongruenceChoices({ value, disabled, onChange }: {
  value: string; disabled: boolean; onChange: (value: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 font-bold">選擇疊合結果</legend>
      {Object.entries(CONGRUENCE_ANSWERS).map(([candidate, label]) => (
        <label key={candidate} className="flex min-h-12 items-start gap-3 rounded-lg border border-[#8098af] bg-white px-3 py-3 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2">
          <input type="radio" name="congruence" value={candidate} checked={value === candidate}
            onChange={() => onChange(candidate)} className="mt-1 size-4 shrink-0 accent-[#1e3a5f]" />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

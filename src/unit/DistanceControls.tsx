import { useState } from "react";
import type { DistanceGuide } from "./distanceContent";

export function DistanceBoard({ guide }: { guide: DistanceGuide }) {
  const [showMeters, setShowMeters] = useState(false);
  const wholeSegments = Array.from({ length: guide.kilometers }, (_, index) => index + 1);
  const tail = guide.remainingMeters;

  return (
    <section aria-label="路線換算" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="font-bold">路線換算</p>
      <p className="text-sm text-[#37526d]">每 1 公里等於 1,000 公尺。</p>
      <ol className="flex flex-wrap gap-2">
        {wholeSegments.map(segment => (
          <li key={segment} className="rounded-lg border border-[#b9c8d7] bg-white px-3 py-2">
            <span className="block text-sm font-semibold text-[#37526d]">第 {segment} 段</span>
            <span className="font-bold">{showMeters ? "1,000 公尺" : "1 公里"}</span>
          </li>
        ))}
        {tail !== undefined && (
          <li className="rounded-lg border border-[#c9aa67] bg-[#fff6df] px-3 py-2">
            <span className="block text-sm font-semibold text-[#65512c]">剩下的路段</span>
            <span className="font-bold">{tail === "unknown" ? "？公尺" : tail + " 公尺"}</span>
          </li>
        )}
      </ol>
      <button type="button" aria-pressed={showMeters} onClick={() => setShowMeters(!showMeters)}
        className="min-h-11 rounded-lg border border-[#9fb3c7] bg-white px-3 py-1 text-sm font-semibold text-[#1e3a5f] aria-pressed:border-[#1e3a5f] aria-pressed:bg-[#dceafb]">
        用公尺看每段
      </button>
    </section>
  );
}

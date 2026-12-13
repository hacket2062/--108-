import { useId, useState } from "react";
import type { AngleQuestion } from "./angleContent";

type Scale = "both" | "left" | "right";

const center = { x: 156, y: 148 };
const radius = 110;
const angleMarks = Array.from({ length: 19 }, (_, index) => index * 10);

function pointOnArc(distance: number, angle: number) {
  const radians = angle * Math.PI / 180;
  return {
    x: +(center.x + distance * Math.cos(radians)).toFixed(2),
    y: +(center.y - distance * Math.sin(radians)).toFixed(2),
  };
}

export function AngleBoard({ question }: { question: AngleQuestion }) {
  const [scale, setScale] = useState<Scale>("both");
  const skyId = useId();
  const practice = question.phase === "practice";
  const degrees = Number(question.answer);
  const baselineAngle = question.baseline === "right" ? 0 : 180;
  const rayAngle = Math.abs(baselineAngle - degrees);
  const baseline = pointOnArc(123, baselineAngle);
  const end = pointOnArc(123, rayAngle);

  return (
    <section aria-label="量角器" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <svg role="img" aria-labelledby={skyId} viewBox="0 0 312 176" className="mx-auto block w-full max-w-md">
        <title id={skyId}>量角器上的黑色基準線朝{question.baseline === "right" ? "右" : "左"}，從基準線的零刻度起，藍線在第 {degrees / 10} 小格。每格十度。</title>
        <path d="M46 148 A110 110 0 0 1 266 148 Z" fill="#edf4fc" stroke="#526780" strokeWidth="1.5" />
        {angleMarks.map(mark => {
          const major = mark % 30 === 0;
          const outside = pointOnArc(radius, mark);
          const inside = pointOnArc(major ? radius - 13 : radius - 7, mark);
          const outward = pointOnArc(131, mark);
          const inward = pointOnArc(84, mark);
          return (
            <g key={mark}>
              <line x1={outside.x} y1={outside.y} x2={inside.x} y2={inside.y}
                stroke={major ? "#203b59" : "#526780"} strokeWidth={major ? 1.65 : 1} />
              {major && scale !== "left" && (
                <text x={outward.x} y={mark === 0 || mark === 180 ? 165 : outward.y + 4}
                  textAnchor="middle" fill="#1e3a5f" fontSize="13" fontWeight="700">{mark}</text>
              )}
              {major && scale !== "right" && (
                <text x={inward.x} y={mark === 0 || mark === 180 ? 165 : inward.y + 4}
                  textAnchor="middle" fill="#744013" fontSize="13" fontWeight="700">{180 - mark}</text>
              )}
            </g>
          );
        })}
        <line x1={center.x} y1={center.y} x2={baseline.x} y2={baseline.y} stroke="#172b44" strokeWidth="4" strokeLinecap="round" />
        <line x1={center.x} y1={center.y} x2={end.x} y2={end.y} stroke="#0069b2" strokeWidth="3" strokeLinecap="round" />
        <circle cx={center.x} cy={center.y} r="4" fill="#172b44" />
      </svg>
      <div role="group" aria-label="選擇刻度" className="flex flex-wrap gap-2">
        {([
          { id: "both", title: "雙圈刻度" },
          { id: "left", title: "只看內圈" },
          { id: "right", title: "只看外圈" },
        ] as const).map(({ id, title }) => (
          <button key={id} type="button" aria-pressed={id === scale} onClick={() => setScale(id)}
            className="min-h-11 rounded-lg border border-[#9fb3c7] bg-white px-2 py-1 text-sm font-semibold text-[#1e3a5f] aria-pressed:border-[#1e3a5f] aria-pressed:bg-[#dceafb]">
            {title}
          </button>
        ))}
      </div>
      <p className="text-sm text-[#37526d]">
        每小格是 10°。{practice && (question.baseline === "right" ? "看從右方 0° 起算的外圈。" : "看從左方 0° 起算的內圈。")}
      </p>
    </section>
  );
}

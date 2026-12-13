import { useState } from "react";
import type { ChartData } from "./chartContent";

export function ChartBoard({ chart, upperBound }: { chart: ChartData; upperBound?: number }) {
  const [selected, setSelected] = useState<number | null>(null);
  const { kind, title, unit, rows, interval } = chart;
  const max = Math.max(...rows.map(row => row.value));
  const top = upperBound ?? Math.max(interval, Math.ceil(max / interval) * interval);
  const x = (index: number) => 54 + index * (176 / (rows.length - 1));
  const y = (value: number) => 114 - value / top * 96;
  const ticks = Array.from({ length: top / interval + 1 }, (_, index) => index * interval);
  return (
    <section aria-label={title} className="space-y-2 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="font-bold">{title}</p>
      <p className="text-sm">單位 {unit} · 每格 {interval} {unit}</p>
      <svg aria-hidden="true" viewBox="0 0 260 125" className="block w-full overflow-visible">
        {ticks.map(tick => (
          <g key={tick}>
            <line x1="28" x2="251" y1={y(tick)} y2={y(tick)} stroke="#a6b8cb" />
            <text x="24" y={y(tick) + 4} textAnchor="end" fontSize="11" fill="#37526d">{tick}</text>
          </g>
        ))}
        {kind === "line" && (
          <polyline points={rows.map((row, index) => `${x(index)},${y(row.value)}`).join(" ")}
            fill="none" stroke="#294d79" strokeWidth="3" strokeLinejoin="round" />
        )}
        {rows.map((row, index) => (
          kind === "bar"
            ? <rect key={row.label} x={x(index) - 13} y={y(row.value)} width="26" height={y(0) - y(row.value)}
                fill={selected === index ? "#9c650d" : "#294d79"} rx="2" />
            : <circle key={row.label} cx={x(index)} cy={y(row.value)} r={selected === index ? 6 : 4}
                fill={selected === index ? "#9c650d" : "#294d79"} />
        ))}
      </svg>
      <div className="relative -mt-3 h-12" aria-label="圖表標籤">
        {rows.map((row, index) => (
          <button type="button" key={row.label} aria-pressed={selected === index}
            style={{ left: x(index) / 260 * 100 + "%" }}
            onClick={() => setSelected(index === selected ? null : index)}
            className="absolute top-0 min-h-11 min-w-11 -translate-x-1/2 rounded px-1 text-sm font-bold underline aria-pressed:text-[#7c500b]">
            {row.label}
          </button>
        ))}
      </div>
      <details className="border-t border-[#b9c8d7]">
        <summary className="min-h-11 cursor-pointer pt-2 font-semibold">用資料表讀數</summary>
        <table className="w-full text-left">
          <caption className="sr-only">{title}</caption>
          <thead><tr><th scope="col">項目</th><th scope="col">讀值（{unit}）</th></tr></thead>
          <tbody>{rows.map((row, index) => (
            <tr key={row.label} className={selected === index ? "bg-[#fff0cc]" : undefined}>
              <th scope="row" className="font-medium">{row.label}</th><td>{row.value}</td>
            </tr>
          ))}</tbody>
        </table>
      </details>
    </section>
  );
}

import { ChartBoard } from "./ChartBoard";
import type { ChartData } from "./chartContent";
import { parseNumeral } from "./numeralSession";

export function BuildChartSource({ chart }: { chart: ChartData }) {
  return (
    <table className="w-full border-separate rounded-xl border border-[#b9c8d7] bg-white p-2 text-left">
      <caption className="mb-2 text-left font-bold">{chart.title}</caption>
      <thead><tr><th scope="col">項目</th><th scope="col">數量（{chart.unit}）</th></tr></thead>
      <tbody>{chart.rows.map(({ label, value }) => (
        <tr key={label}><th scope="row" className="font-medium">{label}</th><td>{value}</td></tr>
      ))}</tbody>
    </table>
  );
}

export function BuildChartFields({ chart, upperBound, draft, disabled, onChange }: {
  chart: ChartData; upperBound: number; draft: string; disabled: boolean; onChange: (value: string) => void;
}) {
  const parts = draft.split(":");
  const values = chart.rows.map((_, index) => {
    const value = Number(parseNumeral(parts[index] ?? "") ?? 0);
    return value <= upperBound && value % chart.interval === 0 ? value : 0;
  });
  const graphic = {
    ...chart, title: "我製作的長條圖",
    rows: chart.rows.map(({ label }, index) => ({ label, value: values[index] })),
  };
  function change(index: number, amount: number) {
    onChange(values.map((value, target) =>
      target === index ? Math.max(0, Math.min(upperBound, value + amount)) : value,
    ).join(":"));
  }
  return (
    <div className="space-y-3">
      <ChartBoard chart={graphic} upperBound={upperBound} />
      <fieldset disabled={disabled} className="min-w-0 space-y-2">
        <legend className="mb-2 font-bold">每按一次增減一格</legend>
        {chart.rows.map(({ label }, index) => (
          <div key={label} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg border border-[#b9c8d7] bg-white p-2">
            <span className="font-semibold">{label}</span>
            <div className="flex items-center gap-2">
              <button type="button" aria-label={`減少${label}`} disabled={values[index] === 0}
                className="min-h-11 min-w-11 rounded-lg border border-[#9fb3c7] font-bold disabled:opacity-40"
                onClick={() => change(index, -chart.interval)}>−</button>
              <output aria-label={`${label}目前數量`} className="min-w-10 text-center font-math font-bold">{values[index]}</output>
              <button type="button" aria-label={`增加${label}`} disabled={values[index] === upperBound}
                className="min-h-11 min-w-11 rounded-lg border border-[#9fb3c7] font-bold disabled:opacity-40"
                onClick={() => change(index, chart.interval)}>＋</button>
            </div>
          </div>
        ))}
      </fieldset>
    </div>
  );
}

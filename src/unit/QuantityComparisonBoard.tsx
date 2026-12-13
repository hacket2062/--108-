import { fractionParts } from "./fractionUnitContent";
import { FractionGuide } from "./FractionUnitControls";

export function quantityLabel(value: string) {
  return value.replace(":", " 又 ");
}

const names = ["甲", "乙"] as const;

export function QuantityComparisonBoard({ pair, guide }: {
  pair: readonly [string, string]; guide: "decimal" | "fraction" | null;
}) {
  return (
    <section aria-label="甲乙數量" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <dl className="flex flex-wrap gap-x-6 gap-y-2">
        {pair.map((value, index) => <div key={names[index]} className="flex gap-2"><dt>{names[index]}</dt><dd className="font-math font-bold">{quantityLabel(value)}</dd></div>)}
      </dl>
      {guide === "decimal" && (
        <table className="w-full text-center text-sm">
          <caption className="mb-2 text-left font-bold">把小數點對齊</caption>
          <thead><tr>
            <th scope="col">紀錄</th><th scope="col">個位</th><th scope="col">十分位</th><th scope="col">百分位</th>
          </tr></thead>
          <tbody>{pair.map((value, index) => {
            const [ones, decimals] = value.split(".");
            return <tr key={names[index]} className="border-t border-[#b9c8d7]">
              <th scope="row">{names[index]}</th><td>{ones}</td><td>{decimals[0]}</td><td>{decimals[1] ?? "0"}</td>
            </tr>;
          })}</tbody>
        </table>
      )}
      {guide === "fraction" && pair.map((value, index) => {
        const { whole, top, bottom } = fractionParts(value);
        const denominator = Number(bottom);
        const numerator = Number(whole) * denominator + Number(top);
        const filled = Array.from({ length: Math.ceil(numerator / denominator) }, (_, part) =>
          Math.min(denominator, numerator - part * denominator));
        return <div key={names[index]}>
          <p className="mb-1 font-semibold">{names[index]}的等份圖</p>
          <FractionGuide denominator={denominator} filled={filled} />
        </div>;
      })}
    </section>
  );
}

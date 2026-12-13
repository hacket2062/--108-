import { RELATIONS } from "./comparisonContent";

const formatNumber = new Intl.NumberFormat("zh-TW");

export function ComparisonPrompt({ pair, showPlaceValues }: {
  pair: readonly [number, number];
  showPlaceValues: boolean;
}) {
  if (!showPlaceValues) {
    return (
      <dl className="grid grid-cols-1 gap-2 rounded-xl border border-[#d4dfec] bg-[#f4f8fd] p-3 sm:grid-cols-2">
        {pair.map((number, index) => (
          <div key={index} className="flex flex-wrap items-baseline gap-x-3">
            <dt className="font-semibold">{index === 0 ? "甲" : "乙"}</dt>
            <dd className="font-math font-bold">{formatNumber.format(number)}</dd>
          </div>
        ))}
      </dl>
    );
  }

  return (
    <div className="rounded-xl border border-[#e6dfce] bg-[#faf7ee] p-3">
      <table className="w-full table-fixed border-separate border-spacing-1 text-center">
        <caption className="mb-2 text-left font-bold">位值比較表</caption>
        <thead className="text-sm text-[#37526d]">
          <tr>
            <th scope="col" className="w-[16%] font-medium">紀錄</th>
            <th scope="col" className="font-medium">萬級</th>
            <th scope="col" className="font-medium">個級</th>
          </tr>
        </thead>
        <tbody>
          {pair.map((number, index) => {
            const digits = String(number);
            const large = digits.slice(0, -4);
            const small = digits.slice(-4);
            return (
              <tr key={index}>
                <th scope="row">{index === 0 ? "甲" : "乙"}</th>
                <td className="rounded-lg border border-[#d4dfec] bg-white font-math whitespace-pre">{large.padStart(4, " ")}</td>
                <td className="rounded-lg border border-[#d4dfec] bg-white font-math">{small}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function ComparisonChoices({ value, disabled, onChange }: {
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 font-bold">選擇甲、乙的大小關係</legend>
      <div className="flex flex-wrap gap-2">
        {RELATIONS.map(relation => (
          <label key={relation.value} className="flex min-h-12 grow basis-32 items-center gap-2 rounded-lg border border-[#8098af] bg-white px-3 py-2 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2 has-focus-visible:outline-[#9c650d]">
            <input type="radio" name="comparison" value={relation.value} checked={value === relation.value}
              onChange={() => onChange(relation.value)} className="size-4 shrink-0 accent-[#1e3a5f]" />
            <span className="inline-flex flex-wrap items-center gap-x-2">
              <span aria-hidden="true" className="font-math text-lg font-bold">{relation.symbol}</span>
              {relation.label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ComparisonAnswer({ answer, pair }: { answer: string; pair: readonly [number | string, number | string] }) {
  const relation = RELATIONS.find(choice => choice.value === answer);
  const label = (number: number | string) => typeof number === "number" ? formatNumber.format(number) : number;
  return (
    <>
      <p className="font-bold">正確關係 {relation?.label}</p>
      <p className="flex flex-wrap gap-x-2 font-math font-bold" aria-hidden="true">
        <span>{label(pair[0])}</span>
        <span>{relation?.symbol}</span>
        <span>{label(pair[1])}</span>
      </p>
    </>
  );
}

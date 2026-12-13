import { fractionParts } from "./fractionUnitContent";

export function FractionGuide({ denominator, filled }: { denominator: number; filled: readonly number[] }) {
  return (
    <section aria-label="分數圖" className="space-y-3 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <p className="font-bold">每一列是一個整體，分成 {denominator} 等份。</p>
      {filled.map((count, index) => (
        <div key={index} className="space-y-1">
          <p className="text-sm">第 {index + 1} 列取 {count} 份</p>
          <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${denominator}, minmax(0, 1fr))` }} aria-hidden="true">
            {Array.from({ length: denominator }, (_, part) => (
              <span key={part} className={`h-6 rounded border border-[#46668b] ${part < count ? "bg-[#294d79]" : "bg-white"}`} />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}

const fields = [
  ["whole", "整數部分"], ["top", "分子"], ["bottom", "分母"],
] as const;

export function FractionEntry({ mixed, value, disabled, onChange }: {
  mixed: boolean; value: string; disabled: boolean; onChange: (value: string) => void;
}) {
  const parts = fractionParts(value);
  function change(field: keyof typeof parts, nextValue: string) {
    const next = { ...parts, [field]: nextValue };
    onChange((mixed ? next.whole + ":" : "") + next.top + "/" + next.bottom);
  }
  return (
    <fieldset disabled={disabled} className="min-w-0">
      <legend className="mb-2 font-bold">{mixed ? "請填帶分數" : "請填分數"}</legend>
      <div className="flex flex-wrap gap-2">
        {fields.slice(mixed ? 0 : 1).map(([field, label]) => (
          <label key={field} className="min-w-[74px] flex-1 font-semibold">
            {label}
            <input type="text" inputMode="numeric" autoComplete="off" maxLength={6}
              value={parts[field]} onChange={event => change(field, event.target.value)}
              className="mt-1 block min-h-12 w-full min-w-0 rounded-xl border border-[#8098af] bg-white px-2 py-2 font-math" />
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function FractionResult({ value }: { value: string }) {
  const { whole, top, bottom } = fractionParts(value);
  return <p className="font-bold">正確答案 <span className="font-math">{whole && whole + " 又 "}{top}/{bottom}</span></p>;
}

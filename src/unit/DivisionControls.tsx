import { divisionDraft, divisionDraftParts } from "./divisionContent";

const inputClass = "min-h-12 w-full min-w-0 rounded-xl border border-[#8098af] bg-white px-3 py-2 font-math text-lg focus-visible:outline-2 focus-visible:outline-[#9c650d]";

export function DivisionFields({ draft, disabled, onChange }: {
  draft: string; disabled: boolean; onChange: (value: string) => void;
}) {
  const [quotient, remainder] = divisionDraftParts(draft);
  return (
    <fieldset className="division-answer-fields min-w-0" disabled={disabled}>
      <legend className="mb-2 font-bold">你的答案</legend>
      <div className="grid grid-cols-2 gap-2">
        <label className="space-y-1">
          <span className="block font-semibold">商</span>
          <input type="text" inputMode="numeric" autoComplete="off" spellCheck={false}
            maxLength={8} aria-describedby="numeral-format numeral-feedback" value={quotient}
            className={inputClass} onChange={event => onChange(divisionDraft(event.target.value, remainder))} />
        </label>
        <label className="space-y-1">
          <span className="block font-semibold">餘數</span>
          <input type="text" inputMode="numeric" autoComplete="off" spellCheck={false}
            maxLength={8} aria-describedby="numeral-format numeral-feedback" value={remainder}
            className={inputClass} onChange={event => onChange(divisionDraft(quotient, event.target.value))} />
        </label>
      </div>
      <p id="numeral-format" className="mt-2 text-sm text-[#37526d]">剛好分完時，餘數填 0。</p>
    </fieldset>
  );
}

export function DivisionAnswer({ operands, answer }: {
  operands: readonly [number, number]; answer: string;
}) {
  const [quotient, remainder] = divisionDraftParts(answer);
  return (
    <p className="flex flex-wrap gap-x-2 font-math font-bold">
      <span>{operands[0]} ÷ {operands[1]}</span>
      <span>＝ {quotient}</span>
      <span>餘 {remainder}</span>
    </p>
  );
}

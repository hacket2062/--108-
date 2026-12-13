import { READING_UNIT } from "./readingContent";

export function ReadingPrompt({ answer, showPlaceValues }: { answer: string; showPlaceValues: boolean }) {
  const number = Number(answer).toLocaleString("zh-TW");
  return (
    <div className="space-y-2 rounded-xl border border-[#e6dfce] bg-[#faf7ee] p-3">
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span className="font-semibold">紀錄數字</span>
        <span className="font-math text-lg font-bold">{number}</span>
      </p>
      {showPlaceValues && (
        <dl className="grid grid-cols-2 gap-2 border-t border-[#e6dfce] pt-2" aria-label="讀數位值表">
          <div><dt className="text-sm font-semibold">萬級</dt><dd className="font-math font-bold">{answer.slice(0, -4)}</dd></div>
          <div><dt className="text-sm font-semibold">個級</dt><dd className="font-math font-bold">{answer.slice(-4)}</dd></div>
        </dl>
      )}
    </div>
  );
}

export function ReadingChoices({ index, value, disabled, onChange }: {
  index: number;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 font-bold">選擇對應的中文數名</legend>
      {READING_UNIT.questions[index].choices.map(choice => (
        <label key={choice.value} className="flex min-h-12 items-start gap-3 rounded-lg border border-[#8098af] bg-white px-3 py-3 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2 has-focus-visible:outline-[#9c650d]">
          <input type="radio" name="reading" value={choice.value} checked={value === String(choice.value)}
            onChange={() => onChange(String(choice.value))} className="mt-1 size-4 shrink-0 accent-[#1e3a5f]" />
          <span>{choice.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function ReadingAnswer({ index }: { index: number }) {
  const question = READING_UNIT.questions[index];
  const correct = question.choices.find(choice => String(choice.value) === question.answer);
  return (
    <div>
      <p className="text-sm font-semibold">對應數名</p>
      <p className="mt-1 font-bold">{correct?.label}</p>
    </div>
  );
}

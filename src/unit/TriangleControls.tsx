import { TRIANGLE_CHOICES, type TriangleSides } from "./triangleContent";

export function TriangleBoard({ sides }: { sides: TriangleSides }) {
  const [a, b, c] = sides;
  const topX = (a * a + c * c - b * b) / (2 * c);
  const height = Math.sqrt(a * a - topX * topX);
  const left = Math.min(0, topX);
  const width = Math.max(c, topX) - left;
  const x = (point: number) => 5 + (point - left) / width * 90;
  return (
    <section aria-label="三角形圖板" className="space-y-2 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <div className="relative mx-auto w-full max-w-40" style={{ aspectRatio: width / height }} aria-hidden="true">
        <div className="absolute inset-0 bg-[#1e3a5f]"
          style={{ clipPath: `polygon(${x(0)}% 96%, ${x(topX)}% 4%, ${x(c)}% 96%)` }} />
        <span className="absolute left-0 top-1/2 rounded bg-white px-1 text-sm font-bold">甲</span>
        <span className="absolute right-0 top-1/2 rounded bg-white px-1 text-sm font-bold">乙</span>
        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded bg-white px-1 text-sm font-bold">丙</span>
      </div>
      <dl className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {sides.map((length, index) => (
          <div key={index} className="flex gap-1"><dt>{"甲乙丙"[index]}邊</dt><dd className="font-bold">{length} 公分</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function TriangleChoices({ value, disabled, onChange }: {
  value: string; disabled: boolean; onChange: (value: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 font-bold">選擇邊長的關係</legend>
      {TRIANGLE_CHOICES.map(([id, label]) => (
        <label key={id} className="flex min-h-12 items-start gap-3 rounded-lg border border-[#8098af] bg-white px-3 py-3 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2">
          <input type="radio" name="triangle" value={id} checked={value === id} onChange={() => onChange(id)}
            className="mt-1 size-4 shrink-0 accent-[#1e3a5f]" />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

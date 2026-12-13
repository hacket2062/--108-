import { ANGLE_TYPES, type ThreeAngles } from "./triangleAnglesContent";

export function TriangleAnglesBoard({ angles }: { angles: ThreeAngles }) {
  const toRadians = Math.PI / 180;
  const [leftAngle, rightAngle] = angles.map(angle => angle * toRadians);
  const side = Math.sin(rightAngle) / Math.sin(leftAngle + rightAngle);
  const topX = side * Math.cos(leftAngle);
  const height = side * Math.sin(leftAngle);
  const left = Math.min(0, topX);
  const width = Math.max(1, topX) - left;
  const scale = Math.min(194 / width, 90 / height);
  const px = (x: number) => (250 - width * scale) / 2 + (x - left) * scale;
  const points = [[px(0), 108], [px(1), 108], [px(topX), 108 - height * scale]];
  const right = angles.indexOf(90);
  const names = ["甲", "乙", "丙"];
  let marker: number[][] | undefined;
  if (right >= 0) {
    const [x, y] = points[right];
    const offsets = points.filter((_, index) => index !== right).map(([otherX, otherY]) => {
      const length = Math.hypot(otherX - x, otherY - y);
      return [(otherX - x) / length * 13, (otherY - y) / length * 13];
    });
    const [[dx1, dy1], [dx2, dy2]] = offsets;
    marker = [[x + dx1, y + dy1], [x + dx1 + dx2, y + dy1 + dy2], [x + dx2, y + dy2]];
  }
  return (
    <section aria-label="三角形角度圖" className="space-y-2 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
      <svg aria-hidden="true" viewBox="0 0 250 130" className="mx-auto block w-full max-w-72">
        <polygon points={points.map(point => point.join(",")).join(" ")} fill="#dceafb" stroke="#294d79" strokeWidth="2.5" />
        {marker && <polyline points={marker.map(point => point.join(",")).join(" ")} fill="none" stroke="#9c650d" strokeWidth="2" />}
        {points.map(([x, y], index) => (
          <text key={names[index]} x={x} y={y + (index < 2 ? 17 : -5)} textAnchor="middle" fontSize="14" fill="#172b44">{names[index]}</text>
        ))}
      </svg>
      <dl className="flex flex-wrap justify-center gap-x-4 gap-y-1">
        {angles.map((degrees, index) => (
          <div key={names[index]} className="flex gap-1"><dt>{names[index]}角</dt><dd className="font-math font-bold">{degrees}°</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function TriangleAngleChoices({ value, disabled, onChange }: {
  value: string; disabled: boolean; onChange: (value: string) => void;
}) {
  return (
    <fieldset disabled={disabled} className="min-w-0 space-y-2">
      <legend className="mb-2 font-bold">依角度分類</legend>
      {Object.entries(ANGLE_TYPES).map(([candidate, label]) => (
        <label key={candidate} className="flex min-h-12 items-start gap-3 rounded-lg border border-[#8098af] bg-white px-3 py-3 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2">
          <input type="radio" name="triangle-angles" value={candidate} checked={value === candidate}
            onChange={() => onChange(candidate)} className="mt-1 size-4 shrink-0 accent-[#1e3a5f]" />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  );
}

import { getPlayableOfficialUnits, SUBJECT_LABELS } from "../config/curriculum";
import { grade4UpperPreviewCoverage } from "./previewCoverageData";

const groups = grade4UpperPreviewCoverage();
const total = groups.reduce((sum, { units }) => sum + units.length, 0);
const linked = groups.reduce((sum, { units }) => sum + units.filter(unit => unit.previews.length > 0).length, 0);
const released = getPlayableOfficialUnits(1).filter(({ book }) => book.grade === 4).length;

export function PreviewCoverage() {
  return (
    <details className="space-y-3 rounded-xl border border-[#d4dfec] bg-[#f4f8fd] px-3 sm:px-4">
      <summary className="min-h-12 cursor-pointer py-3 font-bold text-[#1e3a5f]">教材候選與預覽進度</summary>
      <div className="space-y-3 pb-3">
        <p className="font-semibold">{linked}／{total} 筆有對應草稿 · 正式開放 {released} 筆</p>
        <p className="text-sm text-[#37526d]">康軒 115 學年度為暫定索引。可玩的草稿由各科依主題對照，選書與教材審核待確認。</p>
        {groups.map(({ subject, units }) => (
          <details key={subject} className="rounded-lg border border-[#9fb3c7] bg-white px-3">
            <summary className="min-h-11 cursor-pointer py-2.5 font-semibold">
              {SUBJECT_LABELS[subject]} · {units.filter(unit => unit.previews.length > 0).length}／{units.length} 筆
            </summary>
            <ul className="space-y-2 divide-y divide-[#d4dfec] pb-2">
              {units.map(({ id, title, label, previews }) => (
                <li key={id} className="pt-2" data-candidate-unit={id}>
                  <p className="font-semibold">
                    <span className="mr-2 text-sm font-medium text-[#37526d]">{label}</span>{title}
                  </p>
                  {previews.length ? (
                    <ul className="mt-1 flex flex-wrap gap-x-4">
                      {previews.map(preview => (
                        <li key={preview.path}>
                          <a className="inline-flex min-h-11 items-center font-semibold text-[#1e3a5f] underline underline-offset-4"
                            href={preview.path}>{preview.title}</a>
                        </li>
                      ))}
                    </ul>
                  ) : <p className="mt-1 text-sm text-[#37526d]">尚待開發</p>}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </details>
  );
}

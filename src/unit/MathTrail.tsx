import { useEffect, useState } from "react";
import { ArrowLeftRight, BarChart3, Calculator, ChevronRight, Divide, Hash, PieChart, Route, Ruler, Triangle, WholeWord, X } from "lucide-react";
import { MATH_PREVIEWS, MATH_PREVIEW_ORDER } from "./mathPreviewCatalog";
import { MATH_STORAGE, readUnit } from "./numeralStorage";

const icons = {
  writing: Hash, comparison: ArrowLeftRight, reading: WholeWord, arithmetic: Calculator,
  multiplication: X, angle: Ruler, division: Divide, distance: Route, triangle: Triangle, decimal: Calculator,
  order: Calculator, fractions: PieChart, chart: BarChart3, triangleAngles: Triangle, buildChart: BarChart3,
  congruence: Triangle, decimalCompare: ArrowLeftRight, fractionCompare: PieChart,
};

function readProgress() {
  return MATH_PREVIEW_ORDER.map(mode => {
    const scope = MATH_STORAGE[mode];
    try {
      const { save } = readUnit(localStorage, scope);
      if (!save) return { mode, label: "尚未開始", complete: false };
      const confirmed = save.records.filter(record => record.reviewConfirmed).length;
      const total = scope.unit.questions.length;
      return save.phase === "summary"
        ? { mode, label: `已完成 ${total}／${total} 題`, complete: true }
        : { mode, label: `進行中 ${confirmed}／${total} 題`, complete: false };
    } catch {
      return { mode, label: "進度待檢查", complete: false };
    }
  });
}

export function MathTrail() {
  const [progress, setProgress] = useState(readProgress);

  useEffect(() => {
    function refresh() {
      setProgress(readProgress());
    }
    function onStorage(event: StorageEvent) {
      if (event.key === null || MATH_PREVIEW_ORDER.some(mode => MATH_STORAGE[mode].key === event.key)) refresh();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  const completed = progress.filter(item => item.complete).length;
  return (
    <section aria-labelledby="math-trail-heading" className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h2 id="math-trail-heading" tabIndex={-1} className="scroll-mt-4 text-xl font-black">數學學習路線</h2>
        <p className="text-sm font-semibold text-[#37526d]" role="status">本機已完成 {completed}／{progress.length} 關</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2">
        {progress.map(({ mode, label, complete }) => {
          const { path, title, description } = MATH_PREVIEWS[mode];
          const Icon = icons[mode];
          return (
            <li key={mode} className="min-w-0">
              <a href={path} className="flex h-full items-start gap-3 rounded-xl border border-[#9fb3c7] bg-white p-4 hover:bg-[#eef5fc]">
                <Icon aria-hidden="true" className="size-6 shrink-0 text-[#1e3a5f]" />
                <div className="min-w-0 space-y-1">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <p className="text-sm leading-relaxed text-[#37526d]">{description}</p>
                  <p className={complete ? "text-sm font-bold text-[#225f41]" : "text-sm font-semibold text-[#65512c]"}>{label}</p>
                </div>
                <ChevronRight aria-hidden="true" className="ml-auto size-5 shrink-0" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

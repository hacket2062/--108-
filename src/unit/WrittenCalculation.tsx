import { useId, useState } from "react";
import { ZoomIn, ZoomOut } from "lucide-react";
import { parseDecimal } from "./decimalContent";
import { divisionDraftParts } from "./divisionContent";
import { parseNumeral } from "./numeralSession";
import "./writtenCalculation.css";

export type WrittenOperation = "+" | "-" | "×" | "÷";

const symbols = { "+": "＋", "-": "－", "×": "×", "÷": "÷" };
const spoken = { "+": "加", "-": "減", "×": "乘以", "÷": "除以" };

export function WrittenCalculation({ operation, operands, draft, focusZoom, decimal = false }: {
  operation: WrittenOperation;
  operands: readonly [number, number];
  draft: string;
  focusZoom?: boolean;
  decimal?: boolean;
}) {
  const [large, setLarge] = useState(false);
  const layoutId = useId();
  const [left, right] = operands;
  const displayOperands = decimal ? operands.map(value => value.toFixed(2)) : operands;
  const answer = decimal ? parseDecimal(draft) : parseNumeral(draft);
  const [quotient, remainder] = divisionDraftParts(draft);
  const Icon = large ? ZoomOut : ZoomIn;

  return (
    <section aria-label="直式算式" className="written-calculation space-y-2 rounded-xl border border-[#c5d1de] bg-[#f6f9fd] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-bold text-[#1e3a5f]">直式算式</h3>
        <button type="button" onClick={() => setLarge(!large)} aria-controls={layoutId} autoFocus={focusZoom}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-[#9fb3c7] bg-white px-3 py-2 text-sm font-bold text-[#1e3a5f] hover:bg-[#eaf3fc]">
          <Icon size={17} aria-hidden="true" className="shrink-0" />
          {large ? "縮小直式" : "放大直式"}
        </button>
      </div>
      <p className="sr-only">{left} {spoken[operation]} {right}。{large ? "目前已放大。" : ""}</p>
      <div id={layoutId} data-enlarged={large} className="written-equation rounded-lg bg-white text-[#172b44]" aria-hidden="true">
        {operation === "÷" ? (
          <div className="division-written-equation">
            <span className="division-written-quotient">{parseNumeral(quotient) ?? "\u00a0"}</span>
            <span className="division-written-divisor">{right}</span>
            <span className="division-written-dividend">{left}</span>
            {parseNumeral(remainder) !== null && <span className="division-written-remainder">餘 {parseNumeral(remainder)}</span>}
          </div>
        ) : (
          <div className="stacked-written-equation">
            <span className="stacked-written-first">{displayOperands[0]}</span>
            <span className="stacked-written-sign">{symbols[operation]}</span>
            <span className="stacked-written-second">{displayOperands[1]}</span>
            <span className="stacked-written-answer">{answer ?? "\u00a0"}</span>
          </div>
        )}
      </div>
    </section>
  );
}

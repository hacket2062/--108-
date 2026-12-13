import { isNumeral, normalizeDigits } from "./numeralSession";
import type { ArithmeticQuestion } from "./arithmeticContent";

const formatNumber = new Intl.NumberFormat("zh-TW");

export function ArithmeticBoard({ question, draft }: { question: ArithmeticQuestion; draft: string }) {
  const normalized = normalizeDigits(draft);
  const rows = [
    { label: "上排", digits: String(question.operands[0]) },
    { label: question.operation === "+" ? "加" : "減", digits: String(question.operands[1]) },
    { label: "答案", digits: isNumeral(normalized) ? normalized : "" },
  ];
  return (
    <div className="rounded-xl border border-[#e6dfce] bg-[#faf7ee] p-3">
      <table className="w-full table-fixed border-separate border-spacing-1 text-center">
        <caption className="mb-2 text-left font-bold">加減位值表</caption>
        <thead className="text-sm text-[#37526d]">
          <tr>
            <th scope="col" className="w-[20%] font-medium">位置</th>
            <th scope="col" className="font-medium">萬級</th>
            <th scope="col" className="font-medium">個級</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, digits }) => (
            <tr key={label}>
              <th scope="row" className="text-sm">{label}</th>
              <td className="rounded-lg border border-[#d4dfec] bg-white px-1 font-math whitespace-pre">
                {digits ? digits.slice(0, -4).padStart(4, " ") : "–"}
              </td>
              <td className="rounded-lg border border-[#d4dfec] bg-white px-1 font-math">
                {digits ? digits.slice(-4) : "–"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ArithmeticAnswer({ question }: { question: ArithmeticQuestion }) {
  return (
    <p className="flex flex-wrap gap-x-2 font-math font-bold">
      <span>{formatNumber.format(question.operands[0])}</span>
      <span>{question.operation === "+" ? "＋" : "－"}</span>
      <span>{formatNumber.format(question.operands[1])}</span>
      <span>＝</span>
      <span>{formatNumber.format(Number(question.answer))}</span>
    </p>
  );
}

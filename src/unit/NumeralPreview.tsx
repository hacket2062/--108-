import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronLeft, Lightbulb, Volume2, VolumeX } from "lucide-react";
import { AcademyPortrait } from "../art/AcademyArt";
import { ARITHMETIC_UNIT } from "./arithmeticContent";
import { ANGLE_UNIT } from "./angleContent";
import { AngleBoard } from "./AngleControls";
import { CHART_UNIT } from "./chartContent";
import { ChartBoard } from "./ChartBoard";
import { BUILD_CHART_UNIT } from "./buildChartContent";
import { BuildChartFields, BuildChartSource } from "./BuildChartControls";
import { CONGRUENCE_ANSWERS, CONGRUENCE_UNIT } from "./congruenceContent";
import { CongruenceBoard, CongruenceChoices } from "./CongruenceControls";
import { DIVISION_UNIT } from "./divisionContent";
import { DECIMAL_UNIT } from "./decimalContent";
import { DISTANCE_UNIT } from "./distanceContent";
import { DistanceBoard } from "./DistanceControls";
import { FRACTION_UNIT } from "./fractionUnitContent";
import { FractionEntry, FractionGuide, FractionResult } from "./FractionUnitControls";
import { DivisionAnswer, DivisionFields } from "./DivisionControls";
import { WrittenCalculation } from "./WrittenCalculation";
import { ArithmeticAnswer, ArithmeticBoard } from "./ArithmeticControls";
import { COMPARISON_UNIT } from "./comparisonContent";
import { ComparisonAnswer, ComparisonChoices, ComparisonPrompt } from "./ComparisonControls";
import { ReadingAnswer, ReadingChoices, ReadingPrompt } from "./ReadingControls";
import { TRIANGLE_UNIT, triangleAnswerLabel } from "./triangleContent";
import { TriangleBoard, TriangleChoices } from "./TriangleControls";
import { ANGLE_TYPES, TRIANGLE_ANGLES_UNIT } from "./triangleAnglesContent";
import { TriangleAngleChoices, TriangleAnglesBoard } from "./TriangleAnglesControls";
import { MULTIPLICATION_UNIT } from "./multiplicationContent";
import { ORDER_UNIT } from "./orderContent";
import { DECIMAL_COMPARE_UNIT, FRACTION_COMPARE_UNIT } from "./quantityComparisonContent";
import { quantityLabel, QuantityComparisonBoard } from "./QuantityComparisonBoard";
import { MultiplicationAnswer, MultiplicationBoard } from "./MultiplicationControls";
import { MATH_PREVIEWS, type MathPreviewMode } from "./mathPreviewCatalog";
import { playCorrectSound, playHintSound, playTapSound, playVictorySound } from "../utils/sound";
import { StarArchiveScene } from "./StarArchiveScene";
import {
  applyUnitAction, MAX_DRAFT_LENGTH, normalizeDigits, startUnit, summarize,
  type UnitAction, type UnitDefinition, type UnitSave, type WrittenOperation,
} from "./numeralSession";
import { MATH_STORAGE, persistUnit, readUnit, type LoadedUnit } from "./numeralStorage";

const numeralInputMessage = "請填入 1 到 8 個數字。去掉逗號、空格和開頭多餘的 0。";

const exercises = {
  writing: {
    practiceLabel: "位值盤練習",
    intro: "把中文數名寫成數字。先用位值盤練習兩題，再試兩題生活情境。",
    invalid: numeralInputMessage,
    retry: "再試一次。看看每個數字放在哪一位。",
    download: "zhiguang-numeral-preview.json",
  },
  comparison: {
    practiceLabel: "位值比較練習",
    intro: "先用位值表比較三組大數，再自己判斷兩組生活情境的數量。",
    invalid: "請先選一個大小關係。",
    retry: "再試一次。先比位數，位數相同就從最高位開始比。",
    download: "zhiguang-comparison-preview.json",
  },
  reading: {
    practiceLabel: "位值讀數練習",
    intro: "先用位值表讀出兩個大數，再從兩張生活情境報表找出正確的中文數名。",
    invalid: "請先選一個中文數名。",
    retry: "再試一次。分開看萬級和個級，也注意 0 所在的位置。",
    download: "zhiguang-reading-preview.json",
  },
  arithmetic: {
    practiceLabel: "位值加減練習",
    intro: "先用位值表練習進位、借位和結果為零，再用三個新情境算出合計、剩餘與差。",
    invalid: numeralInputMessage,
    retry: "再試一次。先確認是相加還是相減，再檢查個級有沒有進位或借位。",
    download: "zhiguang-arithmetic-preview.json",
  },
  multiplication: {
    practiceLabel: "部分積練習",
    intro: "先用位值拆解練習三位數乘兩位數，再用兩個新情境練習算出總量。",
    invalid: numeralInputMessage,
    retry: "再試一次。先算個位和十位各自的積，再把它們相加。",
    download: "zhiguang-multiplication-preview.json",
  },
  angle: {
    practiceLabel: "量角器引導練習",
    intro: "從黑色基準線所在的一側起算，練習判讀量角器內外圈，再獨立量出兩個新角度。",
    invalid: "請輸入 0 到 180 的整數，也不用輸入度數符號。",
    retry: "再試一次。先找黑線那一側的 0°，再沿著同一圈刻度讀到藍線。",
    download: "zhiguang-angle-preview.json",
  },
  division: {
    practiceLabel: "直式除法練習",
    intro: "先練習整除、有餘數和商的零佔位，再用兩個生活情境算商和餘數。",
    invalid: "請分別輸入商和餘數。剛好分完時，餘數填 0。",
    retry: "再試一次。用除數乘以商，再加上餘數，看看能不能得到原來的數。",
    download: "zhiguang-division-preview.json",
  },
  distance: {
    practiceLabel: "換算引導練習",
    intro: "先把公里分段換成公尺，再練習計算路線差與合計。",
    invalid: "請輸入公尺數，只填數字。",
    retry: "再試一次。先把整公里換成公尺，再依題意合計或求差。",
    download: "zhiguang-distance-preview.json",
  },
  triangle: {
    practiceLabel: "圖板分類練習",
    intro: "看圖板的三個邊長，再從施工單與拼板的資料分組。",
    invalid: "請先選一種邊長關係。",
    retry: "再試一次。比一比三個數字，看看有幾個一樣長。",
    download: "zhiguang-triangle-preview.json",
  },
  decimal: {
    practiceLabel: "小數位值練習",
    intro: "先練習十分位、百分位和小數點對齊，再自己算出生活情境的小數加減。",
    invalid: "請輸入小數，例如 2.07，小數最多兩位。",
    retry: "再試一次。確認十分位和百分位，做加減時記得對齊小數點。",
    download: "zhiguang-decimal-preview.json",
  },
  order: {
    practiceLabel: "併式引導練習",
    intro: "讀題意與併式，確認先算哪一步，再找出最後答案。",
    invalid: numeralInputMessage,
    retry: "再試一次。先算括號裡，有乘除時要在加減前處理。",
    download: "zhiguang-order-preview.json",
    note: "每題填最後算出的結果。",
  },
  fractions: {
    practiceLabel: "等份圖引導練習",
    intro: "看分數圖把等份合成整體，再練習帶分數和同分母加減。",
    invalid: "請填完整分數，分母大於 0。帶分數另填整數部分和小於 1 的分數部分。",
    retry: "再試一次。先看一個整體分成幾份，再數用了幾份。",
    download: "zhiguang-fractions-preview.json",
    note: "每個欄位只填數字。",
  },
  chart: {
    practiceLabel: "讀圖引導練習",
    intro: "依照長條圖與折線圖的刻度讀值。點標籤可凸顯資料，也可用資料表閱讀。",
    invalid: numeralInputMessage,
    retry: "再試一次。先找對項目或時間，再數刻度間距。",
    download: "zhiguang-chart-preview.json",
    note: "每題只填數字。",
  },
  triangleAngles: {
    practiceLabel: "角度圖引導練習",
    intro: "找圖上的最大角，和 90° 比一比，再幫三角形依角度分類。",
    invalid: "請選一種三角形。",
    retry: "再試一次。先看有沒有等於或大於 90° 的角。",
    download: "zhiguang-triangle-angles-preview.json",
    note: "依角度分類。",
  },
  buildChart: {
    practiceLabel: "長條圖引導練習",
    intro: "依表格調整長條高度。每按一次增減一格，留意每格代表多少。",
    invalid: "請先調整長條高度。",
    retry: "再試一次。把每條高度和同名項目的數量對照。",
    download: "zhiguang-build-chart-preview.json",
    note: "資料表保留在同一題。",
  },
  congruence: {
    practiceLabel: "疊合圖引導練習",
    intro: "把兩塊拼片移到一起，檢查對應的頂點和邊能不能完全疊合。",
    invalid: "請先選一個疊合結果。",
    retry: "再試一次。請看每一個頂點和每一條對應邊。",
    download: "zhiguang-congruence-preview.json",
    note: "移動與旋轉不改變拼片大小。",
  },
  decimalCompare: {
    practiceLabel: "小數比較引導練習",
    intro: "比較用公尺記錄的小數。把小數點對齊，從相同的位值比較。",
    invalid: "請先選一個大小關係。",
    retry: "再試一次。找出哪一位最先不同。",
    download: "zhiguang-decimal-compare-preview.json",
    note: "先比較左邊的位值。",
  },
  fractionCompare: {
    practiceLabel: "等份比較引導練習",
    intro: "練習用同樣大小的一份數出兩組數量，還有帶分數與假分數的比較。",
    invalid: "請先選一個大小關係。",
    retry: "再試一次。先把兩個數都用同樣大小的分數單位表示。",
    download: "zhiguang-fraction-compare-preview.json",
    note: "每題已提供用來比較的兩個量。",
  },
} satisfies Record<MathPreviewMode, {
  practiceLabel: string; intro: string; invalid: string; retry: string; download: string; note?: string;
}>;

const primary = "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl bg-[#1e3a5f] px-4 py-2 font-bold text-white hover:bg-[#152b47] disabled:opacity-60";
const secondary = "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#d4c5a2] bg-white px-4 py-2 font-bold text-[#1e3a5f] hover:bg-[#f4f8fd] disabled:opacity-60";

function PlaceValueBoard({ draft }: { draft: string }) {
  const digits = normalizeDigits(draft);
  const cells = (/^[0-9]{1,8}$/.test(digits) ? digits : "").padStart(8, " ").split("");
  const groups = [
    { title: "萬級", labels: ["千萬", "百萬", "十萬", "萬"] },
    { title: "個級", labels: ["千", "百", "十", "個"] },
  ];
  return (
    <section aria-label="位值盤" className="rounded-xl border border-[#e6dfce] bg-[#faf7ee] p-3 sm:p-4">
      <p className="mb-3 font-bold">位值盤 <span className="text-sm font-normal">從右邊的個位開始放。</span></p>
      <div className="grid gap-3 sm:grid-cols-2">
        {groups.map((group, index) => (
          <table key={group.title} className="w-full table-fixed border-separate border-spacing-1 text-center">
            <caption className="font-bold text-[#37526d]">{group.title}</caption>
            <thead><tr>{group.labels.map(label => <th key={label} scope="col" className="text-sm font-medium">{label}</th>)}</tr></thead>
            <tbody><tr>{group.labels.map((label, offset) => (
              <td key={label} className="rounded-lg border border-[#d4dfec] bg-white p-1 font-math text-lg">
                {cells[index * 4 + offset].trim() || <span aria-label="空位">–</span>}
              </td>
            ))}</tr></tbody>
          </table>
        ))}
      </div>
    </section>
  );
}

function explainError(error: unknown) {
  return error instanceof DOMException
    ? "瀏覽器無法儲存進度。請確認儲存空間與設定，再重新載入。"
    : error instanceof Error ? error.message : "進度尚未保存。";
}

export default function NumeralPreview({ mode }: { mode: MathPreviewMode }) {
  const exercise = exercises[mode];
  const { practiceLabel } = exercise;
  const scope = MATH_STORAGE[mode];
  const { key, backupKey } = scope;
  const unit: UnitDefinition = scope.unit;
  const [initial] = useState(() => {
    try {
      return { loaded: readUnit(localStorage, scope), issue: null };
    } catch (error) {
      return { loaded: { raw: null, save: null }, issue: explainError(error) };
    }
  });
  const current = useRef<LoadedUnit>(initial.loaded);
  const queue = useRef(Promise.resolve());
  const issueRef = useRef(initial.issue);
  const pending = useRef(0);
  const actionLock = useRef(false);
  const failedDraft = useRef<UnitSave | null>(null);
  const [save, setSave] = useState(initial.loaded.save);
  const [draft, setDraft] = useState(save?.draft ?? "");
  const [issue, setIssue] = useState(initial.issue);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [entered, setEntered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);

  function fail(message: string) {
    issueRef.current = message;
    setIssue(message);
  }

  useEffect(() => {
    function changed(event: StorageEvent) {
      if (event.storageArea !== localStorage ||
        (event.key !== null && event.key !== key)) return;
      // Read the live value, since events from earlier writes can arrive later.
      try {
        if (localStorage.getItem(key) !== current.current.raw) {
          fail("另一個分頁已更新進度。請重新載入。");
        }
      } catch (error) {
        fail(explainError(error));
      }
    }
    function beforeUnload(event: BeforeUnloadEvent) {
      if (pending.current > 0) {
        event.preventDefault();
        event.returnValue = "";
      }
    }
    window.addEventListener("storage", changed);
    window.addEventListener("beforeunload", beforeUnload);
    return () => {
      window.removeEventListener("storage", changed);
      window.removeEventListener("beforeunload", beforeUnload);
    };
  }, [key]);

  useEffect(() => {
    if (entered) heading.current?.focus();
  }, [entered, save?.questionId, save?.phase]);

  function enqueue(change: (previous: UnitSave | null) => UnitSave | null, after?: (next: UnitSave | null) => void) {
    pending.current += 1;
    setSaving(true);
    queue.current = queue.current.then(async () => {
      if (issueRef.current) return;
      try {
        const previous = current.current;
        const next = change(previous.save);
        if (next !== previous.save && next) {
          failedDraft.current = next;
          if (!navigator.locks) throw new Error("此瀏覽器無法保護分頁之間的進度，請使用支援的瀏覽器。");
          current.current = await navigator.locks.request(key, () => {
            if (issueRef.current) throw new Error(issueRef.current);
            return persistUnit(localStorage, previous.raw, next, scope);
          });
          failedDraft.current = null;
          setSave(next);
        }
        after?.(next);
      } catch (error) {
        fail(explainError(error));
      }
    }).finally(() => {
      pending.current -= 1;
      if (pending.current === 0) setSaving(false);
    });
    return queue.current;
  }

  function perform(change: (previous: UnitSave | null) => UnitSave | null, after?: (next: UnitSave | null) => void) {
    if (actionLock.current || issueRef.current) return;
    actionLock.current = true;
    setBusy(true);
    void enqueue(change, after).finally(() => {
      actionLock.current = false;
      setBusy(false);
    });
  }

  function begin(restart = false) {
    perform(
      previous => previous && !restart ? previous : startUnit(previous, crypto.randomUUID(), unit),
      next => {
        setDraft(next?.draft ?? "");
        setFeedback("");
        setEntered(true);
      },
    );
  }

  function update(action: UnitAction) {
    return (previous: UnitSave | null) => previous ? applyUnitAction(previous, action, unit) : previous;
  }

  function changeDraft(value: string) {
    if (actionLock.current || issueRef.current) return;
    const bounded = value.slice(0, MAX_DRAFT_LENGTH);
    setDraft(bounded);
    setFeedback("");
    void enqueue(update({ type: "draft", value: bounded }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (actionLock.current || issueRef.current) return;
    if (unit.parseAnswer(draft, index) === null) {
      setFeedback(exercise.invalid);
      return;
    }
    perform(update({ type: "submit" }), next => {
      if (next?.phase === "answer") {
        setFeedback(exercise.retry);
      }
      if (next?.phase === "review") playCorrectSound(!soundEnabled);
      setDraft(next?.draft ?? "");
    });
  }

  function downloadProgress() {
    try {
      const data = JSON.stringify({
        saved: localStorage.getItem(key),
        backup: localStorage.getItem(backupKey),
        unsaved: failedDraft.current,
        currentInput: draft,
      }, null, 2);
      const url = URL.createObjectURL(new Blob([data], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = exercise.download;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      fail("瀏覽器拒絕讀取儲存資料，無法匯出。");
    }
  }

  const index = unit.questions.findIndex(question => question.id === save?.questionId);
  const question = unit.questions[index];
  const pair = mode === "comparison" ? COMPARISON_UNIT.questions[index]?.pair : undefined;
  const calculation = mode === "arithmetic" ? ARITHMETIC_UNIT.questions[index] : undefined;
  const multiplication = mode === "multiplication" ? MULTIPLICATION_UNIT.questions[index] : undefined;
  const division = mode === "division" ? DIVISION_UNIT.questions[index] : undefined;
  const angle = mode === "angle" ? ANGLE_UNIT.questions[index] : undefined;
  const distance = mode === "distance" ? DISTANCE_UNIT.questions[index] : undefined;
  const triangle = mode === "triangle" ? TRIANGLE_UNIT.questions[index] : undefined;
  const decimal = mode === "decimal" ? DECIMAL_UNIT.questions[index] : undefined;
  const order = mode === "order" ? ORDER_UNIT.questions[index] : undefined;
  const fractions = mode === "fractions" ? FRACTION_UNIT.questions[index] : undefined;
  const chart = mode === "chart" ? CHART_UNIT.questions[index] : undefined;
  const triangleAngles = mode === "triangleAngles" ? TRIANGLE_ANGLES_UNIT.questions[index] : undefined;
  const buildChart = mode === "buildChart" ? BUILD_CHART_UNIT.questions[index] : undefined;
  const congruence = mode === "congruence" ? CONGRUENCE_UNIT.questions[index] : undefined;
  const quantityComparison = mode === "decimalCompare" ? DECIMAL_COMPARE_UNIT.questions[index]
    : mode === "fractionCompare" ? FRACTION_COMPARE_UNIT.questions[index] : undefined;
  const decimalCalculation = decimal?.calculation;
  const decimalOperands = decimalCalculation?.hundredths;
  const writtenOperands = decimalOperands
    ? [decimalOperands[0] / 100, decimalOperands[1] / 100] as const
    : calculation?.operands ?? multiplication?.factors ?? division?.operands;
  const showTriangle = triangle?.phase === "practice";
  const showAngleTriangle = triangleAngles?.phase === "practice";
  const showCongruence = congruence?.phase === "practice";
  const hasWorkspace = Boolean(writtenOperands || angle || distance?.guide || showTriangle || showAngleTriangle
    || decimal?.places || fractions?.guide || chart || buildChart || showCongruence);
  const writtenOperation: WrittenOperation = decimalCalculation?.operation ?? calculation?.operation ?? (division ? "÷" : "×");
  const record = save?.records[index];
  const result = save?.phase === "summary" ? summarize(save, unit) : null;
  const practiceCount = unit.questions.filter(item => item.phase === "practice").length;
  const writtenCount = save?.records.filter(item => item.reviewConfirmed && item.writtenCalculationShown).length ?? 0;

  return (
    <main className={"academy-canvas min-h-dvh px-3 py-5 sm:px-6 sm:py-10"
      + (entered && save?.phase === "answer" && hasWorkspace ? " calculation-screen" : "")}>
      <div className="calculation-shell mx-auto flex max-w-2xl flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <a href="/" className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#1e3a5f]">
            <ChevronLeft aria-hidden="true" size={18} /> 回學園
          </a>
          <button className={secondary} type="button" aria-pressed={soundEnabled}
            onClick={() => {
              if (!soundEnabled) playTapSound(false);
              setSoundEnabled(!soundEnabled);
            }}>
            {soundEnabled
              ? <Volume2 aria-hidden="true" size={16} className="mr-1 inline" />
              : <VolumeX aria-hidden="true" size={16} className="mr-1 inline" />}
            音效
          </button>
          {(!entered || result) && (
            <a href="/unit-lab" className="inline-flex min-h-11 items-center font-semibold text-[#1e3a5f]">其他科目試玩</a>
          )}
          <div className="text-sm text-[#37526d]" role="status">
            {issue ? "未保存" : saving ? "保存中…" : save ? "已保存" : ""}
          </div>
        </header>
        <section className="calculation-card flex flex-col gap-5 rounded-2xl border-2 border-[#d4c5a2] bg-[#fffdf7] p-4 shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <AcademyPortrait actor="math" className="lesson-mascot size-12" />
            <div className="calculation-title-copy min-w-0">
              <h1 className="text-2xl font-black leading-tight">{MATH_PREVIEWS[mode].title}</h1>
              <p className="mt-1 text-sm text-[#65512c]">內部預覽 · 教材待審</p>
            </div>
          </div>

          {issue ? (
            <div className="space-y-3">
              <p role="alert" className="rounded-lg bg-rose-50 p-3 text-rose-900">{issue}</p>
              <div className="flex flex-wrap gap-2">
                <button className={primary} onClick={() => location.reload()}>重新載入</button>
                <button className={secondary} onClick={downloadProgress}>匯出進度</button>
              </div>
            </div>
          ) : !entered ? (
            <div className="space-y-4">
              <StarArchiveScene />
              <p>{exercise.intro}</p>
              <p className="text-sm text-[#37526d]">
                {mode === "angle" ? "練習量出 0° 到 180° 的角。"
                  : mode === "distance" ? "每題都用公尺作答。"
                  : mode === "triangle" ? "依照題目給的邊長分組。"
                  : mode === "decimal" ? "小數最多寫到百分位。"
                  : "note" in exercise ? exercise.note : "範圍是 0 到 99,999,999。"}
                進度存在這個瀏覽器。
              </p>
              <button className={primary} disabled={busy} onClick={() => begin()}>
                {save?.phase === "summary" ? "查看上次結果" : save ? "繼續練習" : "開始練習"}
              </button>
            </div>
          ) : result ? (
            <div className="space-y-4">
              <h2 ref={heading} tabIndex={-1} className="text-xl font-bold">本次練習完成</h2>
              <StarArchiveScene />
              <dl className="space-y-2 rounded-xl border border-[#d4dfec] bg-[#f4f8fd] p-4">
                <div><dt className="inline">{practiceLabel} </dt><dd className="inline font-bold">{result.practice}／{practiceCount} 題</dd></div>
                <div><dt className="inline">新題無輔助首答正確 </dt><dd className="inline font-bold">{result.independent}／{unit.questions.length - practiceCount} 題</dd></div>
                {writtenCount > 0 && (
                  <div><dt className="inline">用直式輔助後完成 </dt><dd className="inline font-bold">{writtenCount} 題</dd></div>
                )}
                <div><dt className="inline">提示後完成 </dt><dd className="inline font-bold">{result.hinted} 題</dd></div>
                <div><dt className="inline">看示範後完成 </dt><dd className="inline font-bold">{result.demonstrated} 題</dd></div>
                <div><dt className="inline">答錯後完成 </dt><dd className="inline font-bold">{result.retried} 題</dd></div>
                <div><dt className="inline">重複練習 </dt><dd className="inline font-bold">{result.repeated} 題</dd></div>
              </dl>
              <div className="flex flex-wrap gap-2">
                <button className={primary} disabled={busy} onClick={() => begin(true)}>再練一次</button>
                {mode === "writing" ? (
                  <a className={secondary} href={MATH_PREVIEWS.comparison.path}>挑戰大數比較</a>
                ) : (
                  <a className={secondary} href={MATH_PREVIEWS.writing.path}>前往寫數練習</a>
                )}
                {mode === "comparison" && (
                  <a className={secondary} href={MATH_PREVIEWS.reading.path}>挑戰讀大數</a>
                )}
                {mode === "reading" && (
                  <a className={secondary} href={MATH_PREVIEWS.arithmetic.path}>挑戰大數加減</a>
                )}
                {mode === "arithmetic" && (
                  <a className={secondary} href={MATH_PREVIEWS.multiplication.path}>挑戰整數乘法</a>
                )}
                {mode === "multiplication" && (
                  <a className={secondary} href={MATH_PREVIEWS.angle.path}>挑戰量角器</a>
                )}
                {(mode === "multiplication" || mode === "angle") && (
                  <a className={secondary} href={MATH_PREVIEWS.division.path}>挑戰整數除法</a>
                )}
                {mode === "division" && (
                  <a className={secondary} href={MATH_PREVIEWS.distance.path}>挑戰路線里程</a>
                )}
                {mode === "distance" && <a className={secondary} href={MATH_PREVIEWS.triangle.path}>挑戰三角旗分類</a>}
                {mode === "triangle" && <a className={secondary} href={MATH_PREVIEWS.triangleAngles.path}>依角度分三角旗</a>}
                {mode === "triangleAngles" && <a className={secondary} href={MATH_PREVIEWS.congruence.path}>挑戰三角拼片疊合</a>}
                {mode === "congruence" && <a className={secondary} href={MATH_PREVIEWS.decimal.path}>挑戰小數刻度</a>}
                {mode === "decimal" && <a className={secondary} href={MATH_PREVIEWS.decimalCompare.path}>挑戰小數大小比較</a>}
                {mode === "decimalCompare" && <a className={secondary} href={MATH_PREVIEWS.order.path}>挑戰四則路線</a>}
                {mode === "order" && <a className={secondary} href={MATH_PREVIEWS.fractions.path}>挑戰分數合成</a>}
                {mode === "fractions" && <a className={secondary} href={MATH_PREVIEWS.fractionCompare.path}>挑戰分數大小比較</a>}
                {mode === "fractionCompare" && <a className={secondary} href={MATH_PREVIEWS.chart.path}>挑戰統計觀測</a>}
                {mode === "chart" && <a className={secondary} href={MATH_PREVIEWS.buildChart.path}>自己製作長條圖</a>}
              </div>
            </div>
          ) : question && record && save ? (
            <div className="calculation-task flex flex-col gap-4">
              <p className="font-semibold text-[#37526d]">
                {question.phase === "practice" ? practiceLabel : "生活情境"} · 第 {index + 1}／{unit.questions.length} 題
                {record.repeated ? " · 複習題" : ""}
              </p>
              <h2 ref={heading} tabIndex={-1} className="text-lg font-bold leading-relaxed">{question.prompt}</h2>

              {order && (
                <div className="space-y-2 rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
                  <p className="font-math text-lg font-bold">{order.expression}</p>
                  {order.phase === "practice" && save.phase === "answer" && (
                    <details key={question.id}>
                      <summary className="min-h-11 cursor-pointer py-2 font-semibold">看第一步直式</summary>
                      <p className="pb-2 text-sm">{order.first.reason}</p>
                      <WrittenCalculation operation={order.first.operation} operands={order.first.operands} draft="" />
                    </details>
                  )}
                </div>
              )}

              {pair && save.phase === "answer" && <ComparisonPrompt pair={pair} showPlaceValues={question.phase === "practice"} />}
              {quantityComparison && save.phase === "answer" && (
                <QuantityComparisonBoard pair={quantityComparison.pair}
                  guide={question.phase === "practice" ? mode === "decimalCompare" ? "decimal" : "fraction" : null} />
              )}

              {mode === "reading" && (
                <ReadingPrompt answer={question.answer} showPlaceValues={question.phase === "practice" && save.phase === "answer"} />
              )}

              {save.phase === "review" ? (
                <div className="space-y-3 rounded-xl border border-[#bbded3] bg-[#eff8f4] p-4">
                  {pair
                    ? <ComparisonAnswer pair={pair} answer={question.answer} />
                    : mode === "reading" ? <ReadingAnswer index={index} />
                    : calculation ? <ArithmeticAnswer question={calculation} />
                    : multiplication ? <MultiplicationAnswer factors={multiplication.factors} answer={multiplication.answer} />
                    : division ? <DivisionAnswer operands={division.operands} answer={division.answer} />
                    : angle ? <p className="font-bold">正確角度 <span className="font-math">{angle.answer}°</span></p>
                    : distance ? <p className="font-bold">正確距離 <span className="font-math">{Number(distance.answer).toLocaleString("zh-TW")} 公尺</span></p>
                    : triangle ? <p className="font-bold">{triangleAnswerLabel(triangle.answer)}</p>
                    : decimal ? <p className="font-bold">正確答案 <span className="font-math">{decimal.answer}{decimalCalculation && " 公尺"}</span></p>
                    : fractions ? <FractionResult value={fractions.answer} />
                    : chart ? <p className="font-bold">正確答案 <span className="font-math">{chart.answer} {chart.chart.unit}</span></p>
                    : triangleAngles ? <p className="font-bold">{ANGLE_TYPES[triangleAngles.answer]}</p>
                    : buildChart ? <ChartBoard key={question.id} chart={{ ...buildChart.chart, title: "完成的長條圖" }} upperBound={buildChart.upperBound} />
                    : congruence ? <p className="font-bold">{CONGRUENCE_ANSWERS[congruence.answer]}</p>
                    : quantityComparison ? <ComparisonAnswer answer={question.answer}
                        pair={[quantityLabel(quantityComparison.pair[0]), quantityLabel(quantityComparison.pair[1])]} />
                    : <p className="font-bold">正確數字 <span className="whitespace-nowrap font-math">{question.answer}</span></p>}
                  <p>{question.explanation}</p>
                  <button className={primary} disabled={busy} onClick={() => perform(
                    update({ type: "confirm" }),
                    next => {
                      setDraft(next?.draft ?? "");
                      setFeedback("");
                      if (next?.phase === "summary") playVictorySound(!soundEnabled);
                    },
                  )}>看完解析，繼續</button>
                </div>
              ) : (
                <>
                  {mode === "writing" && question.phase === "practice" && <PlaceValueBoard draft={draft} />}
                  <div className={hasWorkspace ? "calculation-workspace" : undefined}>
                    {angle && <AngleBoard key={question.id} question={angle} />}
                    {distance?.guide && <DistanceBoard key={question.id} guide={distance.guide} />}
                    {showTriangle && <TriangleBoard sides={triangle.sides} />}
                    {showAngleTriangle && <TriangleAnglesBoard angles={triangleAngles.angles} />}
                    {showCongruence && <CongruenceBoard key={question.id} pieceScale={congruence.pieceScale} />}
                    {fractions?.guide && <FractionGuide {...fractions.guide} />}
                    {chart && <ChartBoard key={question.id} chart={chart.chart} />}
                    {buildChart && <BuildChartSource chart={buildChart.chart} />}
                    {decimal?.places && (
                      <section aria-label="小數位值表" className="rounded-xl border border-[#b9c8d7] bg-[#f6f9fd] p-3">
                        <p className="mb-2 font-bold">小數位值表</p>
                        <dl className="flex flex-wrap gap-x-3 gap-y-2">
                          {["個位", "十分位", "百分位"].map((name, index) => (
                            <div key={name} className="rounded-lg bg-white px-2 py-1">
                              <dt>{name}</dt><dd className="font-math font-bold">{decimal.places?.[index]}</dd>
                            </div>
                          ))}
                        </dl>
                      </section>
                    )}
                    {writtenOperands && (
                      <div className="min-w-0 space-y-2">
                        {question.phase === "practice" || record.writtenCalculationShown ? (
                          <WrittenCalculation key={question.id} operation={writtenOperation} operands={writtenOperands}
                             draft={draft} focusZoom={record.writtenCalculationShown} decimal={Boolean(decimalCalculation)} />
                        ) : (
                          <button type="button" className={secondary} disabled={busy}
                            onClick={() => perform(update({ type: "show-calculation" }))}>
                            顯示直式（輔助）
                          </button>
                        )}
                        {question.phase === "practice" && (calculation || multiplication) && (
                          <details className="rounded-xl border border-[#e6dfce] bg-[#fffdf7] px-3">
                            <summary className="min-h-11 cursor-pointer py-2 font-bold">位值輔助</summary>
                            <div className="pb-3">
                              {calculation && <ArithmeticBoard question={calculation} draft={draft} />}
                              {multiplication && <MultiplicationBoard factors={multiplication.factors} />}
                            </div>
                          </details>
                        )}
                      </div>
                    )}
                    <form className="min-w-0 space-y-3" noValidate onSubmit={submit}>
                       {pair || quantityComparison ? <ComparisonChoices value={draft} disabled={busy} onChange={changeDraft} />
                        : mode === "reading" ? <ReadingChoices index={index} value={draft} disabled={busy} onChange={changeDraft} />
                         : division ? <DivisionFields draft={draft} disabled={busy} onChange={changeDraft} />
                         : triangle ? <TriangleChoices value={draft} disabled={busy} onChange={changeDraft} />
                         : triangleAngles ? <TriangleAngleChoices value={draft} disabled={busy} onChange={changeDraft} />
                         : congruence ? <CongruenceChoices value={draft} disabled={busy} onChange={changeDraft} />
                         : buildChart ? <BuildChartFields key={question.id} chart={buildChart.chart} upperBound={buildChart.upperBound}
                             draft={draft} disabled={busy} onChange={changeDraft} />
                         : fractions ? <FractionEntry mixed={fractions.format === "mixed"} value={draft} disabled={busy} onChange={changeDraft} /> : (
                        <>
                          <label htmlFor="numeral-answer" className="block font-bold">你的答案</label>
                           <input id="numeral-answer" type="text" inputMode={decimal ? "decimal" : "numeric"} autoComplete="off"
                            spellCheck={false} maxLength={MAX_DRAFT_LENGTH} value={draft}
                            aria-describedby="numeral-format numeral-feedback" disabled={busy}
                            className="min-h-12 w-full min-w-0 rounded-xl border border-[#8098af] bg-white px-3 py-2 font-math text-lg focus-visible:outline-2 focus-visible:outline-[#9c650d]"
                            onChange={event => changeDraft(event.target.value)} />
                          <p id="numeral-format" className="text-sm text-[#37526d]">
                          {angle ? "只填度數，不加 ° 符號。"
                            : distance ? "只填公尺數。"
                            : decimal ? "直接填小數，例如 2.07。" : <>直接填數字，例如 <span className="whitespace-nowrap">1200</span>。</>}
                        </p>
                        </>
                      )}
                      <p id="numeral-feedback" aria-live="polite" className={feedback ? "text-[#874215]" : "sr-only"}>{feedback}</p>
                      <div className="flex flex-wrap gap-2">
                        <button type="submit" disabled={busy} className={primary}>送出答案</button>
                        <button type="button" disabled={busy || record.hintLevel === 3} className={secondary}
                          onClick={() => perform(
                            update({ type: "hint" }),
                            () => playHintSound(!soundEnabled),
                          )}>
                          <Lightbulb aria-hidden="true" className="mr-1 inline" size={17} />
                          {record.hintLevel === 0 ? "看提示" : record.hintLevel === 2 ? "看示範" : record.hintLevel === 3 ? "已顯示示範" : "下一個提示"}
                        </button>
                      </div>
                    </form>
                  </div>
                  {record.hintLevel > 0 && (
                    <div role="status" className="rounded-xl bg-amber-50 p-3 text-[#654513]">
                      <span className="font-bold">{record.hintLevel === 3 ? "示範 " : "提示 "}</span>
                      {question.hints[record.hintLevel - 1]}
                    </div>
                  )}
                </>
              )}
              <button className={secondary} disabled={busy || saving} onClick={() => setEntered(false)}>存檔休息</button>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  Lock,
  ShieldCheck,
  X,
} from "lucide-react";
import { Modal } from "./Modal";
import {
  CURRICULUM_INDEX,
  CURRICULUM_POLICY,
  RELEASE_REQUIREMENT_LABELS,
  SOURCE_KIND_LABELS,
  SUBJECT_LABELS,
  formatBookSeriesLabel,
  formatMissingField,
  formatUnitIndexLabel,
  getEvidenceStatusLabel,
  getContentReviewStatusLabel,
  getIndexedBooks,
  getPlayableOfficialUnits,
  evaluateUnitReleaseGate,
  getThreeStageStatus,
  getUnitKindLabel,
  validateCurriculumIndex,
  type SemesterNumber,
  type SubjectId,
} from "../config/curriculum";

interface CurriculumModalProps {
  onClose: () => void;
}

const SUBJECT_FILTER_ORDER: Array<SubjectId | "all"> = [
  "all",
  "chinese",
  "math",
  "english",
  "science",
];

/**
 * 成人與教研專用的教材索引與核對檢視：
 * - 集中呈現康軒四年級 115 學年度暫定索引（8 冊、70 筆）與 S1–S9 公開來源。
 * - 明確區分「公開資料已查核」、「實際課本已核對」、「遊戲教材已通過學科審核」三種狀態。
 * - 所有 null 與空陣列統一顯示「待補」，不補造課綱代碼、生字、字彙、句型、節慶或頁碼。
 * - 不將未核對空關卡放到一般孩子畫面。
 */
export const CurriculumModal: React.FC<CurriculumModalProps> = ({
  onClose,
}) => {
  const [semesterFilter, setSemesterFilter] = useState<SemesterNumber | "all">(
    "all",
  );
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | "all">("all");
  const [collapsedBookIds, setCollapsedBookIds] = useState<
    Record<string, boolean>
  >({});

  const validation = useMemo(() => validateCurriculumIndex(CURRICULUM_INDEX), []);
  const playableOfficialUnits = useMemo(() => getPlayableOfficialUnits(), []);
  const allStatuses = useMemo(() => CURRICULUM_INDEX.books.flatMap(book =>
    book.units.map(unit => getThreeStageStatus(book, unit))), []);
  const checkedBookCount = CURRICULUM_INDEX.books.filter(book =>
    CURRICULUM_INDEX.baseline.schoolSelectionConfirmed &&
    book.schoolBookConfirmed && book.fullTocConfirmed).length;
  const alignedUnitCount = allStatuses.filter(s => s.physicalBook.confirmed).length;
  const approvedUnitCount = allStatuses.filter(s => s.gameContent.approved).length;
  const sourceCheckedCount = allStatuses.filter(s => s.publicSource.checked).length;
  const filteredBooks = useMemo(
    () =>
      getIndexedBooks({
        semester: semesterFilter,
        subject: subjectFilter,
      }),
    [semesterFilter, subjectFilter],
  );
  const filteredUnitCount = useMemo(
    () => filteredBooks.reduce((sum, book) => sum + book.units.length, 0),
    [filteredBooks],
  );

  const toggleBookCollapsed = (bookId: string) => {
    setCollapsedBookIds((prev) => ({ ...prev, [bookId]: !prev[bookId] }));
  };

  const baseline = CURRICULUM_INDEX.baseline;

  return (
    <Modal titleId="curriculum-modal-title" onClose={onClose}>
      <div className="flex min-w-0 w-full flex-col break-words bg-[#FFFDF7] text-[#172B44]">
        {/* 頂部標題列 */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E6DFCE] bg-[#FFFDF7] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <p className="text-xs font-bold tracking-wide text-[#8A621B]">
              成人／教研核對檢視 · 一般孩子畫面不顯示空關卡
            </p>
            <h2
              id="curriculum-modal-title"
              className="mt-0.5 text-base font-black text-[#172B44] sm:text-lg"
            >
              康軒四年級 115 學年度暫定教材索引與狀態檢核
            </h2>
            <p className="mt-0.5 text-xs text-[#486581]">
              版本 {CURRICULUM_INDEX.documentVersion}（整理日期{" "}
              {CURRICULUM_INDEX.generatedOn}）｜僅供成人核對，未核准教材不開放遊玩
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉教材核對表"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#172B44] hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* 內容主區 */}
        <div className="space-y-5 p-4 sm:p-5">
          {/* 1. 暫定整理基準與誠實宣告 */}
          <section
            aria-labelledby="baseline-heading"
            className="rounded-xl border border-[#E6D5A9] bg-[#FFFBEB] p-4"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#9A5B04]"
                aria-hidden="true"
              />
              <div className="min-w-0 space-y-2 text-xs leading-relaxed text-[#714B12]">
                <h3
                  id="baseline-heading"
                  className="text-sm font-black text-[#5C3B09]"
                >
                  暫定整理基準（尚未取得使用者學校與實體課本確認）
                </h3>
                <p>{CURRICULUM_POLICY.syncDisclaimer}</p>
                <p className="font-semibold text-[#5C3B09]">
                  {CURRICULUM_POLICY.demoDisclaimer}
                </p>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-1 gap-2.5 border-t border-[#E6D5A9] pt-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
              <div className="rounded-lg bg-white/80 p-2.5">
                <dt className="font-bold text-[#627D98]">學年度暫定基準</dt>
                <dd className="mt-0.5 font-extrabold text-[#172B44]">
                  {baseline.academicYear} 學年度（{baseline.gregorianSpan}）
                  <span className="block font-medium text-[#9A5B04]">
                    暫定基準，待確認
                  </span>
                </dd>
              </div>
              <div className="rounded-lg bg-white/80 p-2.5">
                <dt className="font-bold text-[#627D98]">出版社與英語候選</dt>
                <dd className="mt-0.5 font-extrabold text-[#172B44]">
                  全科優先：{baseline.allSubjectsPublisherPreference}
                  <span className="block font-medium text-[#9A5B04]">
                    英語候選：{baseline.englishSeriesCandidate} 第{" "}
                    {baseline.englishVolumes.semester1} 冊（四上）／第{" "}
                    {baseline.englishVolumes.semester2} 冊（四下），未確認選書
                  </span>
                </dd>
              </div>
              <div className="rounded-lg bg-white/80 p-2.5">
                <dt className="font-bold text-[#627D98]">學校與開發順序</dt>
                <dd className="mt-0.5 font-extrabold text-[#172B44]">
                  學校：{formatMissingField(baseline.school)}（選書確認：
                  {baseline.schoolSelectionConfirmed ? "已確認" : "未確認"}）
                  <span className="block font-medium text-[#334E68]">
                    順序：四上 → 四下 → 五上 → 五下 → 六上 → 六下
                  </span>
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. 三種獨立狀態與開放門檻 */}
          <section
            aria-labelledby="three-states-heading"
            className="rounded-xl border border-[#D4DFEC] bg-white p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id="three-states-heading"
                className="flex items-center gap-1.5 text-sm font-black text-[#172B44]"
              >
                <ShieldCheck
                  className="h-4 w-4 text-[#1E3A5F]"
                  aria-hidden="true"
                />
                三種獨立狀態與正式單元開放條件
              </h3>
              <span className="font-math text-xs font-bold text-[#1E3A5F]">
                {validation.bookCount} 冊（四上 {validation.semester1BookCount}{" "}
                ／ 四下 {validation.semester2BookCount}） · {validation.unitCount}{" "}
                筆索引 · 已開放正式單元 {playableOfficialUnits.length} 筆
              </span>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
              <div className="rounded-lg border border-sky-200 bg-sky-50/60 p-3 text-xs">
                <div className="font-black text-sky-950">
                  狀態一：公開資料查核（evidenceStatus）
                </div>
                <p className="mt-1 leading-relaxed text-sky-900">
                  目前 {validation.bookCount} 冊、{sourceCheckedCount} 筆已有公開來源架構查核紀錄（出版社簡介／學校計畫／系列官方簡介），但
                  <strong>不等於完整逐頁課本目次</strong>，亦不代表學校已選用。
                </p>
              </div>
              <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-3 text-xs">
                <div className="font-black text-amber-950">
                  狀態二：實際課本與選書核對
                </div>
                <p className="mt-1 leading-relaxed text-amber-900">
                  目前 <strong>{checkedBookCount} / {validation.bookCount} 冊</strong> 確認學校選書與完整目次，
                  <strong>{alignedUnitCount} / {validation.unitCount} 筆</strong> 完成課本對照核准。
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                <div className="font-black text-slate-900">
                  狀態三：遊戲教材學科審核與開放
                </div>
                <p className="mt-1 leading-relaxed text-slate-700">
                  目前 <strong>{approvedUnitCount} / {validation.unitCount} 筆</strong> 通過學科審核，
                  <strong>{playableOfficialUnits.length} 筆</strong> 通過全部開放門檻。公開資料查核不會自動開放任何單元。
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-xs">
              <div className="font-bold text-[#172B44]">
                正式單元開放前必備 4 項門檻（缺一不可）：
              </div>
              <ul className="mt-1.5 grid grid-cols-1 gap-1 text-[#334E68] sm:grid-cols-2">
                {CURRICULUM_INDEX.releasePolicy.requires.map((req) => (
                  <li key={req} className="flex items-center gap-1.5">
                    <Lock
                      className="h-3.5 w-3.5 shrink-0 text-[#627D98]"
                      aria-hidden="true"
                    />
                    <span>{RELEASE_REQUIREMENT_LABELS[req]}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-[#E2E8F0] pt-2 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-800">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  索引一致性檢核：
                  {validation.valid
                    ? `通過（${validation.bookCount} 冊／${validation.unitCount} 筆，ID、來源與開放條件有效）`
                    : `發現 ${validation.errors.length} 項異常`}
                </span>
                <span className="text-[#486581]">
                  不補造未驗證課綱代碼：
                  {CURRICULUM_INDEX.releasePolicy
                    .doNotGenerateUnverifiedCurriculumCodes
                    ? "已強制啟用"
                    : "未啟用"}
                </span>
              </div>
            </div>
            {!validation.valid && <ul role="alert" className="mt-3 list-disc pl-5 text-xs text-rose-900">
              {validation.errors.map((error, i) => <li key={i}>{error}</li>)}
            </ul>}
          </section>

          {/* 3. 學期與科目篩選列 */}
          <section
            aria-label="教材索引篩選"
            className="rounded-xl border border-[#D4DFEC] bg-white p-3.5"
          >
            <div className="flex flex-col gap-3">
              <div>
                <div className="mb-1.5 text-xs font-bold text-[#486581]">
                  學期篩選（四上優先開發，四下目前僅建立索引）
                </div>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      {
                        id: "all",
                        label: `全部學期（${validation.bookCount} 冊／${validation.unitCount} 筆）`,
                      },
                      {
                        id: 1,
                        label: `四上・優先開發（${validation.semester1BookCount} 冊／${validation.semester1UnitCount} 筆）`,
                      },
                      {
                        id: 2,
                        label: `四下・僅建立索引（${validation.semester2BookCount} 冊／${validation.semester2UnitCount} 筆）`,
                      },
                    ] as const
                  ).map((item) => {
                    const active = semesterFilter === item.id;
                    return (
                      <button
                        key={String(item.id)}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSemesterFilter(item.id)}
                        className={`min-h-[44px] rounded-lg border px-3 py-2 text-xs font-bold transition-colors ${
                          active
                            ? "border-[#1E3A5F] bg-[#1E3A5F] text-white"
                            : "border-[#CBD5E1] bg-white text-[#334E68] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 text-xs font-bold text-[#486581]">
                  科目篩選（目前顯示 {filteredBooks.length} 冊／
                  {filteredUnitCount} 筆索引）
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUBJECT_FILTER_ORDER.map((subj) => {
                    const active = subjectFilter === subj;
                    const label =
                      subj === "all" ? "全部科目" : SUBJECT_LABELS[subj];
                    return (
                      <button
                        key={subj}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSubjectFilter(subj)}
                        className={`min-h-[44px] rounded-lg border px-3.5 py-2 text-xs font-bold transition-colors ${
                          active
                            ? "border-[#C68B2C] bg-[#FEF3C7] text-[#5C3B09]"
                            : "border-[#CBD5E1] bg-white text-[#334E68] hover:bg-[#F1F5F9]"
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* 4. 各冊索引明細 */}
          <section aria-label="各冊單元索引清單" className="space-y-4">
            {filteredBooks.map((book) => {
              const isCollapsed = Boolean(collapsedBookIds[book.id]);
              const releasedInBook = book.units.filter(
                (u) => evaluateUnitReleaseGate(book, u).canRelease,
              ).length;
              const semesterTag =
                book.semester === 1 ? "四上（優先開發）" : "四下（僅建立索引）";

              return (
                <article
                  key={book.id}
                  data-testid={`book-${book.id}`}
                  className="overflow-hidden rounded-xl border border-[#D4C5A2] bg-white"
                >
                  {/* 冊別標頭 */}
                  <div className="border-b border-[#E6DFCE] bg-[#F8FAFC] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <span className="rounded bg-[#1E3A5F] px-2 py-0.5 text-xs font-bold text-white">
                            {semesterTag}
                          </span>
                          <h3 className="text-base font-black text-[#172B44]">
                            {book.publisher}・{SUBJECT_LABELS[book.subject]}（
                            {book.units.length} 筆索引）
                          </h3>
                          <span className="font-math text-xs text-[#627D98]">
                            ID: {book.id}
                          </span>
                        </div>
                        <p className="text-xs text-[#334E68]">
                          學年度：{book.academicYear}（暫定）｜冊別：
                          {formatMissingField(book.volume)}｜系列：
                          {formatBookSeriesLabel(book)}｜來源：
                          {book.sourceIds.join("、")}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-expanded={!isCollapsed}
                        onClick={() => toggleBookCollapsed(book.id)}
                        className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-3 text-xs font-bold text-[#1E3A5F] hover:bg-[#EDF3FA]"
                      >
                        {isCollapsed ? (
                          <>
                            展開 {book.units.length} 筆
                            <ChevronDown
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </>
                        ) : (
                          <>
                            收合清單
                            <ChevronUp
                              className="h-4 w-4"
                              aria-hidden="true"
                            />
                          </>
                        )}
                      </button>
                    </div>

                    {/* 冊別三階段狀態 */}
                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 border-t border-[#E2E8F0] pt-2.5 text-xs sm:grid-cols-3">
                      <div className="text-sky-900">
                        <span className="font-bold">1. 公開資料：</span>
                        {getEvidenceStatusLabel(book.evidenceStatus)}
                      </div>
                      <div className="text-amber-900">
                        <span className="font-bold">2. 課本核對：</span>
                        選書 {book.schoolBookConfirmed ? "已確認" : "待確認"} ／
                        完整目次 {book.fullTocConfirmed ? "已確認" : "待確認"}
                      </div>
                      <div className="text-slate-700">
                        <span className="font-bold">3. 正式開放：</span>
                        {releasedInBook} / {book.units.length} 筆（依完整門檻檢核）
                      </div>
                    </div>

                    {book.groupNameNotes && (
                      <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs text-amber-950">
                        註記：{book.groupNameNotes}
                      </p>
                    )}

                    {book.subject === "chinese" && (
                      <p className="mt-2 rounded-lg border border-[#D4DFEC] bg-white px-2.5 py-1.5 text-xs text-[#334E68]">
                        國語原則：僅保留課名作教材索引，未來另撰適齡原創文本與題目；不匯入課文全文或教師資源。
                      </p>
                    )}
                  </div>

                  {/* 單元列表 */}
                  {!isCollapsed && (
                    <div className="divide-y divide-[#E2E8F0]">
                      {book.units.map((unit) => {
                        const threeStage = getThreeStageStatus(book, unit);
                        const indexLabel = formatUnitIndexLabel(
                          unit,
                          book.subject,
                        );
                        const isSpecialKind =
                          unit.kind === "reading" ||
                          unit.kind === "warmup" ||
                          unit.kind === "review";

                        return (
                          <div
                            key={unit.id}
                            data-testid={`curriculum-unit-${unit.id}`}
                            className={`flex flex-col gap-2 px-3.5 py-3 text-xs sm:px-4 ${
                              isSpecialKind ? "bg-[#FAF8F2]" : "bg-white"
                            }`}
                          >
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <div className="flex flex-wrap items-baseline gap-2">
                                <span className="font-math font-bold text-[#627D98]">
                                  #{String(unit.displayOrder).padStart(2, "0")}
                                </span>
                                <span
                                  className={`rounded px-1.5 py-0.5 font-bold ${
                                    isSpecialKind
                                      ? "bg-amber-100 text-amber-950"
                                      : "bg-slate-100 text-[#1E3A5F]"
                                  }`}
                                >
                                  {getUnitKindLabel(unit.kind)} · {indexLabel}
                                </span>
                                <span className="text-sm font-black text-[#172B44]">
                                  {unit.title}
                                </span>
                                {unit.group && (
                                  <span className="text-[#486581]">
                                    （分組：{unit.group}）
                                  </span>
                                )}
                              </div>
                              <span className="min-w-0 break-all font-math text-[11px] text-[#627D98]">
                                {unit.id}
                              </span>
                            </div>

                            {unit.scopeSummary && (
                              <p className="text-[#334E68]">
                                公開範圍摘要：{unit.scopeSummary}
                              </p>
                            )}

                            {/* 狀態與待補欄位 */}
                            <div className="grid grid-cols-1 gap-1 text-[11px] text-[#486581] sm:grid-cols-2 lg:grid-cols-3">
                              <div>
                                <strong className="text-sky-900">
                                  公開來源：
                                </strong>
                                {unit.sourceIds.join("、")}（
                                {threeStage.publicSource.label}）
                              </div>
                              <div>
                                <strong className="text-amber-900">
                                  課本核對：
                                </strong>
                                {threeStage.physicalBook.label}
                              </div>
                              <div>
                                <strong className="text-slate-800">
                                  審核／開放：
                                </strong>
                                {threeStage.gameContent.label}
                              </div>
                              <div>
                                頁碼：{formatMissingField(unit.pageRange)}｜
                                課綱代碼：
                                {formatMissingField(unit.curriculumCodes)}
                              </div>
                              <div>
                                學習目標：
                                {formatMissingField(unit.learningObjectives)}
                              </div>
                              <div>
                                原創題數：{unit.questions.length}（{getContentReviewStatusLabel(unit.contentReviewStatus)}）
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* supplementsPending 必須完整保留顯示 */}
                  <div className="border-t border-[#E6DFCE] bg-[#FFFBEB]/70 px-3.5 py-3 text-xs sm:px-4">
                    <div className="font-bold text-[#714B12]">
                      待實體課本補齊項目（supplementsPending）：
                    </div>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-[#714B12]">
                      {book.supplementsPending.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </section>

          {/* 5. 公開查核來源清單（S1–S9）與限制聲明 */}
          <section
            aria-labelledby="sources-heading"
            className="rounded-xl border border-[#D4DFEC] bg-white p-4"
          >
            <h3
              id="sources-heading"
              className="flex items-center gap-1.5 text-sm font-black text-[#172B44]"
            >
              <FileText
                className="h-4 w-4 text-[#1E3A5F]"
                aria-hidden="true"
              />
              公開查核來源清單（S1–S9，僅供人工核對參考）
            </h3>
            <p className="mt-1 text-xs text-[#486581]">
              以下來源僅用於建立暫定索引，應用程式不會自動連線抓取外部網頁或課文內容。
            </p>
            <div className="mt-3 divide-y divide-[#E2E8F0] rounded-lg border border-[#E2E8F0]">
              {CURRICULUM_INDEX.sources.map((src) => (
                <div key={src.id} className="space-y-1 p-3 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-math rounded bg-[#1E3A5F] px-1.5 py-0.5 font-bold text-white">
                      {src.id}
                    </span>
                    <span className="font-bold text-[#172B44]">
                      {src.title}
                    </span>
                    <span className="text-[#627D98]">
                      [{SOURCE_KIND_LABELS[src.kind]}]
                    </span>
                  </div>
                  <p className="text-[#334E68]">查核範圍：{src.scope}</p>
                  <a href={src.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] max-w-full items-center break-all text-xs font-bold text-sky-800 underline">
                    開啟 {src.id} 公開來源（另開分頁）
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-4 rounded-lg border border-[#E6D5A9] bg-[#FFFDF7] p-3 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#714B12]">
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                目前索引整理限制（Limitations）
              </div>
              <ul className="mt-1.5 list-disc space-y-1 pl-5 text-[#5C3B09]">
                {CURRICULUM_INDEX.limitations.map((limitation) => (
                  <li key={limitation}>{limitation}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* 底部關閉列 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6DFCE] bg-[#FFFDF7] px-4 py-3 sm:px-5">
          <p className="text-xs text-[#486581]">
            正式開放單元：{playableOfficialUnits.length} 筆｜一般孩子端僅開放 1
            個成人陪同工程試玩關卡
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] rounded-xl bg-[#1E3A5F] px-5 py-2 text-sm font-bold text-white hover:bg-[#152B47]"
          >
            關閉視窗
          </button>
        </div>
      </div>
    </Modal>
  );
};

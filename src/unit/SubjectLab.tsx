import { useEffect, useRef, useState, type FormEvent } from "react";
import { BookOpen, ChevronLeft, ChevronRight, FlaskConical, Headphones } from "lucide-react";
import { AcademyPanorama, AcademyPortrait } from "../art/AcademyArt";
import { CircuitBoard } from "./CircuitBoard";
import { BatteryLayoutBoard, ConductorBoard, LampLayoutBoard } from "./CircuitExtensionBoards";
import { MathTrail } from "./MathTrail";
import { PreviewCoverage } from "./PreviewCoverage";
import { SubjectDock } from "./SubjectDock";
import { MATH_PREVIEW_ORDER } from "./mathPreviewCatalog";
import { getSubjectLessons, selectSubjectLesson, subjectLessonPath, subjects, type ObservationTableData, type SubjectLesson, type SubjectId } from "./subjectLabContent";
import { readSubjectCompletion, recordSubjectCompletion, subjectCompletionKey, SUBJECT_COMPLETION_PREFIX } from "./subjectCompletion";

const icons = { reading: BookOpen, listening: Headphones, science: FlaskConical };
const subjectIds = Object.keys(subjects) as SubjectId[];
const previewExerciseCount = MATH_PREVIEW_ORDER.length
  + subjectIds.reduce((count, subject) => count + getSubjectLessons(subject).length, 0);
const primary = "min-h-12 rounded-xl bg-[#1e3a5f] px-4 py-2 font-bold text-white hover:bg-[#294d79]";
const secondary = "inline-flex min-h-12 items-center rounded-xl border border-[#9fb3c7] bg-white px-4 py-2 font-semibold text-[#1e3a5f] hover:bg-[#eef5fc]";
const card = "rounded-2xl border border-[#d4c5a2] bg-[#fffdf7] p-4 shadow-sm sm:p-6";

function ObservationTable({ data }: { data: ObservationTableData }) {
  return (
    <div className="space-y-3">
      <p>{data.intro}</p>
      <table className="w-full table-fixed border-collapse text-center text-sm sm:text-base">
        <caption className="pb-2 text-left font-bold text-[#1e3a5f]">{data.caption}</caption>
        <thead className="bg-[#e5eff6] text-[#1e3a5f]">
          <tr>
            {data.columns.map(({ title, unit }, index) => (
              <th key={title} scope="col" className={index === 0 && !unit ? "w-[14%] p-2" : "px-1 py-2"}>
                {title}{unit && <><br />{unit}</>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map(({ label, values }) => (
            <tr key={label} className="border-b border-[#d4dfec]">
              <th scope="row" className="p-2">{label}</th>
              {values.map((value, index) => <td key={data.columns[index + 1].title}>{value}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SpeechPrompt({ sentence, onTranscript, onHeard }: {
  sentence: string;
  onTranscript: () => void;
  onHeard: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "playing" | "played" | "unavailable">("idle");
  const current = useRef<SpeechSynthesisUtterance | null>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => {
    window.clearTimeout(timer.current);
    if (current.current) {
      current.current = null;
      window.speechSynthesis?.cancel();
    }
  }, []);

  function play() {
    const speech = window.speechSynthesis;
    const voice = speech?.getVoices().find(item => item.localService && /^en(?:-|$)/i.test(item.lang));
    if (!voice || typeof window.SpeechSynthesisUtterance !== "function") {
      setStatus("unavailable");
      return;
    }
    const utterance = new SpeechSynthesisUtterance(sentence);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.85;
    current.current = utterance;
    setStatus("playing");

    function finish(success: boolean) {
      if (current.current !== utterance) return;
      window.clearTimeout(timer.current);
      current.current = null;
      setStatus(success ? "played" : "unavailable");
      if (success) onHeard();
    }

    utterance.onend = () => finish(true);
    utterance.onerror = () => finish(false);
    timer.current = window.setTimeout(() => {
      finish(false);
      speech.cancel();
    }, 15000);
    try {
      speech.speak(utterance);
    } catch {
      finish(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={secondary} disabled={status === "playing"} onClick={play}>
          <Headphones aria-hidden="true" size={18} className="mr-2 shrink-0" /> 播放英語指令
        </button>
        <button
          type="button" className={secondary} aria-expanded={open} aria-controls="listening-transcript"
          onClick={() => {
            if (!open) onTranscript();
            setOpen(!open);
          }}
        >
          {open ? "收起逐字稿" : "看逐字稿"}
        </button>
      </div>
      <p className="text-sm text-[#37526d]" role="status">
        {status === "playing" && "正在播放。"}
        {status === "played" && "播放完畢，可再播放。"}
        {status === "unavailable" && "這台裝置目前無法播放本機英語語音。你可以看逐字稿繼續練習。"}
      </p>
      <div id="listening-transcript" hidden={!open}>
        {open && <p lang="en" className="rounded-lg bg-[#eef5fc] p-3 font-semibold">{sentence}</p>}
      </div>
    </div>
  );
}

function Exercise({ exercise, subject }: { exercise: SubjectLesson; subject: SubjectId }) {
  const { media } = exercise;
  const completionKey = subjectCompletionKey(subject, exercise.id);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<"correct" | "retry" | null>(null);
  const [firstTry, setFirstTry] = useState(0);
  const [retried, setRetried] = useState(false);
  const [readTranscript, setReadTranscript] = useState(false);
  const [heard, setHeard] = useState(false);
  const [message, setMessage] = useState("");
  const [run, setRun] = useState(0);
  const [completionSaved, setCompletionSaved] = useState(false);
  const prompt = useRef<HTMLHeadingElement>(null);
  const result = useRef<HTMLHeadingElement>(null);
  const explanation = useRef<HTMLHeadingElement>(null);
  const task = exercise.steps[step];
  const multiParagraph = media.kind === "passage" && "paragraphs" in media;

  useEffect(() => {
    if (step > 0 || run > 0) (task ? prompt : result).current?.focus();
  }, [step, run, task]);

  useEffect(() => {
    if (feedback === "correct") explanation.current?.focus();
  }, [feedback]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!task || feedback === "correct") return;
    if (media.kind === "speech" && !heard && !readTranscript) {
      setMessage("先播放完整指令，或打開逐字稿。");
      return;
    }
    if (selected === null) {
      setMessage("請先選一個答案。");
      return;
    }
    setMessage("");
    if (selected === task.correctIndex) {
      setFeedback("correct");
      if (!retried) setFirstTry(firstTry + 1);
    } else {
      setFeedback("retry");
      setRetried(true);
    }
  }

  function clearStep() {
    setSelected(null);
    setFeedback(null);
    setRetried(false);
    setMessage("");
  }

  function advance() {
    const nextStep = step + 1;
    if (nextStep === exercise.steps.length) {
      setCompletionSaved(recordSubjectCompletion(completionKey));
    }
    clearStep();
    setStep(nextStep);
  }

  function restart() {
    clearStep();
    setFirstTry(0);
    setReadTranscript(false);
    setHeard(false);
    setStep(0);
    setRun(run + 1);
  }

  return (
    <div className="space-y-4">
      <section className={card + " space-y-4"} aria-labelledby="exercise-title">
        <div className="flex items-start gap-3">
          <AcademyPortrait actor={subject} className="size-12" />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#65512c]">{exercise.label}</p>
            <h1 id="exercise-title" className="mt-1 text-2xl font-black">{exercise.title}</h1>
          </div>
        </div>
        {task && <p>{exercise.instruction}</p>}
        {task && media.kind === "passage" && (
          <div className="space-y-2 rounded-xl bg-[#edf4fa] p-4">
            <h2 id="lesson-passage" tabIndex={multiParagraph ? -1 : undefined} className="scroll-mt-4 font-bold">{media.title}</h2>
            {"paragraphs" in media
              ? media.paragraphs.map((paragraph, index) => <p key={index}>{paragraph}</p>)
              : <p>{media.sentences.join("")}</p>}
            {multiParagraph && <a href="#step-title" className="inline-flex min-h-11 items-center font-semibold underline">前往題目</a>}
          </div>
        )}
        {task && media.kind === "speech" && (
          <SpeechPrompt key={run} sentence={media.sentence}
            onTranscript={() => { setReadTranscript(true); setMessage(""); }}
            onHeard={() => { setHeard(true); setMessage(""); }}
          />
        )}
        {task && media.kind === "observations" && <ObservationTable data={media.table} />}
        {task && media.kind === "circuit" && <CircuitBoard key={run} />}
        {task && media.kind === "conductors" && <ConductorBoard key={run} />}
        {task && media.kind === "lamp-layouts" && <LampLayoutBoard key={run} />}
        {task && media.kind === "battery-layouts" && <BatteryLayoutBoard key={run} />}
        {!task && (
          <div className="space-y-3">
            <h2 ref={result} tabIndex={-1} className="text-xl font-bold">本次練習完成</h2>
            <p>首次作答正確 {firstTry}／{exercise.steps.length} 步。</p>
            {!completionSaved && <p role="status">練習已完成，瀏覽器未能記下這次完成紀錄。</p>}
            {media.kind === "speech" && <p>{readTranscript ? "本次使用了逐字稿。" : "本次使用語音完成練習。"}</p>}
            <button type="button" className={primary} onClick={restart}>再練一次</button>
          </div>
        )}
      </section>
      {task && (
        <section className={card} aria-labelledby="step-title">
          <form onSubmit={submit} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-x-4">
              <p className="text-sm font-semibold text-[#65512c]">第 {step + 1}／{exercise.steps.length} 步</p>
              {multiParagraph && <a href="#lesson-passage" className="inline-flex min-h-11 items-center font-semibold underline">回看短文</a>}
            </div>
            <fieldset disabled={feedback === "correct"} className="min-w-0 space-y-2">
              <legend className="mb-3 max-w-full">
                <h2 id="step-title" ref={prompt} tabIndex={-1} className="scroll-mt-4 text-lg font-bold">{task.prompt}</h2>
              </legend>
              {task.choices.map((option, index) => (
                <label key={option} className="flex min-h-12 items-start gap-3 rounded-lg border border-[#9fb3c7] bg-white px-3 py-3 has-checked:border-[#294d79] has-checked:bg-[#e4effb] has-focus-visible:outline-2 has-focus-visible:outline-[#aa6913]">
                  <input type="radio" name="choice" checked={selected === index} className="mt-1 size-4 shrink-0 accent-[#1e3a5f]"
                    onChange={() => { setSelected(index); setFeedback(null); setMessage(""); }} />
                  <span>{option}</span>
                </label>
              ))}
            </fieldset>
            {feedback !== "correct" && <button className={primary} type="submit">確認答案</button>}
            <div role="status">
              {message && <p>{message}</p>}
              {feedback === "retry" && <p className="rounded-lg bg-[#fff2d4] p-3">再試一次。{task.hint}</p>}
            </div>
            {feedback === "correct" && (
              <div className="space-y-3 rounded-lg bg-[#e8f5ed] p-4 text-[#163c28]">
                <h3 ref={explanation} tabIndex={-1} className="font-bold">答對了</h3>
                <p>{task.explanation}</p>
                <button className={primary} type="button" onClick={advance}>
                  {step + 1 < exercise.steps.length ? "下一步" : "看練習結果"}
                </button>
              </div>
            )}
          </form>
        </section>
      )}
    </div>
  );
}

function readCompletion() {
  return Object.fromEntries(subjectIds.flatMap(subject => getSubjectLessons(subject).map(lesson => {
    const key = subjectCompletionKey(subject, lesson.id);
    return [key, readSubjectCompletion(key)] as const;
  })));
}

function LabMenu() {
  const [completion, setCompletion] = useState(readCompletion);
  useEffect(() => {
    function refresh() {
      setCompletion(readCompletion());
    }
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key.startsWith(SUBJECT_COMPLETION_PREFIX)) refresh();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener("pageshow", refresh);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("pageshow", refresh);
    };
  }, []);

  return (
    <section className={card + " space-y-5"}>
      <div>
        <h1 className="text-3xl font-black leading-tight">學園試玩室</h1>
        <p className="mt-2">四上四科 · {previewExerciseCount} 組練習</p>
      </div>
      <AcademyPanorama className="h-32 sm:h-48" />
      <a href="/fraction-expedition"
        className="flex min-h-12 items-center justify-center rounded-xl border border-[#bf904a] bg-[#1e2e4a] px-3 py-2 text-center font-bold text-[#ffe7b2] hover:bg-[#2d4162]">
        開啟浮島分數遠征
      </a>
      <a href="/fraction-expedition?mission=dispatch"
        className="flex min-h-12 items-center justify-center rounded-xl border border-[#4e848d] bg-[#16374b] px-3 py-2 text-center font-bold text-[#c8f6ec] hover:bg-[#234d5d]">
        接下雲港接駁任務
      </a>
      <SubjectDock />
      <PreviewCoverage />
      <MathTrail />
      {subjectIds.map(id => {
        const subject = subjects[id];
        const lessons = getSubjectLessons(id);
        const finished = lessons.filter(lesson => completion[subjectCompletionKey(id, lesson.id)] === "complete").length;
        const Icon = icons[id];
        return (
          <section key={id} aria-labelledby={"subject-" + id} className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3">
              <h2 id={"subject-" + id} tabIndex={-1} className="flex scroll-mt-4 items-center gap-2 text-xl font-black">
                <Icon aria-hidden="true" className="size-5 shrink-0 text-[#1e3a5f]" />
                {subject.label}
              </h2>
              <p className="text-sm font-semibold text-[#37526d]" role="status">本機已完成 {finished}／{lessons.length} 組</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {lessons.map(exercise => {
                const path = subjectLessonPath(id, exercise.id);
                const status = completion[subjectCompletionKey(id, exercise.id)];
                return (
                  <a key={path} href={path} className="flex items-start gap-3 rounded-xl border border-[#9fb3c7] bg-white p-4 hover:bg-[#eef5fc]">
                    <div className="min-w-0 space-y-1">
                      <h3 className="text-lg font-bold">{exercise.title}</h3>
                      <p className="text-sm leading-relaxed text-[#37526d]">{exercise.instruction}</p>
                      {status === "complete" && <p className="text-sm font-bold text-[#225f41]">已完成</p>}
                      {status === "unavailable" && <p className="text-sm font-semibold text-[#65512c]">完成紀錄待檢查</p>}
                    </div>
                    <ChevronRight aria-hidden="true" className="ml-auto size-5 shrink-0" />
                  </a>
                );
              })}
            </div>
          </section>
        );
      })}
    </section>
  );
}

export default function SubjectLab() {
  const params = new URLSearchParams(window.location.search);
  const subject = params.get("subject");
  const id = subject === "reading" || subject === "listening" || subject === "science" ? subject : null;

  return (
    <main className="academy-canvas min-h-dvh px-3 py-5 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="flex flex-wrap items-center justify-between gap-2">
          <a href={id ? "/unit-lab" : "/"} className="inline-flex min-h-11 items-center gap-1 font-semibold text-[#1e3a5f]">
            <ChevronLeft aria-hidden="true" size={18} /> {id ? "回試玩室" : "回學園"}
          </a>
          <p className="text-sm font-semibold text-[#65512c]">內部預覽 · 教材待審</p>
        </header>
        {id ? <Exercise exercise={selectSubjectLesson(id, params.get("lesson"))} subject={id} /> : <LabMenu />}
      </div>
    </main>
  );
}

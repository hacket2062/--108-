import { CURRICULUM_INDEX, formatUnitIndexLabel, type CurriculumIndex } from "../config/curriculum";
import { MATH_PREVIEWS, type MathPreviewMode } from "./mathPreviewCatalog";
import { getSubjectLessons, subjectLessonPath, type SubjectId } from "./subjectLabContent";

type PreviewReference =
  | { math: MathPreviewMode }
  | { subject: SubjectId; lesson: string };

export const CANDIDATE_PREVIEWS: Readonly<Record<string, readonly PreviewReference[]>> = {
  "khs-115-g4-s1-chinese-l01": [{ subject: "reading", lesson: "waterside-main-idea" }],
  "khs-115-g4-s1-chinese-l02": [{ subject: "reading", lesson: "after-school-compare" }],
  "khs-115-g4-s1-chinese-l03": [{ subject: "reading", lesson: "practice-retell" }],
  "khs-115-g4-s1-chinese-l04": [{ subject: "reading", lesson: "community-action" }],
  "khs-115-g4-s1-chinese-l05": [{ subject: "reading", lesson: "through-another-sense" }],
  "khs-115-g4-s1-chinese-l06": [{ subject: "reading", lesson: "small-goal-adjustments" }],
  "khs-115-g4-s1-chinese-r1": [{ subject: "reading", lesson: "reading-ladder-shade" }],
  "khs-115-g4-s1-chinese-l07": [{ subject: "reading", lesson: "table-memories" }],
  "khs-115-g4-s1-chinese-l08": [{ subject: "reading", lesson: "building-details" }],
  "khs-115-g4-s1-chinese-l09": [{ subject: "reading", lesson: "hometown-guide" }],
  "khs-115-g4-s1-chinese-l10": [{ subject: "reading", lesson: "music-in-words" }],
  "khs-115-g4-s1-chinese-l11": [{ subject: "reading", lesson: "two-viewpoints" }],
  "khs-115-g4-s1-chinese-l12": [{ subject: "reading", lesson: "kindness-consequences" }],
  "khs-115-g4-s1-chinese-r2": [{ subject: "reading", lesson: "reading-ladder-bells" }],
  "khs-115-g4-s1-math-u01": [{ math: "writing" }, { math: "reading" }, { math: "comparison" }],
  "khs-115-g4-s1-math-u02": [{ math: "multiplication" }],
  "khs-115-g4-s1-math-u03": [{ math: "angle" }],
  "khs-115-g4-s1-math-u04": [{ math: "division" }],
  "khs-115-g4-s1-math-u05": [{ math: "distance" }],
  "khs-115-g4-s1-math-u06": [{ math: "triangle" }, { math: "triangleAngles" }, { math: "congruence" }],
  "khs-115-g4-s1-math-u07": [{ math: "decimal" }, { math: "decimalCompare" }],
  "khs-115-g4-s1-math-u08": [{ math: "order" }],
  "khs-115-g4-s1-math-u09": [{ math: "fractions" }, { math: "fractionCompare" }],
  "khs-115-g4-s1-math-u10": [{ math: "chart" }, { math: "buildChart" }],
  "khs-115-g4-s1-english-gr": [{ subject: "listening", lesson: "get-ready-costumes" }],
  "khs-115-g4-s1-english-u01": [{ subject: "listening", lesson: "weather-window" }],
  "khs-115-g4-s1-english-u02": [{ subject: "listening", lesson: "bus-time" }],
  "khs-115-g4-s1-english-r1": [{ subject: "listening", lesson: "review-weather-time" }],
  "khs-115-g4-s1-english-u03": [{ subject: "listening", lesson: "lost-and-found" }],
  "khs-115-g4-s1-english-u04": [{ subject: "listening", lesson: "supply-locations" }],
  "khs-115-g4-s1-english-r2": [{ subject: "listening", lesson: "review-classroom" }],
  "khs-115-g4-s1-science-u01": [{ subject: "science", lesson: "surface-cover" }],
  "khs-115-g4-s1-science-u02": [
    { subject: "science", lesson: "aquatic-plant-evidence" },
    { subject: "science", lesson: "aquatic-animal-motion" },
  ],
  "khs-115-g4-s1-science-u03": [
    { subject: "science", lesson: "sound-vibration" },
    { subject: "science", lesson: "light-path" },
    { subject: "science", lesson: "mirror-reflection" },
  ],
  "khs-115-g4-s1-science-u04": [
    { subject: "science", lesson: "complete-circuit" },
    { subject: "science", lesson: "conductor-samples" },
    { subject: "science", lesson: "lamp-layouts" },
    { subject: "science", lesson: "battery-arrangements" },
  ],
};

function resolveReference(reference: PreviewReference) {
  if ("math" in reference) return MATH_PREVIEWS[reference.math];
  const { subject, lesson } = reference;
  const match = getSubjectLessons(subject).find(item => item.id === lesson);
  return match ? { title: match.title, path: subjectLessonPath(subject, lesson) } : undefined;
}

export function grade4UpperPreviewCoverage(index: CurriculumIndex = CURRICULUM_INDEX) {
  return index.books.filter(book => book.grade === 4 && book.semester === 1).map(book => ({
    subject: book.subject,
    units: book.units.map(unit => ({
      id: unit.id,
      title: unit.title,
      label: formatUnitIndexLabel(unit, book.subject),
      previews: (CANDIDATE_PREVIEWS[unit.id] ?? []).map(resolveReference).filter(item => item !== undefined),
    })),
  }));
}

import { CURRICULUM_INDEX, formatUnitIndexLabel, type CurriculumIndex } from "../config/curriculum";
import { MATH_PREVIEWS, type MathPreviewMode } from "./mathPreviewCatalog";
import { getSubjectLessons, subjectLessonPath, type SubjectId } from "./subjectLabContent";

type PreviewReference =
  | { math: MathPreviewMode }
  | { subject: SubjectId; lesson: string };

export const CANDIDATE_PREVIEWS: Readonly<Record<string, readonly PreviewReference[]>> = {
  "khs-115-g4-s1-chinese-l01": [{ subject: "reading", lesson: "waterside-main-idea" }],
  "khs-115-g4-s1-math-u01": [{ math: "writing" }, { math: "reading" }, { math: "comparison" }],
  "khs-115-g4-s1-math-u02": [{ math: "multiplication" }],
  "khs-115-g4-s1-math-u03": [{ math: "angle" }],
  "khs-115-g4-s1-math-u04": [{ math: "division" }],
  "khs-115-g4-s1-math-u05": [{ math: "distance" }],
  "khs-115-g4-s1-english-u01": [{ subject: "listening", lesson: "weather-window" }],
  "khs-115-g4-s1-english-u02": [{ subject: "listening", lesson: "bus-time" }],
  "khs-115-g4-s1-science-u01": [{ subject: "science", lesson: "surface-cover" }],
  "khs-115-g4-s1-science-u02": [{ subject: "science", lesson: "aquatic-plant-evidence" }],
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

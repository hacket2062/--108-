import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const compiled = "../.audit/tests/src/";
const { CURRICULUM_INDEX, SUBJECT_LABELS, getPlayableOfficialUnits } = require(compiled + "config/curriculum.js");
const { DEMO_TUTORIAL_QUESTIONS } = require(compiled + "data/questions.js");
const { campaign } = require(compiled + "expedition/campaign.js");
const { dispatchMissions } = require(compiled + "expedition/dispatch.js");
const { railOrder } = require(compiled + "expedition/nightRail.js");
const { routes } = require(compiled + "expedition/rescue.js");
const { MATH_STORAGE } = require(compiled + "unit/numeralStorage.js");
const { getSubjectLessons } = require(compiled + "unit/subjectLabContent.js");

const minimumPerSubject = 200;
const grades = [4, 5, 6];
const semesters = [1, 2];
const subjects = ["chinese", "math", "english", "science"];
const sum = (items, count) => items.reduce((total, item) => total + count(item), 0);

const grade4UpperPreviewSteps = {
  chinese: sum(getSubjectLessons("reading"), (lesson) => lesson.steps.length),
  math: sum(Object.values(MATH_STORAGE), ({ unit }) => unit.questions.length),
  english: sum(getSubjectLessons("listening"), (lesson) => lesson.steps.length),
  science: sum(getSubjectLessons("science"), (lesson) => lesson.steps.length),
};
const officialUnits = getPlayableOfficialUnits();
const inventory = grades.flatMap((grade) => semesters.flatMap((semester) => subjects.map((subject) => {
  const applies = (book) => book.grade === grade && book.semester === semester && book.subject === subject;
  const books = CURRICULUM_INDEX.books.filter(applies);
  const previewSteps = grade === 4 && semester === 1 ? grade4UpperPreviewSteps[subject] : 0;
  const open = officialUnits.filter(({ book }) => applies(book));
  return {
    grade,
    semester,
    subject,
    target: minimumPerSubject,
    indexedUnits: sum(books, (book) => book.units.length),
    previewSteps,
    indexedQuestionRecords: sum(books, (book) => sum(book.units, (unit) => unit.questions.length)),
    openUnitQuestionRecords: sum(open, ({ unit }) => unit.questions.length),
  };
})));
const prototypes = {
  fractionTutorialQuestions: DEMO_TUTORIAL_QUESTIONS.length,
  fractionExpeditionEncounters: sum(campaign, (stage) => stage.encounters.length),
  rescueRoutes: Object.keys(routes).length,
  divisionDispatchMissions: dispatchMissions.length,
  lightRailRoutes: railOrder.length,
};

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ inventory, prototypes }, null, 2));
} else {
  console.log("題庫盤點｜預覽步驟可包含同一題組中的操作，正式欄統計開放單元內的資料筆數");
  console.table(inventory.map((row) => ({
    年級: row.grade,
    學期: row.semester === 1 ? "上" : "下",
    科目: SUBJECT_LABELS[row.subject],
    教材索引: row.indexedUnits,
    預覽練習步驟: row.previewSteps,
    索引內題目資料: row.indexedQuestionRecords,
    開放單元題目資料: row.openUnitQuestionRecords,
    目標: row.target,
  })));
  console.log(`各科各學期的最低目標合計 ${sum(inventory, (row) => row.target)} 題。`);
  console.log(`另計原型：分數教學 ${prototypes.fractionTutorialQuestions} 題、分數遠征 ${prototypes.fractionExpeditionEncounters} 個操作關卡、救援 ${prototypes.rescueRoutes} 條路線、除法接駁 ${prototypes.divisionDispatchMissions} 個任務、光反射夜車 ${prototypes.lightRailRoutes} 條路線。`);
}

import { ChevronDown } from "lucide-react";
import { AcademyPortrait } from "../art/AcademyArt";
import { academyCharacters, type AcademyCharacter } from "../art/academyArtAssets";

const subjects: ReadonlyArray<{ actor: AcademyCharacter; title: string; target: string }> = [
  { actor: "math", title: "數學", target: "math-trail-heading" },
  { actor: "reading", title: "國語", target: "subject-reading" },
  { actor: "listening", title: "英語", target: "subject-listening" },
  { actor: "science", title: "自然", target: "subject-science" },
];

export function SubjectDock() {
  return (
    <nav id="subject-practice" tabIndex={-1} aria-label="依科目選關" className="grid scroll-mt-4 grid-cols-[repeat(auto-fit,minmax(min(100%,7.3rem),1fr))] gap-2">
      {subjects.map(({ actor, title, target }) => (
        <a key={actor} href={"#" + target}
          className="flex min-w-0 items-center gap-2 rounded-xl border border-[#b9c8d7] bg-white p-2 hover:bg-[#eef5fc]">
          <AcademyPortrait actor={actor} className="size-[50px] sm:size-[58px]" />
          <span className="min-w-0 flex-1">
            <span className="block font-bold">{title}</span>
            <span className="block text-xs font-medium text-[#37526d]">{academyCharacters[actor].name}</span>
          </span>
          <ChevronDown aria-hidden="true" className="hidden size-4 shrink-0 text-[#37526d] sm:block" />
        </a>
      ))}
    </nav>
  );
}

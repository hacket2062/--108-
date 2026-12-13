import { useState } from "react";
import { Compass, Sparkles } from "lucide-react";
import { academyCharacters, academyLandscape, type AcademyCharacter } from "./academyArtAssets";

export function AcademyPortrait({ actor, className = "" }: {
  actor: AcademyCharacter;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const { src, frame } = academyCharacters[actor];

  return (
    <span aria-hidden="true" data-academy-actor={actor}
      className={`inline-grid shrink-0 place-items-center overflow-hidden rounded-xl border ${frame} ${className}`}>
      {failed ? <Sparkles data-art-fallback className="size-1/2 text-[#37526d]" /> : (
        <img src={src} alt="" width={320} height={320} decoding="async"
          onError={() => setFailed(true)} className="size-full object-contain p-0.5" />
      )}
    </span>
  );
}

export function AcademyPanorama({ className = "" }: { className?: string }) {
  const [sceneFailed, setSceneFailed] = useState(false);
  const [explorerFailed, setExplorerFailed] = useState(false);

  return (
    <div aria-hidden="true" data-testid="academy-panorama"
      className={`relative isolate overflow-hidden rounded-xl border border-[#c9aa67] bg-linear-to-br from-[#b8d2e9] via-[#f9e9c6] to-[#7a95b1] ${className}`}>
      {sceneFailed ? (
        <Compass data-art-fallback className="absolute top-1/2 right-1/4 size-14 -translate-y-1/2 text-[#244b68]" />
      ) : (
        <img src={academyLandscape.mobile} srcSet={`${academyLandscape.mobile} 640w, ${academyLandscape.wide} 1280w`}
          sizes="(max-width: 640px) calc(100vw - 56px), 840px" width={640} height={360} alt="" decoding="async"
          className="absolute inset-0 size-full object-cover object-[58%_65%]" onError={() => setSceneFailed(true)} />
      )}
      {!explorerFailed && (
        <img src={academyCharacters.explorer.src} alt="" width={384} height={384} decoding="async"
          className="absolute bottom-1 left-[3%] h-[94%] w-auto drop-shadow-md"
          onError={() => setExplorerFailed(true)} />
      )}
    </div>
  );
}

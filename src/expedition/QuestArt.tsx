import { useState } from "react";
import { Sparkles } from "lucide-react";
import { academyCharacters, academyLandscape } from "../art/academyArtAssets";
import atlas from "../art/quest/expedition-inventory.webp";
import secret from "../art/quest/astral-vault.webp";
import observatory from "../art/quest/tide-observatory.webp";
import workshop from "../unit/art/star-archive-room.webp";

const cells = { wand: [0, 0], mantle: [1, 0], lens: [2, 0], guardian: [0, 1], dragon: [1, 1], chest: [2, 1] } as const;
type Art = keyof typeof cells | "spirit" | "explorer" | "sentinel";

export function QuestPortrait({ art, className = "" }: { art: Art; className?: string }) {
  const [failed, setFailed] = useState(false);
  const actor = art === "spirit" ? academyCharacters.math
    : art === "explorer" || art === "sentinel" ? academyCharacters[art] : null;
  const cell = actor ? null : cells[art as keyof typeof cells];
  return (
    <span aria-hidden="true" className={`quest-portrait ${className}`}>
      {failed ? <Sparkles className="quest-art-fallback" /> : (
        <img src={actor?.src ?? atlas} alt="" decoding="async" onError={() => setFailed(true)}
          className={cell ? "quest-atlas" : "quest-actor"}
          style={cell ? { insetInlineStart: `${-100 * cell[0]}%`, insetBlockStart: `${-100 * cell[1]}%` } : undefined} />
      )}
    </span>
  );
}

const scenes = [academyLandscape.mobile, workshop, observatory, secret];

export function QuestBackdrop({ area = 0 }: { area?: number }) {
  const file = scenes[area] ?? scenes[0];
  return <img aria-hidden="true" className="quest-backdrop" src={file}
    data-quest-area={area}
    srcSet={area === 0 ? `${academyLandscape.mobile} 640w, ${academyLandscape.wide} 1280w` : undefined}
    sizes="(min-width: 74rem) 1100px, 100vw" alt="" onError={event => { event.currentTarget.hidden = true; }} />;
}

import { useState } from "react";
import explorer from "./art/star-archive-hero.webp";
import archive from "./art/star-archive-room.webp";

export function StarArchiveScene() {
  const [backgroundUnavailable, setBackgroundUnavailable] = useState(false);
  const [explorerUnavailable, setExplorerUnavailable] = useState(false);
  return (
    <div aria-hidden="true" data-testid="star-archive-scene"
      className="relative isolate h-32 overflow-hidden rounded-xl border border-[#b79a55] bg-linear-to-br from-[#1e3a5f] to-[#784d35] sm:h-52">
      {!backgroundUnavailable && (
        <img alt="" src={archive} width={1120} height={520}
          className="absolute inset-0 size-full object-cover" onError={() => setBackgroundUnavailable(true)} />
      )}
      {!explorerUnavailable && (
        <img alt="" src={explorer} width={384} height={384}
          className="absolute bottom-1 left-1 h-[95%] w-auto drop-shadow-lg sm:left-5"
          onError={() => setExplorerUnavailable(true)} />
      )}
    </div>
  );
}

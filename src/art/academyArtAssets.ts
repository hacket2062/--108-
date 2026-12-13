import explorer from "../unit/art/star-archive-hero.webp";
import islandsMobile from "./academy-islands-mobile.webp";
import islandsWide from "./academy-islands-wide.webp";
import glyph from "./glyph-fairy.webp";
import tally from "./tally-spirit.webp";
import echo from "./echo-firefly.webp";
import droplet from "./droplet-spirit.webp";
import sentinel from "./clockwork-guardian.webp";

export const academyLandscape = { mobile: islandsMobile, wide: islandsWide };

export const academyCharacters = {
  explorer: { src: explorer, name: "星羽", frame: "border-[#bfd2e5] bg-[#eaf2fb]" },
  sentinel: { src: sentinel, name: "發條測驗偶", frame: "border-[#d9bb90] bg-[#fff0d9]" },
  math: { src: tally, name: "數光", frame: "border-[#d8b86c] bg-[#fff3d3]" },
  reading: { src: glyph, name: "墨葉", frame: "border-[#adc9ac] bg-[#e8f5e8]" },
  listening: { src: echo, name: "聆鈴", frame: "border-[#c8b5dc] bg-[#f2eafa]" },
  science: { src: droplet, name: "水芽", frame: "border-[#9ecdd0] bg-[#e0f5f8]" },
} as const;

export type AcademyCharacter = keyof typeof academyCharacters;

/**
 * 素材與視覺設定（明亮奇幻學園｜灰盒色塊與簡單圖示版）
 * 參考附圖的色票方向（暖羊皮紙、學園深藍、暖金框、清透天空藍、翡翠綠），
 * 目前先以色塊與簡單圖示實作，正式切圖美術素材後續只需更新此設定檔。
 */

export type FontScale = 'sm' | 'md' | 'lg';

export const FONT_SCALE_OPTIONS: { id: FontScale; label: string; rootClass: string }[] = [
  { id: 'sm', label: '標準', rootClass: 'font-scale-sm' },
  { id: 'md', label: '舒適', rootClass: 'font-scale-md' },
  { id: 'lg', label: '加大', rootClass: 'font-scale-lg' },
];

export const ASSET_CONFIG = {
  gameTitle: '智光學園：108知識遠征',
  academySubtitle: '明亮奇幻學園學習冒險',
  artStageNote: '美術階段：灰盒色塊與幾何圖示（參考附圖色系，正式立繪後續替換）',

  /** 附圖僅作風格與色票參考，本輪不直接載入未去背原圖 */
  referencePalette: {
    canvasSky: '#F4F7FB',
    parchment: '#FFFDF7',
    academyNavy: '#1E3A5F',
    academyGold: '#C68B2C',
    manaRemain: '#0284C7',
    manaUsed: '#D97706',
    shieldEmerald: '#059669',
    dangerCoral: '#DC2626',
  },

  characters: {
    player: {
      name: '見習學員・星羽',
      role: '智光探索者',
      blockBg: 'bg-[#1E3A5F]',
      blockBorder: 'border-[#C68B2C]',
      accentText: 'text-[#1E3A5F]',
      spriteUrl: null as string | null,
    },
    companion: {
      name: '算數小精靈',
      role: '觀念引導夥伴',
      blockBg: 'bg-amber-400',
      blockBorder: 'border-amber-700',
      spriteUrl: null as string | null,
    },
    enemy: {
      name: '發條測驗偶',
      role: '教學試煉守衛',
      blockBg: 'bg-[#7C4A2D]',
      blockBorder: 'border-[#C68B2C]',
      accentText: 'text-[#7C4A2D]',
      spriteUrl: null as string | null,
    },
  },

  manaCellStyles: {
    remainUnchecked: 'bg-sky-100 border-sky-600 text-sky-950 hover:bg-sky-200',
    remainCounted: 'bg-sky-500 border-sky-800 text-white shadow-inner',
    used: 'bg-amber-200 border-amber-600 text-amber-950',
    empty: 'bg-stone-200 border-stone-400 text-stone-500',
  },
} as const;

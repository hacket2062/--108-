import React from 'react';
import { Check, CloudOff, Loader2, Type, Volume2, VolumeX } from 'lucide-react';
import { FONT_SCALE_OPTIONS, FontScale } from '../config/assets';
import { formatSavedTime, SaveUiStatus } from '../storage/saveManager';

interface UtilityBarProps {
  fontScale: FontScale;
  onChangeFontScale: (scale: FontScale) => void;
  muted: boolean;
  onToggleMute: () => void;
  saveStatus: SaveUiStatus;
  lastSavedAt: string | null;
  saveError?: string | null;
}

/**
 * 輕量遊戲輔助控制列（字級調整、靜音、誠實本機存檔狀態）
 * 嚴格保證：唯有 saveStatus === 'saved' 才顯示「已保存」。
 */
export const UtilityBar: React.FC<UtilityBarProps> = ({
  fontScale,
  onChangeFontScale,
  muted,
  onToggleMute,
  saveStatus,
  lastSavedAt,
  saveError,
}) => {
  const savedTimeText = formatSavedTime(lastSavedAt);

  return (
    <div
      className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D8E1EC] bg-[#FFFDF7] px-3 py-1.5 sm:px-5 sm:py-2"
      role="region"
      aria-label="顯示與保存控制"
    >
      {/* 字級調整 */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className="hidden items-center gap-1 text-xs font-bold text-[#334E68] whitespace-nowrap sm:inline-flex">
          <Type className="h-3.5 w-3.5 text-[#1E3A5F]" aria-hidden="true" />
          字級
        </span>
        <div
          className="inline-flex items-center rounded-lg bg-[#E9EEF5] p-0.5"
          role="group"
          aria-label="調整畫面字體大小"
        >
          {FONT_SCALE_OPTIONS.map((opt) => {
            const active = fontScale === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeFontScale(opt.id)}
                className={`min-h-[34px] rounded-md px-2 text-xs font-bold transition-colors whitespace-nowrap sm:px-2.5 ${
                  active
                    ? 'bg-[#1E3A5F] text-white shadow-xs'
                    : 'text-[#334E68] hover:text-[#172B44]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 誠實存檔狀態 + 靜音 */}
      <div className="flex items-center gap-2 sm:gap-3">
        <div
          className="inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap"
          role="status"
          aria-live="polite"
          data-testid="save-status"
        >
          {saveStatus === 'saved' && (
            <span className="inline-flex items-center gap-1 text-emerald-800">
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
              <span>已保存</span>
              {savedTimeText && (
                <span className="hidden sm:inline">{savedTimeText}</span>
              )}
            </span>
          )}
          {saveStatus === 'saving' && (
            <span className="inline-flex items-center gap-1 text-[#1E3A5F]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              保存中…
            </span>
          )}
          {saveStatus === 'unsaved' && (
            <span className="text-[#627D98]">尚未保存</span>
          )}
          {saveStatus === 'error' && (
            <span className="inline-flex items-center gap-1 text-rose-700" title={saveError ?? ''}>
              <CloudOff className="h-3.5 w-3.5" aria-hidden="true" />
              未保存
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? '開啟音效' : '靜音'}
          title={muted ? '開啟音效 (M)' : '靜音 (M)'}
          className="inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1 rounded-lg border border-[#CBD5E1] bg-white px-2 text-xs font-bold text-[#1E3A5F] transition-colors hover:bg-[#F1F5F9] sm:px-2.5"
        >
          {muted ? (
            <>
              <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
              <span className="hidden sm:inline">已靜音</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#1E3A5F]" aria-hidden="true" />
              <span className="hidden sm:inline">音效開</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

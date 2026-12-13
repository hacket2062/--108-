import { Modal } from "./Modal";
import React from "react";
import {
  CheckCircle2,
  CloudOff,
  Compass,
  Home,
  Play,
  RotateCcw,
  Save,
} from "lucide-react";
import { formatSavedTime, SaveUiStatus } from "../storage/saveManager";

interface PauseModalProps {
  turn: number;
  saveStatus: SaveUiStatus;
  lastSavedAt: string | null;
  saveError: string | null;
  onManualSave: () => void;
  onResume: () => void;
  onRestart: () => void;
  onReturnMap: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  turn,
  saveStatus,
  lastSavedAt,
  saveError,
  onManualSave,
  onResume,
  onRestart,
  onReturnMap,
  onReturnTitle,
}) => {
  const savedTimeText = formatSavedTime(lastSavedAt);

  return (
    <Modal titleId="pause-modal-title" onClose={onResume}>
      <div className="mx-auto w-full max-w-md rounded-2xl border-2 border-[#D4C5A2] bg-[#FFFDF7] p-6 shadow-xl">
        <h2
          id="pause-modal-title"
          className="text-xl font-black text-[#172B44]"
        >
          試煉已暫停
        </h2>
        <p className="mt-1 text-sm text-[#486581]">
          目前停在第{" "}
          <strong className="font-math text-[#172B44]">{turn}</strong>{" "}
          回合。離開或重新開啟網頁後，可從上次保存點繼續。
        </p>

        {/* 誠實保存狀態區塊 */}
        <div className="mt-4 rounded-xl border border-[#D4DFEC] bg-white p-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#334E68]" role="status">
              {saveStatus === "saved" && (
                <span className="inline-flex items-center gap-1.5 text-emerald-800">
                  <CheckCircle2
                    className="h-4 w-4 text-emerald-700"
                    aria-hidden="true"
                  />
                  本機已保存（{savedTimeText}）
                </span>
              )}
              {saveStatus === "saving" && <span>正在寫入並驗證本機存檔…</span>}
              {saveStatus === "unsaved" && <span>目前變更尚未完成保存</span>}
              {saveStatus === "error" && (
                <span className="inline-flex items-center gap-1.5 text-rose-700">
                  <CloudOff className="h-4 w-4" aria-hidden="true" />
                  尚未保存（儲存失敗）
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onManualSave}
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border border-[#1E3A5F] bg-[#EDF3FA] px-3 text-xs font-bold text-[#1E3A5F] hover:bg-[#DCE8F6]"
            >
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              立即保存
            </button>
          </div>
          {saveStatus === "error" && saveError && (
            <p className="mt-2 text-xs text-rose-700">{saveError}</p>
          )}
        </div>

        {/* 操作按鈕 */}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#1E3A5F] px-5 py-3 text-sm font-extrabold text-white hover:bg-[#152B47]"
          >
            <Play className="h-4 w-4 fill-current" aria-hidden="true" />
            繼續試煉（Esc / P）
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-sm font-bold text-[#172B44] hover:bg-[#F8FAFC]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            重新開始本關
          </button>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onReturnMap}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-bold text-[#334E68] hover:bg-[#F8FAFC]"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              單元地圖
            </button>
            <button
              type="button"
              onClick={onReturnTitle}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-xs font-bold text-[#334E68] hover:bg-[#F8FAFC]"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              開始畫面
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

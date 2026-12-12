import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { CURRICULUM_POLICY, CURRICULUM_RECORDS } from '../config/curriculum';

interface CurriculumModalProps {
  onClose: () => void;
}

/**
 * 開發管理與教材核對資訊檢視（不把待核對空關卡放到孩子地圖上，統一收錄於此表查核）
 */
export const CurriculumModal: React.FC<CurriculumModalProps> = ({ onClose }) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1E33]/55 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="curriculum-modal-title"
    >
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-[#D4C5A2] bg-[#FFFDF7] shadow-xl">
        <div className="flex items-center justify-between gap-4 border-b border-[#E6DFCE] px-5 py-4">
          <div>
            <h2 id="curriculum-modal-title" className="text-lg font-black text-[#172B44]">
              康軒優先教材版本與核對狀態表（開發管理檢視）
            </h2>
            <p className="mt-0.5 text-xs text-[#627D98]">
              同步保存於專案根目錄 curriculum-manifest.json 與 src/config/curriculum.ts
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉教材核對表"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#CBD5E1] bg-white text-[#172B44] hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5">
          <div className="mb-4 rounded-xl border border-[#E6D5A9] bg-[#FFFBEB] p-3.5 text-xs leading-relaxed text-[#714B12]">
            <p>{CURRICULUM_POLICY.syncDisclaimer}</p>
            <p className="mt-1">{CURRICULUM_POLICY.demoDisclaimer}</p>
            <p className="mt-1">
              本表將未核對章節以「待核對」集中管理；孩子端的單元地圖僅呈現已完成實作的示範關卡，不開放空關卡。
            </p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-[#D4DFEC] bg-white">
            <table className="w-full min-w-[780px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D4DFEC] bg-[#F1F5F9] text-[#172B44]">
                  <th className="px-3 py-2.5 font-bold">學年度</th>
                  <th className="px-3 py-2.5 font-bold">出版社</th>
                  <th className="px-3 py-2.5 font-bold">科目</th>
                  <th className="px-3 py-2.5 font-bold">系列</th>
                  <th className="px-3 py-2.5 font-bold">冊別</th>
                  <th className="px-3 py-2.5 font-bold">年級／學期</th>
                  <th className="px-3 py-2.5 font-bold">單元</th>
                  <th className="px-3 py-2.5 font-bold">能力</th>
                  <th className="px-3 py-2.5 font-bold">來源</th>
                  <th className="px-3 py-2.5 font-bold">核對狀態</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#334E68]">
                {CURRICULUM_RECORDS.map((row) => (
                  <tr key={row.id} className="hover:bg-[#F8FAFC]">
                    <td className="px-3 py-2.5 whitespace-nowrap">{row.academicYear}</td>
                    <td className="px-3 py-2.5 font-bold text-[#172B44] whitespace-nowrap">
                      {row.publisher}
                    </td>
                    <td className="px-3 py-2.5 font-bold whitespace-nowrap">{row.subject}</td>
                    <td className="px-3 py-2.5">{row.series}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">{row.volume}</td>
                    <td className="px-3 py-2.5 whitespace-nowrap">
                      {row.grade}年級{row.semester}
                    </td>
                    <td className="px-3 py-2.5">{row.unit}</td>
                    <td className="px-3 py-2.5">{row.competency}</td>
                    <td className="px-3 py-2.5">{row.source}</td>
                    <td className="px-3 py-2.5 font-bold text-[#9A5B04]">
                      {row.verificationStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end border-t border-[#E6DFCE] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl bg-[#1E3A5F] px-5 py-2 text-sm font-bold text-white hover:bg-[#152B47]"
          >
            關閉視窗
          </button>
        </div>
      </div>
    </div>
  );
};

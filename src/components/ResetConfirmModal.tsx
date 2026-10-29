/**
 * Reset Progress Confirmation Modal.
 * Prompts the user before wiping all campaign levels, stars, stamps, streak, and analytics.
 */

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useLanguage } from '../translations/index.ts';

interface ResetConfirmModalProps {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  onConfirm,
  onCancel,
}) => {
  const { t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#2D1B16]/75 p-4 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="relative w-full max-w-sm rounded-3xl border-3 border-[#FCA5A5] bg-[#FFFBF7] p-6 text-center text-[#4A3220] shadow-[0_25px_60px_rgba(0,0,0,0.4)]">
        <button
          onClick={onCancel}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#8C6D4F] hover:bg-[#F2E8DC] transition-colors"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#DC2626]">
          <AlertTriangle className="h-7 w-7" />
        </div>

        <h3 className="font-heading text-lg font-black text-[#991B1B]">
          {t.reset.confirmTitle}
        </h3>

        <p className="mt-2 text-xs text-[#7F1D1D]/80 leading-relaxed">
          {t.reset.confirmDesc}
        </p>

        <div className="mt-6 flex flex-col gap-2">
          <button
            onClick={onConfirm}
            className="w-full rounded-2xl bg-[#DC2626] py-3 text-xs font-extrabold text-white shadow-md hover:bg-[#B91C1C] active:scale-[0.98] transition-all"
          >
            {t.reset.confirmButton}
          </button>
          <button
            onClick={onCancel}
            className="w-full rounded-2xl border border-[#E5D7C5] bg-white py-2.5 text-xs font-bold text-[#6D4C2F] shadow-xs hover:bg-[#FAF4EB] transition-colors"
          >
            {t.reset.cancelButton}
          </button>
        </div>
      </div>
    </div>
  );
};

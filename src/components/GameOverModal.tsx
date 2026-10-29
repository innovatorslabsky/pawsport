/**
 * Out of lives panel for Pawsport matching the cozy pastel aesthetic.
 */

import React from 'react';
import { HeartCrack, RotateCcw, PlayCircle, Menu } from 'lucide-react';
import { Pet } from './Pet.tsx';
import { useTheme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';

interface GameOverModalProps {
  onRestart: () => void;
  onContinue: () => void;
  onOpenMenu: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  onRestart,
  onContinue,
  onOpenMenu,
}) => {
  const { theme } = useTheme();
  const { t, lang } = useLanguage();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/65 p-4 backdrop-blur-xs">
      <div
        className="w-full max-w-sm rounded-[2rem] border-3 border-[#EFE5DB] p-6 text-center shadow-[0_20px_50px_rgba(74,46,24,0.3)]"
        style={{
          backgroundColor: theme.palette.card,
          color: theme.palette.text,
        }}
      >
        {/* Cute Sleepy Dog Pet */}
        <div className="w-20 h-20 mx-auto mb-2">
          <Pet species="dog" state="idle" className="w-full h-full" />
        </div>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE4E8] text-[#C2185B] text-xs font-bold mb-2">
          <HeartCrack className="h-4 w-4" />
          <span>{t.gameOver.outOfHearts}</span>
        </div>

        <h2 className="font-heading text-2xl font-extrabold">
          {lang === 'vi' ? 'Cần Chợp Mắt Một Chút?' : 'Need a Little Rest?'}
        </h2>
        <p className="mt-1 text-xs opacity-75 leading-relaxed">
          {t.gameOver.subtext}
        </p>

        {/* Large 48px Tactile Buttons */}
        <div className="mt-6 space-y-3">
          <button
            onClick={onContinue}
            className="btn-kawaii w-full flex items-center justify-center gap-2 bg-[#D8F3DC] hover:bg-[#B7E4C7] text-[#1B5E20] border-2 border-[#1B5E20] text-sm"
          >
            <PlayCircle className="h-5 w-5" />
            <span>{lang === 'vi' ? 'Tiếp tục (+1 Tim)' : 'Continue (+1 Heart)'}</span>
          </button>

          <button
            onClick={onRestart}
            className="btn-kawaii w-full flex items-center justify-center gap-2 bg-[#FAF5EE] hover:bg-[#F3EBE0] text-[#5D4037] border-2 border-[#D7CCC8] text-sm"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.gameOver.retry}</span>
          </button>

          <button
            onClick={onOpenMenu}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-semibold opacity-75 hover:opacity-100 transition-opacity"
          >
            <Menu className="h-3.5 w-3.5" />
            <span>{t.menu.levelsTab}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Kawaii Win Modal for Pawsport.
 * Features:
 * - Golden pastel stars lighting up sequentially
 * - Confetti of delicate pastel paper petals drifting down
 * - Active theme's celebrating 3D pet (happy hop)
 * - Country chapter banner and stats
 * - Baloo 2 typography and tactile 48px buttons
 */

import React, { useState, useEffect } from 'react';
import { Star, Clock, AlertCircle, ArrowRight, RotateCcw, Menu, MapPin, Sparkles } from 'lucide-react';
import { Pet } from './Pet.tsx';
import { useTheme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';

interface WinModalProps {
  levelId: number;
  timeSeconds: number;
  mistakes: number;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRestart: () => void;
  onOpenMenu: () => void;
  onBackToMap?: () => void;
}

export const WinModal: React.FC<WinModalProps> = ({
  levelId,
  timeSeconds,
  mistakes,
  hasNextLevel,
  onNextLevel,
  onRestart,
  onOpenMenu,
  onBackToMap,
}) => {
  const { theme } = useTheme();
  const { t, lang } = useLanguage();
  const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  const [starsLit, setStarsLit] = useState<number>(() => (prefersReducedMotion ? stars : 1));

  // Earned stars brighten progressively one by one (~200ms each)
  useEffect(() => {
    if (prefersReducedMotion) {
      setStarsLit(stars);
      return;
    }
    setStarsLit(1);
    const timer2 = stars >= 2 ? setTimeout(() => setStarsLit(2), 190) : null;
    const timer3 = stars >= 3 ? setTimeout(() => setStarsLit(3), 380) : null;
    return () => {
      if (timer2) clearTimeout(timer2);
      if (timer3) clearTimeout(timer3);
    };
  }, [stars, prefersReducedMotion]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Pastel paper petals confetti data
  const petals = [
    { left: '10%', color: '#FFD1DC', delay: '0.1s', size: 12 },
    { left: '25%', color: '#FFE4E8', delay: '0.8s', size: 10 },
    { left: '40%', color: '#D8F3DC', delay: '0.4s', size: 14 },
    { left: '55%', color: '#FFF1C5', delay: '1.2s', size: 11 },
    { left: '70%', color: '#FFCAD4', delay: '0.6s', size: 13 },
    { left: '85%', color: '#E8D7F1', delay: '1.5s', size: 12 },
    { left: '18%', color: '#D0E8F2', delay: '1.8s', size: 9 },
    { left: '80%', color: '#FED7AA', delay: '2.1s', size: 14 },
  ];

  return (
    <div
      onClick={() => {
        if (starsLit < stars) setStarsLit(stars);
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/65 p-2.5 sm:p-4 backdrop-blur-xs"
    >
      {/* Paper Petal Confetti Falling */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        {petals.map((p, idx) => (
          <div
            key={idx}
            className="absolute rounded-full animate-petal-fall"
            style={{
              left: p.left,
              top: '-15px',
              width: `${p.size}px`,
              height: `${p.size * 0.75}px`,
              backgroundColor: p.color,
              animationDelay: p.delay,
              transformOrigin: 'center center',
            }}
          />
        ))}
      </div>

      {/* Main Dialog Card (Responsive vertical spacing so Next button is never pushed off-screen in portrait or landscape) */}
      <div
        className="relative w-full max-w-sm max-h-[94dvh] overflow-y-auto rounded-[2rem] border-3 border-[#EFE5DB] p-4 sm:p-6 text-center shadow-[0_20px_50px_rgba(74,46,24,0.3)]"
        style={{
          backgroundColor: theme.palette.card,
          color: theme.palette.text,
        }}
      >
        {/* Stars Lighting Up One by One (~200ms each) */}
        <div className="flex items-center justify-center gap-3 mb-1.5 sm:mb-2">
          {[1, 2, 3].map((starIdx) => {
            const isLit = starIdx <= stars && starsLit >= starIdx;
            return (
              <div
                key={starIdx}
                className={`transition-all duration-200 transform ${
                  isLit ? 'scale-110 opacity-100 rotate-0 animate-win-star-pop' : 'scale-90 opacity-40'
                }`}
              >
                <div
                  className={`w-8 h-8 sm:w-9 sm:h-9 rounded-2xl border-2 flex items-center justify-center transition-all duration-200 ${
                    isLit
                      ? 'border-[#FFE082] bg-[#FFF8E1] text-[#FFA000] shadow-[0_0_14px_rgba(255,224,130,0.8)]'
                      : 'border-[#EFE5DB] bg-[#F7F2EB] text-[#BCAAA4]'
                  }`}
                >
                  <Sparkles className={`w-4 h-4 sm:w-4.5 sm:h-4.5 ${isLit ? 'text-[#FF8F00]' : 'text-stone-400'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Celebrating Pet */}
        <div className="w-16 h-16 sm:w-24 sm:h-24 mx-auto my-0.5 sm:my-1">
          <Pet
            species={levelId >= 19 ? 'rabbit' : levelId >= 11 ? 'dog' : 'cat'}
            state="win"
            className="w-full h-full"
          />
        </div>

        <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
          {t.level} {levelId} {t.win.completed}!
        </h2>
        <p className="mt-0.5 text-xs font-medium opacity-80 flex items-center justify-center gap-1">
          <span>{theme.flagEmoji}</span>
          <span>{theme.chapterTitle[lang] || theme.chapterTitle.en}</span>
        </p>

        {/* Stars */}
        <div className="my-2.5 sm:my-4 flex items-center justify-center gap-2.5" data-win-modal-stars="true">
          {[1, 2, 3].map((starNum) => {
            const isEarned = starNum <= stars;
            const isBright = isEarned && starsLit >= starNum;
            return (
              <div
                key={starNum}
                data-win-modal-star={starNum}
                data-win-modal-star-lit={isBright ? 'true' : 'false'}
                className={`flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-2xl border-2 transition-all duration-200 ${
                  isBright
                    ? 'border-[#FFE082] bg-[#FFF8E1] text-[#FFA000] scale-105 shadow-md shadow-[#FFE082]/40 animate-win-star-pop'
                    : 'border-[#EFE5DB] bg-[#F7F2EB] text-[#BCAAA4] opacity-50 scale-95'
                }`}
              >
                <Star className={`h-6 w-6 sm:h-7 sm:w-7 transition-colors duration-200 ${isBright ? 'fill-[#FFB300]' : ''}`} />
              </div>
            );
          })}
        </div>

        {/* Stats card */}
        <div className="mb-3 sm:mb-5 grid grid-cols-2 gap-2.5 sm:gap-3 rounded-2xl border-2 border-[#EFE5DB] bg-white/75 p-2.5 sm:p-3 text-left text-xs">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#E8D7F1] flex items-center justify-center text-[#5E35B1] shrink-0">
              <Clock className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] opacity-70 uppercase tracking-wider font-bold">
                {t.win.time}
              </span>
              <span className="font-heading text-base font-bold">
                {formatTime(timeSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#FFE4E8] flex items-center justify-center text-[#C2185B] shrink-0">
              <AlertCircle className="h-4 w-4" />
            </div>
            <div>
              <span className="block text-[10px] opacity-70 uppercase tracking-wider font-bold">
                {t.win.mistakes}
              </span>
              <span className="font-heading text-base font-bold">
                {mistakes} / 3
              </span>
            </div>
          </div>
        </div>

        {/* Tactile Action Buttons — Prominent Next Level Button */}
        <div className="space-y-2 sm:space-y-2.5">
          {hasNextLevel ? (
            <button
              type="button"
              data-next-level-button="true"
              onClick={onNextLevel}
              className="btn-kawaii w-full flex items-center justify-center gap-2 text-white font-extrabold text-base border-2 ring-2 ring-[#86EFAC]/70 hover:brightness-105 cursor-pointer"
              style={{
                background: 'linear-gradient(180deg, #22C55E 0%, #15803D 100%)',
                borderColor: '#14532D',
                boxShadow: '0 4px 0 #14532D, 0 8px 20px rgba(22, 163, 74, 0.45)',
              }}
            >
              <span>{t.win.nextLevel}</span>
              <ArrowRight className="h-5 w-5 stroke-[2.5]" />
            </button>
          ) : (
            <div className="rounded-2xl border-2 border-[#FFE082] bg-[#FFF8E1] p-3 text-xs font-bold text-[#FF8F00]">
              🎉 {lang === 'vi' ? 'Chúc mừng! Bạn đã chinh phục toàn bộ 200 màn chơi!' : 'Congratulations! You have conquered all 200 campaign levels!'}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
            <button
              onClick={onRestart}
              className="btn-kawaii !min-h-10 sm:!min-h-12 flex items-center justify-center gap-1.5 bg-[#FAF5EE] hover:bg-[#F3EBE0] border-2 border-[#D7CCC8] text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              <span>{t.win.replay}</span>
            </button>

            {onBackToMap ? (
              <button
                onClick={onBackToMap}
                className="btn-kawaii !min-h-10 sm:!min-h-12 flex items-center justify-center gap-1.5 bg-[#FAF5EE] hover:bg-[#F3EBE0] border-2 border-[#D7CCC8] text-xs font-bold cursor-pointer"
              >
                <MapPin className="h-4 w-4 text-emerald-600" />
                <span>{t.win.worldMap}</span>
              </button>
            ) : (
              <button
                onClick={onOpenMenu}
                className="btn-kawaii !min-h-10 sm:!min-h-12 flex items-center justify-center gap-1.5 bg-[#FAF5EE] hover:bg-[#F3EBE0] border-2 border-[#D7CCC8] text-xs font-bold cursor-pointer"
              >
                <Menu className="h-4 w-4" />
                <span>{t.menu.levelsTab}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Daily Puzzle Completion Modal.
 * Shows completion time, mistakes, remaining hearts, and daily streak.
 * Provides a "Share" button copying spoiler-free text:
 * "Pawsport Daily 2026-10-13 🇯🇵  ⏱ 2:41  ❤️❤️❤️  🔥 5" plus the game link.
 */

import React, { useState, useEffect } from 'react';
import { Share2, Check, Flame, Clock, Heart, Home, RotateCcw } from 'lucide-react';
import { THEMES } from '../themes/index.ts';
import { CountryId } from '../data/levelStore.ts';
import { useLanguage } from '../translations/index.ts';

interface DailyWinModalProps {
  dateStr: string; // YYYY-MM-DD
  countryId: CountryId;
  timeSeconds: number;
  mistakes: number;
  heartsRemaining: number;
  streak: number;
  onBackToMap: () => void;
  onReplay: () => void;
}

const DAILY_STAR_BURST_VECTORS = [
  { id: 'd-burst-1', bx: '-52px', by: '-44px', isStar: true },
  { id: 'd-burst-2', bx: '0px', by: '-62px', isStar: false },
  { id: 'd-burst-3', bx: '52px', by: '-44px', isStar: true },
  { id: 'd-burst-4', bx: '64px', by: '4px', isStar: false },
  { id: 'd-burst-5', bx: '46px', by: '48px', isStar: true },
  { id: 'd-burst-6', bx: '-46px', by: '48px', isStar: false },
  { id: 'd-burst-7', bx: '-64px', by: '4px', isStar: true },
  { id: 'd-burst-8', bx: '24px', by: '-54px', isStar: false },
];

export const DailyWinModal: React.FC<DailyWinModalProps> = ({
  dateStr,
  countryId,
  timeSeconds,
  mistakes,
  heartsRemaining,
  streak,
  onBackToMap,
  onReplay,
}) => {
  const { t, lang } = useLanguage();
  const theme = THEMES[countryId] || THEMES.japan;
  const [copied, setCopied] = useState<boolean>(false);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

  // Brief star burst around completed puzzle card (<1s total, tap to skip)
  const [showStarBurst, setShowStarBurst] = useState<boolean>(() => !prefersReducedMotion);
  // Streak count-up (~280ms from previous streak to new streak)
  const [displayedStreak, setDisplayedStreak] = useState<number>(() =>
    prefersReducedMotion ? streak : Math.max(0, streak - 1)
  );
  const [streakPopKey, setStreakPopKey] = useState<number>(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setShowStarBurst(false);
      setDisplayedStreak(streak);
      return;
    }

    setShowStarBurst(true);
    setDisplayedStreak(Math.max(0, streak - 1));

    const countTimer = setTimeout(() => {
      setDisplayedStreak(streak);
      setStreakPopKey((k) => k + 1);
    }, 170);

    const burstTimer = setTimeout(() => {
      setShowStarBurst(false);
    }, 820);

    return () => {
      clearTimeout(countTimer);
      clearTimeout(burstTimer);
    };
  }, [streak, prefersReducedMotion]);

  const handleSkipCelebration = () => {
    if (showStarBurst || displayedStreak !== streak) {
      setShowStarBurst(false);
      setDisplayedStreak(streak);
    }
  };

  // Format time MM:SS or M:SS
  const mins = Math.floor(timeSeconds / 60);
  const secs = timeSeconds % 60;
  const formattedTime = `${mins}:${secs.toString().padStart(2, '0')}`;

  // Heart emoji string based on mistakes
  const heartsStr =
    mistakes === 0 ? '❤️❤️❤️' : mistakes === 1 ? '❤️❤️🤍' : '❤️🤍🤍';

  const shareText = `Pawsport Daily ${dateStr} ${theme.flagEmoji}  ⏱ ${formattedTime}  ${heartsStr}  🔥 ${streak}\n${window.location.origin}${window.location.pathname}`;

  const handleShare = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareText);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = shareText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <div
      onClick={handleSkipCelebration}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/70 p-2.5 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-sm max-h-[94dvh] overflow-y-auto rounded-3xl border-3 border-[#EFE5DB] bg-[#FFFBF5] p-4 sm:p-6 text-center text-[#4A3220] shadow-[0_25px_60px_rgba(74,46,24,0.35)]">
        {/* Celebration Header + Small Star Burst Around Completed Card (<1s, tap to skip) */}
        <div className="relative mx-auto mb-2.5 sm:mb-3 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center">
          {showStarBurst && (
            <div
              data-daily-star-burst="true"
              className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
              aria-hidden="true"
            >
              {DAILY_STAR_BURST_VECTORS.map((vec) => (
                <span
                  key={vec.id}
                  className="animate-daily-star-burst absolute flex items-center justify-center"
                  style={{
                    ['--daily-bx' as string]: vec.bx,
                    ['--daily-by' as string]: vec.by,
                  }}
                >
                  {vec.isStar ? (
                    <span className="text-sm font-black text-[#F59E0B] drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)]">
                      ★
                    </span>
                  ) : (
                    <span className="text-xs font-black text-[#FB923C] drop-shadow-[0_1px_2px_rgba(0,0,0,0.25)]">
                      ✦
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}

          <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-tr from-[#FEF3C7] to-[#FDE68A] text-3xl sm:text-4xl shadow-md">
            {theme.flagEmoji}
          </div>
        </div>

        <h3 className="font-heading text-xl font-black text-[#5C3E25]">
          {t.daily.completedTitle}
        </h3>

        <p className="mt-1 text-xs font-bold text-[#8C6D4F]">
          {t.daily.puzzleDate.replace('{date}', dateStr)} • {theme.chapterTitle.en}
        </p>

        {/* Streak Highlight Card (Count-up ~300ms) */}
        <div
          data-daily-streak-card="true"
          data-daily-streak-value={displayedStreak}
          className="my-3 sm:my-4 flex items-center justify-center gap-2.5 rounded-2xl border-2 border-[#FED7AA] bg-[#FFF7ED] p-2.5 sm:p-3 shadow-xs"
        >
          <Flame className="h-6 w-6 text-[#EA580C] fill-[#EA580C]" />
          <div className="text-left">
            <div
              key={streakPopKey}
              data-daily-streak-count={displayedStreak}
              className="text-sm font-extrabold text-[#9A3412] animate-streak-count-up"
            >
              {displayedStreak === 0
                ? (lang === 'vi' ? 'Bắt đầu chuỗi hôm nay!' : 'Start your streak today!')
                : t.daily.streakCount.replace('{count}', String(displayedStreak))}
            </div>
            <div className="text-[10px] font-medium text-[#C2410C]">
              {displayedStreak === 0
                ? (lang === 'vi' ? 'Giải mỗi ngày để xây dựng chuỗi của bạn' : 'Solve each day to build your streak')
                : t.daily.streakSub}
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="mb-4 sm:mb-5 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl border border-[#EFE5DB] bg-white p-2 sm:p-2.5 shadow-xs">
            <Clock className="mx-auto h-4 w-4 text-[#8C6D4F]" />
            <div className="mt-1 font-heading text-sm font-extrabold text-[#4A3220]">
              {formattedTime}
            </div>
            <div className="text-[9px] font-bold text-[#8C6D4F] uppercase">
              {t.daily.timeTaken}
            </div>
          </div>

          <div className="rounded-xl border border-[#EFE5DB] bg-white p-2 sm:p-2.5 shadow-xs">
            <Heart className="mx-auto h-4 w-4 text-[#E11D48] fill-[#E11D48]" />
            <div className="mt-1 font-heading text-sm font-extrabold text-[#4A3220]">
              {heartsRemaining} / 3
            </div>
            <div className="text-[9px] font-bold text-[#8C6D4F] uppercase">
              {t.daily.heartsRemaining}
            </div>
          </div>

          <div className="rounded-xl border border-[#EFE5DB] bg-white p-2 sm:p-2.5 shadow-xs">
            <div className="mx-auto text-xs font-black text-[#B45309]">❌</div>
            <div className="mt-1 font-heading text-sm font-extrabold text-[#4A3220]">
              {mistakes}
            </div>
            <div className="text-[9px] font-bold text-[#8C6D4F] uppercase">
              {t.daily.mistakesMade}
            </div>
          </div>
        </div>

        {/* Share Button (Primary) */}
        <button
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-2 rounded-2xl bg-[#EA580C] py-3 px-4 font-heading text-sm font-extrabold text-white shadow-md hover:bg-[#C2410C] active:scale-[0.98] transition-all cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              <span>{t.daily.shareTextCopied}</span>
            </>
          ) : (
            <>
              <Share2 className="h-4 w-4" />
              <span>{t.daily.shareButton}</span>
            </>
          )}
        </button>

        {/* Secondary Navigation */}
        <div className="mt-2.5 sm:mt-3 flex gap-2">
          <button
            onClick={onBackToMap}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#E5D7C5] bg-white py-2.5 text-xs font-bold text-[#6D4C2F] shadow-xs hover:bg-[#FAF4EB] transition-colors cursor-pointer"
          >
            <Home className="h-3.5 w-3.5" />
            <span>{t.daily.backToHome}</span>
          </button>

          <button
            onClick={onReplay}
            className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-[#E5D7C5] bg-white py-2.5 text-xs font-bold text-[#6D4C2F] shadow-xs hover:bg-[#FAF4EB] transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>{t.daily.replayPuzzle}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

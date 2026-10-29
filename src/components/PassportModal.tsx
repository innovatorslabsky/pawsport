/**
 * Passport Collection Book Modal.
 * Displays one page per country with realistic kawaii travel document aesthetic.
 * - Finishing a country stamps its page and unlocks its three 3D breed portraits with names.
 * - Collecting 3 stars on every level of a country (75/75 stars) awards a prestigious Gold Stamp.
 */

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, Award, Lock, Star, CheckCircle2, Stamp, BookOpen } from 'lucide-react';
import { CountryId, getCountryStats, getPawsportData } from '../data/levelStore.ts';
import { THEMES } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';

interface PassportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCountry?: CountryId;
}

export const PassportModal: React.FC<PassportModalProps> = ({
  isOpen,
  onClose,
  initialCountry,
}) => {
  const { t, lang } = useLanguage();
  const data = getPawsportData();
  const countryOrder = data.countryOrder;

  const [activePageIndex, setActivePageIndex] = useState<number>(() => {
    if (initialCountry) {
      const idx = countryOrder.indexOf(initialCountry);
      if (idx !== -1) return idx;
    }
    return 0;
  });
  const [stampSettled, setStampSettled] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && initialCountry) {
      const idx = countryOrder.indexOf(initialCountry);
      if (idx !== -1) setActivePageIndex(idx);
    }
    setStampSettled(false);
  }, [isOpen, initialCountry]);

  useEffect(() => {
    setStampSettled(false);
  }, [activePageIndex]);

  if (!isOpen) return null;

  const currentCountryId = countryOrder[activePageIndex] || countryOrder[0];
  const stats = getCountryStats(currentCountryId);
  const theme = THEMES[currentCountryId] || THEMES.uk;

  const handlePrev = () => {
    setActivePageIndex((prev) => (prev > 0 ? prev - 1 : countryOrder.length - 1));
  };

  const handleNext = () => {
    setActivePageIndex((prev) => (prev < countryOrder.length - 1 ? prev + 1 : 0));
  };

  const speciesList: Array<'cat' | 'dog' | 'rabbit'> = ['cat', 'dog', 'rabbit'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/75 p-3 sm:p-4 backdrop-blur-xs animate-in fade-in duration-200">
      {/* Passport Book Outer Frame */}
      <div className="relative w-full max-w-xl rounded-3xl border-4 border-[#C8A97E] bg-[#2E241E] p-2.5 sm:p-4 shadow-[0_25px_60px_rgba(0,0,0,0.45)]">
        {/* Leather Passport Cover & Inner Spread */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-[#D9C4A5] bg-[#FDFBF7] shadow-inner text-[#4A3728]">
          {/* Header Ribbon */}
          <div className="flex items-center justify-between border-b-2 border-[#EADBC8] bg-[#F7EFE5] px-4 py-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-[#8B5E3C]" />
              <div>
                <h2 className="font-heading text-sm sm:text-base font-extrabold uppercase tracking-wider text-[#5C3E25]">
                  {t.passport.title}
                </h2>
                <p className="text-[10px] text-[#8C6D4F] font-medium hidden sm:block">
                  {t.passport.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#EFE3D3] px-2.5 py-0.5 text-[11px] font-bold text-[#6D4C2F]">
                {t.passport.page
                  .replace('{cur}', String(activePageIndex + 1))
                  .replace('{total}', String(countryOrder.length))}
              </span>
              <button
                onClick={onClose}
                className="rounded-full p-1.5 text-[#7C5A3E] hover:bg-[#EBDDCB] hover:text-[#4A3220] transition-colors"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Country Tabs Navigation */}
          <div className="flex border-b border-[#EADBC8] bg-[#FAF5EE] px-2 pt-2 gap-1.5 overflow-x-auto">
            {countryOrder.map((cid, idx) => {
              const cTheme = THEMES[cid] || THEMES.uk;
              const cStats = getCountryStats(cid);
              const isActive = idx === activePageIndex;

              return (
                <button
                  key={cid}
                  onClick={() => setActivePageIndex(idx)}
                  className={`flex items-center gap-1.5 rounded-t-xl px-3 py-2 text-xs font-bold transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#FDFBF7] text-[#4A3220] border-t-2 border-x-2 border-[#EADBC8] shadow-xs'
                      : 'bg-transparent text-[#9C7F64] hover:bg-[#F2E8DC]'
                  }`}
                >
                  <span className="text-base">{cTheme.flagEmoji}</span>
                  <span>{cTheme.name[lang] || cTheme.name.en}</span>
                  {cStats.isGold ? (
                    <span className="text-xs text-[#D97706]" title="Gold Stamp">★</span>
                  ) : cStats.isCompleted ? (
                    <span className="text-xs text-[#16A34A]" title="Completed">✓</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Passport Page Content */}
          <div className="max-h-[68vh] overflow-y-auto p-4 sm:p-5 space-y-4">
            {/* Country Header Card */}
            <div className="flex items-center justify-between rounded-2xl border border-[#E8DAC8] bg-[#FBF7EE] p-3 shadow-xs">
              <div className="flex items-center gap-3">
                <span className="text-3xl sm:text-4xl">{theme.flagEmoji}</span>
                <div>
                  <h3 className="font-heading text-lg font-bold text-[#4A3220]">
                    {theme.name[lang] || theme.name.en}
                  </h3>
                  <p className="text-xs text-[#8C6D4F] font-medium">
                    {theme.chapterTitle[lang] || theme.chapterTitle.en}
                  </p>
                </div>
              </div>

              {/* Progress Summary Pill */}
              <div className="text-right">
                <div className="flex items-center gap-1 justify-end text-xs font-bold text-[#4A3220]">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  <span>{stats.totalStars} / 75</span>
                </div>
                <div className="text-[11px] text-[#8C6D4F]">
                  {stats.completedLevels} / 25 {t.level}
                </div>
              </div>
            </div>

            {/* Official Stamp Showcase */}
            <div className="relative rounded-2xl border-2 border-dashed border-[#DACAB5] bg-white/70 p-4 text-center">
              {stats.isGold ? (
                /* Gold Embassy Distinction Stamp */
                <div
                  key={`gold-stamp-${currentCountryId}`}
                  onClick={() => setStampSettled(true)}
                  className="mx-auto flex flex-col items-center justify-center p-2 cursor-pointer"
                >
                  <div
                    data-passport-stamp="gold"
                    style={{ ['--stamp-rot' as string]: '-4deg' }}
                    className={`relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-4 border-double border-[#D97706] bg-gradient-to-br from-[#FEF3C7] to-[#FDE68A] shadow-[0_0_20px_rgba(245,158,11,0.25)] rotate-[-4deg] ${
                      stampSettled ? '' : 'animate-passport-stamp'
                    }`}
                  >
                    <div className="absolute inset-1 rounded-full border border-dashed border-[#B45309]" />
                    <div className="text-center px-1">
                      <div className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-[#92400E]">
                        ★ {t.passport.distinctionStamp} ★
                      </div>
                      <div className="my-0.5 text-2xl">🏆</div>
                      <div className="text-[9px] font-black uppercase text-[#B45309]">
                        75 / 75 STARS
                      </div>
                      <div className="text-[8px] font-bold text-[#92400E]">
                        {theme.name[lang] || theme.name.en}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-bold text-[#B45309]">
                    {t.passport.distinctionSub}
                  </p>
                </div>
              ) : stats.isCompleted ? (
                /* Standard Ink Immigration Stamp */
                <div
                  key={`ink-stamp-${currentCountryId}`}
                  onClick={() => setStampSettled(true)}
                  className="mx-auto flex flex-col items-center justify-center p-2 cursor-pointer"
                >
                  <div
                    data-passport-stamp="official"
                    style={{ ['--stamp-rot' as string]: '3deg' }}
                    className={`relative flex h-28 w-28 sm:h-32 sm:w-32 items-center justify-center rounded-full border-3 border-solid border-[#2563EB] bg-[#EFF6FF] shadow-xs rotate-[3deg] ${
                      stampSettled ? '' : 'animate-passport-stamp'
                    }`}
                  >
                    <div className="absolute inset-1 rounded-full border border-dashed border-[#1D4ED8]" />
                    <div className="text-center px-1">
                      <div className="text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider text-[#1E40AF]">
                        {t.passport.officialStamp}
                      </div>
                      <div className="my-0.5 text-xl">🛂</div>
                      <div className="text-[9px] font-bold text-[#1D4ED8]">
                        ★ {stats.totalStars} / 75 STARS ★
                      </div>
                      <div className="text-[8px] font-semibold text-[#1E40AF]">
                        {theme.name[lang] || theme.name.en}
                      </div>
                    </div>
                  </div>
                  <p className="mt-2 text-xs font-semibold text-[#1D4ED8]">
                    {t.passport.officialSub}
                  </p>
                  <p className="text-[10px] text-[#8C6D4F]">
                    {t.passport.goldRequirement}
                  </p>
                </div>
              ) : stats.isLocked ? (
                /* Locked State */
                <div className="py-6 text-center">
                  <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#EFE8DF] text-[#A68F7B]">
                    <Lock className="h-7 w-7" />
                  </div>
                  <h4 className="font-heading text-sm font-bold text-[#8C6D4F]">
                    {t.passport.lockedStamp}
                  </h4>
                  <p className="mt-1 text-xs text-[#A8917D]">
                    {t.passport.lockedSub}
                  </p>
                </div>
              ) : (
                /* In Progress / Fresh State */
                <div className="py-5 text-center">
                  <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#FEF3C7] text-[#D97706]">
                    <Stamp className="h-7 w-7" />
                  </div>
                  <h4 className="font-heading text-sm font-bold text-[#92400E]">
                    {t.passport.inProgressStamp}
                  </h4>
                  <p className="mt-1 text-xs font-medium text-[#B45309]">
                    {stats.completedLevels === 0
                      ? (lang === 'vi'
                          ? 'Chưa có cấp độ nào hoàn thành • Bắt đầu giải để nhận tem!'
                          : 'No levels completed yet • Solve levels to earn your stamp!')
                      : t.passport.inProgressSub.replace('{done}', String(stats.completedLevels))}
                  </p>
                  <div className="mx-auto mt-2 h-2 w-48 rounded-full bg-[#E5D7C5] overflow-hidden">
                    <div
                      className="h-full bg-[#D97706] rounded-full transition-all"
                      style={{ width: `${Math.max(stats.completedLevels > 0 ? (stats.completedLevels / 25) * 100 : 4, 4)}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Native Breeds Showcase */}
            <div>
              <div className="mb-2.5 flex items-center justify-between">
                <h4 className="font-heading text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#63452B]">
                  {t.passport.nativeBreeds}
                </h4>
                {stats.isCompleted ? (
                  <span className="flex items-center gap-1 text-[11px] font-bold text-[#16A34A]">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    3 Breeds Unlocked
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-[11px] text-[#A8917D]">
                    <Lock className="h-3 w-3" />
                    Locked until completion
                  </span>
                )}
              </div>

              {/* 3 Breed Cards */}
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {speciesList.map((spec) => {
                  const breed = theme.breeds[spec];
                  const isUnlocked = stats.isCompleted;

                  return (
                    <div
                      key={spec}
                      className={`relative flex flex-col items-center rounded-2xl border p-2.5 text-center transition-all ${
                        isUnlocked
                          ? 'border-[#EADBC8] bg-white shadow-xs'
                          : 'border-[#E5D7C5] bg-[#F5ECE1]/60'
                      }`}
                    >
                      {/* Avatar / Portrait */}
                      <div className="relative mb-1.5 flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center">
                        {isUnlocked ? (
                          <img
                            src={breed.idleSprite}
                            alt={breed.name[lang] || breed.name.en}
                            className="h-full w-full object-contain drop-shadow-sm transition-transform hover:scale-105"
                          />
                        ) : (
                          <div className="relative flex h-full w-full items-center justify-center rounded-full bg-[#EAE0D3]">
                            <img
                              src={breed.idleSprite}
                              alt=""
                              className="h-full w-full object-contain opacity-20 filter grayscale"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-[#4A3220]/25 rounded-full">
                              <Lock className="h-5 w-5 text-white" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Name & Species */}
                      <div className="w-full">
                        <span className="inline-block rounded-md bg-[#F2E6D8] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#7C5A3E]">
                          {t.species[spec]}
                        </span>
                        <h5 className="mt-1 line-clamp-1 text-xs font-bold text-[#4A3220]">
                          {isUnlocked ? breed.name[lang] || breed.name.en : '???'}
                        </h5>
                        <p className="text-[10px] text-[#8C6D4F] line-clamp-1">
                          {isUnlocked ? (lang === 'vi' ? breed.nameEn : breed.nameVi) : t.passport.lockedBreed}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {!stats.isCompleted && (
                <p className="mt-2 text-center text-[11px] text-[#A8917D] italic">
                  {t.passport.unlockHint}
                </p>
              )}
            </div>
          </div>

          {/* Footer Controls: Prev / Next Page */}
          <div className="flex items-center justify-between border-t border-[#EADBC8] bg-[#F7EFE5] px-4 py-3">
            <button
              onClick={handlePrev}
              className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#5C3E25] border border-[#E5D7C5] shadow-xs hover:bg-[#FAF4EB] transition-colors"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>{lang === 'vi' ? 'Trang trước' : 'Previous'}</span>
            </button>

            {/* Dots */}
            <div className="flex items-center gap-1.5">
              {countryOrder.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActivePageIndex(i)}
                  className={`h-2 rounded-full transition-all ${
                    i === activePageIndex ? 'w-5 bg-[#5C3E25]' : 'w-2 bg-[#D9C4A5]'
                  }`}
                  aria-label={`Page ${i + 1}`}
                />
              ))}
            </div>

            <button
              onClick={handleNext}
              className="flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#5C3E25] border border-[#E5D7C5] shadow-xs hover:bg-[#FAF4EB] transition-colors"
            >
              <span>{lang === 'vi' ? 'Trang sau' : 'Next'}</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

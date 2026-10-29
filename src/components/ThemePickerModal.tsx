/**
 * Country Theme Selector Modal & Drawer for Pawsport.
 * Allows instant switching between United Kingdom, United States, Japan, and Vietnam.
 * Displays each country's 3D breed avatars, inline SVG treat, chapter scenery, and region palette.
 * Persists selection immediately to localStorage.
 */

import React from 'react';
import { X, Check, Globe } from 'lucide-react';
import { useTheme, ThemeId, Theme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';
import { feedback } from '../utils/haptics.ts';

interface ThemePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ThemePickerModal: React.FC<ThemePickerModalProps> = ({ isOpen, onClose }) => {
  const { themeId, setThemeId, themeList } = useTheme();
  const { lang } = useLanguage();

  if (!isOpen) return null;

  const handleSelectTheme = (id: ThemeId) => {
    feedback.playTap();
    setThemeId(id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/65 p-4 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col rounded-[2rem] border-3 border-[#EFE5DB] bg-[#FFFDF9] shadow-[0_20px_50px_rgba(74,46,24,0.3)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EFE5DB] px-6 py-4 bg-[#FFF9F3]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFE4E8] text-[#C2185B]">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-heading text-lg font-extrabold text-[#2C3E50]">
                {lang === 'vi' ? 'Chọn Chủ Đề Quốc Gia' : 'Choose Country Theme'}
              </h2>
              <p className="text-[11px] font-medium opacity-70 text-[#2C3E50]">
                {lang === 'vi'
                  ? 'Thay đổi giống thú cưng, đồ ăn vặt & phong cảnh'
                  : '3D pet breeds, treats & country landscapes'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EFE5DB]/60 text-[#5D4037] hover:bg-[#EFE5DB] transition-colors"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Theme List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 max-h-[calc(90vh-140px)]">
          {themeList.map((item: Theme) => {
            const isSelected =
              item.id === themeId ||
              (item.id === 'japan' && themeId === 'jp') ||
              (item.id === 'vietnam' && themeId === 'vn') ||
              (item.id === 'france' && themeId === 'fr') ||
              (item.id === 'germany' && themeId === 'de') ||
              (item.id === 'south-korea' && themeId === 'kr') ||
              (item.id === 'thailand' && themeId === 'th');

            return (
              <div
                key={item.id}
                onClick={() => handleSelectTheme(item.id)}
                className={`group relative cursor-pointer rounded-2xl border-2 p-3.5 transition-all duration-200 ${
                  isSelected
                    ? 'border-[#2E7D32] bg-[#F1F8F1] shadow-md scale-[1.01]'
                    : 'border-[#EFE5DB] bg-white hover:border-[#BCAAA4] hover:bg-[#FFFCF8]'
                }`}
              >
                {/* Active checkmark */}
                {isSelected && (
                  <span className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-full bg-[#2E7D32] text-white shadow-xs">
                    <Check className="h-3.5 w-3.5 stroke-[3]" />
                  </span>
                )}

                {/* Country Name & Treat Badge */}
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="text-2xl filter drop-shadow-xs">{item.flagEmoji}</span>
                  <div>
                    <h3 className="font-heading text-base font-extrabold text-[#1E293B] leading-tight">
                      {item.name[lang] || item.name.en}
                    </h3>
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8D6E63] mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        {item.treatSvg ? (
                          <div className="w-4 h-4 flex items-center justify-center">
                            {item.treatSvg({ className: 'w-full h-full' })}
                          </div>
                        ) : (
                          <span>{item.treatIcon}</span>
                        )}
                        <span>{item.treatName[lang] || item.treatName.en}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* 3D Breeds Preview (Cat, Dog, Rabbit) */}
                <div className="grid grid-cols-3 gap-2 py-1.5 px-2 rounded-xl bg-[#FAF6F0] border border-[#EFE5DB]/70 mb-2.5">
                  {/* Cat */}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 flex items-center justify-center drop-shadow-xs">
                      <img
                        src={item.breeds.cat.idleSprite}
                        alt={item.breeds.cat.nameEn}
                        className="w-full h-full object-contain filter drop-shadow-xs transition-transform group-hover:scale-105"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[#4A3E39] truncate w-full mt-0.5">
                      {item.breeds.cat.name[lang] || item.breeds.cat.nameEn}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-[#9C8B80] font-semibold">
                      {lang === 'vi' ? 'Mèo' : 'Cat'}
                    </span>
                  </div>

                  {/* Dog */}
                  <div className="flex flex-col items-center text-center border-x border-[#EFE5DB]/80 px-1">
                    <div className="w-12 h-12 flex items-center justify-center drop-shadow-xs">
                      <img
                        src={item.breeds.dog.idleSprite}
                        alt={item.breeds.dog.nameEn}
                        className="w-full h-full object-contain filter drop-shadow-xs transition-transform group-hover:scale-105"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[#4A3E39] truncate w-full mt-0.5">
                      {item.breeds.dog.name[lang] || item.breeds.dog.nameEn}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-[#9C8B80] font-semibold">
                      {lang === 'vi' ? 'Chó' : 'Dog'}
                    </span>
                  </div>

                  {/* Rabbit */}
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 flex items-center justify-center drop-shadow-xs">
                      <img
                        src={item.breeds.rabbit.idleSprite}
                        alt={item.breeds.rabbit.nameEn}
                        className="w-full h-full object-contain filter drop-shadow-xs transition-transform group-hover:scale-105"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-[#4A3E39] truncate w-full mt-0.5">
                      {item.breeds.rabbit.name[lang] || item.breeds.rabbit.nameEn}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-[#9C8B80] font-semibold">
                      {lang === 'vi' ? 'Thỏ' : 'Rabbit'}
                    </span>
                  </div>
                </div>

                {/* Country Scenery Preview Stripe & 9 Region Color Swatches */}
                <div className="flex items-center justify-between text-[11px] opacity-75">
                  <span className="truncate max-w-[200px] text-[10.5px] italic text-[#6B5D54]">
                    {item.chapterTitle[lang] || item.chapterTitle.en}
                  </span>
                  <div className="flex items-center gap-0.5">
                    {item.palette.regions.slice(0, 5).map((color, idx) => (
                      <span
                        key={idx}
                        className="w-2.5 h-2.5 rounded-full border border-black/10 shadow-2xs"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Done button */}
        <div className="border-t border-[#EFE5DB] p-4 bg-[#FFF9F3]">
          <button
            onClick={onClose}
            className="btn-kawaii w-full py-2.5 rounded-xl bg-[#2E7D32] text-white font-bold text-sm shadow-md flex items-center justify-center gap-1.5"
          >
            <Check className="h-4 w-4" />
            <span>{lang === 'vi' ? 'Áp dụng chủ đề' : 'Apply Theme'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Menu and Level Select modal for Pawsport with pastel kawaii styling.
 * Displays all 100 Campaign Levels, game audio / haptics settings, language toggle,
 * and comprehensive three-species rules explanations.
 */

import React, { useState } from 'react';
import {
  X,
  Star,
  Code2,
  Volume2,
  VolumeX,
  Vibrate,
  Globe,
  ChevronRight,
  RotateCcw,
  BookOpen,
  Calendar,
  MapPin,
  Trash2,
} from 'lucide-react';
import {
  CAMPAIGN_LEVELS,
  TOTAL_LEVELS,
  getLevelStatsMap,
  GameSettings,
  resetAllProgress,
} from '../data/levelStore.ts';
import { feedback } from '../utils/haptics.ts';
import { Pet } from './Pet.tsx';
import { useTheme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';
import { ResetConfirmModal } from './ResetConfirmModal.tsx';

interface MenuModalProps {
  currentLevelId: number;
  settings: GameSettings;
  onSelectLevel: (levelId: number) => void;
  onUpdateSettings: (settings: GameSettings) => void;
  onClose: () => void;
  onOpenPassport?: () => void;
  onOpenDaily?: () => void;
  onBackToMap?: () => void;
  onResetProgress?: () => void;
}

export const MenuModal: React.FC<MenuModalProps> = ({
  currentLevelId,
  settings,
  onSelectLevel,
  onUpdateSettings,
  onClose,
  onOpenPassport,
  onOpenDaily,
  onBackToMap,
  onResetProgress,
}) => {
  const { theme, themeId, setThemeId, themeList } = useTheme();
  const { t, lang, setLang } = useLanguage();
  const [tab, setTab] = useState<'levels' | 'settings' | 'rules'>('levels');
  const levelStats = getLevelStatsMap();
  const [soundOn, setSoundOn] = useState<boolean>(() => feedback.soundEnabled);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    feedback.setSoundEnabled(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/65 p-4 backdrop-blur-xs">
      <div
        className="flex max-h-[90vh] w-full max-w-md flex-col rounded-[2rem] border-3 border-[#EFE5DB] shadow-[0_20px_50px_rgba(74,46,24,0.3)] overflow-hidden"
        style={{
          backgroundColor: theme.palette.card,
          color: theme.palette.text,
        }}
      >
        {/* Header with Tabs */}
        <div className="border-b-2 border-[#EFE5DB] p-4 bg-white/50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9">
                <Pet species="rabbit" state="idle" className="w-full h-full" />
              </div>
              <div>
                <span className="font-heading text-xl font-extrabold block leading-none">
                  Pawsport
                </span>
                <span className="text-[10px] opacity-75 font-medium">
                  {t.sanctuarySubtitle} • {theme.name[lang] || theme.name.en}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-2xl p-2 opacity-75 hover:opacity-100 hover:bg-[#EFE5DB] transition-all"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex rounded-2xl bg-[#EFE8E1] p-1 text-xs font-bold font-heading">
            <button
              onClick={() => setTab('levels')}
              className={`flex-1 rounded-xl py-2 transition-all ${
                tab === 'levels'
                  ? 'bg-white shadow-xs'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {t.menu.levelsTab}
            </button>
            <button
              onClick={() => setTab('settings')}
              className={`flex-1 rounded-xl py-2 transition-all ${
                tab === 'settings'
                  ? 'bg-white shadow-xs'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {t.menu.settingsTab}
            </button>
            <button
              onClick={() => setTab('rules')}
              className={`flex-1 rounded-xl py-2 transition-all ${
                tab === 'rules'
                  ? 'bg-white shadow-xs'
                  : 'opacity-70 hover:opacity-100'
              }`}
            >
              {t.menu.rulesTab}
            </button>
          </div>
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'levels' && (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs opacity-75">
                <span className="font-semibold">
                  {t.menu.levelsTab} (1–{TOTAL_LEVELS})
                </span>
                <span>{t.menu.selectToPlay}</span>
              </div>

              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {CAMPAIGN_LEVELS.map((lvl) => {
                  const stat = levelStats[lvl.id];
                  const isCurrent = lvl.id === currentLevelId;
                  const isCompleted = !!stat?.completed;

                  return (
                    <button
                      key={lvl.id}
                      onClick={() => {
                        onSelectLevel(lvl.id);
                        onClose();
                      }}
                      className={`relative flex flex-col items-center justify-center rounded-2xl p-2.5 transition-all active:scale-95 border-2 ${
                        isCurrent
                          ? 'border-[#FFE082] bg-[#FFF8E1] ring-2 ring-[#FFD54F]'
                          : isCompleted
                          ? 'border-[#B7E4C7] bg-[#E8F8EE] text-[#1B5E20] hover:bg-[#D8F3DC]'
                          : 'border-[#EFE5DB] bg-[#FAF5EE] hover:bg-[#F3EBE0]'
                      }`}
                    >
                      <span className="font-heading text-sm font-extrabold">{lvl.id}</span>
                      <span className="text-[10px] opacity-70 font-mono">
                        {lvl.size}×{lvl.size}
                      </span>

                      {/* Stars */}
                      <div className="mt-1 flex items-center gap-0.5">
                        {[1, 2, 3].map((starIdx) => (
                          <Star
                            key={starIdx}
                            className={`h-2.5 w-2.5 ${
                              stat?.stars && starIdx <= stat.stars
                                ? 'fill-[#FFA000] text-[#FFA000]'
                                : 'text-[#D7CCC8]'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'settings' && (
            <div className="space-y-3.5 text-xs">
              {/* Country Theme Selector */}
              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#FFE4E8] flex items-center justify-center text-[#C2185B]">
                      <Globe className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="block font-heading font-bold text-sm">
                        {t.menu.themeSelector}
                      </span>
                      <span className="opacity-75 text-[11px]">
                        {t.menu.themeSubtitle}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  {themeList.map((th) => {
                    const isCur =
                      th.id === themeId ||
                      (th.id === 'japan' && themeId === 'jp') ||
                      (th.id === 'vietnam' && themeId === 'vn') ||
                      (th.id === 'france' && themeId === 'fr') ||
                      (th.id === 'germany' && themeId === 'de') ||
                      (th.id === 'south-korea' && themeId === 'kr') ||
                      (th.id === 'thailand' && themeId === 'th');

                    return (
                      <button
                        key={th.id}
                        type="button"
                        onClick={() => {
                          feedback.playTap();
                          setThemeId(th.id);
                        }}
                        className={`flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
                          isCur
                            ? 'border-[#2E7D32] bg-[#E8F5E9] shadow-xs ring-1 ring-[#2E7D32]'
                            : 'border-[#EFE5DB] bg-white hover:bg-[#FDFBF9]'
                        }`}
                      >
                        <span className="text-xl filter drop-shadow-xs">{th.flagEmoji}</span>
                        <div className="truncate flex-1">
                          <span className="block font-heading text-xs font-bold truncate text-[#1E293B]">
                            {th.name[lang] || th.name.en}
                          </span>
                          <span className="block text-[10px] text-[#64748B] truncate">
                            {th.treatName[lang] || th.treatName.en}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language Switcher */}
              <div className="flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#E0F2FE] flex items-center justify-center text-[#0284C7]">
                    <Globe className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block font-heading font-bold text-sm">
                      {t.menu.language}
                    </span>
                    <span className="opacity-75 text-[11px]">
                      English / Tiếng Việt
                    </span>
                  </div>
                </div>
                <div className="flex rounded-xl bg-[#EFE8E1] p-0.5 text-xs font-bold">
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      lang === 'en' ? 'bg-white shadow-xs text-slate-800' : 'opacity-60'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    onClick={() => setLang('vi')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      lang === 'vi' ? 'bg-white shadow-xs text-slate-800' : 'opacity-60'
                    }`}
                  >
                    VI
                  </button>
                </div>
              </div>

              {/* Soft Wooden Audio Setting (Off by default) */}
              <div className="flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FFF1C5] flex items-center justify-center text-[#F57F17]">
                    {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                  </div>
                  <div>
                    <span className="block font-heading font-bold text-sm">
                      {t.menu.woodenAudio}
                    </span>
                    <span className="opacity-75 text-[11px]">
                      {t.menu.woodenAudioDesc}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={toggleSound}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    soundOn ? 'bg-[#FFB74D]' : 'bg-[#D7CCC8]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
                      soundOn ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Auto Mark X Setting */}
              <div className="flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <div>
                  <span className="block font-heading font-bold text-sm">
                    {t.menu.autoMarkX}
                  </span>
                  <span className="opacity-75 text-[11px]">
                    {t.menu.autoMarkXDesc}
                  </span>
                </div>
                <button
                  type="button"
                  aria-label={t.menu.autoMarkX}
                  onClick={() =>
                    onUpdateSettings({
                      ...settings,
                      autoMarkX: !settings.autoMarkX,
                    })
                  }
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    settings.autoMarkX ? 'bg-[#81C784]' : 'bg-[#D7CCC8]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
                      settings.autoMarkX ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Haptic Vibration */}
              <div className="flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#FFE4E8] flex items-center justify-center text-[#C2185B]">
                    <Vibrate className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="block font-heading font-bold text-sm">
                      {t.menu.haptics}
                    </span>
                    <span className="opacity-75 text-[11px]">
                      {t.menu.hapticsDesc}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = !settings.haptics;
                    feedback.hapticsEnabled = next;
                    onUpdateSettings({ ...settings, haptics: next });
                  }}
                  className={`relative h-6 w-11 rounded-full transition-colors ${
                    settings.haptics ? 'bg-[#FF80AB]' : 'bg-[#D7CCC8]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
                      settings.haptics ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Navigation Shortcuts */}
              <div className="pt-2 space-y-2">
                {onBackToMap && (
                  <button
                    onClick={() => {
                      onClose();
                      onBackToMap();
                    }}
                    className="w-full flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/80 p-3 hover:bg-white transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <MapPin className="h-4 w-4 text-emerald-600" />
                      <div>
                        <span className="block font-heading font-bold text-xs">
                          {t.backToMap}
                        </span>
                        <span className="text-[11px] opacity-75">
                          {lang === 'vi' ? 'Xem các trạm dừng và dấu mộc' : 'View country stops & stamps'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 opacity-75" />
                  </button>
                )}

                {onOpenPassport && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenPassport();
                    }}
                    className="w-full flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/80 p-3 hover:bg-white transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="h-4 w-4 text-purple-600" />
                      <div>
                        <span className="block font-heading font-bold text-xs">
                          {t.menu.passportBtn}
                        </span>
                        <span className="text-[11px] opacity-75">
                          {t.passport.subtitle}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 opacity-75" />
                  </button>
                )}

                {onOpenDaily && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenDaily();
                    }}
                    className="w-full flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/80 p-3 hover:bg-white transition-colors text-left"
                  >
                    <div className="flex items-center gap-2.5">
                      <Calendar className="h-4 w-4 text-amber-600" />
                      <div>
                        <span className="block font-heading font-bold text-xs">
                          {t.menu.dailyBtn}
                        </span>
                        <span className="text-[11px] opacity-75">
                          {lang === 'vi' ? 'Thử thách 7x7 mỗi ngày' : 'Today’s 7x7 challenge'}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 opacity-75" />
                  </button>
                )}

                {/* Developer Workbench Link */}
                <a
                  href="#/dev"
                  onClick={onClose}
                  className="flex items-center justify-between rounded-2xl border-2 border-[#EFE5DB] bg-white/80 p-3 hover:bg-white transition-colors"
                >
                  <div className="flex items-center gap-2.5">
                    <Code2 className="h-4 w-4 text-[#FFB74D]" />
                    <div>
                      <span className="block font-heading font-bold text-xs">
                        {t.menu.devWorkbench}
                      </span>
                      <span className="text-[11px] opacity-75">
                        {t.menu.devDesc}
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 opacity-75" />
                </a>

                {/* Reset Progress Button */}
                <div className="pt-2">
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl border-2 border-red-200 bg-red-50/80 p-3 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                    <span>{t.menu.resetBtn}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {tab === 'rules' && (
            <div className="space-y-3 text-xs leading-relaxed opacity-90">
              <div className="rounded-2xl border-2 border-amber-400 bg-amber-50 p-3.5 text-amber-950">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-amber-900">
                  <span>👆</span> {lang === 'vi' ? 'Cách điều khiển' : 'Controls'}
                </h3>
                <p className="font-bold">
                  {lang === 'vi'
                    ? 'Chạm 2 lần vào ô để đặt thú cưng. Chạm 1 lần để đánh dấu X.'
                    : 'Double-tap a cell to place a pet. Single tap marks X.'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-slate-800">
                  <span>🐾</span> {lang === 'vi' ? '1. Luật cơ bản' : '1. Core Rule'}
                </h3>
                <p>
                  {lang === 'vi'
                    ? 'Mỗi hàng, mỗi cột và mỗi vùng màu có chính xác đúng một thú cưng theo loài của vùng.'
                    : 'Place exactly one pet in every row, column, and color region according to that region’s species.'}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-rose-800">
                  <span>🐱</span> {lang === 'vi' ? '2. Luật Mèo Cưng' : '2. Cat Rule'}
                </h3>
                <p>
                  {t.intro.level1Detail}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-emerald-800">
                  <span>🐶</span> {lang === 'vi' ? '3. Luật Chó Con' : '3. Dog Rule'}
                </h3>
                <p>
                  {t.intro.level11Detail}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-purple-800">
                  <span>🐰</span> {lang === 'vi' ? '4. Luật Thỏ Nhảy' : '4. Rabbit Rule'}
                </h3>
                <p>
                  {t.intro.level19Detail}
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#EFE5DB] bg-white/60 p-3.5">
                <h3 className="font-heading font-bold text-sm mb-1 flex items-center gap-1.5 text-amber-800">
                  <span>💡</span> {lang === 'vi' ? '5. Trợ giúp "Tại sao"' : '5. "Why" Helper'}
                </h3>
                <p>
                  {lang === 'vi'
                    ? 'Nhấn giữ ô trống trong 600ms để sáng các ô bị chặn bởi loài thú cưng đó. Miễn phí và không tốn lượt!'
                    : 'Press & hold an empty cell for 600ms to softly preview all cells blocked by that species. Completely free!'}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reset Confirmation Dialog */}
      <ResetConfirmModal
        isOpen={showResetConfirm}
        onConfirm={() => {
          resetAllProgress();
          setShowResetConfirm(false);
          if (onResetProgress) onResetProgress();
          onClose();
        }}
        onCancel={() => setShowResetConfirm(false)}
      />
    </div>
  );
};

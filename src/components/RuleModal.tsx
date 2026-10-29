/**
 * Rule Introduction & Tutorial Modal with animated mini-board demos.
 * Triggered automatically on Level 1 (Cats), Level 11 (Dogs), Level 19 (Rabbits).
 * Skippable, stores view state in localStorage, and re-openable anytime from "Rules" button.
 */

import React, { useState, useEffect } from 'react';
import { X, Sparkles, BookOpen, ChevronRight } from 'lucide-react';
import { Pet } from './Pet.tsx';
import { PetSpecies, useTheme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';

export type RuleTopic = 'cats' | 'dogs' | 'rabbits';

interface RuleModalProps {
  isOpen: boolean;
  topic?: RuleTopic;
  onClose: () => void;
  isFirstTimeIntro?: boolean;
}

// Reusable 3D Liquid Glass Tile for Tutorial Demo Boards
const DemoGlassCell: React.FC<{
  bg: string;
  children?: React.ReactNode;
}> = ({ bg, children }) => {
  return (
    <div
      className="relative flex items-center justify-center aspect-square rounded-xl select-none overflow-hidden transition-all duration-200"
      style={{
        backgroundColor: bg,
        boxShadow:
          'inset 0 1.5px 0.5px rgba(255, 255, 255, 0.8), inset 0 3px 5px rgba(255, 255, 255, 0.3), inset 0 -3px 5px rgba(0, 0, 0, 0.45), 0 3.5px 6px -1px rgba(0, 0, 0, 0.35), 0 2px 3px rgba(0, 0, 0, 0.2)',
        border: '1px solid rgba(255, 255, 255, 0.25)',
      }}
    >
      {/* Liquid Glass Translucent Surface Layer */}
      <div
        className="absolute inset-0 rounded-[inherit] pointer-events-none z-2"
        style={{
          background:
            'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.06) 40%, rgba(0, 0, 0, 0.05) 65%, rgba(0, 0, 0, 0.25) 100%)',
        }}
        aria-hidden="true"
      />

      {/* Bright Specular Highlight Streak (iOS Liquid Glass Arc) */}
      <div
        className="absolute top-0.5 inset-x-1 h-[44%] rounded-t-[inherit] pointer-events-none z-5 overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="w-full h-full"
          style={{
            background:
              'linear-gradient(180deg, rgba(255, 255, 255, 0.75) 0%, rgba(255, 255, 255, 0.35) 45%, rgba(255, 255, 255, 0.0) 90%)',
            clipPath: 'ellipse(72% 85% at 50% 0%)',
          }}
        />
      </div>

      {/* Top Edge Specular Rim Glint */}
      <div
        className="absolute top-0 inset-x-1.5 h-[1px] bg-gradient-to-r from-transparent via-white/85 to-transparent pointer-events-none z-6"
        aria-hidden="true"
      />

      {/* Subtle Bottom Caustic Bounce Light */}
      <div
        className="absolute bottom-0.5 inset-x-1.5 h-[20%] rounded-b-[inherit] pointer-events-none z-4 opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at 50% 100%, rgba(255, 255, 255, 0.5) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      {/* Cell Content (Pet, X, Bone, Indicator) */}
      <div className="relative z-10 w-full h-full flex items-center justify-center">
        {children}
      </div>
    </div>
  );
};

export const RuleModal: React.FC<RuleModalProps> = ({
  isOpen,
  topic = 'cats',
  onClose,
  isFirstTimeIntro = false,
}) => {
  const { theme } = useTheme();
  const { t, lang } = useLanguage();
  const [activeTab, setActiveTab] = useState<RuleTopic>(topic);
  const [animTick, setAnimTick] = useState<number>(0);

  // Sync activeTab when topic changes
  useEffect(() => {
    setActiveTab(topic);
  }, [topic]);

  // Animation ticker for 3-second looping visual demos
  useEffect(() => {
    if (!isOpen) return;
    const interval = setInterval(() => {
      setAnimTick((prev) => (prev + 1) % 6);
    }, 600);
    return () => clearInterval(interval);
  }, [isOpen]);

  if (!isOpen) return null;

  const activeSpecies: PetSpecies =
    activeTab === 'cats' ? 'cat' : activeTab === 'dogs' ? 'dog' : 'rabbit';
  const currentBreed = theme.breeds[activeSpecies];

  // Mini Board 1: Cats Demo (4×4) with Liquid Glass 3D Tiles
  // Cat in cell (1, 1). Highlight row 1, col 1, and 8 surrounding cells.
  const renderCatDemo = () => {
    const catPos: [number, number] = [1, 1];
    const isAdjacencyPhase = animTick >= 2;
    const catBreed = theme.breeds.cat;

    return (
      <div className="flex flex-col items-center">
        <div
          className="grid grid-cols-4 gap-1 p-2 rounded-2xl border border-black/20 shadow-inner bg-[#1A120B]/18 dark:bg-black/45"
          style={{ width: '220px', height: '220px' }}
        >
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((_, c) => {
              const isCat = r === catPos[0] && c === catPos[1];
              const isNeighbor =
                !isCat && Math.abs(r - catPos[0]) <= 1 && Math.abs(c - catPos[1]) <= 1;
              const isRowCol = (r === catPos[0] || c === catPos[1]) && !isCat;

              let bg = '#1D4ED8'; // Deep blue liquid glass

              if (isCat) {
                bg = '#BE123C'; // Ruby red liquid glass for cat cell
              } else if (isAdjacencyPhase && isNeighbor) {
                bg = '#881337'; // Dark ruby red for blocked personal space
              } else if (!isAdjacencyPhase && isRowCol) {
                bg = '#D97706'; // Golden amber for row/col highlight
              }

              return (
                <DemoGlassCell key={`${r}-${c}`} bg={bg}>
                  {isCat && (
                    <div className="w-[78%] h-[78%] flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                      <img
                        src={catBreed.sprites.idle}
                        alt={catBreed.name[lang] || catBreed.nameEn}
                        className="w-full h-full object-contain select-none pointer-events-none"
                      />
                    </div>
                  )}
                  {isAdjacencyPhase && isNeighbor && (
                    <span className="text-sm font-black text-white filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)] select-none animate-pulse">
                      ✕
                    </span>
                  )}
                  {!isAdjacencyPhase && isRowCol && !isNeighbor && (
                    <span className="text-sm font-black text-white filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] opacity-90">
                      ★
                    </span>
                  )}
                </DemoGlassCell>
              );
            })
          )}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-slate-700 dark:text-slate-200">
          {isAdjacencyPhase
            ? (lang === 'vi'
                ? '✕ Không ai được chạm vào mèo (kể cả góc chéo)!'
                : '✕ Nobody can touch a cat, not even diagonally!')
            : (lang === 'vi'
                ? '★ Đúng 1 thú cưng trên mỗi hàng, cột & vùng màu'
                : '★ Exactly 1 pet per row, column & color region')}
        </p>
      </div>
    );
  };

  // Mini Board 2: Dogs Demo (4×4) with Liquid Glass 3D Tiles
  // Bone at (1, 2). Dog hops adjacent to bone: (1, 1), (0, 2), (2, 2), (1, 3).
  const renderDogDemo = () => {
    const bonePos: [number, number] = [1, 2];
    const orthoNeighbors = [
      [1, 1], // left
      [0, 2], // top
      [2, 2], // bottom
      [1, 3], // right
    ];
    const activeDogPos = orthoNeighbors[animTick % orthoNeighbors.length];
    const dogBreed = theme.breeds.dog;

    return (
      <div className="flex flex-col items-center">
        <div
          className="grid grid-cols-4 gap-1 p-2 rounded-2xl border border-black/20 shadow-inner bg-[#1A120B]/18 dark:bg-black/45"
          style={{ width: '220px', height: '220px' }}
        >
          {Array.from({ length: 4 }).map((_, r) =>
            Array.from({ length: 4 }).map((_, c) => {
              const isBone = r === bonePos[0] && c === bonePos[1];
              const isDog = r === activeDogPos[0] && c === activeDogPos[1];
              const isOrthogonal = orthoNeighbors.some(([or, oc]) => or === r && oc === c);

              let bg = '#1D4ED8'; // Base blue glass

              if (isBone) {
                bg = '#334155'; // Frosted slate glass for bone
              } else if (isDog) {
                bg = '#047857'; // Lush emerald green glass for dog
              } else if (isOrthogonal) {
                bg = '#D97706'; // Golden amber glass for adjacent valid spots
              }

              return (
                <DemoGlassCell key={`${r}-${c}`} bg={bg}>
                  {isBone && (
                    <div className="flex items-center justify-center p-1">
                      {theme.treatSvg ? (
                        <div className="w-6 h-6 flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                          {theme.treatSvg({ className: 'w-full h-full' })}
                        </div>
                      ) : (
                        <span className="text-lg filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)] select-none animate-pulse">
                          {theme.treatIcon || '🦴'}
                        </span>
                      )}
                    </div>
                  )}
                  {isDog && (
                    <div className="w-[78%] h-[78%] flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                      <img
                        src={dogBreed.sprites.idle}
                        alt={dogBreed.name[lang] || dogBreed.nameEn}
                        className="w-full h-full object-contain select-none pointer-events-none"
                      />
                    </div>
                  )}
                  {!isDog && isOrthogonal && (
                    <span className="text-xs font-bold text-white filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)] opacity-90">
                      🐾
                    </span>
                  )}
                </DemoGlassCell>
              );
            })
          )}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-emerald-800 dark:text-emerald-300">
          {lang === 'vi'
            ? '🦴 Chú chó phải ngồi ngay cạnh ít nhất 1 khúc xương!'
            : '🦴 A dog must sit right next to a bone (up, down, left, right)!'}
        </p>
      </div>
    );
  };

  // Mini Board 3: Rabbits Demo (5×5) with Liquid Glass 3D Tiles
  // Rabbit in center (2, 2). Knight hops (1×2, 2×1) light up with golden star hops.
  const renderRabbitDemo = () => {
    const rabbitPos: [number, number] = [2, 2];
    const knightMoves = [
      [0, 1], [0, 3],
      [1, 0], [1, 4],
      [3, 0], [3, 4],
      [4, 1], [4, 3],
    ];

    const currentKnightIndex = animTick % knightMoves.length;
    const activeHop = knightMoves[currentKnightIndex];
    const rabbitBreed = theme.breeds.rabbit;

    return (
      <div className="flex flex-col items-center">
        <div
          className="grid grid-cols-5 gap-1 p-2 rounded-2xl border border-black/20 shadow-inner bg-[#1A120B]/18 dark:bg-black/45"
          style={{ width: '220px', height: '220px' }}
        >
          {Array.from({ length: 5 }).map((_, r) =>
            Array.from({ length: 5 }).map((_, c) => {
              const isRabbit = r === rabbitPos[0] && c === rabbitPos[1];
              const isKnightCell = knightMoves.some(([kr, kc]) => kr === r && kc === c);
              const isCurrentHop = r === activeHop[0] && c === activeHop[1];

              let bg = '#1D4ED8'; // Base blue glass

              if (isRabbit) {
                bg = '#7C3AED'; // Royal purple glass for rabbit
              } else if (isCurrentHop) {
                bg = '#D97706'; // Golden amber glass for active knight hop
              } else if (isKnightCell) {
                bg = '#581C87'; // Deep purple glass for L-hop zone
              }

              return (
                <DemoGlassCell key={`${r}-${c}`} bg={bg}>
                  {isRabbit && (
                    <div className="w-[78%] h-[78%] flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.45)]">
                      <img
                        src={rabbitBreed.sprites.idle}
                        alt={rabbitBreed.name[lang] || rabbitBreed.nameEn}
                        className="w-full h-full object-contain select-none pointer-events-none"
                      />
                    </div>
                  )}
                  {isCurrentHop && (
                    <span className="text-xs font-bold text-white filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)] animate-bounce select-none">
                      🥕
                    </span>
                  )}
                  {!isCurrentHop && isKnightCell && (
                    <span className="text-[11px] font-black text-white filter drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)] opacity-90 select-none">
                      ✕
                    </span>
                  )}
                </DemoGlassCell>
              );
            })
          )}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-purple-900 dark:text-purple-300">
          {lang === 'vi'
            ? '🥕 Không ai được ngồi cách thỏ một bước nhảy chữ L!'
            : '🥕 Nobody can sit one L-shaped hop away from a rabbit!'}
        </p>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D1B16]/65 p-4 backdrop-blur-xs">
      <div
        className="flex max-h-[90vh] w-full max-w-sm flex-col rounded-3xl border-3 border-[#EFE5DB] shadow-2xl overflow-hidden transition-all"
        style={{
          backgroundColor: theme.palette.card,
          color: theme.palette.text,
        }}
      >
        {/* Header */}
        <div className="p-4 border-b-2 border-[#EFE5DB] bg-white/50">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                <BookOpen className="w-4 h-4" />
              </div>
              <h2 className="font-heading font-extrabold text-lg">
                {activeTab === 'cats' && t.intro.level1Title}
                {activeTab === 'dogs' && t.intro.level11Title}
                {activeTab === 'rabbits' && t.intro.level19Title}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl p-1.5 opacity-75 hover:opacity-100 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Species tabs */}
          <div className="flex rounded-2xl bg-[#EFE8E1] p-1 text-xs font-bold font-heading">
            <button
              onClick={() => setActiveTab('cats')}
              className={`flex-1 rounded-xl py-1.5 transition-all flex items-center justify-center gap-1 ${
                activeTab === 'cats' ? 'bg-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <span>🐱</span> {t.intro.catTab}
            </button>
            <button
              onClick={() => setActiveTab('dogs')}
              className={`flex-1 rounded-xl py-1.5 transition-all flex items-center justify-center gap-1 ${
                activeTab === 'dogs' ? 'bg-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <span>🐶</span> {t.intro.dogTab}
            </button>
            <button
              onClick={() => setActiveTab('rabbits')}
              className={`flex-1 rounded-xl py-1.5 transition-all flex items-center justify-center gap-1 ${
                activeTab === 'rabbits' ? 'bg-white shadow-xs' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <span>🐰</span> {t.intro.rabbitTab}
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-4 flex-1 overflow-y-auto flex flex-col items-center">
          {/* Featured Breed Portrait Card for Current Theme */}
          <div className="w-full flex items-center gap-3 bg-white/85 dark:bg-slate-800/85 rounded-2xl p-2.5 mb-3 border border-[#EFE5DB] shadow-xs">
            <div className="relative w-14 h-14 shrink-0 flex items-center justify-center rounded-2xl bg-amber-50/80 dark:bg-slate-700/80 shadow-xs border border-black/5 p-1">
              <img
                src={currentBreed.sprites.idle}
                alt={currentBreed.name[lang] || currentBreed.nameEn}
                className="w-full h-full object-contain filter drop-shadow-md transition-transform hover:scale-105"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className="text-sm">{theme.flag}</span>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-400">
                  {theme.name[lang] || theme.name.en} • {activeSpecies.toUpperCase()}
                </span>
              </div>
              <h3 className="font-heading font-black text-sm text-slate-800 dark:text-slate-100 truncate">
                {currentBreed.name[lang] || currentBreed.nameEn}
              </h3>
            </div>
          </div>

          {/* Animated 3-second interactive demo with Liquid Glass 3D Tiles */}
          <div className="mb-3">
            {activeTab === 'cats' && renderCatDemo()}
            {activeTab === 'dogs' && renderDogDemo()}
            {activeTab === 'rabbits' && renderRabbitDemo()}
          </div>

          {/* Controls Callout */}
          <div className="w-full mb-2.5 rounded-2xl border-2 border-amber-400 bg-amber-50/95 p-3 text-xs text-amber-950 flex items-center gap-2.5 shadow-xs">
            <span className="text-lg shrink-0 select-none">👆</span>
            <p className="font-bold leading-snug">
              {lang === 'vi'
                ? 'Chạm 2 lần vào ô để đặt thú cưng. Chạm 1 lần để đánh dấu X.'
                : 'Double-tap a cell to place a pet. Single tap marks X.'}
            </p>
          </div>

          {/* Rule Description Card */}
          <div className="w-full rounded-2xl border-2 border-[#EFE5DB] bg-white/70 p-3.5 space-y-2 text-xs">
            {activeTab === 'cats' && (
              <>
                <p className="font-bold text-slate-800 text-sm">
                  {t.intro.level1Summary}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  {t.intro.level1Detail}
                </p>
              </>
            )}

            {activeTab === 'dogs' && (
              <>
                <p className="font-bold text-slate-800 text-sm">
                  {t.intro.level11Summary}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  {t.intro.level11Detail}
                </p>
              </>
            )}

            {activeTab === 'rabbits' && (
              <>
                <p className="font-bold text-slate-800 text-sm">
                  {t.intro.level19Summary}
                </p>
                <p className="text-slate-600 leading-relaxed">
                  {t.intro.level19Detail}
                </p>
              </>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-4 border-t-2 border-[#EFE5DB] bg-white/40 flex items-center gap-3">
          {isFirstTimeIntro && (
            <button
              onClick={onClose}
              className="flex-1 py-2.5 px-3 rounded-2xl border-2 border-slate-300 font-heading font-bold text-xs opacity-75 hover:opacity-100 transition-colors"
            >
              {t.intro.skip}
            </button>
          )}
          <button
            onClick={onClose}
            className="flex-2 py-2.5 px-4 rounded-2xl font-heading font-extrabold text-sm text-white shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5"
            style={{ backgroundColor: theme.palette.accent }}
          >
            <span>{t.intro.gotIt}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

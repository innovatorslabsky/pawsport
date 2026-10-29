/**
 * Playable Game Screen for "Pawsport".
 * Supports both Campaign Mode (levels 1–100 with regional country progression)
 * and Daily Puzzle Mode (7x7 Medium runtime generated, rotated by country, with streak sharing).
 *
 * Web-Portal Features:
 * - AdsAdapter integration:
 *   - Midgame Interstitial ad only after global level 5 win with session cooldown
 *   - Rewarded ads for "Continue with 1 heart" and "+1 hint"
 * - Portal layout: Fills browser window completely, never scrolls the page.
 * - Responsive two-column layout on landscape phones (board on the left, controls on the right).
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  getCampaignLevel,
  TOTAL_LEVELS,
  loadGameSettings,
  saveGameSettings,
  saveLevelStat,
  saveLastPlayedLevelId,
  getLastPlayedLevelId,
  GameSettings,
  CampaignLevel,
  getCountryForLevel,
  getTodayDateString,
  getDailySeed,
  getDailyCountryId,
  getDailyStreak,
  recordDailyCompletion,
  getInProgressBoard,
  saveInProgressBoard,
  clearInProgressBoard,
  recordLevelStart,
  recordLevelWin,
  recordLevelLoss,
  recordLevelHint,
  CountryId,
} from '../data/levelStore.ts';
import {
  CellState,
  getNextHint,
  HintResult,
  formatHintExplanation,
  computeBoardConflicts,
  computeCompletedUnits,
} from '../engine/hintEngine.ts';
import { generateLevel } from '../engine/generator.ts';
import { solveWithLogic } from '../engine/logicSolver.ts';
import { GameBoard, UndoFadingCell } from '../components/GameBoard.tsx';
import { SkyHeader } from '../components/SkyHeader.tsx';
import { WinModal } from '../components/WinModal.tsx';
import { GameOverModal } from '../components/GameOverModal.tsx';
import { MenuModal } from '../components/MenuModal.tsx';
import { RuleModal, RuleTopic } from '../components/RuleModal.tsx';
import { ThemePickerModal } from '../components/ThemePickerModal.tsx';
import { DailyWinModal } from '../components/DailyWinModal.tsx';
import { feedback } from '../utils/haptics.ts';
import { useTheme } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';
import { adsService } from '../services/ads.ts';
import { canShowMidgameOnNext } from '../ads/adManager.ts';
import {
  Heart,
  Lightbulb,
  Menu as MenuIcon,
  RotateCcw,
  Undo2,
  Clock,
  Sparkles,
  BookOpen,
  ChevronDown,
  Compass,
  Calendar,
  Flame,
  MapPin,
} from 'lucide-react';

interface BoardSnapshot {
  board: CellState[][];
  hearts: number;
  mistakes: number;
}

export interface GameScreenProps {
  mode?: 'campaign' | 'daily';
  dailyDate?: string;
  levelIdOverride?: number;
  onLevelChange?: (newLevelId: number) => void;
  onAdvanceToMap?: (fromLevel: number, toLevel: number) => void;
  onBackToMap?: () => void;
  onOpenPassport?: (countryId?: CountryId) => void;
  onOpenDaily?: () => void;
}

export const GameScreen: React.FC<GameScreenProps> = ({
  mode = 'campaign',
  dailyDate,
  levelIdOverride,
  onLevelChange,
  onAdvanceToMap,
  onBackToMap,
  onOpenPassport,
  onOpenDaily,
}) => {
  const { theme, setThemeId } = useTheme();
  const { t, lang, getSpeciesName } = useLanguage();

  // Campaign Level selection
  const [levelId, setLevelId] = useState<number>(() => levelIdOverride || getLastPlayedLevelId());
  const prevOverrideRef = useRef<number | undefined>(levelIdOverride);

  // Update levelId only if external override prop changes (e.g. from World Map or Level select menu)
  useEffect(() => {
    if (levelIdOverride !== undefined && levelIdOverride !== prevOverrideRef.current) {
      prevOverrideRef.current = levelIdOverride;
      setLevelId(levelIdOverride);
    }
  }, [levelIdOverride]);

  // Landscape phone detection (width > height and compact height <= 540px)
  const [isLandscapePhone, setIsLandscapePhone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth > window.innerHeight && window.innerHeight <= 540;
  });

  useEffect(() => {
    const handleOrientationCheck = () => {
      setIsLandscapePhone(window.innerWidth > window.innerHeight && window.innerHeight <= 540);
    };
    window.addEventListener('resize', handleOrientationCheck);
    window.addEventListener('orientationchange', handleOrientationCheck);
    return () => {
      window.removeEventListener('resize', handleOrientationCheck);
      window.removeEventListener('orientationchange', handleOrientationCheck);
    };
  }, []);

  // Daily puzzle computation — guaranteed solvable by pure constraint-propagation logic
  const todayDateStr = dailyDate || getTodayDateString();
  const dailyCountry = getDailyCountryId(todayDateStr);

  const dailyLevelData = useMemo<CampaignLevel>(() => {
    const baseSeed = getDailySeed(todayDateStr);
    for (let attempt = 0; attempt < 25; attempt++) {
      const candidateSeed = baseSeed + attempt * 97;
      const diffFilter = attempt < 4 ? 'medium' : 'any';
      const gen = generateLevel(candidateSeed, 7, 0, ['cat', 'dog', 'rabbit'], diffFilter, 0, 1200);
      if (gen && solveWithLogic(gen.size, gen.regions, gen.species, gen.bones).solved) {
        return {
          id: 0,
          size: 7,
          seed: candidateSeed,
          difficulty: 'medium',
          regions: gen.regions,
          species: gen.species,
          bones: gen.bones,
          solution: gen.solution,
        };
      }
    }
    const fallback = getCampaignLevel(11);
    return {
      ...fallback,
      id: 0,
      difficulty: 'medium',
    };
  }, [todayDateStr]);

  // Active level object
  const level: CampaignLevel = useMemo(() => {
    if (mode === 'daily') {
      return dailyLevelData;
    }
    return getCampaignLevel(levelId);
  }, [mode, dailyLevelData, levelId]);

  // Settings
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());

  // Board state: size x size grid of CellState
  const [board, setBoard] = useState<CellState[][]>(() =>
    Array.from({ length: level.size }, () => new Array(level.size).fill('empty'))
  );

  // Undo history stack
  const [undoStack, setUndoStack] = useState<BoardSnapshot[]>([]);

  // Gameplay state
  const [hearts, setHearts] = useState<number>(3);
  const [mistakes, setMistakes] = useState<number>(0);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [isWon, setIsWon] = useState<boolean>(false);
  const [isDailyWon, setIsDailyWon] = useState<boolean>(false);
  const [dailyStreakValue, setDailyStreakValue] = useState<number>(() => getDailyStreak());
  const [isGameOver, setIsGameOver] = useState<boolean>(false);

  // Animation & Hint state (3 free hints per level, refilled at the start of every level)
  const [shakingCell, setShakingCell] = useState<[number, number] | null>(null);
  const [shakeKey, setShakeKey] = useState<number>(0);
  const [justPlacedCell, setJustPlacedCell] = useState<[number, number] | null>(null);
  const [highlightCell, setHighlightCell] = useState<[number, number] | null>(null);
  const [hintPulseKey, setHintPulseKey] = useState<number>(0);
  const [undoFadingCells, setUndoFadingCells] = useState<UndoFadingCell[]>([]);
  const [winStarsPreview, setWinStarsPreview] = useState<{ earned: number; lit: number } | null>(null);
  const winTimersRef = useRef<NodeJS.Timeout[]>([]);
  const undoTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [activeHint, setActiveHint] = useState<HintResult | null>(null);
  const [dailyHintsLeft, setDailyHintsLeft] = useState<number>(3);
  const [hintMessage, setHintMessage] = useState<string | null>(null);

  const clearWinSequenceTimers = () => {
    for (const timer of winTimersRef.current) {
      clearTimeout(timer);
    }
    winTimersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearWinSequenceTimers();
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    };
  }, []);

  // Live board conflict & completed unit status
  const boardStatus = useMemo(
    () => computeCompletedUnits(level.size, level.regions, level.species, level.bones, board),
    [level.size, level.regions, level.species, level.bones, board]
  );

  // Keep active hint message synced with language changes (EN <-> VI)
  useEffect(() => {
    if (activeHint) {
      setHintMessage(formatHintExplanation(activeHint, lang));
    }
  }, [activeHint, lang]);

  // Rule Introductions Modal
  const [isRuleModalOpen, setIsRuleModalOpen] = useState<boolean>(false);
  const [ruleModalTopic, setRuleModalTopic] = useState<RuleTopic>('cats');
  const [isFirstTimeIntro, setIsFirstTimeIntro] = useState<boolean>(false);

  // Menu & Theme modals
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [showThemePicker, setShowThemePicker] = useState<boolean>(false);

  // Keep track of initialized level to prevent double reset
  const currentKeyRef = useRef<string>('');

  // Automatically sync theme according to mode and level country
  useEffect(() => {
    if (mode === 'daily') {
      setThemeId(dailyCountry);
    } else {
      const country = getCountryForLevel(level.id);
      setThemeId(country);
    }
  }, [mode, dailyCountry, level.id, setThemeId]);

  // Sync settings with feedback manager
  useEffect(() => {
    feedback.hapticsEnabled = settings.haptics;
  }, [settings.haptics]);

  // Check rule introduction for current campaign level (Level 1: Cats, Level 11: Dogs, Level 19: Rabbits)
  useEffect(() => {
    if (mode !== 'campaign') return;
    const checkIntro = (lvl: number, topic: RuleTopic) => {
      const seenKey = `pawsport_intro_seen_${lvl}`;
      if (!localStorage.getItem(seenKey)) {
        setRuleModalTopic(topic);
        setIsFirstTimeIntro(true);
        setIsRuleModalOpen(true);
      }
    };

    if (levelId === 1) {
      checkIntro(1, 'cats');
    } else if (levelId === 11) {
      checkIntro(11, 'dogs');
    } else if (levelId === 19) {
      checkIntro(19, 'rabbits');
    }
  }, [mode, levelId]);

  // Reset or restore board on level change — refill free hints to 3 at the start of every level
  useEffect(() => {
    const key = `${mode}_${level.id}_${todayDateStr}`;
    if (currentKeyRef.current === key) return;
    currentKeyRef.current = key;

    if (mode === 'campaign') {
      saveLastPlayedLevelId(level.id);
      recordLevelStart(level.id);
    }

    // Check if in-progress board exists
    const saved = getInProgressBoard();
    const isMatching =
      saved &&
      saved.isDaily === (mode === 'daily') &&
      (mode === 'daily' || saved.levelId === level.id) &&
      saved.board &&
      saved.board.length === level.size;

    if (isMatching && saved) {
      setBoard(saved.board);
      setHearts(saved.hearts);
      setMistakes(saved.mistakes);
      setElapsedSeconds(saved.elapsedSeconds);
    } else {
      setBoard(Array.from({ length: level.size }, () => new Array(level.size).fill('empty')));
      setHearts(3);
      setMistakes(0);
      setElapsedSeconds(0);
    }

    clearWinSequenceTimers();
    setWinStarsPreview(null);
    setUndoFadingCells([]);
    setDailyHintsLeft(3);
    setUndoStack([]);
    setIsWon(false);
    setIsDailyWon(false);
    setIsGameOver(false);
    setHighlightCell(null);
    setActiveHint(null);
    setHintMessage(null);
    setShakingCell(null);
    setJustPlacedCell(null);
  }, [mode, level.id, level.size, todayDateStr]);

  // Timer loop
  useEffect(() => {
    if (isWon || isDailyWon || isGameOver) return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [isWon, isDailyWon, isGameOver]);

  const cloneBoard = (b: CellState[][]): CellState[][] =>
    b.map((row) => [...row]);

  const pushUndoSnapshot = (currentBoard: CellState[][]) => {
    setUndoStack((prev) => [
      ...prev,
      {
        board: cloneBoard(currentBoard),
        hearts,
        mistakes,
      },
    ]);
  };

  const persistBoard = (
    nextBoard: CellState[][],
    nextHearts: number = hearts,
    nextMistakes: number = mistakes
  ) => {
    saveInProgressBoard({
      levelId: level.id,
      isDaily: mode === 'daily',
      board: nextBoard,
      hearts: nextHearts,
      mistakes: nextMistakes,
      elapsedSeconds,
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0 || isWon || isDailyWon || isGameOver) return;
    const prev = undoStack[undoStack.length - 1];

    // Capture removed marks/pets to animate a quick 150ms fade-out
    const removed: UndoFadingCell[] = [];
    const nowId = Date.now();
    for (let r = 0; r < level.size; r++) {
      for (let c = 0; c < level.size; c++) {
        const curState = board[r]?.[c];
        const prevState = prev.board[r]?.[c];
        if (curState !== prevState && (curState === 'pet' || curState === 'x') && prevState === 'empty') {
          removed.push({ r, c, state: curState, id: nowId + r * level.size + c });
        }
      }
    }
    if (removed.length > 0) {
      if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
      setUndoFadingCells(removed);
      undoTimerRef.current = setTimeout(() => {
        setUndoFadingCells([]);
      }, 150);
    }

    setBoard(prev.board);
    setHearts(prev.hearts);
    setMistakes(prev.mistakes);
    setUndoStack((stack) => stack.slice(0, stack.length - 1));
    setHighlightCell(null);
    setActiveHint(null);
    setHintMessage(null);
    setJustPlacedCell(null);
    persistBoard(prev.board, prev.hearts, prev.mistakes);
    feedback.playTap();
  };

  const handleRestart = () => {
    clearWinSequenceTimers();
    setWinStarsPreview(null);
    setUndoFadingCells([]);
    const emptyBoard = Array.from({ length: level.size }, () =>
      new Array(level.size).fill('empty')
    );
    setBoard(emptyBoard);
    setUndoStack([]);
    setHearts(3);
    setMistakes(0);
    setElapsedSeconds(0);
    setDailyHintsLeft(3);
    setIsWon(false);
    setIsDailyWon(false);
    setIsGameOver(false);
    setHighlightCell(null);
    setActiveHint(null);
    setHintMessage(null);
    setShakingCell(null);
    setJustPlacedCell(null);
    clearInProgressBoard();

    if (mode === 'campaign') {
      recordLevelStart(level.id);
    }
    feedback.playTap();
  };

  const handleToggleX = (r: number, c: number) => {
    if (isWon || isDailyWon || isGameOver) return;
    const current = board[r][c];
    if (current === 'pet') return;

    pushUndoSnapshot(board);
    feedback.playTap();

    setBoard((prev) => {
      const next = cloneBoard(prev);
      next[r][c] = current === 'x' ? 'empty' : 'x';
      persistBoard(next);
      return next;
    });

    setHighlightCell(null);
    setActiveHint(null);
    setHintMessage(null);
  };

  const handleDragMarkX = (cells: [number, number][]) => {
    if (isWon || isDailyWon || isGameOver) return;
    pushUndoSnapshot(board);
    feedback.playTap();

    setBoard((prev) => {
      const next = cloneBoard(prev);
      for (const [r, c] of cells) {
        if (next[r][c] === 'empty') next[r][c] = 'x';
      }
      persistBoard(next);
      return next;
    });
  };

  const handlePlacePet = (r: number, c: number) => {
    if (isWon || isDailyWon || isGameOver) return;
    const current = board[r][c];

    // Toggle off pet if already there
    if (current === 'pet') {
      pushUndoSnapshot(board);
      feedback.playTap();
      setBoard((prev) => {
        const next = cloneBoard(prev);
        next[r][c] = 'empty';
        persistBoard(next);
        return next;
      });
      if (activeHint && activeHint.cell[0] === r && activeHint.cell[1] === c) {
        setHighlightCell(null);
        setActiveHint(null);
        setHintMessage(null);
      }
      return;
    }

    pushUndoSnapshot(board);
    const nextBoard = cloneBoard(board);
    nextBoard[r][c] = 'pet';

    // Evaluate immediate rule conflicts on nextBoard
    const conflicts = computeBoardConflicts(
      level.size,
      level.regions,
      level.species,
      level.bones,
      nextBoard
    );
    const causesImmediateConflict = conflicts.conflictingCells.has(`${r},${c}`);

    if (causesImmediateConflict) {
      // Immediate rule violation: highlight conflicting cells in red right away & gently shake (~200ms)
      feedback.playMistake();
      setShakeKey((k) => k + 1);
      setShakingCell([r, c]);
      setTimeout(() => setShakingCell(null), 200);

      const nextMistakes = mistakes + 1;
      const nextHearts = Math.max(0, hearts - 1);
      setMistakes(nextMistakes);
      setHearts(nextHearts);
      setBoard(nextBoard);
      persistBoard(nextBoard, nextHearts, nextMistakes);

      if (nextHearts === 0) {
        setIsGameOver(true);
        if (mode === 'campaign') {
          recordLevelLoss(level.id, elapsedSeconds);
        }
      }
      return;
    }

    feedback.playPlacement();
    setJustPlacedCell([r, c]);
    setTimeout(() => setJustPlacedCell(null), 210);

    // Auto-mark X according to species and row/col/region rules (when enabled in settings)
    if (settings.autoMarkX) {
      const regionId = level.regions[r][c];
      const species = level.species[regionId];

      // 1. Same row and col
      for (let ci = 0; ci < level.size; ci++) {
        if (ci !== c && nextBoard[r][ci] === 'empty') nextBoard[r][ci] = 'x';
      }
      for (let ri = 0; ri < level.size; ri++) {
        if (ri !== r && nextBoard[ri][c] === 'empty') nextBoard[ri][c] = 'x';
      }

      // 2. Same region
      for (let ri = 0; ri < level.size; ri++) {
        for (let ci = 0; ci < level.size; ci++) {
          if (
            (ri !== r || ci !== c) &&
            level.regions[ri][ci] === regionId &&
            nextBoard[ri][ci] === 'empty'
          ) {
            nextBoard[ri][ci] = 'x';
          }
        }
      }

      // 3. Cat rule: all 8 orthogonal & diagonal neighbors
      if (species === 'cat') {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr;
            const nc = c + dc;
            if (
              nr >= 0 &&
              nr < level.size &&
              nc >= 0 &&
              nc < level.size &&
              nextBoard[nr][nc] === 'empty'
            ) {
              nextBoard[nr][nc] = 'x';
            }
          }
        }
      }

      // 4. Rabbit rule: all 8 knight's moves
      if (species === 'rabbit') {
        const knightDeltas = [
          [-2, -1],
          [-2, 1],
          [-1, -2],
          [-1, 2],
          [1, -2],
          [1, 2],
          [2, -1],
          [2, 1],
        ];
        for (const [dr, dc] of knightDeltas) {
          const nr = r + dr;
          const nc = c + dc;
          if (
            nr >= 0 &&
            nr < level.size &&
            nc >= 0 &&
            nc < level.size &&
            nextBoard[nr][nc] === 'empty'
          ) {
            nextBoard[nr][nc] = 'x';
          }
        }
      }
    }

    setBoard(nextBoard);
    persistBoard(nextBoard);

    if (activeHint && activeHint.cell[0] === r && activeHint.cell[1] === c) {
      setHighlightCell(null);
      setActiveHint(null);
      setHintMessage(null);
    }

    // Check win condition: exactly size pets placed and zero rule conflicts
    let totalPets = 0;
    for (let ri = 0; ri < level.size; ri++) {
      for (let ci = 0; ci < level.size; ci++) {
        if (nextBoard[ri][ci] === 'pet') totalPets++;
      }
    }

    if (totalPets === level.size && conflicts.conflictingCells.size === 0) {
      clearInProgressBoard();
      feedback.playWin();

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);

      if (mode === 'daily') {
        const res = recordDailyCompletion(elapsedSeconds, mistakes, hearts);
        setDailyStreakValue(res.streak);
        const earned = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
        if (prefersReducedMotion) {
          setIsDailyWon(true);
        } else {
          clearWinSequenceTimers();
          setWinStarsPreview({ earned, lit: 1 });
          if (earned >= 2) {
            winTimersRef.current.push(
              setTimeout(() => setWinStarsPreview({ earned, lit: 2 }), 190)
            );
          }
          if (earned >= 3) {
            winTimersRef.current.push(
              setTimeout(() => setWinStarsPreview({ earned, lit: 3 }), 380)
            );
          }
          winTimersRef.current.push(
            setTimeout(() => {
              setWinStarsPreview(null);
              setIsDailyWon(true);
            }, earned * 195)
          );
        }
      } else {
        const stars = mistakes === 0 ? 3 : mistakes === 1 ? 2 : 1;
        saveLevelStat(level.id, stars, elapsedSeconds);
        recordLevelWin(level.id, elapsedSeconds);
        if (prefersReducedMotion) {
          setIsWon(true);
        } else {
          clearWinSequenceTimers();
          setWinStarsPreview({ earned: stars, lit: 1 });
          if (stars >= 2) {
            winTimersRef.current.push(
              setTimeout(() => setWinStarsPreview({ earned: stars, lit: 2 }), 190)
            );
          }
          if (stars >= 3) {
            winTimersRef.current.push(
              setTimeout(() => setWinStarsPreview({ earned: stars, lit: 3 }), 380)
            );
          }
          winTimersRef.current.push(
            setTimeout(() => {
              setWinStarsPreview(null);
              setIsWon(true);
            }, stars * 195)
          );
        }
      }
    }
  };

  // Rewarded Ad Placement: Continue with 1 heart on Out of lives
  const handleContinueWithOneHeart = async () => {
    feedback.playTap();
    const rewarded = await adsService.showRewarded('continue_1_heart');
    if (rewarded) {
      setHearts(1);
      setIsGameOver(false);
    }
  };

  // Hint Request: 3 free hints per level (refilled each level); rewarded ad when 0 left
  const handleRequestHint = async () => {
    if (isWon || isDailyWon || isGameOver) return;

    if (dailyHintsLeft <= 0) {
      // Rewarded ad placement to request extra hint
      const rewarded = await adsService.showRewarded('extra_hint');
      if (rewarded) {
        const hint = getNextHint(
          level.size,
          level.regions,
          level.species,
          level.bones,
          board,
          level.solution
        );

        if (hint) {
          setActiveHint(hint);
          setHighlightCell(hint.cell);
          setHintPulseKey((k) => k + 1);
          if (mode === 'campaign') {
            recordLevelHint(level.id);
          }
          const message = formatHintExplanation(hint, lang);
          setHintMessage(message);
          feedback.playPlacement();
        } else {
          setDailyHintsLeft((prev) => prev + 1);
          setHintMessage(t.extraHintGranted || '+1 Hint Added!');
        }
      }
      return;
    }

    const hint = getNextHint(
      level.size,
      level.regions,
      level.species,
      level.bones,
      board,
      level.solution
    );

    if (hint) {
      setDailyHintsLeft((prev) => Math.max(0, prev - 1));
      setActiveHint(hint);
      setHighlightCell(hint.cell);
      setHintPulseKey((k) => k + 1);

      if (mode === 'campaign') {
        recordLevelHint(level.id);
      }

      const message = formatHintExplanation(hint, lang);
      setHintMessage(message);

      feedback.playTap();
    } else {
      setHintMessage(
        lang === 'vi'
          ? 'Tất cả các bước đi hiện tại có vẻ chuẩn! Hãy tiếp tục nhé.'
          : 'Your current placements look solid! Keep searching.'
      );
    }
  };

  // Next level handler: Advance level FIRST and unconditionally; midgame interstitial ad runs after global level 5 win & cooldown passed
  const handleNextLevel = () => {
    feedback.playTap();
    const completedLevelId = level.id;
    const nextLevelId = completedLevelId + 1;

    // 1. Advance level FIRST and unconditionally
    setIsWon(false);
    setIsDailyWon(false);
    clearInProgressBoard();

    if (completedLevelId < TOTAL_LEVELS) {
      saveLastPlayedLevelId(nextLevelId);
      prevOverrideRef.current = nextLevelId;
      setLevelId(nextLevelId);
      onLevelChange?.(nextLevelId);
      if (onAdvanceToMap) {
        onAdvanceToMap(completedLevelId, nextLevelId);
      }
    } else if (onBackToMap) {
      onBackToMap();
      return;
    }

    // 2. Midgame interstitial ad opportunity only runs after advancing and is skipped entirely before global level 5
    if (mode === 'campaign' && completedLevelId >= 5) {
      try {
        const check = canShowMidgameOnNext(completedLevelId, false);
        if (check.allowed) {
          adsService.showInterstitial(`win_next_level_${completedLevelId}`).catch((err) => {
            console.warn('Interstitial ad error:', err);
          });
        }
      } catch (err) {
        console.warn('Midgame ad check error:', err);
      }
    }
  };

  const handleOpenRules = () => {
    setRuleModalTopic('cats');
    setIsFirstTimeIntro(false);
    setIsRuleModalOpen(true);
    feedback.playTap();
  };

  const handleCloseRuleModal = () => {
    if (isFirstTimeIntro) {
      localStorage.setItem(`pawsport_intro_seen_${level.id}`, 'true');
    }
    setIsRuleModalOpen(false);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div
      className="relative h-dvh w-full select-none overflow-hidden font-sans"
      style={{
        background: `linear-gradient(to bottom, ${theme.palette.background[0]}, ${theme.palette.background[1]})`,
        color: theme.palette.text,
      }}
    >
      {isLandscapePhone ? (
        /* =========================================================================
           TWO-COLUMN LAYOUT FOR LANDSCAPE PHONES
           (Board on the left, controls on the right - fits screen, never scrolls)
           ========================================================================= */
        <div className="flex h-full w-full items-center justify-between p-2 gap-3 overflow-hidden">
          {/* Left Column: Board (scaled to fit full landscape height cleanly) */}
          <div className="h-full flex-1 flex flex-col items-center justify-center min-w-0 min-h-0 overflow-hidden">
            <GameBoard
              size={level.size}
              regions={level.regions}
              species={level.species}
              breeds={level.breeds}
              bones={level.bones}
              board={board}
              highlightCell={highlightCell}
              hintPulseKey={hintPulseKey}
              shakingCell={shakingCell}
              shakeKey={shakeKey}
              justPlacedCell={justPlacedCell}
              undoFadingCells={undoFadingCells}
              winStarsPreview={winStarsPreview}
              onToggleX={handleToggleX}
              onPlacePet={handlePlacePet}
              onDragMarkX={handleDragMarkX}
            />
          </div>

          {/* Right Column: Controls Panel */}
          <div
            className="h-full w-72 sm:w-80 shrink-0 flex flex-col justify-between p-2.5 rounded-3xl bg-white/85 border-2 shadow-lg backdrop-blur-md overflow-hidden text-[#4A3220]"
            style={{ borderColor: theme.palette.border }}
          >
            {/* Top Bar: Map, Level, Hearts, Menu */}
            <div className="flex items-center justify-between gap-1 shrink-0">
              {onBackToMap && (
                <button
                  onClick={onBackToMap}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border bg-white text-emerald-700 shadow-xs hover:bg-[#FAF4EB] transition-colors"
                  style={{ borderColor: theme.palette.border }}
                  title={t.backToMap}
                >
                  <Compass className="h-4 w-4 shrink-0" />
                </button>
              )}

              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <button
                  onClick={() => setShowThemePicker(true)}
                  className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border bg-white text-base sm:text-lg shadow-xs shrink-0"
                  style={{ borderColor: theme.palette.border }}
                >
                  {theme.flagEmoji}
                </button>
                <div className="min-w-0 flex-1">
                  <span className="font-heading text-xs sm:text-sm font-black block leading-none truncate">
                    {mode === 'daily' ? t.daily.title : `${t.level} ${level.id}`}
                  </span>
                  <span className="text-[10px] font-semibold opacity-75 truncate block mt-0.5">
                    {`${level.size}×${level.size} - ${theme.name[lang] || theme.name.en}`}
                  </span>
                </div>
              </div>

              {/* Hearts */}
              <div
                className="flex items-center gap-0.5 sm:gap-1 rounded-xl px-1.5 sm:px-2 py-1 bg-white/90 border shadow-xs shrink-0"
                style={{ borderColor: theme.palette.border }}
              >
                {[1, 2, 3].map((heartIndex) => (
                  <Heart
                    key={heartIndex}
                    className={`h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0 ${
                      heartIndex <= hearts
                        ? 'fill-[#FF4081] text-[#FF4081]'
                        : 'text-[#D7CCC8] opacity-60'
                    }`}
                  />
                ))}
              </div>

              <button
                onClick={() => setIsMenuOpen(true)}
                className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border bg-white text-[#4A3220] shadow-xs hover:bg-[#FAF4EB]"
                style={{ borderColor: theme.palette.border }}
              >
                <MenuIcon className="h-4 w-4 shrink-0" />
              </button>
            </div>

            {/* Timer, Streak & Difficulty */}
            <div className="flex items-center justify-between text-xs px-1 py-1 shrink-0 border-y border-[#EFE5DB]/60">
              <div className="flex items-center gap-1 font-mono font-medium">
                <Clock className="h-3.5 w-3.5 text-amber-800" />
                <span>{formatTime(elapsedSeconds)}</span>
              </div>
              {mode === 'daily' ? (
                <div className="flex items-center gap-1 font-bold text-[#EA580C]">
                  <Flame className="h-3.5 w-3.5 fill-[#EA580C]" />
                  <span>🔥 {dailyStreakValue}</span>
                </div>
              ) : (
                <div className="text-[11px] font-bold opacity-75">
                  {t.difficulty[level.difficulty]}
                </div>
              )}
            </div>

            {/* Active Rule Conflict Banner */}
            {boardStatus.primaryConflictReason && (
              <div
                data-conflict-banner="true"
                className="rounded-xl border-2 border-rose-500 bg-rose-50 p-2 text-[11px] font-bold text-rose-900 leading-tight"
              >
                ⚠️ {boardStatus.primaryConflictReason[lang]}
              </div>
            )}

            {/* Level 1 Instruction Banner */}
            {level.id === 1 && mode === 'campaign' && !hintMessage && !boardStatus.primaryConflictReason && (
              <div className="rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] font-bold text-amber-900 leading-tight flex items-center gap-1.5">
                <span className="text-sm">👆</span>
                <span>
                  {lang === 'vi'
                    ? 'Chạm 2 lần vào ô để đặt thú cưng. Chạm 1 lần để đánh dấu X.'
                    : 'Double-tap a cell to place a pet. Single tap marks X.'}
                </span>
              </div>
            )}

            {/* Hint message banner if active */}
            {hintMessage && !boardStatus.primaryConflictReason && (
              <div
                data-hint-banner="true"
                className="rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] font-semibold text-amber-900 leading-tight"
              >
                {hintMessage}
              </div>
            )}

            {/* Action Buttons: Hint & Rules */}
            <div className="grid grid-cols-2 gap-1.5 shrink-0">
              <button
                onClick={handleRequestHint}
                className="btn-kawaii h-10 px-2 flex items-center justify-center gap-1.5 text-xs border"
                style={{
                  backgroundColor: theme.palette.accent,
                  borderColor: theme.palette.text,
                  color: theme.palette.text,
                }}
              >
                <Lightbulb className="h-3.5 w-3.5 fill-[#FFA000] text-[#FFA000]" />
                <span>{dailyHintsLeft > 0 ? t.hint : (t.requestExtraHint || '+1 💡')}</span>
                <span className="rounded-full bg-white px-1.5 py-0.2 text-[9px] font-bold">
                  {dailyHintsLeft}
                </span>
              </button>

              <button
                onClick={handleOpenRules}
                className="btn-kawaii h-10 px-2 flex items-center justify-center gap-1 text-xs border border-[#D7CCC8] bg-white"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-600" />
                <span>{t.rules}</span>
              </button>
            </div>

            {/* Action Buttons: Undo & Restart */}
            <div className="grid grid-cols-2 gap-1.5 shrink-0">
              <button
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                className="btn-kawaii h-10 flex items-center justify-center gap-1 text-xs border border-[#D7CCC8] bg-white disabled:opacity-40"
              >
                <Undo2 className="h-3.5 w-3.5" />
                <span>{t.undo}</span>
              </button>

              <button
                onClick={handleRestart}
                className="btn-kawaii h-10 flex items-center justify-center gap-1 text-xs border border-[#D7CCC8] bg-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>{t.restart}</span>
              </button>
            </div>

            <p className="text-center text-[9px] font-medium opacity-60">
              {t.whyHelperHint}
            </p>
          </div>
        </div>
      ) : (
        /* =========================================================================
           STANDARD PORTRAIT / DESKTOP VIEW
           (Clean centered layout with SkyHeader, banner slot, and zero page scroll)
           ========================================================================= */
        <div className="h-full w-full flex flex-col justify-between overflow-hidden">
          {/* Top Scenery SkyHeader */}
          <div className="shrink-0">
            <SkyHeader />
          </div>

          {/* Viewport container */}
          <div className="mx-auto w-full max-w-[430px] flex flex-1 flex-col justify-between px-3.5 pb-2 pt-1 sm:px-4 min-h-0 overflow-hidden">
            {/* Top Navigation Bar: Row 1 (Level + Country) & Row 2 (Hearts, Timer, Rules, Hint, Menu) */}
            <div className="flex flex-col gap-1 py-1 shrink-0">
              {/* Row 1: Level + Country */}
              <div className="flex items-center justify-between gap-1.5 sm:gap-2 px-0.5">
                <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
                  {onBackToMap && (
                    <button
                      onClick={onBackToMap}
                      className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border bg-white/90 text-emerald-700 shadow-2xs hover:bg-white active:scale-95 transition-all cursor-pointer"
                      style={{ borderColor: theme.palette.border }}
                      title={t.backToMap}
                    >
                      <Compass className="h-4 w-4 sm:h-4.5 sm:w-4.5 shrink-0" />
                    </button>
                  )}
                  <button
                    onClick={() => setShowThemePicker(true)}
                    className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border bg-white/90 text-base sm:text-lg shadow-2xs hover:bg-white active:scale-95 transition-all cursor-pointer"
                    style={{ borderColor: theme.palette.border }}
                    title={lang === 'vi' ? 'Đổi chủ đề quốc gia' : 'Change country theme'}
                  >
                    {theme.flagEmoji}
                  </button>
                  <span className="font-heading text-sm sm:text-lg font-black text-[#4A3220] leading-none truncate">
                    {mode === 'daily' ? t.daily.title : `${t.level} ${level.id}`}
                  </span>
                </div>

                <button
                  onClick={() => setShowThemePicker(true)}
                  className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-[#6D4C41] bg-white/80 hover:bg-white px-2 py-1 sm:px-2.5 rounded-xl border shadow-2xs transition-all cursor-pointer shrink-0 max-w-[55%]"
                  style={{ borderColor: theme.palette.border }}
                  title={lang === 'vi' ? 'Đổi chủ đề quốc gia' : 'Change country theme'}
                >
                  <span className="truncate">
                    {`${level.size}×${level.size} - ${theme.name[lang] || theme.name.en}`}
                  </span>
                  <ChevronDown className="h-3 w-3 opacity-60 shrink-0" />
                </button>
              </div>

              {/* Row 2: Hearts + Timer + Rules + Hint + Menu buttons (Nothing cut off) */}
              <div className="flex items-center justify-between gap-1 sm:gap-2 px-0.5">
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0 min-w-0">
                  {/* Hearts */}
                  <div
                    className="flex items-center gap-0.5 sm:gap-1 rounded-xl px-1.5 sm:px-2 py-1 border bg-white/85 shadow-2xs shrink-0"
                    style={{ borderColor: theme.palette.border }}
                    title={`${hearts} / 3`}
                  >
                    {[1, 2, 3].map((heartIndex) => {
                      const isAlive = heartIndex <= hearts;
                      return (
                        <Heart
                          key={heartIndex}
                          className={`h-3.5 w-3.5 sm:h-4 sm:w-4 transition-all duration-300 shrink-0 ${
                            isAlive
                              ? 'fill-[#FF4081] text-[#FF4081] drop-shadow-xs'
                              : 'text-[#D7CCC8] opacity-50'
                          }`}
                        />
                      );
                    })}
                  </div>

                  {/* Timer & Streak */}
                  <div
                    className="flex items-center gap-1 rounded-xl px-1.5 sm:px-2 py-1 border bg-white/85 shadow-2xs shrink-0 font-mono text-[11px] sm:text-xs font-bold text-[#4A3220]"
                    style={{ borderColor: theme.palette.border }}
                  >
                    <Clock className="h-3.5 w-3.5 text-amber-800 shrink-0" />
                    <span className="whitespace-nowrap">{formatTime(elapsedSeconds)}</span>
                    {mode === 'daily' && (
                      <span className="flex items-center gap-0.5 text-[#EA580C] font-sans font-bold ml-0.5 text-[10px] sm:text-[11px] whitespace-nowrap">
                        🔥{dailyStreakValue}
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions: Rules, Hint & Menu */}
                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {/* Rules Button */}
                  <button
                    onClick={handleOpenRules}
                    className="btn-kawaii !min-h-0 h-8 sm:h-9 px-1.5 sm:px-2.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold border bg-white/90 hover:bg-white text-[#4A3220] rounded-xl shadow-2xs shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    style={{ borderColor: theme.palette.border }}
                    title="Open rules guide"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-amber-700 shrink-0" />
                    <span>{t.rules}</span>
                  </button>

                  {/* Hint Button */}
                  <button
                    data-hint-button="true"
                    onClick={handleRequestHint}
                    className="btn-kawaii !min-h-0 h-8 sm:h-9 px-1.5 sm:px-2.5 flex items-center gap-1 text-[11px] sm:text-xs font-bold border rounded-xl shadow-2xs shrink-0 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: theme.palette.accent,
                      borderColor: theme.palette.text,
                      color: theme.palette.text,
                    }}
                    title={dailyHintsLeft > 0 ? "Get logic hint" : "Watch ad for extra hint"}
                  >
                    <Lightbulb className="h-3.5 w-3.5 fill-[#FFA000] text-[#FFA000] shrink-0" />
                    <span>{t.hint}</span>
                    <span
                      data-hint-count="true"
                      className="rounded-full px-1.5 py-0.2 text-[10px] font-black"
                      style={{
                        backgroundColor: theme.palette.card,
                        color: theme.palette.text,
                      }}
                    >
                      {dailyHintsLeft > 0 ? dailyHintsLeft : '+1 💡'}
                    </span>
                  </button>

                  {/* Menu Button */}
                  <button
                    onClick={() => setIsMenuOpen(true)}
                    className="btn-kawaii !min-h-0 h-8 w-8 sm:h-9 sm:w-9 flex items-center justify-center border bg-white/90 hover:bg-white text-[#4A3220] rounded-xl shadow-2xs shrink-0 active:scale-95 transition-all cursor-pointer"
                    style={{ borderColor: theme.palette.border }}
                    title="Open menu"
                  >
                    <MenuIcon className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Rule Conflict Warning Banner */}
            {boardStatus.primaryConflictReason && (
              <div
                data-conflict-banner="true"
                className="rounded-2xl border-2 border-rose-500 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-900 shadow-xs transition-all animate-in fade-in shrink-0"
              >
                <div className="flex items-center gap-2">
                  <span className="text-sm select-none">⚠️</span>
                  <p className="flex-1 leading-snug">{boardStatus.primaryConflictReason[lang]}</p>
                </div>
              </div>
            )}

            {/* Level 1 Instruction Banner */}
            {level.id === 1 && mode === 'campaign' && !hintMessage && !boardStatus.primaryConflictReason && (
              <div className="rounded-2xl border-2 px-2.5 py-1.5 text-xs font-semibold shadow-xs transition-all animate-in fade-in shrink-0 bg-[#FFFBEB] border-[#F59E0B] text-[#78350F]">
                <div className="flex items-center gap-2">
                  <span className="text-sm select-none">👆</span>
                  <p className="flex-1 font-bold leading-tight">
                    {lang === 'vi'
                      ? 'Chạm 2 lần vào ô để đặt thú cưng. Chạm 1 lần để đánh dấu X.'
                      : 'Double-tap a cell to place a pet. Single tap marks X.'}
                  </p>
                </div>
              </div>
            )}

            {/* Hint banner */}
            {hintMessage && !boardStatus.primaryConflictReason && (
              <div
                data-hint-banner="true"
                className="rounded-2xl border-2 px-2.5 py-1.5 text-xs font-semibold shadow-xs transition-all animate-in fade-in shrink-0"
                style={{
                  backgroundColor: `${theme.palette.card}F2`,
                  borderColor: theme.palette.accent,
                  color: theme.palette.text,
                }}
              >
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 shrink-0 fill-[#FFA000] text-[#FFA000] mt-0.5" />
                  <p className="flex-1 leading-snug">{hintMessage}</p>
                </div>
              </div>
            )}

            {/* Main Board Center Area — dynamically scales board to fit available height and width */}
            <main className="flex-1 min-h-0 min-w-0 w-full flex items-center justify-center py-1 overflow-hidden">
              <GameBoard
                size={level.size}
                regions={level.regions}
                species={level.species}
                breeds={level.breeds}
                bones={level.bones}
                board={board}
                highlightCell={highlightCell}
                hintPulseKey={hintPulseKey}
                shakingCell={shakingCell}
                shakeKey={shakeKey}
                justPlacedCell={justPlacedCell}
                undoFadingCells={undoFadingCells}
                winStarsPreview={winStarsPreview}
                onToggleX={handleToggleX}
                onPlacePet={handlePlacePet}
                onDragMarkX={handleDragMarkX}
              />
            </main>

            {/* Footer Controls: Undo & Restart Buttons (Always fully visible below board) */}
            <footer className="relative z-10 space-y-1 pt-1 pb-0.5 shrink-0">
              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={handleUndo}
                  disabled={undoStack.length === 0}
                  className="btn-kawaii !min-h-0 flex-1 max-w-[170px] h-10 sm:h-11 flex items-center justify-center gap-1.5 text-xs font-bold border-2 border-[#D7CCC8] disabled:opacity-40 cursor-pointer"
                  style={{
                    backgroundColor: theme.palette.card,
                    color: theme.palette.text,
                  }}
                >
                  <Undo2 className="h-4 w-4" />
                  <span>{t.undo}</span>
                </button>

                <button
                  onClick={handleRestart}
                  className="btn-kawaii !min-h-0 flex-1 max-w-[170px] h-10 sm:h-11 flex items-center justify-center gap-1.5 text-xs font-bold border-2 border-[#D7CCC8] cursor-pointer"
                  style={{
                    backgroundColor: theme.palette.card,
                    color: theme.palette.text,
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>{t.restart}</span>
                </button>
              </div>

              <p className="text-center text-[10px] font-medium opacity-65">
                {t.whyHelperHint}
              </p>
            </footer>
          </div>
        </div>
      )}

      {/* Rule Introductions Modal */}
      <RuleModal
        isOpen={isRuleModalOpen}
        topic={ruleModalTopic}
        isFirstTimeIntro={isFirstTimeIntro}
        onClose={handleCloseRuleModal}
      />

      {/* Campaign Win Celebration Modal */}
      {isWon && (
        <WinModal
          levelId={level.id}
          timeSeconds={elapsedSeconds}
          mistakes={mistakes}
          hasNextLevel={level.id < TOTAL_LEVELS}
          onNextLevel={handleNextLevel}
          onRestart={handleRestart}
          onOpenMenu={() => {
            setIsWon(false);
            setIsMenuOpen(true);
          }}
          onBackToMap={onBackToMap}
        />
      )}

      {/* Daily Win Celebration Modal */}
      {isDailyWon && (
        <DailyWinModal
          dateStr={todayDateStr}
          countryId={dailyCountry}
          timeSeconds={elapsedSeconds}
          mistakes={mistakes}
          heartsRemaining={hearts}
          streak={dailyStreakValue}
          onBackToMap={onBackToMap || (() => {})}
          onReplay={handleRestart}
        />
      )}

      {/* Out of Lives Modal */}
      {isGameOver && (
        <GameOverModal
          onRestart={handleRestart}
          onContinue={handleContinueWithOneHeart}
          onOpenMenu={() => {
            setIsGameOver(false);
            setIsMenuOpen(true);
          }}
        />
      )}

      {/* Menu / Level Select Modal */}
      {isMenuOpen && (
        <MenuModal
          currentLevelId={level.id}
          settings={settings}
          onSelectLevel={(id) => {
            setLevelId(id);
            setIsMenuOpen(false);
          }}
          onUpdateSettings={(newSettings) => {
            setSettings(newSettings);
            saveGameSettings(newSettings);
          }}
          onClose={() => setIsMenuOpen(false)}
          onOpenPassport={() => {
            setIsMenuOpen(false);
            if (onOpenPassport) onOpenPassport();
          }}
          onOpenDaily={() => {
            setIsMenuOpen(false);
            if (onOpenDaily) onOpenDaily();
          }}
          onBackToMap={() => {
            setIsMenuOpen(false);
            if (onBackToMap) onBackToMap();
          }}
          onResetProgress={() => {
            setIsMenuOpen(false);
            prevOverrideRef.current = 1;
            setLevelId(1);
            onLevelChange?.(1);
            handleRestart();
            setRuleModalTopic('cats');
            setIsFirstTimeIntro(true);
            setIsRuleModalOpen(true);
          }}
        />
      )}

      {/* Country Theme Picker Modal */}
      <ThemePickerModal
        isOpen={showThemePicker}
        onClose={() => setShowThemePicker(false)}
      />
    </div>
  );
};

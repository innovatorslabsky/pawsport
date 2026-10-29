/**
 * Painted Living World Map Screen for Pawsport.
 * - 8 country maps (UK, US, Japan, Vietnam, France, Germany, South Korea, Thailand), 25 levels each.
 * - Full-bleed custom painted portrait artwork per country (`src/assets/maps/<name>.webp`), lazy-loaded when opened.
 * - Slim dotted connector trail between consecutive nodes (completed sections glow warm amber; locked sections stay dim;
 *   active walk segment lights up progressively as the mascot passes over the dots).
 * - Soft localized dark scrim behind the node column & individual nodes for crisp readability without darkening the whole painting.
 * - Level-pass journey & arrival celebration (~1.9s total, skippable with a tap, respects prefers-reduced-motion):
 *   1. Walk: country-accent particle trail streaming behind mascot, hop dust puffs, mascot squash-and-stretch + dynamic shadow scaling,
 *      progressive dot lighting along the connector trail, smooth camera pan + subtle zoom-in/out.
 *   2. Arrival: lock breaks with springy node pop, expanding golden ring, radial star + country-accent particle burst,
 *      mascot 2-hop celebration with popping hearts/stars above it, PLAY badge overshoot bounce pop, and a warm radial glow wash over the nearby painting.
 */

import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  CountryId,
  ALL_COUNTRIES,
  getPawsportData,
  setStartingCountry,
  canChangeStartingCountry,
  getNextUnfinishedLevelId,
  getCountryStats,
  getDailyStreak,
  getTodayDateString,
  getDailyCountryId,
  getCampaignLevel,
  getCountryForLevel,
} from '../data/levelStore.ts';
import { THEMES } from '../themes/index.ts';
import { useLanguage } from '../translations/index.ts';
import { Pet } from './Pet.tsx';
import { feedback } from '../utils/haptics.ts';
import pawsportLogo from '../assets/pawsport-logo.webp';
import ukMapWebp from '../assets/maps/uk.webp';
import usMapWebp from '../assets/maps/us.webp';
import japanMapWebp from '../assets/maps/japan.webp';
import vietnamMapWebp from '../assets/maps/vietnam.webp';
import franceMapWebp from '../assets/maps/france.webp';
import germanyMapWebp from '../assets/maps/germany.webp';
import koreaMapWebp from '../assets/maps/korea.webp';
import thailandMapWebp from '../assets/maps/thailand.webp';
import {
  Star,
  Play,
  BookOpen,
  Calendar,
  Flame,
  Settings,
  Lock,
  CheckCircle,
  Award,
  Sparkles,
  Compass,
} from 'lucide-react';

interface WorldMapScreenProps {
  onPlayLevel: (levelId: number) => void;
  onPlayDaily: () => void;
  onOpenPassport: (countryId?: CountryId) => void;
  onOpenSettings: () => void;
  levelPassTransition?: { fromLevel: number; toLevel: number } | null;
  onClearTransition?: () => void;
}

interface NodePosition {
  levelId: number;
  indexInCountry: number; // 0..24
  xPercent: number; // 18..82
  yPx: number;
}

interface DustPuff {
  id: string;
  xPercent: number;
  yPx: number;
}

interface TrailParticle {
  id: string;
  xPercent: number;
  yPx: number;
  driftX: number;
}

interface CountryMapMeta {
  subtitle: { en: string; vi: string };
  canvasBgGradient: string;
  petalColor: string;
  petalHighlight: string;
  trailKind: 'leaf' | 'sakura' | 'lantern' | 'sparkle';
}

export const COUNTRY_PAINTINGS: Record<CountryId, string> = {
  uk: ukMapWebp,
  us: usMapWebp,
  japan: japanMapWebp,
  vietnam: vietnamMapWebp,
  france: franceMapWebp,
  germany: germanyMapWebp,
  'south-korea': koreaMapWebp,
  thailand: thailandMapWebp,
};

/**
 * Lazy loaders for the 8 custom painted map backgrounds (`src/assets/maps/<name>.webp`).
 * Each country's painting resolves immediately from the static bundle.
 */
const COUNTRY_PAINTING_LOADERS: Record<CountryId, () => Promise<{ default: string }>> = {
  uk: () => Promise.resolve({ default: ukMapWebp }),
  us: () => Promise.resolve({ default: usMapWebp }),
  japan: () => Promise.resolve({ default: japanMapWebp }),
  vietnam: () => Promise.resolve({ default: vietnamMapWebp }),
  france: () => Promise.resolve({ default: franceMapWebp }),
  germany: () => Promise.resolve({ default: germanyMapWebp }),
  'south-korea': () => Promise.resolve({ default: koreaMapWebp }),
  thailand: () => Promise.resolve({ default: thailandMapWebp }),
};

export const COUNTRY_PAINTING_FILES: Record<CountryId, string> = {
  uk: 'src/assets/maps/uk.webp',
  us: 'src/assets/maps/us.webp',
  japan: 'src/assets/maps/japan.webp',
  vietnam: 'src/assets/maps/vietnam.webp',
  france: 'src/assets/maps/france.webp',
  germany: 'src/assets/maps/germany.webp',
  'south-korea': 'src/assets/maps/korea.webp',
  thailand: 'src/assets/maps/thailand.webp',
};

const COUNTRY_MAP_META: Record<CountryId, CountryMapMeta> = {
  uk: {
    subtitle: { en: 'Cottages & Afternoon Tea', vi: 'Nhà Tranh & Trà Chiều' },
    canvasBgGradient: 'linear-gradient(180deg, #1E3A4C 0%, #065F46 60%, #022C22 100%)',
    petalColor: '#10B981',
    petalHighlight: '#6EE7B7',
    trailKind: 'leaf',
  },
  us: {
    subtitle: { en: 'Skyline & Canyon Roads', vi: 'Đường Chân Trời & Hẻm Núi' },
    canvasBgGradient: 'linear-gradient(180deg, #1E3A5F 0%, #B45309 62%, #451A03 100%)',
    petalColor: '#FBBF24',
    petalHighlight: '#FEF08A',
    trailKind: 'sparkle',
  },
  japan: {
    subtitle: { en: 'Sakura & Torii Gardens', vi: 'Vườn Anh Đào & Cổng Torii' },
    canvasBgGradient: 'linear-gradient(180deg, #2E2A5A 0%, #0F766E 64%, #042F2E 100%)',
    petalColor: '#F472B6',
    petalHighlight: '#FBCFE8',
    trailKind: 'sakura',
  },
  vietnam: {
    subtitle: { en: 'Terraces & Karst Bay', vi: 'Ruộng Bậc Thang & Vịnh Đá Vôi' },
    canvasBgGradient: 'linear-gradient(180deg, #164E63 0%, #047857 64%, #022C22 100%)',
    petalColor: '#F472B6',
    petalHighlight: '#FBCFE8',
    trailKind: 'sakura',
  },
  france: {
    subtitle: { en: 'Rooftops & Lavender', vi: 'Mái Nhà Paris & Đồng Oải Hương' },
    canvasBgGradient: 'linear-gradient(180deg, #334155 0%, #6B21A8 64%, #2E1065 100%)',
    petalColor: '#C4B5FD',
    petalHighlight: '#FEF08A',
    trailKind: 'sparkle',
  },
  germany: {
    subtitle: { en: 'Castle Hills & Pine Forests', vi: 'Đồi Lâu Đài & Rừng Thông' },
    canvasBgGradient: 'linear-gradient(180deg, #27374D 0%, #064E3B 64%, #022C22 100%)',
    petalColor: '#F59E0B',
    petalHighlight: '#FDE68A',
    trailKind: 'leaf',
  },
  'south-korea': {
    subtitle: { en: 'Hanok Courtyards & Lanterns', vi: 'Sân Nhà Hanok & Đèn Lồng' },
    canvasBgGradient: 'linear-gradient(180deg, #1E3A8A 0%, #0F766E 64%, #042F2E 100%)',
    petalColor: '#FB923C',
    petalHighlight: '#FDE047',
    trailKind: 'lantern',
  },
  thailand: {
    subtitle: { en: 'Temple Spires & River Markets', vi: 'Tháp Chùa Vàng & Chợ Nổi' },
    canvasBgGradient: 'linear-gradient(180deg, #0C4A6E 0%, #047857 64%, #022C22 100%)',
    petalColor: '#FACC15',
    petalHighlight: '#FEF9C3',
    trailKind: 'sparkle',
  },
};

const FLOATING_PARTICLES = [
  { id: 1, left: '14%', top: 140, delay: '0s', duration: '9.5s', size: 8 },
  { id: 2, left: '78%', top: 230, delay: '1.8s', duration: '11s', size: 7 },
  { id: 3, left: '26%', top: 410, delay: '0.7s', duration: '10.2s', size: 9 },
  { id: 4, left: '72%', top: 560, delay: '2.9s', duration: '9.8s', size: 7 },
  { id: 5, left: '19%', top: 730, delay: '1.2s', duration: '10.8s', size: 8 },
  { id: 6, left: '83%', top: 890, delay: '3.5s', duration: '9.4s', size: 8 },
  { id: 7, left: '22%', top: 1080, delay: '0.4s', duration: '11.2s', size: 7 },
  { id: 8, left: '76%', top: 1240, delay: '2.1s', duration: '10s', size: 9 },
  { id: 9, left: '31%', top: 1420, delay: '1.5s', duration: '9.6s', size: 8 },
  { id: 10, left: '69%', top: 1560, delay: '3.1s', duration: '10.5s', size: 7 },
];

const ARRIVAL_BURST_VECTORS = [
  { id: 1, bx: '-34px', by: '-28px', isStar: true },
  { id: 2, bx: '0px', by: '-42px', isStar: false },
  { id: 3, bx: '34px', by: '-28px', isStar: true },
  { id: 4, bx: '42px', by: '4px', isStar: false },
  { id: 5, bx: '28px', by: '32px', isStar: true },
  { id: 6, bx: '-28px', by: '32px', isStar: false },
  { id: 7, bx: '-42px', by: '4px', isStar: true },
  { id: 8, bx: '16px', by: '-36px', isStar: false },
];

const MAP_CANVAS_HEIGHT = 1760;
const NODE_TOP_PADDING = 130;
const NODE_VERTICAL_STEP = 62;

/**
 * Compute deterministic S-curve coordinates for the 25 level nodes in a country.
 */
function computeCountryNodePositions(levelStart: number): NodePosition[] {
  const nodes: NodePosition[] = [];
  for (let i = 0; i < 25; i++) {
    const levelId = levelStart + i;
    const wave = Math.sin(i * 0.68) * 26;
    const xPercent = Math.round((50 + wave) * 10) / 10;
    const yPx = NODE_TOP_PADDING + i * NODE_VERTICAL_STEP;
    nodes.push({
      levelId,
      indexInCountry: i,
      xPercent,
      yPx,
    });
  }
  return nodes;
}

export const WorldMapScreen: React.FC<WorldMapScreenProps> = ({
  onPlayLevel,
  onPlayDaily,
  onOpenPassport,
  onOpenSettings,
  levelPassTransition,
  onClearTransition,
}) => {
  const { t, lang } = useLanguage();
  const [saveData, setSaveData] = useState(() => getPawsportData());

  const allowChangeStartingCountry = canChangeStartingCountry();
  const nextLevelId = getNextUnfinishedLevelId();
  const nextLevel = getCampaignLevel(nextLevelId);
  const streak = getDailyStreak();
  const todayStr = getTodayDateString();
  const dailyCountryId = getDailyCountryId(todayStr);
  const dailyTheme = THEMES[dailyCountryId] || THEMES.japan;
  const isDailyDoneToday = saveData.daily.lastDailyDate === todayStr;

  const countryOrder = saveData.countryOrder;

  // Active country shown on the level map
  const [selectedCountry, setSelectedCountry] = useState<CountryId>(() => {
    if (levelPassTransition?.toLevel) {
      return getCountryForLevel(levelPassTransition.toLevel);
    }
    return getCountryForLevel(nextLevelId);
  });

  // Static / loaded painting URL cache
  const [loadedPaintings, setLoadedPaintings] = useState<Record<CountryId, string>>(() => COUNTRY_PAINTINGS);
  const [imageLoaded, setImageLoaded] = useState<boolean>(true);

  useEffect(() => {
    setImageLoaded(true);
  }, [selectedCountry]);

  // Check prefers-reduced-motion
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);

  // Scroll & Drag Camera Parallax State
  const mapScrollRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState<number>(0);
  const [pointerTilt, setPointerTilt] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Level-Pass Journey & Celebration State
  // 'idle' | 'walking' | 'unlocking'
  const [animPhase, setAnimPhase] = useState<'idle' | 'walking' | 'unlocking'>('idle');
  const [walkProgress, setWalkProgress] = useState<number>(1);
  const [mascotPos, setMascotPos] = useState<{
    xPercent: number;
    yPx: number;
    hopOffsetPx: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);
  const [dustPuffs, setDustPuffs] = useState<DustPuff[]>([]);
  const [trailParticles, setTrailParticles] = useState<TrailParticle[]>([]);
  const [unlockingLevelId, setUnlockingLevelId] = useState<number | null>(null);
  const [justUnlockedBadgeLevelId, setJustUnlockedBadgeLevelId] = useState<number | null>(null);

  const rafRef = useRef<number>(0);
  const unlockTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [arrivalBanner, setArrivalBanner] = useState<{ countryId: CountryId; key: string } | null>(null);

  const selectedCountryStats = getCountryStats(selectedCountry);
  const selectedTheme = THEMES[selectedCountry] || THEMES.uk;

  const triggerCountryArrivalBanner = useCallback((cid: CountryId, tag: string) => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setArrivalBanner({ countryId: cid, key: `${cid}-${tag}` });
    bannerTimerRef.current = setTimeout(() => {
      setArrivalBanner(null);
    }, 2200);
  }, []);

  useEffect(() => {
    triggerCountryArrivalBanner(selectedCountry, 'arrive');
    return () => {
      if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    };
  }, [selectedCountry, triggerCountryArrivalBanner]);

  const nodes = useMemo(
    () => computeCountryNodePositions(selectedCountryStats.levelStart),
    [selectedCountryStats.levelStart]
  );

  // Tap-to-skip handler: immediately jump to the end state of the journey animation
  const skipJourneyAnimation = useCallback(() => {
    if (animPhase === 'idle') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);

    const targetLvl = unlockingLevelId ?? levelPassTransition?.toLevel ?? nextLevelId;
    const targetNode = nodes.find((n) => n.levelId === targetLvl);
    if (targetNode && mapScrollRef.current) {
      const containerH = mapScrollRef.current.clientHeight || 420;
      mapScrollRef.current.scrollTo({
        top: Math.max(0, targetNode.yPx - containerH * 0.46),
        behavior: 'auto',
      });
    }

    setAnimPhase('idle');
    setWalkProgress(1);
    setUnlockingLevelId(null);
    setJustUnlockedBadgeLevelId(targetLvl);
    setMascotPos(null);
    setDustPuffs([]);
    setTrailParticles([]);
    setArrivalBanner(null);
    onClearTransition?.();
  }, [animPhase, unlockingLevelId, levelPassTransition, nextLevelId, nodes, onClearTransition]);

  // Sync selected country and trigger Level-Pass transition when levelPassTransition arrives
  useEffect(() => {
    setSaveData(getPawsportData());
  }, [levelPassTransition]);

  useEffect(() => {
    if (!levelPassTransition) {
      setAnimPhase('idle');
      setWalkProgress(1);
      setMascotPos(null);
      setUnlockingLevelId(null);
      setDustPuffs([]);
      setTrailParticles([]);
      return;
    }

    const { fromLevel, toLevel } = levelPassTransition;
    const fromCountry = getCountryForLevel(fromLevel);
    const targetCountry = getCountryForLevel(toLevel);
    setSelectedCountry(targetCountry);
    if (fromCountry !== targetCountry || fromLevel === 1) {
      triggerCountryArrivalBanner(targetCountry, `${fromLevel}-${toLevel}`);
    }

    const cStats = getCountryStats(targetCountry);
    const countryNodes = computeCountryNodePositions(cStats.levelStart);
    const fromNode = countryNodes.find((n) => n.levelId === fromLevel);
    const toNode = countryNodes.find((n) => n.levelId === toLevel);

    if (!toNode) {
      onClearTransition?.();
      return;
    }

    // Reduced motion or cross-country transition without fromNode in same country:
    // No walk — just the node pop + golden ring, immediately!
    if (prefersReducedMotion || !fromNode) {
      setAnimPhase('unlocking');
      setWalkProgress(1);
      setUnlockingLevelId(toLevel);
      setJustUnlockedBadgeLevelId(toLevel);
      setMascotPos({
        xPercent: toNode.xPercent,
        yPx: toNode.yPx,
        hopOffsetPx: 0,
        scaleX: 1,
        scaleY: 1,
      });

      if (mapScrollRef.current) {
        const containerH = mapScrollRef.current.clientHeight || 420;
        mapScrollRef.current.scrollTo({
          top: Math.max(0, toNode.yPx - containerH * 0.46),
          behavior: 'auto',
        });
      }

      unlockTimerRef.current = setTimeout(() => {
        setAnimPhase('idle');
        setUnlockingLevelId(null);
        setMascotPos(null);
        onClearTransition?.();
      }, 650);

      return () => {
        if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
      };
    }

    // Brisk Walk (~1,050ms) + Arrival Celebration (~850ms) = ~1.90s total
    const walkDurationMs = 1050;
    const arrivalDurationMs = 850;

    setAnimPhase('walking');
    setWalkProgress(0);
    setUnlockingLevelId(toLevel);
    setJustUnlockedBadgeLevelId(toLevel);
    setMascotPos({
      xPercent: fromNode.xPercent,
      yPx: fromNode.yPx,
      hopOffsetPx: 0,
      scaleX: 1.08,
      scaleY: 0.92,
    });
    const transitionPrefix = `${fromLevel}-${toLevel}`;
    setDustPuffs([{ id: `${transitionPrefix}-puff-1`, xPercent: fromNode.xPercent, yPx: fromNode.yPx }]);
    setTrailParticles([
      { id: `${transitionPrefix}-trail-0`, xPercent: fromNode.xPercent, yPx: fromNode.yPx - 14, driftX: -6 },
    ]);

    if (mapScrollRef.current) {
      const containerH = mapScrollRef.current.clientHeight || 420;
      mapScrollRef.current.scrollTop = Math.max(0, fromNode.yPx - containerH * 0.46);
    }

    const startTime = performance.now();
    let spawnedHop2 = false;
    let spawnedHop3 = false;
    let lastTrailStep = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const rawT = Math.min(1, elapsed / walkDurationMs);
      // Smooth ease-in-out progress
      const easeT = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;
      setWalkProgress(easeT);

      const curX = fromNode.xPercent + (toNode.xPercent - fromNode.xPercent) * easeT;
      const curY = fromNode.yPx + (toNode.yPx - fromNode.yPx) * easeT;

      // 3 cheerful hops along the path with squash-and-stretch
      const hopSine = Math.abs(Math.sin(rawT * Math.PI * 3));
      const hopArc = hopSine * 22;
      // Squash on landing (hopSine near 0), stretch near apex (hopSine near 1)
      const scaleX = Number((1.11 - hopSine * 0.19).toFixed(3));
      const scaleY = Number((0.89 + hopSine * 0.21).toFixed(3));

      setMascotPos({
        xPercent: curX,
        yPx: curY,
        hopOffsetPx: hopArc,
        scaleX,
        scaleY,
      });

      // Smoothly pan camera every frame to keep mascot comfortably in frame on 390px mobile
      if (mapScrollRef.current) {
        const containerH = mapScrollRef.current.clientHeight || 420;
        const targetScroll = Math.max(0, curY - containerH * 0.46);
        mapScrollRef.current.scrollTop = targetScroll;
      }

      // Stream country-accent trail particles behind the mascot
      const trailStep = Math.floor(rawT * 7);
      if (trailStep > lastTrailStep && rawT < 0.96) {
        lastTrailStep = trailStep;
        const jitterX = (trailStep % 2 === 0 ? 1 : -1) * 2.2;
        const nextParticleId = `${transitionPrefix}-trail-${trailStep}`;
        setTrailParticles((prev) =>
          prev.some((p) => p.id === nextParticleId)
            ? prev
            : [
                ...prev.slice(-7),
                {
                  id: nextParticleId,
                  xPercent: curX + jitterX,
                  yPx: curY - 16 - hopArc * 0.45,
                  driftX: trailStep % 2 === 0 ? 8 : -8,
                },
              ]
        );
      }

      if (!spawnedHop2 && rawT >= 0.33) {
        spawnedHop2 = true;
        feedback.playTap();
        const puff2Id = `${transitionPrefix}-puff-2`;
        setDustPuffs((prev) =>
          prev.some((p) => p.id === puff2Id)
            ? prev
            : [...prev, { id: puff2Id, xPercent: curX, yPx: curY }]
        );
      }

      if (!spawnedHop3 && rawT >= 0.67) {
        spawnedHop3 = true;
        feedback.playTap();
        const puff3Id = `${transitionPrefix}-puff-3`;
        setDustPuffs((prev) =>
          prev.some((p) => p.id === puff3Id)
            ? prev
            : [...prev, { id: puff3Id, xPercent: curX, yPx: curY }]
        );
      }

      if (rawT < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Arrived at toNode: trigger Unlock Pop + Golden Ring + Star/Accent Burst + Mascot 2-Hop Celebration!
        feedback.playPlacement();
        setAnimPhase('unlocking');
        setWalkProgress(1);
        setMascotPos({
          xPercent: toNode.xPercent,
          yPx: toNode.yPx,
          hopOffsetPx: 0,
          scaleX: 1,
          scaleY: 1,
        });
        const puff4Id = `${transitionPrefix}-puff-4`;
        setDustPuffs((prev) =>
          prev.some((p) => p.id === puff4Id)
            ? prev
            : [...prev, { id: puff4Id, xPercent: toNode.xPercent, yPx: toNode.yPx }]
        );

        unlockTimerRef.current = setTimeout(() => {
          setAnimPhase('idle');
          setUnlockingLevelId(null);
          setMascotPos(null);
          setDustPuffs([]);
          setTrailParticles([]);
          onClearTransition?.();
        }, arrivalDurationMs);
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (unlockTimerRef.current) clearTimeout(unlockTimerRef.current);
    };
  }, [levelPassTransition, prefersReducedMotion]);

  // Center map scroll on active node when switching countries manually
  useEffect(() => {
    if (levelPassTransition) return;
    if (!mapScrollRef.current) return;

    const targetLvl =
      nextLevelId >= selectedCountryStats.levelStart &&
      nextLevelId <= selectedCountryStats.levelEnd
        ? nextLevelId
        : selectedCountryStats.levelStart;

    const targetNode = nodes.find((n) => n.levelId === targetLvl) || nodes[0];
    if (targetNode) {
      const containerH = mapScrollRef.current.clientHeight || 420;
      mapScrollRef.current.scrollTo({
        top: Math.max(0, targetNode.yPx - containerH * 0.45),
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [selectedCountry]);

  const handleSelectStartingCountry = (c: CountryId) => {
    if (setStartingCountry(c)) {
      const updated = getPawsportData();
      setSaveData({ ...updated });
      setSelectedCountry(c);
    }
  };

  const handleMapScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
    const relY = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
    setPointerTilt({
      x: Math.round(relX * 10 * 10) / 10,
      y: Math.round(relY * 8 * 10) / 10,
    });
  };

  // Build SVG path strings for the slim dotted connector trail between consecutive nodes,
  // including progressive dot lighting along the active walk segment!
  const { svgPathData, completedPathData, progressiveWalkPathData, lockedPathData } = useMemo(() => {
    if (nodes.length === 0) {
      return {
        svgPathData: '',
        completedPathData: '',
        progressiveWalkPathData: '',
        lockedPathData: '',
      };
    }
    let full = `M ${nodes[0].xPercent} ${nodes[0].yPx}`;
    let comp = '';
    let progWalk = '';
    let lock = '';

    for (let i = 0; i < nodes.length - 1; i++) {
      const curr = nodes[i];
      const next = nodes[i + 1];
      const midY = (curr.yPx + next.yPx) / 2;
      const seg = ` C ${curr.xPercent} ${midY}, ${next.xPercent} ${midY}, ${next.xPercent} ${next.yPx}`;
      full += seg;

      const isActiveWalkSegment =
        animPhase === 'walking' && unlockingLevelId !== null && next.levelId === unlockingLevelId;

      if (isActiveWalkSegment) {
        // Progressive lighting: dots behind the mascot glow warm amber, dots ahead stay dim
        const interpX = curr.xPercent + (next.xPercent - curr.xPercent) * walkProgress;
        const interpY = curr.yPx + (next.yPx - curr.yPx) * walkProgress;
        const progMidY = (curr.yPx + interpY) / 2;
        progWalk = `M ${curr.xPercent} ${curr.yPx} C ${curr.xPercent} ${progMidY}, ${interpX} ${progMidY}, ${interpX} ${interpY}`;

        if (!lock) lock = `M ${curr.xPercent} ${curr.yPx}`;
        lock += seg;
      } else if (next.levelId <= nextLevelId && !selectedCountryStats.isLocked) {
        if (!comp) comp = `M ${curr.xPercent} ${curr.yPx}`;
        comp += seg;
      } else {
        if (!lock) lock = `M ${curr.xPercent} ${curr.yPx}`;
        lock += seg;
      }
    }
    return {
      svgPathData: full,
      completedPathData: comp,
      progressiveWalkPathData: progWalk,
      lockedPathData: lock,
    };
  }, [nodes, nextLevelId, selectedCountryStats.isLocked, animPhase, unlockingLevelId, walkProgress]);

  // Determine where the resting cat mascot stands when not walking
  const activeNodeInCountry = useMemo(() => {
    if (
      nextLevelId >= selectedCountryStats.levelStart &&
      nextLevelId <= selectedCountryStats.levelEnd
    ) {
      return nodes.find((n) => n.levelId === nextLevelId) || nodes[0];
    }
    if (selectedCountryStats.isCompleted) {
      return nodes[nodes.length - 1];
    }
    return null;
  }, [nodes, nextLevelId, selectedCountryStats]);

  const paintingParallaxX = prefersReducedMotion ? 0 : pointerTilt.x * 0.45;
  const paintingParallaxY = prefersReducedMotion ? 0 : pointerTilt.y * 0.45;

  // Subtle camera zoom-in during walk and zoom back out on arrival/idle
  const cameraZoomScale =
    !prefersReducedMotion && animPhase === 'walking' ? 1.036 : 1;

  const mapMeta = COUNTRY_MAP_META[selectedCountry] || COUNTRY_MAP_META.uk;
  const activePaintingUrl = loadedPaintings[selectedCountry] || '';

  return (
    <div className="relative h-screen w-full select-none overflow-hidden font-sans bg-[#0B1528] text-amber-50">
      {/* Subtle Ambient Backdrop matching current country's painted map */}
      <div
        className="fixed inset-0 z-0 transition-all duration-300"
        style={{
          background: mapMeta.canvasBgGradient,
        }}
      >
        {activePaintingUrl && (
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-25 blur-xl scale-110 pointer-events-none"
            style={{
              backgroundImage: `url(${activePaintingUrl})`,
            }}
          />
        )}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(9, 20, 38, 0.72) 0%, rgba(15, 38, 62, 0.64) 50%, rgba(6, 36, 32, 0.76) 100%)',
          }}
        />
      </div>

      {/* Main Layout Container (Safe on 390px mobile, zero overlapping UI) */}
      <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col justify-between p-2.5 sm:p-4 overflow-hidden gap-2">
        {/* 1. Top App Bar */}
        <header
          className="flex items-center justify-between rounded-2xl border bg-[#0F172A]/90 px-2.5 py-2 sm:px-4 sm:py-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md shrink-0 gap-2"
          style={{ borderColor: `${mapMeta.petalColor}40` }}
        >
          {/* Logo & Title */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <img
              src={pawsportLogo}
              alt="Pawsport"
              className="h-8 w-8 sm:h-11 sm:w-11 object-contain drop-shadow-md rounded-xl shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h1 className="font-heading text-base sm:text-xl font-black tracking-wide text-amber-50 leading-none truncate">
                {t.gameTitle}
              </h1>
              <span className="text-[10px] font-bold text-amber-300/80 block truncate mt-0.5">
                {selectedTheme.flagEmoji} {selectedTheme.name[lang] || selectedTheme.name.en}
              </span>
            </div>
          </div>

          {/* Quick Action Navigation */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Daily Puzzle Button */}
            <button
              type="button"
              onClick={onPlayDaily}
              className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-amber-500/40 bg-[#7C2D12]/90 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-amber-100 shadow-sm hover:bg-[#9A3412] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Calendar className="h-3.5 w-3.5 text-amber-300 shrink-0" />
              <span className="hidden sm:inline">{t.daily.title}</span>
              <span className="flex items-center gap-0.5 font-black text-amber-300">
                <Flame className="h-3.5 w-3.5 fill-amber-400 text-amber-300 shrink-0" />
                {streak}
              </span>
            </button>

            {/* Passport Book Button */}
            <button
              type="button"
              onClick={() => onOpenPassport(selectedCountry)}
              className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-purple-400/40 bg-[#3B0764]/90 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-purple-100 shadow-sm hover:bg-[#581C87] active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <BookOpen className="h-3.5 w-3.5 text-purple-300 shrink-0" />
              <span className="hidden sm:inline">{t.map.openPassport}</span>
            </button>

            {/* Settings Button */}
            <button
              type="button"
              onClick={onOpenSettings}
              className="rounded-xl border border-slate-500/40 bg-slate-800/90 p-1.5 sm:p-2 text-amber-100 shadow-sm hover:bg-slate-700 active:scale-95 transition-all cursor-pointer shrink-0"
              aria-label="Settings"
            >
              <Settings className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </header>

        {/* Starting Country Selector (Shown only before Level 1 is completed) */}
        {allowChangeStartingCountry && (
          <div className="rounded-2xl border border-amber-400/50 bg-[#1E293B]/95 p-2.5 sm:p-3 shadow-lg backdrop-blur-md shrink-0">
            <div className="mb-1.5 flex items-center gap-1.5">
              <Compass className="h-4 w-4 text-amber-400 shrink-0" />
              <span className="text-xs font-extrabold text-amber-200">
                {t.map.startPrompt}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
              {ALL_COUNTRIES.map((cid) => {
                const cTheme = THEMES[cid] || THEMES.uk;
                const isSelected = saveData.startingCountry === cid;
                return (
                  <button
                    key={cid}
                    type="button"
                    onClick={() => handleSelectStartingCountry(cid)}
                    className={`flex items-center justify-center sm:justify-start gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/25 text-amber-100 shadow-xs scale-[1.02]'
                        : 'border-slate-600/60 bg-slate-800/80 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <span className="text-base">{cTheme.flagEmoji}</span>
                    <span className="truncate hidden sm:inline">
                      {cTheme.name[lang] || cTheme.name.en}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* 2. 8-Country Stop Selector Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 px-0.5 shrink-0 no-scrollbar">
          {countryOrder.map((cid, idx) => {
            const cTheme = THEMES[cid] || THEMES.uk;
            const stats = getCountryStats(cid);
            const isSelected = selectedCountry === cid;
            const isCurrentStop =
              nextLevelId >= stats.levelStart && nextLevelId <= stats.levelEnd;

            return (
              <div
                key={cid}
                data-country-chip={cid}
                onClick={() => {
                  feedback.playTap();
                  setSelectedCountry(cid);
                }}
                className={`group flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'border-amber-400 bg-[#1E293B] text-amber-100 shadow-[0_0_12px_rgba(245,158,11,0.3)]'
                    : stats.isLocked
                    ? 'border-slate-700/60 bg-[#0F172A]/75 text-slate-400 opacity-80'
                    : 'border-slate-600/60 bg-[#0F172A]/90 text-slate-200 hover:border-amber-400/50'
                }`}
              >
                <span className="text-base leading-none">{cTheme.flagEmoji}</span>
                <div className="text-left leading-tight">
                  <div className="flex items-center gap-1">
                    <span className="font-heading text-xs font-extrabold whitespace-nowrap">
                      {idx + 1}. {cTheme.name[lang] || cTheme.name.en}
                    </span>
                    {stats.isGold ? (
                      <Award className="h-3 w-3 text-amber-400 shrink-0" />
                    ) : stats.isCompleted ? (
                      <CheckCircle className="h-3 w-3 text-emerald-400 shrink-0" />
                    ) : stats.isLocked ? (
                      <Lock className="h-3 w-3 text-slate-400 shrink-0" />
                    ) : isCurrentStop ? (
                      <Sparkles className="h-3 w-3 text-pink-400 shrink-0" />
                    ) : null}
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-amber-300/90">
                    <span className="flex items-center gap-0.5">
                      <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                      {stats.totalStars}/75
                    </span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-300">
                      {stats.levelStart}–{stats.levelEnd}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Painted Level Map Viewport (Tapping during journey animation skips straight to end state) */}
        <main
          ref={mapScrollRef}
          onScroll={handleMapScroll}
          onPointerMove={handlePointerMove}
          onClick={() => {
            if (animPhase !== 'idle') {
              skipJourneyAnimation();
            }
          }}
          data-journey-phase={animPhase}
          className="relative flex-1 min-h-0 w-full overflow-y-auto overflow-x-hidden rounded-3xl border-2 border-amber-500/35 shadow-[inset_0_4px_24px_rgba(0,0,0,0.65)] transition-colors duration-300"
          style={{
            background: mapMeta.canvasBgGradient,
          }}
        >
          {/* Sticky Country Chapter Banner inside Map */}
          <div
            className="sticky top-2 z-30 mx-2.5 flex items-center justify-between rounded-2xl border bg-[#0F172A]/88 px-3 py-1.5 backdrop-blur-md shadow-md gap-2"
            style={{ borderColor: `${mapMeta.petalColor}45` }}
          >
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span className="text-xl shrink-0">{selectedTheme.flagEmoji}</span>
              <div className="min-w-0 flex-1">
                <div className="font-heading text-xs sm:text-sm font-bold text-amber-100 truncate">
                  {selectedTheme.name[lang] || selectedTheme.name.en} —{' '}
                  <span className="text-amber-300">
                    {mapMeta.subtitle[lang] || mapMeta.subtitle.en}
                  </span>
                </div>
                <div className="text-[10px] text-emerald-300 font-semibold truncate">
                  {t.map.levelsRange
                    .replace('{start}', String(selectedCountryStats.levelStart))
                    .replace('{end}', String(selectedCountryStats.levelEnd))}{' '}
                  • {selectedCountryStats.completedLevels}/25 {t.map.completedBadge}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPassport(selectedCountry);
              }}
              className="rounded-xl border border-amber-400/40 bg-amber-500/20 px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-amber-500/30 active:scale-95 transition-all shrink-0 cursor-pointer whitespace-nowrap"
            >
              {t.map.openPassport}
            </button>
          </div>

          {/* Country Arrival Banner (~250ms fade/slide in over map art, auto-dismisses or dismisses on tap, never blocks PLAY or shifts layout) */}
          {arrivalBanner && arrivalBanner.countryId === selectedCountry && (
            <div className="sticky top-14 z-35 h-0 w-full flex justify-center overflow-visible pointer-events-none">
              <div
                key={arrivalBanner.key}
                data-country-arrival-banner="true"
                onClick={(e) => {
                  e.stopPropagation();
                  setArrivalBanner(null);
                }}
                className="pointer-events-auto mt-1 h-fit w-fit max-w-[90%] cursor-pointer select-none rounded-full border-2 bg-[#0F172A]/92 px-3.5 py-1 text-center shadow-[0_6px_18px_rgba(0,0,0,0.55)] backdrop-blur-md animate-country-arrival-banner"
                style={{
                  borderColor: mapMeta.petalColor,
                  boxShadow: `0 0 14px ${mapMeta.petalColor}55, 0 6px 16px rgba(0,0,0,0.5)`,
                }}
              >
                <div className="flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wide text-amber-50 whitespace-nowrap">
                  <span>{selectedTheme.flagEmoji}</span>
                  <span>{selectedTheme.name[lang] || selectedTheme.name.en}</span>
                  <span style={{ color: mapMeta.petalHighlight }}>•</span>
                  <span style={{ color: mapMeta.petalHighlight }}>
                    {t.map.levelsRange
                      .replace('{start}', String(selectedCountryStats.levelStart))
                      .replace('{end}', String(selectedCountryStats.levelEnd))}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Scrollable Painted World Canvas with subtle camera zoom during mascot walk */}
          <div
            data-testid="map-journey-camera"
            className="relative w-full overflow-hidden transition-transform duration-500 ease-in-out"
            style={{
              height: `${MAP_CANVAS_HEIGHT}px`,
              transform: `scale(${cameraZoomScale})`,
              transformOrigin: mascotPos
                ? `${mascotPos.xPercent}% ${mascotPos.yPx}px`
                : '50% 35%',
            }}
          >
            {/* Tidy centered loading indicator when image is decoding/loading */}
            {!imageLoaded && (
              <div
                data-testid="map-painting-loading"
                className="absolute inset-0 z-1 flex flex-col items-center justify-center p-4 text-center pointer-events-none"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-black/40 border border-white/20 backdrop-blur-md shadow-lg animate-pulse mb-2">
                  <Compass className="h-6 w-6 text-amber-300 animate-spin" style={{ animationDuration: '3s' }} />
                </div>
                <span className="text-xs font-bold text-amber-100 tracking-wide drop-shadow-sm">
                  {lang === 'vi' ? 'Đang tải cảnh quan...' : 'Loading sanctuary scenery...'}
                </span>
                <span className="text-[10px] text-amber-300/80 mt-0.5">
                  {selectedTheme.flagEmoji} {selectedTheme.name[lang] || selectedTheme.name.en}
                </span>
              </div>
            )}

            {/* Full-Bleed Country Painting Background (cover, centered on path area) */}
            {activePaintingUrl && (
              <img
                key={selectedCountry}
                src={activePaintingUrl}
                alt={`${selectedTheme.name.en} painted map`}
                data-map-painting={selectedCountry}
                data-map-asset={COUNTRY_PAINTING_FILES[selectedCountry]}
                decoding="async"
                onLoad={() => setImageLoaded(true)}
                className={`pointer-events-none absolute inset-0 z-0 h-full w-full object-cover object-center select-none transition-all duration-300 ${
                  imageLoaded ? 'opacity-100' : 'opacity-0'
                }`}
                style={{
                  transform: prefersReducedMotion
                    ? 'none'
                    : `translate3d(${paintingParallaxX}px, ${paintingParallaxY}px, 0) scale(1.02)`,
                }}
              />
            )}

            {/* Soft Localized Dark Scrim Behind the Central Node Column (Does NOT darken the whole painting) */}
            <div
              data-testid="localized-node-column-scrim"
              className="pointer-events-none absolute inset-y-0 left-[14%] right-[14%] z-5"
              style={{
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(8, 13, 26, 0.20) 24%, rgba(8, 13, 26, 0.28) 50%, rgba(8, 13, 26, 0.20) 76%, transparent 100%)',
              }}
              aria-hidden="true"
            />

            {/* Light Life Overlay: Gentle Floating Petals / Leaves (CSS transform/opacity only) */}
            <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
              {FLOATING_PARTICLES.map((p) => (
                <span
                  key={p.id}
                  data-testid="map-floating-particle"
                  className="animate-leaf-drift absolute rounded-tl-full rounded-br-full shadow-xs"
                  style={{
                    left: p.left,
                    top: `${p.top}px`,
                    width: `${p.size}px`,
                    height: `${Math.round(p.size * 0.72)}px`,
                    background: `linear-gradient(135deg, ${mapMeta.petalHighlight}, ${mapMeta.petalColor})`,
                    animationDelay: p.delay,
                    animationDuration: p.duration,
                  }}
                />
              ))}
            </div>

            {/* =====================================================
                SLIM DOTTED CONNECTOR TRAIL BETWEEN CONSECUTIVE NODES
                - Small soft dots so the painting's own path stays the star
                - Completed sections' dots glow warm amber
                - Active walk segment lights up progressively as mascot walks
                - Locked sections stay dim
               ===================================================== */}
            <svg
              viewBox={`0 0 100 ${MAP_CANVAS_HEIGHT}`}
              preserveAspectRatio="none"
              data-testid="dotted-connector-trail"
              className="pointer-events-none absolute inset-0 z-15 h-full w-full"
            >
              {/* Subtle soft shadow dots for contrast over bright painted areas */}
              <path
                d={svgPathData}
                transform="translate(0.3, 1.5)"
                fill="none"
                stroke="rgba(2, 6, 23, 0.55)"
                strokeWidth="1.9"
                strokeDasharray="0.9 5.2"
                strokeLinecap="round"
              />

              {/* LOCKED SECTIONS: Dim soft dots */}
              {lockedPathData && (
                <path
                  data-testid="dotted-trail-locked"
                  d={lockedPathData}
                  fill="none"
                  stroke="rgba(203, 213, 225, 0.48)"
                  strokeWidth="1.35"
                  strokeDasharray="0.9 5.2"
                  strokeLinecap="round"
                />
              )}

              {/* COMPLETED SECTIONS: Warm glowing amber dots */}
              {completedPathData && (
                <>
                  <path
                    data-testid="dotted-trail-completed-glow"
                    d={completedPathData}
                    fill="none"
                    stroke="rgba(245, 158, 11, 0.48)"
                    strokeWidth="3.4"
                    strokeDasharray="1.1 5.0"
                    strokeLinecap="round"
                  />
                  <path
                    data-testid="dotted-trail-completed"
                    d={completedPathData}
                    fill="none"
                    stroke="#FDE047"
                    strokeWidth="1.65"
                    strokeDasharray="1.1 5.0"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* PROGRESSIVE WALK LIGHTING: Dots already passed by the mascot glow warm amber */}
              {progressiveWalkPathData && (
                <>
                  <path
                    data-testid="dotted-trail-progressive-glow"
                    d={progressiveWalkPathData}
                    fill="none"
                    stroke="rgba(251, 191, 36, 0.65)"
                    strokeWidth="3.8"
                    strokeDasharray="1.1 5.0"
                    strokeLinecap="round"
                  />
                  <path
                    data-testid="dotted-trail-progressive"
                    d={progressiveWalkPathData}
                    fill="none"
                    stroke="#FEF08A"
                    strokeWidth="1.85"
                    strokeDasharray="1.1 5.0"
                    strokeLinecap="round"
                  />
                </>
              )}
            </svg>

            {/* =====================================================
                COUNTRY-ACCENT TRAIL PARTICLES STREAMING BEHIND MASCOT
               ===================================================== */}
            {trailParticles.map((tp) => (
              <div
                key={tp.id}
                data-testid="mascot-trail-particle"
                data-trail-kind={mapMeta.trailKind}
                className="pointer-events-none absolute z-25 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${tp.xPercent}%`,
                  top: `${tp.yPx}px`,
                  ['--drift-x' as string]: `${tp.driftX}px`,
                }}
              >
                {mapMeta.trailKind === 'lantern' ? (
                  <span
                    className="animate-trail-particle block h-3 w-3 rounded-full shadow-[0_0_8px_#FB923C]"
                    style={{
                      background: `radial-gradient(circle, ${mapMeta.petalHighlight} 0%, ${mapMeta.petalColor} 80%)`,
                    }}
                  />
                ) : mapMeta.trailKind === 'sparkle' ? (
                  <span
                    className="animate-trail-particle block text-xs leading-none font-black drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)]"
                    style={{ color: mapMeta.petalHighlight }}
                  >
                    ✦
                  </span>
                ) : (
                  <span
                    className="animate-trail-particle block h-2.5 w-3.5 rounded-tl-full rounded-br-full shadow-xs"
                    style={{
                      background: `linear-gradient(135deg, ${mapMeta.petalHighlight}, ${mapMeta.petalColor})`,
                    }}
                  />
                )}
              </div>
            ))}

            {/* =====================================================
                DUST PUFFS (Spawned at each landing hop)
               ===================================================== */}
            {dustPuffs.map((puff) => (
              <div
                key={puff.id}
                data-testid="mascot-dust-puff"
                className="pointer-events-none absolute z-25 -translate-x-1/2 -translate-y-1/2"
                style={{
                  left: `${puff.xPercent}%`,
                  top: `${puff.yPx}px`,
                }}
              >
                <div className="flex items-center gap-1 animate-dust-puff">
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-200/80 blur-[1px]" />
                  <span className="h-4.5 w-4.5 rounded-full bg-white/85 blur-[1px] -mt-1" />
                  <span className="h-3.5 w-3.5 rounded-full bg-amber-100/80 blur-[1px]" />
                </div>
              </div>
            ))}

            {/* =====================================================
                25 LEVEL NODES FOR SELECTED COUNTRY
               ===================================================== */}
            {nodes.map((node) => {
              const stat = saveData.levelStats[node.levelId];
              const isCompleted = !!stat?.completed;
              const starsEarned = stat?.stars || 0;

              const isBeingWalkedTo =
                animPhase === 'walking' && unlockingLevelId === node.levelId;
              const isUnlockingNow =
                animPhase === 'unlocking' && unlockingLevelId === node.levelId;

              const isCurrent =
                node.levelId === nextLevelId && !isBeingWalkedTo;
              const isLocked =
                selectedCountryStats.isLocked ||
                node.levelId > nextLevelId ||
                isBeingWalkedTo;

              const showOvershootPlayBadge =
                isUnlockingNow || justUnlockedBadgeLevelId === node.levelId;

              return (
                <div
                  key={node.levelId}
                  style={{
                    left: `${node.xPercent}%`,
                    top: `${node.yPx}px`,
                  }}
                  className="absolute z-20 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                >
                  {/* Soft Warm Glow Pulse Washing Over Nearby Painting Area Once on Arrival */}
                  {isUnlockingNow && (
                    <div
                      data-testid="arrival-painting-glow"
                      className="pointer-events-none absolute -inset-28 z-0 rounded-full animate-painting-warm-wash"
                      style={{
                        background:
                          'radial-gradient(circle, rgba(251, 191, 36, 0.46) 0%, rgba(245, 158, 11, 0.22) 42%, transparent 72%)',
                      }}
                      aria-hidden="true"
                    />
                  )}

                  {/* Soft Localized Radial Scrim Behind Individual Node & Label */}
                  <span
                    className="pointer-events-none absolute -inset-4 rounded-full"
                    style={{
                      background:
                        'radial-gradient(circle, rgba(8, 13, 26, 0.46) 0%, rgba(8, 13, 26, 0.22) 55%, transparent 76%)',
                    }}
                    aria-hidden="true"
                  />

                  {/* Subtle Sparkles Near the Current Node */}
                  {isCurrent && (
                    <div
                      data-testid="current-node-sparkles"
                      className="pointer-events-none absolute -inset-6 z-15"
                      aria-hidden="true"
                    >
                      <Sparkles
                        className="animate-sparkle-twinkle absolute -left-1 -top-1 h-4 w-4 text-amber-200 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                      />
                      <Sparkles
                        className="animate-sparkle-twinkle absolute -right-1 top-1 h-3.5 w-3.5 text-yellow-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                        style={{ animationDelay: '0.9s' }}
                      />
                      <Sparkles
                        className="animate-sparkle-twinkle absolute -bottom-1 left-1 h-3 w-3 text-amber-100 drop-shadow-[0_1px_3px_rgba(0,0,0,0.8)]"
                        style={{ animationDelay: '1.6s' }}
                      />
                    </div>
                  )}

                  {/* Expanding Golden Ring + Burst of Stars & Country-Accent Particles on Arrival */}
                  {isUnlockingNow && (
                    <>
                      <div
                        data-testid="arrival-golden-ring"
                        className="pointer-events-none absolute -inset-2 z-15 rounded-full border-3 border-amber-300 shadow-[0_0_20px_rgba(251,191,36,0.9)] animate-arrival-ring"
                        aria-hidden="true"
                      />
                      <div
                        data-testid="arrival-particle-burst"
                        className="pointer-events-none absolute inset-0 z-25 flex items-center justify-center"
                        aria-hidden="true"
                      >
                        {ARRIVAL_BURST_VECTORS.map((vec) => (
                          <span
                            key={vec.id}
                            className="animate-arrival-burst absolute flex items-center justify-center"
                            style={{
                              ['--burst-x' as string]: vec.bx,
                              ['--burst-y' as string]: vec.by,
                            }}
                          >
                            {vec.isStar ? (
                              <span className="text-xs font-black text-amber-300 drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                                ★
                              </span>
                            ) : (
                              <span
                                className="h-2.5 w-3.5 rounded-tl-full rounded-br-full shadow-sm"
                                style={{
                                  background: `linear-gradient(135deg, ${mapMeta.petalHighlight}, ${mapMeta.petalColor})`,
                                }}
                              />
                            )}
                          </span>
                        ))}
                      </div>
                    </>
                  )}

                  {/* 3D Circular Stone Plaza / Plinth + Soft Elliptical Bottom-Right Ground Shadow */}
                  <div
                    data-testid="node-plaza-plinth"
                    className="pointer-events-none absolute top-7 h-6 w-16 sm:w-17 flex items-center justify-center"
                  >
                    <span className="absolute inset-0 translate-x-1.5 translate-y-1 rounded-full bg-slate-950/65 blur-[2px]" />
                    <span
                      className={`relative h-5 w-15 rounded-full border-t-2 border-l-2 shadow-inner ${
                        isCurrent || isUnlockingNow
                          ? 'border-amber-200/80 bg-gradient-to-br from-amber-700 to-stone-900'
                          : isCompleted
                          ? 'border-amber-100/65 bg-gradient-to-br from-stone-500 to-stone-800'
                          : 'border-slate-400/40 bg-gradient-to-br from-slate-700 to-slate-900'
                      }`}
                    />
                  </div>

                  {/* 3D Tactile Level Node Button */}
                  <button
                    type="button"
                    disabled={isLocked && !isUnlockingNow}
                    onClick={(e) => {
                      if (animPhase !== 'idle') {
                        e.stopPropagation();
                        skipJourneyAnimation();
                        return;
                      }
                      if (isLocked && !isUnlockingNow) return;
                      feedback.playTap();
                      onPlayLevel(node.levelId);
                    }}
                    aria-label={`Level ${node.levelId}`}
                    className={`relative z-10 flex h-12 w-12 sm:h-13 sm:w-13 items-center justify-center rounded-2xl border-2 font-heading text-base sm:text-lg font-extrabold transition-transform ${
                      isUnlockingNow
                        ? 'animate-node-unlock-pop border-amber-200 bg-gradient-to-b from-amber-400 to-orange-600 text-white shadow-[0_0_24px_rgba(251,191,36,0.9)] cursor-pointer'
                        : isCurrent
                        ? 'animate-node-pulse border-amber-200 bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 text-white cursor-pointer hover:scale-105 active:scale-95'
                        : isCompleted
                        ? 'border-emerald-300/80 bg-gradient-to-b from-emerald-500 to-teal-700 text-white shadow-[0_4px_0_#064E3B,0_6px_12px_rgba(0,0,0,0.45)] cursor-pointer hover:scale-105 active:scale-95'
                        : 'border-slate-500/80 bg-gradient-to-b from-slate-700 to-slate-800 text-slate-300 shadow-[0_4px_0_#0F172A,0_4px_10px_rgba(0,0,0,0.5)] cursor-not-allowed opacity-90'
                    }`}
                  >
                    <span className="pointer-events-none absolute left-1.5 right-3 top-0.5 h-1.5 rounded-full bg-amber-100/40" />

                    {isLocked && !isUnlockingNow ? (
                      <div className="flex flex-col items-center justify-center">
                        <Lock className="h-4 w-4 text-slate-300" />
                        <span className="text-[10px] font-bold text-slate-300 leading-none mt-0.5">
                          {node.levelId}
                        </span>
                      </div>
                    ) : (
                      <span>{node.levelId}</span>
                    )}

                    {isUnlockingNow && (
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <Lock className="h-5 w-5 text-amber-100 animate-lock-break" />
                      </div>
                    )}
                  </button>

                  {/* Star Ratings Under Completed Levels */}
                  {isCompleted && (
                    <div className="relative z-10 mt-1.5 flex items-center gap-0.5 rounded-full bg-[#0F172A]/95 border border-amber-400/45 px-1.5 py-0.5 shadow-md">
                      {[1, 2, 3].map((sIdx) => (
                        <Star
                          key={sIdx}
                          className={`h-2.5 w-2.5 ${
                            sIdx <= starsEarned
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  )}

                  {/* Current Level PLAY Label Pill (Pops in last with overshoot bounce on arrival) */}
                  {(isCurrent || isUnlockingNow) && !isCompleted && (
                    <span
                      data-testid="play-badge-overshoot"
                      className={`relative z-10 mt-1.5 rounded-full bg-amber-500 border border-amber-200/80 px-2 py-0.2 text-[9px] font-black uppercase tracking-wider text-slate-950 shadow-md ${
                        showOvershootPlayBadge ? 'animate-play-badge-pop' : ''
                      }`}
                    >
                      {lang === 'vi' ? 'Chơi' : 'Play'}
                    </span>
                  )}
                </div>
              );
            })}

            {/* =====================================================
                3D CAT MASCOT ON MAP
                - Squash-and-stretch during walk hops
                - Dynamic ground shadow scaling with hop height
                - Two happy celebration hops + popping hearts/stars on arrival
               ===================================================== */}
            {(mascotPos || activeNodeInCountry) && (
              <div
                data-testid="map-mascot-container"
                className="pointer-events-none absolute z-30 -translate-x-1/2 flex flex-col items-center"
                style={{
                  left: `${mascotPos ? mascotPos.xPercent : activeNodeInCountry!.xPercent}%`,
                  top: `${
                    (mascotPos ? mascotPos.yPx : activeNodeInCountry!.yPx) -
                    52 -
                    (mascotPos ? mascotPos.hopOffsetPx : 0)
                  }px`,
                }}
              >
                {/* Celebration Hearts & Stars popping above mascot on arrival */}
                {animPhase === 'unlocking' && (
                  <div
                    data-testid="mascot-celebration-hearts"
                    className="pointer-events-none absolute -top-3 inset-x-0 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span
                      className="animate-celebration-heart-pop absolute text-xs font-black text-rose-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ ['--heart-x' as string]: '-14px' }}
                    >
                      ♥
                    </span>
                    <span
                      className="animate-celebration-heart-pop absolute text-xs font-black text-amber-300 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ ['--heart-x' as string]: '0px', animationDelay: '0.1s' }}
                    >
                      ★
                    </span>
                    <span
                      className="animate-celebration-heart-pop absolute text-xs font-black text-pink-400 drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)]"
                      style={{ ['--heart-x' as string]: '14px', animationDelay: '0.18s' }}
                    >
                      ♥
                    </span>
                  </div>
                )}

                <div
                  className={`relative h-15 w-15 sm:h-16 sm:w-16 filter drop-shadow-[0_6px_8px_rgba(0,0,0,0.65)] ${
                    animPhase === 'idle'
                      ? 'animate-mascot-bob'
                      : animPhase === 'unlocking'
                      ? 'animate-mascot-celebrate-hops'
                      : ''
                  }`}
                  style={
                    animPhase === 'walking' && mascotPos
                      ? {
                          transform: `scale(${mascotPos.scaleX}, ${mascotPos.scaleY})`,
                        }
                      : undefined
                  }
                >
                  <Pet
                    species="cat"
                    breedConfig={selectedTheme.breeds.cat}
                    state={animPhase !== 'idle' ? 'win' : 'idle'}
                    showShadow={false}
                    className="h-full w-full"
                  />
                </div>
                <span
                  data-testid="mascot-ground-shadow"
                  className="-mt-2 translate-x-1 h-2.5 w-10 rounded-full bg-slate-950/65 blur-[1.5px] transition-transform duration-75"
                  style={
                    mascotPos
                      ? {
                          transform: `translate(4px, ${mascotPos.hopOffsetPx}px) scale(${Math.max(
                            0.55,
                            Number((1 - (mascotPos.hopOffsetPx / 22) * 0.38).toFixed(2))
                          )})`,
                          opacity: Math.max(
                            0.3,
                            Number((0.68 - (mascotPos.hopOffsetPx / 22) * 0.32).toFixed(2))
                          ),
                        }
                      : undefined
                  }
                />
              </div>
            )}
          </div>
        </main>

        {/* 4. Bottom Hero Action Area (Compact, no overlap on 390px mobile) */}
        <footer className="shrink-0 space-y-1.5">
          <div className="flex items-center gap-2">
            {/* Hero "Play Level X" Button */}
            <button
              type="button"
              onClick={() => {
                if (animPhase !== 'idle') {
                  skipJourneyAnimation();
                }
                feedback.playTap();
                onPlayLevel(nextLevelId);
              }}
              className="group relative flex-1 overflow-hidden rounded-2xl border border-amber-300/50 bg-gradient-to-r from-[#D97706] via-[#EA580C] to-[#BE185D] px-3.5 py-2.5 text-white shadow-[0_8px_20px_rgba(234,88,12,0.4)] hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 text-left min-w-0">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/25 text-amber-200 shadow-inner shrink-0">
                    <Play className="h-4.5 w-4.5 fill-amber-200 ml-0.5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-amber-100/90 truncate">
                      {t.map.playButton}
                    </div>
                    <div className="font-heading text-base sm:text-lg font-black leading-tight text-white truncate">
                      {t.map.playLevel.replace('{lvl}', String(nextLevelId))}
                    </div>
                  </div>
                </div>

                {/* Level info badge */}
                <span className="rounded-full bg-black/30 border border-white/20 px-2.5 py-1 text-[11px] font-extrabold text-amber-100 shrink-0">
                  {nextLevel.size}×{nextLevel.size} • {t.difficulty[nextLevel.difficulty]}
                </span>
              </div>
            </button>

            {/* Compact Daily Challenge Button */}
            <button
              type="button"
              onClick={onPlayDaily}
              className="flex flex-col items-center justify-center rounded-2xl border border-amber-500/40 bg-[#1E293B]/95 px-3 py-2 text-amber-100 shadow-md hover:bg-slate-800 active:scale-95 transition-all shrink-0 cursor-pointer"
            >
              <div className="flex items-center gap-1 text-xs font-extrabold text-amber-300">
                <span>{dailyTheme.flagEmoji}</span>
                <span>{isDailyDoneToday ? '✓' : '7×7'}</span>
              </div>
              <span className="text-[10px] font-bold text-slate-300">
                {t.daily.title}
              </span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
};

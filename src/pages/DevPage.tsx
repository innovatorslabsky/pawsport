/**
 * Developer Workbench Page (/#/dev).
 * Provides full control over:
 * 1. Level generation with 3 pet species, bone placement & decoys, uniqueness & logic verification,
 *    and the 50-level unit self-checks suite.
 * 2. LOCAL ANALYTICS: Per-level starts, wins, losses, hints used, average time, and automated
 *    detection of hard spots (win rate < 60%, excessive losses or hints).
 */

import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  DifficultyFilter,
  LevelData,
  ExportLevelData,
  SelfChecksSummary,
  CheckResult,
  Species,
} from '../engine/types.ts';
import { generateLevelBatch, BatchProgress } from '../engine/batchRunner.ts';
import { runSelfChecks } from '../engine/selfChecks.ts';
import { LevelCard } from '../components/LevelCard.tsx';
import { LevelInspectorModal } from '../components/LevelInspectorModal.tsx';
import { SelfChecksModal } from '../components/SelfChecksModal.tsx';
import { Pet } from '../components/Pet.tsx';
import { useTheme, ThemeId, THEMES } from '../themes/index.ts';
import {
  getAllLevelAnalytics,
  clearAnalytics,
  seedSampleAnalytics,
  CAMPAIGN_LEVELS,
  getCountryForLevel,
  CampaignLevel,
  LevelAnalyticsRecord,
} from '../data/levelStore.ts';
import {
  Sparkles,
  Download,
  CheckCircle,
  AlertTriangle,
  Play,
  RotateCw,
  Sliders,
  Settings2,
  Bug,
  LayoutGrid,
  Zap,
  Info,
  BarChart2,
  TrendingUp,
  AlertOctagon,
  Clock,
  HelpCircle,
  Trash2,
  Filter,
  ArrowUpDown,
  Tv,
  Heart,
  Lightbulb,
  PlayCircle,
  RefreshCw,
} from 'lucide-react';
import { adConfig } from '../ads/adConfig.ts';
import {
  getAdLogs,
  clearAdLogs,
  subscribeAdLogs,
  isFirstSession,
  setFirstSessionOverride,
  getFirstSessionOverride,
  getSessionStartTime,
  getLastMidgameAdTime,
  getMidgameCooldownRemainingSec,
  canShowMidgameOnNext,
  resetMidgameCooldown,
  AdLogEntry,
} from '../ads/adManager.ts';
import { adsService } from '../services/ads.ts';

export const DevPage: React.FC = () => {
  const { theme, themeId, setThemeId, themeList } = useTheme();

  // Active dev tab: 'analytics' | 'ads' | 'generator'
  const [devTab, setDevTab] = useState<'analytics' | 'ads' | 'generator'>('ads');

  // Ad Log states & live ticking
  const [adLogs, setAdLogs] = useState<AdLogEntry[]>(() => getAdLogs());
  const [adLogFilter, setAdLogFilter] = useState<'all' | 'interstitial' | 'rewarded'>('all');
  const [, setAdTimerTick] = useState<number>(Date.now());
  const [simulatedFeedback, setSimulatedFeedback] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAdLogs((logs) => setAdLogs(logs));
    const interval = setInterval(() => setAdTimerTick(Date.now()), 1000);
    return () => {
      unsub();
      clearInterval(interval);
    };
  }, []);

  // Input parameters for generator
  const [gridSize, setGridSize] = useState<number>(6);
  const [difficulty, setDifficulty] = useState<DifficultyFilter>('any');
  const [speciesMix, setSpeciesMix] = useState<Species[]>(['cat', 'dog', 'rabbit']);
  const [decoyBones, setDecoyBones] = useState<number>(0);
  const [count, setCount] = useState<number>(8);
  const [startSeed, setStartSeed] = useState<number>(1000);

  // Generation state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [batchProgress, setBatchProgress] = useState<BatchProgress | null>(null);
  const [levels, setLevels] = useState<LevelData[]>([]);
  const cancelRef = useRef<boolean>(false);

  // Inspector & Self-checks modal states
  const [inspectedLevel, setInspectedLevel] = useState<LevelData | null>(null);
  const [showSelfChecks, setShowSelfChecks] = useState<boolean>(false);
  const [isRunningChecks, setIsRunningChecks] = useState<boolean>(false);
  const [checksProgress, setChecksProgress] = useState<{
    completed: number;
    total: number;
    current?: CheckResult;
  }>({ completed: 0, total: 150 });
  const [selfChecksSummary, setSelfChecksSummary] = useState<SelfChecksSummary | null>(null);

  // Analytics states
  const [analyticsData, setAnalyticsData] = useState<Record<number, LevelAnalyticsRecord>>(() =>
    getAllLevelAnalytics()
  );
  const [analyticsFilter, setAnalyticsFilter] = useState<'all' | 'hardOnly'>('all');
  const [analyticsSort, setAnalyticsSort] = useState<'level' | 'winRateAsc' | 'lossesDesc' | 'hintsDesc' | 'timeDesc'>('level');

  const refreshAnalytics = () => {
    setAnalyticsData({ ...getAllLevelAnalytics() });
  };

  const handleSeedSampleAnalytics = () => {
    seedSampleAnalytics();
    refreshAnalytics();
  };

  const handleClearAnalytics = () => {
    clearAnalytics();
    refreshAnalytics();
  };

  const handleTestSimulateWinNext = async (levelId: number, isDaily: boolean = false) => {
    const result = canShowMidgameOnNext(levelId, isDaily);
    if (result.allowed) {
      await adsService.showInterstitial(`win_next_level_${levelId}`);
      setSimulatedFeedback(
        `✅ Midgame Ad shown for Level ${levelId} win-next! Cooldown active for next ${
          isFirstSession() ? adConfig.firstSessionCooldownSec : adConfig.laterSessionCooldownSec
        }s.`
      );
    } else {
      setSimulatedFeedback(`🚫 Midgame Ad Blocked: ${result.reason}`);
    }
  };

  const handleTestSimulateRewardedContinue = async () => {
    const granted = await adsService.showRewarded('continue_1_heart');
    setSimulatedFeedback(granted ? '✅ Rewarded Ad: +1 Heart granted (no-op)' : '❌ Ad not completed');
  };

  const handleTestSimulateRewardedHint = async () => {
    const granted = await adsService.showRewarded('extra_hint');
    setSimulatedFeedback(granted ? '✅ Rewarded Ad: +1 Hint granted (no-op)' : '❌ Ad not completed');
  };

  // Start Batch Generation
  const handleGenerate = async () => {
    setIsGenerating(true);
    cancelRef.current = false;
    setLevels([]);

    try {
      const generatedLevels = await generateLevelBatch({
        size: gridSize,
        difficulty,
        count,
        startSeed,
        speciesMix,
        decoyBones,
        onProgress: (p) => setBatchProgress(p),
        shouldCancel: () => cancelRef.current,
      });

      setLevels(generatedLevels);
    } catch (err) {
      console.error('Batch generation failed:', err);
    } finally {
      setIsGenerating(false);
      setBatchProgress(null);
    }
  };

  const handleCancel = () => {
    cancelRef.current = true;
    setIsGenerating(false);
  };

  // Run 50-Level Self-checks
  const handleRunSelfChecks = async () => {
    setShowSelfChecks(true);
    setIsRunningChecks(true);
    setSelfChecksSummary(null);

    try {
      const summary = await runSelfChecks((completed, total, lastResult) => {
        setChecksProgress({ completed, total, current: lastResult });
      });
      setSelfChecksSummary(summary);
    } catch (err) {
      console.error('Self checks failed:', err);
    } finally {
      setIsRunningChecks(false);
    }
  };

  // Export levels.json
  const handleExport = () => {
    const exportData: ExportLevelData[] = levels.map((lvl) => ({
      id: lvl.id,
      size: lvl.size,
      seed: lvl.seed,
      difficulty: lvl.difficulty,
      regions: lvl.regions,
      species: lvl.species,
      bones: lvl.bones,
      solution: lvl.solution,
    }));

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'levels.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  // Inject failure check
  const handleInjectCorruptedLevel = () => {
    const corrupt: LevelData = {
      id: 999,
      size: 5,
      seed: 9999,
      difficulty: 'easy',
      regions: [
        [0, 0, 1, 1, 1],
        [0, 0, 1, 1, 1],
        [2, 2, 3, 3, 3],
        [2, 2, 3, 3, 3],
        [4, 4, 4, 4, 4],
      ],
      species: ['cat', 'cat', 'dog', 'dog', 'rabbit'],
      bones: [[0, 0]],
      solution: [
        [0, 0],
        [1, 2],
        [2, 1],
        [3, 3],
        [4, 4],
      ],
      generationTimeMs: 12,
      decoyBones: 0,
    };
    setLevels([corrupt, ...levels]);
  };

  // Analytics Computation for All 100 Campaign Levels
  const computedAnalyticsList = useMemo(() => {
    return CAMPAIGN_LEVELS.map((lvl) => {
      const rec = analyticsData[lvl.id] || {
        starts: 0,
        wins: 0,
        losses: 0,
        hintsUsed: 0,
        totalTimeSeconds: 0,
      };

      const starts = rec.starts;
      const wins = rec.wins;
      const losses = rec.losses;
      const hintsUsed = rec.hintsUsed;
      const totalTime = rec.totalTimeSeconds;

      const winRate = starts > 0 ? Math.round((wins / starts) * 100) : 0;
      const avgTimeSec = wins + losses > 0 ? Math.round(totalTime / (wins + losses)) : 0;

      // Criteria for "Too Hard": low win rate (<60%) with >= 3 starts, or >= 3 losses, or >= 3 hints used per start
      const isHardSpot =
        (starts >= 2 && winRate < 60) ||
        losses >= 3 ||
        (starts >= 2 && hintsUsed / starts >= 1.5);

      const countryId = getCountryForLevel(lvl.id);
      const cTheme = THEMES[countryId] || THEMES.uk;

      return {
        level: lvl,
        starts,
        wins,
        losses,
        hintsUsed,
        totalTime,
        winRate,
        avgTimeSec,
        isHardSpot,
        countryId,
        cTheme,
      };
    });
  }, [analyticsData]);

  // Filtered and Sorted Analytics
  const displayAnalytics = useMemo(() => {
    let list = [...computedAnalyticsList];

    if (analyticsFilter === 'hardOnly') {
      list = list.filter((item) => item.isHardSpot);
    }

    list.sort((a, b) => {
      if (analyticsSort === 'winRateAsc') {
        if (a.starts === 0 && b.starts === 0) return a.level.id - b.level.id;
        if (a.starts === 0) return 1;
        if (b.starts === 0) return -1;
        return a.winRate - b.winRate;
      }
      if (analyticsSort === 'lossesDesc') return b.losses - a.losses;
      if (analyticsSort === 'hintsDesc') return b.hintsUsed - a.hintsUsed;
      if (analyticsSort === 'timeDesc') return b.avgTimeSec - a.avgTimeSec;
      return a.level.id - b.level.id;
    });

    return list;
  }, [computedAnalyticsList, analyticsFilter, analyticsSort]);

  // Overall KPI Stats
  const kpiStats = useMemo(() => {
    let totalStarts = 0;
    let totalWins = 0;
    let totalLosses = 0;
    let totalHints = 0;
    let hardSpotsCount = 0;

    for (const item of computedAnalyticsList) {
      totalStarts += item.starts;
      totalWins += item.wins;
      totalLosses += item.losses;
      totalHints += item.hintsUsed;
      if (item.isHardSpot) hardSpotsCount++;
    }

    const overallWinRate = totalStarts > 0 ? Math.round((totalWins / totalStarts) * 100) : 0;

    return {
      totalStarts,
      totalWins,
      totalLosses,
      totalHints,
      hardSpotsCount,
      overallWinRate,
    };
  }, [computedAnalyticsList]);

  const formatSeconds = (secs: number) => {
    if (secs === 0) return '0s';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Top Bar */}
      <header className="border-b border-slate-200 bg-white shadow-2xs sticky top-0 z-40">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold text-lg shadow-xs">
              🐾
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-heading text-lg font-black text-slate-900 leading-none">
                  Pawsport Dev Workbench
                </h1>
                <span className="rounded-full bg-indigo-50 border border-indigo-200 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                  Local Analytics & Solver
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                Deterministic PRNG • 3 Pet Species • Bones • Retention Store
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#/"
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <span>🎮 Play Pawsport</span>
            </a>

            <button
              onClick={handleRunSelfChecks}
              className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs"
            >
              <CheckCircle className="h-4 w-4 text-indigo-600" />
              <span>Run checks</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation: Analytics vs Generator */}
        <div className="border-t border-slate-100 bg-slate-50/80 px-4 sm:px-6">
          <div className="mx-auto flex max-w-7xl gap-2 pt-2">
            <button
              onClick={() => setDevTab('analytics')}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
                devTab === 'analytics'
                  ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <BarChart2 className="h-4 w-4" />
              <span>Level Performance Analytics (100 Levels)</span>
              {kpiStats.hardSpotsCount > 0 && (
                <span className="rounded-full bg-red-100 text-red-700 px-1.5 py-0.2 text-[10px] font-black">
                  {kpiStats.hardSpotsCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setDevTab('ads')}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
                devTab === 'ads'
                  ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Tv className="h-4 w-4" />
              <span>Ad Rules & Live Log</span>
              {adLogs.length > 0 && (
                <span className="rounded-full bg-indigo-100 text-indigo-700 px-1.5 py-0.2 text-[10px] font-black">
                  {adLogs.length}
                </span>
              )}
            </button>

            <button
              onClick={() => setDevTab('generator')}
              className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-bold transition-all ${
                devTab === 'generator'
                  ? 'border-indigo-600 text-indigo-700 bg-white rounded-t-xl shadow-xs'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Sliders className="h-4 w-4" />
              <span>Batch Generator & Verification</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {devTab === 'analytics' ? (
          /* =========================================================================
             LOCAL ANALYTICS VIEW
             ========================================================================= */
          <div className="space-y-6">
            {/* KPI Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Total Starts</span>
                <div className="mt-1 font-heading text-2xl font-black text-slate-900">
                  {kpiStats.totalStarts}
                </div>
                <span className="text-[10px] text-slate-500">Across 100 levels</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Total Wins</span>
                <div className="mt-1 font-heading text-2xl font-black text-emerald-600">
                  {kpiStats.totalWins}
                </div>
                <span className="text-[10px] text-slate-500">Levels completed</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Win Rate</span>
                <div className="mt-1 font-heading text-2xl font-black text-indigo-600">
                  {kpiStats.overallWinRate}%
                </div>
                <span className="text-[10px] text-slate-500">Overall player ratio</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Losses / Fails</span>
                <div className="mt-1 font-heading text-2xl font-black text-red-600">
                  {kpiStats.totalLosses}
                </div>
                <span className="text-[10px] text-slate-500">Out of hearts</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Hints Requested</span>
                <div className="mt-1 font-heading text-2xl font-black text-amber-600">
                  {kpiStats.totalHints}
                </div>
                <span className="text-[10px] text-slate-500">Daily hints used</span>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <span className="text-[11px] font-bold uppercase text-slate-400">Hard Spots</span>
                <div className="mt-1 font-heading text-2xl font-black text-rose-600 flex items-center gap-1.5">
                  <AlertOctagon className="h-6 w-6 text-rose-500" />
                  <span>{kpiStats.hardSpotsCount}</span>
                </div>
                <span className="text-[10px] text-slate-500">Win rate &lt;60% or fails</span>
              </div>
            </div>

            {/* Action Bar & Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <div className="flex flex-wrap items-center gap-2">
                {/* Filter */}
                <div className="flex items-center gap-1.5 rounded-xl bg-slate-100 p-1 text-xs font-bold">
                  <button
                    onClick={() => setAnalyticsFilter('all')}
                    className={`rounded-lg px-3 py-1.5 transition-all ${
                      analyticsFilter === 'all'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    All 100 Levels
                  </button>
                  <button
                    onClick={() => setAnalyticsFilter('hardOnly')}
                    className={`flex items-center gap-1 rounded-lg px-3 py-1.5 transition-all ${
                      analyticsFilter === 'hardOnly'
                        ? 'bg-red-50 text-red-700 shadow-xs'
                        : 'text-slate-500 hover:text-slate-800'
                    }`}
                  >
                    <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                    <span>Hard Spots Only ({kpiStats.hardSpotsCount})</span>
                  </button>
                </div>

                {/* Sort dropdown */}
                <div className="flex items-center gap-1.5 text-xs">
                  <ArrowUpDown className="h-4 w-4 text-slate-400" />
                  <select
                    value={analyticsSort}
                    onChange={(e) => setAnalyticsSort(e.target.value as any)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="level">Sort by Level # (1 → 100)</option>
                    <option value="winRateAsc">Sort by Lowest Win Rate (Hardest First)</option>
                    <option value="lossesDesc">Sort by Most Losses</option>
                    <option value="hintsDesc">Sort by Most Hints Used</option>
                    <option value="timeDesc">Sort by Longest Avg Time</option>
                  </select>
                </div>
              </div>

              {/* Seed / Clear buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={handleSeedSampleAnalytics}
                  className="flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100 transition-colors shadow-2xs"
                  title="Populate realistic gameplay data across all 100 levels to test the analytics engine"
                >
                  <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                  <span>Seed Sample Analytics</span>
                </button>

                <button
                  onClick={handleClearAnalytics}
                  className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-100 transition-colors shadow-2xs"
                  title="Clear all stored analytics"
                >
                  <Trash2 className="h-3.5 w-3.5 text-slate-400" />
                  <span>Clear</span>
                </button>
              </div>
            </div>

            {/* Analytics Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-extrabold uppercase text-slate-500">
                    <tr>
                      <th className="py-3 px-3.5">Level</th>
                      <th className="py-3 px-3">Country</th>
                      <th className="py-3 px-3">Grid</th>
                      <th className="py-3 px-3">Difficulty</th>
                      <th className="py-3 px-3 text-right">Starts</th>
                      <th className="py-3 px-3 text-right">Wins</th>
                      <th className="py-3 px-3 text-right">Losses</th>
                      <th className="py-3 px-3 text-right">Hints</th>
                      <th className="py-3 px-3 text-right">Avg Time</th>
                      <th className="py-3 px-3 text-right">Win Rate</th>
                      <th className="py-3 px-3.5 text-center">Difficulty Status</th>
                      <th className="py-3 px-3 text-center">Inspect</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium">
                    {displayAnalytics.length === 0 ? (
                      <tr>
                        <td colSpan={12} className="py-8 text-center text-slate-400">
                          No levels match the filter.
                        </td>
                      </tr>
                    ) : (
                      displayAnalytics.map((item) => {
                        return (
                          <tr
                            key={item.level.id}
                            className={`hover:bg-slate-50/80 transition-colors ${
                              item.isHardSpot ? 'bg-red-50/30' : ''
                            }`}
                          >
                            <td className="py-3 px-3.5 font-bold text-slate-900">
                              #{item.level.id}
                            </td>
                            <td className="py-3 px-3">
                              <span className="flex items-center gap-1.5 font-bold text-slate-700">
                                <span>{item.cTheme.flagEmoji}</span>
                                <span className="truncate">{item.cTheme.name.en}</span>
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono text-slate-600">
                              {item.level.size}×{item.level.size}
                            </td>
                            <td className="py-3 px-3 capitalize">
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                  item.level.difficulty === 'easy'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : item.level.difficulty === 'medium'
                                    ? 'bg-amber-100 text-amber-800'
                                    : 'bg-rose-100 text-rose-800'
                                }`}
                              >
                                {item.level.difficulty}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right font-mono font-bold">
                              {item.starts}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-emerald-600 font-bold">
                              {item.wins}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-red-600 font-bold">
                              {item.losses}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-amber-600 font-bold">
                              {item.hintsUsed}
                            </td>
                            <td className="py-3 px-3 text-right font-mono text-slate-600">
                              {formatSeconds(item.avgTimeSec)}
                            </td>
                            <td className="py-3 px-3 text-right">
                              <span
                                className={`font-mono font-black ${
                                  item.starts === 0
                                    ? 'text-slate-400'
                                    : item.winRate < 60
                                    ? 'text-red-600'
                                    : item.winRate < 80
                                    ? 'text-amber-600'
                                    : 'text-emerald-600'
                                }`}
                              >
                                {item.starts > 0 ? `${item.winRate}%` : '—'}
                              </span>
                            </td>
                            <td className="py-3 px-3.5 text-center">
                              {item.isHardSpot ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-black text-red-700">
                                  <AlertTriangle className="h-3 w-3" />
                                  <span>Hard Spot</span>
                                </span>
                              ) : item.starts > 0 ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                                  <span>Balanced</span>
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-400">Unplayed</span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-center">
                              <button
                                onClick={() =>
                                  setInspectedLevel({
                                    id: item.level.id,
                                    size: item.level.size,
                                    seed: item.level.seed,
                                    difficulty: item.level.difficulty,
                                    regions: item.level.regions,
                                    species: item.level.species,
                                    bones: item.level.bones,
                                    solution: item.level.solution,
                                    generationTimeMs: 0,
                                    decoyBones: 0,
                                  })
                                }
                                className="rounded-lg bg-slate-100 px-2 py-1 text-[11px] font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : devTab === 'ads' ? (
          /* =========================================================================
             AD LOG & PLACEMENT RULES VIEW
             ========================================================================= */
          <div className="space-y-6">
            {/* Ad Rules Config & Live Status Banner */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {/* Card 1: Midgame Level Gate */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Level Gate</span>
                  <span className="rounded-full bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold px-2 py-0.5">
                    noMidgameBeforeLevel = {adConfig.noMidgameBeforeLevel}
                  </span>
                </div>
                <div className="mt-2 font-heading text-xl font-black text-slate-900">
                  Global Level {adConfig.noMidgameBeforeLevel}+
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  Never show midgame ads before player completes level {adConfig.noMidgameBeforeLevel}.
                </p>
              </div>

              {/* Card 2: Session Cooldowns */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Cooldowns</span>
                  <Clock className="h-4 w-4" />
                </div>
                <div className="mt-2 font-heading text-xl font-black text-slate-900 flex items-baseline gap-2">
                  <span>{adConfig.firstSessionCooldownSec}s</span>
                  <span className="text-xs font-semibold text-slate-400">/ {adConfig.laterSessionCooldownSec}s</span>
                </div>
                <p className="mt-1 text-xs text-slate-500 leading-relaxed">
                  180s for 1st session, 150s for later sessions. Measured from end of last ad or session start.
                </p>
              </div>

              {/* Card 3: Live Session Status */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Session State</span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      isFirstSession()
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                    }`}
                  >
                    {isFirstSession() ? 'First Session (180s)' : 'Later Session (150s)'}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-1.5">
                  <button
                    onClick={() => setFirstSessionOverride(true)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                      getFirstSessionOverride() === true
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Force 1st
                  </button>
                  <button
                    onClick={() => setFirstSessionOverride(false)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                      getFirstSessionOverride() === false
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Force Later
                  </button>
                  <button
                    onClick={() => setFirstSessionOverride(null)}
                    className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors ${
                      getFirstSessionOverride() === null
                        ? 'bg-slate-800 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    Auto
                  </button>
                </div>
                <p className="mt-1.5 text-[11px] text-slate-400 font-mono">
                  Started: {new Date(getSessionStartTime()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </p>
              </div>

              {/* Card 4: Cooldown Countdown */}
              <div
                className={`rounded-2xl border p-4 shadow-xs transition-colors ${
                  getMidgameCooldownRemainingSec() > 0
                    ? 'border-amber-200 bg-amber-50/50'
                    : 'border-emerald-200 bg-emerald-50/50'
                }`}
              >
                <div className="flex items-center justify-between text-slate-400">
                  <span className="text-[11px] font-bold uppercase tracking-wider">Midgame Cooldown</span>
                  {getMidgameCooldownRemainingSec() > 0 ? (
                    <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5 text-[10px] font-bold">
                      Active
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-bold">
                      Ready
                    </span>
                  )}
                </div>
                <div className="mt-2 font-heading text-xl font-black text-slate-900 flex items-center justify-between">
                  <span>
                    {getMidgameCooldownRemainingSec() > 0
                      ? `${getMidgameCooldownRemainingSec()}s remaining`
                      : '0s (Eligible)'}
                  </span>
                  <button
                    onClick={() => resetMidgameCooldown()}
                    title="Reset cooldown to 0s"
                    className="flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-50 shadow-2xs"
                  >
                    <RefreshCw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-600">
                  Last ad: {getLastMidgameAdTime() ? new Date(getLastMidgameAdTime()!).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : 'None yet (from session start)'}
                </p>
              </div>
            </div>

            {/* Test Simulation Controls */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-heading text-base font-black text-slate-900 flex items-center gap-2">
                    <PlayCircle className="h-5 w-5 text-indigo-600" />
                    <span>Ad Placement Simulator (No-Op Adapter)</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Test the exact rules without an external SDK. Every call records into the Ad Log below.
                  </p>
                </div>
                {simulatedFeedback && (
                  <div className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-800 border border-slate-200 animate-in fade-in">
                    {simulatedFeedback}
                  </div>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
                {/* Test Win Next Level 4 */}
                <button
                  onClick={() => handleTestSimulateWinNext(4, false)}
                  className="flex flex-col items-start p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition-all"
                >
                  <span className="text-[10px] uppercase font-bold text-slate-400">Interstitial</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5">Win Next: Level 4</span>
                  <span className="text-[10px] text-red-500 font-semibold mt-1">
                    🚫 Blocked (&lt; level 5)
                  </span>
                </button>

                {/* Test Win Next Level 5 */}
                <button
                  onClick={() => handleTestSimulateWinNext(5, false)}
                  className="flex flex-col items-start p-3 rounded-2xl border border-indigo-200 bg-indigo-50/60 hover:bg-indigo-100/70 text-left transition-all"
                >
                  <span className="text-[10px] uppercase font-bold text-indigo-500">Interstitial</span>
                  <span className="text-xs font-bold text-indigo-900 mt-0.5">Win Next: Level 5</span>
                  <span className="text-[10px] text-indigo-600 font-semibold mt-1">
                    {getMidgameCooldownRemainingSec() > 0 ? `⏳ Wait ${getMidgameCooldownRemainingSec()}s` : '✅ Will trigger'}
                  </span>
                </button>

                {/* Test Win Next Daily */}
                <button
                  onClick={() => handleTestSimulateWinNext(7, true)}
                  className="flex flex-col items-start p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left transition-all"
                >
                  <span className="text-[10px] uppercase font-bold text-slate-400">Interstitial</span>
                  <span className="text-xs font-bold text-slate-800 mt-0.5">Daily Puzzle Win</span>
                  <span className="text-[10px] text-red-500 font-semibold mt-1">
                    🚫 Blocked (Daily)
                  </span>
                </button>

                {/* Test Rewarded: Continue +1 Heart */}
                <button
                  onClick={handleTestSimulateRewardedContinue}
                  className="flex flex-col items-start p-3 rounded-2xl border border-emerald-200 bg-emerald-50/60 hover:bg-emerald-100/70 text-left transition-all"
                >
                  <span className="text-[10px] uppercase font-bold text-emerald-600 flex items-center gap-1">
                    <Heart className="h-3 w-3 fill-emerald-500" />
                    <span>Rewarded Placement 1</span>
                  </span>
                  <span className="text-xs font-bold text-emerald-950 mt-0.5">Continue (+1 Heart)</span>
                  <span className="text-[10px] text-emerald-700 font-semibold mt-1">
                    Out of lives panel
                  </span>
                </button>

                {/* Test Rewarded: +1 Hint */}
                <button
                  onClick={handleTestSimulateRewardedHint}
                  className="flex flex-col items-start p-3 rounded-2xl border border-amber-200 bg-amber-50/60 hover:bg-amber-100/70 text-left transition-all"
                >
                  <span className="text-[10px] uppercase font-bold text-amber-600 flex items-center gap-1">
                    <Lightbulb className="h-3 w-3 fill-amber-500" />
                    <span>Rewarded Placement 2</span>
                  </span>
                  <span className="text-xs font-bold text-amber-950 mt-0.5">+1 Hint Request</span>
                  <span className="text-[10px] text-amber-700 font-semibold mt-1">
                    Hints exhausted
                  </span>
                </button>
              </div>
            </div>

            {/* Ad Call Log Table */}
            <div className="rounded-3xl border border-slate-200 bg-white shadow-xs overflow-hidden">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-5 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div>
                    <h3 className="font-heading text-base font-black text-slate-900">
                      Ad Call History Log
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Lists every ad call the game WOULD make (interstitial or rewarded)
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-xs font-bold text-slate-700 font-mono">
                    {adLogs.length} calls
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {/* Filter chips */}
                  <div className="flex items-center rounded-xl bg-slate-100 p-1 text-xs">
                    {(['all', 'interstitial', 'rewarded'] as const).map((f) => (
                      <button
                        key={f}
                        onClick={() => setAdLogFilter(f)}
                        className={`px-3 py-1 font-bold rounded-lg capitalize transition-colors ${
                          adLogFilter === f
                            ? 'bg-white text-slate-900 shadow-2xs'
                            : 'text-slate-500 hover:text-slate-900'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => clearAdLogs()}
                    className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    <tr>
                      <th className="py-3 px-4 w-12 text-center">#</th>
                      <th className="py-3 px-4 w-28">Timestamp</th>
                      <th className="py-3 px-4 w-32">Ad Type</th>
                      <th className="py-3 px-4">Placement / Reason</th>
                      <th className="py-3 px-4">Adapter Result</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-sans">
                    {adLogs.filter(
                      (l) => adLogFilter === 'all' || l.type === adLogFilter
                    ).length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-12 text-center text-slate-400">
                          <Tv className="h-8 w-8 mx-auto text-slate-300 mb-2" />
                          <div className="font-bold text-sm text-slate-600">No ad calls logged yet</div>
                          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                            Play the campaign and win level 5+, or click any simulation button above to record an ad call.
                          </p>
                        </td>
                      </tr>
                    ) : (
                      adLogs
                        .filter((l) => adLogFilter === 'all' || l.type === adLogFilter)
                        .map((entry, idx) => {
                          const isInterstitial = entry.type === 'interstitial';
                          return (
                            <tr key={entry.id} className="hover:bg-slate-50/80 transition-colors">
                              <td className="py-3 px-4 text-center font-mono text-slate-400">
                                {adLogs.length - idx}
                              </td>
                              <td className="py-3 px-4 font-mono font-semibold text-slate-700 whitespace-nowrap">
                                {entry.formattedTime}
                              </td>
                              <td className="py-3 px-4">
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                    isInterstitial
                                      ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                      : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  }`}
                                >
                                  {entry.type}
                                </span>
                              </td>
                              <td className="py-3 px-4 font-mono font-bold text-slate-800">
                                {entry.reason}
                              </td>
                              <td className="py-3 px-4 text-slate-500 font-medium">
                                {entry.details || 'Resolved successfully (no-op)'}
                              </td>
                            </tr>
                          );
                        })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          /* =========================================================================
             GENERATOR & VERIFICATION VIEW
             ========================================================================= */
          <>
            {/* Country Theme Live Preview Card */}
            <section
              className="mb-6 rounded-3xl border-2 p-5 shadow-xs transition-colors"
              style={{
                backgroundColor: theme.palette.card,
                borderColor: '#E2E8F0',
                color: theme.palette.text,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200/60">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{theme.flagEmoji}</span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-heading font-extrabold">
                        {theme.name.en} ({theme.name.vi})
                      </h2>
                      <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-[10px] font-bold text-indigo-800 uppercase tracking-wide">
                        {theme.id} theme active
                      </span>
                    </div>
                    <p className="text-xs opacity-75">
                      {theme.treatIcon} <strong>{theme.chapterTitle.en}</strong> • {theme.scenery}
                    </p>
                  </div>
                </div>

                {/* Quick Country Switcher Pill Buttons */}
                <div className="flex items-center gap-1.5">
                  {themeList.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                        t.id === themeId
                          ? 'bg-slate-900 text-white shadow-xs scale-105'
                          : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <span>{t.flagEmoji}</span>
                      <span className="uppercase">{t.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Breeds & 3D Sprite Preview */}
              <div className="pt-4 grid grid-cols-1 md:grid-cols-3 gap-3">
                {(['cat', 'dog', 'rabbit'] as const).map((species) => {
                  const breed = theme.breeds[species];
                  return (
                    <div
                      key={species}
                      className="flex items-center gap-3 rounded-2xl bg-white/70 border border-slate-200/80 p-3 shadow-2xs"
                    >
                      <div className="w-14 h-14 shrink-0">
                        <Pet
                          species={species}
                          breed={breed.name.en}
                          state="idle"
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                          {species}
                        </span>
                        <span className="font-heading font-bold text-sm block truncate">
                          {breed.name.en}
                        </span>
                        <span className="text-[11px] opacity-70 block truncate">
                          {breed.name.vi}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Controls Panel */}
            <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <Sliders className="h-4 w-4 text-indigo-600" />
                  <span>Generation Parameters</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleInjectCorruptedLevel}
                    className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    <Bug className="h-3 w-3 text-red-500" />
                    <span>Test Failure Warning</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-6">
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase">Grid Size</label>
                  <select
                    value={gridSize}
                    onChange={(e) => setGridSize(Number(e.target.value))}
                    disabled={isGenerating}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    {[4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={s}>{s}×{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase">Difficulty</label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as DifficultyFilter)}
                    disabled={isGenerating}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 capitalize"
                  >
                    <option value="any">Any</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="hard">Hard</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase">Decoy Bones</label>
                  <select
                    value={decoyBones}
                    onChange={(e) => setDecoyBones(Number(e.target.value))}
                    disabled={isGenerating}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    <option value={0}>0 (Standard)</option>
                    <option value={1}>1 Extra Bone</option>
                    <option value={2}>2 Extra Bones</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase">Batch Count</label>
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={count}
                    onChange={(e) => setCount(Number(e.target.value))}
                    disabled={isGenerating}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase">Start Seed</label>
                  <input
                    type="number"
                    value={startSeed}
                    onChange={(e) => setStartSeed(Number(e.target.value))}
                    disabled={isGenerating}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800"
                  />
                </div>

                <div className="flex items-end">
                  {isGenerating ? (
                    <button
                      onClick={handleCancel}
                      className="w-full rounded-xl bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 transition-colors shadow-2xs"
                    >
                      Cancel
                    </button>
                  ) : (
                    <button
                      onClick={handleGenerate}
                      className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 transition-colors shadow-2xs"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      <span>Generate</span>
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Generated Levels Grid */}
            <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-xs">
              <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
                  <LayoutGrid className="h-4 w-4 text-indigo-600" />
                  <span>Generated Levels ({levels.length})</span>
                </div>
                {levels.length > 0 && (
                  <button
                    onClick={handleExport}
                    className="flex items-center gap-1.5 rounded-xl bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Export JSON</span>
                  </button>
                )}
              </div>

              {levels.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <LayoutGrid className="h-10 w-10 text-slate-300 mb-3" />
                  <h3 className="text-sm font-bold text-slate-700">No Levels Generated Yet</h3>
                  <p className="mt-1 text-xs text-slate-400 max-w-sm">
                    Click "Generate" above to create deterministic puzzles using the seeded PRNG.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {levels.map((lvl) => (
                    <LevelCard
                      key={`${lvl.id}-${lvl.seed}`}
                      level={lvl}
                      onInspect={(l) => setInspectedLevel(l)}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {/* Level Inspector Modal */}
      {inspectedLevel && (
        <LevelInspectorModal
          level={inspectedLevel}
          onClose={() => setInspectedLevel(null)}
        />
      )}

      {/* Self-checks Modal */}
      {showSelfChecks && (
        <SelfChecksModal
          summary={selfChecksSummary}
          isRunning={isRunningChecks}
          progress={checksProgress}
          onRunAgain={handleRunSelfChecks}
          onClose={() => setShowSelfChecks(false)}
        />
      )}
    </div>
  );
};

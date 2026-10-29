/**
 * App Root for Pawsport.
 * Handles top-level navigation:
 * - World Map Home Screen ('map')
 * - Playable Campaign GameScreen ('game')
 * - Daily Puzzle GameScreen ('daily')
 * - Passport Collection Book Modal ('passport')
 * - Developer Workbench (/#/dev)
 *
 * Wraps everything in LanguageProvider and ThemeProvider.
 */

import React, { useState, useEffect } from 'react';
import { WorldMapScreen } from './components/WorldMapScreen.tsx';
import { GameScreen } from './pages/GameScreen.tsx';
import { DevPage } from './pages/DevPage.tsx';
import { PassportModal } from './components/PassportModal.tsx';
import { MenuModal } from './components/MenuModal.tsx';
import { ThemeProvider } from './themes/index.ts';
import { LanguageProvider } from './translations/index.ts';
import {
  CountryId,
  getLastPlayedLevelId,
  loadGameSettings,
  saveGameSettings,
  GameSettings,
  hasAnySavedProgress,
} from './data/levelStore.ts';

type AppView = 'map' | 'game' | 'daily';

export interface LevelPassTransition {
  fromLevel: number;
  toLevel: number;
}

export default function App() {
  const [currentHash, setCurrentHash] = useState<string>(() => window.location.hash || '');
  const [currentView, setCurrentView] = useState<AppView>(() =>
    hasAnySavedProgress() ? 'map' : 'game'
  );
  const [activeLevelId, setActiveLevelId] = useState<number>(() =>
    hasAnySavedProgress() ? getLastPlayedLevelId() : 1
  );
  const [levelPassTransition, setLevelPassTransition] = useState<LevelPassTransition | null>(null);

  // Modals accessible from everywhere
  const [isPassportOpen, setIsPassportOpen] = useState<boolean>(false);
  const [passportInitialCountry, setPassportInitialCountry] = useState<CountryId | undefined>(undefined);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());

  useEffect(() => {
    const handleHashChange = () => {
      setCurrentHash(window.location.hash || '');
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Check if route is /#/dev
  const isDevRoute =
    currentHash === '#/dev' ||
    currentHash === '#dev' ||
    currentHash.startsWith('#/dev');

  const handlePlayLevel = (levelId: number) => {
    setLevelPassTransition(null);
    setActiveLevelId(levelId);
    setCurrentView('game');
  };

  const handlePlayDaily = () => {
    setLevelPassTransition(null);
    setCurrentView('daily');
  };

  const handleBackToMap = () => {
    setCurrentView('map');
  };

  const handleAdvanceToMap = (fromLevel: number, toLevel: number) => {
    setActiveLevelId(toLevel);
    setLevelPassTransition({ fromLevel, toLevel });
    setCurrentView('map');
  };

  const handleOpenPassport = (countryId?: CountryId) => {
    setPassportInitialCountry(countryId);
    setIsPassportOpen(true);
  };

  const handleOpenSettings = () => {
    setIsMenuOpen(true);
  };

  return (
    <LanguageProvider>
      <ThemeProvider>
        {isDevRoute ? (
          <DevPage />
        ) : currentView === 'map' ? (
          <WorldMapScreen
            onPlayLevel={handlePlayLevel}
            onPlayDaily={handlePlayDaily}
            onOpenPassport={handleOpenPassport}
            onOpenSettings={handleOpenSettings}
            levelPassTransition={levelPassTransition}
            onClearTransition={() => setLevelPassTransition(null)}
          />
        ) : currentView === 'daily' ? (
          <GameScreen
            mode="daily"
            onBackToMap={handleBackToMap}
            onOpenPassport={handleOpenPassport}
            onOpenDaily={handlePlayDaily}
          />
        ) : (
          <GameScreen
            mode="campaign"
            levelIdOverride={activeLevelId}
            onLevelChange={(lvl) => setActiveLevelId(lvl)}
            onAdvanceToMap={handleAdvanceToMap}
            onBackToMap={handleBackToMap}
            onOpenPassport={handleOpenPassport}
            onOpenDaily={handlePlayDaily}
          />
        )}

        {/* Global Passport Collection Book */}
        <PassportModal
          isOpen={isPassportOpen}
          initialCountry={passportInitialCountry}
          onClose={() => setIsPassportOpen(false)}
        />

        {/* Global Menu / Settings Modal */}
        {isMenuOpen && (
          <MenuModal
            currentLevelId={activeLevelId}
            settings={settings}
            onSelectLevel={(lvl) => {
              setActiveLevelId(lvl);
              setCurrentView('game');
              setIsMenuOpen(false);
            }}
            onUpdateSettings={(newSettings) => {
              setSettings(newSettings);
              saveGameSettings(newSettings);
            }}
            onClose={() => setIsMenuOpen(false)}
            onOpenPassport={() => {
              setIsMenuOpen(false);
              setIsPassportOpen(true);
            }}
            onOpenDaily={() => {
              setIsMenuOpen(false);
              setCurrentView('daily');
            }}
            onBackToMap={() => {
              setIsMenuOpen(false);
              setCurrentView('map');
            }}
            onResetProgress={() => {
              setIsMenuOpen(false);
              setLevelPassTransition(null);
              setActiveLevelId(1);
              setCurrentView('game');
            }}
          />
        )}
      </ThemeProvider>
    </LanguageProvider>
  );
}

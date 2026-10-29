import React, { createContext, useContext, useState } from 'react';
import { Theme, ThemeId, BreedConfig } from './types.ts';
import { ukTheme } from './uk.tsx';
import { usTheme } from './us.tsx';
import { jpTheme } from './jp.tsx';
import { vnTheme } from './vn.tsx';
import { frTheme } from './fr.tsx';
import { deTheme } from './de.tsx';
import { krTheme } from './kr.tsx';
import { thTheme } from './th.tsx';

export * from './types.ts';
export { ukTheme } from './uk.tsx';
export { usTheme } from './us.tsx';
export { jpTheme } from './jp.tsx';
export { vnTheme } from './vn.tsx';
export { frTheme } from './fr.tsx';
export { deTheme } from './de.tsx';
export { krTheme } from './kr.tsx';
export { thTheme } from './th.tsx';

export const THEMES: Record<string, Theme> = {
  uk: ukTheme,
  us: usTheme,
  japan: jpTheme,
  jp: jpTheme,
  vietnam: vnTheme,
  vn: vnTheme,
  france: frTheme,
  fr: frTheme,
  germany: deTheme,
  de: deTheme,
  'south-korea': krTheme,
  kr: krTheme,
  thailand: thTheme,
  th: thTheme,
};

export const THEME_LIST: Theme[] = [
  ukTheme,
  usTheme,
  jpTheme,
  vnTheme,
  frTheme,
  deTheme,
  krTheme,
  thTheme,
];

/**
 * Universal Breed Registry for all 24 breeds across all 8 countries.
 */
export const ALL_BREEDS: Record<string, BreedConfig> = {
  // UK
  'british-shorthair': ukTheme.breeds.cat,
  corgi: ukTheme.breeds.dog,
  'english-lop': ukTheme.breeds.rabbit,

  // US
  'american-shorthair': usTheme.breeds.cat,
  'boston-terrier': usTheme.breeds.dog,
  'mini-rex': usTheme.breeds.rabbit,

  // Japan
  'japanese-bobtail': jpTheme.breeds.cat,
  'shiba-inu': jpTheme.breeds.dog,
  'japanese-white': jpTheme.breeds.rabbit,

  // Vietnam
  'vietnamese-tabby': vnTheme.breeds.cat,
  'phu-quoc-ridgeback': vnTheme.breeds.dog,
  'vietnamese-rabbit': vnTheme.breeds.rabbit,

  // France
  chartreux: frTheme.breeds.cat,
  'french-bulldog': frTheme.breeds.dog,
  'french-lop': frTheme.breeds.rabbit,

  // Germany
  'german-rex': deTheme.breeds.cat,
  dachshund: deTheme.breeds.dog,
  rhinelander: deTheme.breeds.rabbit,

  // South Korea
  'korean-shorthair': krTheme.breeds.cat,
  jindo: krTheme.breeds.dog,
  lionhead: krTheme.breeds.rabbit,

  // Thailand
  siamese: thTheme.breeds.cat,
  'thai-ridgeback': thTheme.breeds.dog,
  'holland-lop': thTheme.breeds.rabbit,
};

export const DEFAULT_THEME_ID: ThemeId = 'uk';

interface ThemeContextValue {
  theme: Theme;
  themeId: ThemeId;
  setThemeId: (id: ThemeId) => void;
  themes: Record<string, Theme>;
  themeList: Theme[];
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: ukTheme,
  themeId: DEFAULT_THEME_ID,
  setThemeId: () => {},
  themes: THEMES,
  themeList: THEME_LIST,
});

const THEME_STORAGE_KEY = 'pawsport_theme_id';

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => {
    try {
      const stored = localStorage.getItem(THEME_STORAGE_KEY) as ThemeId | null;
      if (stored && THEMES[stored]) {
        return stored;
      }
    } catch {
      // ignore
    }
    return DEFAULT_THEME_ID;
  });

  const setThemeId = (id: ThemeId) => {
    if (THEMES[id]) {
      setThemeIdState(id);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, id);
      } catch {
        // ignore
      }
    }
  };

  const currentTheme = THEMES[themeId] || ukTheme;

  return (
    <ThemeContext.Provider
      value={{
        theme: currentTheme,
        themeId,
        setThemeId,
        themes: THEMES,
        themeList: THEME_LIST,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

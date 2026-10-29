import React from 'react';

export type ThemeId =
  | 'uk'
  | 'us'
  | 'japan'
  | 'vietnam'
  | 'france'
  | 'germany'
  | 'south-korea'
  | 'thailand'
  | 'jp'
  | 'vn'
  | 'fr'
  | 'de'
  | 'kr'
  | 'th';

export type PetSpecies = 'cat' | 'dog' | 'rabbit';

export interface LocalizedText {
  en: string;
  vi: string;
}

export interface BreedSprites {
  idle: string;
  happy: string;
}

export interface BreedConfig {
  id: string;
  nameEn: string;
  nameVi: string;
  name: LocalizedText;
  idleSprite: string;
  happySprite: string;
  sprites: BreedSprites;
}

export interface ThemePalette {
  background: [string, string];
  card: string;
  border: string;
  text: string;
  accent: string;
  regions: [string, string, string, string, string, string, string, string, string];
}

export interface SvgProps {
  className?: string;
  size?: number;
}

export interface Theme {
  id: ThemeId;
  name: LocalizedText;
  flag: string;
  flagEmoji: string;
  treatName: LocalizedText;
  treatIcon: string;
  treatSvg: (props?: SvgProps) => React.ReactElement;
  scenery: string;
  scenerySvg: (props?: SvgProps) => React.ReactElement;
  chapterTitle: LocalizedText;
  palette: ThemePalette;
  breeds: {
    cat: BreedConfig;
    dog: BreedConfig;
    rabbit: BreedConfig;
  };
}

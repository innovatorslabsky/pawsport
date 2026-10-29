/**
 * Soft Pastel Kawaii Palette matching the reference image art style.
 * 9 distinct soft pastel colors with pattern references for color-blind accessibility.
 */

export interface RegionTheme {
  id: number;
  name: string;
  bg: string;
  borderAccent: string;
  textColor: string;
  patternId: string;
}

export const REGION_THEMES: RegionTheme[] = [
  {
    id: 0,
    name: 'Sakura Pink',
    bg: '#FFE8EC',
    borderAccent: '#F48FB1',
    textColor: '#880E4F',
    patternId: 'pattern-dots',
  },
  {
    id: 1,
    name: 'Mint Macaron',
    bg: '#E0F4E8',
    borderAccent: '#81C784',
    textColor: '#1B5E20',
    patternId: 'pattern-diag-stripes',
  },
  {
    id: 2,
    name: 'Peach Sorbet',
    bg: '#FFEAD9',
    borderAccent: '#FFAB91',
    textColor: '#BF360C',
    patternId: 'pattern-waves',
  },
  {
    id: 3,
    name: 'Lavender Dusk',
    bg: '#EDE4F7',
    borderAccent: '#CE93D8',
    textColor: '#4A148C',
    patternId: 'pattern-tiles',
  },
  {
    id: 4,
    name: 'Custard Cream',
    bg: '#FFF6D6',
    borderAccent: '#FFE082',
    textColor: '#F57F17',
    patternId: 'pattern-stars',
  },
  {
    id: 5,
    name: 'Pastel Sky',
    bg: '#E2F0FA',
    borderAccent: '#90CAF9',
    textColor: '#0D47A1',
    patternId: 'pattern-horiz-stripes',
  },
  {
    id: 6,
    name: 'Warm Apricot',
    bg: '#FFE0CC',
    borderAccent: '#FFCC80',
    textColor: '#E65100',
    patternId: 'pattern-sprinkles',
  },
  {
    id: 7,
    name: 'Matcha Milk',
    bg: '#E7F2EB',
    borderAccent: '#A5D6A7',
    textColor: '#2E7D32',
    patternId: 'pattern-scales',
  },
  {
    id: 8,
    name: 'Lilac Rose',
    bg: '#F8E1EE',
    borderAccent: '#F06292',
    textColor: '#880E4F',
    patternId: 'pattern-hearts',
  },
];

export function getRegionTheme(regionId: number): RegionTheme {
  return REGION_THEMES[regionId % REGION_THEMES.length];
}

// Backward-compatibility adapter for existing components
export const getRegionColor = (regionId: number) => {
  const theme = getRegionTheme(regionId);
  return {
    bg: theme.bg,
    text: theme.textColor,
    border: theme.borderAccent,
    name: theme.name,
  };
};

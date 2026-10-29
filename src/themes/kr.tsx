import React from 'react';
import { Theme, SvgProps } from './types.ts';

import krShorthairIdle from '../assets/pets/breeds/kr-shorthair-idle.webp';
import krShorthairHappy from '../assets/pets/breeds/kr-shorthair-happy.webp';
import krJindoIdle from '../assets/pets/breeds/kr-jindo-idle.webp';
import krJindoHappy from '../assets/pets/breeds/kr-jindo-happy.webp';
import krLionheadIdle from '../assets/pets/breeds/kr-lionhead-idle.webp';
import krLionheadHappy from '../assets/pets/breeds/kr-lionhead-happy.webp';

/**
 * South Korea Bungeo-ppang (Golden Fish-Shaped Pastry) inline SVG
 */
const KrTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Golden Bungeo-ppang Sweet Fish Pastry"
  >
    {/* Plate shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Fish body */}
    <path
      d="M12 32 C12 22 22 18 36 20 C44 21 50 25 54 28 C55 24 57 22 60 21 L58 32 L60 43 C57 42 55 40 54 36 C50 39 44 43 36 44 C22 46 12 42 12 32 Z"
      fill="#E69A38"
      stroke="#B46A1A"
      strokeWidth="1.5"
    />
    <path
      d="M16 32 C16 25 24 22 35 23 C42 24 48 27 51 30 L54 32 L51 34 C48 37 42 40 35 41 C24 42 16 39 16 32 Z"
      fill="#F6BA5C"
    />

    {/* Fish scales & grill lines */}
    <circle cx="22" cy="27" r="2.5" fill="#78350F" />
    <circle cx="21" cy="26" r="0.8" fill="#FFFFFF" />
    <path d="M14 33 Q18 35 15 37" stroke="#B46A1A" strokeWidth="1.2" strokeLinecap="round" />

    <path d="M30 26 C32 29 32 35 30 38" stroke="#B46A1A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M37 26 C39 29 39 35 37 38" stroke="#B46A1A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M44 28 C46 30 46 34 44 36" stroke="#B46A1A" strokeWidth="1.5" strokeLinecap="round" />

    {/* Sweet red bean filling peek */}
    <ellipse cx="34" cy="32" rx="3" ry="1.5" fill="#581C10" opacity="0.6" />
    {/* Steam aroma */}
    <path d="M28 15 Q30 11 28 8" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
    <path d="M36 14 Q38 10 36 7" stroke="#FDE68A" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
  </svg>
);

/**
 * South Korea Country Scenery inline SVG:
 * Hanok traditional tiled palace roof, Namsan Tower silhouette, cherry blossoms & soft paper lanterns.
 */
const KrScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hanok Courtyard and Seoul Namsan Tower Scenery"
  >
    {/* Morning calm sky */}
    <rect width="600" height="120" fill="url(#kr-sky)" />
    <defs>
      <linearGradient id="kr-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EEF2FF" />
        <stop offset="0.6" stopColor="#FDF2F8" />
        <stop offset="1" stopColor="#FFF1F2" />
      </linearGradient>
    </defs>

    {/* Distant Mountains (Bukhansan) */}
    <path
      d="M0 100 Q80 75 160 92 Q250 68 340 88 Q440 70 520 90 Q560 85 600 95 L600 120 L0 120 Z"
      fill="#E2E8F0"
      opacity="0.65"
    />

    {/* Namsan Seoul Tower Silhouette in distance */}
    <g transform="translate(390, 22)" opacity="0.65">
      {/* Tower mountain knoll */}
      <ellipse cx="20" cy="85" rx="35" ry="15" fill="#CBD5E1" />
      {/* Tower base & stem */}
      <line x1="20" y1="20" x2="20" y2="75" stroke="#64748B" strokeWidth="3" />
      {/* Observation deck circle */}
      <rect x="13" y="32" width="14" height="6" rx="2" fill="#475569" />
      {/* Upper antenna */}
      <line x1="20" y1="5" x2="20" y2="20" stroke="#475569" strokeWidth="1.5" />
      <circle cx="20" cy="5" r="1.5" fill="#EF4444" />
    </g>

    {/* Left: Traditional Hanok House with Sweeping Giwa Tiled Roof */}
    <g transform="translate(30, 48)">
      {/* Wall & Paper lattice doors */}
      <rect x="15" y="24" width="90" height="42" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.5" />
      <rect x="25" y="32" width="28" height="34" fill="#FFFDF8" stroke="#78350F" strokeWidth="1.2" />
      <line x1="39" y1="32" x2="39" y2="66" stroke="#78350F" strokeWidth="1" />
      <line x1="25" y1="48" x2="53" y2="48" stroke="#78350F" strokeWidth="1" />
      <rect x="62" y="32" width="28" height="34" fill="#FFFDF8" stroke="#78350F" strokeWidth="1.2" />
      <line x1="76" y1="32" x2="76" y2="66" stroke="#78350F" strokeWidth="1" />
      <line x1="62" y1="48" x2="90" y2="48" stroke="#78350F" strokeWidth="1" />
      {/* Dancheong decorative trim */}
      <rect x="15" y="22" width="90" height="4" fill="#047857" />
      <rect x="15" y="24" width="90" height="2" fill="#DC2626" />
      {/* Sweeping Hanok tiled roof with curved corners */}
      <path
        d="M5 22 C30 14 90 14 115 22 C118 20 122 17 124 12 C95 10 25 10 -4 12 C-2 17 2 20 5 22 Z"
        fill="#334155"
      />
      <path
        d="M-2 12 C28 8 92 8 122 12 C115 6 90 2 60 2 C30 2 5 6 -2 12 Z"
        fill="#1E293B"
      />
    </g>

    {/* Cheongsa-chorong (Traditional Red/Blue Silk Lantern) */}
    <g transform="translate(135, 60)">
      <line x1="12" y1="0" x2="12" y2="10" stroke="#78350F" strokeWidth="1.2" />
      {/* Red upper silk */}
      <rect x="6" y="10" width="12" height="10" rx="2" fill="#E11D48" />
      {/* Blue lower silk */}
      <rect x="6" y="20" width="12" height="10" rx="2" fill="#2563EB" />
      {/* Tassel */}
      <line x1="12" y1="30" x2="12" y2="42" stroke="#E11D48" strokeWidth="1.5" />
    </g>

    {/* Right: Spring Cherry Blossom Branch */}
    <g transform="translate(480, 35)">
      {/* Gnarled branch */}
      <path d="M0 45 Q35 30 65 15 Q80 20 100 10" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
      <path d="M35 30 Q50 45 70 42" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
      {/* Blossoms */}
      <circle cx="20" cy="36" r="5" fill="#FBCFE8" />
      <circle cx="20" cy="36" r="2" fill="#F43F5E" />
      <circle cx="45" cy="25" r="6" fill="#FCE7F3" />
      <circle cx="45" cy="25" r="2" fill="#FB7185" />
      <circle cx="68" cy="18" r="5" fill="#FBCFE8" />
      <circle cx="68" cy="18" r="1.8" fill="#F43F5E" />
      <circle cx="85" cy="12" r="4.5" fill="#FCE7F3" />
      <circle cx="85" cy="12" r="1.5" fill="#FB7185" />
      <circle cx="58" cy="42" r="5" fill="#FBCFE8" />
    </g>

    {/* Ground line */}
    <rect x="0" y="112" width="600" height="8" fill="#D6D3D1" />
  </svg>
);

export const krTheme: Theme = {
  id: 'south-korea',
  name: {
    en: 'South Korea',
    vi: 'Hàn Quốc',
  },
  flag: '🇰🇷',
  flagEmoji: '🇰🇷',
  palette: {
    background: ['#EEF2FF', '#FFF1F2'],
    card: '#FFFDF8',
    border: '#E5DCD1',
    text: '#292524',
    accent: '#4F46E5',
    regions: [
      '#4F46E5', // Dancheong Indigo
      '#E11D48', // Dancheong Vermilion
      '#059669', // Jade Green
      '#D97706', // Persimmon Gold
      '#7C3AED', // Royal Hanbok Purple
      '#0284C7', // East Sea Cyan
      '#EC4899', // Blossom Magenta
      '#C2410C', // Clay Jar Terracotta
      '#15803D', // Pine Needle Green
    ],
  },
  breeds: {
    cat: {
      id: 'korean-shorthair',
      nameEn: 'Korean Shorthair',
      nameVi: 'Mèo lông ngắn Hàn Quốc',
      name: {
        en: 'Korean Shorthair',
        vi: 'Mèo lông ngắn Hàn Quốc',
      },
      idleSprite: krShorthairIdle,
      happySprite: krShorthairHappy,
      sprites: {
        idle: krShorthairIdle,
        happy: krShorthairHappy,
      },
    },
    dog: {
      id: 'jindo',
      nameEn: 'Korean Jindo',
      nameVi: 'Chó Jindo Hàn Quốc',
      name: {
        en: 'Korean Jindo',
        vi: 'Chó Jindo Hàn Quốc',
      },
      idleSprite: krJindoIdle,
      happySprite: krJindoHappy,
      sprites: {
        idle: krJindoIdle,
        happy: krJindoHappy,
      },
    },
    rabbit: {
      id: 'lionhead',
      nameEn: 'Lionhead',
      nameVi: 'Thỏ sư tử Lionhead',
      name: {
        en: 'Lionhead',
        vi: 'Thỏ sư tử Lionhead',
      },
      idleSprite: krLionheadIdle,
      happySprite: krLionheadHappy,
      sprites: {
        idle: krLionheadIdle,
        happy: krLionheadHappy,
      },
    },
  },
  treatName: {
    en: 'Bungeo-ppang',
    vi: 'Bánh cá đậu đỏ Bungeo-ppang',
  },
  treatIcon: '🥟',
  treatSvg: (props) => <KrTreatSvg {...props} />,
  scenery: 'Hanok tiled roofs, Namsan Tower silhouette & cherry blossom lanterns',
  scenerySvg: (props) => <KrScenerySvg {...props} />,
  chapterTitle: {
    en: 'Hanok Courtyards & Lanterns',
    vi: 'Sân gạch Hanok & Đèn lồng',
  },
};

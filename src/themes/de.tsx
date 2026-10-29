import React from 'react';
import { Theme, SvgProps } from './types.ts';

import deRexIdle from '../assets/pets/breeds/de-rex-idle.webp';
import deRexHappy from '../assets/pets/breeds/de-rex-happy.webp';
import deDachshundIdle from '../assets/pets/breeds/de-dachshund-idle.webp';
import deDachshundHappy from '../assets/pets/breeds/de-dachshund-happy.webp';
import deRhinelanderIdle from '../assets/pets/breeds/de-rhinelander-idle.webp';
import deRhinelanderHappy from '../assets/pets/breeds/de-rhinelander-happy.webp';

/**
 * Germany Bavarian Pretzel inline SVG
 */
const DeTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Golden Bavarian Pretzel with Salt"
  >
    {/* Plate shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Pretzel heart loops */}
    <path
      d="M32 46 C24 40 12 36 12 25 C12 16 20 12 26 15 C30 17 31 22 32 25 C33 22 34 17 38 15 C44 12 52 16 52 25 C52 36 40 40 32 46 Z"
      fill="#A45A2A"
      stroke="#7A3D16"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M32 44 C25 39 15 35 15 25 C15 18 21 15 25 17 C28 19 29 24 30 27 L34 27 C35 24 36 19 39 17 C43 15 49 18 49 25 C49 35 39 39 32 44 Z"
      fill="#C87A3E"
    />

    {/* Pretzel inner holes */}
    <ellipse cx="23" cy="27" rx="5" ry="4" fill="#FDFBF7" opacity="0.9" />
    <ellipse cx="41" cy="27" rx="5" ry="4" fill="#FDFBF7" opacity="0.9" />
    <path d="M28 35 Q32 32 36 35 Q32 38 28 35 Z" fill="#FDFBF7" opacity="0.9" />

    {/* Golden baked shine */}
    <path d="M16 22 C16 18 20 16 23 18" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M48 22 C48 18 44 16 41 18" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />

    {/* Coarse sea salt crystals */}
    <rect x="20" y="20" width="2" height="2" fill="#FFFFFF" transform="rotate(20 20 20)" />
    <rect x="42" y="20" width="2" height="2" fill="#FFFFFF" transform="rotate(-15 42 20)" />
    <rect x="31" y="40" width="2.2" height="2.2" fill="#FFFFFF" transform="rotate(45 31 40)" />
    <rect x="25" y="32" width="1.8" height="1.8" fill="#FFFFFF" />
    <rect x="38" y="32" width="1.8" height="1.8" fill="#FFFFFF" />
  </svg>
);

/**
 * Germany Country Scenery inline SVG:
 * Bavarian fairytale castle silhouette, alpine fir trees, half-timbered houses.
 */
const DeScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Bavarian Castle and Alpine Forest Scenery"
  >
    {/* Soft sky gradient */}
    <rect width="600" height="120" fill="url(#de-sky)" />
    <defs>
      <linearGradient id="de-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF3C7" />
        <stop offset="0.5" stopColor="#E0F2FE" />
        <stop offset="1" stopColor="#F1F5F9" />
      </linearGradient>
    </defs>

    {/* Distant Alpine Peaks */}
    <polygon points="120,120 220,40 320,120" fill="#CBD5E1" opacity="0.5" />
    <polygon points="200,56 220,40 240,56 230,62 220,54 210,62" fill="#FFFFFF" opacity="0.8" />
    <polygon points="260,120 360,35 460,120" fill="#CBD5E1" opacity="0.55" />
    <polygon points="340,52 360,35 380,52 370,58 360,50 350,58" fill="#FFFFFF" opacity="0.8" />

    {/* Neuschwanstein-style Fairytale Castle Silhouette in center */}
    <g transform="translate(260, 30)" opacity="0.75">
      {/* Central Keep */}
      <rect x="25" y="25" width="30" height="45" fill="#64748B" />
      {/* Tall Spire Tower */}
      <rect x="15" y="10" width="12" height="60" fill="#475569" />
      <polygon points="13,10 21,-5 29,10" fill="#1E293B" />
      {/* Round Turret */}
      <rect x="52" y="18" width="14" height="52" fill="#475569" />
      <polygon points="50,18 59,5 68,18" fill="#1E293B" />
      {/* Castle battlements */}
      <rect x="25" y="22" width="30" height="4" fill="#334155" />
    </g>

    {/* Black Forest Evergreen Pine Trees (Left) */}
    <g transform="translate(30, 45)">
      {/* Tree 1 */}
      <polygon points="20,70 5,50 35,50" fill="#047857" />
      <polygon points="20,52 8,35 32,35" fill="#059669" />
      <polygon points="20,38 12,25 28,25" fill="#10B981" />
      <rect x="18" y="70" width="4" height="8" fill="#78350F" />
      {/* Tree 2 */}
      <polygon points="45,70 32,55 58,55" fill="#065F46" />
      <polygon points="45,56 35,42 55,42" fill="#047857" />
      <polygon points="45,43 38,32 52,32" fill="#059669" />
      <rect x="43" y="70" width="4" height="8" fill="#78350F" />
    </g>

    {/* Bavarian Half-Timbered House (Right) */}
    <g transform="translate(470, 52)">
      {/* Wall */}
      <rect x="0" y="20" width="70" height="42" fill="#FEF3C7" stroke="#78350F" strokeWidth="1.5" />
      {/* Gable Roof */}
      <polygon points="-5,20 35,-2 75,20" fill="#DC2626" />
      {/* Timber beams (crosshatch) */}
      <line x1="10" y1="20" x2="10" y2="62" stroke="#78350F" strokeWidth="2" />
      <line x1="35" y1="20" x2="35" y2="62" stroke="#78350F" strokeWidth="2" />
      <line x1="60" y1="20" x2="60" y2="62" stroke="#78350F" strokeWidth="2" />
      <line x1="10" y1="25" x2="35" y2="55" stroke="#78350F" strokeWidth="1.5" />
      <line x1="35" y1="55" x2="60" y2="25" stroke="#78350F" strokeWidth="1.5" />
      {/* Little cozy windows */}
      <rect x="15" y="30" width="14" height="14" rx="1" fill="#BAE6FD" opacity="0.6" />
      <rect x="41" y="30" width="14" height="14" rx="1" fill="#BAE6FD" opacity="0.6" />
    </g>

    {/* Green Alpine Meadow Base */}
    <rect x="0" y="112" width="600" height="8" fill="#15803D" />
  </svg>
);

export const deTheme: Theme = {
  id: 'germany',
  name: {
    en: 'Germany',
    vi: 'Đức',
  },
  flag: '🇩🇪',
  flagEmoji: '🇩🇪',
  palette: {
    background: ['#FEF3C7', '#F1F5F9'],
    card: '#FFFDF8',
    border: '#E5DCD1',
    text: '#292524',
    accent: '#D97706',
    regions: [
      '#D97706', // Amber Malt Gold
      '#DC2626', // Crimson Red
      '#334155', // Slate Charcoal
      '#047857', // Black Forest Pine Green
      '#1D4ED8', // Rhine Blue
      '#7C3AED', // Bavarian Violet
      '#B45309', // Roasted Pretzel Brown
      '#0284C7', // Alpine Lake Cyan
      '#BE185D', // Cranberry Pink
    ],
  },
  breeds: {
    cat: {
      id: 'german-rex',
      nameEn: 'German Rex',
      nameVi: 'Mèo lông xoăn Đức',
      name: {
        en: 'German Rex',
        vi: 'Mèo lông xoăn Đức',
      },
      idleSprite: deRexIdle,
      happySprite: deRexHappy,
      sprites: {
        idle: deRexIdle,
        happy: deRexHappy,
      },
    },
    dog: {
      id: 'dachshund',
      nameEn: 'Dachshund',
      nameVi: 'Chó lạp xưởng Dachshund',
      name: {
        en: 'Dachshund',
        vi: 'Chó lạp xưởng Dachshund',
      },
      idleSprite: deDachshundIdle,
      happySprite: deDachshundHappy,
      sprites: {
        idle: deDachshundIdle,
        happy: deDachshundHappy,
      },
    },
    rabbit: {
      id: 'rhinelander',
      nameEn: 'Rhinelander',
      nameVi: 'Thỏ đốm Rhinelander',
      name: {
        en: 'Rhinelander',
        vi: 'Thỏ đốm Rhinelander',
      },
      idleSprite: deRhinelanderIdle,
      happySprite: deRhinelanderHappy,
      sprites: {
        idle: deRhinelanderIdle,
        happy: deRhinelanderHappy,
      },
    },
  },
  treatName: {
    en: 'Bavarian Pretzel',
    vi: 'Bánh mì vòng Pretzel Đức',
  },
  treatIcon: '🥨',
  treatSvg: (props) => <DeTreatSvg {...props} />,
  scenery: 'Fairytale Neuschwanstein castle, Black Forest pines & Bavarian half-timbered houses',
  scenerySvg: (props) => <DeScenerySvg {...props} />,
  chapterTitle: {
    en: 'Castles & Fairy Tale Forests',
    vi: 'Lâu đài & Khu rừng cổ tích',
  },
};

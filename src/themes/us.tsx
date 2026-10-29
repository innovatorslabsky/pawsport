import React from 'react';
import { Theme, SvgProps } from './types.ts';

import americanShorthairIdle from '../assets/pets/breeds/american-shorthair-idle.webp';
import americanShorthairHappy from '../assets/pets/breeds/american-shorthair-happy.webp';
import bostonTerrierIdle from '../assets/pets/breeds/boston-terrier-idle.webp';
import bostonTerrierHappy from '../assets/pets/breeds/boston-terrier-happy.webp';
import miniRexIdle from '../assets/pets/breeds/mini-rex-idle.webp';
import miniRexHappy from '../assets/pets/breeds/mini-rex-happy.webp';

/**
 * USA Strawberry Frosted Donut with Rainbow Sprinkles inline SVG
 */
const UsTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Strawberry Frosted Donut with Sprinkles"
  >
    {/* Shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Golden baked dough body */}
    <ellipse cx="32" cy="33" rx="26" ry="21" fill="#E8B072" />
    <ellipse cx="32" cy="35" rx="25" ry="19" fill="#D49755" opacity="0.5" />

    {/* Center hole cutout from dough */}
    <ellipse cx="32" cy="33" rx="9" ry="7" fill="#FBF8F3" />
    <ellipse cx="32" cy="34" rx="8" ry="6" fill="#C98845" opacity="0.4" />

    {/* Wavy glossy pink strawberry icing */}
    <path
      d="M12 30C10 35 15 41 20 43C24 45 28 41 32 44C36 47 41 43 46 44C51 45 55 38 54 32C53 25 49 18 41 15C33 12 25 14 18 18C12 22 13 26 12 30Z"
      fill="#F472B6"
    />
    <path
      d="M16 26C15 29 19 33 22 35C26 36 29 32 32 35C35 37 38 34 42 35C45 36 48 30 47 26C45 20 41 16 35 15C29 14 22 17 18 20C16 23 16 24 16 26Z"
      fill="#EC4899"
      opacity="0.85"
    />

    {/* Center hole in frosting */}
    <ellipse cx="32" cy="33" rx="8" ry="6" fill="#FBF8F3" />

    {/* Glossy icing highlights */}
    <path
      d="M20 19C24 16 30 15 36 16C40 17 44 19 46 22"
      stroke="#FBCFE8"
      strokeWidth="2.5"
      strokeLinecap="round"
      opacity="0.9"
    />

    {/* Colorful rainbow sprinkles */}
    {/* Blue */}
    <line x1="22" y1="23" x2="26" y2="21" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="42" y1="36" x2="45" y2="39" stroke="#38BDF8" strokeWidth="2.2" strokeLinecap="round" />
    {/* Yellow */}
    <line x1="36" y1="21" x2="39" y2="24" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="20" y1="37" x2="24" y2="38" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" />
    {/* Lime Green */}
    <line x1="44" y1="24" x2="47" y2="21" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="27" y1="41" x2="30" y2="39" stroke="#4ADE80" strokeWidth="2.2" strokeLinecap="round" />
    {/* White */}
    <line x1="28" y1="20" x2="31" y2="21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="37" y1="42" x2="40" y2="40" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    {/* Red / Violet */}
    <line x1="17" y1="30" x2="19" y2="33" stroke="#F43F5E" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="47" y1="30" x2="49" y2="33" stroke="#A855F7" strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/**
 * USA Country Scenery inline SVG:
 * Autumn Central Park meets redwood hills: golden maples, Liberty torch silhouette in distance,
 * cozy diner with neon sign, yellow cab, baseball pennants.
 */
const UsScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="us-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#DFEAFE" stopOpacity="0.85" />
        <stop offset="60%" stopColor="#FDE68A" stopOpacity="0.6" />
        <stop offset="100%" stopColor="#FED7AA" stopOpacity="0.8" />
      </linearGradient>
      <linearGradient id="us-hills-back" x1="0" y1="40" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F59E0B" />
        <stop offset="100%" stopColor="#D97706" />
      </linearGradient>
      <linearGradient id="us-hills-front" x1="0" y1="65" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B45309" />
        <stop offset="100%" stopColor="#78350F" />
      </linearGradient>
    </defs>

    {/* Autumn Golden Hour Sky */}
    <rect width="600" height="120" fill="url(#us-sky)" />

    {/* Warm autumn clouds */}
    <g fill="#FFFFFF" opacity="0.65">
      <ellipse cx="140" cy="22" rx="50" ry="12" />
      <circle cx="160" cy="16" r="14" />
      <ellipse cx="440" cy="24" rx="60" ry="14" />
      <circle cx="420" cy="18" r="16" />
    </g>

    {/* Distant Statue of Liberty Torch Silhouette */}
    <g opacity="0.38" fill="#475569">
      {/* Arm & Torch handle */}
      <rect x="290" y="32" width="5" height="30" rx="1" />
      <polygon points="288,32 297,32 295,24 290,24" />
      {/* Flame with glowing amber */}
      <path d="M292.5 24C290 20 292.5 12 292.5 12C292.5 12 296 18 294 22C295 21 296 20 296 20C296 23 294 24 292.5 24Z" fill="#F59E0B" />
      {/* Base / Pedestal hints */}
      <rect x="282" y="58" width="22" height="26" rx="1" />
      <rect x="276" y="74" width="34" height="16" rx="1" />
    </g>

    {/* Autumn Redwoods & Golden Maple Ridges (far) */}
    <path
      d="M-10 82C80 68 180 80 270 74C370 66 470 78 610 70L610 120L-10 120Z"
      fill="url(#us-hills-back)"
      opacity="0.85"
    />

    {/* Golden Maples & Redwood silhouettes */}
    <g opacity="0.9">
      {/* Pine / Redwood trees on hill */}
      <polygon points="40,58 48,80 32,80" fill="#047857" />
      <polygon points="56,52 65,78 47,78" fill="#065F46" />
      <polygon points="72,60 80,82 64,82" fill="#047857" />

      {/* Golden & Crimson Maple crowns */}
      <circle cx="185" cy="70" r="14" fill="#DC2626" />
      <circle cx="198" cy="68" r="12" fill="#F59E0B" />
      <circle cx="340" cy="66" r="16" fill="#EA580C" />
      <circle cx="355" cy="64" r="13" fill="#D97706" />
    </g>

    {/* Foreground ground / asphalt */}
    <path
      d="M-10 96C90 92 200 98 310 94C420 90 510 96 610 92L610 120L-10 120Z"
      fill="#374151"
    />
    {/* Road lane line */}
    <line x1="0" y1="114" x2="600" y2="114" stroke="#FBBF24" strokeWidth="2" strokeDasharray="14 12" opacity="0.7" />

    {/* Cozy Retro Diner with Neon Sign (left side) */}
    <g transform="translate(60, 62)">
      {/* Diner building body (stainless steel & teal) */}
      <rect x="0" y="14" width="58" height="26" rx="4" fill="#F1F5F9" stroke="#94A3B8" strokeWidth="1" />
      {/* Streamline art-deco curved end */}
      <path d="M0 18Q-6 26 0 36Z" fill="#F1F5F9" />
      {/* Neon turquoise roof accent */}
      <rect x="-2" y="12" width="62" height="4" rx="2" fill="#06B6D4" />
      {/* Neon glowing sign on roof */}
      <rect x="14" y="2" width="30" height="11" rx="3" fill="#1E293B" stroke="#F43F5E" strokeWidth="1.2" />
      <text x="18" y="10" fill="#FB7185" fontSize="7" fontWeight="bold" fontFamily="sans-serif">DINER</text>
      {/* Glass windows & booths */}
      <rect x="6" y="20" width="12" height="10" rx="1" fill="#FEF08A" opacity="0.8" />
      <rect x="22" y="20" width="12" height="10" rx="1" fill="#FEF08A" opacity="0.8" />
      <rect x="38" y="20" width="14" height="14" rx="1" fill="#0284C7" />
    </g>

    {/* Cute Yellow NYC Taxi Cab (right side) */}
    <g transform="translate(420, 78)">
      {/* Shadow */}
      <ellipse cx="36" cy="27" rx="34" ry="3" fill="#111827" opacity="0.3" />
      {/* Cab Body */}
      <path
        d="M6 18C8 12 16 10 24 9H44C50 9 56 12 60 17L66 18C68 18 69 20 69 22V24H3V22C3 20 4 18 6 18Z"
        fill="#FACC15"
        stroke="#CA8A04"
        strokeWidth="1"
      />
      {/* Taxi Roof Light */}
      <rect x="30" y="5" width="12" height="4" rx="1" fill="#FFFFFF" stroke="#000000" strokeWidth="0.8" />
      <text x="32" y="8.2" fill="#000000" fontSize="3.5" fontWeight="bold" fontFamily="sans-serif">TAXI</text>
      {/* Checker stripe */}
      <rect x="12" y="16" width="46" height="2.5" fill="#1F2937" />
      <rect x="14" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="20" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="26" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="32" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="38" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="44" y="16" width="3" height="2.5" fill="#FFFFFF" />
      <rect x="50" y="16" width="3" height="2.5" fill="#FFFFFF" />
      {/* Windows */}
      <polygon points="24,10 42,10 45,15 20,15" fill="#E0F2FE" />
      {/* Wheels */}
      <circle cx="16" cy="24" r="5" fill="#1F2937" />
      <circle cx="16" cy="24" r="2" fill="#D1D5DB" />
      <circle cx="54" cy="24" r="5" fill="#1F2937" />
      <circle cx="54" cy="24" r="2" fill="#D1D5DB" />
      {/* Headlights */}
      <circle cx="4" cy="20" r="1.5" fill="#FEF08A" />
      <circle cx="68" cy="20" r="1.5" fill="#EF4444" />
    </g>

    {/* Baseball Triangle Pennants */}
    <g>
      <path d="M124 64Q170 72 220 66" stroke="#94A3B8" strokeWidth="0.8" fill="none" />
      <polygon points="135,66 142,75 148,68" fill="#1D4ED8" />
      <polygon points="152,67 159,76 165,69" fill="#DC2626" />
      <polygon points="169,68 176,77 182,70" fill="#F59E0B" />
      <polygon points="186,69 193,77 199,70" fill="#16A34A" />
      <polygon points="203,68 210,76 216,68" fill="#9333EA" />

      <path d="M380 66Q415 72 450 67" stroke="#94A3B8" strokeWidth="0.8" fill="none" />
      <polygon points="388,68 394,76 400,69" fill="#DC2626" />
      <polygon points="404,69 410,77 416,70" fill="#1D4ED8" />
      <polygon points="420,69 426,77 432,69" fill="#F59E0B" />
    </g>
  </svg>
);

export const usTheme: Theme = {
  id: 'us',
  name: {
    en: 'United States',
    vi: 'Hoa Kỳ',
  },
  flag: '🇺🇸',
  flagEmoji: '🇺🇸',
  palette: {
    background: ['#EAE8FE', '#FFEAE5'],
    card: '#FFFDF8',
    border: '#E8DCCF',
    text: '#1E293B',
    accent: '#DC2626',
    regions: [
      '#1E40AF', // Deep American Navy
      '#059669', // Pine / Forest Green
      '#B91C1C', // Deep Red Crimson
      '#D97706', // Golden Ochre Amber
      '#6D28D9', // Deep Purple Amethyst
      '#0891B2', // Pacific Teal
      '#BE185D', // Deep Rose / Berry
      '#C2410C', // Sunset Copper / Orange
      '#4D7C0F', // Rich Moss / Olive
    ],
  },
  breeds: {
    cat: {
      id: 'american-shorthair',
      nameEn: 'American Shorthair',
      nameVi: 'Mèo Mỹ lông ngắn',
      name: {
        en: 'American Shorthair',
        vi: 'Mèo Mỹ lông ngắn',
      },
      idleSprite: americanShorthairIdle,
      happySprite: americanShorthairHappy,
      sprites: {
        idle: americanShorthairIdle,
        happy: americanShorthairHappy,
      },
    },
    dog: {
      id: 'boston-terrier',
      nameEn: 'Boston Terrier',
      nameVi: 'Chó sục Boston',
      name: {
        en: 'Boston Terrier',
        vi: 'Chó sục Boston',
      },
      idleSprite: bostonTerrierIdle,
      happySprite: bostonTerrierHappy,
      sprites: {
        idle: bostonTerrierIdle,
        happy: bostonTerrierHappy,
      },
    },
    rabbit: {
      id: 'mini-rex',
      nameEn: 'Mini Rex',
      nameVi: 'Thỏ Mini Rex',
      name: {
        en: 'Mini Rex',
        vi: 'Thỏ Mini Rex',
      },
      idleSprite: miniRexIdle,
      happySprite: miniRexHappy,
      sprites: {
        idle: miniRexIdle,
        happy: miniRexHappy,
      },
    },
  },
  treatName: {
    en: 'Glazed Donut',
    vi: 'Bánh Donut dâu',
  },
  treatIcon: '🍩',
  treatSvg: (props) => <UsTreatSvg {...props} />,
  scenery: 'Autumn maples, Liberty torch, neon diner & yellow cab',
  scenerySvg: (props) => <UsScenerySvg {...props} />,
  chapterTitle: {
    en: 'Redwoods & Neon Diners',
    vi: 'Rừng thông & Quán ăn Neon',
  },
};

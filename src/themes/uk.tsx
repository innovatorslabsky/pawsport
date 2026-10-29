import React from 'react';
import { Theme, SvgProps } from './types.ts';

import britishShorthairIdle from '../assets/pets/breeds/british-shorthair-idle.webp';
import britishShorthairHappy from '../assets/pets/breeds/british-shorthair-happy.webp';
import corgiIdle from '../assets/pets/breeds/corgi-idle.webp';
import corgiHappy from '../assets/pets/breeds/corgi-happy.webp';
import englishLopIdle from '../assets/pets/breeds/english-lop-idle.webp';
import englishLopHappy from '../assets/pets/breeds/english-lop-happy.webp';

/**
 * UK Scone with clotted cream and strawberry jam inline SVG
 */
const UkTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="British Scone with Clotted Cream and Jam"
  >
    {/* Soft plate shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Bottom scone half (golden baked crust) */}
    <path
      d="M10 44C10 38 18 34 32 34C46 34 54 38 54 44C54 50 45 54 32 54C19 54 10 50 10 44Z"
      fill="#E6BA7E"
    />
    <path
      d="M12 45C13 50 20 53 32 53C44 53 51 50 52 45C50 48 41 51 32 51C23 51 14 48 12 45Z"
      fill="#C69255"
      opacity="0.8"
    />

    {/* Clotted cream dollop (rich ivory) */}
    <path
      d="M16 34C15 29 20 25 28 26C31 23 38 23 42 26C48 27 51 30 49 35C44 38 22 38 16 34Z"
      fill="#FFFDF0"
    />
    <ellipse cx="32" cy="30" rx="14" ry="5" fill="#FFF9D2" opacity="0.6" />

    {/* Strawberry jam oozing (ruby red with shine) */}
    <path
      d="M24 28C22 24 27 21 33 22C38 21 43 23 42 27C40 29 37 31 32 31C26 31 24 30 24 28Z"
      fill="#C2185B"
    />
    <path
      d="M28 27C27 28 26 31 27 34C28 35 30 35 30 33C30 31 31 29 32 29"
      fill="#AD1457"
    />
    <circle cx="38" cy="29" r="2" fill="#E91E63" />
    <ellipse cx="32" cy="24" rx="4" ry="1.5" fill="#F48FB1" opacity="0.8" />

    {/* Top scone half tilted slightly */}
    <path
      d="M14 24C14 16 22 10 33 10C44 10 52 16 52 23C52 27 45 30 33 30C21 30 14 27 14 24Z"
      fill="#F3C88E"
    />
    {/* Crust highlights & cracks */}
    <path
      d="M18 20C22 14 30 12 36 12C44 12 48 15 48 20C44 18 36 17 28 18C22 19 19 20 18 20Z"
      fill="#FDE4B8"
    />
    <path
      d="M22 16Q27 19 34 16Q40 18 44 15"
      stroke="#B37A3C"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.6"
    />
    {/* Powdered sugar dust */}
    <circle cx="27" cy="14" r="0.8" fill="#FFFFFF" />
    <circle cx="35" cy="13" r="1" fill="#FFFFFF" />
    <circle cx="41" cy="16" r="0.8" fill="#FFFFFF" />
  </svg>
);

/**
 * UK Country Scenery inline SVG:
 * Rolling green hills under cloudy sky, Big Ben silhouette in far distance,
 * cozy stone cottage with red telephone box, double-decker bus, bunting flags.
 */
const UkScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="uk-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D9E6F2" stopOpacity="0.85" />
        <stop offset="70%" stopColor="#EBF2FA" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#F5F9FD" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="uk-hill-far" x1="0" y1="50" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B8D8BA" />
        <stop offset="100%" stopColor="#96C59A" />
      </linearGradient>
      <linearGradient id="uk-hill-near" x1="0" y1="65" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#81B29A" />
        <stop offset="100%" stopColor="#5F9E7D" />
      </linearGradient>
    </defs>

    {/* Sky base */}
    <rect width="600" height="120" fill="url(#uk-sky)" />

    {/* Fluffy English clouds */}
    <g fill="#FFFFFF" opacity="0.75">
      <ellipse cx="90" cy="24" rx="45" ry="14" />
      <circle cx="115" cy="18" r="16" />
      <circle cx="75" cy="22" r="12" />
      <ellipse cx="380" cy="28" rx="55" ry="15" />
      <circle cx="360" cy="20" r="18" />
      <circle cx="405" cy="22" r="14" />
      <ellipse cx="520" cy="22" rx="35" ry="11" />
    </g>

    {/* Far misty Big Ben silhouette on the horizon */}
    <g opacity="0.32" fill="#475569">
      {/* Parliament base & clock tower */}
      <rect x="238" y="42" width="16" height="42" rx="1" />
      <rect x="240" y="24" width="12" height="20" rx="1" />
      <path d="M239 24L246 8L253 24Z" />
      <circle cx="246" cy="33" r="3.5" fill="#F1F5F9" />
      <rect x="220" y="52" width="56" height="32" rx="1" />
      <rect x="224" y="44" width="6" height="10" />
      <rect x="264" y="44" width="6" height="10" />
    </g>

    {/* Rolling green hills (far) */}
    <path
      d="M-20 82C60 62 160 74 250 82C350 90 440 68 620 84L620 120L-20 120Z"
      fill="url(#uk-hill-far)"
      opacity="0.85"
    />

    {/* Rolling green hills (near) */}
    <path
      d="M-20 95C90 84 190 98 290 92C400 85 490 96 620 90L620 120L-20 120Z"
      fill="url(#uk-hill-near)"
    />

    {/* Country lane / road */}
    <path d="M-10 114C120 110 320 112 610 112L610 120L-10 120Z" fill="#C8B89E" opacity="0.5" />

    {/* Cozy stone cottage (left side) */}
    <g transform="translate(60, 68)">
      {/* Stone walls */}
      <rect x="0" y="14" width="42" height="24" fill="#D7CCC8" rx="2" stroke="#8D6E63" strokeWidth="1" />
      {/* Slate pitched roof */}
      <polygon points="-4,15 21,-2 46,15" fill="#4E342E" />
      {/* Chimney with soft puff of smoke */}
      <rect x="30" y="-4" width="6" height="10" fill="#6D4C41" />
      <circle cx="33" cy="-9" r="3.5" fill="#FFFFFF" opacity="0.5" />
      <circle cx="35" cy="-15" r="4.5" fill="#FFFFFF" opacity="0.35" />
      {/* Cottage door & window */}
      <rect x="16" y="24" width="9" height="14" fill="#2E7D32" rx="1" />
      <rect x="4" y="20" width="8" height="8" fill="#FFF9C4" rx="1" stroke="#8D6E63" strokeWidth="0.8" />
      <rect x="29" y="20" width="8" height="8" fill="#FFF9C4" rx="1" stroke="#8D6E63" strokeWidth="0.8" />
    </g>

    {/* Iconic Red Telephone Box */}
    <g transform="translate(112, 70)">
      <rect x="0" y="2" width="13" height="32" rx="2" fill="#D32F2F" stroke="#9A0007" strokeWidth="1" />
      {/* Domed roof */}
      <path d="M-1 4Q6.5 -3 14 4Z" fill="#B71C1C" />
      {/* Crown emblem / glass panes */}
      <rect x="2" y="8" width="9" height="18" fill="#E0F2FE" opacity="0.75" rx="1" />
      <line x1="2" y1="14" x2="11" y2="14" stroke="#D32F2F" strokeWidth="0.8" />
      <line x1="2" y1="20" x2="11" y2="20" stroke="#D32F2F" strokeWidth="0.8" />
      <line x1="6.5" y1="8" x2="6.5" y2="26" stroke="#D32F2F" strokeWidth="0.8" />
    </g>

    {/* Classic Red Double-Decker Bus (right side) */}
    <g transform="translate(440, 72)">
      {/* Shadow */}
      <ellipse cx="36" cy="32" rx="34" ry="3" fill="#3E2723" opacity="0.25" />
      {/* Bus body */}
      <rect x="0" y="2" width="70" height="28" rx="4" fill="#E53935" stroke="#B71C1C" strokeWidth="1" />
      {/* Upper deck windows */}
      <rect x="4" y="5" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="18" y="5" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="32" y="5" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="46" y="5" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="60" y="5" width="6" height="7" rx="1" fill="#FFE082" />
      {/* Middle white stripe */}
      <rect x="0" y="13" width="70" height="2" fill="#FFFFFF" opacity="0.9" />
      {/* Lower deck windows */}
      <rect x="6" y="16" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="20" y="16" width="12" height="7" rx="1" fill="#E0F7FA" />
      <rect x="34" y="16" width="12" height="7" rx="1" fill="#E0F7FA" />
      {/* Entrance platform at rear */}
      <rect x="52" y="16" width="14" height="12" rx="1" fill="#424242" />
      {/* Wheels */}
      <circle cx="16" cy="30" r="5" fill="#212121" />
      <circle cx="16" cy="30" r="2.2" fill="#BDBDBD" />
      <circle cx="48" cy="30" r="5" fill="#212121" />
      <circle cx="48" cy="30" r="2.2" fill="#BDBDBD" />
      {/* Headlights */}
      <circle cx="1" cy="24" r="1.8" fill="#FFF59D" />
    </g>

    {/* Colorful Bunting Flags strung across cottage and trees */}
    <g>
      <path d="M40 70Q80 78 130 72" stroke="#6D4C41" strokeWidth="0.8" fill="none" />
      <polygon points="50,73 57,80 62,74" fill="#E53935" />
      <polygon points="66,74 73,81 78,75" fill="#1E88E5" />
      <polygon points="82,75 89,82 94,76" fill="#FDD835" />
      <polygon points="98,76 105,82 110,75" fill="#43A047" />
      <polygon points="114,75 121,80 126,73" fill="#E53935" />

      {/* Another bunting string above the bus */}
      <path d="M420 74Q460 80 520 73" stroke="#6D4C41" strokeWidth="0.8" fill="none" />
      <polygon points="432,76 438,82 443,77" fill="#1E88E5" />
      <polygon points="448,77 454,83 459,78" fill="#FDD835" />
      <polygon points="464,78 470,84 475,78" fill="#E53935" />
      <polygon points="480,78 486,83 491,77" fill="#43A047" />
      <polygon points="496,76 502,82 507,75" fill="#8E24AA" />
    </g>
  </svg>
);

export const ukTheme: Theme = {
  id: 'uk',
  name: {
    en: 'United Kingdom',
    vi: 'Vương quốc Anh',
  },
  flag: '🇬🇧',
  flagEmoji: '🇬🇧',
  palette: {
    background: ['#E6EEF8', '#F5EBE6'],
    card: '#FFFDF9',
    border: '#E2D9CE',
    text: '#1E293B',
    accent: '#E07A5F',
    regions: [
      '#1D4ED8', // Royal Sapphire Blue
      '#047857', // Deep Emerald Green
      '#BE123C', // Royal Crimson Ruby
      '#CA8A04', // Golden Honey Amber
      '#7C3AED', // Royal Violet Amethyst
      '#0E7490', // Deep Peacock Teal
      '#C026D3', // Vivid Magenta
      '#EA580C', // Rich Burnt Tangerine
      '#4D7C0F', // Deep Forest Olive
    ],
  },
  breeds: {
    cat: {
      id: 'british-shorthair',
      nameEn: 'British Shorthair',
      nameVi: 'Mèo Anh lông ngắn',
      name: {
        en: 'British Shorthair',
        vi: 'Mèo Anh lông ngắn',
      },
      idleSprite: britishShorthairIdle,
      happySprite: britishShorthairHappy,
      sprites: {
        idle: britishShorthairIdle,
        happy: britishShorthairHappy,
      },
    },
    dog: {
      id: 'corgi',
      nameEn: 'Corgi',
      nameVi: 'Chó Corgi',
      name: {
        en: 'Corgi',
        vi: 'Chó Corgi',
      },
      idleSprite: corgiIdle,
      happySprite: corgiHappy,
      sprites: {
        idle: corgiIdle,
        happy: corgiHappy,
      },
    },
    rabbit: {
      id: 'english-lop',
      nameEn: 'English Lop',
      nameVi: 'Thỏ tai cụp Anh',
      name: {
        en: 'English Lop',
        vi: 'Thỏ tai cụp Anh',
      },
      idleSprite: englishLopIdle,
      happySprite: englishLopHappy,
      sprites: {
        idle: englishLopIdle,
        happy: englishLopHappy,
      },
    },
  },
  treatName: {
    en: 'Scone & Jam',
    vi: 'Bánh Scone & mứt',
  },
  treatIcon: '🧁',
  treatSvg: (props) => <UkTreatSvg {...props} />,
  scenery: 'Rolling green hills, Big Ben, red telephone box & double-decker bus',
  scenerySvg: (props) => <UkScenerySvg {...props} />,
  chapterTitle: {
    en: 'Cottages & Afternoon Tea',
    vi: 'Nhà tranh & Tiệc trà chiều',
  },
};

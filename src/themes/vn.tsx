import React from 'react';
import { Theme, SvgProps } from './types.ts';

import vietnameseTabbyIdle from '../assets/pets/breeds/vietnamese-tabby-idle.webp';
import vietnameseTabbyHappy from '../assets/pets/breeds/vietnamese-tabby-happy.webp';
import phuQuocRidgebackIdle from '../assets/pets/breeds/phu-quoc-ridgeback-idle.webp';
import phuQuocRidgebackHappy from '../assets/pets/breeds/phu-quoc-ridgeback-happy.webp';
import vietnameseRabbitIdle from '../assets/pets/breeds/vietnamese-rabbit-idle.webp';
import vietnameseRabbitHappy from '../assets/pets/breeds/vietnamese-rabbit-happy.webp';

/**
 * Vietnam Steamed Bánh Bao inline SVG:
 * Fluffy white bun with pleated swirl knot, parchment paper base, and red dot stamp.
 */
const VnTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Steamed Bánh Bao"
  >
    {/* Shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Parchment square paper sheet underneath */}
    <polygon points="12,50 50,46 54,54 10,54" fill="#FDF6E2" stroke="#E6D3A3" strokeWidth="1" />

    {/* Fluffy white steamed bao body */}
    <path
      d="M10 44C10 30 18 16 32 16C46 16 54 30 54 44C54 52 44 54 32 54C20 54 10 52 10 44Z"
      fill="#FFFDF7"
    />
    <path
      d="M12 45C13 51 22 53 32 53C42 53 51 51 52 45C48 49 40 51 32 51C24 51 16 49 12 45Z"
      fill="#F1ECE1"
    />

    {/* Pleats / Swirl folds radiating from center knot */}
    <path d="M32 20C28 26 22 34 18 42" stroke="#E8DFCE" strokeWidth="2" strokeLinecap="round" />
    <path d="M32 20C34 27 38 34 44 42" stroke="#E8DFCE" strokeWidth="2" strokeLinecap="round" />
    <path d="M32 20C31 29 32 38 32 46" stroke="#E8DFCE" strokeWidth="2" strokeLinecap="round" />
    <path d="M32 20C24 23 18 30 14 36" stroke="#E8DFCE" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M32 20C40 23 46 30 50 36" stroke="#E8DFCE" strokeWidth="1.8" strokeLinecap="round" />

    {/* Pleated swirl knot at crown */}
    <ellipse cx="32" cy="20" rx="4.5" ry="3.5" fill="#FAF3E0" stroke="#DFD5C0" strokeWidth="1" />

    {/* Classic auspicious red food stamp dot */}
    <circle cx="32" cy="20" r="2.2" fill="#DC2626" />

    {/* Warm aroma steam curls rising */}
    <path
      d="M24 12Q22 8 25 5Q27 2 24 0"
      stroke="#E2E8F0"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.75"
    />
    <path
      d="M38 11Q41 7 38 4Q36 2 39 0"
      stroke="#E2E8F0"
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.75"
    />
  </svg>
);

/**
 * Vietnam Country Scenery inline SVG:
 * Green terraced rice fields, bamboo, a conical hat resting on a fence, morning mist, lotus pond.
 */
const VnScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="vn-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.85" />
        <stop offset="50%" stopColor="#FEF3C7" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#FFE4E6" stopOpacity="0.8" />
      </linearGradient>
      <linearGradient id="karst-back" x1="0" y1="20" x2="0" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#047857" />
        <stop offset="100%" stopColor="#065F46" />
      </linearGradient>
      <linearGradient id="rice-terraces" x1="0" y1="65" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#84CC16" />
        <stop offset="100%" stopColor="#4D7C0F" />
      </linearGradient>
      <linearGradient id="lotus-water" x1="0" y1="88" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0.75" />
        <stop offset="100%" stopColor="#059669" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="bamboo-stem" x1="0" y1="0" x2="0" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#4ADE80" />
        <stop offset="100%" stopColor="#15803D" />
      </linearGradient>
    </defs>

    {/* Morning Mist Tropical Sky */}
    <rect width="600" height="120" fill="url(#vn-sky)" />

    {/* Morning mist clouds */}
    <g fill="#FFFFFF" opacity="0.6">
      <ellipse cx="140" cy="24" rx="60" ry="14" />
      <ellipse cx="440" cy="22" rx="70" ry="16" />
      <ellipse cx="290" cy="38" rx="80" ry="12" opacity="0.5" />
    </g>

    {/* Emerald Limestone Karsts of Ha Long Bay (misty background) */}
    <g opacity="0.75">
      {/* Karst peak 1 (left) */}
      <path
        d="M20 90C28 65 38 32 46 32C54 32 64 68 76 90Z"
        fill="url(#karst-back)"
      />
      {/* Karst peak 2 (tall center) */}
      <path
        d="M90 92C102 54 116 18 126 18C136 18 150 56 165 92Z"
        fill="url(#karst-back)"
      />
      {/* Karst peak 3 (mid right) */}
      <path
        d="M180 94C192 68 205 38 215 38C224 38 238 66 250 94Z"
        fill="url(#karst-back)"
      />
      {/* Karst peak 4 (far right) */}
      <path
        d="M480 92C495 56 508 26 518 26C528 26 542 58 558 92Z"
        fill="url(#karst-back)"
      />
      {/* Morning mist layer covering base of karsts */}
      <ellipse cx="130" cy="88" rx="140" ry="8" fill="#F0FDF4" opacity="0.7" />
      <ellipse cx="490" cy="86" rx="90" ry="7" fill="#F0FDF4" opacity="0.7" />
    </g>

    {/* Green Terraced Rice Fields (stepped lush curves) */}
    <g>
      {/* Terrace layer 1 (top - fresh spring green) */}
      <path
        d="M-20 82C60 76 150 82 250 78C340 74 440 82 620 76L620 90C450 96 350 86 240 92C140 88 50 94 -20 88Z"
        fill="#A3E635"
      />
      {/* Terrace layer 2 (middle - lush green terraces) */}
      <path
        d="M-20 88C70 82 170 88 280 84C380 80 480 88 620 82L620 100C460 106 360 96 250 102C150 98 60 104 -20 98Z"
        fill="url(#rice-terraces)"
      />
    </g>

    {/* Tall Bamboo Grove on Right (stems, nodes, slender bamboo leaves) */}
    <g transform="translate(430, 15)">
      {/* Bamboo stem 1 */}
      <line x1="16" y1="10" x2="16" y2="95" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
      <line x1="13" y1="30" x2="19" y2="30" stroke="#14532D" strokeWidth="1.5" />
      <line x1="13" y1="52" x2="19" y2="52" stroke="#14532D" strokeWidth="1.5" />
      <line x1="13" y1="74" x2="19" y2="74" stroke="#14532D" strokeWidth="1.5" />

      {/* Bamboo stem 2 */}
      <line x1="32" y1="4" x2="32" y2="95" stroke="#22C55E" strokeWidth="4.5" strokeLinecap="round" />
      <line x1="29" y1="22" x2="35" y2="22" stroke="#15803D" strokeWidth="1.5" />
      <line x1="29" y1="44" x2="35" y2="44" stroke="#15803D" strokeWidth="1.5" />
      <line x1="29" y1="66" x2="35" y2="66" stroke="#15803D" strokeWidth="1.5" />
      <line x1="29" y1="88" x2="35" y2="88" stroke="#15803D" strokeWidth="1.5" />

      {/* Bamboo stem 3 */}
      <line x1="48" y1="12" x2="48" y2="95" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="45" y1="34" x2="51" y2="34" stroke="#14532D" strokeWidth="1.5" />
      <line x1="45" y1="58" x2="51" y2="58" stroke="#14532D" strokeWidth="1.5" />
      <line x1="45" y1="80" x2="51" y2="80" stroke="#14532D" strokeWidth="1.5" />

      {/* Bamboo stem 4 */}
      <line x1="62" y1="8" x2="62" y2="95" stroke="#4ADE80" strokeWidth="3" strokeLinecap="round" />
      <line x1="60" y1="28" x2="64" y2="28" stroke="#15803D" strokeWidth="1.2" />
      <line x1="60" y1="50" x2="64" y2="50" stroke="#15803D" strokeWidth="1.2" />
      <line x1="60" y1="72" x2="64" y2="72" stroke="#15803D" strokeWidth="1.2" />

      {/* Slender Bamboo Leaves clusters */}
      <path d="M16 30C26 26 36 28 42 32C36 33 26 32 16 30Z" fill="#15803D" />
      <path d="M16 30C8 26 0 28 -6 34C0 34 8 33 16 30Z" fill="#16A34A" />
      <path d="M32 22C42 16 54 18 60 24C52 24 40 23 32 22Z" fill="#22C55E" />
      <path d="M32 44C44 40 52 44 58 48C48 48 40 46 32 44Z" fill="#15803D" />
      <path d="M32 44C20 40 10 44 4 50C12 49 22 47 32 44Z" fill="#16A34A" />
      <path d="M48 34C58 28 68 32 74 36C66 36 56 35 48 34Z" fill="#22C55E" />
      <path d="M48 58C36 54 26 58 20 64C28 62 38 60 48 58Z" fill="#16A34A" />
      <path d="M62 28C72 22 82 26 88 32C78 32 68 30 62 28Z" fill="#4ADE80" />
    </g>

    {/* Rustic Wooden Bamboo Fence with Nón Lá (Conical Hat) resting on it */}
    <g transform="translate(56, 68)">
      {/* Fence horizontal rails */}
      <line x1="0" y1="18" x2="64" y2="18" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
      <line x1="0" y1="30" x2="64" y2="30" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />

      {/* Fence vertical posts */}
      <line x1="6" y1="8" x2="6" y2="46" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />
      <line x1="30" y1="4" x2="30" y2="46" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="56" y1="8" x2="56" y2="46" stroke="#92400E" strokeWidth="3" strokeLinecap="round" />

      {/* Bamboo shoots on left */}
      <line x1="-12" y1="2" x2="-12" y2="46" stroke="#16A34A" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="-4" y1="-4" x2="-4" y2="46" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M-4 12C-14 8 -20 12 -24 16C-16 15 -10 14 -4 12Z" fill="#15803D" />

      {/* Nón Lá (straw conical hat resting gently on middle fence post) */}
      <g transform="translate(30, 2) rotate(-8)">
        <polygon points="0,-4 18,10 -18,10" fill="#FEF3C7" stroke="#D97706" strokeWidth="0.9" />
        {/* Weave rings */}
        <path d="M-5 1L5 1" stroke="#FDE68A" strokeWidth="0.8" />
        <path d="M-11 5L11 5" stroke="#FDE68A" strokeWidth="0.8" />
        <path d="M-15 8L15 8" stroke="#FDE68A" strokeWidth="0.8" />
        {/* Pink silk chinstrap draped downward */}
        <path d="M-4 9Q0 18 -2 22" stroke="#F43F5E" strokeWidth="1.2" fill="none" />
      </g>
    </g>

    {/* Tranquil Lotus Pond with Blooming Pink Blossoms (bottom center) */}
    <g transform="translate(210, 88)">
      {/* Lotus pond water */}
      <ellipse cx="80" cy="18" rx="85" ry="13" fill="url(#lotus-water)" />

      {/* Lotus leaf 1 */}
      <circle cx="36" cy="16" r="8" fill="#047857" />
      <line x1="36" y1="16" x2="42" y2="12" stroke="#065F46" strokeWidth="0.8" />

      {/* Lotus leaf 2 */}
      <circle cx="118" cy="18" r="9" fill="#047857" />
      <line x1="118" y1="18" x2="124" y2="24" stroke="#065F46" strokeWidth="0.8" />

      {/* Blooming Pink Lotus Blossom 1 */}
      <g transform="translate(62, 10)">
        <ellipse cx="6" cy="8" rx="3.5" ry="6" fill="#F472B6" />
        <ellipse cx="2" cy="9" rx="3" ry="5.5" fill="#EC4899" />
        <ellipse cx="10" cy="9" rx="3" ry="5.5" fill="#EC4899" />
        <circle cx="6" cy="10" r="1.8" fill="#FEF08A" />
      </g>

      {/* Blooming Lotus Blossom 2 */}
      <g transform="translate(94, 12)">
        <ellipse cx="5" cy="7" rx="3" ry="5" fill="#FB7185" />
        <ellipse cx="1" cy="8" rx="2.5" ry="4.5" fill="#F43F5E" />
        <ellipse cx="9" cy="8" rx="2.5" ry="4.5" fill="#F43F5E" />
        <circle cx="5" cy="9" r="1.5" fill="#FEF08A" />
      </g>

      {/* Soft Water Ripples */}
      <ellipse cx="80" cy="18" rx="32" ry="4" stroke="#A7F3D0" strokeWidth="0.8" fill="none" opacity="0.6" />
    </g>
  </svg>
);

export const vnTheme: Theme = {
  id: 'vietnam',
  name: {
    en: 'Vietnam',
    vi: 'Việt Nam',
  },
  flag: '🇻🇳',
  flagEmoji: '🇻🇳',
  palette: {
    background: ['#ECFDF5', '#FFFBEB'],
    card: '#FFFDF8',
    border: '#E5DCD1',
    text: '#292524',
    accent: '#EA580C',
    regions: [
      '#1D4ED8', // Deep Ha Long Blue
      '#047857', // Lush Emerald Rice Green
      '#B91C1C', // Heritage Crimson Red
      '#D97706', // Golden Sun Amber
      '#6D28D9', // Royal Hue Purple
      '#0891B2', // Sea Teal
      '#BE185D', // Pink Lotus Magenta
      '#C2410C', // Terracotta Orange
      '#4D7C0F', // Bamboo Grove Green
    ],
  },
  breeds: {
    cat: {
      id: 'vietnamese-tabby',
      nameEn: 'Vietnamese Tabby',
      nameVi: 'Mèo mướp',
      name: {
        en: 'Vietnamese Tabby',
        vi: 'Mèo mướp',
      },
      idleSprite: vietnameseTabbyIdle,
      happySprite: vietnameseTabbyHappy,
      sprites: {
        idle: vietnameseTabbyIdle,
        happy: vietnameseTabbyHappy,
      },
    },
    dog: {
      id: 'phu-quoc-ridgeback',
      nameEn: 'Phu Quoc Ridgeback',
      nameVi: 'Chó Phú Quốc',
      name: {
        en: 'Phu Quoc Ridgeback',
        vi: 'Chó Phú Quốc',
      },
      idleSprite: phuQuocRidgebackIdle,
      happySprite: phuQuocRidgebackHappy,
      sprites: {
        idle: phuQuocRidgebackIdle,
        happy: phuQuocRidgebackHappy,
      },
    },
    rabbit: {
      id: 'vietnamese-rabbit',
      nameEn: 'Vietnamese White',
      nameVi: 'Thỏ ta trắng',
      name: {
        en: 'Vietnamese White',
        vi: 'Thỏ ta trắng',
      },
      idleSprite: vietnameseRabbitIdle,
      happySprite: vietnameseRabbitHappy,
      sprites: {
        idle: vietnameseRabbitIdle,
        happy: vietnameseRabbitHappy,
      },
    },
  },
  treatName: {
    en: 'Steamed Bánh Bao',
    vi: 'Bánh bao nhân thịt',
  },
  treatIcon: '🥟',
  treatSvg: (props) => <VnTreatSvg {...props} />,
  scenery: 'Green terraced rice fields, bamboo, a conical hat resting on a fence, morning mist, lotus pond',
  scenerySvg: (props) => <VnScenerySvg {...props} />,
  chapterTitle: {
    en: 'Ha Long Bay & Rice Terraces',
    vi: 'Vịnh Hạ Long & Ruộng bậc thang',
  },
};

import React from 'react';
import { Theme, SvgProps } from './types.ts';

import thSiameseIdle from '../assets/pets/breeds/th-siamese-idle.webp';
import thSiameseHappy from '../assets/pets/breeds/th-siamese-happy.webp';
import thRidgebackIdle from '../assets/pets/breeds/th-ridgeback-idle.webp';
import thRidgebackHappy from '../assets/pets/breeds/th-ridgeback-happy.webp';
import thLopIdle from '../assets/pets/breeds/th-lop-idle.webp';
import thLopHappy from '../assets/pets/breeds/th-lop-happy.webp';

/**
 * Thailand Mango Sticky Rice inline SVG
 */
const ThTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Thai Mango Sticky Rice on Banana Leaf"
  >
    {/* Banana leaf plate shadow & base */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />
    <ellipse cx="32" cy="48" rx="26" ry="10" fill="#15803D" />
    <ellipse cx="32" cy="47" rx="24" ry="8" fill="#16A34A" />

    {/* Coconut sticky rice mound (white with coconut cream) */}
    <ellipse cx="23" cy="40" rx="14" ry="9" fill="#FFFDF8" />
    <ellipse cx="23" cy="38" rx="11" ry="6" fill="#FFFFFF" />
    {/* Toasted mung beans / sesame sprinkle */}
    <circle cx="20" cy="37" r="0.8" fill="#D97706" />
    <circle cx="25" cy="36" r="0.8" fill="#D97706" />
    <circle cx="23" cy="40" r="0.8" fill="#D97706" />

    {/* Ripe sweet mango slices (golden orange) */}
    <g transform="translate(30, 26)">
      {/* Slice 1 */}
      <path
        d="M2 18 C2 10 12 4 22 8 C26 10 26 16 20 20 C14 24 6 22 2 18 Z"
        fill="#F59E0B"
      />
      <path
        d="M4 17 C4 11 12 6 20 9 C23 11 23 15 18 18 C13 21 7 20 4 17 Z"
        fill="#FBBF24"
      />
      {/* Slice 2 */}
      <path
        d="M-4 22 C-4 15 4 10 14 13 C17 15 17 20 12 23 C7 26 0 25 -4 22 Z"
        fill="#F59E0B"
      />
      <path
        d="M-2 21 C-2 16 5 12 13 14 C15 16 15 19 11 21 C6 24 1 23 -2 21 Z"
        fill="#FCD34D"
      />
    </g>

    {/* Fresh mint leaf */}
    <ellipse cx="26" cy="32" rx="3.5" ry="2" fill="#22C55E" transform="rotate(-30 26 32)" />
  </svg>
);

/**
 * Thailand Country Scenery inline SVG:
 * Golden pagoda stupa spire, tropical Chao Phraya river palm, longtail boat silhouette.
 */
const ThScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Golden Thai Pagoda and Chao Phraya River Palms"
  >
    {/* Tropical sunset warm glow sky */}
    <rect width="600" height="120" fill="url(#th-sky)" />
    <defs>
      <linearGradient id="th-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop stopColor="#FEF3C7" />
        <stop offset="0.5" stopColor="#FED7AA" />
        <stop offset="1" stopColor="#ECFDF5" />
      </linearGradient>
    </defs>

    {/* Soft Chao Phraya River water reflection */}
    <rect x="0" y="98" width="600" height="22" fill="#A7F3D0" opacity="0.4" />
    <path
      d="M0 100 Q150 94 300 100 Q450 106 600 100 L600 120 L0 120 Z"
      fill="#6EE7B7"
      opacity="0.3"
    />

    {/* Center: Majestic Golden Thai Pagoda Stupa (Wat Arun / Phra Chedi) */}
    <g transform="translate(265, 15)">
      {/* Tall Needle Spire */}
      <line x1="35" y1="0" x2="35" y2="25" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <polygon points="35,-3 32,5 38,5" fill="#EAB308" />
      {/* Tiered Chatra rings */}
      <ellipse cx="35" cy="18" rx="5" ry="1.5" fill="#EAB308" />
      <ellipse cx="35" cy="22" rx="8" ry="2" fill="#F59E0B" />
      <ellipse cx="35" cy="26" rx="11" ry="2.5" fill="#EAB308" />
      {/* Stupa bell dome (Phra Rakhang) */}
      <path
        d="M20 55 C20 35 24 30 35 30 C46 30 50 35 50 55 Z"
        fill="#FBBF24"
      />
      <path
        d="M23 54 C23 37 27 32 35 32 C43 32 47 37 47 54 Z"
        fill="#FDE68A"
        opacity="0.6"
      />
      {/* Tiered base pedestal */}
      <rect x="15" y="55" width="40" height="8" rx="2" fill="#D97706" />
      <rect x="10" y="63" width="50" height="12" rx="2" fill="#B45309" />
      <rect x="6" y="75" width="58" height="15" rx="3" fill="#92400E" />
      {/* Architectural gold inlays */}
      <circle cx="35" cy="42" r="3" fill="#FFFFFF" opacity="0.8" />
      <line x1="15" y1="59" x2="55" y2="59" stroke="#FEF08A" strokeWidth="1.5" />
    </g>

    {/* Left: Tropical Coconut Palm Trees */}
    <g transform="translate(35, 30)">
      {/* Curved trunk */}
      <path d="M40 85 Q35 50 25 25" stroke="#78350F" strokeWidth="4" strokeLinecap="round" fill="none" />
      {/* Palm fronds */}
      <path d="M25 25 Q5 15 -5 30" stroke="#15803D" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M25 25 Q15 5 10 -5" stroke="#16A34A" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M25 25 Q35 8 50 5" stroke="#15803D" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M25 25 Q45 20 55 35" stroke="#16A34A" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M25 25 Q20 35 15 50" stroke="#15803D" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </g>

    {/* Right: Traditional Thai Longtail Boat Silhouette on water */}
    <g transform="translate(460, 78)" opacity="0.75">
      {/* Up-swept bow hull */}
      <path
        d="M0 20 Q30 18 70 20 Q85 10 95 0 Q78 18 20 25 Z"
        fill="#78350F"
      />
      {/* Propeller shaft pole extended */}
      <line x1="15" y1="18" x2="-15" y2="28" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
      {/* Colorful ribbons at the bow (Phuang Malai blessing) */}
      <circle cx="90" cy="5" r="3" fill="#EF4444" />
      <line x1="90" y1="5" x2="93" y2="15" stroke="#EAB308" strokeWidth="1.5" />
      <line x1="88" y1="5" x2="86" y2="15" stroke="#EC4899" strokeWidth="1.5" />
    </g>

    {/* River bank bottom */}
    <rect x="0" y="112" width="600" height="8" fill="#15803D" />
  </svg>
);

export const thTheme: Theme = {
  id: 'thailand',
  name: {
    en: 'Thailand',
    vi: 'Thái Lan',
  },
  flag: '🇹🇭',
  flagEmoji: '🇹🇭',
  palette: {
    background: ['#FEF3C7', '#ECFDF5'],
    card: '#FFFDF8',
    border: '#E5DCD1',
    text: '#292524',
    accent: '#EAB308',
    regions: [
      '#EAB308', // Royal Temple Gold
      '#059669', // Emerald Buddha Green
      '#DC2626', // Siamese Crimson
      '#2563EB', // Chao Phraya Royal Blue
      '#9333EA', // Thai Silk Purple
      '#0891B2', // Andaman Aqua
      '#F43F5E', // Lotus Rose
      '#EA580C', // Spiced Paprika Orange
      '#16A34A', // Bamboo Leaf Green
    ],
  },
  breeds: {
    cat: {
      id: 'siamese',
      nameEn: 'Siamese',
      nameVi: 'Mèo Xiêm',
      name: {
        en: 'Siamese',
        vi: 'Mèo Xiêm',
      },
      idleSprite: thSiameseIdle,
      happySprite: thSiameseHappy,
      sprites: {
        idle: thSiameseIdle,
        happy: thSiameseHappy,
      },
    },
    dog: {
      id: 'thai-ridgeback',
      nameEn: 'Thai Ridgeback',
      nameVi: 'Chó xoáy Thái',
      name: {
        en: 'Thai Ridgeback',
        vi: 'Chó xoáy Thái',
      },
      idleSprite: thRidgebackIdle,
      happySprite: thRidgebackHappy,
      sprites: {
        idle: thRidgebackIdle,
        happy: thRidgebackHappy,
      },
    },
    rabbit: {
      id: 'holland-lop',
      nameEn: 'Holland Lop',
      nameVi: 'Thỏ tai cụp Hà Lan',
      name: {
        en: 'Holland Lop',
        vi: 'Thỏ tai cụp Hà Lan',
      },
      idleSprite: thLopIdle,
      happySprite: thLopHappy,
      sprites: {
        idle: thLopIdle,
        happy: thLopHappy,
      },
    },
  },
  treatName: {
    en: 'Mango Sticky Rice',
    vi: 'Xôi xoài nước cốt dừa',
  },
  treatIcon: '🥭',
  treatSvg: (props) => <ThTreatSvg {...props} />,
  scenery: 'Golden stupa pagoda spire, Chao Phraya coconut palms & longtail boats',
  scenerySvg: (props) => <ThScenerySvg {...props} />,
  chapterTitle: {
    en: 'Golden Temples & River Orchids',
    vi: 'Chùa vàng & Hoa lan bên sông',
  },
};

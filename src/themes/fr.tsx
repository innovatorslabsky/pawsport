import React from 'react';
import { Theme, SvgProps } from './types.ts';

import frChartreuxIdle from '../assets/pets/breeds/fr-chartreux-idle.webp';
import frChartreuxHappy from '../assets/pets/breeds/fr-chartreux-happy.webp';
import frBulldogIdle from '../assets/pets/breeds/fr-bulldog-idle.webp';
import frBulldogHappy from '../assets/pets/breeds/fr-bulldog-happy.webp';
import frLopIdle from '../assets/pets/breeds/fr-lop-idle.webp';
import frLopHappy from '../assets/pets/breeds/fr-lop-happy.webp';

/**
 * France Croissant inline SVG
 */
const FrTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Golden French Croissant"
  >
    {/* Soft plate shadow */}
    <ellipse cx="32" cy="56" rx="26" ry="6" fill="#D6C7B2" opacity="0.45" />

    {/* Crescent body */}
    <path
      d="M10 40C12 28 20 18 32 18C44 18 52 28 54 40C51 44 45 46 38 43C32 40 26 40 22 43C16 46 11 44 10 40Z"
      fill="#E69A38"
    />
    <path
      d="M16 38C20 26 25 22 32 22C39 22 44 26 48 38C43 41 38 39 32 39C26 39 21 41 16 38Z"
      fill="#F5BA62"
    />
    {/* Flaky pastry ridges */}
    <path
      d="M26 21C28 27 28 35 25 40"
      stroke="#C47A22"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.8"
    />
    <path
      d="M38 21C36 27 36 35 39 40"
      stroke="#C47A22"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.8"
    />
    <path
      d="M32 20C32 27 32 34 32 40"
      stroke="#C47A22"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.7"
    />
    {/* Butter gloss highlight */}
    <path
      d="M28 24C30 23 34 23 36 24"
      stroke="#FFF3D1"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <circle cx="23" cy="30" r="1" fill="#FFF8E7" />
    <circle cx="41" cy="30" r="1" fill="#FFF8E7" />
  </svg>
);

/**
 * France Country Scenery inline SVG:
 * Eiffel tower silhouette in distance, Parisian bistro awning, cobblestone street, lavender.
 */
const FrScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Paris Eiffel Tower and Bistro Scenery"
  >
    {/* Soft morning sky gradient */}
    <rect width="600" height="120" fill="url(#fr-sky)" />
    <defs>
      <linearGradient id="fr-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EFF6FF" />
        <stop offset="0.6" stopColor="#FDF2F8" />
        <stop offset="1" stopColor="#FFFBEB" />
      </linearGradient>
    </defs>

    {/* Distant Parisian Haussmann rooftop silhouette */}
    <path
      d="M0 100 L40 95 L80 98 L130 92 L180 96 L240 90 L300 95 L360 88 L420 94 L480 90 L540 96 L600 92 L600 120 L0 120 Z"
      fill="#E2E8F0"
      opacity="0.6"
    />

    {/* Eiffel Tower Silhouette */}
    <g transform="translate(270, 20)" opacity="0.65">
      {/* Spire */}
      <line x1="30" y1="5" x2="30" y2="25" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
      {/* Top cupola */}
      <path d="M28 25 L32 25 L31 35 L29 35 Z" fill="#94A3B8" />
      {/* 2nd tier platform */}
      <rect x="25" y="35" width="10" height="3" rx="1" fill="#64748B" />
      {/* Mid struts */}
      <path d="M27 38 L22 55 L38 55 L33 38 Z" fill="#94A3B8" />
      {/* 1st tier platform */}
      <rect x="18" y="55" width="24" height="4" rx="1" fill="#64748B" />
      {/* Base arch & pillars */}
      <path d="M20 59 L12 85 L20 85 L25 68 Q30 65 35 68 L40 85 L48 85 L40 59 Z" fill="#64748B" />
    </g>

    {/* Left Parisian Café with striped awning */}
    <g transform="translate(25, 55)">
      <rect x="0" y="15" width="90" height="45" rx="3" fill="#FFFDF8" stroke="#CBD5E1" strokeWidth="1.5" />
      {/* Café window with arched panes */}
      <rect x="12" y="24" width="28" height="26" rx="2" fill="#BAE6FD" opacity="0.5" />
      <rect x="50" y="24" width="28" height="26" rx="2" fill="#BAE6FD" opacity="0.5" />
      {/* Striped awning */}
      <path d="M-5 15 L95 15 L85 3 L5 3 Z" fill="#DC2626" />
      <path d="M10 15 L25 15 L22 3 L12 3 Z" fill="#FFFFFF" />
      <path d="M40 15 L55 15 L52 3 L42 3 Z" fill="#FFFFFF" />
      <path d="M70 15 L85 15 L82 3 L72 3 Z" fill="#FFFFFF" />
      {/* Scalloped edge */}
      <circle cx="5" cy="16" r="3" fill="#DC2626" />
      <circle cx="20" cy="16" r="3" fill="#FFFFFF" />
      <circle cx="35" cy="16" r="3" fill="#DC2626" />
      <circle cx="50" cy="16" r="3" fill="#FFFFFF" />
      <circle cx="65" cy="16" r="3" fill="#DC2626" />
      <circle cx="80" cy="16" r="3" fill="#FFFFFF" />
    </g>

    {/* Right: Provence lavender sprigs & wrought iron lantern */}
    <g transform="translate(490, 65)">
      {/* Streetlamp pole */}
      <line x1="60" y1="5" x2="60" y2="45" stroke="#334155" strokeWidth="2.5" />
      <path d="M52 10 L68 10 L65 0 L55 0 Z" fill="#334155" />
      <polygon points="54,10 66,10 64,18 56,18" fill="#FEF08A" opacity="0.8" />
      {/* Lavender cluster */}
      <path d="M10 45 Q20 30 25 15" stroke="#15803D" strokeWidth="1.5" />
      <path d="M20 45 Q28 32 35 20" stroke="#15803D" strokeWidth="1.5" />
      <ellipse cx="25" cy="15" rx="3" ry="5" fill="#8B5CF6" />
      <ellipse cx="23" cy="20" rx="3" ry="5" fill="#A78BFA" />
      <ellipse cx="35" cy="20" rx="3" ry="5" fill="#8B5CF6" />
      <ellipse cx="33" cy="26" rx="3" ry="5" fill="#C4B5FD" />
    </g>

    {/* Cobblestone ground */}
    <rect x="0" y="112" width="600" height="8" fill="#CBD5E1" />
  </svg>
);

export const frTheme: Theme = {
  id: 'france',
  name: {
    en: 'France',
    vi: 'Pháp',
  },
  flag: '🇫🇷',
  flagEmoji: '🇫🇷',
  palette: {
    background: ['#EFF6FF', '#FFFBEB'],
    card: '#FFFDF8',
    border: '#E5DCD1',
    text: '#292524',
    accent: '#2563EB',
    regions: [
      '#2563EB', // French Royal Blue
      '#DC2626', // Paris Rouge
      '#D97706', // Golden Brioche Amber
      '#059669', // Provence Cypress Green
      '#7C3AED', // Lavender Fields Purple
      '#0284C7', // French Riviera Azure
      '#DB2777', // Macaron Rose
      '#EA580C', // Terracotta Tile
      '#4D7C0F', // Vineyard Olive
    ],
  },
  breeds: {
    cat: {
      id: 'chartreux',
      nameEn: 'Chartreux',
      nameVi: 'Mèo Chartreux',
      name: {
        en: 'Chartreux',
        vi: 'Mèo Chartreux',
      },
      idleSprite: frChartreuxIdle,
      happySprite: frChartreuxHappy,
      sprites: {
        idle: frChartreuxIdle,
        happy: frChartreuxHappy,
      },
    },
    dog: {
      id: 'french-bulldog',
      nameEn: 'French Bulldog',
      nameVi: 'Chó Bull Pháp',
      name: {
        en: 'French Bulldog',
        vi: 'Chó Bull Pháp',
      },
      idleSprite: frBulldogIdle,
      happySprite: frBulldogHappy,
      sprites: {
        idle: frBulldogIdle,
        happy: frBulldogHappy,
      },
    },
    rabbit: {
      id: 'french-lop',
      nameEn: 'French Lop',
      nameVi: 'Thỏ tai cụp Pháp',
      name: {
        en: 'French Lop',
        vi: 'Thỏ tai cụp Pháp',
      },
      idleSprite: frLopIdle,
      happySprite: frLopHappy,
      sprites: {
        idle: frLopIdle,
        happy: frLopHappy,
      },
    },
  },
  treatName: {
    en: 'Butter Croissant',
    vi: 'Bánh sừng bò bơ Pháp',
  },
  treatIcon: '🥐',
  treatSvg: (props) => <FrTreatSvg {...props} />,
  scenery: 'Eiffel Tower, Parisian café with red-striped awning & blooming lavender',
  scenerySvg: (props) => <FrScenerySvg {...props} />,
  chapterTitle: {
    en: 'Bakeries & Boulevard Cafés',
    vi: 'Tiệm bánh & Cà phê phố',
  },
};

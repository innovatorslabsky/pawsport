import React from 'react';
import { Theme, SvgProps } from './types.ts';

import japaneseBobtailIdle from '../assets/pets/breeds/japanese-bobtail-idle.webp';
import japaneseBobtailHappy from '../assets/pets/breeds/japanese-bobtail-happy.webp';
import shibaInuIdle from '../assets/pets/breeds/shiba-inu-idle.webp';
import shibaInuHappy from '../assets/pets/breeds/shiba-inu-happy.webp';
import japaneseWhiteIdle from '../assets/pets/breeds/japanese-white-idle.webp';
import japaneseWhiteHappy from '../assets/pets/breeds/japanese-white-happy.webp';

/**
 * Japan Hanami Dango on a bamboo skewer inline SVG:
 * Three glossy mochi balls (pink, white, green) on a wooden skewer.
 */
const JpTreatSvg: React.FC<SvgProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role="img"
    aria-label="Hanami Dango Skewer"
  >
    {/* Shadow */}
    <ellipse cx="32" cy="56" rx="24" ry="5.5" fill="#D6C7B2" opacity="0.45" />

    {/* Bamboo Skewer angled through the dango */}
    <path
      d="M10 54L54 10"
      stroke="#D4A373"
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path
      d="M50 14L55 9"
      stroke="#B07D48"
      strokeWidth="2"
      strokeLinecap="round"
    />

    {/* Green Dango (bottom-left, matcha) */}
    <circle cx="21" cy="43" r="10.5" fill="#86EFAC" />
    <circle cx="21" cy="43" r="10.5" fill="#4ADE80" opacity="0.6" />
    <ellipse cx="20" cy="41" rx="9" ry="8" fill="#86EFAC" />
    <circle cx="18" cy="39" r="2.5" fill="#DCFCE7" opacity="0.85" />

    {/* White Dango (middle, rice / vanilla) */}
    <circle cx="32" cy="32" r="10.5" fill="#F1F5F9" />
    <circle cx="32" cy="32" r="10.5" fill="#E2E8F0" opacity="0.6" />
    <ellipse cx="31.5" cy="30.5" rx="9" ry="8" fill="#FFFFFF" />
    <circle cx="29" cy="28" r="2.5" fill="#FFFFFF" opacity="0.95" />

    {/* Pink Dango (top-right, sakura) */}
    <circle cx="43" cy="21" r="10.5" fill="#F472B6" />
    <circle cx="43" cy="21" r="10.5" fill="#EC4899" opacity="0.6" />
    <ellipse cx="42.5" cy="19.5" rx="9" ry="8" fill="#FBCFE8" />
    <circle cx="40" cy="17" r="2.5" fill="#FFF1F2" opacity="0.95" />

    {/* Tiny sakura petal dusting */}
    <path
      d="M48 14C47 12 50 11 51 13C52 14 50 15 48 14Z"
      fill="#F43F5E"
      opacity="0.8"
    />
  </svg>
);

/**
 * Japan Country Scenery inline SVG:
 * Snow-capped Mount Fuji, soft pink sakura blossoms drifting,
 * red torii gate, pagoda rooftop, stone lantern, koi fish in pond.
 */
const JpScenerySvg: React.FC<SvgProps> = ({ className = 'w-full h-full' }) => (
  <svg
    viewBox="0 0 600 120"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <linearGradient id="jp-sky" x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#EDE9FE" stopOpacity="0.85" />
        <stop offset="50%" stopColor="#FCE7F3" stopOpacity="0.75" />
        <stop offset="100%" stopColor="#FEF2F2" stopOpacity="0.9" />
      </linearGradient>
      <linearGradient id="fuji-body" x1="0" y1="20" x2="0" y2="100" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#7E8FB2" />
        <stop offset="100%" stopColor="#4A5C7E" />
      </linearGradient>
      <linearGradient id="pond-water" x1="0" y1="85" x2="0" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#A5F3FC" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.9" />
      </linearGradient>
    </defs>

    {/* Pastel Cherry Blossom Sky */}
    <rect width="600" height="120" fill="url(#jp-sky)" />

    {/* Misty Soft Clouds */}
    <g fill="#FFFFFF" opacity="0.6">
      <ellipse cx="120" cy="20" rx="45" ry="12" />
      <ellipse cx="480" cy="26" rx="55" ry="14" />
    </g>

    {/* Mount Fuji (center-left backdrop) */}
    <g transform="translate(180, 8)">
      {/* Mountain slopes */}
      <path
        d="M-40 92L48 20L62 20L150 92Z"
        fill="url(#fuji-body)"
      />
      {/* Snow cap with jagged soft ridges */}
      <path
        d="M48 20L62 20L84 38L74 44L66 36L56 46L46 38L38 45L26 38Z"
        fill="#FFFFFF"
      />
      <path
        d="M44 20L66 20L72 32L64 28L54 36L44 28Z"
        fill="#F8FAFC"
        opacity="0.95"
      />
    </g>

    {/* Rolling misty foothills */}
    <path
      d="M-20 84C80 72 180 82 280 76C380 70 480 80 620 74L620 120L-20 120Z"
      fill="#A7F3D0"
      opacity="0.55"
    />
    <path
      d="M-20 92C90 85 190 95 300 88C410 82 500 90 620 86L620 120L-20 120Z"
      fill="#6EE7B7"
      opacity="0.75"
    />

    {/* Red Torii Gate (left side on grassy knoll) */}
    <g transform="translate(68, 48)">
      {/* Top Kasagi curved beam */}
      <path d="M-6 8Q22 2 50 8L48 12Q22 7 -4 12Z" fill="#DC2626" />
      {/* Second Nuki cross beam */}
      <rect x="0" y="15" width="44" height="4" fill="#B91C1C" rx="1" />
      {/* Two upright pillars */}
      <rect x="6" y="8" width="5.5" height="48" fill="#DC2626" rx="1" />
      <rect x="32" y="8" width="5.5" height="48" fill="#DC2626" rx="1" />
      {/* Black base stones */}
      <rect x="4" y="52" width="9.5" height="4" fill="#1F2937" rx="1" />
      <rect x="30" y="52" width="9.5" height="4" fill="#1F2937" rx="1" />
    </g>

    {/* Traditional Pagoda Tiered Rooftop (far right) */}
    <g transform="translate(480, 36)">
      {/* Spire / Sorin */}
      <rect x="29" y="0" width="2" height="14" fill="#D97706" />
      <circle cx="30" cy="4" r="2.5" fill="#F59E0B" />
      {/* Top tier roof */}
      <path d="M12 20C20 14 40 14 48 20L44 23C38 19 22 19 16 23Z" fill="#4B5563" />
      <rect x="24" y="22" width="12" height="8" fill="#991B1B" />
      {/* Middle tier roof */}
      <path d="M4 33C18 25 42 25 56 33L51 37C40 31 20 31 9 37Z" fill="#374151" />
      <rect x="18" y="35" width="24" height="10" fill="#991B1B" />
      {/* Bottom large curved roof */}
      <path d="M-6 48C14 38 46 38 66 48L60 53C44 45 16 45 0 53Z" fill="#1F2937" />
      <rect x="10" y="51" width="40" height="24" fill="#7F1D1D" />
    </g>

    {/* Stone Lantern (Tōrō) on ground */}
    <g transform="translate(136, 78)">
      {/* Cap roof */}
      <path d="M-2 8L7 2L16 8Z" fill="#6B7280" />
      {/* Light box */}
      <rect x="2" y="8" width="10" height="8" rx="1" fill="#FEF08A" stroke="#4B5563" strokeWidth="0.8" />
      {/* Pillar base */}
      <rect x="5" y="16" width="4" height="12" fill="#9CA3AF" />
      <rect x="2" y="27" width="10" height="4" rx="1" fill="#6B7280" />
    </g>

    {/* Serene Pond with Swimming Koi Fish (bottom center-right) */}
    <g transform="translate(320, 88)">
      {/* Pond outline */}
      <ellipse cx="60" cy="18" rx="65" ry="12" fill="url(#pond-water)" />
      {/* Lily pads */}
      <circle cx="28" cy="15" r="5" fill="#15803D" />
      <circle cx="85" cy="18" r="6" fill="#16A34A" />
      <circle cx="85" cy="18" r="1.5" fill="#F472B6" />
      {/* Swimming Koi (orange & white with gentle ripple) */}
      <path
        d="M48 17C54 14 62 16 66 18C62 20 54 21 48 18C44 19 40 18 38 15C42 16 45 17 48 17Z"
        fill="#F97316"
      />
      <circle cx="56" cy="17.5" r="2" fill="#FFFFFF" />
      {/* Ripple curves */}
      <ellipse cx="54" cy="17" rx="16" ry="4" stroke="#E0F2FE" strokeWidth="0.8" fill="none" opacity="0.6" />
    </g>

    {/* Drifting Soft Pink Sakura Blossoms & Petals */}
    <g fill="#F472B6" opacity="0.85">
      {/* Flower 1 */}
      <circle cx="42" cy="32" r="2.2" />
      <circle cx="45" cy="30" r="2.2" />
      <circle cx="47" cy="33" r="2.2" />
      <circle cx="44" cy="35" r="2.2" />
      <circle cx="41" cy="34" r="2.2" />
      <circle cx="44" cy="33" r="1" fill="#FDE047" />

      {/* Flower 2 */}
      <circle cx="270" cy="24" r="2" />
      <circle cx="273" cy="22" r="2" />
      <circle cx="275" cy="25" r="2" />
      <circle cx="272" cy="27" r="2" />
      <circle cx="269" cy="26" r="2" />
      <circle cx="272" cy="25" r="0.8" fill="#FDE047" />

      {/* Drifting Petals */}
      <ellipse cx="160" cy="45" rx="3" ry="1.5" transform="rotate(25 160 45)" />
      <ellipse cx="230" cy="55" rx="3" ry="1.5" transform="rotate(-35 230 55)" />
      <ellipse cx="380" cy="40" rx="3" ry="1.5" transform="rotate(45 380 40)" />
      <ellipse cx="440" cy="58" rx="3.5" ry="1.8" transform="rotate(-20 440 58)" />
      <ellipse cx="540" cy="35" rx="3" ry="1.5" transform="rotate(15 540 35)" />
    </g>
  </svg>
);

export const jpTheme: Theme = {
  id: 'japan',
  name: {
    en: 'Japan',
    vi: 'Nhật Bản',
  },
  flag: '🇯🇵',
  flagEmoji: '🇯🇵',
  palette: {
    background: ['#FDF2F8', '#F0FDF4'],
    card: '#FFFDF9',
    border: '#EAE0D5',
    text: '#292524',
    accent: '#E11D48',
    regions: [
      '#1D4ED8', // Deep Indigo / Aizome Blue
      '#047857', // Bamboo Green
      '#BE123C', // Lacquer Red / Shinku
      '#CA8A04', // Golden Yamabuki
      '#7C3AED', // Royal Murasaki Violet
      '#0E7490', // Ocean Teal
      '#C026D3', // Botan / Peony Magenta
      '#EA580C', // Persimmon / Kaki Orange
      '#4D7C0F', // Uguisu / Moss Green
    ],
  },
  breeds: {
    cat: {
      id: 'japanese-bobtail',
      nameEn: 'Japanese Bobtail',
      nameVi: 'Mèo cộc đuôi Nhật',
      name: {
        en: 'Japanese Bobtail',
        vi: 'Mèo cộc đuôi Nhật',
      },
      idleSprite: japaneseBobtailIdle,
      happySprite: japaneseBobtailHappy,
      sprites: {
        idle: japaneseBobtailIdle,
        happy: japaneseBobtailHappy,
      },
    },
    dog: {
      id: 'shiba-inu',
      nameEn: 'Shiba Inu',
      nameVi: 'Chó Shiba',
      name: {
        en: 'Shiba Inu',
        vi: 'Chó Shiba',
      },
      idleSprite: shibaInuIdle,
      happySprite: shibaInuHappy,
      sprites: {
        idle: shibaInuIdle,
        happy: shibaInuHappy,
      },
    },
    rabbit: {
      id: 'japanese-white',
      nameEn: 'Japanese White',
      nameVi: 'Thỏ trắng Nhật',
      name: {
        en: 'Japanese White',
        vi: 'Thỏ trắng Nhật',
      },
      idleSprite: japaneseWhiteIdle,
      happySprite: japaneseWhiteHappy,
      sprites: {
        idle: japaneseWhiteIdle,
        happy: japaneseWhiteHappy,
      },
    },
  },
  treatName: {
    en: 'Hanami Dango',
    vi: 'Bánh Dango ba màu',
  },
  treatIcon: '🍡',
  treatSvg: (props) => <JpTreatSvg {...props} />,
  scenery: 'Mount Fuji, sakura blossoms, red torii gate & koi pond',
  scenerySvg: (props) => <JpScenerySvg {...props} />,
  chapterTitle: {
    en: 'Sakura & Torii Gardens',
    vi: 'Hoa anh đào & Vườn Torii',
  },
};

/**
 * SVG Pattern Definitions for Color-Blind Accessibility.
 * Provides 9 subtle, elegant patterns:
 * dots, diagonal-stripes, waves, tiles, little-stars, horizontal-stripes, sprinkles, scales, little-hearts.
 */

import React from 'react';

export const PATTERN_IDS = [
  'pattern-dots',
  'pattern-diag-stripes',
  'pattern-waves',
  'pattern-tiles',
  'pattern-stars',
  'pattern-horiz-stripes',
  'pattern-sprinkles',
  'pattern-scales',
  'pattern-hearts',
] as const;

export const PatternDefs: React.FC = () => {
  return (
    <svg className="absolute w-0 h-0 pointer-events-none" aria-hidden="true">
      <defs>
        {/* 0. Polka Dots */}
        <pattern id="pattern-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="8" cy="8" r="2.2" fill="#FFFFFF" opacity="0.32" />
        </pattern>

        {/* 1. Diagonal Stripes */}
        <pattern id="pattern-diag-stripes" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="14" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.28" />
        </pattern>

        {/* 2. Soft Waves */}
        <pattern id="pattern-waves" width="20" height="10" patternUnits="userSpaceOnUse">
          <path d="M 0 5 Q 5 0 10 5 T 20 5" fill="none" stroke="#FFFFFF" strokeWidth="2.2" opacity="0.32" />
        </pattern>

        {/* 3. Crosshatch Tiles */}
        <pattern id="pattern-tiles" width="14" height="14" patternUnits="userSpaceOnUse">
          <rect x="0" y="0" width="14" height="14" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.26" />
        </pattern>

        {/* 4. Little Stars / Sparkles */}
        <pattern id="pattern-stars" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 9 5 L 10 8 L 13 9 L 10 10 L 9 13 L 8 10 L 5 9 L 8 8 Z" fill="#FFFFFF" opacity="0.32" />
        </pattern>

        {/* 5. Horizontal Stripes */}
        <pattern id="pattern-horiz-stripes" width="12" height="12" patternUnits="userSpaceOnUse">
          <line x1="0" y1="6" x2="12" y2="6" stroke="#FFFFFF" strokeWidth="2.4" opacity="0.28" />
        </pattern>

        {/* 6. Sprinkles */}
        <pattern id="pattern-sprinkles" width="16" height="16" patternUnits="userSpaceOnUse">
          <rect x="4" y="3" width="4.5" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.32" transform="rotate(25 6 3.75)" />
          <rect x="11" y="10" width="4.5" height="1.8" rx="0.9" fill="#FFFFFF" opacity="0.32" transform="rotate(-30 13 10.75)" />
        </pattern>

        {/* 7. Scallop / Fish Scales */}
        <pattern id="pattern-scales" width="16" height="10" patternUnits="userSpaceOnUse">
          <path d="M 0 10 C 2 3 14 3 16 10 M 8 0 C 10 0 14 0 16 0" fill="none" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.30" />
        </pattern>

        {/* 8. Little Hearts */}
        <pattern id="pattern-hearts" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M 9 6 C 8 3 5 3 5 6 C 5 8.5 9 11 9 11 C 9 11 13 8.5 13 6 C 13 3 10 3 9 6 Z" fill="#FFFFFF" opacity="0.32" />
        </pattern>

        {/* 9. Paw Prints Variant */}
        <pattern id="pattern-paws" width="20" height="20" patternUnits="userSpaceOnUse">
          <ellipse cx="10" cy="12" rx="3.5" ry="2.8" fill="#FFFFFF" opacity="0.30" />
          <circle cx="6" cy="7" r="1.5" fill="#FFFFFF" opacity="0.30" />
          <circle cx="10" cy="5" r="1.5" fill="#FFFFFF" opacity="0.30" />
          <circle cx="14" cy="7" r="1.5" fill="#FFFFFF" opacity="0.30" />
        </pattern>
      </defs>
    </svg>
  );
};

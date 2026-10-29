/**
 * SkyHeader Component for Pawsport.
 * Renders the active theme's country scenery inline SVG (UK hills & Big Ben,
 * USA autumn Central Park & diner, Japan Fuji & torii gate, Vietnam rice terraces & bamboo grove),
 * topped with soft kawaii clouds and gentle twinkling star sparkles.
 */

import React from 'react';
import { useTheme } from '../themes/index.ts';

export const SkyHeader: React.FC = () => {
  const { theme } = useTheme();

  return (
    <div className="relative w-full h-14 sm:h-16 overflow-hidden pointer-events-none select-none border-b border-[#EADFD4]/60">
      {/* Country Scenery Background */}
      <div className="absolute inset-0 opacity-85 transition-opacity duration-500">
        {theme.scenerySvg ? (
          theme.scenerySvg({ className: 'w-full h-full' })
        ) : null}
      </div>

      {/* Gentle gradient fade towards bottom edge for seamless integration */}
      <div
        className="absolute inset-x-0 bottom-0 h-6 pointer-events-none"
        style={{
          background: `linear-gradient(to bottom, transparent, ${theme.palette.background[0]}40)`,
        }}
      />

      {/* Soft Kawaii Cloud Clusters & Twinkling 4-Point Stars overlay */}
      <svg
        viewBox="0 0 420 60"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="xMidYMin slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="cloud-grad-main" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#FFF9F5" stopOpacity="0.35" />
          </linearGradient>

          <radialGradient id="star-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFF9C4" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFE082" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#FFE082" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Foreground Fluffy Cloud Clusters */}
        <g opacity="0.85">
          <circle cx="28" cy="10" r="14" fill="url(#cloud-grad-main)" />
          <circle cx="48" cy="6" r="18" fill="url(#cloud-grad-main)" />
          <circle cx="70" cy="12" r="13" fill="url(#cloud-grad-main)" />
        </g>

        <g opacity="0.8">
          <circle cx="340" cy="12" r="11" fill="url(#cloud-grad-main)" />
          <circle cx="365" cy="6" r="18" fill="url(#cloud-grad-main)" />
          <circle cx="395" cy="11" r="15" fill="url(#cloud-grad-main)" />
        </g>

        {/* Twinkling 4-Point Stars */}
        <g className="animate-star-twinkle" style={{ animationDelay: '0s' }}>
          <circle cx="98" cy="18" r="5" fill="url(#star-glow)" />
          <path
            d="M98,14 Q98,18 94,18 Q98,18 98,22 Q98,18 102,18 Q98,18 98,14 Z"
            fill="#FFF59D"
          />
        </g>

        <g className="animate-star-twinkle" style={{ animationDelay: '0.8s' }}>
          <circle cx="210" cy="16" r="6" fill="url(#star-glow)" />
          <path
            d="M210,11 Q210,16 205,16 Q210,16 210,21 Q210,16 215,16 Q210,16 210,11 Z"
            fill="#FFF176"
          />
        </g>

        <g className="animate-star-twinkle" style={{ animationDelay: '1.6s' }}>
          <circle cx="310" cy="20" r="5" fill="url(#star-glow)" />
          <path
            d="M310,16 Q310,20 306,20 Q310,20 310,24 Q310,20 314,20 Q310,20 310,16 Z"
            fill="#FFF9C4"
          />
        </g>
      </svg>
    </div>
  );
};

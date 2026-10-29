/**
 * Pet Component for Pawsport.
 * Renders 3D cartoon pet sprites based on the active theme's country breeds:
 * - Cat, Dog, Rabbit
 * - 3D sprite images from theme (idle / happy)
 * - Soft elliptical 3D drop shadow underneath
 * - States: idle, happy, placed (happy for 600ms + pop bounce), wrong (shake), win (hop sequence)
 */

import React, { useState, useEffect } from 'react';
import { PetSpecies, BreedConfig, useTheme } from '../themes/index.ts';

export type PetAnimState = 'idle' | 'happy' | 'placed' | 'wrong' | 'win';

export interface PetProps {
  species: PetSpecies;
  breed?: string;
  breedConfig?: BreedConfig;
  state?: PetAnimState;
  hopDelayMs?: number;
  className?: string;
  showShadow?: boolean;
}

export const Pet: React.FC<PetProps> = ({
  species,
  breed,
  breedConfig: customBreedConfig,
  state = 'idle',
  hopDelayMs = 0,
  className = '',
  showShadow = true,
}) => {
  const { theme } = useTheme();

  // Placed state briefly triggers happy expression for 600ms
  const [isPlacedHappy, setIsPlacedHappy] = useState<boolean>(state === 'placed');

  useEffect(() => {
    if (state === 'placed') {
      setIsPlacedHappy(true);
      const timer = setTimeout(() => {
        setIsPlacedHappy(false);
      }, 600);
      return () => clearTimeout(timer);
    } else {
      setIsPlacedHappy(false);
    }
  }, [state]);

  const breedConfig = customBreedConfig || theme.breeds[species] || theme.breeds.cat;
  const sprites = breedConfig.sprites;

  const isHappy =
    state === 'win' || state === 'happy' || (state === 'placed' && isPlacedHappy);

  const spriteSrc = isHappy ? sprites.happy : sprites.idle;

  // Animation classes
  let animClass = '';
  if (state === 'placed') animClass = 'animate-sticker-pop';
  if (state === 'wrong') animClass = 'animate-sticker-wrong';
  if (state === 'win') animClass = 'animate-sticker-hop';

  const displayedBreedName = breed || breedConfig.name.en;

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none w-full h-full ${className}`}
    >
      {/* Soft elliptical 3D drop shadow beneath the 3D figurine */}
      {showShadow && state !== 'wrong' && (
        <div
          className="absolute bottom-[2%] left-1/2 -translate-x-1/2 w-[66%] h-[16%] rounded-[50%] bg-[#3E2718]/30 blur-[2px] pointer-events-none transition-all duration-300"
          style={{
            transform:
              state === 'win'
                ? 'translateX(-50%) scale(0.85)'
                : 'translateX(-50%) scale(1)',
            opacity: state === 'win' ? 0.75 : 0.85,
          }}
          aria-hidden="true"
        />
      )}

      {/* 3D Pet Sprite Image */}
      <img
        src={spriteSrc}
        alt={`${displayedBreedName} (${species})`}
        referrerPolicy="no-referrer"
        draggable={false}
        className={`relative z-10 w-full h-full object-contain select-none pointer-events-none filter drop-shadow-[0_2px_4px_rgba(62,39,35,0.12)] ${animClass}`}
        style={{
          animationDelay: state === 'win' ? `${hopDelayMs}ms` : undefined,
        }}
      />
    </div>
  );
};

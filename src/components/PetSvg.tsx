/**
 * Compatibility adapter forwarding to the theme-driven Pet component.
 */

import React from 'react';
import { Pet, PetProps, PetAnimState } from './Pet.tsx';
import { PetSpecies } from '../themes/index.ts';

export type PetType = PetSpecies;
export type { PetAnimState };

export interface PetSvgProps extends Omit<PetProps, 'species'> {
  type: PetType;
}

export const PetSvg: React.FC<PetSvgProps> = ({ type, ...rest }) => {
  return <Pet species={type} {...rest} />;
};

export const PetSprite = PetSvg;
export type PetSpriteProps = PetSvgProps;
export { Pet };

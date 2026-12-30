import { COLORS } from './constants.js';

/**
 * Everything a player can own. Items with price 0 are owned from the start,
 * and the first of each type is worn by default. Never rename an `id`: saved
 * games refer to it.
 */
const { skin, hair, shoes } = COLORS;

export const CHARACTERS = [
  {
    id: 'dara',
    type: 'character',
    name: 'Dara',
    about: 'Riverside runner',
    price: 0,
    headwear: 'tuft',
    colors: { shirt: 0xffc531, shorts: 0x2f5fc4, legs: skin, skin, hair, shoes },
  },
  {
    id: 'sophea',
    type: 'character',
    name: 'Sophea',
    about: 'Top of the class',
    price: 150,
    headwear: 'ponytail',
    hasSkirt: true,
    colors: { shirt: 0xf7f7f7, shorts: 0x1d2f5e, legs: 0xd39a6a, skin: 0xd39a6a, hair, shoes: 0x2a2d35 },
  },
  {
    id: 'rithy',
    type: 'character',
    name: 'Rithy',
    about: 'Tuk-tuk driver',
    price: 300,
    headwear: 'cap',
    colors: { shirt: 0x58a9dc, shorts: 0x8a7350, legs: 0x8a7350, skin: 0xb47848, hair, shoes: 0x5b3b28 },
  },
  {
    id: 'malis',
    type: 'character',
    name: 'Malis',
    about: 'Apsara dancer',
    price: 600,
    headwear: 'crown',
    hasSkirt: true,
    colors: { shirt: 0xf4b72f, shorts: 0x1f8a63, legs: 0xd39a6a, skin: 0xd39a6a, hair, shoes: 0xf4b72f },
  },
];

export const KRAMAS = [
  { id: 'krama-red', type: 'krama', name: 'Red', price: 0, color: COLORS.krama },
  { id: 'krama-blue', type: 'krama', name: 'Blue', price: 50, color: 0x2563c9 },
  { id: 'krama-green', type: 'krama', name: 'Green', price: 50, color: 0x23925a },
  { id: 'krama-purple', type: 'krama', name: 'Purple', price: 100, color: 0x8a3fb5 },
];

export const ITEMS = [...CHARACTERS, ...KRAMAS];

export const DEFAULT_LOOK = { character: CHARACTERS[0], krama: KRAMAS[0] };

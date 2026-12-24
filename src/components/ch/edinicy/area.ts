/** The measured rectangle of RoundLab.astro: two sides in cm and half a division of the ruler. */
export const A = 8.4;
export const B = 5.2;
export const HALF = 0.05;
export const area = (a: number, b: number): number => a * b;
/** An area between 10 and 100 rounded to two significant figures. */
export const twoFigures = (s: number): string => String(Math.round(s));

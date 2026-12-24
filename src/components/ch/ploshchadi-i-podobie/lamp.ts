/** LampLab: a street lamp of 4,8 м and a person who stands at the distance x from it. The ray past the top of the head ends the shadow: l = xh : (H − h). */
export const LAMP = 4.8; // м
export const PEOPLE = {
	adult: { h: 1.6, button: 'Взрослый, 1,6 м' },
	child: { h: 1.2, button: 'Ребёнок, 1,2 м' },
} as const;
export type Who = keyof typeof PEOPLE;
export const PLACE = { min: 2, max: 6, step: 0.5, from: 4 }; // м
export const shadow = (x: number, h: number): number => (x * h) / (LAMP - h);

/** The drawing, px: the scene with its scale, the two triangles under it with theirs. */
export const VIEW = { w: 340, h: 302, k: 30, foot: 36, ground: 164, low: 282, small: 14, big: 62, little: 246 };

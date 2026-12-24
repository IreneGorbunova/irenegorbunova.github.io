/** The paper of TriangleLab, 24 px per centimeter, and the limits of its angle (degrees) and of its hypotenuse (см). */
import type { PlaneSpec } from '../../math/plane';

export const SPEC: PlaneSpec = { box: [38, 20, 240, 240], x: { max: 10, step: 1, letter: 'x' }, y: { max: 10, step: 1, letter: 'y' } };
export const ANGLE = { min: 10, max: 80, from: 30 };
export const HYP = { min: 4, max: 10, from: 8 };

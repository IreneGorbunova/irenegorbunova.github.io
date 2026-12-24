/** The bar of a whole with its part (PartLab): the energy in joules along the lower scale, the percentages along the upper one, which always spans the whole. */
export const BAR = { x: 24, y: 92, w: 292, h: 40, max: 1000, step: 20, min: 100 };
export const START = { whole: 500, part: 300 };
/** the place of an energy in the drawing, and back */
export const X = (joules: number) => BAR.x + (joules / BAR.max) * BAR.w;
export const joules = (x: number) => ((x - BAR.x) / BAR.w) * BAR.max;
/** marks of the percent scale */
export const MARKS = [0, 0.25, 0.5, 0.75, 1];

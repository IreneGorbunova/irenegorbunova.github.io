/** Client helpers of the figures of «Строение атома. Постулаты Бора» (grade 11); the shared ones are re-exported, not copied. */
export { mk, f1, slider, loop, fmt, fmtTrim, fmtInt, svgPoint, ease, clamp, press, poly, limit, uid, scheme, wrap } from '../izluchenie-i-spektry/ui';
export { segment, rng, drag } from '../g7/kit';
export { cycle } from '../teoriya-otnositelnosti/ui';
export { setArrow } from '../mehanicheskie-kolebaniya/mk';
export { head, halo } from '../izluchenie-i-spektry/draw';

/** The share of the way from a to b done at t, 0 … 1. */
export const part = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
/** 656.4 → «656 нм», 30.39 → «30,4 нм» (three significant digits below 100). */
export const nmText = (nm: number) => `${nm < 99.5 ? nm.toFixed(1).replace('.', ',').replace(',0', '') : Math.round(nm)}\u00a0нм`;

/** Signed flux and EMF of a square planar frame in a uniform field. SI units, angles in degrees. */
const rad = (a: number) => a * Math.PI / 180;
const zero = (x: number) => Math.abs(x) < 1e-14 ? 0 : x;
export const ROTATION_RATE = Math.PI;
export const frameFlux = (B: number, side: number, alpha: number) => B * side ** 2 * zero(Math.cos(rad(alpha)));
export const rotatingEmf = (B: number, side: number, alpha: number) => B * side ** 2 * ROTATION_RATE * zero(Math.sin(rad(alpha)));
export function frameInterval(B: number, side: number, a: number, b: number, duration: number) {
  const first = frameFlux(B, side, a), last = frameFlux(B, side, b), delta = last - first;
  return {first,last,delta,emf:-delta/duration};
}

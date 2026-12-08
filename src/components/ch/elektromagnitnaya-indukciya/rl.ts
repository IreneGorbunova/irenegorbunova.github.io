/** Linear RL circuits in SI units. The lamps are modeled as fixed resistors. */
export type Stage = 'closed' | 'open';
export interface BranchState { i1: number; i2: number; emf: number; flux: number }
export const SUPPLY = 4;
export const decay = (initial: number, resistance: number, inductance: number, time: number) =>
  initial * Math.exp(-resistance * time / inductance);
export function branches(stage: Stage, initial: number, L: number, R: number, t: number): BranchState {
  const steady = SUPPLY / R;
  const i2 = stage === 'closed' ? steady + decay(initial - steady, R, L, t) : decay(initial, 2 * R, L, t);
  return {i1: stage === 'closed' ? steady : -i2, i2,
    emf: stage === 'closed' ? R * i2 - SUPPLY : 2 * R * i2, flux: L * i2};
}
export function ramp(initial: number, final: number, L: number, duration: number, t: number) {
  const u = Math.min(1, Math.max(0, t / duration));
  const i = initial + (final - initial) * u;
  return {i, flux: L * i, emf: t >= duration ? 0 : -L * (final - initial) / duration};
}
export function discharge(initial: number, L: number, R: number, t: number) {
  const i = decay(initial, R, L, t);
  const total = L * initial ** 2 / 2;
  const stored = L * i ** 2 / 2;
  return {i, flux: L * i, total, stored, heat: total - stored, power: i ** 2 * R};
}

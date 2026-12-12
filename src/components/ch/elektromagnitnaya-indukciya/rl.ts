/**
 * Linear RL circuits in SI units (SelfInductionLab, EnergyLab). The lamps are modeled as fixed resistors, the coil as an
 * ideal inductor (no resistance) with a constant inductance.
 */
export type Stage = 'closed' | 'open';
export interface BranchState { i1: number; i2: number; emf: number; rate: number; flux: number; tau: number }
export const SUPPLY = 4;
export const decay = (initial: number, resistance: number, inductance: number, time: number) =>
  initial * Math.exp(-resistance * time / inductance);
/**
 * Two equal branches R in parallel on the source U: branch 1 a lamp and a rheostat, branch 2 a lamp and the coil.
 * Closed: I₁ = U/R, I₂ = U/R + (I₂(0) − U/R)e^(−Rt/L). Open: the coil's current goes round both branches, 2R in series,
 * I₂ = I₂(0)e^(−2Rt/L), I₁ = −I₂. The coil's current is continuous at every switch. `rate` = dI₂/dt,
 * `emf` = ℰ_is = −L·dI₂/dt (positive along the positive current, left to right in the picture), `tau` = L/R or L/(2R).
 */
export function branches(stage: Stage, initial: number, L: number, R: number, t: number): BranchState {
  const steady = SUPPLY / R;
  const closed = stage === 'closed';
  const i2 = closed ? steady + decay(initial - steady, R, L, t) : decay(initial, 2 * R, L, t);
  const emf = closed ? R * i2 - SUPPLY : 2 * R * i2;
  return { i1: closed ? steady : -i2, i2, emf, rate: -emf / L, flux: L * i2, tau: closed ? L / R : L / (2 * R) };
}
/**
 * An ideal coil with the current I₀ switched to a resistor R: I = I₀e^(−Rt/L). The field's energy W = LI²/2; the heat is
 * the Joule integral Q = ∫I²R dt = (LI₀²/2)(1 − e^(−2Rt/L)), computed on its own, so W + Q = W₀ is a check, not a definition.
 */
export function discharge(initial: number, L: number, R: number, t: number) {
  const i = decay(initial, R, L, t);
  const total = L * initial ** 2 / 2;
  const stored = L * i ** 2 / 2;
  const heat = (R * initial ** 2 * L / (2 * R)) * (1 - Math.exp(-2 * R * t / L));
  return { i, flux: L * i, total, stored, heat, power: i ** 2 * R };
}

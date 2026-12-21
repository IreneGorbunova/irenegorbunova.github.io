/**
 * Physics of the lamp experiments of «Переменный ток» (grade 11): a lamp in series with a capacitor or with a coil, on a
 * battery or on a generator. SI units. Pure functions, no DOM. Reactances from the chapter's emk.ts (one rule).
 *
 * Values (OUTLINE of the pair «em», 21 Dec 2026): the source gives U = 12 В, a battery or a generator of 50 Гц
 * (effective value); the lamp is rated 12 В, 6 Вт, so R_л = U²/P = 24 Ом, taken constant (a real filament has a lower
 * resistance when cold); the capacitor 50, 100 or 200 мкФ; the coil has R = 4 Ом of winding and L = 0,05 Гн without
 * the core, 0,5 Гн with the iron core (assumed values of a school kit: the core multiplies L about tenfold).
 * Current I = U/√((R_л + R_к)² + X²), X = X_C = 1/(ωC) or X_L = ωL; on a battery the capacitor lets no current through
 * and the coil is a wire of 4 Ом. Checks (python, 21 Dec 2026): capacitor 50 мкФ → 0,176 А, 0,75 Вт; 100 мкФ → 0,301 А,
 * 2,17 Вт; 200 мкФ → 0,417 А, 4,17 Вт; coil on a battery → 0,429 А, 4,41 Вт (with or without the core); on the
 * generator without the core → 0,374 А, 3,35 Вт; with the core → 0,075 А, 0,14 Вт.
 */
import { xC, xL } from '../elektromagnitnye-kolebaniya/emk';

export const U = 12; // В, the battery's voltage and the generator's effective voltage
export const NU = 50; // Гц
export const P_LAMP = 6; // Вт, rated power at 12 В
export const R_LAMP = (U * U) / P_LAMP; // 24 Ом
export const R_COIL = 4; // Ом
export const L_AIR = 0.05; // Гн, without the core
export const L_CORE = 0.5; // Гн, with the iron core

/** The element in series with the lamp: a capacitor of capacitance C (Ф) or a coil of inductance L (Гн, L_AIR or L_CORE). */
export type Part = { kind: 'C'; C: number } | { kind: 'L'; L: number };

/**
 * The steady state of the circuit: the effective current I (А), the lamp's power P (Вт) and the phase φ by which the
 * current leads the source voltage (rad; negative: it lags). A battery is ω = 0.
 */
export const lampCircuit = (part: Part, ac: boolean) => {
	const w = 2 * Math.PI * NU;
	if (part.kind === 'C' && !ac) return { I: 0, P: 0, phase: 0 };
	const R = R_LAMP + (part.kind === 'L' ? R_COIL : 0);
	const X = !ac ? 0 : part.kind === 'C' ? xC(w, part.C) : xL(w, part.L);
	const I = U / Math.hypot(R, X);
	return { I, P: I * I * R_LAMP, phase: (part.kind === 'C' ? 1 : -1) * Math.atan2(X, R) };
};

/**
 * Physics of «Электромагнитные колебания» and «Переменный ток» (grade 11). SI units. Pure functions, no DOM.
 *
 * Every oscillation law comes from the shared oscillator of «Механические колебания» (osc.ts: x'' = −ω0²x − 2βx' +
 * f0·cos Ωt), with the circuit mapping x = q, x' = i, ω0 = 1/√(LC), β = R/(2L), f0 = ε_m/L. This file only names the
 * circuit's quantities and adds the AC rules of the chapter (reactances, effective values).
 *
 * The chapter's circuit (OUTLINE of 19 Dec 2026): L = 0,1 Гн, C = 10 мкФ, the capacitor charged to U₀ = 10 В, so
 * q_m = CU₀ = 100 мкКл, ω₀ = 1/√(LC) = 1000 рад/с, T = 2π/ω₀ = 6,283 мс, I_m = ω₀q_m = 0,1 А, W = CU₀²/2 = 0,5 мДж.
 * Signs: q is the charge of plate 1 (the upper plate in the pictures); i = Δq/Δt, positive when it charges plate 1.
 */
import { advance, energies, harmonic, omegaLC, periodOf, steadyAmp, steadyLag, TAU, type Osc, type State } from '../mehanicheskie-kolebaniya/osc';

export { TAU, omegaLC, periodOf };

/** The chapter's circuit. */
export const BASE = { L: 0.1, C: 10e-6, U0: 10 } as const;

/** The oscillator of a series circuit L, C, R driven by the EMF ε_m·cos Ωt (ε_m = 0: free or damped oscillations). */
export const circuit = (L: number, C: number, R = 0, em = 0, W = 0): Osc => ({ w0: omegaLC(L, C), beta: R / (2 * L), f0: em / L, W });

/** Energies of the circuit, J: W_эл = q²/(2C) (capacitor), W_м = Li²/2 (coil), W = their sum. */
export const lcEnergies = (L: number, C: number, q: number, i: number) => {
	const e = energies(1 / C, L, q, i);
	return { wel: e.ep, wm: e.ek, w: e.e };
};

/**
 * Free oscillations without resistance, started with the capacitor charged to q_m and no current:
 * q = q_m cos ω₀t, i = −ω₀q_m sin ω₀t.
 */
export const freeLC = (L: number, C: number, qm: number, t: number) => {
	const h = harmonic(qm, omegaLC(L, C), 0, t);
	return { q: h.x, i: h.v, u: h.x / C };
};

/**
 * Damped oscillations of a series L, C, R started with the capacitor charged to U₀ and no current, sampled n + 1 times
 * from 0 to tEnd by the oscillator's Runge–Kutta step (valid for any R, also without oscillations). The heat
 * Q = ∫i²R dt is summed on its own (trapezoids), so W + Q = W₀ is a check of the numbers, not a definition.
 */
export const dampedRun = (L: number, C: number, R: number, U0: number, tEnd: number, n = 800) => {
	const o = circuit(L, C, R);
	let s: State = { t: 0, x: C * U0, v: 0 };
	let heat = 0;
	const out: { t: number; q: number; i: number; u: number; w: number; heat: number }[] = [];
	const push = () => out.push({ t: s.t, q: s.x, i: s.v, u: s.x / C, w: lcEnergies(L, C, s.x, s.v).w, heat });
	push();
	const dt = tEnd / n;
	for (let k = 0; k < n; k++) {
		const i0 = s.v;
		s = advance(o, s, dt, Math.min(dt, periodOf(o.w0) / 200));
		heat += ((i0 * i0 + s.v * s.v) / 2) * R * dt;
		push();
	}
	return out;
};

/** Capacitive reactance X_C = 1/(ωC), Ом. */
export const xC = (w: number, C: number) => 1 / (w * C);
/** Inductive reactance X_L = ωL, Ом. */
export const xL = (w: number, L: number) => w * L;
/** Effective (действующее) value of a harmonic current or voltage from its amplitude: I = I_m/√2. */
export const rms = (amp: number) => amp / Math.SQRT2;
/** Amplitude from the effective value: I_m = √2·I. */
export const amp = (eff: number) => eff * Math.SQRT2;

/**
 * Steady forced oscillations of a series L, C, R on the voltage u = U_m cos ωt: the amplitude of the current
 * I_m = ω·q_m(ω) from the driven oscillator (equal to U_m/√(R² + (ωL − 1/(ωC))²)), the charge amplitude q_m and the phase
 * of the current relative to the source (+: the current is ahead), φ = π/2 − δ, δ the lag of q.
 */
export const seriesAC = (L: number, C: number, R: number, Um: number, w: number) => {
	const o = circuit(L, C, R, Um, w);
	const qm = steadyAmp(o, w);
	return { qm, Im: w * qm, Ucm: qm / C, phase: Math.PI / 2 - steadyLag(o, w) };
};

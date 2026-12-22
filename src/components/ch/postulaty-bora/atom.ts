/**
 * Physics of «Строение атома. Постулаты Бора» (grade 11). Pure functions, no DOM; every rule stands here once.
 * Energies in эВ, wavelengths and radii in нм, voltages in В, everything else in SI.
 *
 *   level        Eₙ = −13,6 эВ·Z²/n² for an atom or ion with one electron (13,6 is the school value, used everywhere)
 *   orbit        rₙ = a₀·n², a₀ = 0,0529 нм
 *   photon       λ = hc/E, hc = 1239,84 эВ·нм
 *   fall         r = r₀·∛(1 − t/τ), τ = r₀³/(4·rₑ²·c): an electron that radiates by classical electrodynamics; the light of its turns
 *                has λ = 2π√(r³/rₑ) = λ₀·√(1 − t/τ); from r₀ = 0,35 нм τ = 4,5·10⁻⁹ с, λ₀ = 775 нм (at a₀ it is 46 нм, never visible)
 *   de Broglie   p = √(2mₑeU), λ = h/p (classical: at 2400 В the exact wavelength is 0,12 % shorter)
 *   two slits    w(x) ~ sinc²(πax/(λL))·cos²(πdx/(λL)), one slit sinc² alone
 *   clouds       |ψ|² of hydrogen for the states 1s, 2s and 2p
 * School models, not fits to measured data: the current of the Franck–Hertz tube (anodeShare) and the ruby laser (laser).
 * Constants: CODATA 2018, rounded.
 */
export const E1 = -13.6; // эВ
export const HC = 1239.84; // эВ·нм
export const A0 = 0.0529; // нм
export const H = 6.626e-34; // Дж·с
export const ME = 9.109e-31; // кг
export const QE = 1.602e-19; // Кл
const C = 2.998e8; // м/с
const R_CLASSIC = 2.818e-15; // м, the classical radius of the electron

// ------------------------------------------------------------------------------------------------ levels
/** The energy of the level n, эВ; Z = 1 hydrogen, Z = 2 the ion He⁺. */
export const level = (n: number, Z = 1) => (E1 * Z * Z) / (n * n);
/** The radius of the orbit n of hydrogen, нм. */
export const orbit = (n: number) => A0 * n * n;
export const wavelength = (ev: number) => HC / ev;

/** The transition between two levels: the energy of its photon (always positive), its wavelength, `up` when the photon is absorbed. */
export const transition = (from: number, to: number, Z = 1) => {
	const ev = Math.abs(level(from, Z) - level(to, Z));
	return { ev, nm: wavelength(ev), up: to > from };
};

export type Zone = 'uv' | 'visible' | 'ir';
/** The visible light of the textbook is 380–760 нм. */
export const zone = (nm: number): Zone => (nm < 380 ? 'uv' : nm > 760 ? 'ir' : 'visible');

/** The highest level that a photon of the model can reach: the levels above it are too close to 0 to be told apart. */
export const N_TOP = 12;
/** Sticking of the slider «Энергия фотона», эВ. */
const STICK = 0.04;
/**
 * The energy the slider gives: closer than 0,04 эВ to the energy of an upward transition from level 1 to n = 2 … 6 it is that
 * energy exactly; from 13,30 эВ on, where the levels crowd, the nearest of n = 7 … 12 or the edge 13,6.
 */
export const stickEnergy = (ev: number) => {
	const to = (n: number) => level(n) - E1;
	for (let n = 2; n <= 6; n++) if (Math.abs(ev - to(n)) < STICK + 1e-9) return to(n);
	if (ev < 13.3 - 1e-9 || ev >= -E1) return ev;
	const all = [-E1];
	for (let n = 7; n <= N_TOP; n++) all.push(to(n));
	return all.reduce((a, b) => (Math.abs(b - ev) < Math.abs(a - ev) ? b : a));
};
/** What hydrogen in the ground state does with a photon: rises to the level n, loses its electron (kinetic energy `free`), or nothing. */
export const absorb = (ev: number): { n: number } | { free: number } | null => {
	if (ev >= -E1 - 1e-9) return { free: Math.max(0, ev + E1) };
	for (let n = 2; n <= N_TOP; n++) if (Math.abs(level(n) - E1 - ev) < 1e-6) return { n };
	return null;
};
/** The level whose energy is the nearest one to E1 + ev. */
export const nearestLevel = (ev: number) => {
	let best = 2;
	for (let n = 3; n <= N_TOP; n++) if (Math.abs(level(n) - E1 - ev) < Math.abs(level(best) - E1 - ev)) best = n;
	return best;
};
/** The way down from the level n to the ground state, every lower level equally likely at each step; ways longer than `most` steps are drawn anew. */
export const cascade = (n: number, rnd: () => number, most = 6): number[] => {
	for (;;) {
		const way = [n];
		while (way[way.length - 1] > 1) way.push(1 + Math.floor(rnd() * (way[way.length - 1] - 1)));
		if (way.length <= most + 1) return way;
	}
};

// ------------------------------------------------------------------------------------------------ the fall by classical laws
/** Where the drawn fall begins, нм: there the light of the turning electron is at the red end of the visible light. */
export const FALL_FROM = 0.35;
/** The time of the fall from the radius r0 (нм), с. */
export const fallTime = (r0: number) => (r0 * 1e-9) ** 3 / (4 * R_CLASSIC ** 2 * C);
/** The radius at the share u of the fall from r0, нм. */
export const fallRadius = (u: number, r0: number) => r0 * Math.cbrt(1 - u);
/** The wavelength of the light whose frequency is that of the turns at the radius r (нм), нм. */
export const orbitLight = (r: number) => 2 * Math.PI * Math.sqrt((r * 1e-9) ** 3 / R_CLASSIC) * 1e9;
/** The highest drawn angular speed, in units of the first one. */
const FAST = 6;
/**
 * The turns made by the share u of the fall when the whole fall is drawn with `turns` of them: ω ~ r^(−3/2) = (1 − u)^(−1/2),
 * not above FAST times the first one.
 */
export const fallTurns = (u: number, turns: number) => {
	const cap = 1 - 1 / FAST ** 2;
	const f = (v: number) => (v < cap ? 2 * (1 - Math.sqrt(1 - v)) : 2 * (1 - 1 / FAST) + FAST * (v - cap));
	return (turns * f(u)) / f(1);
};

// ------------------------------------------------------------------------------------------------ Franck and Hertz
/** The energy that a mercury atom takes from an electron, эВ. */
export const HG = 4.9;
/** The voltage against the electrons between the grid and the anode, В. */
export const BACK = 1.5;
/** Collisions with a loss of energy that an electron has made on the way to the grid: one each time it has gained more than 4,9 эВ. */
export const hits = (U: number) => Math.max(0, Math.ceil(U / HG - 1e-9) - 1);

/** The normal distribution function (Abramowitz and Stegun 7.1.26, error below 1,5·10⁻⁷). */
const normal = (z: number) => {
	const x = Math.abs(z) / Math.SQRT2;
	const t = 1 / (1 + 0.3275911 * x);
	const erf = 1 - ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
	return z < 0 ? (1 - erf) / 2 : (1 + erf) / 2;
};
/**
 * The share of the electrons that reach the anode. They pass the grid with the energy U − 0,5 В (contact voltage) and a spread of 0,2 эВ
 * and need 1,5 эВ behind it; near the grid 80 % of them lose 4,9 эВ at the k-th collision and fall short until they gain 1,5 эВ again.
 */
export const anodeShare = (U: number) => {
	const step = (v: number) => normal((U - 0.5 - v) / 0.2);
	return [1, 2, 3].reduce((p, k) => p - 0.8 * (step(HG * k) - step(HG * k + BACK)), step(BACK));
};
/** The current of the anode in parts of its largest value on 0 … 15 В (at 14,7 В); it grows with the number of electrons, ~ U. */
const raw = (U: number) => U * Math.max(0, anodeShare(U));
const RAW_MAX = Math.max(...Array.from({ length: 1501 }, (_, i) => raw(i / 100)));
export const anodeCurrent = (U: number) => raw(U) / RAW_MAX;

// ------------------------------------------------------------------------------------------------ waves of electrons
/** An electron accelerated by the voltage U: speed (м/с), momentum (кг·м/с), wavelength (нм). */
export const electron = (U: number) => {
	const p = Math.sqrt(2 * ME * QE * U);
	return { speed: p / ME, p, nm: (H / p) * 1e9 };
};
/** The slits of the experiment of 2013: their width and the distance of their centers, нм; the screen of the model, м. */
export const SLITS = { a: 62, d: 272, L: 1 };
/** Where the electrons hit: the density at x (мм) in parts of its largest value, for the wavelength nm. */
export const density = (x: number, nm: number, both: boolean) => {
	const s = (Math.PI * x * 1e-3) / (nm * SLITS.L); // the sine of the angle, x/L, over λ in нм⁻¹
	const u = s * SLITS.a;
	const one = Math.abs(u) < 1e-9 ? 1 : (Math.sin(u) / u) ** 2;
	return both ? one * Math.cos(s * SLITS.d) ** 2 : one;
};
/** The distance between neighboring fringes, мм. */
export const fringe = (nm: number) => ((nm * SLITS.L) / SLITS.d) * 1e3;
/** The place of one electron on the screen from −half to half, мм. */
export const landing = (nm: number, both: boolean, half: number, rnd: () => number) => {
	for (;;) {
		const x = (2 * rnd() - 1) * half;
		if (rnd() < density(x, nm, both)) return x;
	}
};

// ------------------------------------------------------------------------------------------------ clouds of hydrogen
export type State = '1s' | '2s' | '2p';
/** The sum of k exponential numbers: a radius (in a₀, scale `s`) with the density ρ^(k−1)·e^(−ρ/s). */
const gamma = (k: number, s: number, rnd: () => number) => {
	let v = 0;
	for (let i = 0; i < k; i++) v -= Math.log(1 - rnd());
	return v * s;
};
/**
 * A place of the electron, нм, by |ψ|²: 1s e^(−2ρ), 2s (1 − ρ/2)²·e^(−ρ), 2p ρ²·cos²θ·e^(−ρ), ρ = r/a₀, θ from the vertical y.
 * 1s: half of the places lie within 0,071 нм of the nucleus, 90 % within 0,141 нм.
 */
export const place = (state: State, rnd: () => number): [number, number, number] => {
	let r = 0;
	let cos = 2 * rnd() - 1;
	if (state === '1s') r = gamma(3, 0.5, rnd);
	else if (state === '2p') {
		r = gamma(5, 1, rnd);
		cos = Math.cbrt(cos);
	} else {
		// (1 − ρ/2)²ρ²e^(−ρ) under the envelope of ρ² and ρ⁴/4: both parts of (1 − ρ/2)² ≤ 1 + ρ²/4
		for (;;) {
			r = rnd() < 0.25 ? gamma(3, 1, rnd) : gamma(5, 1, rnd); // ∫ρ²e^(−ρ) = 2 and ∫ρ⁴e^(−ρ)/4 = 6
			if (rnd() * (1 + (r * r) / 4) < (1 - r / 2) ** 2) break;
		}
	}
	const [phi, sin] = [2 * Math.PI * rnd(), Math.sqrt(1 - cos * cos)];
	return [r * A0 * sin * Math.cos(phi), r * A0 * cos, r * A0 * sin * Math.sin(phi)];
};

// ------------------------------------------------------------------------------------------------ the ruby laser
/** The light of ruby, нм. */
export const RUBY = 694;
/** Of the light of a round trip half leaves through the right mirror; the rod of 10 см amplifies e^(8(2x − 1)) times there and back. */
const LEFT = 0.5;
const GAIN = 8;
/** The share of excited atoms at which the round trip makes up for the loss, and the pumping w there. */
export const X_LASER = (1 + Math.log(1 / LEFT) / GAIN) / 2;
const W_LASER = X_LASER / (1 - X_LASER);
/**
 * The steady state for the lamp at p, 0 … 100 %: the pumping w = 2p/100 in units of the spontaneous return, the share x of excited
 * atoms, the factor G by which light grows in a round trip, the power of the beam in parts of the largest one.
 * Below the threshold x = w/(1 + w); above it x stays and every further atom gives its photon to the beam.
 */
export const laser = (p: number) => {
	const w = (2 * p) / 100;
	const free = w / (1 + w);
	const on = free >= X_LASER;
	const x = on ? X_LASER : free;
	return { x, G: LEFT * Math.exp(GAIN * (2 * x - 1)), on, power: on ? (w - W_LASER) / (2 - W_LASER) : 0 };
};
/** The brightness of the lamp at which the beam appears, %. */
export const P_LASER = 50 * W_LASER;

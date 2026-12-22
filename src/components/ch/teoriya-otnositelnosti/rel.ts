/**
 * Special relativity for the models of «Элементы теории относительности» (grade 11). Pure functions, no DOM.
 * β = υ/c everywhere; c = 3·10⁸ м/с, the value of the school tasks. Every rule stands here once.
 *
 *   root(β) = √(1 − β²)
 *   time      τ = τ₀/root            length    l = l₀·root
 *   speeds    β = (β₁ + β₂)/(1 + β₁β₂), classical β₁ + β₂
 *   momentum  p/(mc) = β/root, classical β
 *   energy    E = E₀/root, E_к = E − E₀; from E_к: β = √(1 − (E₀/(E₀ + E_к))²), classical β = √(2E_к/E₀)
 *   decay     N = N₀·2^(−t/T)
 */
export const C = 3e8; // м/с
export const E0_ELECTRON = 0.511; // МэВ

export const root = (b: number) => Math.sqrt(1 - b * b);

/** The sum of two velocities along one line; light stays light: ±1 with anything gives ±1. */
export const addSpeeds = (b1: number, b2: number) => (b1 + b2) / (1 + b1 * b2);

/**
 * A flash in the middle of a carriage of proper length L0 (м) that moves at β, in the frame where it moves: the carriage's
 * length (м) and the times (с) at which the light reaches the rear and the front end. β = 0 gives the carriage's own frame.
 */
export const flash = (L0: number, b: number) => {
	const length = L0 * root(b);
	return { length, rear: length / 2 / (C * (1 + b)), front: length / 2 / (C * (1 - b)) };
};

/** A light clock: its mirrors are `gap` м apart, the light goes there and back in one tick. Times in с, the way in м. */
export const lightClock = (gap: number, b: number) => {
	const own = (2 * gap) / C;
	return { own, tick: own / root(b), way: (2 * gap) / root(b), run: (2 * gap * b) / root(b) };
};

/** A flight over `ly` light years at β: the time on the Earth and on the ship (years), the way in the ship's frame (ly). */
export const flight = (ly: number, b: number) => ({ earth: ly / b, ship: (ly / b) * root(b), way: ly * root(b) });

export const momentum = (b: number) => b / root(b);
export const energy = (e0: number, b: number) => ({ full: e0 / root(b), kinetic: e0 / root(b) - e0 });
export const speedOfEnergy = (e0: number, kinetic: number) => Math.sqrt(1 - (e0 / (e0 + kinetic)) ** 2);
export const newtonSpeedOfEnergy = (e0: number, kinetic: number) => Math.sqrt((2 * kinetic) / e0);

/** Half-life of a muon in the frame where it rests, с. */
export const MUON_T = 1.52e-6;
/**
 * The lives of n particles, с, for the half-life T: particle i lives T·log₂(1/uᵢ) with uᵢ = (i + 0,5)/n, so exactly the
 * expected share 2^(−t/T) is alive at every moment and each run gives the same count.
 */
export const lives = (n: number, T: number) => Array.from({ length: n }, (_, i) => T * Math.log2(n / (i + 0.5)));
/** Muons born at the height `way` (м) that fly down at β: three ways to count them (Newton, the Earth's frame, their own). */
export const muonCase = (kind: 'newton' | 'earth' | 'muon', height: number, b: number) => {
	const way = kind === 'muon' ? height * root(b) : height;
	const half = kind === 'earth' ? MUON_T / root(b) : MUON_T;
	const time = way / (C * b);
	return { way, half, time, periods: time / half };
};

/**
 * Shift of the fringes, in fringes, that an ether wind would give in the experiment of 1887 when the first arm makes the
 * angle θ with the wind: the ways differ by (L/λ)(υ/c)²·cos 2θ, so a quarter of a turn shifts the fringes by twice that,
 * 2·11 м/(5,5·10⁻⁷ м)·10⁻⁸ = 0,4.
 */
export const etherShift = (theta: number) => (11 / 5.5e-7) * 1e-8 * Math.cos(2 * theta);
/** Speed of the innermost electron of an atom with the nuclear charge Z, in parts of c. */
export const innerElectron = (Z: number) => Z / 137;

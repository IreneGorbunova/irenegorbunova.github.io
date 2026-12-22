/**
 * Nuclear reactions a + b → products for «Энергия ядерных реакций» (grade 11). Pure functions, no DOM; every rule stands here once.
 *
 *   energy of a reaction   Q = (Σm before − Σm after)·931,5 МэВ, m atomic masses in а.е.м. (the electrons cancel)
 *   threshold (b at rest)  E = |Q|·(m_a + m_b)/m_b for Q < 0; none for Q ≥ 0. The repulsion of the charges is not part of it.
 *   two products           non-relativistic; in the frame of the center of mass they leave at right angles to the beam. The center of mass moves
 *                          with V = √(2·m_a·E)/(m_a + m_b), so both products get V along the beam.
 *   no reaction            an elastic head-on collision: υ'_a = υ·(m_a − m_b)/(m_a + m_b), υ'_b = υ·2m_a/(m_a + m_b)
 *
 * Masses: AME2020 (M. Wang et al., Chinese Physics C 45, 030003, 2021, file mass_1.mas20.txt). Those that «Физика атомного ядра» has come from its
 * nuclides.ts, the others stand here. The page prints them with five decimals; Q of the printed masses can differ from the exact one in the
 * second decimal, `agreed` finds how many decimals both have in common.
 */
import { MASS as KNOWN, SYMBOLS, U_MEV } from '../fizika-atomnogo-yadra/nuclides';

export const MASS = {
	...KNOWN,
	'2H': 2.014102,
	'3H': 3.016049,
	'3He': 3.016029,
	'7Li': 7.016003,
	'13N': 13.005739,
	'14N': 14.003074,
	'16O': 15.9949146,
	'17O': 16.999132,
	'18O': 17.99916,
	'18F': 18.000937,
	'30P': 29.978313,
	'67Ga': 66.928202,
	'68Zn': 67.924844,
	'82Sr': 81.9184,
	'85Rb': 84.91179,
	'92Kr': 91.926173,
	'98Mo': 97.905404,
	'99Mo': 98.907707,
	'141Ba': 140.914404,
	'235U': 235.043928,
} as const;
export type Key = keyof typeof MASS;

/** The parts of a key: '27Al' → A 27, Z 13, Al; the neutron → 1, 0, n. */
export const partsOf = (k: Key) => {
	const X = k.replace(/\d+/, '');
	return { A: k === 'n' ? 1 : parseInt(k, 10), Z: SYMBOLS.indexOf(X), X };
};

/** Masses whose sixth decimal is a rounded 5: the seventh one decides how the fifth is printed. */
const FINER: Partial<Record<Key, number>> = { n: 1.0086649, '1H': 1.00782503 };
/** The mass as the page prints it, five decimals. */
export const printed = (k: Key) => +(FINER[k] ?? MASS[k]).toFixed(5);
const total = (keys: readonly Key[], m: (k: Key) => number) => keys.reduce((s, k) => s + m(k), 0);
export const sumPrinted = (keys: readonly Key[]) => +total(keys, printed).toFixed(5);

/** Energy of the reaction, МэВ: positive when it is released. */
export const energyOf = (before: readonly Key[], after: readonly Key[], m: (k: Key) => number = (k) => MASS[k]) => (total(before, m) - total(after, m)) * U_MEV;
/** Binding energy per nucleon, МэВ: Z hydrogen atoms and N neutrons against the atom. */
export const bindingPer = (k: Key) => {
	const { A, Z } = partsOf(k);
	return ((Z * MASS['1H'] + (A - Z) * MASS.n - MASS[k]) * U_MEV) / A;
};
/** The least kinetic energy (МэВ) of `a` that hits `b` at rest; 0 when the reaction releases energy. */
export const thresholdOf = (Q: number, a: Key, b: Key) => (Q < 0 ? (-Q * (MASS[a] + MASS[b])) / MASS[b] : 0);
/** The most decimals, at most two, with which both numbers print the same. */
export const agreed = (x: number, y: number) => [2, 1, 0].find((d) => x.toFixed(d) === y.toFixed(d)) ?? 0;

/** A product: its key, kinetic energy (МэВ) and direction (rad from the beam, positive upward). */
export interface Flying {
	key: Key;
	e: number;
	dir: number;
}
/** Speed in √(МэВ/а.е.м.): the same unit for all, so arrows can be compared. */
export const speedOf = (e: number, k: Key) => Math.sqrt((2 * e) / MASS[k]);

/** Two products of a (energy E) + b at rest: the first leaves upward, the second downward. Their energies add up to E + Q. */
export const twoProducts = (E: number, Q: number, a: Key, b: Key, first: Key, second: Key): [Flying, Flying] => {
	const [m1, m2] = [MASS[first], MASS[second]];
	const V = Math.sqrt(2 * MASS[a] * E) / (MASS[a] + MASS[b]);
	const inner = Math.max(0, E + Q - ((m1 + m2) * V * V) / 2); // the energy of the motion relative to the center of mass
	const fly = (key: Key, m: number, other: number, up: number): Flying => {
		const w = Math.sqrt((2 * inner * other) / (m * (m1 + m2)));
		return { key, e: (m * (V * V + w * w)) / 2, dir: up * Math.atan2(w, V) };
	};
	return [fly(first, m1, m2, 1), fly(second, m2, m1, -1)];
};

/** Energy of a neutron of fission on the average, МэВ. */
const FISSION_NEUTRON = 2;
/** Fission: two fragments fly apart in opposite directions, their energies in inverse proportion to the masses; the neutrons get 2 МэВ each and fly `around` the axis (rad). */
export const fragments = (E: number, Q: number, heavy: Key, light: Key, neutrons: number, axis = 1.15, around = [-1.3, 1.05, 2]): Flying[] => {
	const rest = E + Q - neutrons * FISSION_NEUTRON;
	const m = MASS[heavy] + MASS[light];
	return [
		{ key: heavy, e: (rest * MASS[light]) / m, dir: axis - Math.PI },
		{ key: light, e: (rest * MASS[heavy]) / m, dir: axis },
		...Array.from({ length: neutrons }, (_, i): Flying => ({ key: 'n', e: FISSION_NEUTRON, dir: axis + around[i] })),
	];
};

/** a + b at rest in a head-on collision without a reaction: speeds along the beam in parts of the speed of `a`. */
export const elastic = (a: Key, b: Key) => ({ a: (MASS[a] - MASS[b]) / (MASS[a] + MASS[b]), b: (2 * MASS[a]) / (MASS[a] + MASS[b]) });

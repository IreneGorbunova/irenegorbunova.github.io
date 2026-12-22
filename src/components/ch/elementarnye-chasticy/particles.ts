/**
 * The table of particles for «Элементарные частицы» (grade 11): charge, rest energy, quark content. Pure data and functions, no DOM.
 *
 * Origin of the numbers: Particle Data Group, S. Navas et al., Phys. Rev. D 110, 030001 (2024), file mass_width_2024.txt and the summary
 * tables. Rest energies mc² in МэВ. Lifetimes in с: τ(n) = 878,4; τ(π±) = 2,6033·10⁻⁸; τ(π⁰) = 8,43·10⁻¹⁷; Δ(1232): ħ/Γ = 6,582·10⁻²² МэВ·с /
 * 117 МэВ = 5,6·10⁻²⁴. Electric charges are whole numbers of e/3, so that sums of quark charges stay exact.
 */

/** Rest energies, МэВ. */
export const MC2 = {
	e: 0.51099895,
	mu: 105.6583755,
	tau: 1776.93,
	p: 938.27208816,
	n: 939.5654205,
	pi: 139.57039,
	pi0: 134.9768,
	delta: 1232,
	u: 2.16,
	d: 4.7,
	s: 93.5,
	c: 1273,
	b: 4183,
	t: 172570,
	W: 80369,
	Z: 91188,
	H: 125200,
} as const;

/** Momentum times c (МэВ) of a particle with the kinetic energy Ek and the rest energy m (МэВ): pc = √(E_k² + 2·E_k·mc²). */
export const pcOf = (Ek: number, m: number) => Math.sqrt(Ek * Ek + 2 * Ek * m);

// ---------------------------------------------------------------- quarks and the hadrons made of them

/** The quarks of the model; a capital letter is the antiquark. */
export type Quark = 'u' | 'd' | 'U' | 'D';
/** Electric charge in units of e/3. */
export const Q3: Record<Quark, number> = { u: 2, d: -1, U: -2, D: 1 };
export const isAnti = (q: Quark) => q === 'U' || q === 'D';
export const chargeSum = (set: Quark[]) => set.reduce((s, q) => s + Q3[q], 0);

export type HadronId = 'p' | 'n' | 'dpp' | 'dm' | 'pip' | 'pim' | 'pi0' | 'ap' | 'an' | 'adpp' | 'adm';
export interface Hadron {
	id: HadronId;
	name: string;
	/** The letter with its charge; `bar` puts a tilde over it. */
	sym: string;
	sup?: string;
	bar?: boolean;
	mc2: number; // МэВ
	life: string;
	sets: string[]; // quarks in the order u d U D
}
const FREE_N = 'около 15 мин вне ядра';
const DELTA_LIFE = '6·10⁻²⁴ с';
const PI_LIFE = '2,6·10⁻⁸ с';
export const HADRONS: Hadron[] = [
	{ id: 'p', name: 'протон', sym: 'p', mc2: MC2.p, life: 'распад не обнаружен', sets: ['uud'] },
	{ id: 'n', name: 'нейтрон', sym: 'n', mc2: MC2.n, life: FREE_N, sets: ['udd'] },
	{ id: 'dpp', name: 'дельта-частица', sym: 'Δ', sup: '++', mc2: MC2.delta, life: DELTA_LIFE, sets: ['uuu'] },
	{ id: 'dm', name: 'дельта-частица', sym: 'Δ', sup: '−', mc2: MC2.delta, life: DELTA_LIFE, sets: ['ddd'] },
	{ id: 'pip', name: 'пи-мезон', sym: 'π', sup: '+', mc2: MC2.pi, life: PI_LIFE, sets: ['uD'] },
	{ id: 'pim', name: 'пи-мезон', sym: 'π', sup: '−', mc2: MC2.pi, life: PI_LIFE, sets: ['dU'] },
	{ id: 'pi0', name: 'пи-мезон', sym: 'π', sup: '0', mc2: MC2.pi0, life: '8·10⁻¹⁷ с', sets: ['uU', 'dD'] },
	{ id: 'ap', name: 'антипротон', sym: 'p', bar: true, mc2: MC2.p, life: 'как у протона', sets: ['UUD'] },
	{ id: 'an', name: 'антинейтрон', sym: 'n', bar: true, mc2: MC2.n, life: 'как у нейтрона', sets: ['UDD'] },
	{ id: 'adpp', name: 'анти-дельта', sym: 'Δ', sup: '−−', bar: true, mc2: MC2.delta, life: DELTA_LIFE, sets: ['UUU'] },
	{ id: 'adm', name: 'анти-дельта', sym: 'Δ', sup: '+', bar: true, mc2: MC2.delta, life: DELTA_LIFE, sets: ['DDD'] },
];
const ORDER = 'udUD';
const keyOf = (set: Quark[]) => [...set].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b)).join('');

/** What a set of one to three quarks is: a hadron, or the reason why there is no such particle. */
export type Verdict = { hadron: Hadron } | { why: 'empty' | 'single' | 'fraction' };
export const classify = (set: Quark[]): Verdict => {
	if (!set.length) return { why: 'empty' };
	const key = keyOf(set);
	const hadron = HADRONS.find((h) => h.sets.includes(key));
	if (hadron) return { hadron };
	if (set.length === 1) return { why: 'single' };
	// with three places every other set has a number of quarks minus antiquarks that 3 does not divide, so its charge is a fraction
	if (chargeSum(set) % 3 === 0) throw new Error(`no hadron for the whole charge of ${key}`);
	return { why: 'fraction' };
};

/** A charge given in e/3: 3 → «+1», −1 → «−1/3», 0 → «0». */
export const chargeText = (q3: number) => {
	const a = Math.abs(q3);
	return `${q3 > 0 ? '+' : q3 < 0 ? '−' : ''}${a % 3 ? `${a}/3` : a / 3}`;
};
/** The charges of the set as a sum: «+2/3 + 2/3 − 1/3 = +1»; one quark gives its charge alone. */
export const sumText = (set: Quark[]) => {
	if (set.length < 2) return chargeText(chargeSum(set));
	const terms = set.map((q, i) => (i ? `${Q3[q] > 0 ? '+' : '−'} ${Math.abs(Q3[q])}/3` : chargeText(Q3[q])));
	return `${terms.join(' ')} = ${chargeText(chargeSum(set))}`;
};

// ---------------------------------------------------------------- the Standard Model

export interface Cell {
	sym: string;
	sub?: string;
	sup?: string;
	name: string;
	mc2: string;
	/** Atoms are built from u, d and e. */
	atom?: boolean;
	kind: 'quark' | 'lepton' | 'carrier' | 'higgs';
}
/** Rows of the particles of matter by charge, three generations in each; rest energies rounded from MC2. */
export const MATTER: { charge: string; cells: Cell[] }[] = [
	{
		charge: '+2/3',
		cells: [
			{ sym: 'u', name: 'верхний', mc2: '2,2 МэВ', atom: true, kind: 'quark' },
			{ sym: 'c', name: 'очарованный', mc2: '1,27 ГэВ', kind: 'quark' },
			{ sym: 't', name: 'истинный', mc2: '173 ГэВ', kind: 'quark' },
		],
	},
	{
		charge: '−1/3',
		cells: [
			{ sym: 'd', name: 'нижний', mc2: '4,7 МэВ', atom: true, kind: 'quark' },
			{ sym: 's', name: 'странный', mc2: '94 МэВ', kind: 'quark' },
			{ sym: 'b', name: 'прелестный', mc2: '4,18 ГэВ', kind: 'quark' },
		],
	},
	{
		charge: '−1',
		cells: [
			{ sym: 'e', name: 'электрон', mc2: '0,511 МэВ', atom: true, kind: 'lepton' },
			{ sym: 'μ', name: 'мюон', mc2: '106 МэВ', kind: 'lepton' },
			{ sym: 'τ', name: 'тау-лептон', mc2: '1,78 ГэВ', kind: 'lepton' },
		],
	},
	{
		charge: '0',
		cells: [
			{ sym: 'ν', sub: 'e', name: 'электронное нейтрино', mc2: 'меньше 1 эВ', kind: 'lepton' },
			{ sym: 'ν', sub: 'μ', name: 'мюонное нейтрино', mc2: 'меньше 1 эВ', kind: 'lepton' },
			{ sym: 'ν', sub: 'τ', name: 'тау-нейтрино', mc2: 'меньше 1 эВ', kind: 'lepton' },
		],
	},
];
export const CARRIERS: Cell[] = [
	{ sym: 'g', name: 'глюон', mc2: '0', kind: 'carrier' },
	{ sym: 'γ', name: 'фотон', mc2: '0', kind: 'carrier' },
	{ sym: 'Z', sup: '0', name: 'Z-бозон', mc2: '91,2 ГэВ', kind: 'carrier' },
	{ sym: 'W', sup: '±', name: 'W-бозоны', mc2: '80,4 ГэВ', kind: 'carrier' },
];
export const HIGGS: Cell = { sym: 'H', name: 'бозон Хиггса', mc2: '125 ГэВ', kind: 'higgs' };

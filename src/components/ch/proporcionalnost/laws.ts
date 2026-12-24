/**
 * The five experiments of ConstLab and the five combinations of x and y that it computes: exactly one of them stays the same in each experiment.
 * The laws are those of the textbook with round constants: F = 2 Н/см · x, pV = 120 кПа·л, s = gt²/2 with g = 10 м/с², T = 2π√(l/g) with g = 9,8 м/с²,
 * F = kq²/r² for two charges of 40 нКл (144 мН at 1 см).
 */
import type { PlaneSpec } from '../../math/plane';

export type Kind = 'spring' | 'gas' | 'fall' | 'pendulum' | 'charges';
export interface Experiment {
	kind: Kind;
	button: string;
	spec: PlaneSpec;
	/** the four values of x that are measured */
	at: number[];
	law: (x: number) => number;
	/** the names of x and y for a screen reader and for the task above the table */
	names: [string, string];
	/** the index in COMBOS of the row that stays the same, and what it means */
	same: number;
	result: string;
}
const box: PlaneSpec['box'] = [156, 34, 164, 178];
const i = (s: string) => `<i>${s}</i>`;
export const EXPERIMENTS: Experiment[] = [
	{
		kind: 'spring',
		button: 'Пружина',
		spec: { box, x: { max: 5, step: 1, letter: 'x', unit: 'см' }, y: { max: 10, step: 2, letter: 'F', unit: 'Н' } },
		at: [1, 2, 3, 4],
		law: (x) => 2 * x,
		names: ['удлинение пружины', 'сила'],
		same: 0,
		result: `Не меняется отношение: <span class="nw">${i('F')} = 2${i('x')}</span>. Удлинение вдвое больше — и сила вдвое больше.`,
	},
	{
		kind: 'gas',
		button: 'Газ',
		spec: { box, x: { max: 6, step: 1, letter: 'V', unit: 'л' }, y: { max: 140, step: 20, every: 2, letter: 'p', unit: 'кПа' } },
		at: [1, 2, 3, 4],
		law: (V) => 120 / V,
		names: ['объём газа', 'давление'],
		same: 1,
		result: `Температура и произведение не меняются: <span class="nw">${i('p')} = 120/${i('V')}</span>. Объём вдвое больше — давление вдвое меньше.`,
	},
	{
		kind: 'fall',
		button: 'Падение',
		spec: { box, x: { max: 5, step: 1, letter: 't', unit: 'с' }, y: { max: 100, step: 20, letter: 's', unit: 'м' } },
		at: [1, 2, 3, 4],
		law: (t) => 5 * t * t,
		names: ['время падения', 'путь'],
		same: 2,
		result: `Не меняется отношение к квадрату: <span class="nw">${i('s')} = 5${i('t')}²</span>. Время вдвое больше — путь в 4 раза больше.`,
	},
	{
		kind: 'charges',
		button: 'Заряды',
		spec: { box, x: { max: 6, step: 1, letter: 'r', unit: 'см' }, y: { max: 160, step: 20, every: 2, letter: 'F', unit: 'мН' } },
		at: [1, 2, 3, 4],
		law: (r) => 144 / (r * r),
		names: ['расстояние между шариками', 'сила отталкивания'],
		same: 3,
		result: `Не меняется произведение с квадратом: <span class="nw">${i('F')} = 144/${i('r')}²</span>. Расстояние вдвое больше — сила в 4 раза меньше.`,
	},
	{
		kind: 'pendulum',
		button: 'Маятник',
		spec: { box, x: { max: 5, step: 1, letter: 'l', unit: 'м' }, y: { max: 5, step: 1, letter: 'T', unit: 'с' } },
		at: [1, 2, 3, 4],
		law: (l) => 2 * Math.PI * Math.sqrt(l / 9.8),
		names: ['длина нити', 'период'],
		same: 4,
		result: `Не меняется отношение квадрата к длине: <span class="nw">${i('T')}² = 4,03${i('l')}</span>. Нить в 4 раза длиннее — период вдвое больше.`,
	},
];

export interface Combo {
	tex: (x: string, y: string) => string;
	of: (x: number, y: number) => number;
}
export const COMBOS: Combo[] = [
	{ tex: (x, y) => `${y} : ${x}`, of: (x, y) => y / x },
	{ tex: (x, y) => `${y} \\cdot ${x}`, of: (x, y) => y * x },
	{ tex: (x, y) => `${y} : ${x}^2`, of: (x, y) => y / (x * x) },
	{ tex: (x, y) => `${y} \\cdot ${x}^2`, of: (x, y) => y * x * x },
	{ tex: (x, y) => `${y}^2 : ${x}`, of: (x, y) => (y * y) / x },
];

/** Three significant digits, whole numbers from 100 on; a space between the thousands from 10 000 on. */
export const short = (v: number): string => {
	const digits = Math.max(0, 2 - Math.floor(Math.log10(Math.abs(v) + 1e-12)));
	const s = String(Number(v.toFixed(Math.min(digits, 3)))).replace('.', ',');
	return v >= 10000 ? s.replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') : s;
};

/** The quantities of TangentLab: the law, its derivative, the axes of both graphs, and what the derivative means. */
import type { PlaneSpec } from '../../math/plane';

export interface TangentCase {
	button: string;
	up: PlaneSpec;
	down: PlaneSpec;
	/** the moment at the start */
	from: number;
	f: (t: number) => number;
	d: (t: number) => number;
	/** the quantity and its derivative in TeX */
	tex: string;
	dtex: string;
	/** «Производная заряда — это …» */
	meaning: string;
}
const boxUp: PlaneSpec['box'] = [44, 30, 268, 138];
const boxDown: PlaneSpec['box'] = [44, 214, 268, 118];
const seconds = { max: 10, step: 1, every: 2, letter: 't', unit: 'с' };
const ms = { max: 8, step: 1, every: 2, letter: 't', unit: 'мс' };

/** A magnet carried through a coil from 1 с to 9 с: a smooth hill, 8 мВб at 5 с. */
const s = (t: number) => Math.min(1, Math.max(-1, (t - 5) / 4));
/** A ball of 0,2 кг meets a wall with 10 м/с and leaves with 10 м/с: 6 мс of contact, the force is a parabola with its top of 1 кН at 4 мс. */
const u = (t: number) => Math.min(3, Math.max(-3, t - 4));

export const CASES: TangentCase[] = [
	{
		button: 'Заряд',
		up: { box: boxUp, x: seconds, y: { max: 7, step: 1, every: 2, letter: 'q', unit: 'мКл' } },
		down: { box: boxDown, x: seconds, y: { max: 3.5, step: 0.5, every: 2, letter: 'q′', unit: 'мКл/с' } },
		from: 1,
		f: (t) => 6 * (1 - Math.exp(-t / 2)),
		d: (t) => 3 * Math.exp(-t / 2),
		tex: 'q',
		dtex: "q'",
		meaning: 'Конденсатор заряжается. Производная заряда — сила тока: 1&nbsp;мКл/с&nbsp;=&nbsp;1&nbsp;мА.',
	},
	{
		button: 'Магнитный поток',
		up: { box: boxUp, x: seconds, y: { max: 10, step: 1, every: 2, letter: 'Φ', unit: 'мВб' } },
		down: { box: boxDown, foot: true, x: seconds, y: { min: -4, max: 4, step: 1, every: 2, letter: 'Φ′', unit: 'мВб/с' } },
		from: 2,
		f: (t) => 8 * (1 - s(t) ** 2) ** 2,
		d: (t) => -8 * s(t) * (1 - s(t) ** 2),
		tex: '\\Phi',
		dtex: "\\Phi'",
		meaning: 'Магнит проносят через катушку. ЭДС индукции в витке — производная потока с обратным знаком.',
	},
	{
		button: 'Импульс мяча',
		up: { box: boxUp, foot: true, x: ms, y: { min: -3, max: 3, step: 1, letter: 'p', sub: 'x', unit: 'кг·м/с' } },
		down: { box: boxDown, x: ms, y: { max: 1.2, step: 0.2, every: 2, letter: 'p′', sub: 'x', unit: 'кН' } },
		from: 2,
		f: (t) => u(t) - u(t) ** 3 / 27,
		d: (t) => 1 - u(t) ** 2 / 9,
		tex: 'p_x',
		dtex: "p_x'",
		meaning: 'Мяч ударяется о стенку и отскакивает. Производная импульса — сила, с которой стенка действует на мяч: 1&nbsp;кг·м/с за 1&nbsp;мс&nbsp;= 1&nbsp;кН.',
	},
];

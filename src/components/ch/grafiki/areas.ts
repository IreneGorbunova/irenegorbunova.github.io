/** The graphs of AreaLab: their axes, the first places of the four corners, the parts of the area and what the whole area means. */
import { num, type PlaneSpec, type Pt } from '../../math/plane';

export interface AreaCase {
	button: string;
	spec: PlaneSpec;
	from: [Pt, Pt, Pt, Pt];
	/** the last line of the calculation, in TeX, from the area with its sign and without it */
	result: (sum: number, abs: number) => string;
	meaning: (sum: number, abs: number) => string;
}
const box: PlaneSpec['box'] = [44, 32, 268, 204];
/** one cell more than the graph is long: the last corner stays clear of the name of the axis */
const t = { max: 11, step: 1, every: 2, letter: 't', unit: 'с' };
const n = (v: number) => num(v, 2).replace(',', '{,}').replace('−', '-');
const below = (sum: number, abs: number) => abs - Math.abs(sum) > 1e-9 || sum < -1e-9;

export const AREAS: AreaCase[] = [
	{
		button: 'Скорость',
		spec: { box, x: t, y: { min: -4, max: 8, step: 1, every: 2, letter: 'υ', sub: 'x', unit: 'м/с' } },
		from: [[0, 0], [3, 6], [7, 6], [10, 0]],
		result: (s, l) => `s_x = ${n(s)}~\\text{м},\\quad \\text{путь}~l = ${n(l)}~\\text{м}`,
		meaning: (s, l) =>
			below(s, l)
				? 'Площадь под осью вошла с минусом: тело двигалось против оси. Для пути <i>l</i> все площади складывают с плюсом.'
				: 'Площадь — проекция перемещения <i>s<sub>x</sub></i>. Тело двигалось в одну сторону, поэтому путь <i>l</i> такой же.',
	},
	{
		button: 'Сила',
		spec: { box, x: { max: 11, step: 1, every: 2, letter: 'x', unit: 'м' }, y: { min: -20, max: 40, step: 5, every: 2, letter: 'F', sub: 'x', unit: 'Н' } },
		from: [[0, 30], [4, 30], [7, 10], [10, 10]],
		result: (s) => `A = ${n(s)}~\\text{Н·м} = ${n(s)}~\\text{Дж}`,
		meaning: (s, l) =>
			below(s, l) ? 'Площадь под осью вошла с минусом: там сила направлена против движения, её работа отрицательна.' : 'Площадь — работа силы <i>A</i>: ньютон, умноженный на метр, — это джоуль.',
	},
	{
		button: 'Ток',
		spec: { box, x: t, y: { max: 2, step: 0.25, every: 2, letter: 'I', unit: 'А' } },
		from: [[0, 0], [2, 1.5], [6, 1.5], [10, 0.5]],
		result: (s) => `q = ${n(s)}~\\text{А·с} = ${n(s)}~\\text{Кл}`,
		meaning: () => 'Площадь — заряд <i>q</i>, который прошёл по проводнику: ампер, умноженный на секунду, — это кулон.',
	},
	{
		button: 'Удар',
		spec: { box, x: { max: 11, step: 1, every: 2, letter: 't', unit: 'мс' }, y: { max: 800, step: 100, every: 2, letter: 'F', unit: 'Н' } },
		from: [[0, 0], [4, 600], [6, 600], [10, 0]],
		result: (s) => `S = ${n(s)}~\\text{Н·мс} = ${num(s / 1000, 3).replace(',', '{,}')}~\\text{Н·с}`,
		meaning: () => 'Площадь — импульс силы: на столько изменился импульс мяча. Время здесь в миллисекундах: 1&nbsp;Н·мс = 0,001&nbsp;Н·с.',
	},
	{
		button: 'Газ',
		spec: { box, x: { max: 11, step: 1, every: 2, letter: 'V', unit: 'л' }, y: { max: 200, step: 25, every: 2, letter: 'p', unit: 'кПа' } },
		from: [[2, 150], [4, 150], [6, 100], [10, 50]],
		result: (s) => `A' = ${n(s)}~\\text{кПа·л} = ${n(s)}~\\text{Дж}`,
		meaning: () => 'Площадь — работа газа <i>A</i>′ при расширении: 1&nbsp;кПа·л = 1000&nbsp;Па · 0,001&nbsp;м³ = 1&nbsp;Дж.',
	},
];

export interface Strip {
	/** the rectangle and the triangle (or two triangles, when the line crosses the axis) with their signs, in TeX */
	parts: string;
	/** the area with its sign, and without it */
	sum: number;
	abs: number;
	/** the polygons above and below the axis */
	up: Pt[] | null;
	down: Pt[] | null;
}
const SMALL = 1e-9;
const triangle = (w: number, h: number) => `\\tfrac12 \\cdot ${n(w)} \\cdot ${n(h)}`;

/** The figure between one straight piece of the line and the axis, cut into a rectangle and a triangle. */
export const stripOf = (a: Pt, b: Pt): Strip => {
	const w = b[0] - a[0];
	if (a[1] * b[1] < -SMALL) {
		const cross = (w * Math.abs(a[1])) / (Math.abs(a[1]) + Math.abs(b[1]));
		const sizes = [(cross * Math.abs(a[1])) / 2, ((w - cross) * Math.abs(b[1])) / 2];
		const texts = [triangle(cross, Math.abs(a[1])), triangle(w - cross, Math.abs(b[1]))];
		const zero: Pt = [a[0] + cross, 0];
		const falls = a[1] > 0;
		const [first, second] = [[a, zero], [zero, b]] as Pt[][];
		return {
			parts: falls ? `${texts[0]} - ${texts[1]}` : `-${texts[0]} + ${texts[1]}`,
			sum: falls ? sizes[0] - sizes[1] : sizes[1] - sizes[0],
			abs: sizes[0] + sizes[1],
			up: falls ? first : second,
			down: falls ? second : first,
		};
	}
	const negative = a[1] + b[1] < 0;
	const [low, high] = [Math.abs(a[1]), Math.abs(b[1])].sort((p, q) => p - q);
	const abs = (w * (low + high)) / 2;
	const texts = [low > SMALL && `${n(w)} \\cdot ${n(low)}`, high - low > SMALL && triangle(w, high - low)].filter(Boolean);
	return {
		parts: texts.length ? `${negative ? '-' : ''}${texts.join(negative ? ' - ' : ' + ')}` : '0',
		sum: negative ? -abs : abs,
		abs,
		up: negative || abs < SMALL ? null : [a, b],
		down: negative ? [a, b] : null,
	};
};
/** «S_1 = 2 · 2 + ½ · 2 · 4 = 8»; an area that the two digits do not hold exactly gets «≈». */
export const stripTex = (s: Strip, i: number): string => {
	const exact = Math.abs(s.sum * 100 - Math.round(s.sum * 100)) < 1e-6;
	return `S_${i + 1} = ${s.parts}${s.parts === '0' ? '' : ` ${exact ? '=' : '\\approx'} ${n(s.sum)}`}`;
};

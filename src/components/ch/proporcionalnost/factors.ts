/**
 * «Во сколько раз изменится»: a formula as a product of powers. If a quantity q with the power n becomes f times larger, the result becomes fⁿ times
 * larger; the factors of all quantities are multiplied. Everything here is exact: factors are fractions, a root is kept as the power 1/2 of a fraction.
 */
export interface Fraction {
	n: number;
	d: number;
}
export interface Quantity {
	/** TeX and plain text of the letter with its index */
	tex: string;
	letter: string;
	sub?: string;
	name: string;
	/** 1, 2 in the numerator, −1, −2 in the denominator, ±1/2 under a root */
	power: number;
}
export interface Law {
	button: string;
	/** the result: its letter with an index, its name */
	head: string;
	headSub?: string;
	name: string;
	tex: string;
	quantities: Quantity[];
}

export const CHOICES: Fraction[] = [{ n: 1, d: 3 }, { n: 1, d: 2 }, { n: 1, d: 1 }, { n: 2, d: 1 }, { n: 3, d: 1 }];

export const LAWS: Law[] = [
	{
		button: 'Тяготение',
		head: 'F',
		name: 'Сила',
		tex: 'F = G\\dfrac{m_1 m_2}{r^2}',
		quantities: [
			{ tex: 'm_1', letter: 'm', sub: '1', name: 'масса первого тела', power: 1 },
			{ tex: 'm_2', letter: 'm', sub: '2', name: 'масса второго тела', power: 1 },
			{ tex: 'r', letter: 'r', name: 'расстояние между телами', power: -2 },
		],
	},
	{
		button: 'Движение',
		head: 'E',
		headSub: 'к',
		name: 'Энергия',
		tex: 'E_{\\text{к}} = \\dfrac{m\\upsilon^2}{2}',
		quantities: [
			{ tex: 'm', letter: 'm', name: 'масса тела', power: 1 },
			{ tex: '\\upsilon', letter: 'υ', name: 'скорость тела', power: 2 },
		],
	},
	{
		button: 'Провод',
		head: 'R',
		name: 'Сопротивление',
		tex: 'R = \\dfrac{\\rho l}{S}',
		quantities: [
			{ tex: 'l', letter: 'l', name: 'длина провода', power: 1 },
			{ tex: 'S', letter: 'S', name: 'площадь сечения провода', power: -1 },
		],
	},
	{
		button: 'Нагреватель',
		head: 'P',
		name: 'Мощность',
		tex: 'P = \\dfrac{U^2}{R}',
		quantities: [
			{ tex: 'U', letter: 'U', name: 'напряжение', power: 2 },
			{ tex: 'R', letter: 'R', name: 'сопротивление', power: -1 },
		],
	},
	{
		button: 'Маятник',
		head: 'T',
		name: 'Период',
		tex: 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}',
		quantities: [
			{ tex: 'l', letter: 'l', name: 'длина нити', power: 0.5 },
			{ tex: 'g', letter: 'g', name: 'ускорение свободного падения', power: -0.5 },
		],
	},
];

const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const reduce = ({ n, d }: Fraction): Fraction => ({ n: n / gcd(n, d), d: d / gcd(n, d) });

/** The product of all factors with their powers; under a root (powers ±1/2) the fraction under the root. */
export const total = (law: Law, f: Fraction[]): { under: Fraction; root: boolean; value: number } => {
	const root = law.quantities.some((q) => Math.abs(q.power) === 0.5);
	const under = law.quantities.reduce<Fraction>(
		(all, q, i) => {
			const times = Math.abs(q.power) * (root ? 2 : 1);
			const [n, d] = q.power > 0 ? [f[i].n, f[i].d] : [f[i].d, f[i].n];
			return reduce({ n: all.n * n ** times, d: all.d * d ** times });
		},
		{ n: 1, d: 1 },
	);
	const v = under.n / under.d;
	return { under, root, value: root ? Math.sqrt(v) : v };
};

const frac = ({ n, d }: Fraction) => (d === 1 ? String(n) : `\\tfrac{${n}}{${d}}`);
/** The factors put in place of the letters: «\frac{2 \cdot 1}{3^2} = \frac{2}{9}». */
export const ratioTex = (law: Law, f: Fraction[]): string => {
	const part = (sign: number) =>
		law.quantities
			.map((q, i) => ({ q, v: f[i] }))
			.filter(({ q }) => Math.sign(q.power) === sign)
			.map(({ q, v }) => {
				const t = `\\gold{${frac(v)}}`;
				return Math.abs(q.power) === 2 ? (v.d === 1 ? `${t}^2` : `\\left(${t}\\right)^2`) : t;
			})
			.join(' \\cdot ');
	const top = part(1);
	const bottom = part(-1);
	const { under, root, value } = total(law, f);
	const inside = bottom ? `\\dfrac{${top}}{${bottom}}` : top;
	const plain = under.d === 1 ? String(under.n) : `\\dfrac{${under.n}}{${under.d}}`;
	if (!root) return `${inside} = ${plain}`;
	const exact = Number.isInteger(Math.sqrt(under.n)) && Number.isInteger(Math.sqrt(under.d));
	const [rn, rd] = [Math.sqrt(under.n), Math.sqrt(under.d)];
	return `\\sqrt{${inside}} ${exact ? `= ${rd === 1 ? rn : `\\dfrac{${rn}}{${rd}}`}` : `\\approx ${value.toFixed(2).replace('.', '{,}')}`}`;
};

/** «увеличится в 4,5 раза»; 5 and more whole times are «раз». */
export const inWords = (value: number): string => {
	if (Math.abs(value - 1) < 1e-9) return 'не изменится';
	const times = value > 1 ? value : 1 / value;
	const s = String(Number(times.toFixed(2))).replace('.', ',');
	const [last, tens] = [times % 10, times % 100];
	const word = !Number.isInteger(Number(times.toFixed(2))) || (last >= 2 && last <= 4 && !(tens >= 12 && tens <= 14)) ? 'раза' : 'раз';
	return `${value > 1 ? 'увеличится' : 'уменьшится'} в\u00a0${s}\u00a0${word}`;
};

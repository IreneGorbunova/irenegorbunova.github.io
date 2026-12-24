/**
 * The numbers of CommaLab.astro. A number is a strip of ten digits, a comma after the first `comma` of them and a power of ten: value = strip · 10^exp.
 * The comma moves, the exponent answers, the value stays.
 */
export interface CommaCase {
	button: string;
	/** the letter of the quantity */
	letter: string;
	digits: string;
	comma: number;
	exp: number;
	unit: string;
	/** the root of the quantity and its unit («root» mode) */
	root?: { letter: string; unit: string };
}
export const STANDARD: CommaCase[] = [
	{ button: 'До Луны', letter: 's', digits: '0384000000', comma: 10, exp: 0, unit: 'м' },
	{ button: 'Волна света', letter: 'λ', digits: '0000000550', comma: 1, exp: 0, unit: 'м' },
	{ button: 'Конденсатор', letter: 'C', digits: '0000470000', comma: 6, exp: -6, unit: 'Ф' },
	{ button: 'Заряд электрона', letter: 'e', digits: '0000160000', comma: 4, exp: -18, unit: 'Кл' },
];
export const ROOTS: CommaCase[] = [
	{ button: 'Квадратное поле', letter: 'S', digits: '0000250000', comma: 5, exp: 5, unit: 'м²', root: { letter: 'a', unit: 'м' } },
	{ button: 'Скорость спутника', letter: 'υ²', digits: '0000640000', comma: 5, exp: 7, unit: 'м²/с²', root: { letter: 'υ', unit: 'м/с' } },
	{ button: 'Грань кристалла', letter: 'S', digits: '0000900000', comma: 5, exp: -7, unit: 'м²', root: { letter: 'a', unit: 'м' } },
];

/** The factor before the power, with the comma after the first `at` digits: «384», «3,84», «0,000 000 55». */
export const factor = (c: CommaCase, at: number): string => {
	const whole = c.digits.slice(0, at).replace(/^0+(?=\d)/, '');
	const part = c.digits.slice(at).replace(/0+$/, '');
	const groups = part.length > 4 ? part.replace(/(\d{3})(?=\d)/g, '$1 ') : part;
	return (whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, ' ') : whole) + (part && `,${groups}`);
};
export const valueOf = (shown: string): number => Number(shown.replace(/ /g, '').replace(',', '.'));
export const exponent = (c: CommaCase, at: number): number => c.exp + c.comma - at;
export const isStandard = (c: CommaCase, at: number): boolean => {
	const a = valueOf(factor(c, at));
	return a >= 1 && a < 10;
};
/** The square root of the factor: exact when it is short, else two significant figures. */
export const rootOf = (c: CommaCase, at: number): { text: string; exact: boolean } => {
	const r = Math.sqrt(valueOf(factor(c, at)));
	const short = Number(r.toPrecision(2));
	return { text: String(short).replace('.', ','), exact: Math.abs(r - short) < 1e-9 };
};
/** 1 знак, 2 знака, 5 знаков */
export const places = (n: number): string => `${n} ${n === 1 ? 'знак' : n < 5 ? 'знака' : 'знаков'}`;

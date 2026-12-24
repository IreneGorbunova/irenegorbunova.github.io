/** The prefixes of the International System and decimal numbers as text, for PrefixLab.astro and PrefixTable.astro. */
export interface Prefix {
	symbol: string;
	name: string;
	/** the prefix multiplies the unit by 10^exp */
	exp: number;
	example: string;
}
export const PREFIXES: Prefix[] = [
	{ symbol: 'Т', name: 'тера', exp: 12, example: 'диск на 1&nbsp;ТБ' },
	{ symbol: 'Г', name: 'гига', exp: 9, example: 'частота процессора 3&nbsp;ГГц' },
	{ symbol: 'М', name: 'мега', exp: 6, example: 'мощность ветряка 3&nbsp;МВт' },
	{ symbol: 'к', name: 'кило', exp: 3, example: 'мощность чайника 2&nbsp;кВт' },
	{ symbol: 'г', name: 'гекто', exp: 2, example: 'давление воздуха 1013&nbsp;гПа' },
	{ symbol: 'д', name: 'деци', exp: -1, example: 'ширина ладони около 1&nbsp;дм' },
	{ symbol: 'с', name: 'санти', exp: -2, example: 'длина карандаша 18&nbsp;см' },
	{ symbol: 'м', name: 'милли', exp: -3, example: 'ток светодиода 20&nbsp;мА' },
	{ symbol: 'мк', name: 'микро', exp: -6, example: 'толщина волоса 70&nbsp;мкм' },
	{ symbol: 'н', name: 'нано', exp: -9, example: 'длина волны зелёного света 530&nbsp;нм' },
	{ symbol: 'п', name: 'пико', exp: -12, example: 'ёмкость конденсатора 100&nbsp;пФ' },
];
export const NO_PREFIX: Prefix = { symbol: '', name: 'без приставки', exp: 0, example: '' };
/** The stations of the model, a factor of 1000 apart, from the smallest. */
export const STATIONS: Prefix[] = [...PREFIXES.filter((p) => p.exp % 3 === 0), NO_PREFIX].sort((a, b) => a.exp - b.exp);

/** A quantity digits · 10^exp in the unit without a prefix: 32 · 10⁻⁷ Кл. */
export interface Quantity {
	button: string;
	letter: string;
	title: string;
	digits: number;
	exp: number;
	unit: string;
}
export const QUANTITIES: Quantity[] = [
	{ button: 'Заряд', letter: 'q', title: 'Заряд шарика', digits: 32, exp: -7, unit: 'Кл' },
	{ button: 'Частота', letter: 'ν', title: 'Частота радиостанции', digits: 1017, exp: 5, unit: 'Гц' },
	{ button: 'Ёмкость', letter: 'C', title: 'Ёмкость конденсатора', digits: 47, exp: -6, unit: 'Ф' },
	{ button: 'Энергия', letter: 'Q', title: 'Сгорел 1 кг бензина', digits: 46, exp: 6, unit: 'Дж' },
];

/** digits · 10^exp written out, «101 700 000» or «0,000 003 2», by moving the comma along the digits. */
export const plain = (digits: number, exp: number): string => {
	const s = String(digits);
	const at = s.length + exp; // figures before the comma
	const whole = at > 0 ? s.slice(0, at).padEnd(at, '0') : '0';
	const part = (at > 0 ? s.slice(at) : '0'.repeat(-at) + s).replace(/0+$/, '');
	const left = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, ' ') : whole;
	return left + (part && `,${part.length > 4 ? part.replace(/(\d{3})(?=\d)/g, '$1 ') : part}`);
};
/** The decimal logarithm of a quantity: its place on the scale of the prefixes. */
export const orderOf = (q: Quantity): number => Math.log10(q.digits) + q.exp;
/** With this prefix the number is not below 1 and below 1000. */
export const isHandy = (q: Quantity, p: Prefix): boolean => {
	const o = orderOf(q) - p.exp;
	return o >= 0 && o < 3;
};

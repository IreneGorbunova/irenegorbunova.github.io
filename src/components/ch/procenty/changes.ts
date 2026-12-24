/** The dependences of ChangeLab: one quantity gets a factor k, the other one answers. */
import { fmt, fmtTrim, tex } from '../g7/kit';

export interface Dependence {
	button: string;
	/** the quantities in the picture: a letter with an index */
	cause: { letter: string; sub?: string; name: string };
	effect: { letter: string; sub?: string; name: string };
	law: string;
	/** what stays the same */
	fixed: string;
	factor: (k: number) => number;
	/** the factor of the effect written through the factor of the cause */
	write: (k: string) => string;
}
export const DEPENDENCES: Dependence[] = [
	{
		button: 'Скорость и энергия',
		cause: { letter: 'υ', name: 'скорость' },
		effect: { letter: 'E', sub: 'к', name: 'кинетическая энергия' },
		law: 'E_{\\text{к}} = \\dfrac{m\\upsilon^2}{2}',
		fixed: 'Масса та же.',
		factor: (k) => k ** 2,
		write: (k) => `${k}^2`,
	},
	{
		button: 'Сопротивление и мощность',
		cause: { letter: 'R', name: 'сопротивление' },
		effect: { letter: 'P', name: 'мощность' },
		law: 'P = \\dfrac{U^2}{R}',
		fixed: 'Напряжение то же.',
		factor: (k) => 1 / k,
		write: (k) => `\\dfrac{1}{${k}}`,
	},
	{
		button: 'Расстояние и притяжение',
		cause: { letter: 'r', name: 'расстояние' },
		effect: { letter: 'F', name: 'сила притяжения' },
		law: 'F = G\\dfrac{m_1 m_2}{r^2}',
		fixed: 'Массы те же.',
		factor: (k) => k ** -2,
		write: (k) => `\\dfrac{1}{${k}^2}`,
	},
	{
		button: 'Длина и период',
		cause: { letter: 'l', name: 'длина маятника' },
		effect: { letter: 'T', name: 'период маятника' },
		law: 'T = 2\\pi\\sqrt{\\dfrac{l}{g}}',
		fixed: 'Маятник не перевозят.',
		factor: Math.sqrt,
		write: (k) => `\\sqrt{${k}}`,
	},
];
/** The change of the cause in per cent: its limits, the step and the first value. */
export const CHANGE = { min: -30, max: 50, step: 5, start: 0 };

/** 1,44 → «+44 %»; `digits` after the comma at most */
export const percent = (factor: number, digits = 0) => {
	const p = fmtTrim(100 * (factor - 1), digits);
	return `${p.startsWith('−') || p === '0' ? '' : '+'}${p} %`;
};
export const n = (v: number, digits = 2) => tex(fmt(v, digits));

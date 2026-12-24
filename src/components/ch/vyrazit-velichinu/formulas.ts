/** The formulas of «Выразите величину» (RearrangeLab.astro) from easy to hard; every one can be solved with the moves it offers. */
import { side, type Equation, type Move } from './equation';

export interface Task {
	/** the quantity to find */
	find: string;
	equation: Equation;
	/** the order in which the factors are written */
	order: string[];
	moves: Move[];
	/** what the letters mean, and the grade where the formula stands */
	letters: string;
	grade: string;
	/** the units of the symbols, when a quantity is added or taken away */
	units?: Record<string, string>;
}
/** the TeX of the symbols that are longer than one letter */
export const TEX: Record<string, string> = {
	v: '\\upsilon',
	v0: '\\upsilon_0',
	Emf: '\\mathcal{E}',
	Ek: 'E_{\\text{к}}',
	π: '\\pi',
	ρ: '\\rho',
	m1: 'm_1',
	m2: 'm_2',
};
const i = (s: string) => `<i>${s}</i>`;

export const TASKS: Task[] = [
	{
		find: 'h',
		equation: [side('p'), side('ρ g h')],
		order: ['p', 'ρ', 'g', 'h'],
		moves: [{ do: 'times', by: 'ρ g' }, { do: 'minus', by: 'ρ g' }, { do: 'over', by: 'ρ g' }, { do: 'over', by: 'p' }],
		letters: `Давление жидкости ${i('p')} на глубине ${i('h')}, ${i('ρ')} — плотность жидкости, ${i('g')} — ускорение свободного падения.`,
		grade: '7&nbsp;класс',
		units: { p: 'N m^-2', ρ: 'kg m^-3', g: 'N kg^-1', h: 'm' },
	},
	{
		find: 'V',
		equation: [side('ρ'), side('m V^-1')],
		order: ['ρ', 'm', 'V'],
		moves: [{ do: 'over', by: 'm' }, { do: 'times', by: 'V' }, { do: 'times', by: 'ρ' }, { do: 'over', by: 'ρ' }],
		letters: `${i('ρ')} — плотность вещества, ${i('m')} — масса тела, ${i('V')} — его объём.`,
		grade: '7&nbsp;класс',
	},
	{
		find: 'a',
		equation: [side('v'), side('v0', 'a t')],
		order: ['v', 'v0', 'a', 't'],
		moves: [{ do: 'over', by: 't' }, { do: 'minus', by: 'v0' }, { do: 'over', by: 'v0' }, { do: 'minus', by: 't' }],
		letters: `${i('υ')} — скорость в момент ${i('t')}, ${i('υ')}<sub>0</sub> — начальная скорость, ${i('a')} — ускорение.`,
		grade: '9&nbsp;класс',
		units: { v: 'm s^-1', v0: 'm s^-1', a: 'm s^-2', t: 's' },
	},
	{
		find: 'v',
		equation: [side('Ek'), side('m v^2 2^-1')],
		order: ['Ek', '2', 'm', 'v'],
		moves: [{ do: 'root' }, { do: 'over', by: 'm' }, { do: 'over', by: '2' }, { do: 'times', by: '2' }],
		letters: `${i('E')}<sub>к</sub> — кинетическая энергия, ${i('m')} — масса тела, ${i('υ')} — его скорость.`,
		grade: '7&nbsp;класс, корень — 8&nbsp;класс',
	},
	{
		find: 'v0',
		equation: [side('v^2'), side('v0^2', '2 a s')],
		order: ['v', 'v0', '2', 'a', 's'],
		moves: [{ do: 'root' }, { do: 'over', by: '2 a s' }, { do: 'minus', by: '2 a s' }, { do: 'minus', by: 'v^2' }],
		letters: `${i('υ')}<sub>0</sub> и ${i('υ')} — скорости в начале и в конце разгона, ${i('a')} — ускорение, ${i('s')} — перемещение.`,
		grade: '9&nbsp;класс',
		units: { v: 'm s^-1', v0: 'm s^-1', a: 'm s^-2', s: 'm' },
	},
	{
		find: 'r',
		equation: [side('F'), side('G m1 m2 r^-2')],
		order: ['F', 'G', 'm1', 'm2', 'r'],
		moves: [{ do: 'over', by: 'F' }, { do: 'root' }, { do: 'times', by: 'F' }, { do: 'times', by: 'r^2' }],
		letters: `Сила притяжения ${i('F')} тел с массами ${i('m')}<sub>1</sub> и ${i('m')}<sub>2</sub>, ${i('r')} — расстояние между ними, ${i('G')} — гравитационная постоянная.`,
		grade: '9&nbsp;класс',
	},
	{
		find: 'k',
		equation: [side('T'), side('2 π m^0.5 k^-0.5')],
		order: ['k', 'T', '2', 'π', 'm'],
		moves: [{ do: 'times', by: 'k' }, { do: 'over', by: 'T^2' }, { do: 'root' }, { do: 'square' }],
		letters: `${i('T')} — период колебаний груза на пружине, ${i('m')} — масса груза, ${i('k')} — жёсткость пружины.`,
		grade: '9&nbsp;класс',
	},
	{
		find: 'r',
		equation: [side('U'), side('Emf', '- I r')],
		order: ['U', 'Emf', 'I', 'r'],
		moves: [{ do: 'plus', by: 'I r' }, { do: 'over', by: 'I' }, { do: 'minus', by: 'U' }, { do: 'minus', by: 'Emf' }],
		letters: `${i('U')} — напряжение на источнике с ЭДС ${i('ℰ')}, ${i('I')} — сила тока, ${i('r')} — внутреннее сопротивление источника.`,
		grade: '10&nbsp;класс',
		units: { U: 'V', Emf: 'V', I: 'A', r: 'V A^-1' },
	},
	{
		find: 'r',
		equation: [side('I'), { k: { sign: 1, p: { Emf: 1 } }, sum: [{ sign: 1, p: { R: 1 } }, { sign: 1, p: { r: 1 } }], e: -1 }],
		order: ['I', 'Emf', 'R', 'r'],
		moves: [{ do: 'minus', by: 'R' }, { do: 'over', by: 'Emf' }, { do: 'over', by: 'I' }, { do: 'times-sum', terms: ['R', 'r'] }],
		letters: `Закон Ома для полной цепи: ${i('I')} — сила тока, ${i('ℰ')} — ЭДС источника, ${i('r')} — его внутреннее сопротивление, ${i('R')} — сопротивление внешней цепи.`,
		grade: '10&nbsp;класс',
		units: { I: 'A', Emf: 'V', R: 'V A^-1', r: 'V A^-1' },
	},
	{
		find: 'f',
		equation: [side('F^-1'), side('d^-1', 'f^-1')],
		order: ['F', 'd', 'f'],
		moves: [{ do: 'flip' }, { do: 'common' }, { do: 'minus', by: 'd' }, { do: 'minus', by: 'd^-1' }],
		letters: `Формула тонкой линзы: ${i('F')} — фокусное расстояние, ${i('d')} — расстояние от предмета до линзы, ${i('f')} — от линзы до изображения.`,
		grade: '8&nbsp;класс',
		units: { F: 'm', d: 'm', f: 'm' },
	},
];

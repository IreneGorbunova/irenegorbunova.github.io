/** Numbers of the reference tables: reading a printed cell and printing a computed one. */
import type { Row } from './types.ts';

/** «2,3·10^6» → 2300000, «−39» → −39, «10^{-3}» → 0.001; NaN for ranges and text. */
export const toNumber = (cell: string): number => {
	const s = cell.replace(/[\s\u00a0\u202f]/g, '').replace(/−/g, '-').replace(',', '.').replace(/^≈/, '');
	const m = s.match(/^(-?\d+(?:\.\d+)?)?(?:·?10\^\{?(-?\d+)\}?)?$/);
	if (!m || (m[1] === undefined && m[2] === undefined)) return NaN;
	return Number(`${m[1] ?? 1}e${m[2] ?? 0}`);
};

/** A computed number with a decimal comma, a real minus and spaces between thousands (from five digits on). */
export const print = (v: number, digits: number): string => {
	const [whole, fraction] = Math.abs(v).toFixed(digits).split('.');
	const grouped = whole.length > 4 ? whole.replace(/\B(?=(\d{3})+$)/g, ' ') : whole;
	return (v < 0 ? '−' : '') + grouped + (fraction ? `,${fraction}` : '');
};

/** kg/m³ → g/cm³ (divides by 1000 and keeps every digit). */
export const perCubicCm = (kgPerM3: string): string => {
	const digits = (kgPerM3.split(',')[1] ?? '').length + 3;
	return print(toNumber(kgPerM3) / 1000, digits).replace(/,?0+$/, '');
};

/** A row: name, values, and what is special about it. */
export const row = (name: string, values: string | string[], extra: Omit<Row, 'name' | 'values'> = {}): Row => ({
	name,
	values: typeof values === 'string' ? [values] : values,
	...extra,
});

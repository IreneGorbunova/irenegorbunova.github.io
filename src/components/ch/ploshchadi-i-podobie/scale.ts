/** ScaleUpLab: an ice cube with an edge of 10 см and an ice ball 10 см across; what they become when all lengths grow k times. */
import { fmtInt, fmtTrim } from '../g7/kit';

export const FACTOR = { min: 1, max: 4, step: 0.5, from: 2 };
export type Body = 'cube' | 'ball';
const SIZE = 10; // см
const ICE = 0.0009; // кг/см³

export interface Row {
	name: string;
	color?: 'area' | 'volume';
	/** the value for the lengths k times larger, with its unit */
	value: (k: number) => string;
	/** the power of k by which it grows */
	power: 1 | 2 | 3;
}
/** Three significant figures, «33 500», «2,93». */
export const three = (v: number): string => {
	const digits = Math.max(0, 2 - Math.floor(Math.log10(v)));
	const unit = 10 ** (Math.floor(Math.log10(v)) - 2);
	return v < 100 ? fmtTrim(v, digits) : fmtInt(Math.round(v / unit) * unit);
};
export const rows = (body: Body): Row[] => {
	// the cube is exact, the ball holds π
	const round = body === 'cube' ? fmtInt : three;
	const [area, volume] = body === 'cube' ? [6 * SIZE ** 2, SIZE ** 3] : [Math.PI * SIZE ** 2, (Math.PI * SIZE ** 3) / 6];
	return [
		{ name: body === 'cube' ? 'Ребро' : 'Диаметр', power: 1, value: (k) => `${fmtTrim(SIZE * k)} см` },
		{ name: 'Площадь поверхности', color: 'area', power: 2, value: (k) => `${round(area * k ** 2)} см²` },
		{ name: 'Объём', color: 'volume', power: 3, value: (k) => `${round(volume * k ** 3)} см³` },
		{ name: 'Масса', color: 'volume', power: 3, value: (k) => `${three(volume * ICE * k ** 3)} кг` },
	];
};
/** «×&nbsp;2,25» */
export const times = (k: number, power: number): string => `×&nbsp;${fmtTrim(k ** power, 3)}`;

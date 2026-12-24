/** The graphs of the worked problems (GraphFigure.astro). Every value a pupil has to read stands on a line of the grid. */
import type { ComponentProps } from 'astro/types';
import type Plane from '../../math/Plane.astro';
import type { PlaneSpec } from '../../math/plane';
import type { Mark } from './Marks.astro';

export interface Figure {
	spec: PlaneSpec;
	lines: NonNullable<ComponentProps<typeof Plane>['lines']>;
	marks?: Mark[];
}
const box: PlaneSpec['box'] = [44, 32, 268, 190];

/** A glass of 100 г with alcohol, 0,8 г/см³: m = 100 + 0,8 V. */
export const glass: Figure = {
	spec: { box, x: { max: 200, step: 25, every: 2, letter: 'V', unit: 'см³' }, y: { max: 280, step: 20, every: 2, letter: 'm', unit: 'г' } },
	lines: [{ pts: [[0, 100], [200, 260]] }],
	marks: [
		{ kind: 'dot', at: [50, 140] },
		{ kind: 'dot', at: [150, 220] },
		{ kind: 'text', at: [50, 140], text: 'A', anchor: 'middle', dy: -11 },
		{ kind: 'text', at: [150, 220], text: 'B', anchor: 'middle', dy: -11 },
	],
};
/** Two equal heaters, 1 кг each: water 20 + 5t, the other liquid 20 + 10t (°C, minutes). */
export const heating: Figure = {
	spec: { box, x: { max: 8, step: 1, letter: 'τ', unit: 'мин' }, y: { max: 80, step: 10, every: 2, letter: 't', unit: '°C' } },
	lines: [{ pts: [[0, 20], [8, 60]] }, { pts: [[0, 20], [6, 80]], color: 'violet' }],
	marks: [
		{ kind: 'text', at: [6.4, 52], text: 'вода', anchor: 'middle', dy: 22, color: 'blue' },
		{ kind: 'text', at: [3.6, 56], text: 'жидкость', anchor: 'end', dy: -8, color: 'violet' },
	],
};
/** The speed grows evenly from 4 to 10 м/с in 6 с: the trapezoid under the line has the area of the rectangle 7 м/с high, 42 м. */
export const evenGrowth: Figure = {
	spec: { box, x: { max: 7, step: 1, letter: 't', unit: 'с' }, y: { max: 12, step: 1, every: 2, letter: 'υ', unit: 'м/с' } },
	lines: [{ pts: [[0, 4], [6, 10]] }],
	marks: [
		{ kind: 'area', pts: [[0, 4], [6, 10]], color: 'blue' },
		{ kind: 'line', pts: [[6, 0], [6, 10]], color: 'blue', thin: true },
		{ kind: 'line', pts: [[0, 7], [6, 7]], dash: true },
		{ kind: 'dot', at: [3, 7] },
		{ kind: 'text', at: [3, 7], text: 'среднее 7 м/с', dx: 10, dy: 20 },
	],
};
/** A lift: 2 с of speeding up to 2 м/с, 8 с of even motion, 2 с of braking; 20 м in all. */
export const lift: Figure = {
	spec: { box, x: { max: 14, step: 1, every: 2, letter: 't', unit: 'с' }, y: { max: 3, step: 0.5, every: 2, letter: 'υ', unit: 'м/с' } },
	lines: [{ pts: [[0, 0], [2, 2], [10, 2], [12, 0]] }],
};
/** The current through a lamp, I = 0,125 √U (А, В), up to 6 В. */
const lamp = (u: number) => 0.125 * Math.sqrt(u);
export const lampSpec: PlaneSpec = { box, x: { max: 6, step: 0.5, every: 2, letter: 'U', unit: 'В' }, y: { max: 0.35, step: 0.05, every: 2, letter: 'I', unit: 'А' } };
const lampLine = { pts: Array.from({ length: 121 }, (_, i) => [(i / 20) ** 2 / 6, lamp((i / 20) ** 2 / 6)] as [number, number]) };
export const lampGraph: Figure = { spec: lampSpec, lines: [lampLine], marks: [{ kind: 'text', at: [2, lamp(2)], text: 'лампа', anchor: 'end', dy: -8, color: 'blue' }] };
/** The same lamp and the line of a source of 4,5 В and 2 Ом, U = 4,5 − 2I: they meet at 4 В and 0,25 А. */
export const lampAnswer: Figure = {
	spec: lampSpec,
	lines: [lampLine, { pts: [[4.5, 0], [3.8, 0.35]], color: 'violet' }],
	marks: [
		...lampGraph.marks!,
		{ kind: 'drop', at: [4, 0.25] },
		{ kind: 'dot', at: [4.5, 0], color: 'violet' },
		{ kind: 'dot', at: [3.9, 0.3], color: 'violet' },
		{ kind: 'text', at: [3.9, 0.3], text: 'источник', anchor: 'end', dx: -10, dy: -6, color: 'violet' },
	],
};
/** A stone let go at 1,8 м: on the Moon (1,6 м/с²) 1,5 с to 2,4 м/с, on the Earth (10 м/с²) 0,6 с to 6 м/с. */
export const moon: Figure = {
	spec: { box, x: { max: 1.8, step: 0.1, every: 3, letter: 't', unit: 'с' }, y: { max: 6.8, step: 0.4, every: 5, letter: 'υ', unit: 'м/с' } },
	lines: [{ pts: [[0, 0], [1.5, 2.4]] }, { pts: [[0, 0], [0.6, 6]], color: 'violet' }],
	marks: [
		{ kind: 'dot', at: [1.5, 2.4], color: 'blue' },
		{ kind: 'dot', at: [0.6, 6], color: 'violet' },
		{ kind: 'text', at: [1.5, 2.4], text: 'Луна', anchor: 'middle', dy: -12, color: 'blue' },
		{ kind: 'text', at: [0.6, 6], text: 'Земля', dx: 10, dy: 5, color: 'violet' },
	],
};

/** The two scales of ScaleLab.astro: where a speed stands (0 at the bottom, 1 at the top) and what speed stands at a place. All speeds in м/с. */
export interface Speed {
	name: string;
	value: number;
	text: string;
}
export const SPEEDS: Speed[] = [
	{ name: 'свет', value: 3e8, text: '300 000 км/с' },
	{ name: 'солнечный ветер', value: 4e5, text: '400 км/с' },
	{ name: 'Земля на орбите', value: 3e4, text: '30 км/с' },
	{ name: 'спутник', value: 7.9e3, text: '7,9 км/с' },
	{ name: 'звук в воздухе', value: 340, text: '340 м/с' },
	{ name: 'автомобиль', value: 25, text: '25 м/с' },
	{ name: 'пешеход', value: 1.5, text: '1,5 м/с' },
	{ name: 'улитка', value: 0.0014, text: '1,4 мм/с' },
];
export interface Scale {
	at: (v: number) => number;
	value: (at: number) => number;
	/** the numbers written at the axis */
	marks: number[];
}
const [LOW, HIGH] = [-3, 9]; // the powers of ten at the ends of the logarithmic scale
export const logScale: Scale = {
	at: (v) => (Math.log10(v) - LOW) / (HIGH - LOW),
	value: (at) => 10 ** (LOW + at * (HIGH - LOW)),
	marks: Array.from({ length: HIGH - LOW + 1 }, (_, i) => 10 ** (LOW + i)),
};
/** The same step for both feet of the compass: a tenth of a power of ten. */
export const LOG_STEP = 0.1 / (HIGH - LOW);
export const plainScale = (max: number): Scale => ({
	at: (v) => v / max,
	value: (at) => at * max,
	marks: [0, 1, 2, 3].map((i) => (i * max) / 3),
});
/** The height in the drawing at which the name of the i-th speed stands. */
export const ROW = (i: number) => 28 + 39 * i;

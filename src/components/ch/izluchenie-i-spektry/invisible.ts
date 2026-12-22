/**
 * «Веранда в трёх видах излучения»: what each thing of the drawing looks like. Pure data and functions, no DOM.
 *   vis  its color in visible light;
 *   t    its temperature, °C, for the infrared picture (waves of about 8–14 мкм): the color is false, falseColor(t);
 *   uv   the share of ultraviolet near 365 нм that it sends back, 0…1: a gray of the ultraviolet picture (not to scale).
 * Glass lets neither of the two through well: the spectacles hide the eyes. Sunscreen absorbs ultraviolet. The flavonols at the base
 * of the petals of rudbeckia absorb it too, the ends of the petals reflect it (Schlangen et al., Phytochemistry 70, 2009).
 */
export interface Look {
	name: string;
	vis: string;
	t: number;
	uv: number;
}
export const THINGS = {
	wall: { name: 'стена', vis: 'hsl(36, 34%, 70%)', t: 23, uv: 0.5 },
	bench: { name: 'скамья', vis: 'hsl(26, 38%, 42%)', t: 23, uv: 0.32 },
	table: { name: 'стол', vis: 'hsl(28, 42%, 54%)', t: 23, uv: 0.4 },
	cloth: { name: 'скатерть', vis: 'hsl(204, 34%, 78%)', t: 23, uv: 0.62 },
	face: { name: 'лицо', vis: 'hsl(26, 55%, 72%)', t: 34, uv: 0.56 },
	cream: { name: 'лицо', vis: 'hsl(26, 55%, 72%)', t: 34, uv: 0.02 },
	eye: { name: 'глаз', vis: 'hsl(222, 35%, 14%)', t: 26, uv: 0.05 },
	glasses: { name: 'очки', vis: 'hsla(200, 60%, 88%, 0.35)', t: 26, uv: 0.09 },
	hand: { name: 'рука', vis: 'hsl(26, 55%, 72%)', t: 32, uv: 0.56 },
	hair: { name: 'волосы', vis: 'hsl(25, 42%, 30%)', t: 29, uv: 0.14 },
	dress: { name: 'платье', vis: 'hsl(350, 52%, 56%)', t: 28, uv: 0.44 },
	cup: { name: 'чашка с чаем', vis: 'hsl(0, 0%, 95%)', t: 57, uv: 0.78 },
	glass: { name: 'стакан с лимонадом', vis: 'hsl(52, 84%, 76%)', t: 8, uv: 0.68 },
	ice: { name: 'стакан с лимонадом', vis: 'hsl(195, 60%, 92%)', t: 8, uv: 0.82 },
	vase: { name: 'ваза', vis: 'hsl(178, 34%, 46%)', t: 23, uv: 0.36 },
	stem: { name: 'цветы', vis: 'hsl(112, 38%, 36%)', t: 22, uv: 0.2 },
	petal: { name: 'цветы', vis: 'hsl(46, 96%, 55%)', t: 22, uv: 0.93 },
	base: { name: 'цветы', vis: 'hsl(46, 96%, 55%)', t: 22, uv: 0.06 },
	heart: { name: 'цветы', vis: 'hsl(20, 48%, 18%)', t: 22, uv: 0.03 },
	fur: { name: 'шерсть кошки', vis: 'hsl(28, 62%, 56%)', t: 29, uv: 0.4 },
	stripe: { name: 'шерсть кошки', vis: 'hsl(24, 56%, 42%)', t: 29, uv: 0.3 },
	ear: { name: 'ухо кошки', vis: 'hsl(8, 52%, 74%)', t: 35, uv: 0.46 },
	cateye: { name: 'глаз кошки', vis: 'hsl(78, 62%, 44%)', t: 35, uv: 0.12 },
} satisfies Record<string, Look>;
export type Thing = keyof typeof THINGS;
export type Mode = 'vis' | 'ir' | 'uv';

/** The scale of the infrared picture: temperature, °C → linear between these colors. */
export const SCALE: [number, [number, number, number]][] = [
	[5, [16, 8, 44]],
	[15, [52, 14, 98]],
	[23, [98, 22, 104]],
	[29, [170, 38, 78]],
	[35, [234, 84, 38]],
	[46, [251, 170, 36]],
	[60, [255, 247, 196]],
];
export const falseColor = (t: number) => {
	const i = Math.max(1, SCALE.findIndex(([v]) => v >= t));
	const [[a, p], [b, q]] = [SCALE[i - 1], SCALE[i]];
	return `rgb(${p.map((v, j) => Math.round(v + ((q[j] - v) * (t - a)) / (b - a))).join(' ')})`;
};
export const lookOf = (k: Thing, m: Mode) => {
	const o = THINGS[k];
	return m === 'vis' ? o.vis : m === 'ir' ? falseColor(o.t) : `hsl(0 0% ${(100 * Math.sqrt(o.uv)).toFixed(0)}%)`;
};

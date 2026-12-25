/**
 * Drawings of the page «ЕГЭ по физике», strings of SVG made at build time: they stand inside the texts of the tasks and of the written solutions
 * (Solutions.astro, Expert.astro take HTML). Look: EgeStyles.astro. Forces are drawn to one scale inside a drawing, from the point where they act.
 */
import { arrowPath, over } from '../../ch/dinamika-zakony-nyutona/dz';
import { draw, R, type Scheme } from '../../ch/g10/scheme';

type Color = 'grav' | 'el' | 'fr' | 'v' | 'a' | 'amp';
const n = (v: number) => Math.round(v * 10) / 10;

/** A letter with the vector arrow over it, its text starts at (x, y); `sub` is the index, `before` a number or a letter without an arrow («m» of mg). */
const vec = (x: number, y: number, c: Color | 'ink', letter: string, { sub = '', before = '' } = {}) => {
	const w = { m: 13, M: 16 }[before] ?? 0;
	const wide = { F: 10, N: 13, T: 10, g: 8, υ: 8, B: 11, a: 8 }[letter] ?? 10;
	return (
		(before ? `<text class="exa-l exa-${c}" x="${n(x)}" y="${n(y)}">${before}</text>` : '') +
		`<text class="exa-l exa-${c}" x="${n(x + w)}" y="${n(y)}">${letter}${sub ? `<tspan class="exa-sub" dy="4">${sub}</tspan>` : ''}</text>` +
		`<path class="exa-over exa-s-${c}" d="${over(x + w, y + ('gυa'.includes(letter) ? 4 : 0), wide, 17)}"/>`
	);
};
const arrow = (x1: number, y1: number, x2: number, y2: number, c: Color) => `<path class="exa-${c}" d="${arrowPath(x1, y1, x2, y2, 3, 10)}"/>`;
const text = (x: number, y: number, t: string, anchor = 'middle', cls = '') => `<text class="exa-t ${cls}" x="${x}" y="${y}" text-anchor="${anchor}">${t}</text>`;
const it = (s: string) => `<tspan class="exa-i">${s}</tspan>`;
const sub = (s: string) => `<tspan class="exa-sub" dy="4">${s}</tspan>`;
/** `top`: the empty strip above the drawing that is cut off */
const svg = (w: number, h: number, label: string, body: string, { top = 0, cls = '' } = {}) =>
	`<svg class="g7__svg exa ${cls}" viewBox="0 ${top} ${w} ${h - top}" style="max-width:${n(w / 16)}rem" role="img" aria-label="${label}">${body}</svg>`;
/** thin axis with a head and a letter */
const axis = (x1: number, y1: number, x2: number, y2: number, name: string, lx: number, ly: number) =>
	`<path class="exa-ax" d="${arrowPath(x1, y1, x2, y2, 1.2, 8)}"/>${text(lx, ly, it(name), 'middle')}`;

// № 21: the source with an instrument at its poles, R₁ and, through the key, R₂ beside it
const circuit: Scheme = {
	parts: [
		{ id: 'V', kind: 'voltmeter', x: 165, y: 34 },
		{ id: 'E', kind: 'battery', x: 165, y: 92, name: `${it('ℰ')}, ${it('r')}`, at: [0, 32], anchor: 'middle' },
		{ id: 'A', kind: 'ammeter', x: 40, y: 134, rot: 90 },
		{ id: 'R1', kind: 'resistor', x: 165, y: 176, name: R(1), at: [0, -14], anchor: 'middle' },
		{ id: 'K', kind: 'key', x: 122, y: 238, closed: false, name: 'К', at: [0, 24], anchor: 'middle' },
		{ id: 'R2', kind: 'resistor', x: 206, y: 238, name: R(2), at: [0, 28], anchor: 'middle' },
	],
	wires: [
		[40, 92, 135, 92], [195, 92, 290, 92], [95, 92, 95, 34], [95, 34, 135, 34], [195, 34, 235, 34], [235, 34, 235, 92],
		[40, 92, 40, 104], [40, 164, 40, 176], [40, 176, 135, 176], [195, 176, 290, 176], [290, 176, 290, 92],
		[80, 176, 80, 238], [80, 238, 92, 238], [152, 238, 176, 238], [236, 238, 250, 238], [250, 238, 250, 176],
	],
};
export const circuitFig = svg(330, 274, 'Схема: источник тока, к его полюсам подключён вольтметр. Амперметр стоит в неразветвлённой части цепи, за ним резистор R1. Параллельно R1 подключены ключ и резистор R2, ключ разомкнут.', draw(circuit), { cls: 'sc' });

/** № 22: the sledge; 1.2 px for 1 Н. `friction` off: the drawing with a force forgotten. */
export const sledFig = (friction = true) => {
	const k = 1.2;
	const c = Math.cos(Math.PI / 6);
	return svg(
		330,
		292,
		`Силы, действующие на санки: сила тяжести вниз, сила реакции опоры вверх, сила натяжения верёвки вперёд и вверх${friction ? ', сила трения назад' : ''}.`,
		`<path class="exa-ground" d="M20 180H310"/><path class="exa-hatch" d="M20 180h290v8h-290z"/>` +
			`<path class="exa-body" d="M112 134h84v28h-84z"/><path class="exa-thick" d="M106 178h92q12 0 14 -14M126 162v16M182 162v16"/>` +
			`<path class="exa-rope" d="M196 148L${n(196 + 84 * c)} 106"/><path class="exa-thin" d="M196 148h62M${n(196 + 46 * c)} ${148 - 23}A46 46 0 0 1 242 148"/>${text(252, 141, it('α'))}` +
			arrow(160, 148, 160, 148 + 100 * k, 'grav') + vec(168, 262, 'grav', 'g', { before: 'm' }) +
			arrow(151, 178, 151, 178 - 80 * k, 'el') + vec(129, 92, 'el', 'N') +
			arrow(196, 148, 196 + 40 * k * c, 148 - 20 * k, 'el') + vec(214, 112, 'el', 'T') +
			(friction ? arrow(108, 178, 108 - 16 * k, 178, 'fr') + vec(66, 168, 'fr', 'F', { sub: 'тр' }) : '') +
			axis(40, 262, 84, 262, 'x', 88, 279) + axis(40, 262, 40, 218, 'y', 27, 226) + text(33, 276, it('O')),
		{ top: 68 },
	);
};

// № 24: the cycle, 40 px for 1 л, 44 px for 10⁵ Па
const X = (v: number) => 44 + 36 * v;
const Y = (p: number) => 176 - 44 * p;
const mid = (a: [number, number], b: [number, number]) => {
	const [x1, y1, x2, y2] = [X(a[0]), Y(a[1]), X(b[0]), Y(b[1])];
	const l = Math.hypot(x2 - x1, y2 - y1);
	const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
	return `<path class="exa-v" d="${arrowPath(mx - ((x2 - x1) / l) * 7, my - ((y2 - y1) / l) * 7, mx + ((x2 - x1) / l) * 7, my + ((y2 - y1) / l) * 7, 2, 12)}"/>`;
};
export const cycleFig = svg(
	330,
	212,
	'График зависимости давления от объёма. Состояние 1: 1 на 10 в пятой паскалей, 2 литра. Состояние 2: 3 на 10 в пятой, 6 литров. Состояние 3: 1 на 10 в пятой, 6 литров. Участки — отрезки прямых, газ проходит их в порядке 1, 2, 3, 1.',
	[1, 2, 3].map((p) => `<path class="exa-grid" d="M${X(0)} ${Y(p)}H${X(6.4)}"/>${text(X(0) - 8, Y(p) + 4, String(p), 'end')}`).join('') +
		[1, 2, 3, 4, 5, 6].map((v) => `<path class="exa-grid" d="M${X(v)} ${Y(0)}V${Y(3.3)}"/>${v % 2 ? '' : text(X(v), Y(0) + 17, String(v))}`).join('') +
		axis(X(0), Y(0), X(7.1), Y(0), 'V', X(7), Y(0) + 17) + axis(X(0), Y(0), X(0), 14, 'p', 0, -50) +
		text(X(0) + 10, 22, `${it('p')}, 10<tspan class="exa-sup" dy="-5">5</tspan><tspan dy="5"> Па</tspan>`, 'start') + text(X(7) + 5, Y(0) + 17, ', л', 'start') + text(X(0) - 8, Y(0) + 15, '0', 'end') +
		`<path class="exa-dash" d="M${X(0)} ${Y(0)}L${X(2)} ${Y(1)}"/><path class="exa-graph" d="M${X(2)} ${Y(1)}L${X(6)} ${Y(3)}V${Y(1)}Z"/>` +
		mid([2, 1], [6, 3]) + mid([6, 3], [6, 1]) + mid([6, 1], [2, 1]) +
		([[2, 1, -11, -6, 1], [6, 3, 12, -4, 2], [6, 1, 12, 5, 3]] as const).map(([v, p, dx, dy, t]) => `<circle class="exa-dot" cx="${X(v)}" cy="${Y(p)}" r="4"/>${text(X(v) + dx, Y(p) + dy, String(t), 'middle', 'exa-b')}`).join(''),
);

/** № 25: the bar on the rails, the field away from us; with `forces` 1 Н is 130 px. */
export const railsFig = (forces = false) => {
	const crosses = [84, 118, 152, 186].flatMap((x) => [66, 100, 168, 202].map((y) => `<path class="exa-cross" d="M${x - 4} ${y - 4}l8 8M${x + 4} ${y - 4}l-8 8"/>`)).join('');
	const f = 0.5 * 110;
	return svg(
		270,
		236,
		`Два вертикальных рельса, замкнутых наверху резистором R, между ними горизонтальная перемычка движется вниз. Магнитное поле направлено от нас.${forces ? ' На перемычку действуют сила тяжести вниз и равная ей по модулю сила Ампера вверх, индукционный ток идёт вправо.' : ''}`,
		crosses +
			`<path class="exa-wire" d="M62 226V28H112M158 28H208V226"/><rect class="exa-res" x="112" y="19" width="46" height="18"/>${text(135, 13, it('R'))}` +
			`<path class="exa-bar" d="M52 134H218"/>` + vec(216, 84, 'ink', 'B') +
			arrow(240, 120, 240, 158, 'v') + vec(248, 146, 'v', 'υ') +
			(forces
				? arrow(135, 134, 135, 134 + f, 'grav') + vec(143, 190, 'grav', 'g', { before: 'm' }) + arrow(135, 134, 135, 134 - f, 'amp') + vec(143, 90, 'amp', 'F', { sub: 'А' }) +
					`<path class="exa-red" d="${arrowPath(70, 124, 104, 124, 1.6, 8)}"/>${text(87, 117, it('I'), 'middle', 'exa-redt')}`
				: text(100, 152, it('l')) + `<path class="exa-thin" d="M64 156H206M70 153l-6 3l6 3M200 153l6 3l-6 3"/>`),
	);
};

// № 26: the hill, the lump, the box
export const hillFig = svg(
	330,
	150,
	'Гладкая горка высотой h, наверху ком снега массой m. У подножия на горизонтальной дорожке стоит ящик массой M.',
	`<path class="exa-hill" d="M10 34H48C92 34 104 122 168 122H320V132H10Z"/><path class="exa-ground" d="M10 34H48C92 34 104 122 168 122H320"/>` +
		`<circle class="exa-snow" cx="40" cy="25" r="9"/>${text(40, 11, it('m'))}` +
		`<path class="exa-body" d="M172 92h40v30h-40z"/>${text(192, 112, it('M'))}` +
		`<path class="exa-thin" d="M50 34H262M256 36v84M253 42l3 -6l3 6M253 114l3 6l3 -6"/>${text(268, 82, it('h'))}${text(294, 114, it('μ'))}`,
);

/** № 26, a work to be marked: a block on a smooth slope of 30° and a weight on one thread; 2.4 px for 1 Н. */
export const slopeFig = (() => {
	const k = 2.4;
	const [c, s] = [Math.cos(Math.PI / 6), 0.5];
	const foot = [30 + 120 * c, 200 - 60]; // the point of the slope under the block
	const at = [foot[0] - 14 * s, foot[1] - 14 * c]; // the middle of the block
	const front = [at[0] + 18 * c, at[1] - 18 * s];
	const wheel = [30 + 240 * c - s * 2, 200 - 120 - c * 2];
	const tan = [wheel[0] - 12 * s, wheel[1] - 12 * c];
	const hang = wheel[0] + 12;
	const N = 20 * c * k;
	return svg(
		330,
		264,
		'Брусок на наклонной плоскости с углом 30 градусов: сила тяжести вниз, сила реакции опоры перпендикулярно плоскости, сила натяжения нити вдоль плоскости вверх. Груз на нити: сила тяжести вниз, сила натяжения вверх.',
		`<path class="exa-hill" d="M30 200L${n(30 + 231 * c)} ${n(200 - 115.5)}V200Z"/><path class="exa-ground" d="M30 200L${n(30 + 231 * c)} ${n(200 - 115.5)}V200Z"/>` +
			`<path class="exa-thin" d="M66 200A36 36 0 0 0 ${n(30 + 36 * c)} 182"/>${text(78, 194, '30°')}` +
			`<path class="exa-thick" d="M${n(30 + 231 * c)} ${n(200 - 115.5)}L${n(wheel[0])} ${n(wheel[1])}"/><circle class="exa-body" cx="${n(wheel[0])}" cy="${n(wheel[1])}" r="12"/>` +
			`<path class="exa-rope" d="M${n(front[0])} ${n(front[1])}L${n(tan[0])} ${n(tan[1])}M${n(hang)} ${n(wheel[1])}V150"/>` +
			`<rect class="exa-body" x="-18" y="-14" width="36" height="28" transform="translate(${n(at[0])} ${n(at[1])}) rotate(-30)"/><path class="exa-body" d="M${n(hang - 12)} 150h24v28h-24z"/>` +
			arrow(at[0], at[1], at[0], at[1] + 20 * k, 'grav') + vec(at[0] + 7, at[1] + 50, 'grav', 'g', { before: 'm' }) +
			arrow(foot[0], foot[1], foot[0] - N * s, foot[1] - N * c, 'el') + vec(foot[0] - N * s - 20, foot[1] - N * c + 4, 'el', 'N') +
			arrow(front[0], front[1], front[0] + 18 * k * c, front[1] - 18 * k * s, 'el') + vec(front[0] + 14, front[1] - 30, 'el', 'T') +
			arrow(hang, 164, hang, 164 + 30 * k, 'grav') + vec(hang + 9, 234, 'grav', 'g', { before: 'M' }) +
			arrow(hang, 150, hang, 150 - 18 * k, 'el') + vec(hang + 8, 122, 'el', 'T') +
			axis(34, 104, 34 + 38 * c, 104 - 38 * s, 'x', 78, 88) + axis(300, 96, 300, 138, 'y', 312, 140),
		{ top: 50 },
	);
})();

// № 21, a work to be marked: a magnet comes to a light ring on threads
export const ringFig = svg(
	330,
	140,
	'Полосовой магнит северным полюсом движется вправо, к лёгкому кольцу, подвешенному на двух нитях.',
	`<path class="exa-ground" d="M196 14H284"/><path class="exa-hatch" d="M196 6h88v8h-88z"/><path class="exa-rope" d="M232 14L238 52M248 14L242 52"/>` +
		`<ellipse class="exa-ring" cx="240" cy="88" rx="12" ry="36"/>` +
		`<path class="exa-south" d="M30 76h52v24h-52z"/><path class="exa-north" d="M82 76h52v24h-52z"/>${text(56, 93, 'S', 'middle', 'exa-pole')}${text(108, 93, 'N', 'middle', 'exa-pole')}` +
		arrow(64, 58, 112, 58, 'v') + vec(84, 46, 'v', 'υ'),
);

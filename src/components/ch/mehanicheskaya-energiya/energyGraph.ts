/**
 * The graph of the potential energy of a body with the level of its whole energy, one look for the models «Вторая
 * космическая скорость» (a stone in the well E_п = −GMm/r) and «Энергия взаимодействия зарядов» (W = kq₁q₂/r).
 * What the reader sees: the axes through zero, the blue curve of the potential energy, the dashed line of the whole energy E,
 * the body on the curve and the gold bar from the curve up to the level: the kinetic energy. A ring marks the place where
 * the level meets the curve: there the body turns back.
 *
 *   const graph = energyGraph(g, { l: 46, r: 430, t: 146, b: 326 }, { y: [-1.06, 0.24], xName: 'r', yName: 'E|п|, МДж', kName: 'E|к' });
 *   graph.draw({ xMax: 6, from: 1, U: (x) => -1 / x, E: -0.5, x: 1.4, turn: 2, xTicks: [[1, 'R'], …], yTicks: [[-1, '−62,5'], …] });
 *
 * g is an empty <g> inside a .g7__svg; box and y are in the units of its viewBox and of U; X(x) and Y(e) give the places for
 * the rest of the drawing. In a name the part between bars is an index: 'E|п|, МДж'. Colors come from the chapter
 * (--me-ep, --me-ek) or, without them, from the shared frame (--g7-blue, --g7-gold). Client side only.
 */
import { el, set } from '../g7/kit';

export interface EnergyView {
	/** the right end of the axis */
	xMax: number;
	/** the curve starts here (the surface of a planet, the smallest distance) */
	from: number;
	U: (x: number) => number;
	/** the whole energy */
	E: number;
	/** the body */
	x: number;
	/** where the level meets the curve, if it does */
	turn?: number | null;
	xTicks: [number, string][];
	yTicks: [number, string][];
}
const INK = 'var(--g7-ink)';
const BLUE = 'var(--me-ep, var(--g7-blue))';
const GOLD = 'var(--me-ek, var(--g7-gold))';
const PAPER = 'var(--g7-paper)';
const f = (v: number) => v.toFixed(1);

export const energyGraph = (g: SVGGElement, box: { l: number; r: number; t: number; b: number }, o: { y: [number, number]; xName: string; yName: string; kName: string }) => {
	const Y = (e: number) => box.b - ((e - o.y[0]) / (o.y[1] - o.y[0])) * (box.b - box.t);
	let xMax = 1;
	const X = (x: number) => box.l + (x / xMax) * (box.r - box.l);
	const add = <K extends keyof SVGElementTagNameMap>(tag: K, style: string, attrs: Record<string, string | number> = {}) => {
		const e = el(tag, attrs);
		e.setAttribute('style', style);
		g.append(e);
		return e;
	};
	const halo = `paint-order:stroke fill;stroke:${PAPER};stroke-width:4px;stroke-linejoin:round`;
	const name = (s: string, attrs: Record<string, string | number>, fill: string) => {
		const [a, sub = '', rest = ''] = s.split('|');
		const t = add('text', `font-size:15px;fill:${fill};${halo}`, attrs);
		t.innerHTML = `<tspan class="t-i" style="font-size:16px;fill:${fill}">${a}</tspan>${sub ? `<tspan dy="4" style="font-size:14px;fill:${fill}">${sub}</tspan><tspan dy="-4" style="stroke-width:0">${rest}</tspan>` : ''}`;
		return t;
	};
	const marks = add('path', 'fill:none;stroke:var(--g7-faint);stroke-width:1');
	const bar = add('line', `stroke:${GOLD};stroke-width:10`);
	const axes = add('path', `fill:none;stroke:${INK};stroke-width:1.4`);
	const heads = add('path', `fill:${INK}`);
	const labels = add('g', '');
	const level = add('path', 'fill:none;stroke:var(--sl-color-white);stroke-width:1.8;stroke-dasharray:7 5');
	const curve = add('path', `fill:none;stroke:${BLUE};stroke-width:3;stroke-linejoin:round`);
	const ring = add('circle', `fill:${PAPER};stroke:var(--sl-color-white);stroke-width:2.2`, { r: 5 });
	const dot = add('circle', `fill:var(--sl-color-white);stroke:${PAPER};stroke-width:1.5`, { r: 6 });
	const nk = name(o.kName, { 'text-anchor': 'end' }, GOLD);
	const nE = name('E', {}, 'var(--sl-color-white)');
	name(o.yName, { x: box.l + 9, y: box.t + 6 }, 'var(--sl-color-gray-1)');
	name(o.xName, { x: box.r + 5, y: Y(0) - 9, 'text-anchor': 'end' }, 'var(--sl-color-gray-1)');
	set(axes, { d: `M${box.l} ${box.b}V${box.t - 2}M${box.l} ${f(Y(0))}H${box.r}` });
	set(heads, { d: `M${box.l} ${box.t - 8}l-4 9h8zM${box.r + 6} ${f(Y(0))}l-9 -4v8z` });

	const draw = (v: EnergyView) => {
		xMax = v.xMax;
		let d = '';
		for (let i = 0; i <= 200; i++) {
			// denser near the steep beginning of the curve
			const x = v.from + (v.xMax - v.from) * (i / 200) ** 2;
			d += `${i ? 'L' : 'M'}${f(X(x))} ${f(Y(v.U(x)))}`;
		}
		set(curve, { d });
		set(marks, { d: v.xTicks.map(([x]) => `M${f(X(x))} ${f(Y(0) - 4)}V${f(Y(0) + 4)}`).join('') + v.yTicks.filter(([y]) => y).map(([y]) => `M${box.l} ${f(Y(y))}H${box.r}`).join('') });
		labels.replaceChildren(
			...v.xTicks.map(([x, s]) => el('text', { x: f(X(x)), y: f(Y(0) - 9), 'text-anchor': 'middle', style: `font-size:15px;${halo}` }, s)),
			...v.yTicks.map(([y, s]) => el('text', { x: box.l - 6, y: f(Y(y) + 5), 'text-anchor': 'end', style: 'font-size:15px' }, s)),
		);
		set(level, { d: `M${box.l} ${f(Y(v.E))}H${box.r}` });
		const u = v.U(v.x);
		const ek = Math.max(0, v.E - u);
		const px = Y(u) - Y(v.E);
		set(bar, { x1: f(X(v.x)), x2: f(X(v.x)), y1: f(Y(u)), y2: f(Y(u + ek)) });
		set(dot, { cx: f(X(v.x)), cy: f(Y(u)) });
		ring.style.display = v.turn && v.turn <= v.xMax ? '' : 'none';
		if (v.turn) set(ring, { cx: f(X(v.turn)), cy: f(Y(v.E)) });
		nk.style.display = px > 22 ? '' : 'none';
		// on the left of the bar: the curve rises on its right
		set(nk, { x: f(X(v.x) - 9), y: f((Y(u) + Y(v.E)) / 2 + 1) });
		// the letter E: under the axis at the left end, where the curve has not begun yet; over the axis at the right end
		const e = Y(v.E);
		set(nE, v.E >= 0 ? { x: box.r - 32, y: f(e - 6) } : { x: box.l + 7, y: f(e - Y(0) > 24 ? e - 6 : e + 17) });
	};
	return { X, Y, draw };
};

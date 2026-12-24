/**
 * Everything that moves on a coordinate plane (Plane.astro): curves, areas, points, handles. Every thing has a key: called again with the same key
 * it is moved, not added. The coordinates are the values of the axes.
 *
 *   const p = plane(root.querySelector('[data-plane]')!);
 *   p.curve('x', (t) => 2 + 3 * t, { color: 'blue' });
 *   p.area('s', sample(v, 0, 4), { color: 'gold' });
 *   p.dot('A', [2, 8], { color: 'gold' });
 *   p.text('A', [2, 8], 'A', { dx: 8, dy: -8 });
 *   p.handle('A', { name: 'Точка A', at: [2, 8], step: [0.5, 1], move: ([x, y]) => { … return [x, y]; }, say: () => '2 с, 8 м' });
 */
import { drag, el, NS, set } from '../ch/g7/kit';
import { areaOf, axes, pathOf, planeScale, sample, type Color, type PlaneSpec, type Pt } from './plane';
export * from './plane';

interface Look {
	color?: Color;
	dash?: boolean;
	thin?: boolean;
}
interface HandleOptions {
	/** for a screen reader: «Точка A» */
	name: string;
	at: Pt;
	/** the shift of one press of an arrow key, or the place where a key sends the handle ([±1, 0] or [0, ±1]): for an angle, whose steps are not equal shifts */
	step: Pt | ((key: Pt) => Pt);
	/** the pupil has pulled the handle to this place; returns where it really goes (on a node of the grid, on the curve) */
	move: (to: Pt) => Pt;
	/** what a screen reader says after a move */
	say?: () => string;
	color?: Color;
}

export const plane = (g: SVGGElement) => {
	let spec = JSON.parse(g.dataset.plane!) as PlaneSpec;
	let sc = planeScale(spec);
	const svg = g.ownerSVGElement!;
	// from the back to the front
	const layers = Object.fromEntries(['areas', 'lines', 'dots', 'texts', 'handles'].map((k) => [k, g.appendChild(document.createElementNS(NS, 'g'))]));
	const things = new Map<string, SVGElement>();
	const thing = <K extends keyof SVGElementTagNameMap>(layer: string, key: string, tag: K): SVGElementTagNameMap[K] => {
		const id = `${layer}:${key}`;
		if (!things.has(id)) things.set(id, layers[layer].appendChild(el(tag)));
		return things.get(id) as SVGElementTagNameMap[K];
	};
	const look = (base: string, { color = 'blue', dash, thin }: Look) => `${base} pl--${color}${dash ? ' is-dash' : ''}${thin ? ' is-thin' : ''}`;
	const f = (v: number) => v.toFixed(1);
	const handles = new Map<string, (at: Pt) => void>();

	const api = {
		get spec() {
			return spec;
		},
		/** the place of a value in the drawing */
		place: ([x, y]: Pt): Pt => [sc.X(x), sc.Y(y)],
		path(key: string, pts: Pt[], l: Look = {}) {
			set(thing('lines', key, 'path'), { class: look('pl__line', l), d: pathOf(spec, pts) });
		},
		curve(key: string, fn: (x: number) => number, l: Look & { from?: number; to?: number; n?: number } = {}) {
			api.path(key, sample(fn, l.from ?? spec.x.min ?? 0, l.to ?? spec.x.max, l.n), l);
		},
		/** between the points and the level `base` (zero) */
		area(key: string, pts: Pt[], l: { color?: Color; base?: number } = {}) {
			set(thing('areas', key, 'path'), { class: `pl__area pl--${l.color ?? 'gold'}`, d: areaOf(spec, pts, l.base) });
		},
		/** dashed lines from a point to both axes */
		drop(key: string, [x, y]: Pt) {
			const [zx, zy] = [sc.X(Math.max(spec.x.min ?? 0, 0)), sc.Y(Math.max(spec.y.min ?? 0, 0))];
			set(thing('lines', key, 'path'), { class: 'pl__drop', d: `M${f(zx)} ${f(sc.Y(y))}H${f(sc.X(x))}V${f(zy)}` });
		},
		dot(key: string, [x, y]: Pt, { color = 'gold', r = 5 }: { color?: Color; r?: number } = {}) {
			set(thing('dots', key, 'circle'), { class: `pl__dot pl--${color}`, cx: f(sc.X(x)), cy: f(sc.Y(y)), r });
		},
		/** `html` may hold <tspan class="t-i"> for a letter; dx and dy are pixels of the drawing */
		text(key: string, [x, y]: Pt, html: string, { anchor = 'start', dx = 0, dy = 0, color }: { anchor?: 'start' | 'middle' | 'end'; dx?: number; dy?: number; color?: Color } = {}) {
			const t = thing('texts', key, 'text');
			set(t, { class: `pl__t t-halo${color ? ` pl--${color}` : ''}`, x: f(sc.X(x) + dx), y: f(sc.Y(y) + dy), 'text-anchor': anchor });
			if (t.innerHTML !== html) t.innerHTML = html;
		},
		/** takes away everything with this key, or with a key that starts so when it ends with «*» */
		remove(key: string) {
			for (const [id, e] of things) {
				const own = id.slice(id.indexOf(':') + 1);
				if (own === key || (key.endsWith('*') && own.startsWith(key.slice(0, -1)))) {
					e.remove();
					things.delete(id);
				}
			}
		},
		/** a point to pull with a finger, a mouse or the arrow keys; returns a function that puts it on another place without calling `move` */
		handle(key: string, o: HandleOptions) {
			const h = thing('handles', key, 'g');
			set(h, { class: `pl__handle pl--${o.color ?? 'gold'}`, tabindex: 0, role: 'slider', 'aria-label': o.name });
			h.append(el('circle', { r: 20, fill: 'transparent' }), el('circle', { class: 'pl__ring', r: 10 }), el('circle', { class: 'pl__dot', r: 5 }));
			let at = o.at;
			const put = (to: Pt) => {
				at = to;
				h.setAttribute('transform', `translate(${f(sc.X(to[0]))} ${f(sc.Y(to[1]))})`);
				h.setAttribute('aria-valuetext', o.say?.() ?? '');
			};
			const go = (to: Pt) => put(o.move(to));
			drag(h, svg, { move: (p) => go([sc.x(p.x), sc.y(p.y)]) });
			h.addEventListener('keydown', (e) => {
				const d = ({ ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] } as Record<string, Pt>)[(e as KeyboardEvent).key];
				if (!d) return;
				e.preventDefault();
				go(typeof o.step === 'function' ? o.step(d) : [at[0] + d[0] * o.step[0], at[1] + d[1] * o.step[1]]);
			});
			put(at);
			handles.set(key, put);
			return put;
		},
		/** other axes: everything already drawn has to be drawn again by the model */
		rescale(next: PlaneSpec) {
			spec = next;
			sc = planeScale(next);
			g.querySelector('[data-axes]')!.innerHTML = axes(next);
		},
	};
	return api;
};

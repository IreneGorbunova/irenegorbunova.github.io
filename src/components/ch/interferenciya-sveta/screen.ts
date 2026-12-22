/**
 * The screen as it is seen: a black strip with the light on it, a ruler under the strip, the graph of the intensity over the
 * same axis and one or two movable marks. The one implementation for the double slit, the single slit and the grating.
 *
 * USE. An empty block in the markup, with the height reserved so that the page does not jump, and a call in the script:
 *
 *   <div data-screen style={`height: ${screenHeight({ marks: 2 })}px`}></div>
 *
 *   const s = newScreen(root.querySelector('[data-screen]')!, { range: [-30, 30], marks: 2, label: 'Яркость света на экране', onMarks: readouts });
 *   s.show({
 *     light: (x) => times(ofWave(530), share(x)),              // x in мм → LINEAR color (light.ts), 1 = full brightness
 *     curves: [{ f: share, color: ink(530) }],                 // x in мм → 0 … top, drawn over the strip
 *   });
 *   s.marks();                                                 // [−10, 10], мм
 *
 * Call show() again on every change of a control. The strip is averaged over each column of the device (`over` samples, in
 * linear light), and a curve keeps its highest and lowest value within a pixel, so narrow fringes neither flicker nor make
 * false patterns; raise `over` for peaks much narrower than a pixel. The exposure belongs to `light`: one for the picture.
 *
 * OPTIONS (ScreenOpts): the axis `range` in any `unit` (мм by default; x is in this unit everywhere: 380 … 760 with 'нм' is a
 * spectrum), `tick` the distance between the numbers of the ruler (by default 1, 2 or 5 · 10ⁿ, the least one that fits), `strip`
 * and `graph` the heights in px (graph 0: no graph), `top` the value at the top of the graph, `label` the words over the graph;
 * `marks` 0, 1 (a sight, «Визир») or 2 with their start `at` (one number for each), `markColor` a css color (blue by
 * default), `step` of an arrow key (with Shift ten steps) and of the rounding, `onMarks` called after every move.
 *
 * LOOK. One unit is one pixel of the page, laid out anew for every width; in «Полный экран» the drawing is `fsW` units wide and
 * grows with the screen. The strip is black in both themes, everything else follows the theme. The ruler chooses its numbers
 * so that they never touch. A mark is a thin line with a grip under the ruler, 34 px for a finger; mouse, touch, arrow keys.
 * The module brings its own styles (class prefix scr-), nothing else is needed on the page.
 */
import { bytes, type Rgb } from './light';

export interface Curve {
	/** x → 0 … top. */
	f: (x: number) => number;
	/** A css color; the color of the text by default. */
	color?: string;
	dash?: boolean;
	/** Tint the area under the curve. */
	fill?: boolean;
}
export interface Picture {
	light: (x: number) => Rgb;
	curves?: Curve[];
}
export interface ScreenOpts {
	range: [number, number];
	unit?: string;
	strip?: number;
	graph?: number;
	top?: number;
	label?: string;
	tick?: number;
	marks?: 0 | 1 | 2;
	at?: number[];
	markColor?: string;
	step?: number;
	onMarks?: (at: number[]) => void;
	over?: number;
	fsW?: number;
}

const PAD = 16; // room left and right of the axis for half a grip and half a number
const HEAD = 18; // the words over the graph
const RULER = 25; // ticks and numbers; the stem of a mark leaves the numbers free
const GRIPS = 36;
const [STRIP, GRAPH] = [54, 62];

/** The height of the whole screen, px. */
export const screenHeight = (o: Pick<ScreenOpts, 'strip' | 'graph' | 'marks'> = {}) => {
	const graph = o.graph ?? GRAPH;
	return (graph ? HEAD + graph : 0) + (o.strip ?? STRIP) + RULER + (o.marks ? GRIPS : 0);
};

const CSS = `
.scr { position: relative; }
.scr canvas { position: absolute; display: block; background: #000; }
.scr svg { position: absolute; inset: 0; display: block; width: 100%; height: 100%; user-select: none; -webkit-user-select: none; }
.scr text { font-family: var(--__sl-font); font-size: 12.5px; fill: var(--sl-color-gray-1); font-variant-numeric: tabular-nums; }
.scr .scr-frame { fill: none; stroke: var(--sl-color-gray-3); stroke-width: 1; }
.scr .scr-tick { fill: none; stroke: var(--sl-color-gray-2); stroke-width: 1; }
.scr .scr-curve { fill: none; stroke: var(--sl-color-white); stroke-width: 1.8; stroke-linejoin: round; }
.scr .scr-area { stroke: none; opacity: 0.22; }
.scr .scr-mark { cursor: ew-resize; touch-action: none; color: var(--scr-mark, var(--ig-vx)); outline: none; }
.scr .scr-under { stroke: #000; stroke-width: 3.4; opacity: 0.7; }
.scr .scr-line { stroke: #fff; stroke-width: 1.4; }
.scr .scr-stem { stroke: currentColor; stroke-width: 1.6; }
.scr .scr-grip { fill: currentColor; stroke: var(--sl-color-bg); stroke-width: 1.5; }
.scr .scr-hit { fill: transparent; stroke: transparent; }
.scr .scr-mark:focus-visible .scr-hit { stroke: var(--sl-color-white); stroke-width: 1.6; stroke-dasharray: 4 3; }
.scr .scr-span { fill: none; stroke: var(--scr-mark, var(--ig-vx)); stroke-width: 1.4; }
`;
const addStyles = () => {
	if (document.querySelector('style[data-scr]')) return;
	const st = document.createElement('style');
	st.dataset.scr = '';
	st.textContent = CSS;
	document.head.append(st);
};
const mk = <K extends keyof SVGElementTagNameMap>(p: Element, tag: K, a: Record<string, string | number> = {}, text?: string) => {
	const e = document.createElementNS('http://www.w3.org/2000/svg', tag);
	for (const [k, v] of Object.entries(a)) e.setAttribute(k, String(v));
	if (text !== undefined) e.textContent = text;
	p.append(e);
	return e;
};
const f1 = (v: number) => v.toFixed(1);
/** The least of 1, 2, 5, 10, 20 … (and 0,5; 0,2 …) that is not below v. */
const nice = (v: number) => {
	const p = 10 ** Math.floor(Math.log10(v));
	return (v / p <= 1 ? 1 : v / p <= 2 ? 2 : v / p <= 5 ? 5 : 10) * p;
};

export const newScreen = (host: HTMLElement, o: ScreenOpts) => {
	addStyles();
	host.classList.add('scr');
	if (o.markColor) host.style.setProperty('--scr-mark', o.markColor);
	const { unit = 'мм', strip = STRIP, graph = GRAPH, top = 1, label = '', marks: count = 0, step = 0.1, over = 4, fsW = 640 } = o;
	const H = screenHeight(o);
	const yStrip = graph ? HEAD + graph : 0;
	const yRuler = yStrip + strip;
	const yGrip = yRuler + RULER + GRIPS / 2;
	const canvas = document.createElement('canvas');
	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	host.replaceChildren(canvas, svg);
	const back = mk(svg, 'g');
	const lines = mk(svg, 'g');
	const front = mk(svg, 'g');
	let [a, b] = o.range;
	let W = 0;
	let picture: Picture | null = null;
	let at: number[] = (o.at ?? (count === 1 ? [(a + b) / 2] : [a + (b - a) / 3, b - (b - a) / 3])).slice(0, count);
	const X = (x: number) => PAD + ((x - a) / (b - a)) * (W - 2 * PAD);

	const paint = () => {
		if (!picture || !(W > 0)) return;
		const { light, curves = [] } = picture;
		// ---- the light: each column is the mean of `over` places inside it
		const n = canvas.width;
		const ctx = canvas.getContext('2d')!;
		const row = ctx.createImageData(n, 1);
		for (let i = 0; i < n; i++) {
			const sum: Rgb = [0, 0, 0];
			for (let j = 0; j < over; j++) {
				const c = light(a + ((b - a) * (i + (j + 0.5) / over)) / n);
				sum[0] += c[0] / over;
				sum[1] += c[1] / over;
				sum[2] += c[2] / over;
			}
			row.data.set([...bytes(sum), 255], 4 * i);
		}
		for (let y = 0; y < canvas.height; y++) ctx.putImageData(row, 0, y);
		// ---- the curves: the lowest and the highest value of every pixel
		lines.replaceChildren();
		if (!graph) return;
		const Y = (v: number) => yStrip - 2 - (Math.min(v, top * 1.02) / top) * (graph - 4);
		const m = Math.round(W - 2 * PAD);
		for (const c of curves) {
			// a point at every pixel, and between two of them the peak or the dip that lies there
			const per = 2 * over;
			const v = Array.from({ length: m * per + 1 }, (_, i) => c.f(a + ((b - a) * i) / (m * per)));
			let d = '';
			const to = (i: number) => (d += `${d ? 'L' : 'M'}${(PAD + ((W - 2 * PAD) * i) / (m * per)).toFixed(2)} ${f1(Y(v[i]))}`);
			for (let i = 0; i < m * per; i += per) {
				to(i);
				let [lo, hi] = [i, i];
				for (let j = i + 1; j <= i + per; j++) {
					if (v[j] < v[lo]) lo = j;
					if (v[j] > v[hi]) hi = j;
				}
				for (const j of [Math.min(lo, hi), Math.max(lo, hi)]) if (j > i && j < i + per) to(j);
			}
			to(m * per);
			if (c.fill) mk(lines, 'path', { class: 'scr-area', d: `${d}V${yStrip}H${PAD}Z` }).style.fill = c.color ?? 'var(--sl-color-white)';
			const p = mk(lines, 'path', { class: 'scr-curve', d, ...(c.dash ? { 'stroke-dasharray': '5 4' } : {}) });
			if (c.color) p.style.stroke = c.color;
		}
	};

	// ---- the marks
	const span = count === 2 ? mk(front, 'path', { class: 'scr-span' }) : null;
	const grips = at.map((_, i) => {
		const g = mk(front, 'g', { class: 'scr-mark', tabindex: 0, role: 'slider', 'aria-label': `${count === 1 ? 'Визир' : `Метка ${i + 1}`}: двигайте мышью, пальцем или стрелками` });
		mk(g, 'path', { class: 'scr-under', d: `M0 ${yStrip}V${yRuler}` });
		mk(g, 'path', { class: 'scr-stem', d: `M0 ${graph ? HEAD : 0}V${yStrip}M0 ${yRuler}v9M0 ${yRuler + 24}V${yGrip}` });
		mk(g, 'path', { class: 'scr-line', d: `M0 ${yStrip}V${yRuler}` });
		mk(g, 'circle', { class: 'scr-hit', r: 17, cy: yGrip });
		mk(g, 'circle', { class: 'scr-grip', r: 9, cy: yGrip });
		return g;
	});
	const place = () => {
		if (!count || !(W > 0)) return;
		grips.forEach((g, i) => {
			g.setAttribute('transform', `translate(${f1(X(at[i]))} 0)`);
			g.setAttribute('aria-valuenow', at[i].toFixed(2));
			g.setAttribute('aria-valuemin', String(a));
			g.setAttribute('aria-valuemax', String(b));
		});
		if (!span) return;
		const [l, r] = [Math.min(...at), Math.max(...at)].map(X);
		span.setAttribute('d', r - l > 30 ? `M${f1(l + 12)} ${yGrip}H${f1(r - 12)}m-5 -3.5l5 3.5l-5 3.5M${f1(l + 17)} ${yGrip - 3.5}l-5 3.5l5 3.5` : '');
	};
	const move = (i: number, x: number) => {
		const v = Math.min(b, Math.max(a, Math.round(x / step) * step));
		at = at.map((u, j) => (j === i ? v : u));
		place();
		o.onMarks?.([...at]);
	};
	grips.forEach((g, i) => {
		let off: number | null = null;
		const px = (e: PointerEvent) => {
			const r = svg.getBoundingClientRect();
			return ((e.clientX - r.left) / r.width) * W;
		};
		g.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });
		g.addEventListener('pointerdown', (e) => {
			off = X(at[i]) - px(e);
			g.setPointerCapture(e.pointerId);
			g.focus({ preventScroll: true });
			e.preventDefault();
		});
		g.addEventListener('pointermove', (e) => {
			if (off !== null) move(i, a + ((px(e) + off - PAD) / (W - 2 * PAD)) * (b - a));
		});
		for (const s of ['pointerup', 'pointercancel']) g.addEventListener(s, () => (off = null));
		g.addEventListener('keydown', (e) => {
			const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
			if (!d) return;
			e.preventDefault();
			move(i, at[i] + d * step * (e.shiftKey ? 10 : 1));
		});
	});

	// ---- frame, ruler, words
	const lay = () => {
		back.replaceChildren();
		svg.setAttribute('viewBox', `0 0 ${f1(W)} ${H}`);
		const w = W - 2 * PAD;
		Object.assign(canvas.style, { left: `${(100 * PAD) / W}%`, width: `${(100 * w) / W}%`, top: `${(100 * yStrip) / H}%`, height: `${(100 * strip) / H}%` });
		mk(back, 'rect', { class: 'scr-frame', x: PAD - 0.5, y: yStrip - 0.5, width: f1(w + 1), height: strip + 1 });
		if (graph && label) mk(back, 'text', { x: PAD, y: 12 }, label);
		const big = o.tick ?? nice((44 * (b - a)) / w);
		const small = [10, 5, 2, 1].map((k) => big / k).find((s) => (s * w) / (b - a) >= 4.4)!;
		const digits = Math.max(0, -Math.floor(Math.log10(big) + 1e-9));
		const [i0, i1] = [Math.ceil(a / small - 1e-6), Math.floor(b / small + 1e-6)];
		const per = Math.round(big / small);
		let d = '';
		for (let i = i0; i <= i1; i++) d += `M${f1(X(i * small))} ${yRuler + 1}v${i % per === 0 ? 9 : per === 10 && i % 5 === 0 ? 6.5 : 4}`;
		mk(back, 'path', { class: 'scr-tick', d });
		const last = Math.floor(b / big + 1e-6);
		for (let i = Math.ceil(a / big - 1e-6); i <= last; i++) {
			const s = (i * big).toFixed(digits).replace('.', ',').replace('-', '−');
			const end = i === last;
			// the last number carries the unit and stays inside the drawing
			const t = mk(back, 'text', { x: f1(X(i * big)), y: yRuler + 21, 'text-anchor': 'middle' }, end ? `${s} ${unit}` : s);
			if (end) t.setAttribute('x', f1(Math.min(X(i * big) + unit.length * 4.4, W - t.getComputedTextLength() / 2 - 1)));
		}
		place();
		paint();
	};
	let seen = 0;
	const fitWidth = () => {
		const px = parseFloat(getComputedStyle(host).width); // the layout size, without the scale of «Полный экран»
		if (!(px > 0) || px === seen) return;
		seen = px;
		const full = !!host.closest('.igf-view') && px > 440;
		const z = full ? px / fsW : 1;
		W = px / z;
		host.style.height = `${f1(H * z)}px`;
		canvas.width = Math.round((px - 2 * PAD * z) * Math.min(3, window.devicePixelRatio || 1) * (full ? 1.5 : 1));
		canvas.height = 2;
		lay();
	};
	new ResizeObserver(fitWidth).observe(host);
	fitWidth();
	return {
		/** Draws the light and the curves. */
		show: (p: Picture) => {
			picture = p;
			paint();
		},
		/** The positions of the marks, in the unit of the axis. */
		marks: () => [...at],
		setMarks: (m: number[]) => {
			at = m.slice(0, count);
			place();
			o.onMarks?.([...at]);
		},
		/** Another part of the screen; the marks stay where they are, limited to it. */
		setRange: (r: [number, number]) => {
			[a, b] = r;
			at = at.map((v) => Math.min(b, Math.max(a, v)));
			if (W > 0) lay();
			o.onMarks?.([...at]);
		},
	};
};
export type Screen = ReturnType<typeof newScreen>;

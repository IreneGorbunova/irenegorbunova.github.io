/**
 * The diagram of stars: temperature (logarithmic, 50 000 → 2500 К from left to right) and luminosity (logarithmic, 10⁻⁵ … 10⁶ L☉), one drawing for all its
 * figures. The pale band is the main sequence (MS in stars.ts); the lines of equal radii are L = R²(T/T☉)⁴.
 */
import { CLASSES, MS, luminosity } from './stars';
import { f1, label, mk, uid } from './draw';

export const T_RANGE: [number, number] = [50000, 2500];
export const L_RANGE: [number, number] = [1e-5, 1e6];
export interface Box {
	x: number;
	y: number;
	w: number;
	h: number;
}
const lg = Math.log10;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const ten = (n: number) => (n ? `10${n < 0 ? '⁻' : ''}${SUP[Math.abs(n)]}` : '1');

export const axes = (b: Box) => {
	const kx = b.w / lg(T_RANGE[0] / T_RANGE[1]);
	const ky = b.h / lg(L_RANGE[1] / L_RANGE[0]);
	return {
		X: (T: number) => b.x + kx * lg(T_RANGE[0] / T),
		Y: (L: number) => b.y + ky * lg(L_RANGE[1] / L),
		T: (x: number) => T_RANGE[0] / 10 ** ((x - b.x) / kx),
		L: (y: number) => L_RANGE[1] / 10 ** ((y - b.y) / ky),
		/** px of one decade of T and of L */
		kx,
		ky,
	};
};
export type Axes = ReturnType<typeof axes>;
/** The box of the plot inside a place of the drawing: room for the numbers on the left, the letters above, the temperatures below. */
export const plotIn = (x: number, y: number, w: number, h: number): Box => ({ x: x + 42, y: y + 22, w: w - 50, h: h - 62 });

export const diagram = (p: Element, b: Box) => {
	const a = axes(b);
	const { X, Y } = a;
	const clip = uid('plot');
	mk(mk(p, 'clipPath', { id: clip }), 'rect', { x: f1(b.x), y: f1(b.y), width: f1(b.w), height: f1(b.h) });
	const right = b.x + b.w;
	const low = b.y + b.h;
	let grid = '';
	for (let n = -4; n <= 6; n += 2) {
		if (n < 6) grid += `M${f1(b.x)} ${f1(Y(10 ** n))}H${f1(right)}`;
		label(p, ten(n), b.x - 6, Y(10 ** n) + (n === 6 ? 8 : 4), 't-num', 'end');
	}
	let ticks = '';
	for (const T of [30000, 10000, 6000, 3000]) {
		grid += `M${f1(X(T))} ${f1(b.y)}V${f1(low)}`;
		ticks += `M${f1(X(T))} ${f1(low)}v5`;
		if (T === 6000 && b.w < 270) continue; // no room between its neighbors
		label(p, T >= 10000 ? `${T / 1000}\u202f000` : String(T), X(T), low + 18, 't-num');
	}
	mk(p, 'path', { class: 'zv-grid', d: grid });
	// the letters of the classes over their part of the axis
	CLASSES.forEach(([id, cool], i) => {
		const [hot, end] = [i ? CLASSES[i - 1][1] : T_RANGE[0], Math.max(cool, T_RANGE[1])];
		label(p, id, (X(hot) + X(end)) / 2, b.y - 8, 't-strong');
		if (i) ticks += `M${f1(X(hot))} ${f1(b.y)}v-6`;
	});
	const plot = mk(p, 'g', { 'clip-path': `url(#${clip})` });
	mk(plot, 'path', { class: 'zv-band', d: `M${MS.map(([, L, T]) => `${f1(X(T))} ${f1(Y(L))}`).join('L')}` });
	const iso = mk(plot, 'g');
	mk(p, 'path', { class: 'zv-frame', d: `M${f1(b.x)} ${f1(b.y)}H${f1(right)}V${f1(low)}H${f1(b.x)}Z${ticks}` });
	label(p, '<tspan class="t-i">T</tspan>, К', right, low + 34, 't-small', 'end');
	label(p, '<tspan class="t-i">L</tspan>/<tspan class="t-i">L</tspan><tspan class="t-sub" dy="3">☉</tspan>', b.x - 38, b.y - 8, 't-small', 'start');
	/** Where the other kinds of stars lie, pale like the band: giants, supergiants, white dwarfs. */
	const regions = () => {
		const at = (T: number, L: number) => `${f1(X(T))} ${f1(Y(L))}`;
		mk(plot, 'path', { class: 'zv-band', style: 'stroke-width:26', d: `M${at(5000, 40)}L${at(3750, 700)}M${at(20000, 150000)}L${at(3600, 120000)}M${at(28000, 0.03)}L${at(7000, 0.0004)}` });
	};
	/** The names of the groups beside their places. */
	const groups = () => {
		const g = mk(p, 'g');
		const name = (s: string, T: number, L: number, turn = 0) => {
			const t = label(g, s, 0, 0, 'zv-group t-halo');
			t.setAttribute('transform', `translate(${f1(X(T))} ${f1(Y(L))}) rotate(${f1(turn)})`);
		};
		const slim = b.w < 300;
		// along the band, under it: its slope between 30 000 and 10 800 К
		const turn = (Math.atan2(Y(80) - Y(20000), X(10800) - X(30000)) * 180) / Math.PI;
		name('главная последовательность', slim ? 23300 : 25300, slim ? 830 : 1130, turn);
		name('сверхгиганты', 14000, 420000);
		name('красные', slim ? 6900 : 6000, slim ? 480 : 800);
		name('гиганты', slim ? 6900 : 6000, slim ? 105 : 230);
		name('белые карлики', slim ? 10000 : 9000, 0.006);
		return g;
	};
	/** The lines of equal radii with their names at the edge of the plot. */
	const radii = (Rs: number[]) => {
		for (const R of Rs) {
			mk(iso, 'path', { class: 'zv-iso', d: `M${f1(X(T_RANGE[0]))} ${f1(Y(luminosity(R, T_RANGE[0])))}L${f1(X(T_RANGE[1]))} ${f1(Y(luminosity(R, T_RANGE[1])))}` });
			// the name lies on the line where no other name stands; on the cool side it ends there, on the hot side it begins
			const T = R < 0.05 ? 4700 : R < 0.5 ? 19000 : R < 5 ? 28000 : R < 500 ? 2750 : 3900;
			const t = label(iso, `${String(R).replace('.', ',')}\u00a0<tspan class="t-i">R</tspan><tspan class="t-sub" dy="3">☉</tspan>`, X(T), Y(luminosity(R, T)) + (R === 1 ? 14 : -4), 't-small t-halo', T > 3900 ? 'start' : 'end');
			t.setAttribute('data-iso', String(R));
		}
		return iso;
	};
	return { ...a, plot, radii, regions, groups };
};

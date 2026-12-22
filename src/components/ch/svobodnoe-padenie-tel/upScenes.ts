/**
 * The column on the left of the graphs of UpGraphTask.astro: the body stands where it starts, and once a question is answered it flies again and
 * again in real time, while a dot runs along the graph. The height comes from the graph (velocityGraph.ts), so the two always agree.
 */
import { set } from '../g7/kit';
import { add, n1, type Scene } from '../g7/taskScenes';
import { sinceDone, vector } from '../g9/taskVector';
import { motion, scale, type GraphData } from './velocityGraph';

type Place = 'ball' | 'fountain' | 'moon' | 'floor' | 'bridge';
export interface Setup {
	place: Place;
	/** heights of the lowest and the highest place of the body, from the start, m */
	low: number;
	high: number;
	/** the first question whose graph is the one of this flight (default 0) */
	from?: number;
}
const X = 40; // the body's path
const [TOP, BOTTOM] = [34, 236]; // the places of the highest and the lowest point
const PAUSE = 1.2; // s between two flights

const backs: Record<Place, (g: Element, Y: (h: number) => number) => void> = {
	ball: (g) => {
		add(g, 'rect', { class: 'upg-sky', x: 0, y: 0, width: 82, height: 270 });
		add(g, 'rect', { class: 'upg-grass', x: 0, y: BOTTOM + 6, width: 82, height: 28 });
	},
	fountain: (g) => {
		add(g, 'rect', { class: 'upg-sky', x: 0, y: 0, width: 82, height: 270 });
		add(g, 'path', { class: 'upg-water', d: 'M6 246H74V258H6Z' });
		add(g, 'path', { class: 'upg-stone', d: 'M2 240H10V256H70V240H78V266H2Z' });
		add(g, 'path', { class: 'upg-steel', d: `M${X - 4} 256V${BOTTOM + 2}h8V256Z` });
		add(g, 'path', { class: 'upg-jet', d: `M${X - 2} ${BOTTOM}L${X - 5} ${TOP + 10}Q${X} ${TOP - 8} ${X + 5} ${TOP + 10}L${X + 2} ${BOTTOM}Z` });
	},
	moon: (g) => {
		add(g, 'rect', { class: 'upg-space', x: 0, y: 0, width: 82, height: 270 });
		for (const [x, y] of [[8, 30], [66, 52], [20, 84], [72, 120], [10, 150], [64, 176], [22, 196], [58, 18]]) add(g, 'circle', { class: 'upg-star', cx: x, cy: y, r: 1 });
		add(g, 'rect', { class: 'upg-moon', x: 0, y: BOTTOM + 6, width: 82, height: 28 });
		add(g, 'path', { class: 'upg-crater', d: 'M10 252a9 2.6 0 1 0 18 0a9 2.6 0 1 0 -18 0M52 260a7 2 0 1 0 14 0a7 2 0 1 0 -14 0' });
	},
	floor: (g) => {
		add(g, 'rect', { class: 'upg-wall', x: 0, y: 0, width: 82, height: 270 });
		add(g, 'rect', { class: 'upg-wood', x: 0, y: BOTTOM + 7, width: 82, height: 27 });
		add(g, 'path', { class: 'upg-slat', d: `M0 ${BOTTOM + 16}H82M26 ${BOTTOM + 7}v9M60 ${BOTTOM + 16}v18` });
	},
	bridge: (g, Y) => {
		add(g, 'rect', { class: 'upg-sky', x: 0, y: 0, width: 82, height: 270 });
		add(g, 'rect', { class: 'upg-water', x: 0, y: BOTTOM, width: 82, height: 34 });
		add(g, 'path', { class: 'upg-wave', d: `M4 ${BOTTOM + 10}q5 -3 10 0t10 0M44 ${BOTTOM + 18}q5 -3 10 0t10 0` });
		add(g, 'path', { class: 'upg-stone', d: `M0 ${Y(0) + 2}H22V${Y(0) + 13}H0Z` });
		add(g, 'path', { class: 'upg-rail', d: `M1 ${Y(0) - 14}H20M4 ${Y(0) + 2}v-16M12 ${Y(0) + 2}v-16M20 ${Y(0) + 2}v-16` });
	},
};
export const scene =
	({ place, low, high, from = 0 }: Setup, graph: GraphData): Scene =>
	(svg) => {
		const Y = (h: number) => BOTTOM - ((h - low) / (high - low)) * (BOTTOM - TOP);
		const g = svg.querySelector('[data-column]')!;
		backs[place](g, Y);
		const v = vector(g, { cls: 'is-blue' });
		const body = add(g, 'circle', { class: `upg-body upg-body--${place}`, r: place === 'fountain' ? 4 : 6.5 });
		const { X: GX, Y: GY } = scale(graph);
		const dot = add(svg, 'circle', { class: 'upg-dot', r: 5 });
		const m = motion(graph.lines);
		const K = 34 / Math.max(...graph.lines.flat().map((p) => Math.abs(p[1])));
		const since = sinceDone();
		return (f) => {
			const time = since(f);
			const t = Math.min(m.end, time > 0.5 ? (time - 0.5) % (m.end + PAUSE) : 0);
			const { v: vy, y } = m.at(t);
			set(body, { cx: X, cy: n1(Y(y)) });
			v.at(X + 15, Y(y), 0, -vy * K);
			set(dot, { cx: n1(GX(t)), cy: n1(GY(vy)), opacity: f.done && f.q >= from ? 1 : 0 });
		};
	};

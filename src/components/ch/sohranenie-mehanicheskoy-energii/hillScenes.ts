/**
 * The moving pictures of HillEnergyTask.astro: the body waits at the start; once a question is answered it runs along the track again and again, and
 * the columns show its energies: potential gold, kinetic blue, their sum green (the colors of the chapter). The motion: tracks.ts.
 */
import { set } from '../g7/kit';
import { add, n1, show, type Scene } from '../g7/taskScenes';
import { sinceDone, vector } from '../g9/taskVector';
import { GROUND, ride, tracks } from './tracks';

interface Setup {
	body: 'ball' | 'car' | 'toy';
	/** the left lower corner of the columns and the height of the whole energy, px */
	bars: { x: number; y: number; h: number };
	/** the columns stand there from the start with this share of potential energy (the question is about them) */
	given?: number;
	/** the velocity at the start has an arrow */
	push?: boolean;
	/** s between two rides */
	pause: number;
}
const setups: Setup[] = [
	{ body: 'ball', bars: { x: 226, y: 112, h: 80 }, pause: 1 },
	{ body: 'car', bars: { x: 226, y: 118, h: 86 }, pause: 1 },
	{ body: 'ball', bars: { x: 246, y: 176, h: 112 }, given: 0.25, pause: 0.4 },
	{ body: 'ball', bars: { x: 58, y: 104, h: 76 }, push: true, pause: 1 },
	{ body: 'toy', bars: { x: 247, y: 122, h: 94 }, pause: 1 },
];
const NAMES = [['п', 'ep'], ['к', 'ek'], ['', 'e']];

export const scenes: Scene[] = setups.map((o, i) => (svg) => {
	const track = tracks[i];
	const g = svg.querySelector('[data-stage]')!;
	const line = `M${track.pts.map((p) => `${n1(p.x)} ${n1(p.y)}`).join('L')}`;
	add(g, 'rect', { class: 'sme-sky', width: 340, height: 270 });
	if (i === 1 || i === 4) {
		// rails on props, a loop of a toy track
		let props = '';
		if (i === 1) for (const p of track.pts.filter((_, k) => k % 48 === 0)) if (p.y < GROUND - 8) props += `M${n1(p.x)} ${n1(p.y + 4)}V${GROUND + 6}`;
		add(g, 'path', { class: 'het-prop', d: props });
		add(g, 'rect', { class: i === 1 ? 'sme-grass' : 'het-floor', y: GROUND + 6, width: 340, height: 34 });
		add(g, 'path', { class: 'het-rail', d: i === 1 ? line.replace('M', `M0 ${track.pts[0].y}L`) : line });
	} else {
		const { x: x0 } = track.pts[0];
		const { x: x1 } = track.pts.at(-1)!;
		const edge = i === 2 ? `L${x1 + 7} ${n1(track.pts.at(-1)!.y)}V${GROUND + 9}H${x0 - 7}V${n1(track.pts[0].y)}` : `L340 ${n1(track.pts.at(-1)!.y)}V270H0V${n1(track.pts[0].y)}`;
		if (i === 2) add(g, 'rect', { class: 'sme-grass', y: GROUND + 9, width: 340, height: 31 });
		add(g, 'path', { class: i === 2 ? 'het-pipe' : 'sme-grass', d: `${line}${edge}Z` });
		add(g, 'path', { class: 'het-edge', d: line });
	}
	const body = add(g, 'g');
	if (o.body === 'ball') add(body, 'circle', { class: 'sme-ball', cy: -7, r: 7 });
	else {
		const s = o.body === 'toy' ? 0.8 : 1;
		const car = add(body, 'g', { transform: `scale(${s})` });
		add(car, 'path', { class: 'het-car', d: 'M-15 -6V-15Q-15 -18 -12 -18H-5V-12H4V-18H8Q15 -16 16 -6Z' });
		for (const x of [-9, 9]) add(car, 'circle', { class: 'het-wheel', cx: x, cy: -4.5, r: 4.5 });
	}
	const v0 = o.push ? vector(g, { cls: 'is-blue' }) : null;
	const start = track.pts[0];
	v0?.at(start.x + 26, start.y - 7, 40, 0);

	const { x, y, h } = o.bars;
	const bars = add(g, 'g');
	add(bars, 'rect', { class: 'het-card', x: x - 9, y: y - h - 14, width: 100, height: h + 38, rx: 8 });
	add(bars, 'path', { class: 'sme-bar-ref', d: `M${x - 3} ${y - h}h88` });
	const columns = NAMES.map(([sub, name], k) => {
		const cx = x + 13 + k * 28;
		const col = add(bars, 'rect', { class: `sme-bar--${name}`, x: cx - 9, width: 18 });
		const t = add(bars, 'text', { class: `het-name sme-bar-name--${name}`, x: cx, y: y + 16, 'text-anchor': 'middle' }, 'E');
		t.append(add(t, 'tspan', { dy: 4 }, sub));
		return (share: number) => set(col, { y: n1(y - share * h), height: n1(share * h) });
	});
	add(bars, 'path', { class: 'sme-bar-base', d: `M${x - 3} ${y}h88` });
	const r = ride(track);
	const since = sinceDone();
	return (f) => {
		const time = since(f);
		const t = f.done ? (Math.max(0, time - 0.6) % (r.end + o.pause)) : 0;
		const p = r.at(t);
		set(body, { transform: `translate(${n1(p.x)} ${n1(p.y)}) rotate(${n1(p.turn)})`, opacity: t > r.end && i !== 2 ? 0 : 1 });
		if (v0) show(v0.root, f.done && time > 0.6 ? 0 : 1);
		const ep = o.given !== undefined && !(f.done && time > 0.6) ? o.given : Math.min(1, Math.max(0, (GROUND - p.y) / track.k / track.H));
		columns[0](ep);
		columns[1](1 - ep);
		columns[2](1);
		show(bars, o.given !== undefined ? 1 : f.done);
	};
});

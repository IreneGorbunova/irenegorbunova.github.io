/**
 * The things that stand in several figures of the chapter: a photon, an atom with its state, an electron, the box of a source.
 * A photon is the wave packet of «Фотоэффект»; the crests of a shorter wave stand closer, but not to scale (90 нм to 2000 нм become
 * 3 to 11 px). Visible light has its own color, ultraviolet and infrared are gray and carry a label.
 */
import { packet } from '../fotoeffekt/draw';
import { ink } from '../interferenciya-sveta/light';
import { zone } from './atom';
import { f1, mk, uid } from './ui';

export const PACKET = 38; // px
/** The drawn distance of the crests, px. */
const crests = (nm: number) => Math.min(11, Math.max(3, 5 * (nm / 300) ** 0.42));
/** The color of a photon. */
export const photonInk = (nm: number) => (zone(nm) === 'visible' ? ink(nm) : 'var(--sl-color-gray-3)');
export const zoneName = (nm: number) => ({ uv: 'УФ', visible: '', ir: 'ИК' })[zone(nm)];

/** A photon in `p`: move(x, y, angle) puts its middle, fade(0 … 1) sets its opacity, `label` false leaves out «УФ» and «ИК». */
export const photon = (p: Element, nm: number, label = true, len = PACKET, amp = 5.5) => {
	const g = mk(p, 'g', { class: 'atm-photon' });
	mk(g, 'path', { d: packet(0, 0, 0, len, crests(nm), amp), stroke: photonInk(nm) });
	const name = label ? zoneName(nm) : '';
	const t = name ? mk(g, 'text', { class: 't-small t-halo', 'text-anchor': 'middle' }, name) : null;
	return {
		g,
		move: (x: number, y: number, angle = 0) => {
			g.setAttribute('transform', `translate(${f1(x)} ${f1(y)}) rotate(${f1((angle * 180) / Math.PI)})`);
			t?.setAttribute('transform', `rotate(${f1((-angle * 180) / Math.PI)}) translate(0 -10)`);
		},
		fade: (o: number) => g.setAttribute('opacity', o.toFixed(2)),
		remove: () => g.remove(),
	};
};
export type Photon = ReturnType<typeof photon>;

/**
 * An atom of the radius r: the nucleus (enlarged), a soft cloud of the electron, the outline. set(k): 0 the ground state (gray outline),
 * 1 an excited state (a ring of the accent color, a wider cloud); set(k, true) without the electron.
 */
export const atomIcon = (p: Element, x: number, y: number, r: number) => {
	const g = mk(p, 'g', { transform: `translate(${f1(x)} ${f1(y)})` });
	const id = uid('atom');
	const grad = mk(g, 'radialGradient', { id });
	for (const [at, o] of [[0, 0.75], [0.45, 0.42], [1, 0]]) mk(grad, 'stop', { offset: at, 'stop-color': 'var(--atm-e)', 'stop-opacity': o });
	const cloud = mk(g, 'circle', { fill: `url(#${id})` });
	const rim = mk(g, 'circle', { class: 'atm-rim', r });
	const ring = mk(g, 'circle', { class: 'atm-ring', r: r + 1 });
	mk(g, 'circle', { class: 'atm-nucleus', r: Math.max(2.2, r * 0.11) });
	const set = (k: number, bare = false) => {
		cloud.setAttribute('r', f1(r * (0.7 + 0.28 * k)));
		cloud.setAttribute('opacity', bare ? '0' : '1');
		rim.setAttribute('opacity', (1 - k).toFixed(2));
		ring.setAttribute('opacity', k.toFixed(2));
		rim.classList.toggle('is-bare', bare);
	};
	set(0);
	return { g, set };
};

/** An electron: a blue ball with a minus when it is big enough. */
export const electronDot = (p: Element, r = 5) => {
	const g = mk(p, 'g');
	mk(g, 'circle', { class: 'atm-e', r });
	if (r >= 4.5) mk(g, 'path', { class: 'atm-minus', d: `M${f1(-r * 0.5)} 0H${f1(r * 0.5)}` });
	return { g, move: (x: number, y: number) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`) };
};

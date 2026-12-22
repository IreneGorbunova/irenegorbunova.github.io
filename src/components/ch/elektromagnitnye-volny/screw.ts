/**
 * A right-hand screw on the line of the wave, turned from E⃗ to B⃗ by the short way: shared by WaveScrewPicture and
 * WaveDirTask. The thread is the right-hand helix r·(cos φ·E + sin φ·B) + p·φ·υ with υ = E × B, fixed on the screw and
 * turned with it. The handle is a bar across the end of the screw, along E at the start and along B after the quarter
 * turn. The advance is exaggerated: a quarter turn moves the screw by half its length, a real one by a quarter of the
 * distance between two threads.
 */
import { el, f1, headAt, type View } from './emwdraw';
import { cross, type Vec3 } from './emw';

/** The camera of both figures: yaw 32°, pitch 20° (evs.ts `view`). */
export const SCREW_VIEW: [number, number] = [(32 * Math.PI) / 180, (20 * Math.PI) / 180];
const ADV = 26; // advance in the quarter turn, px
const R = 6; // radius of the thread
const LEN = 52; // length of the threaded part
const TURN = 9; // thread pitch, px per turn
const HALF = 21; // half of the handle

/**
 * Draws the screw into `g`; `at` is the place of its handle end on the axis υ at the start (px from the common point,
 * negative: behind it), `k` scales the whole screw. Returns set(u, opacity), u = 0 … 1 of the quarter turn.
 */
export const screw = (g: Element, cam: View, o: { E: Vec3; B: Vec3; at: number; k?: number }) => {
	const v = cross(o.E, o.B);
	const k = o.k ?? 1;
	const P = (e: number, b: number, x: number) => {
		const [px, py, pz] = [0, 1, 2].map((i) => k * (o.E[i] * e + o.B[i] * b + v[i] * x));
		return cam.p(px, py, pz);
	};
	const xy = (p: { x: number; y: number }) => `${f1(p.x)} ${f1(p.y)}`;
	const box = el('g');
	const body = el('path', { class: 'scr-body' });
	const thread = el('path', { class: 'scr-thread' });
	const handle = el('path', { class: 'scr-handle' });
	const turn = el('path', { class: 'scr-turn' });
	const turnh = el('path', { class: 'scr-turnh' });
	box.append(body, thread, handle, turn, turnh);
	g.append(box);
	return (u: number, opacity = 1) => {
		box.setAttribute('opacity', opacity.toFixed(2));
		const x0 = o.at + ADV * u;
		const a = (u * Math.PI) / 2;
		body.setAttribute('d', `M${xy(P(0, 0, x0))}L${xy(P(0, 0, x0 + LEN))}`);
		// the visible half of each turn: the points of the helix nearer than the axis
		let d = '';
		let pen = false;
		const axisDepth = P(0, 0, 0).depth;
		for (let x = 6; x <= LEN; x += 0.4) {
			const ph = (2 * Math.PI * x) / TURN + a;
			const near = P(R * Math.cos(ph), R * Math.sin(ph), 0).depth > axisDepth;
			if (near) d += `${pen ? 'L' : 'M'}${xy(P(R * Math.cos(ph), R * Math.sin(ph), x0 + x))}`;
			pen = near;
		}
		thread.setAttribute('d', d);
		handle.setAttribute('d', `M${xy(P(HALF * Math.cos(a), HALF * Math.sin(a), x0))}L${xy(P(-HALF * Math.cos(a), -HALF * Math.sin(a), x0))}`);
		// the arc of the turn, from E toward B, beside the handle
		const RT = HALF + 13;
		const pts = Array.from({ length: 13 }, (_, i) => P(RT * Math.cos((i * Math.PI) / 26), RT * Math.sin((i * Math.PI) / 26), x0));
		turn.setAttribute('d', pts.slice(0, 12).map((p, i) => `${i ? 'L' : 'M'}${xy(p)}`).join(''));
		const [p1, p2] = [pts[10], pts[12]];
		turnh.setAttribute('d', headAt(p2.x, p2.y, p2.x - p1.x, p2.y - p1.y, 9, 4.6));
	};
};

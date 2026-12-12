/**
 * A coil seen from the side with its own magnetic field lines (SelfEmfPicture, EnergyLab).
 * Geometry: the axis is horizontal (y = yc), the turns are drawn as a helix of `turns` turns with pitch `pitch`; the front
 * half of every turn (solid, on top of the lines) runs from the top of the coil down to its bottom, the back half (faint,
 * behind the lines) runs back up. The current enters at the top of the first turn and leaves at the bottom of the last.
 * Direction: on the front halves the current goes down; with x right, y up and z toward the viewer the current at the
 * front point (0; 0; r) is (0; −1; 0), and r × v = (r; 0; 0), so the field inside the coil points to the right (gimlet
 * rule). The gray lines are parallel inside the coil, leave it at the right end and come back round the outside into the
 * left end. A line nearer the axis goes out farther, as for a real coil; their shapes only show the direction.
 * Density: `set(u)` with u = I/I_max from 0 to 1 shows the line pairs one after another (the axis line first), so the
 * number of lines through the turns grows with the current; the red arrowheads on the front halves show the current.
 */
import { el } from '../g7/kit';

export interface CoilGeom {
	x0: number; // the top of the first turn
	yc: number; // the axis
	r: number; // the radius of the turns
	turns: number;
	pitch: number;
	groups: number; // line groups: the axis line and groups − 1 pairs
	axis: [number, number]; // the ends of the axis line
}

const f1 = (v: number) => v.toFixed(1);
const B = (p0: number, p1: number, p2: number, p3: number, t: number) =>
	(1 - t) ** 3 * p0 + 3 * (1 - t) ** 2 * t * p1 + 3 * (1 - t) * t ** 2 * p2 + t ** 3 * p3;
const dB = (p0: number, p1: number, p2: number, p3: number, t: number) =>
	3 * (1 - t) ** 2 * (p1 - p0) + 6 * (1 - t) * t * (p2 - p1) + 3 * t ** 2 * (p3 - p2);

/** A chevron pointing along (dx; dy) at (x; y). */
export const chevron = (x: number, y: number, dx: number, dy: number, s = 4.5) => {
	const n = Math.hypot(dx, dy) || 1;
	const ux = dx / n;
	const uy = dy / n;
	const ax = x - s * ux;
	const ay = y - s * uy;
	return `M${f1(ax - 0.8 * s * uy)} ${f1(ay + 0.8 * s * ux)} L${f1(x)} ${f1(y)} L${f1(ax + 0.8 * s * uy)} ${f1(ay - 0.8 * s * ux)}`;
};

export const coil = (lines: SVGGElement, back: SVGGElement, front: SVGGElement, g: CoilGeom) => {
	const top = g.yc - g.r;
	const bot = g.yc + g.r;
	const h = g.pitch / 2;
	const bulge = 0.42 * g.r;
	const xEnd = g.x0 + (g.turns - 1) * g.pitch + h;
	let frontD = '';
	let backD = '';
	const heads: SVGPathElement[] = [];
	for (let k = 0; k < g.turns; k++) {
		const x = g.x0 + k * g.pitch;
		const fx = [x, x + bulge, x + h + bulge, x + h];
		const fy = [top, top + 0.12 * g.r, bot - 0.12 * g.r, bot];
		frontD += `M${f1(fx[0])} ${f1(top)} C${f1(fx[1])} ${f1(fy[1])} ${f1(fx[2])} ${f1(fy[2])} ${f1(fx[3])} ${f1(bot)} `;
		const hx = B(fx[0], fx[1], fx[2], fx[3], 0.5);
		const hy = B(fy[0], fy[1], fy[2], fy[3], 0.5);
		const head = el('path', { class: 'sic-ihead', d: chevron(hx, hy + 3, dB(fx[0], fx[1], fx[2], fx[3], 0.5), dB(fy[0], fy[1], fy[2], fy[3], 0.5), 4) });
		heads.push(head);
		if (k < g.turns - 1)
			backD += `M${f1(x + h)} ${f1(bot)} C${f1(x + h - bulge)} ${f1(bot - 0.12 * g.r)} ${f1(x + g.pitch - bulge)} ${f1(top + 0.12 * g.r)} ${f1(x + g.pitch)} ${f1(top)} `;
	}
	back.append(el('path', { class: 'sic-back', d: backD.trim() }));
	front.append(el('path', { class: 'sic-front', d: frontD.trim() }), ...heads);

	// the field lines, group by group
	const xi = g.x0 - 0.3 * g.r;
	const xo = xEnd + bulge + 0.2 * g.r;
	const groups: SVGGElement[] = [];
	for (let n = 0; n < g.groups; n++) {
		const grp = el('g', { class: 'sic-lines', opacity: 0 });
		if (n === 0) {
			grp.append(el('path', { class: 'sic-line', d: `M${f1(g.axis[0])} ${f1(g.yc)} H${f1(g.axis[1])}` }));
			grp.append(el('path', { class: 'sic-lhead', d: chevron(g.axis[0] + 14, g.yc, 1, 0) }));
			grp.append(el('path', { class: 'sic-lhead', d: chevron(g.axis[1] - 4, g.yc, 1, 0) }));
		} else {
			// inside: straight from xi to xo; outside: one arch back over (or under) the coil, widest at its middle; the
			// arrows stand on the arches (to the left) and on the axis line (to the right), not among the turns
			const d = (0.86 * g.r * n) / (g.groups - 1);
			const H = 1.25 * g.r + 1.3 * (g.r - d);
			const xm = (xi + xo) / 2;
			const k1 = 0.9 * (H - d);
			const w = 0.62 * (xo - xi);
			for (const s of [-1, 1]) {
				const yIn = g.yc + s * d;
				const yOut = g.yc + s * H;
				grp.append(
					el('path', {
						class: 'sic-line',
						d: `M${f1(xi)} ${f1(yIn)} H${f1(xo)} C${f1(xo + k1)} ${f1(yIn)} ${f1(xm + w)} ${f1(yOut)} ${f1(xm)} ${f1(yOut)} C${f1(xm - w)} ${f1(yOut)} ${f1(xi - k1)} ${f1(yIn)} ${f1(xi)} ${f1(yIn)} Z`,
					}),
				);
				grp.append(el('path', { class: 'sic-lhead', d: chevron(xm - 4, yOut, -1, 0) }));
			}
		}
		groups.push(grp);
		lines.append(grp);
	}
	return {
		start: { x: g.x0, y: top },
		end: { x: xEnd, y: bot },
		/** u = I/I_max (0…1): the number of lines through the turns and the arrows of the current. */
		set(u: number) {
			const a = Math.max(0, Math.min(1, u));
			groups.forEach((grp, n) => grp.setAttribute('opacity', Math.max(0, Math.min(1, g.groups * a - n)).toFixed(2)));
			for (const hd of heads) hd.setAttribute('opacity', Math.min(1, 4 * a).toFixed(2));
		},
	};
};

/** Red chevrons moving along `d` (an SVG path in the viewBox) at the speed the caller gives; `hide` masks points. */
export const flow = (g: SVGGElement, d: string, gap: number, hide: (x: number, y: number) => boolean = () => false) => {
	const path = el('path', { d, fill: 'none', stroke: 'none' });
	g.append(path);
	const len = path.getTotalLength();
	const n = Math.max(1, Math.floor(len / gap));
	const step = len / n;
	const marks = Array.from({ length: n }, () => {
		const m = el('path', { class: 'sic-flow' });
		g.append(m);
		return m;
	});
	let shift = 0;
	/** `move` px along the path (sign = direction of the current), `dir` = ±1 for the chevrons, `opacity`. */
	return (move: number, dir: number, opacity: number) => {
		shift = (((shift + move) % len) + len) % len;
		marks.forEach((m, i) => {
			const s = (i * step + shift) % len;
			const p = path.getPointAtLength(s);
			const q = path.getPointAtLength(Math.min(len, s + 1));
			const p0 = path.getPointAtLength(Math.max(0, s - 1));
			m.setAttribute('d', chevron(p.x, p.y, dir * (q.x - p0.x), dir * (q.y - p0.y), 4.5));
			m.setAttribute('opacity', hide(p.x, p.y) ? '0' : opacity.toFixed(2));
		});
	};
};

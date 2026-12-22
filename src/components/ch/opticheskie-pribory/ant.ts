/** An ant drawn as SVG markup: from above (`antTop`, the round views) and from the side on a sheet (`antSide`, the scheme). */
import { f1 } from './ui';

/** Seen from above, the head up, the body L px long, its middle at (x, y). */
export const antTop = (x: number, y: number, L: number) => {
	const e = (cy: number, rx: number, ry: number) => `<ellipse cx="${f1(x)}" cy="${f1(y + cy * L)}" rx="${(rx * L).toFixed(2)}" ry="${(ry * L).toFixed(2)}"/>`;
	const leg = (s: number, y0: number, kx: number, ky: number, ex: number, ey: number) =>
		`M${(x + s * 0.05 * L).toFixed(2)} ${(y + y0 * L).toFixed(2)}L${(x + s * kx * L).toFixed(2)} ${(y + ky * L).toFixed(2)}L${(x + s * ex * L).toFixed(2)} ${(y + ey * L).toFixed(2)}`;
	const d = [1, -1].map((s) => leg(s, -0.16, 0.22, -0.3, 0.3, -0.46) + leg(s, -0.08, 0.27, -0.1, 0.42, 0.02) + leg(s, 0, 0.24, 0.12, 0.34, 0.4) + leg(s, -0.46, 0.13, -0.56, 0.17, -0.7)).join('');
	return `<g class="op-ant"><path style="stroke-width:${Math.max(0.35, L * 0.028).toFixed(2)}" d="${d}"/>${e(-0.39, 0.105, 0.11)}${e(-0.13, 0.075, 0.16)}${e(0.06, 0.05, 0.05)}${e(0.29, 0.155, 0.21)}</g>`;
};

/** Seen from the side on a vertical sheet at x: from y (its lower end) up to y − L, `w` px thick at most. */
export const antSide = (x: number, y: number, L: number, w: number) => {
	const e = (u: number, ry: number, k: number) => `<ellipse cx="${f1(x - w * 0.55)}" cy="${f1(y - u * L)}" rx="${f1(w * k)}" ry="${f1(ry * L)}"/>`;
	const legs = [0.42, 0.55, 0.68].map((u, i) => `M${f1(x - w * 0.5)} ${f1(y - u * L)}L${f1(x - w * 0.95)} ${f1(y - (u + 0.06 * (i - 1)) * L)}L${f1(x)} ${f1(y - (u + 0.16 * (i - 1)) * L)}`).join('');
	return `<g class="op-ant"><path style="stroke-width:1.3" d="${legs}M${f1(x - w * 0.55)} ${f1(y - 0.93 * L)}l${f1(-w * 0.35)} ${f1(-0.07 * L)}"/>${e(0.21, 0.21, 0.4)}${e(0.55, 0.15, 0.24)}${e(0.86, 0.12, 0.27)}</g>`;
};

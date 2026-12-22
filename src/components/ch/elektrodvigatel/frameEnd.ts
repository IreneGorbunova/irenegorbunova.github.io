/**
 * The frame with current of FrameTask.astro, seen along its axis (as in FramePic.astro), as SVG strings for the build and the browser.
 * phi: the angle of side A in degrees, anticlockwise from the right; away: the current in side A goes away from us (+1) or towards us
 * (−1), in the other side the opposite; field: the magnetic lines go to the right (+1) or to the left (−1).
 * A current away from us in a field to the right is pushed down; each reversal of the current or of the field turns the force round.
 */
export interface Frame {
	phi: number;
	away: number;
	field: number;
}
export const CY = 122; // the height of the axis
const F = 34; // the force arrow, px
const f = (v: number) => v.toFixed(1);

export const sides = (cx: number, r: number, s: Frame) => {
	const a = (s.phi * Math.PI) / 180;
	return [1, -1].map((k) => ({ x: cx + k * r * Math.cos(a), y: CY - k * r * Math.sin(a), away: k * s.away }));
};
/** The frame itself: a segment with ⊗ and ⊙ at its ends. */
export const body = (cx: number, r: number, s: Frame) => {
	const p = sides(cx, r, s);
	return (
		`<path class="fr-wire" d="M${f(p[0].x)} ${f(p[0].y)}L${f(p[1].x)} ${f(p[1].y)}"/><circle class="fr-axis" cx="${cx}" cy="${CY}" r="3.4"/>` +
		p.map((q) => `<g transform="translate(${f(q.x)} ${f(q.y)})"><circle class="fr-side" r="8.6"/>${q.away > 0 ? '<path class="fr-i" d="M-4.2 -4.2L4.2 4.2M4.2 -4.2L-4.2 4.2"/>' : '<circle class="fr-i fr-i--dot" r="2.6"/>'}</g>`).join('')
	);
};
export const forces = (cx: number, r: number, s: Frame) =>
	sides(cx, r, s)
		.map((q) => {
			const d = q.away * s.field; // 1 down, −1 up
			return `<path class="fr-f" d="M${f(q.x)} ${f(q.y)}v${d * (F - 8)}"/><path class="fr-fh" d="M${f(q.x)} ${f(q.y + d * F)}l-5 ${-d * 10}h10z"/><text class="t-i fr-fl" x="${f(q.x)}" y="${f(q.y + d * F + (d > 0 ? 15 : -5))}" text-anchor="middle">F</text>`;
		})
		.join('');
/** The arm of the force on the right side, measured below the frame: from the axis to the vertical line along which the force acts. */
export const arm = (cx: number, r: number, s: Frame) => {
	const q = sides(cx, r, s).reduce((a, b) => (b.x > a.x ? b : a));
	if (q.x - cx < 2) return '';
	const y = CY + 66;
	return `<path class="fr-line" d="M${cx} ${CY}V${y + 6}M${f(q.x)} ${f(q.y)}V${y + 6}"/><path class="fr-arm" d="M${cx} ${y}H${f(q.x)}M${cx} ${y - 5}v10M${f(q.x)} ${y - 5}v10"/><text class="t-i fr-l" x="${f((cx + q.x) / 2)}" y="${y - 6}" text-anchor="middle">l</text>`;
};
/** One step of the turn, as in FramePic: φ'' = −7·cos φ·(away·field) − 1,6·φ', in degrees and s. */
export const step = (s: Frame, w: number, dt: number): number => {
	const next = w + (((-7 * s.away * s.field * Math.cos((s.phi * Math.PI) / 180)) * 180) / Math.PI - 1.6 * w) * dt;
	s.phi += next * dt;
	return next;
};

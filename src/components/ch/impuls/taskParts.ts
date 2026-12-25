/**
 * Bodies drawn in the interactive tasks of «Импульс. Закон сохранения импульса» (grade 10), as strings of SVG for `set:html`. Colors:
 * ImpTaskStyles.astro. (x, y) of a vehicle: its rear lower corner, on the road or the rail; it looks to the right.
 */
const n = (v: number) => v.toFixed(1);
const at = (x: number, y: number, inside: string) => `<g transform="translate(${n(x)} ${n(y)})">${inside}</g>`;
const wheel = (x: number, r: number) => `<circle class="imt-tire" cx="${x}" cy="${-r}" r="${r}"/><circle class="imt-hub" cx="${x}" cy="${-r}" r="${n(r * 0.4)}"/>`;
const label = (x: number, y: number, text: string) => (text ? `<text class="imt-on t-num" x="${n(x)}" y="${n(y)}" text-anchor="middle">${text}</text>` : '');

/** A passenger car of 4,4 м, 20 px per metre. */
export const car = (x: number, y: number) =>
	at(
		x,
		y,
		'<path class="imt-car" d="M0 -6V-16Q0 -19 3 -19L14 -20Q22 -28 32 -28.5H52Q60 -27 68 -17.5L84 -14.5Q88 -14 88 -10V-6Z"/><path class="imt-glass" d="M18 -20Q24 -26 32 -26.3H40V-19H17ZM43 -26.3H51Q58 -25 64 -18H43Z"/>' +
			wheel(18, 6.4) +
			wheel(70, 6.4),
	);

/** A lorry with a closed body: 8 м, 20 px per metre; `mass` is written on the body. */
export const lorry = (x: number, y: number, mass: string) =>
	at(
		x,
		y,
		`<path class="imt-frame" d="M2 -16H158V-9H2Z"/><path class="imt-box" d="M0 -60H108V-15H0Z"/><path class="imt-cab" d="M113 -9V-44Q113 -48 117 -48H136Q141 -48 144 -43L152 -28Q160 -26 160 -19V-9Z"/><path class="imt-glass" d="M121 -43H135Q138 -43 140 -39.500L145.500 -28H121Z"/>${wheel(22, 9)}${wheel(44, 9)}${wheel(138, 9)}${label(54, -32, mass)}`,
	);

/** A cart on a smooth track, w px long; the color of the body 1 or 2; its mass is written on it, `load` weights lie on it. */
export const cart = (x: number, y: number, w: number, body: 1 | 2, mass: string, load = 0) =>
	at(
		x,
		y,
		`${Array.from({ length: load }, (_, i) => `<rect class="imt-load" x="${n(w / 2 + (i - (load - 1) / 2) * 24 - 10)}" y="-43" width="20" height="11" rx="2"/>`).join('')}<rect class="imt-body imt-body--${body}" x="0" y="-32" width="${w}" height="22" rx="3"/>${wheel(11, 6)}${wheel(w - 11, 6)}${label(w / 2, -16, mass)}`,
	);

/** A goods wagon, w px long, with its couplings. */
export const wagon = (x: number, y: number, w: number, body: 1 | 2, mass: string) =>
	at(
		x,
		y,
		`<path class="imt-coupling" d="M-7 -13H${w + 7}"/><path class="imt-body imt-body--${body}" d="M0 -48H${w}V-13H0Z"/><path class="imt-rib" d="${[0.18, 0.82].map((k) => `M${n(w * k)} -48V-13`).join('')}"/>${wheel(14, 6.5)}${wheel(w - 14, 6.5)}${label(w / 2, -25, mass)}`,
	);

/** A football, radius r, center (x, y). */
export const football = (x: number, y: number, r: number) => {
	const p = (k: number, a: number) => `${n(k * r * Math.sin((a * Math.PI) / 180))} ${n(-k * r * Math.cos((a * Math.PI) / 180))}`;
	const five = [0, 72, 144, 216, 288];
	return at(
		x,
		y,
		`<circle class="imt-ball" r="${r}"/><path class="imt-patch" d="M${five.map((a) => p(0.36, a)).join('L')}Z${five.map((a) => `M${p(0.99, a - 13)}L${p(0.74, a - 11)}L${p(0.74, a + 11)}L${p(0.99, a + 13)}Z`).join('')}"/><path class="imt-seam" d="${five.map((a) => `M${p(0.36, a)}L${p(0.74, a)}`).join('')}"/>`,
	);
};

/** A puck seen from above. */
export const puck = (x: number, y: number, r: number, body: 1 | 2) => at(x, y, `<circle class="imt-body imt-body--${body}" r="${r}"/><circle class="imt-ring" r="${n(r * 0.66)}"/>`);

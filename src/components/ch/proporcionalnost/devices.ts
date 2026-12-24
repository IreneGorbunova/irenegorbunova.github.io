/** The apparatus beside the graph of ConstLab as SVG markup, drawn from the value of x. All sizes are in the drawing's units, the column is 4 … 116 wide. */
import type { Kind } from './laws';

const f = (v: number) => v.toFixed(1);
const letter = (s: string, x: number, y: number, anchor = 'start') => `<text class="t-halo pr-tx" x="${f(x)}" y="${f(y)}" text-anchor="${anchor}"><tspan class="t-i" font-size="17">${s}</tspan></text>`;
/** a dimension line with two short ticks */
const size = (x: number, y1: number, y2: number) => `<path class="pr-gold" d="M${x - 4} ${f(y1)}h8M${x} ${f(y1)}V${f(y2)}M${x - 4} ${f(y2)}h8"/>`;

const TOP = 26;
const FREE = 48; // the spring without a load
/** 14 units for 1 см; every load weighs 2 Н */
const spring = (x: number): string => {
	const end = TOP + FREE + 14 * x;
	const turns = 9;
	const dy = (end - TOP - 12) / (2 * turns);
	let d = `M46 ${TOP}v6`;
	for (let k = 0; k < 2 * turns; k++) d += `L${k % 2 ? 36 : 56} ${f(TOP + 6 + dy * (k + 0.5))}`;
	d += `L46 ${f(end - 6)}v6`;
	const loads = Array.from({ length: x }, (_, k) => `<rect class="pr-dark" x="26" y="${f(end + 1 + 17 * k)}" width="40" height="15" rx="2"/><text x="46" y="${f(end + 12.5 + 17 * k)}" text-anchor="middle" style="fill:#fff;font-size:11.5px;font-weight:700">2 Н</text>`);
	return `<path class="pr-ink" d="M14 ${TOP}H78"/><path class="pr-ink" d="${d}"/>${loads.join('')}<path class="pr-dash" d="M58 ${TOP + FREE}H98"/>${size(90, TOP + FREE, end)}${letter('x', 98, (TOP + FREE + end) / 2 + 5)}`;
};

const SPOTS = Array.from({ length: 18 }, (_, k) => [((k * 0.56984) % 1) * 0.84 + 0.08, ((k * 0.754878) % 1) * 0.84 + 0.08]);
/** 40 units for 1 л, always the same eighteen molecules */
const gas = (V: number): string => {
	const [bottom, h] = [212, 40 * V];
	const top = bottom - h;
	const dots = SPOTS.map(([u, v]) => `<circle class="pr-blue-fill" r="2.4" cx="${f(20 + 56 * u)}" cy="${f(top + h * v)}"/>`).join('');
	return `<rect class="pr-gas" x="20" y="${f(top)}" width="56" height="${h}"/>${dots}<path class="pr-dark" d="M44 20h8V${f(top - 10)}h-8z"/><rect class="pr-steel" x="20" y="${f(top - 10)}" width="56" height="10"/><path class="pr-ink" d="M19 32V213H77V32"/>${size(90, top, bottom)}${letter('V', 98, (top + bottom) / 2 + 5)}`;
};

/** 2.2 units for 1 м; the places at the end of every second */
const fall = (t: number): string => {
	const Y = (s: number) => TOP + 2.2 * s;
	const marks = Array.from({ length: t + 1 }, (_, k) => `<circle class="pr-red${k < t ? ' pr-ghost' : ''}" cx="40" cy="${f(Y(5 * k * k))}" r="7"/>${k ? `<text class="pr-tx" x="56" y="${f(Y(5 * k * k) + 4)}">${k} с</text>` : ''}`);
	return `<path class="pr-dash" d="M40 ${TOP}V${f(Y(5 * t * t))}"/>${marks.join('')}<path class="pr-thin" d="M14 ${TOP}H26"/>`;
};

const M = 42; // 1 м of the thread
export const PIVOT = { x: 58, y: TOP };
/** `angle` of the thread with the vertical, radians */
const pendulum = (l: number, angle = 0.16): string => {
	const [x, y] = [PIVOT.x + M * l * Math.sin(angle), PIVOT.y + M * l * Math.cos(angle)];
	return `<path class="pr-ink" d="M34 ${TOP}H82"/><path class="pr-dash" d="M58 ${TOP}V${TOP + M * l + 12}"/><path class="pr-ink" d="M58 ${TOP}L${f(x)} ${f(y)}"/><circle class="pr-red" cx="${f(x)}" cy="${f(y)}" r="7"/>${size(98, TOP, TOP + M * l)}${letter('l', 105, TOP + (M * l) / 2 + 5)}`;
};

/** 28 units for 1 см; an arrow of 0.36 units for 1 мН, its head never longer than the arrow */
const charges = (r: number): string => {
	const [mid, half] = [122, 14 * r];
	const F = (0.36 * 144) / (r * r);
	const head = Math.min(9, F);
	const arrow = (s: number) => {
		const from = mid + s * (half + 7);
		return `<path class="pr-blue" style="stroke-width:3" d="M46 ${f(from)}v${f(s * (F - head * 0.6))}"/><path class="pr-blue-fill" d="M46 ${f(from + s * F)}l${f(-head / 2)} ${f(-s * head)}h${f(head)}z"/>`;
	};
	const ball = (y: number) => `<circle class="pr-red" cx="46" cy="${f(y)}" r="7"/><path d="M42 ${f(y)}h8M46 ${f(y - 4)}v8" stroke="#fff" stroke-width="1.6"/>`;
	return `<path class="pr-thin" d="M46 ${f(mid - half)}V${f(mid + half)}"/>${arrow(-1)}${arrow(1)}${ball(mid - half)}${ball(mid + half)}${size(84, mid - half, mid + half)}${letter('r', 92, mid + 5)}`;
};

export const DEVICES: Record<Kind, (x: number, angle?: number) => string> = { spring, gas, fall, pendulum, charges };

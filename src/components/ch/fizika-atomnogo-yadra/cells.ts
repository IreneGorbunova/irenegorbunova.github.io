/**
 * The map of nuclei on a canvas, shared by the model of the map and by the task: cells of a color by the kind of decay, the symbol and the mass
 * number where a cell is large enough, N to the right, Z upward, equal scales. Client side.
 */
import { SYMBOLS, type Kind, type Nuclide } from './nuclides';

export interface Ink {
	kinds: Record<Kind, string>;
	paper: string;
	line: string;
	faint: string;
	text: string;
	accent: string;
	font: string;
	math: string;
}
/** The colors of the theme for a canvas, read from the variables of the figure (FayStyles.astro). */
export const inks = (el: Element): Ink => {
	// a variable may hold color-mix(); a probe element turns it into a plain color
	const probe = document.createElement('i');
	el.append(probe);
	const of = (v: string) => {
		probe.style.color = `var(${v})`;
		return getComputedStyle(probe).color;
	};
	const ink: Ink = {
		kinds: { stable: of('--k-stable'), minus: of('--k-minus'), plus: of('--k-plus'), alpha: of('--k-alpha'), fission: of('--k-fission'), nucleon: of('--k-nucleon') },
		paper: of('--g7-paper'),
		line: of('--sl-color-gray-2'),
		faint: of('--sl-color-gray-4'),
		text: of('--sl-color-gray-1'),
		accent: of('--sl-color-accent'),
		font: getComputedStyle(el).fontFamily,
		math: getComputedStyle(el).getPropertyValue('--ig-font-math') || 'serif',
	};
	probe.remove();
	return ink;
};

/**
 * A canvas laid out anew for its width, one unit is one pixel of the page (of a drawing `fsW` wide in «Полный экран», as scheme() does for SVG);
 * it is sharp at any scale of the view. `render` gets the context, the width and the height; the result is «draw now», which also
 * follows a change of the theme. `at(event)` gives the pointer in the same units.
 */
export const surface = (canvas: HTMLCanvasElement, render: (c: CanvasRenderingContext2D, W: number, H: number) => void, fsW = 640) => {
	const c = canvas.getContext('2d')!;
	let [W, H] = [0, 0];
	const draw = () => {
		const cs = getComputedStyle(canvas);
		const px = parseFloat(cs.width);
		const ph = parseFloat(cs.height);
		if (!(px > 0 && ph > 0)) return;
		const beside = !!canvas.closest('.igf-view') && cs.aspectRatio !== 'auto';
		W = beside ? fsW : px;
		H = (ph * W) / px;
		const seen = canvas.getBoundingClientRect().width || px; // with the scale of «Полный экран»
		const k = Math.min(3, ((window.devicePixelRatio || 1) * seen) / W);
		const [bw, bh] = [Math.round(W * k), Math.round(H * k)];
		if (canvas.width !== bw || canvas.height !== bh) Object.assign(canvas, { width: bw, height: bh });
		c.setTransform(bw / W, 0, 0, bh / H, 0, 0);
		c.clearRect(0, 0, W, H);
		render(c, W, H);
	};
	new ResizeObserver(() => {
		draw();
		requestAnimationFrame(draw); // the view sets its scale after the layout
	}).observe(canvas);
	new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
	document.fonts?.ready.then(draw);
	const at = (e: { clientX: number; clientY: number }) => {
		const r = canvas.getBoundingClientRect();
		return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
	};
	return { draw, at };
};

/** Where the cells stand: the cell (Z, N) is a square of the side s, its left lower corner at (x + N·s, y − Z·s). */
export interface Frame {
	x: number;
	y: number;
	s: number;
}
/** Below this side of a cell there is no room for a symbol, below the second one none for the mass number. */
const [SYMBOL, NUMBER] = [18, 24];
/** One cell in its color; `dim` 0 … 1 is its opacity; `name` writes the symbol when there is room. */
export const cell = (c: CanvasRenderingContext2D, f: Frame, u: Nuclide, color: string, ink: Ink, dim = 1, name = true) => {
	const gap = f.s > 8 ? 1 : f.s > 3.4 ? 0.5 : 0;
	const [x, y] = [f.x + u.N * f.s, f.y - (u.Z + 1) * f.s];
	c.globalAlpha = dim;
	c.fillStyle = color;
	c.fillRect(x, y, f.s - gap, f.s - gap);
	if (name && f.s >= SYMBOL) {
		c.globalAlpha = Math.max(dim, 0.6);
		c.fillStyle = ink.paper;
		c.textAlign = 'center';
		const both = f.s >= NUMBER;
		c.font = `700 ${both ? 12 : 11.5}px ${ink.font}`;
		c.fillText(SYMBOLS[u.Z], x + (f.s - gap) / 2, y + f.s * (both ? 0.88 : 0.5) + (both ? 0 : 4));
		if (both) {
			c.font = `600 11px ${ink.font}`;
			c.fillText(String(u.A), x + (f.s - gap) / 2, y + f.s * 0.42);
		}
	}
	c.globalAlpha = 1;
};
/** An outline round the cell (Z, N), with a dark edge, so that it is seen on a cell of any color. */
export const outline = (c: CanvasRenderingContext2D, f: Frame, Z: number, N: number, color: string, under: string, width = 2) => {
	const at = [f.x + N * f.s - width / 2, f.y - (Z + 1) * f.s - width / 2, f.s + width - 1, f.s + width - 1] as const;
	for (const [style, w] of [[under, width + 2.4], [color, width]] as const) {
		c.strokeStyle = style;
		c.lineWidth = w;
		c.strokeRect(...at);
	}
};
/** The middle of the cell (Z, N). */
export const middle = (f: Frame, Z: number, N: number) => ({ x: f.x + (N + 0.5) * f.s, y: f.y - (Z + 0.5) * f.s });
/** An arrow from the middle of one cell to the middle of another, with a dark edge; it leaves out the first `skip` px. */
export const step = (c: CanvasRenderingContext2D, f: Frame, from: [number, number], to: [number, number], color: string, under: string, width = 2.2, skip = 0) => {
	const [a, b] = [middle(f, ...from), middle(f, ...to)];
	const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
	const [ux, uy] = [(b.x - a.x) / L, (b.y - a.y) / L];
	const h = Math.min(width * 3.6, L * 0.6);
	const shaft = new Path2D();
	shaft.moveTo(a.x + ux * skip, a.y + uy * skip);
	shaft.lineTo(b.x - ux * h * 0.8, b.y - uy * h * 0.8);
	const head = new Path2D();
	head.moveTo(b.x, b.y);
	head.lineTo(b.x - ux * h - uy * h * 0.5, b.y - uy * h + ux * h * 0.5);
	head.lineTo(b.x - ux * h + uy * h * 0.5, b.y - uy * h - ux * h * 0.5);
	head.closePath();
	c.lineJoin = 'round';
	c.strokeStyle = under;
	c.lineWidth = width + 2.4;
	c.stroke(shaft);
	c.lineWidth = 2.4;
	c.stroke(head);
	c.strokeStyle = c.fillStyle = color;
	c.lineWidth = width;
	c.stroke(shaft);
	c.fill(head);
};

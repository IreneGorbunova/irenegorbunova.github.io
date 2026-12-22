/**
 * The real Moon of globe.ts on the page: `moonImage` a disc inside an SVG drawing, `globe` a canvas whose Moon turns. The map loads once per
 * page; until it is there a plain gray ball with the right phase is shown, afterwards every disc is painted again.
 * A disc that stands still is rendered once, when its figure comes near the window, and equal discs share one picture; the work is cut into short
 * pieces, so that the page scrolls smoothly on a phone.
 */
import { renderMoon, type MoonMap, type MoonView } from './globe';
import { mk, f1 } from '../radiosvyaz/ui';

let map: MoonMap | null = null;
let waiting: (() => void)[] = [];
let asked = false;
const ask = () => {
	if (asked) return;
	asked = true;
	const im = new Image();
	im.onload = () => {
		const c = document.createElement('canvas');
		[c.width, c.height] = [im.naturalWidth, im.naturalHeight];
		const ctx = c.getContext('2d', { willReadFrequently: true })!;
		ctx.drawImage(im, 0, 0);
		map = { w: c.width, h: c.height, data: ctx.getImageData(0, 0, c.width, c.height).data };
		const run = waiting;
		waiting = [];
		for (const f of run) f();
	};
	im.src = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/moon/moon-map.webp`;
};
/** Runs `paint` now and, if the map is still loading, once more when it is there. */
const withMap = (paint: () => void) => {
	ask();
	if (!map) waiting.push(() => later(paint));
	paint();
};

const queue: (() => void)[] = [];
const work = () => {
	const t0 = performance.now();
	while (queue.length && performance.now() - t0 < 6) queue.shift()!();
	if (queue.length) setTimeout(work);
};
/** Runs the job soon, with others of its kind in pieces of about 6 ms (one disc is never cut). */
const later = (job: () => void) => {
	if (queue.push(job) === 1) setTimeout(work);
};
const jobs = new Map<Element, (() => void)[]>();
const watcher = new IntersectionObserver(
	(entries) => {
		for (const en of entries) {
			if (!en.isIntersecting) continue;
			watcher.unobserve(en.target);
			for (const j of jobs.get(en.target) ?? []) later(j);
			jobs.delete(en.target);
		}
	},
	{ rootMargin: '700px 0px' },
);
/** Runs the job when the figure of the element comes near the window. */
const near = (e: Element, job: () => void) => {
	const root = e.closest('figure') ?? e;
	const list = jobs.get(root);
	if (list) list.push(job);
	else {
		jobs.set(root, [job]);
		watcher.observe(root);
	}
};

/** A canvas with the disc, `px` device pixels across. Discs under 80 px are drawn three times larger and reduced, or their craters would be noise. */
const disc = (px: number, v: MoonView) => {
	const k = px < 80 ? 3 : 1;
	const n = px * k;
	const c = document.createElement('canvas');
	c.width = c.height = n;
	const ctx = c.getContext('2d')!;
	const im = ctx.createImageData(n, n);
	renderMoon(im.data, n, v, map, k > 1 ? 0.5 : 1);
	ctx.putImageData(im, 0, 0);
	if (k === 1) return c;
	const s = document.createElement('canvas');
	s.width = s.height = px;
	const small = s.getContext('2d')!;
	small.imageSmoothingQuality = 'high';
	small.drawImage(c, 0, 0, px, px);
	return s;
};
const urls = new Map<string, string>();
const keyOf = (px: number, v: MoonView) =>
	`${map ? 'map' : 'flat'} ${px} ${v.lon ?? 0} ${v.lat ?? 0} ${v.sunLon ?? 0} ${v.sunLat ?? 0} ${v.ash ?? 0} ${v.relief ?? 1} ${v.sky ?? false}`;
const discUrl = (px: number, v: MoonView) => {
	const key = keyOf(px, v);
	let u = urls.get(key);
	if (!u) urls.set(key, (u = disc(px, v).toDataURL()));
	return u;
};

/**
 * The Moon as an SVG image of the radius R (units of the drawing) around (0, 0) of its group; `turn` rotates the disc clockwise, degrees.
 * `scale`: device pixels per unit of the drawing, 2 suits a page where one unit is about one pixel. Returns the group and `set` for another view.
 */
export const moonImage = (p: Element, R: number, view: MoonView, { turn = 0, scale = 2.5 } = {}) => {
	const px = 2 * Math.round(R * scale);
	const g = mk(p, 'g');
	// the disc of the radius px/2 − 1 fills the image but for the soft edge
	const r = (R * px) / (px - 2);
	const im = mk(g, 'image', { x: f1(-r), y: f1(-r), width: f1(2 * r), height: f1(2 * r), ...(turn ? { transform: `rotate(${f1(turn)})` } : {}) });
	let v = view;
	const paint = () => im.setAttribute('href', discUrl(px, v));
	if (map && urls.has(keyOf(px, v))) paint();
	else near(p, () => withMap(paint));
	return {
		g,
		at: (x: number, y: number) => g.setAttribute('transform', `translate(${f1(x)} ${f1(y)})`),
		set: (next: MoonView) => {
			v = next;
			paint();
		},
	};
};

const STILL = 640; // device px across when the globe rests
let movingPx = 300; // and while it turns; a slow device lowers it for itself: one frame should not take longer than SLOW ms
const SLOW = 12;
/**
 * The Moon on a canvas. `paint(view, moving)`: a moving globe is drawn coarser, so that a frame stays short on a phone, a resting one sharply; the
 * same view is not drawn twice. The canvas keeps the size that the styles give it.
 */
export const globe = (canvas: HTMLCanvasElement) => {
	const ctx = canvas.getContext('2d')!;
	let v: MoonView = {};
	let moving = false;
	let last = '';
	let buf: ImageData | null = null;
	const draw = () => {
		const css = canvas.getBoundingClientRect().width;
		if (!css) return;
		const n = 2 * Math.round(Math.min(css * devicePixelRatio, moving ? movingPx : STILL) / 2);
		const key = `${n} ${!!map} ${JSON.stringify(v)}`;
		if (key === last) return;
		last = key;
		if (canvas.width !== n) canvas.width = canvas.height = n;
		if (buf?.width !== n) buf = ctx.createImageData(n, n);
		const t0 = performance.now();
		renderMoon(buf.data, n, v, map);
		ctx.putImageData(buf, 0, 0);
		if (moving && performance.now() - t0 > SLOW) movingPx = Math.max(180, Math.round(movingPx * 0.9));
	};
	let ready = false; // the figure has come near the window
	new ResizeObserver(() => ready && draw()).observe(canvas);
	near(canvas, () => {
		ready = true;
		withMap(draw);
	});
	return (view: MoonView, turning = false) => {
		v = view;
		moving = turning;
		if (ready) draw();
	};
};
/** Thirty frames a second are enough for a turning globe: `due(dt)` says whether the time for the next one has come. */
export const pace = (fps = 30) => {
	let rest = 0;
	return (dt: number) => {
		rest += dt;
		if (rest < 1 / fps - 0.004) return false;
		rest = 0;
		return true;
	};
};

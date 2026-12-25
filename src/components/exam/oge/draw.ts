/**
 * The drawings of the works of № 17 of the ОГЭ, as a pupil makes them on the answer sheet: ink lines, letters, only what the criteria ask for. Each function
 * returns one SVG as a string, because the texts of Solutions.astro and Expert.astro are HTML. The look is in PicStyles.astro (class og-pic).
 * Forces start at the point where they act; forces of one drawing have one scale.
 */
const r = (n: number) => +n.toFixed(1);
export const line = (x1: number, y1: number, x2: number, y2: number, cls = '') => `<line x1="${r(x1)}" y1="${r(y1)}" x2="${r(x2)}" y2="${r(y2)}"${cls && ` class="${cls}"`} />`;
export const path = (d: string, cls = '') => `<path d="${d}"${cls && ` class="${cls}"`} />`;
export const rect = (x: number, y: number, w: number, h: number, cls = '') => `<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}"${cls && ` class="${cls}"`} />`;
export const text = (x: number, y: number, s: string, cls = '', anchor = 'middle') => `<text x="${r(x)}" y="${r(y)}" text-anchor="${anchor}"${cls && ` class="${cls}"`}>${s}</text>`;
const sub = (letter: string, index = '') => `${letter.startsWith('Δ') ? '<tspan class="ix" style="font-size:14px">Δ</tspan>' : ''}<tspan class="it">${letter.replace('Δ', '')}</tspan>${index && `<tspan class="ix" dy="3.5">${index}</tspan>`}`;
/** a letter with an index; the letter of a force has an arrow above it */
export const letter = (x: number, y: number, l: string, index = '', cls = '') => text(x, y, sub(l, index), cls, 'start');
const vector = (x: number, y: number, l: string, index = '', cls = '') => {
	const w = l.length > 1 ? 9 : 8;
	const x0 = x + (l.length > 1 ? 9 : 1);
	return letter(x, y, l, index, cls) + path(`M${r(x0)} ${r(y - 12)}h${w}m-2.6 -2l2.6 2l-2.6 2`, `thin ${cls}`);
};
const arrow = (x: number, y: number, dx: number, dy: number, cls = 'force') => {
	const l = Math.hypot(dx, dy);
	const [ux, uy] = [dx / l, dy / l];
	const [bx, by] = [x + dx - 7 * ux, y + dy - 7 * uy];
	return line(x, y, bx, by, cls) + path(`M${r(x + dx)} ${r(y + dy)}L${r(bx - 3.2 * uy)} ${r(by + 3.2 * ux)}L${r(bx + 3.2 * uy)} ${r(by - 3.2 * ux)}Z`, `${cls} head`);
};
/** a length between two points of one line, with small arrow heads */
const size = (x1: number, y1: number, x2: number, y2: number) => {
	const l = Math.hypot(x2 - x1, y2 - y1);
	const [ux, uy] = [(x2 - x1) / l, (y2 - y1) / l];
	const head = (x: number, y: number, s: number) => path(`M${r(x + 5 * s * ux - 2.4 * uy)} ${r(y + 5 * s * uy + 2.4 * ux)}L${r(x)} ${r(y)}L${r(x + 5 * s * ux + 2.4 * uy)} ${r(y + 5 * s * uy - 2.4 * ux)}`, 'thin');
	return line(x1, y1, x2, y2, 'thin') + head(x1, y1, 1) + head(x2, y2, -1);
};
export const svg = (w: number, h: number, label: string, body: string) => `<svg class="og-pic" viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;

const DYN = 44;
/** a dynamometer hanging from (x, y); `load` is the share of its scale. Returns the drawing and the height of its hook. */
const dyn = (x: number, y: number, load: number): [string, number] => {
	const top = y + 6;
	const hook = top + DYN + 6 + 14 * load;
	let s = `<circle cx="${r(x)}" cy="${r(y + 3)}" r="3" />` + rect(x - 7, top, 14, DYN, 'body');
	for (let i = 0; i <= 5; i++) s += line(x - 7, top + 8 + i * 6, x - 2, top + 8 + i * 6, 'thin');
	s += line(x - 5, top + 8 + 30 * load, x + 5, top + 8 + 30 * load, 'mark') + line(x, top + 8 + 30 * load, x, hook);
	return [s, hook];
};
const turned = (x: number, y: number, deg: number, load: number) => `<g transform="translate(${r(x)} ${r(y)}) rotate(${deg})">${dyn(0, -(6 + DYN + 6 + 14 * load), load)[0]}</g>`;
/** a support with hatching, seen from below */
const bar = (x1: number, x2: number, y: number) => {
	let s = line(x1, y, x2, y);
	for (let x = x1 + 3; x <= x2 - 2; x += 7) s += line(x, y, x + 4, y - 5, 'thin');
	return s;
};
const load = (x: number, y: number, w = 14, h = 14) => rect(x - w / 2, y, w, h, 'body');
/** a vessel with water up to `level` */
const vessel = (x1: number, x2: number, top: number, bottom: number, level: number) =>
	rect(x1, level, x2 - x1, bottom - level, 'water') + path(`M${x1} ${top}V${bottom}H${x2}V${top}`) + line(x1, level, x2, level, 'edge');

/** Density: the volume of a body in a measuring cylinder. The level rises by the volume of the body (both are round: 34² · 18 = 26² · 31). */
export const density = () => {
	const scale = (x: number) => Array.from({ length: 9 }, (_, i) => line(x, 22 + 11 * i, x + (i % 2 ? 5 : 9), 22 + 11 * i, 'thin')).join('');
	return svg(
		170,
		126,
		'Две мензурки: вода до уровня V1; цилиндр на нити погружён в воду целиком, вода до уровня V2',
		vessel(20, 54, 10, 116, 70) + scale(20) + letter(59, 74, 'V', '1') + vessel(100, 134, 10, 116, 52) + scale(100) + line(117, 2, 117, 82) + rect(104, 82, 26, 31, 'body') + letter(139, 56, 'V', '2'),
	);
};

/** The force of Archimedes: the same body in air and in water, readings 0,94 and 0,60 of 1 Н */
export const archimedes = () => {
	const [a, ha] = dyn(38, 10, 0.94);
	const [b, hb] = dyn(116, 10, 0.6);
	return svg(
		170,
		132,
		'Цилиндр висит на динамометре: слева в воздухе, динамометр показывает P; справа целиком в воде, динамометр показывает P1',
		bar(18, 136, 10) + a + rect(31, ha, 14, 28, 'body') + letter(50, 52, 'P') + vessel(94, 138, 66, 126, 71) + b + rect(109, hb, 14, 28, 'body') + letter(128, 46, 'P', '1'),
	);
};

/** The same body with a scale, partly in water */
export const immersion = () => {
	const [a, h] = dyn(56, 10, 0.4);
	const rows = Array.from({ length: 5 }, (_, i) => line(50, h + 8 + 8 * i, 54, h + 8 + 8 * i, 'thin')).join('');
	return svg(
		170,
		132,
		'Цилиндр с делениями висит на динамометре и частично погружён в воду; отмечены показание динамометра P1 и объём погружённой части',
		bar(30, 84, 10) + a + vessel(30, 84, 74, 128, 90) + rect(50, h, 12, 48, 'body') + rows + letter(70, 46, 'P', '1') + size(94, 90, 94, h + 48) + letter(100, 108, 'V', 'погр'),
	);
};

/** A block drawn evenly along a table. mode: all forces, or the way too. The strip «Б»: F = 0,6 N, so 24 and 40 units. */
export const friction = (mode: 'forces' | 'way' | 'plain' = 'forces') => {
	const x = mode === 'way' ? 14 : 28;
	const X = (d: number) => x + d;
	let s = line(6, 96, 164, 96) + Array.from({ length: 22 }, (_, i) => line(8 + 7 * i, 101, 12 + 7 * i, 96, 'thin')).join('');
	s += rect(X(0), 72, 48, 24, 'body') + load(X(15), 58) + load(X(33), 58) + line(X(48), 84, X(52), 84) + turned(X(80), 84, 90, 0.3);
	s += line(X(52), 84, X(80), 84) + arrow(X(48), 84, 24, 0) + vector(X(52), 77, 'F', 'тяги', 'force') + arrow(X(22), 96, -24, 0) + vector(X(-20) < 4 ? 4 : X(-20), 118, 'F', 'тр', 'force');
	if (mode === 'forces') s += arrow(X(26), 96, 0, -40, 'force2') + vector(X(30), 52, 'N', '', 'force2') + arrow(X(22), 84, 0, 40, 'force2') + vector(X(27), 126, 'mg', '', 'force2');
	if (mode === 'way') s += line(X(48), 100, X(48), 124, 'dash') + line(156, 100, 156, 124, 'dash') + size(X(48), 120, 156, 120) + letter(106, 115, 's');
	return svg(170, 132, `Брусок с грузами равномерно тянут динамометром по горизонтальной рейке; показаны силы${mode === 'way' ? ' и путь s' : ''}`, s);
};

/** A spring of `n` turns from y1 to y2 */
const coil = (x: number, y1: number, y2: number, n = 7) => {
	const step = (y2 - y1 - 8) / (2 * n);
	let d = `M${x} ${y1}v4`;
	for (let i = 0; i < 2 * n; i++) d += `L${r(x + (i % 2 ? -6 : 6))} ${r(y1 + 4 + step * (i + 0.5))}`;
	return path(`${d}L${x} ${r(y2 - 4)}V${r(y2)}`);
};
/** Stiffness: the spring without a load and with loads; the ruler shows the elongation */
export const spring = (loads = 1) => {
	const end = 46 + 12 * loads;
	const pile = Array.from({ length: loads }, (_, i) => load(100, end + 3 + 12 * i, 16, 10)).join('') + line(100, end, 100, end + 3);
	return svg(
		170,
		132,
		'Штатив, на нём пружина без груза и та же пружина с грузом; между концами пружин отмечено удлинение Δl',
		path('M10 127H40M22 127V8') +
			line(16, 14, 122, 14) +
			coil(58, 14, 46) +
			coil(100, 14, end) +
			pile +
			line(58, 46, 146, 46, 'dash') +
			line(100, end, 146, end, 'dash') +
			size(138, 46, 138, end) +
			letter(144, (46 + end) / 2 + 4, 'Δl'),
	);
};

/** The lever: two loads 15 cm to the left of the axis (45 units), the dynamometer 10 cm to the right (30 units): 2 · 15 = 3 · 10. */
export const lever = (arms = true) => {
	const ax = 88;
	const y = 34;
	let s = path(`M${ax - 18} 127H${ax + 18}M${ax} 127V${y - 8}`) + rect(ax - 68, y - 3, 136, 6, 'body') + `<circle cx="${ax}" cy="${y}" r="2.6" class="solid" />`;
	s += line(ax - 45, y + 3, ax - 45, y + 12) + load(ax - 45, y + 12, 16, 11) + load(ax - 45, y + 26, 16, 11) + line(ax - 45, y + 23, ax - 45, y + 26);
	s += turned(ax + 30, y + 3, 180, 0.6) + arrow(ax + 30, y + 3, 0, 26) + vector(ax + 40, y + 24, 'F', '', 'force');
	if (arms)
		s +=
			line(ax - 45, y - 5, ax - 45, y - 22, 'dash') + line(ax, y - 9, ax, y - 22, 'dash') + line(ax + 30, y - 5, ax + 30, y - 22, 'dash') + size(ax - 45, y - 17, ax, y - 17) + size(ax, y - 17, ax + 30, y - 17) + letter(ax - 28, y - 21, 'l', '1') + letter(ax + 12, y - 21, 'l');
	return svg(170, 132, 'Рычаг на штативе: слева от оси висят грузы на расстоянии l1, справа на расстоянии l рычаг тянет вниз динамометр силой F', s);
};

/** The fixed pulley: the hand goes down as far as the loads go up */
export const fixedPulley = () =>
	svg(
		170,
		132,
		'Неподвижный блок: на одном конце нити грузы, другой конец тянут вниз динамометром силой F; отмечена высота подъёма h',
		bar(50, 106, 8) +
			line(78, 8, 78, 26) +
			'<circle cx="78" cy="26" r="14" /><circle cx="78" cy="26" r="2" class="solid" />' +
			line(64, 26, 64, 84) +
			load(64, 84, 18, 11) +
			load(64, 97, 18, 11) +
			line(92, 26, 92, 48) +
			turned(92, 48, 180, 0.6) +
			arrow(92, 44, 0, 26) +
			vector(103, 66, 'F', 'упр', 'force') +
			line(30, 84, 53, 84, 'dash') +
			line(30, 54, 62, 54, 'dash') +
			size(36, 54, 36, 84) +
			letter(22, 73, 'h'),
	);

/** The moving pulley: half the force, twice the way */
export const movingPulley = () => {
	const at = 66;
	return svg(
		170,
		132,
		'Подвижный блок: один конец нити закреплён, другой тянут вверх динамометром силой F; груз висит на блоке; отмечена высота подъёма h',
		bar(42, 80, 8) +
			line(60, 8, 60, at) +
			`<circle cx="74" cy="${at}" r="14" /><circle cx="74" cy="${at}" r="2" class="solid" />` +
			line(74, at, 74, 92) +
			load(74, 92, 18, 11) +
			load(74, 105, 18, 11) +
			line(88, at, 88, 62) +
			turned(88, 64, 0, 0.3) +
			arrow(88, at, 0, -22) +
			vector(101, 56, 'F', 'упр', 'force') +
			line(30, 92, 62, 92, 'dash') +
			line(30, 74, 58, 74, 'dash') +
			size(36, 74, 36, 92) +
			letter(22, 88, 'h'),
	);
};

const lens = (x: number, y: number, h: number) => line(x, y - h, x, y + h) + path(`M${x - 4} ${y - h + 6}L${x} ${y - h}L${x + 4} ${y - h + 6}M${x - 4} ${y + h - 6}L${x} ${y + h}L${x + 4} ${y + h - 6}`);
/** The focal length from a far source: parallel rays meet on the screen */
export const lensFar = () =>
	svg(
		170,
		126,
		'Параллельные лучи от далёкого окна собираются линзой в точку на экране; расстояние от линзы до экрана равно F',
		line(8, 58, 164, 58, 'dash') +
			[-24, 0, 24].map((d) => line(8, 58 + d, 78, 58 + d, 'ray') + line(78, 58 + d, 132, 58, 'ray')).join('') +
			lens(78, 58, 40) +
			line(132, 26, 132, 90) +
			text(140, 24, 'экран') +
			size(78, 106, 132, 106) +
			letter(101, 102, 'F'),
	);
/** Object and image of one size: both stand at the double focal length. The lens at 85, F = 30 units, the object 20 units high. */
export const lensEqual = () =>
	svg(
		170,
		126,
		'Предмет стоит на расстоянии d перед собирающей линзой, на экране за линзой получилось перевёрнутое изображение того же размера',
		line(6, 58, 164, 58, 'dash') +
			line(25, 38, 85, 38, 'ray') +
			line(85, 38, 145, 78, 'ray') +
			line(25, 38, 145, 78, 'ray') +
			lens(85, 58, 38) +
			arrow(25, 58, 0, -20) +
			arrow(145, 58, 0, 20) +
			line(147, 26, 147, 90) +
			text(142, 22, 'экран') +
			size(25, 108, 85, 108) +
			size(85, 108, 145, 108) +
			letter(50, 104, 'd') +
			letter(112, 104, 'f') +
			line(55, 55, 55, 61) +
			line(115, 55, 115, 61) +
			letter(51, 73, 'F') +
			letter(111, 52, 'F'),
	);

const meter = (x: number, y: number, name: string) => `<circle cx="${x}" cy="${y}" r="11" class="body" />${text(x, y + 4.4, name, 'name')}`;
/** The circuit: a source, a key, a rheostat, an ammeter in series with the resistor, a voltmeter across it (`wrong`: in series with it) */
export const circuit = (wrong = false) => {
	const top = wrong ? 34 : 56;
	let s = path(`M52 ${top}H78M112 ${top}H${wrong ? 128 : 156}M${wrong ? 150 : 156} ${top}H156V112H146M108 112H92M70 112H51M43 112H14V${top}H30`);
	s += meter(41, top, 'A') + rect(78, top - 7, 34, 14, 'body') + text(95, top + 21, sub('R', ''));
	if (wrong) s += meter(139, top, 'V');
	else s += path('M70 56V20H84M106 20H120V56') + '<circle cx="70" cy="56" r="1.8" class="solid" /><circle cx="120" cy="56" r="1.8" class="solid" />' + meter(95, 20, 'V');
	// the source: the long thin plate is «+»; it stands to the side of the «+» of the meters
	s += line(43, 101, 43, 123) + line(51, 106, 51, 118, 'thick') + text(37, 104, '+');
	s += '<circle cx="71.5" cy="112" r="1.6" class="solid" />' + line(71.5, 112, 91, 104) + '<circle cx="92" cy="112" r="1.6" class="solid" />';
	s += rect(108, 106, 38, 12, 'body') + path('M127 94V104M124 100L127 105L130 100') + path('M127 94H152V112');
	return svg(170, 128, wrong ? 'Схема цепи: источник, ключ, реостат, амперметр, резистор и вольтметр соединены последовательно' : 'Схема цепи: источник, ключ, реостат, амперметр и резистор соединены последовательно, вольтметр подключён параллельно резистору', s);
};

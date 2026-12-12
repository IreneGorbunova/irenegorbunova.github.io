/**
 * Data and geometry of «Где это встречается» (UsesPicture.astro): the item keys, the two view boxes of each picture
 * (wide: desktop, labels at the sides; narrow: phones, 420 units wide so that 15-unit labels stay above 11 px at 390 px)
 * and the labels with their leader lines. All coordinates are in the units of the item's drawing.
 */
export const ITEMS = ['generator', 'transformer', 'card', 'guitar', 'sensor', 'cooktop', 'detector', 'tube'] as const;
export type Item = (typeof ITEMS)[number];
export type Layout = 'w' | 'n';
type Anchor = 'start' | 'middle' | 'end';

/** A label: lines of text, the points its leader lines go to, its place in each layout, its color, an optional key
 *  sample drawn before the text (then it has no leader), and the group it belongs to (moving or placed part). */
export interface Lab {
	t: string[];
	at?: [number, number][];
	w: [number, number, Anchor];
	n?: [number, number, Anchor];
	c?: 'cur' | 'bi' | 'e' | 'mute';
	key?: 'line' | 'cur' | 'bi' | 'e' | 'dot' | 'cross';
	g?: string;
}

export const LH = 17; // line height of a label
const r1 = (v: number) => Math.round(v * 10) / 10;

/** The leader lines of a label: from the edge of its text to each of its points. */
export const leaders = (l: Lab, L: Layout): string => {
	if (!l.at || l.key) return '';
	const [x, y, a] = (L === 'n' && l.n) || l.w;
	const top = y - 13;
	const bottom = y + LH * (l.t.length - 1) + 4;
	return l.at
		.map(([px, py]) => {
			let sx = x;
			let sy = y - 5;
			if (a === 'start') sx = x - 4;
			else if (a === 'end') sx = x + 4;
			else sy = py > bottom ? bottom + 1 : top - 1;
			if (a !== 'middle' && l.t.length > 1) sy = Math.min(Math.max(py, top + 4), bottom - 6);
			return `M${r1(sx)} ${r1(sy)} L${r1(px)} ${r1(py)}`;
		})
		.join(' ');
};

/** An open arrowhead (a V) with its tip at (x, y), pointing along `deg` (0 = right, 90 = down). */
export const chev = (x: number, y: number, deg: number, s = 6): string => {
	const a = (deg * Math.PI) / 180;
	const p = (d: number) => `${r1(x + s * Math.cos(a + d))} ${r1(y + s * Math.sin(a + d))}`;
	return `M${p(2.55)} L${r1(x)} ${r1(y)} L${p(-2.55)}`;
};

/** A straight arrow from (x1, y1) to (x2, y2) with an open head. */
export const arrow = (x1: number, y1: number, x2: number, y2: number, s = 7): string =>
	`M${r1(x1)} ${r1(y1)} L${r1(x2)} ${r1(y2)} ` + chev(x2, y2, (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI, s);

/** Front and back halves of a horizontal ring (an ellipse seen from slightly above). */
export const ringHalves = (cx: number, cy: number, rx: number, ry: number) => ({
	back: `M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}`,
	front: `M${cx - rx} ${cy} A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}`,
});

/** The oblique view of the card picture: u along the card, v in depth (−50 front … 50 back), z the height. */
export const obl = (u: number, v: number, z = 0): [number, number] => [220 + u + 0.4 * v, 185 - 0.3 * v - z];
export const oblRect = (a: number, b: number, z = 0): string => {
	const p = [obl(-a, -b, z), obl(a, -b, z), obl(a, b, z), obl(-a, b, z)];
	return 'M' + p.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L') + ' Z';
};

/** The toothed wheel of the speed sensor: 12 teeth, tip radius 95, root radius 80, center (130; 135). */
export const WHEEL = { cx: 130, cy: 135, tip: 95, root: 80, z: 12 };
export const wheelPath = (): string => {
	const { cx, cy, tip, root, z } = WHEEL;
	const pts: string[] = [];
	for (let k = 0; k < z; k++) {
		const c = (360 / z) * k;
		for (const [r, d] of [
			[root, -11],
			[tip, -6.5],
			[tip, 6.5],
			[root, 11],
		]) {
			const a = ((c + d) * Math.PI) / 180;
			pts.push(`${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`);
		}
	}
	return 'M' + pts.join(' L') + ' Z';
};

export interface ItemData {
	aria: string;
	vb: Record<Layout, string>;
	labels: Lab[];
}

const vb = (y0: number, h: number): Record<Layout, string> => ({ w: `-35 ${y0} 470 ${h}`, n: `-10 ${y0} 420 ${h}` });

export const DATA: Record<Item, ItemData> = {
	generator: {
		aria: 'Генератор: проволочная рамка вращается между полюсами магнита, через контактные кольца и щётки она соединена с лампой; лампа вспыхивает, когда рамка пересекает линии магнитной индукции',
		vb: vb(-4, 298),
		labels: [
			{ t: ['магнит'], at: [[57, 40]], w: [57, 26, 'middle'] },
			{ t: ['рамка'], at: [[204, 54]], w: [300, 22, 'start'] },
			{ t: ['контактные кольца'], at: [[186, 207]], w: [175, 236, 'end'] },
			{ t: ['щётки'], at: [[226, 186]], w: [258, 176, 'start'] },
			{ t: ['лампа'], at: [[344, 216]], w: [356, 212, 'start'] },
			{ t: ['ток в рамке'], key: 'cur', c: 'cur', w: [0, 284, 'start'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [140, 284, 'start'] },
		],
	},
	transformer: {
		aria: 'Слева трансформатор: две обмотки на стальном сердечнике, переменный ток первичной обмотки создаёт меняющийся магнитный поток, и во вторичной обмотке горит лампа. Справа беспроводная зарядка: поле катушки площадки проходит через катушку телефона',
		vb: { w: '-10 -8 570 300', n: '-10 -8 420 462' },
		labels: [
			{ g: 'tr', t: ['стальной сердечник'], at: [[140, 50]], w: [140, 26, 'middle'] },
			{ g: 'tr', t: ['первичная', 'обмотка'], at: [[66, 160]], w: [40, 226, 'middle'] },
			{ g: 'tr', t: ['вторичная', 'обмотка'], at: [[214, 150]], w: [196, 226, 'middle'] },
			{ g: 'tr', t: ['к сети'], w: [24, 80, 'middle'] },
			{ g: 'tr', t: ['лампа'], at: [[251, 125]], w: [258, 112, 'start'] },
			{ g: 'tr', t: ['ток'], key: 'cur', c: 'cur', w: [0, 284, 'start'], n: [-84, 444, 'start'] },
			{ g: 'ch', t: ['телефон'], at: [[160, 150]], w: [182, 128, 'start'] },
			{ g: 'ch', t: ['катушка', 'в телефоне'], at: [[136, 158]], w: [182, 160, 'start'] },
			{ g: 'ch', t: ['катушка зарядной площадки'], at: [[95, 227]], w: [95, 262, 'middle'] },
			{ g: 'ch', t: ['линии магнитной индукции'], key: 'line', w: [20, 284, 'start'], n: [-35, 294, 'start'] },
		],
	},
	card: {
		aria: 'Транспортную карту подносят к считывателю турникета: поле катушки считывателя проходит через плоскую катушку-антенну карты, микросхема карты получает энергию, и на считывателе загорается зелёный сигнал',
		vb: vb(-6, 298),
		labels: [
			{ t: ['считыватель'], at: [[110, 235]], w: [110, 256, 'middle'] },
			{ t: ['катушка', 'считывателя'], at: [[150, 193]], w: [40, 140, 'middle'] },
			{ g: 'card', t: ['карта'], at: [[301, 105]], w: [336, 110, 'start'] },
			{ g: 'card', t: ['катушка-антенна'], at: [[290, 92]], w: [300, 62, 'middle'] },
			{ g: 'card', t: ['микросхема'], at: [[189, 105]], w: [150, 62, 'end'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [0, 284, 'start'] },
			{ t: ['ток в антенне'], key: 'cur', c: 'cur', w: [250, 284, 'start'] },
		],
	},
	guitar: {
		aria: 'Электрогитара: стальная струна колеблется над звукоснимателем, магнитом с катушкой; поток через катушку меняется, и на экране усилителя видна ЭДС, которая повторяет колебания струны',
		vb: vb(74, 222),
		labels: [
			{ t: ['стальная струна'], at: [[60, 110]], w: [60, 92, 'middle'] },
			{ t: ['магнит'], at: [[139, 141]], w: [60, 140, 'end'] },
			{ t: ['катушка'], at: [[128, 190]], w: [60, 200, 'end'] },
			{ t: ['усилитель'], w: [367, 132, 'middle'] },
			{ t: ['ЭДС в катушке'], key: 'e', c: 'e', w: [0, 284, 'start'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [170, 284, 'start'] },
		],
	},
	sensor: {
		aria: 'Датчик скорости: стальное зубчатое колесо вращается рядом с магнитом, на который надета катушка; каждый зуб меняет поток через катушку, и на экране видны импульсы ЭДС, которые становятся чаще и выше, когда колесо вращается быстрее',
		vb: vb(-6, 298),
		labels: [
			{ t: ['зубчатое колесо', '(сталь)'], at: [[63, 68]], w: [70, 14, 'middle'] },
			{ t: ['магнит'], at: [[310, 130]], w: [342, 112, 'start'] },
			{ t: ['катушка'], at: [[272, 118]], w: [300, 58, 'middle'] },
			{ t: ['прибор'], at: [[333, 264]], w: [333, 282, 'middle'] },
			{ t: ['ЭДС в катушке'], key: 'e', c: 'e', w: [0, 262, 'start'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [0, 284, 'start'] },
		],
	},
	cooktop: {
		aria: 'Индукционная плита в разрезе: под стеклокерамической панелью катушка с переменным током, линии её магнитного поля проходят через стальное дно кастрюли, в дне текут вихревые токи, дно нагревается, вода кипит',
		vb: vb(4, 316),
		labels: [
			{ t: ['кастрюля'], at: [[100, 62]], w: [60, 40, 'middle'] },
			{ t: ['вода'], w: [262, 118, 'middle'] },
			{ t: ['стальное', 'дно'], at: [[321, 166]], w: [365, 140, 'middle'] },
			{ t: ['вихревые', 'токи в дне'], c: 'cur', at: [[150, 165]], w: [48, 112, 'middle'] },
			{ t: ['стеклокерамическая', 'панель'], at: [[385, 184]], w: [410, 250, 'end'] },
			{ t: ['катушка', '(в разрезе)'], at: [[128, 210]], w: [90, 250, 'end'] },
			{ t: ['ток к нам'], key: 'dot', w: [0, 292, 'start'] },
			{ t: ['ток от нас'], key: 'cross', w: [125, 292, 'start'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [0, 314, 'start'] },
		],
	},
	detector: {
		aria: 'Металлоискатель водят над землёй: под камнем ничего не происходит, а над монетой в ней возникают вихревые токи, их поле доходит до катушки, и прибор подаёт сигнал',
		vb: vb(-6, 306),
		labels: [
			{ g: 'det', t: ['катушка'], at: [[-38, 150]], w: [-40, 122, 'middle'] },
			{ g: 'det', t: ['сигнал'], at: [[74, 30]], w: [66, 34, 'end'] },
			{ t: ['камень'], at: [[110, 235]], w: [110, 262, 'middle'] },
			{ t: ['монета'], at: [[272, 241]], w: [250, 262, 'middle'] },
			{ t: ['вихревые токи'], c: 'cur', at: [[316, 242]], w: [355, 262, 'middle'] },
			{ t: ['поле вихревых', 'токов'], c: 'bi', at: [[336, 222]], w: [355, 192, 'middle'] },
			{ t: ['линии магнитной индукции'], key: 'line', w: [0, 292, 'start'] },
		],
	},
	tube: {
		aria: 'Два одинаковых магнита отпускают одновременно: снаружи магнит падает за 0,4 секунды, а внутри медной трубы медленно опускается около 4 секунд, потому что в стенках трубы текут индукционные токи',
		vb: vb(-4, 322),
		labels: [
			{ t: ['медная труба', '(в разрезе)'], at: [[115, 120]], w: [104, 110, 'end'] },
			{ g: 'slow', t: ['магнит'], at: [[171, 50]], w: [196, 55, 'start'] },
			{ g: 'fast', t: ['такой же', 'магнит'], at: [[301, 46]], w: [308, 42, 'start'] },
			{ t: ['токи в стенках трубы'], key: 'cur', c: 'cur', w: [0, 312, 'start'] },
		],
	},
};

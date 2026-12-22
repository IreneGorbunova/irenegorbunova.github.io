/**
 * The scale of electromagnetic waves (grade 11): the ranges, the things that stand on it at their true wavelengths, and the
 * devices of the task. Pure data and functions, no DOM. Wavelengths in м, frequencies in Гц, ν = c/λ with c = 3·10⁸ м/с.
 *
 * RANGES. The boundaries are those of the grade-9 model and of the table in «Излучение и спектры»: 1 мм, 760 нм, 380 нм, 10 нм,
 * 0,01 нм. Radio waves shorter than 1 м are shown as a range of their own, «микроволны» (they are radio waves too).
 *
 * THINGS, where the numbers come from:
 *   clock     the station RBU near Moscow, 200/3 кГц (BIPM, Time signals 2025);
 *   fm        a station at 100 МГц, inside the band 87,5–108 МГц;
 *   nav       GPS L1, 1575,42 МГц;
 *   wifi      2,4 ГГц; oven 2,45 ГГц;
 *   radar     automotive long-range radar, 76–77 ГГц (Texas Instruments SSZT916);
 *   cmb       the maximum of the intensity per unit of frequency of a black body at 2,725 К (NASA, COBE/FIRAS):
 *             58,79 ГГц/К · 2,725 К = 160,2 ГГц;
 *   thermal   Wien's law b/T = 2898 мкм·К / 305 К (skin at 32 °C) = 9,5 мкм; cameras work at 8–14 мкм;
 *   remote    infrared LED TSAL6200, 940 нм (Vishay);
 *   led       a green LED, 530 нм (Broadcom AV02-4304EN); the lamp takes any color of the visible range;
 *   note      ultraviolet banknote detector, 365 нм (DORS);
 *   germ      mercury line 253,7 нм (guideline Р 3.5.1904-04);
 *   chip      extreme ultraviolet lithography, 13,5 нм (ASML);
 *   dna       K-alpha line of copper, 8047,8 эВ → 0,154 нм (NIST X-ray Transition Energies);
 *   tooth     dental tube at 60 кВ (IAEA: 60–70 кВ): the shortest wavelength hc/eU = 1239,84/60000 нм = 0,021 нм;
 *   gamma     Leksell Gamma Knife, 192 sources of cobalt-60, 1,17 and 1,33 МэВ, on average 1,25 МэВ → 0,99 пм, drawn at 1 пм.
 */
import { C } from './emw';

export type RangeId = 'radio' | 'micro' | 'ir' | 'vis' | 'uv' | 'x' | 'g';
export interface Range {
	id: RangeId;
	btn: string; // on a button
	name: string;
	limits: string;
	/** Upper and lower boundary, м. */
	hi: number;
	lo: number;
	src: string;
	see: string;
	use: string;
	home: string; // the thing that the button of the range opens
}
/** The ends of the drawn scale, м. */
export const ENDS = { hi: 1e4, lo: 1e-13 };
export const RANGES: Range[] = [
	{ id: 'radio', btn: 'Радиоволны', name: 'Радиоволны', limits: 'длиннее 1 м', hi: ENDS.hi, lo: 1, src: 'переменный ток в антенне', see: 'антенна приёмника', use: 'радиовещание, связь с кораблями и самолётами', home: 'fm' },
	{ id: 'micro', btn: 'Микроволны', name: 'Микроволны (радиоволны короче 1 м)', limits: '1 м – 1 мм', hi: 1, lo: 1e-3, src: 'маленькие антенны, генератор печи — магнетрон', see: 'антенна, нагрев воды', use: 'мобильная связь, Wi-Fi, спутники, радары', home: 'wifi' },
	{ id: 'ir', btn: 'Инфракрасное', name: 'Инфракрасное излучение', limits: '1 мм – 760 нм', hi: 1e-3, lo: 760e-9, src: 'все тела, сильнее всего — нагретые', see: 'тепло на коже, тепловизор', use: 'пульты, обогреватели, связь по оптоволокну', home: 'thermal' },
	{ id: 'vis', btn: 'Видимый свет', name: 'Видимый свет', limits: '760–380 нм', hi: 760e-9, lo: 380e-9, src: 'Солнце, огонь, лампы, светодиоды', see: 'глаз, камера', use: 'освещение, экраны, фотография', home: 'led' },
	{ id: 'uv', btn: 'Ультрафиолет', name: 'Ультрафиолетовое излучение', limits: '380–10 нм', hi: 380e-9, lo: 10e-9, src: 'Солнце, пары ртути в разряде', see: 'свечение красок, загар', use: 'обеззараживание, проверка купюр', home: 'note' },
	{ id: 'x', btn: 'Рентгеновское', name: 'Рентгеновское излучение', limits: '10–0,01 нм', hi: 10e-9, lo: 0.01e-9, src: 'электроны, которые резко тормозят в металле', see: 'снимок, светящийся экран', use: 'медицина, проверка багажа, строение кристаллов', home: 'tooth' },
	{ id: 'g', btn: 'Гамма', name: 'Гамма-излучение', limits: 'короче 0,01 нм', hi: 0.01e-9, lo: ENDS.lo, src: 'атомные ядра', see: 'счётчик Гейгера', use: 'лечение опухолей, проверка сварных швов', home: 'gamma' },
];
const VISIBLE = RANGES.find((r) => r.id === 'vis')!;
const EPS = 1e-9; // relative, against rounding of 760·10⁻⁹
/** The range of a wavelength. Both boundaries of visible light belong to it, the others to the longer waves. */
export const rangeOf = (lam: number) =>
	lam >= VISIBLE.lo * (1 - EPS) && lam <= VISIBLE.hi * (1 + EPS) ? VISIBLE : (RANGES.find((r) => lam >= r.lo * (1 - EPS)) ?? RANGES[RANGES.length - 1]);

export interface Thing {
	id: string;
	lam: number;
	btn: string;
	name: string;
	text: string;
}
export const THINGS: Thing[] = [
	{ id: 'clock', lam: C / (200e3 / 3), btn: 'Часы', name: 'Часы с радиосигналом', text: 'Станция под Москвой на частоте 66,7 кГц круглые сутки передаёт точное время. Такие длинные волны огибают холмы и дома, и будильник сам подводит стрелки.' },
	{ id: 'fm', lam: C / 100e6, btn: 'Радио FM', name: 'Радио FM, 100 МГц', text: 'Волна радиостанции раскачивает электроны в антенне автомобиля. Приёмник усиливает эти колебания и выделяет из них звук.' },
	{ id: 'nav', lam: C / 1575.42e6, btn: 'Навигатор', name: 'Навигатор, 1575 МГц', text: 'Спутники на высоте 20 000 км передают время отправления сигнала. Телефон сравнивает сигналы нескольких спутников и находит своё место на карте.' },
	{ id: 'wifi', lam: C / 2.4e9, btn: 'Wi-Fi', name: 'Wi-Fi, 2,4 ГГц', text: 'Роутер и ноутбук обмениваются волнами длиной с ладонь. Мощность роутера около 0,1 Вт.' },
	{ id: 'oven', lam: C / 2.45e9, btn: 'Печь', name: 'Микроволновая печь, 2,45 ГГц', text: 'Длина волны почти та же, что у Wi-Fi, но мощность около 700 Вт. Волну поглощает вода в еде, а металлические стенки не выпускают её наружу.' },
	{ id: 'radar', lam: C / 77e9, btn: 'Радар', name: 'Радар автомобиля, 77 ГГц', text: 'Волна отражается от машины впереди и возвращается. По ней радар находит расстояние, и автомобиль сам держит дистанцию.' },
	{ id: 'cmb', lam: C / 160.2e9, btn: 'Космос', name: 'Реликтовое излучение, 160 ГГц', text: 'Оно осталось от горячей молодой Вселенной и приходит со всех сторон неба. На карте неба цвет показывает крошечные различия температуры.' },
	{ id: 'thermal', lam: 9.5e-6, btn: 'Тепловизор', name: 'Тепловизор, 9,5 мкм', text: 'Тёплые тела сильнее всего излучают волны около 10 мкм. Прибор видит их в полной темноте: чем теплее место, тем светлее оно на экране.' },
	{ id: 'remote', lam: 940e-9, btn: 'Пульт', name: 'Пульт телевизора, 940 нм', text: 'Светодиод пульта мигает, и телевизор читает вспышки как код. Глаз их не видит, а камера телефона часто видит.' },
	{ id: 'led', lam: 530e-9, btn: 'Светодиод', name: 'Светодиодная лампа', text: 'Цвет света задаёт длина волны. Ведите метку по полоске видимого света, и лампа будет менять цвет.' },
	{ id: 'note', lam: 365e-9, btn: 'Купюра', name: 'Детектор купюр, 365 нм', text: 'На настоящей купюре от ультрафиолета светятся волокна и узор, а сама бумага остаётся тёмной. Обычная бумага светится целиком.' },
	{ id: 'germ', lam: 253.7e-9, btn: 'УФ-лампа', name: 'Бактерицидная лампа, 254 нм', text: 'Такой ультрафиолет разрушает ДНК бактерий и вирусов. Он опасен для глаз и кожи, поэтому людей в комнате в это время нет.' },
	{ id: 'chip', lam: 13.5e-9, btn: 'Процессор', name: 'Печать процессоров, 13,5 нм', text: 'Чем короче волна, тем мельче рисунок можно напечатать на кремнии. Воздух и стекло поглощают такое излучение, поэтому станок работает в вакууме, а вместо линз в нём зеркала.' },
	{ id: 'dna', lam: 0.154e-9, btn: 'ДНК', name: 'Снимок ДНК, 0,154 нм', text: 'Волна длиной с атом рассеивается на атомах, и на снимке получается узор из пятен. По такому узору узнали, что молекула ДНК — двойная спираль.' },
	{ id: 'tooth', lam: 0.021e-9, btn: 'Снимок зуба', name: 'Снимок зуба, от 0,021 нм', text: 'Излучение проходит сквозь десну и слабее — сквозь зуб и пломбу. Поэтому на снимке они светлые, а кариес — тёмный.' },
	{ id: 'gamma', lam: 1e-12, btn: 'Гамма-нож', name: 'Гамма-нож, 1 пм', text: 'Ядра кобальта-60 испускают 192 узких пучка, которые сходятся в одной точке. Каждый пучок слаб, а вместе они разрушают опухоль без разреза.' },
];
/** The thing of the same range that stands nearest on the logarithmic scale. */
export const nearestThing = (lam: number) => {
	const r = rangeOf(lam).id;
	const far = (t: Thing) => Math.abs(Math.log(t.lam / lam));
	return THINGS.filter((t) => rangeOf(t.lam).id === r).reduce((a, b) => (far(b) < far(a) ? b : a));
};

/** What has about the size of the wavelength: from the first line whose lower limit (м) is below it. */
const SIZES: [number, string][] = [
	[2e3, 'небольшой город'],
	[200, 'квартал'],
	[30, 'футбольное поле'],
	[5, 'дом'],
	[2.2, 'высота комнаты'],
	[1, 'рост человека'],
	[0.3, 'шаг'],
	[0.07, 'ладонь'],
	[0.01, 'палец'],
	[1e-3, 'рисовое зерно'],
	[1.5e-4, 'крупинка соли'],
	[2e-5, 'толщина волоса'],
	[3e-6, 'клетка крови'],
	[3.8e-7, 'бактерия'],
	[3e-8, 'вирус'],
	[2e-9, 'молекула белка'],
	[4e-10, 'малая молекула'],
	[5e-11, 'атом'],
	[0, 'меньше атома'],
];
export const sizeOf = (lam: number) => SIZES.find(([lo]) => lam >= lo)![1];

// ---------------------------------------------------------------- numbers the Russian way
const comma = (s: string) => s.replace('.', ',');
/** Three significant digits: 12,2; 940; 4,50. */
export const sig3 = (v: number) => {
	const p = Number(v.toPrecision(3));
	return comma(p.toFixed(p >= 100 ? 0 : p >= 10 ? 1 : 2));
};
const LAM_UNITS: [number, string][] = [
	[1e3, 'км'],
	[1, 'м'],
	[1e-2, 'см'],
	[1e-3, 'мм'],
	[1e-6, 'мкм'],
	[1e-9, 'нм'],
	[1e-12, 'пм'],
];
export const lamText = (lam: number) => {
	const v = Number(lam.toPrecision(3)) * (1 + 1e-9);
	// from 1 нм down to 0,01 нм in нм, as in the chapters on X-rays
	if (v < 1e-9 && v >= 1e-11) return `${comma(String(Number((lam * 1e9).toPrecision(3))))} нм`;
	const [u, name] = LAM_UNITS.find(([k]) => v >= k) ?? LAM_UNITS[LAM_UNITS.length - 1];
	return `${lam / u < 0.995 ? comma(String(Number((lam / u).toPrecision(2)))) : sig3(lam / u)} ${name}`;
};
const SUP: Record<string, string> = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export const sup = (n: number) => String(n).replace(/[-\d]/g, (c) => SUP[c]);
/** «3,19·10¹⁴ Гц». */
export const nuText = (nu: number) => {
	let n = Math.floor(Math.log10(nu) + 1e-9);
	let a = Number((nu / 10 ** n).toPrecision(3));
	if (a >= 10) [a, n] = [a / 10, n + 1];
	return `${comma(a.toFixed(2))}·10${sup(n)} Гц`;
};

// ---------------------------------------------------------------- the task: a device, its frequency, the range
/**
 *   sea     distress channel 16 of ship radio, 156,8 МГц;  sat  satellite television, 12 ГГц (band 10,7–12,75 ГГц);
 *   fiber   light in an optical cable, 1,55 мкм;  bar  laser of a barcode scanner, 650 нм (Zebra LS2208);
 *   eye     excimer laser for the correction of sight, 193 нм;
 *   mars    the X-ray device of the rover Curiosity, K-alpha line of cobalt, 6,93 кэВ → 0,179 нм;
 *   pet     tomograph that records the annihilation of positrons, 511 кэВ → 1,24·10²⁰ Гц.
 */
export interface Device {
	id: string;
	nu: number;
	text: string;
}
export const DEVICES: Device[] = [
	{ id: 'sat', nu: 12e9, text: 'Тарелка на балконе принимает спутниковое телевидение на частоте 12 ГГц.' },
	{ id: 'eye', nu: 1.55e15, text: 'Лазер, которым врач исправляет зрение, излучает на частоте 1,55·10¹⁵ Гц.' },
	{ id: 'sea', nu: 156.8e6, text: 'Рация на корабле передаёт сигнал бедствия на частоте 156,8 МГц.' },
	{ id: 'mars', nu: 1.68e18, text: 'Прибор марсохода изучает минералы излучением с частотой 1,68·10¹⁸ Гц.' },
	{ id: 'bar', nu: 4.6e14, text: 'Лазер сканера на кассе читает штрихкод. Частота его излучения 4,6·10¹⁴ Гц.' },
	{ id: 'fiber', nu: 1.94e14, text: 'По магистральному оптоволокну интернет идёт из города в город излучением с частотой 1,94·10¹⁴ Гц.' },
	{ id: 'pet', nu: 1.24e20, text: 'Томограф ловит излучение с частотой 1,24·10²⁰ Гц, которое рождается внутри тела пациента.' },
];

// ---------------------------------------------------------------- geometry of the drawn scale
/** A logarithmic axis over the width W with the margin M; long waves on the left. */
export const axisOf = (W: number, M = 14) => {
	const [a, b] = [Math.log10(ENDS.hi), Math.log10(ENDS.lo)];
	const dec = (W - 2 * M) / (a - b);
	return {
		dec,
		x: (lam: number) => M + (a - Math.log10(lam)) * dec,
		lam: (x: number) => 10 ** Math.min(a, Math.max(b, a - (x - M) / dec)),
		/** The widened strip of visible light, linear, 760 → 380 нм. */
		strip: (nm: number) => M + ((760 - nm) / 380) * (W - 2 * M),
		nm: (x: number) => Math.min(760, Math.max(380, 760 - ((x - M) / (W - 2 * M)) * 380)),
	};
};
/** Heights of the parts of the scale, px of its viewBox: the band, the axis of λ, the strip, the whole. */
export const ROWS = { band: 24, bandH: 34, axis: 62, strip: 98, stripH: 22, all: 142 };

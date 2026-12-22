/**
 * The task «Как далеко галактика?»: five real galaxies, redshifts from NED (ned.ipac.caltech.edu). The pupil puts the line on H_α of the galaxy, then z = Δλ/λ,
 * υ = cz, r = υ/H with H = 70 км/(с·Мпк). Pure functions, no DOM.
 *   NGC 1275 667,9 нм, 5300 км/с, 76 Мпк;  Маркарян 231 684,0, 12 700, 181;  NGC 4151 658,5, 1000, 14;  Лебедь A 693,2, 16 900, 241;
 *   туманность Андромеды 655,7, 300 км/с toward us: the law of Hubble does not hold for it.
 */
import { visibleShape } from '../izluchenie-i-spektry/thermal';
import { linesOf, type Line, type Spectrum } from '../izluchenie-i-spektry/spectra';
import { H0, distanceOf, redshift, speedOf } from './cosmos';

export interface Galaxy {
	name: string;
	/** the constellation */
	where: string;
	z: number;
	/** how far off an answer may be: z and υ, r */
	by: [number, number];
	say: string;
}
export const GALAXIES: Galaxy[] = [
	{ name: 'NGC 1275', where: 'Персей', z: 0.01767, by: [0.05, 0.06], say: 'Верно: 76 Мпк, около 250 млн св. лет. Это центральная галактика скопления в Персее.' },
	{ name: 'Маркарян 231', where: 'Большая Медведица', z: 0.04217, by: [0.05, 0.06], say: 'Верно: 181 Мпк, около 590 млн св. лет. Ядро этой галактики — один из ближайших к нам квазаров.' },
	{ name: 'NGC 4151', where: 'Гончие Псы', z: 0.00333, by: [0.1, 0.2], say: 'Верно: 14 Мпк. По цефеидам получается 16 Мпк: у близких галактик заметны и собственные скорости.' },
	{ name: 'Лебедь A', where: 'созвездие Лебедя', z: 0.0562, by: [0.05, 0.06], say: 'Верно: 241 Мпк, около 790 млн св. лет. Это самая яркая на небе радиогалактика.' },
	{ name: 'туманность Андромеды', where: '', z: -0.00099, by: [0.32, 0], say: 'Верно: Андромеда приближается. Большая часть этих 300 км/с — движение самого Солнца в Галактике.' },
];
/** H_α in the laboratory, нм. */
export const ALPHA = 656.3;
/** The green lines of oxygen, which only the gas of a galaxy sends out, нм. */
export const OXYGEN = [495.9, 500.7];
const STARS = [656.3, 589.3, 517.5, 486.1, 396.8, 393.4];

/** Where a line of the laboratory stands in the spectrum of the galaxy. */
export const seenAt = (g: Galaxy, nm: number) => nm * (1 + g.z);
export const laboratory = (): Spectrum => ({ bright: linesOf('H').filter((l) => l.nm > 400) });
/** Bright lines of hydrogen and oxygen; the nebula of Andromeda has the dark lines of its stars on a yellowish strip. */
export const spectrumOf = (g: Galaxy): Spectrum => {
	const shift = (l: Line) => ({ ...l, nm: seenAt(g, l.nm) });
	if (g.z < 0) return { all: visibleShape(4700), dark: STARS.map((nm) => shift({ nm, b: nm < 400 ? 1 : 0.8 })) };
	return { bright: [...laboratory().bright!, ...OXYGEN.map((nm, i) => ({ nm, b: 0.55 + 0.3 * i }))].map(shift) };
};

/** «0,0177», «1,77·10^-2», «12 700», «−0,001» → a number; NaN for anything else. */
export const parse = (s: string) => {
	const m = s
		.trim()
		.replace(/[\s\u00a0\u202f]/g, '')
		.replace(',', '.')
		.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, (d) => String('⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(d)))
		.replace(/[−–⁻]/g, '-')
		.replace(/[·*×xх]10\^?\(?(-?\d+)\)?$/i, 'e$1');
	return /^-?\d*\.?\d+(e-?\d+)?$/i.test(m) ? parseFloat(m) : NaN;
};

export type Says = 'right' | 'line' | 'oxygen' | 'number' | 'middle' | 'ratio' | 'units' | 'speed' | 'side' | 'away' | 'toward' | 'distance' | 'holds' | 'near';
const close = (v: number, w: number, by: number) => Math.abs(Math.abs(v / w) - 1) <= by + 1e-9;
/** Step 1: the place of the line, нм, and z. */
export const judgeZ = (g: Galaxy, nm: number, z: number): Says => {
	if (Math.abs(nm - seenAt(g, ALPHA)) > 0.41) return g.z > 0 && OXYGEN.some((o) => Math.abs(nm - seenAt(g, o)) < 1.2) ? 'oxygen' : 'line';
	if (Number.isNaN(z)) return 'number';
	if (close(z, g.z, g.by[0]) && (z > 0 || g.z < 0)) return 'right';
	// the pupil's own line gives this z, up to the rounding
	const own = Math.abs(redshift(nm, ALPHA));
	return Math.abs(Math.abs(z) - own) <= Math.max(0.05 * own, 6e-5) ? 'middle' : 'ratio';
};
/** Step 2: the speed, км/с, from the pupil's own z, and the direction. */
export const judgeV = (g: Galaxy, z: number, v: number, side: 'away' | 'toward' | ''): Says => {
	if (Number.isNaN(v)) return 'number';
	if (!close(v, speedOf(z), g.by[0])) return [1e3, 1e-3].some((k) => close(v * k, speedOf(z), g.by[0])) ? 'units' : 'speed';
	if (!side) return 'side';
	return side === (g.z > 0 ? 'away' : 'toward') ? 'right' : g.z > 0 ? 'away' : 'toward';
};
/** Step 3: the distance, Мпк, from the pupil's own speed, or «the law does not hold here». */
export const judgeR = (g: Galaxy, v: number, r: number, not: boolean): Says => {
	if (g.z < 0) return not ? 'right' : 'near';
	if (not) return 'holds';
	if (Number.isNaN(r)) return 'number';
	return close(r, distanceOf(Math.abs(v)), g.by[1]) ? 'right' : 'distance';
};
export const HINTS: Record<Exclude<Says, 'right'>, string> = {
	line: 'Черта пока не на линии H<sub>α</sub>. Рисунок линий тот же, что в лаборатории, но весь сдвинут.',
	oxygen: 'Это линия кислорода. У H<sub>α</sub> из всех ярких линий самая большая длина волны.',
	number: 'Впишите ответ числом.',
	middle: 'Вычислено верно, но черта не на середине линии.',
	ratio: '<i>z</i> = Δ<i>λ</i>/<i>λ</i>: сдвиг делят на длину волны в лаборатории, 656,3\u00a0нм.',
	units: 'Скорость нужна в км/с: <i>c</i> = 300\u00a0000\u00a0км/с.',
	speed: 'Скорость пока не сходится: <i>υ</i> = <i>cz</i>.',
	side: 'Скорость верная. Галактика удаляется или приближается?',
	away: 'Линии сдвинуты к красному концу\u00a0— галактика удаляется.',
	toward: 'Линии сдвинуты к фиолетовому концу\u00a0— галактика приближается.',
	distance: `Расстояние пока не сходится: <i>r</i> = <i>υ</i>/<i>H</i>, <i>H</i> = ${H0}\u00a0км/(с·Мпк).`,
	holds: 'Годится: галактика далеко и удаляется от нас.',
	near: 'Эта галактика приближается. По закону Хаббла удаляются только далёкие галактики.',
};

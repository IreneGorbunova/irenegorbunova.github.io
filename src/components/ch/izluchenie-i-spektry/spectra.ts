/**
 * Spectra of the chapter as data and as light. Pure functions, no DOM; the color of light comes from light.ts.
 *
 * LINES: wavelengths in air (нм) and relative intensities I from the NIST Handbook of Basic Atomic Spectroscopic Data
 * (physics.nist.gov/PhysRefData/Handbook/). A line is shown with the brightness b = min(1, I/I₀)^(1/3), so that weak lines stay
 * visible (I₀ is the first number of an element). A dark line takes the share 0,9·b from the light behind it.
 * The dark lines of the Sun carry their depth directly: the strong ones one by one, all other lines of H, Na, Mg, Ca and Fe of the
 * table 0,35, so that every line of an element that the Sun has is found in its strip; the lines of the Earth's oxygen near 687 and 759 нм are left out.
 * BANDS of the flame of a gas burner: heads of the molecule C₂ (Swan system) and of CH. A band has a sharp edge at its head and
 * fades over BAND нм toward short waves; it consists of lines that stand closer and closer toward the head: λ = head − BAND·(k/K)².
 */
import { ofSpectrum, ofWave, plus, times, type Rgb } from '../interferenciya-sveta/light';
import { visibleShape } from './thermal';

export interface Line {
	nm: number;
	/** Brightness of a bright line or depth of a dark one, 0…1. */
	b: number;
}
export type ElementId = 'H' | 'He' | 'Ne' | 'Na' | 'Mg' | 'Ca' | 'Fe' | 'Sr' | 'Hg';
interface ElementData {
	name: string;
	/** «линия …» */
	of: string;
	top: number;
	/** The glow of the gas is summed from this wavelength on, нм: in a tube of low pressure the green and blue lines of neon are far weaker than the red ones. */
	glowFrom?: number;
	/** White added to the glow (0…1): a mercury lamp is so bright that the eye sees its light paler than the sum of the lines. */
	pale?: number;
	lines: [nm: number, I: number][];
}
export const ELEMENTS: Record<ElementId, ElementData> = {
	H: { name: 'Водород', of: 'водорода', top: 180, lines: [[656.3, 180], [486.1, 60], [434.0, 30], [410.2, 15], [397.0, 8], [388.9, 6]] },
	He: {
		name: 'Гелий',
		of: 'гелия',
		top: 500,
		lines: [[388.9, 300], [402.6, 50], [447.1, 200], [471.3, 30], [492.2, 20], [501.6, 100], [587.6, 500], [667.8, 200], [706.5, 100], [728.1, 50]],
	},
	Ne: {
		name: 'Неон',
		of: 'неона',
		top: 200,
		glowFrom: 580,
		// prettier-ignore
		lines: [
			[471.2, 150], [482.7, 100], [488.5, 100], [503.8, 50], [534.1, 100], [540.1, 200], [576.4, 70], [585.2, 200], [588.2, 100], [594.5, 50],
			[597.6, 60], [603.0, 100], [607.4, 100], [614.3, 100], [616.4, 100], [621.7, 100], [626.6, 100], [633.4, 100], [638.3, 100], [640.2, 200],
			[650.7, 150], [659.9, 100], [667.8, 50], [692.9, 1000], [703.2, 800], [717.4, 800], [724.5, 800], [748.9, 300], [753.6, 300],
		],
	},
	Na: { name: 'Натрий', of: 'натрия', top: 1000, lines: [[589.0, 1000], [589.6, 500], [568.8, 7], [568.3, 4], [498.3, 5], [616.1, 3], [615.4, 2]] },
	Mg: { name: 'Магний', of: 'магния', top: 80, lines: [[383.2, 50], [383.8, 80], [448.1, 14], [516.7, 12], [517.3, 40], [518.4, 70]] },
	Ca: {
		name: 'Кальций',
		of: 'кальция',
		top: 1000,
		// prettier-ignore
		lines: [
			[393.4, 1000], [396.8, 1000], [422.7, 1000], [430.3, 500], [443.5, 500], [445.5, 600], [487.8, 500], [527.0, 500], [534.9, 500], [558.9, 500],
			[585.7, 600], [610.3, 500], [612.2, 600], [616.2, 600], [643.9, 700], [646.3, 700], [649.4, 600], [671.8, 600], [714.8, 700], [732.6, 700],
		],
	},
	Fe: {
		name: 'Железо',
		of: 'железа',
		top: 500,
		// prettier-ignore
		lines: [
			[382.0, 500], [386.0, 500], [388.6, 300], [404.6, 300], [406.4, 150], [414.4, 80], [427.2, 120], [430.8, 120], [432.6, 150], [438.4, 200],
			[440.5, 120], [492.1, 50], [495.8, 150], [516.7, 250], [522.7, 100], [527.0, 120], [532.8, 80], [537.1, 40], [539.7, 30],
		],
	},
	Sr: {
		name: 'Стронций',
		of: 'стронция',
		top: 1000,
		// prettier-ignore
		lines: [
			[407.8, 1000], [421.6, 700], [460.7, 1000], [472.2, 50], [481.2, 70], [483.2, 60], [487.2, 50], [496.2, 120], [525.7, 70], [548.1, 110],
			[640.8, 140], [650.4, 80], [661.7, 50], [687.8, 70], [707.0, 80],
		],
	},
	Hg: { name: 'Ртуть', of: 'ртути', top: 1000, pale: 0.42, lines: [[404.7, 400], [434.7, 100], [435.8, 1000], [546.1, 500], [577.0, 50], [579.1, 60], [708.2, 25]] },
};
/** The order of the strips in the task. */
export const ORDER: ElementId[] = ['H', 'He', 'Ne', 'Na', 'Mg', 'Ca', 'Fe', 'Sr', 'Hg'];

/** The shown brightness of a line of the relative intensity I. */
export const shown = (I: number, top: number) => Math.min(1, I / top) ** (1 / 3);
export const linesOf = (id: ElementId): Line[] => ELEMENTS[id].lines.map(([nm, I]) => ({ nm, b: shown(I, ELEMENTS[id].top) }));

/** Two lines are the same line when they differ by less than this, нм. */
const SAME = 0.3;
const near = (ls: Line[], nm: number, by = SAME) => ls.some((l) => Math.abs(l.nm - nm) < by);

/** The elements whose dark lines the strip of the Sun shows. */
const IN_SUN: ElementId[] = ['H', 'Na', 'Mg', 'Ca', 'Fe'];
const SUN_STRONG: Line[] = (
	[[393.4, 1], [396.8, 1], [404.6, 0.6], [410.2, 0.7], [422.7, 0.7], [430.8, 0.8], [434.0, 0.8], [438.4, 0.7], [486.1, 0.9], [495.8, 0.5], [516.7, 0.7], [517.3, 0.8], [518.4, 0.8], [527.0, 0.6], [532.8, 0.5], [589.0, 0.9], [589.6, 0.9], [656.3, 1]] as [number, number][]
).map(([nm, b]) => ({ nm, b }));
/** The dark lines of the light of the Sun; the depths. */
export const SUN: Line[] = [
	...SUN_STRONG,
	...IN_SUN.flatMap((id) => ELEMENTS[id].lines)
		.filter(([nm]) => !near(SUN_STRONG, nm))
		.map(([nm]) => ({ nm, b: 0.35 })),
];

/** The width of one band, нм, and the number of its lines that are drawn. */
export const BAND = 4;
export const BAND_LINES = 14;
export const HEADS: Line[] = [
	...[473.7, 471.5, 469.8, 468.5].map((nm, i) => ({ nm, b: 0.5 * 0.6 ** i })),
	...[516.5, 512.9].map((nm, i) => ({ nm, b: 0.6 ** i })),
	...[563.6, 558.6, 554.1, 550.2].map((nm, i) => ({ nm, b: 0.5 * 0.6 ** i })),
	{ nm: 431.4, b: 0.7 },
];
/** The light of the bands as a strip shows it, when their lines run together. */
export const bandShape = (nm: number) => HEADS.reduce((s, h) => s + (nm <= h.nm && nm > h.nm - BAND ? h.b * (1 - (h.nm - nm) / BAND) : 0), 0);
/** The lines of all the bands, for a magnifier. */
export const bandLines = (): Line[] =>
	HEADS.flatMap((h) => Array.from({ length: BAND_LINES }, (_, k) => ({ nm: h.nm - BAND * (k / BAND_LINES) ** 2, b: h.b * (1 - (k / BAND_LINES) ** 2) })));

/** A spectrum: light at every wavelength (`all`, 0…1), bright lines on it, dark lines in it. */
export interface Spectrum {
	all?: (nm: number) => number;
	bright?: Line[];
	dark?: Line[];
	/** Wavelengths between which `all` changes at once: a drawing needs a point on both sides. */
	edges?: number[];
}
export const LAMP_T = 2800;
export const SUN_T = 5770;
export const lamp = (): Spectrum => ({ all: visibleShape(LAMP_T) });
export const sun = (): Spectrum => ({ all: visibleShape(SUN_T), dark: SUN });
export const gas = (...ids: ElementId[]): Spectrum => ({ bright: ids.flatMap(linesOf) });
export const lampThroughSodium = (): Spectrum => ({ all: visibleShape(LAMP_T), dark: linesOf('Na').filter((l) => l.nm > 588 && l.nm < 590) });
export const flame = (): Spectrum => ({ all: bandShape, edges: HEADS.flatMap((h) => [h.nm, h.nm - BAND]) });

/** The part of the light that a dark line of the depth b lets through. */
export const through = (b: number) => 1 - 0.9 * b;
/** The light of a spectrum without its lines at the wavelength nm. */
export const back = (s: Spectrum, nm: number): Rgb => (s.all ? times(ofWave(nm), s.all(nm)) : [0, 0, 0]);
/** The light of one bright line. */
export const lineLight = (l: Line): Rgb => times(ofWave(l.nm), l.b);

/** Cuts the axis (px) into pieces with one color where lines `w` wide lie: light of overlapping lines is added, dark lines multiply. */
export const pieces = (s: Spectrum, X: (nm: number) => number, w: number) => {
	const cut = (ls: Line[]) => {
		const boxes = ls.map((l) => ({ l, a: X(l.nm) - w / 2, b: X(l.nm) + w / 2 }));
		const xs = [...new Set(boxes.flatMap((q) => [q.a, q.b]).map((v) => Math.round(v * 100) / 100))].sort((p, q) => p - q);
		return xs.slice(1).flatMap((b, i) => {
			const m = (xs[i] + b) / 2;
			const on = boxes.filter((q) => q.a <= m && m <= q.b).map((q) => q.l);
			return on.length ? [{ a: xs[i], b, on }] : [];
		});
	};
	const bright = cut(s.bright ?? []).map((p) => ({ a: p.a, b: p.b, c: p.on.reduce<Rgb>((sum, l) => plus(sum, lineLight(l)), [0, 0, 0]) }));
	const dark = cut(s.dark ?? []).map((p) => ({ a: p.a, b: p.b, c: times(back(s, p.on[0].nm), p.on.reduce((k, l) => k * through(l.b), 1)) }));
	return [...bright, ...dark];
};

/** Brightness at a wavelength for a graph, 0…1; a line is a peak (or a dip) with the half width `half` нм. */
export const graphOf = (s: Spectrum, half: number) => (nm: number) => {
	let v = s.all ? Math.min(1, s.all(nm)) : 0;
	for (const l of s.bright ?? []) v = Math.max(v, l.b * Math.max(0, 1 - Math.abs(nm - l.nm) / half));
	for (const l of s.dark ?? []) v *= 1 - 0.9 * l.b * Math.max(0, 1 - Math.abs(nm - l.nm) / half);
	return v;
};

/**
 * The color in which a gas glows for the eye: the sum of its lines with their true relative intensities (not the cube roots), the
 * largest channel 1. A line is shared between the two nearest wavelengths of the table of ofSpectrum (step 5 нм).
 */
export const gasColor = (id: ElementId): Rgb => {
	const { lines, glowFrom = 0, pale = 0 } = ELEMENTS[id];
	const f = (nm: number) => lines.reduce((s, [l, I]) => s + (l >= glowFrom ? I * Math.max(0, 1 - Math.abs(l - nm) / 5) : 0), 0);
	const c = ofSpectrum(f);
	const lo = Math.min(0, ...c);
	const hi = Math.max(...c) - lo;
	return c.map((v) => pale + (1 - pale) * ((v - lo) / hi)) as Rgb;
};

// ------------------------------------------------------------------------------------------------ the analysis
export interface Case {
	name: string;
	has: ElementId[];
	say: string;
	sun?: boolean;
}
export const CASES: Case[] = [
	{ name: 'Жёлтый уличный фонарь', has: ['Na', 'Hg'], say: 'Лампа такого фонаря наполнена парами натрия и ртути.' },
	{ name: 'Трубка красного лазера', has: ['He', 'Ne'], say: 'Красный луч лазера — одна из линий неона.' },
	{ name: 'Порошок для фейерверка, испарённый в электрической искре', has: ['Ca', 'Sr'], say: 'Стронций и кальций дают в фейерверке красный и оранжевый цвета.' },
	{ name: 'Искра с гвоздя, натёртого солью', has: ['Na', 'Fe'], say: 'Две близкие жёлтые линии — натрий из соли.' },
	{ name: 'Протуберанец — выброс газа над краем Солнца', has: ['H', 'He'], say: 'Жёлтая линия 587,6 нм — не натрий. Так в 1868 году заметили гелий.' },
	{ name: 'Солнце: тёмные линии', has: IN_SUN, say: 'Все эти элементы есть в атмосфере Солнца.', sun: true },
];
export const spectrumOf = (c: Case): Spectrum => (c.sun ? sun() : gas(...c.has));

/**
 * The answer to the elements `marked`: right; or the first element that is not there with its brightest line that the spectrum
 * lacks; or the brightest line of the spectrum that no marked element gives.
 */
export const judge = (c: Case, marked: ElementId[]): { right: true } | { extra: ElementId; nm: number } | { missing: number } => {
	const seen = c.sun ? SUN : c.has.flatMap(linesOf);
	const strength = (l: Line) => lineLight(l).reduce((s, v) => s + v, 0); // as it is seen on the strip: weak at both ends
	const brightest = (ls: Line[]) => ls.reduce((a, b) => (strength(b) > strength(a) ? b : a));
	const extra = marked.find((id) => !c.has.includes(id));
	if (extra) return { extra, nm: brightest(linesOf(extra).filter((l) => !near(seen, l.nm, 1))).nm };
	if (c.has.every((id) => marked.includes(id))) return { right: true };
	const known = marked.flatMap(linesOf);
	return { missing: brightest(seen.filter((l) => !near(known, l.nm))).nm };
};

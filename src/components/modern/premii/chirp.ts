/**
 * The gravitational wave of two black holes, without DOM. In general relativity the wave of a pair of a given ratio of masses has one shape: with the total mass M
 * all times grow as M, the height as M/D (D is the distance). So one computed curve is enough for every M and D.
 * chirp.json: the curve computed for GW150914 (fig2-unfiltered-waveform-H.txt) as phase, frequency and height against the time from the greatest height, and
 * the record of the detector in Hanford (fig1-observed-H.txt, 35–350 Гц, every eighth point), both from gwosc.org, the data behind figures 1 and 2 of
 * Abbott et al., Phys. Rev. Lett. 116, 061102 (2016). Earlier than 0,1 с before the collision the curve is continued by the law of the slow approach,
 * f ∝ (t₀ − t)^(−3/8), height ∝ f^(2/3), fitted to its last 50 мс. The masses 36 and 29 M☉ and 410 Мпк = 1,3 млрд св. лет: the same paper.
 * The published curve (simulation SXS:BBH:0305) has rotating holes, spins 0,33 and −0,44, and belongs to a pair of about 68 M☉: at 65 the model draws it as it is, the
 * difference is within the error of the measured mass. Simplified: the ratio of the masses stays 36 : 29 and the spins do not change; the stretching of the wave by the expansion of the Universe (by 1,09)
 * is that of GW150914 at every distance.
 */
import data from './chirp.json';

/** What was measured on 14 September 2015. */
export const REAL = { mass: 65, distance: 1.3, parts: [36 / 65, 29 / 65], z: 0.09 };
/** The window of the graph, с from the greatest height. */
export const FROM = -0.17;
export const TO = 0.03;
/** The record of the detector: с, 10⁻²¹. */
export const RECORD = data.seen.map((h, i): [number, number] => [(data.seen_from_ms + i * data.seen_step_ms) / 1000, h / 100]);

const N = data.t_ms.length;
/** The curve of GW150914 itself at the time u: turns of the phase (rad), the frequency (Гц), the height (10⁻²¹). */
const curve = (u: number) => {
	const ms = Math.min(data.t_ms[N - 1], Math.max(data.t_ms[0], u * 1000));
	let i = 0;
	while (i < N - 2 && data.t_ms[i + 1] < ms) i++;
	const w = (data.t_ms[i + 1] - data.t_ms[i]) / 1000;
	const s = (ms - data.t_ms[i]) / 1000 / w;
	const [p0, p1, f0, f1] = [data.phase[i], data.phase[i + 1], data.freq[i], data.freq[i + 1]];
	// Hermite: the phase passes the nodes with the slopes 2πf
	const phase = p0 * (2 * s ** 3 - 3 * s ** 2 + 1) + p1 * (3 * s ** 2 - 2 * s ** 3) + 2 * Math.PI * w * (f0 * (s ** 3 - 2 * s ** 2 + s) + f1 * (s ** 3 - s ** 2));
	return { phase, freq: f0 + (f1 - f0) * s, amp: data.amp[i] + (data.amp[i + 1] - data.amp[i]) * s };
};
/** The share of the height that is left in the record: low sounds drown in the noise and are filtered out. Fitted to the two published curves, filtered and not. */
const heard = (freq: number) => 1 / (1 + (43 / freq) ** 9);

export interface Pair {
	/** the two black holes together, M☉ */
	mass: number;
	/** млрд св. лет */
	distance: number;
}
/** The wave at the time t (с): the turn of the pair (rad), the frequency (Гц), the height and the momentary value as the detector records it (10⁻²¹). */
export const wave = ({ mass, distance }: Pair, t: number) => {
	const k = mass / REAL.mass;
	const c = curve(t / k);
	const freq = c.freq / k;
	const amp = ((c.amp * k * REAL.distance) / distance) * heard(freq);
	return { turn: c.phase / 2, freq, amp, h: amp * Math.cos(c.phase + data.phase0) };
};
/** The greatest height of the record, 10⁻²¹. */
export const peak = (p: Pair) => Math.max(...Array.from({ length: 101 }, (_, i) => wave(p, FROM + ((TO - FROM) * i) / 100).amp));

const G = 6.674e-11;
const C = 2.998e8;
const SUN = 1.989e30;
/** The distance between the centers, км, by Kepler's third law; the wave has two humps in one turn. */
export const separation = ({ mass }: Pair, freq: number) => ((G * mass * SUN) / (Math.PI * freq * (1 + REAL.z)) ** 2) ** (1 / 3) / 1000;
/** The gravitational radius of a black hole, км. */
export const radius = (mass: number) => (2 * G * mass * SUN) / C ** 2 / 1000;

/** The mean difference of the wave and the record, 10⁻²¹. */
export const misfit = (p: Pair) => Math.sqrt(RECORD.reduce((s, [t, h]) => s + (wave(p, t).h - h) ** 2, 0) / RECORD.length);
export type Advice = 'heavier' | 'lighter' | 'nearer' | 'farther' | 'right';
/** What to change first: the mass sets the rhythm, the distance only the height. */
export const advise = ({ mass, distance }: Pair): Advice =>
	mass < REAL.mass ? 'heavier' : mass > REAL.mass ? 'lighter' : distance < REAL.distance - 0.15 ? 'farther' : distance > REAL.distance + 0.35 ? 'nearer' : 'right';

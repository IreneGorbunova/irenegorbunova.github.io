/**
 * The yearly mean sunspot number (Wolf number) and where the spots stand on the Sun.
 * Data: SILSO, Royal Observatory of Belgium, Brussels, «Yearly mean total sunspot number» V2.0, 1749–2025 (https://www.sidc.be/SILSO/), and 2026: the
 * mean of the provisional monthly values January to November, 80.
 * The butterfly rule: the groups of a new cycle stand near ±30°, before its end near ±8°. The sunspot number is R = 10g + s (g groups, s spots);
 * with about ten spots in a group the disc shows g = R/20 groups. The places of the single groups are invented, the count and the latitudes are not.
 */
export const FIRST = 1749;
export const LAST = 2026;
export const PROVISIONAL = 2026;
/** From 1749 on, one number per year. */
const R = [
	134.8, 139, 79.5, 79.7, 51.2, 20.3, 16, 17, 54, 79.3, 90, 104.8, 143.2, 102, 75.2, 60.7, 34.8, 19, 63, 116.3,
	176.8, 168, 136, 110.8, 58, 51, 11.7, 33, 154.2, 257.3, 209.8, 141.3, 113.5, 64.2, 38, 17, 40.2, 138.2, 220, 218.2,
	196.8, 149.8, 111, 100, 78.2, 68.3, 35.5, 26.7, 10.7, 6.8, 11.3, 24.2, 56.7, 75, 71.8, 79.2, 70.3, 46.8, 16.8, 13.5,
	4.2, 0, 2.3, 8.3, 20.3, 23.2, 59, 76.3, 68.3, 52.9, 38.5, 24.2, 9.2, 6.3, 2.2, 11.4, 28.2, 59.9, 83, 108.5,
	115.2, 117.4, 80.8, 44.3, 13.4, 19.5, 85.8, 192.7, 227.3, 168.7, 143, 105.5, 63.3, 40.3, 18.1, 25.1, 65.8, 102.7, 166.3, 208.3,
	182.5, 126.3, 122, 102.7, 74.1, 39, 12.7, 8.2, 43.4, 104.4, 178.3, 182.2, 146.6, 112.1, 83.5, 89.2, 57.8, 30.7, 13.9, 62.8,
	123.6, 232, 185.3, 169.2, 110.1, 74.5, 28.3, 18.9, 20.7, 5.7, 10, 53.7, 90.5, 99, 106.1, 105.8, 86.3, 42.4, 21.8, 11.2,
	10.4, 11.8, 59.5, 121.7, 142, 130, 106.6, 69.4, 43.8, 44.4, 20.2, 15.7, 4.6, 8.5, 40.8, 70.1, 105.5, 90.1, 102.8, 80.9,
	73.2, 30.9, 9.5, 6, 2.4, 16.1, 79, 95, 173.6, 134.6, 105.7, 62.7, 43.5, 23.7, 9.7, 27.9, 74, 106.5, 114.7, 129.7,
	108.2, 59.4, 35.1, 18.6, 9.2, 14.6, 60.2, 132.8, 190.6, 182.6, 148, 113, 79.2, 50.8, 27.1, 16.1, 55.3, 154.3, 214.7, 193,
	190.7, 118.9, 98.3, 45, 20.1, 6.6, 54.2, 200.7, 269.3, 261.7, 225.1, 159, 76.4, 53.4, 39.9, 15, 22, 66.8, 132.9, 150,
	149.4, 148, 94.4, 97.6, 54.1, 49.2, 22.5, 18.4, 39.3, 131, 220.1, 218.9, 198.9, 162.4, 91, 60.5, 20.6, 14.8, 33.9, 123,
	211.1, 191.8, 203.3, 133, 76.1, 44.9, 25.1, 11.6, 28.9, 88.3, 136.3, 173.9, 170.4, 163.6, 99.3, 65.3, 45.8, 24.7, 12.6, 4.2,
	4.8, 24.9, 80.8, 84.5, 94, 113.3, 69.8, 39.8, 21.7, 7, 3.6, 8.8, 29.6, 83.2, 125.5, 154.7, 123.2, 80,
];
export const spots = (year: number) => R[year - FIRST];

/** A year with fewer (sign −1) or more (sign 1) spots than any other within 4 years. */
const extremes = (sign: 1 | -1) => R.map((_, i) => FIRST + i).filter((y) => y > FIRST && y < PROVISIONAL && R.every((v, j) => Math.abs(FIRST + j - y) > 4 || FIRST + j === y || sign * (spots(y) - v) > 0));
export const MAXIMA = extremes(1);
export const MINIMA = extremes(-1);

/** How far the cycle of a year has gone: 0 just after a minimum, 1 at the next one. */
export const phase = (year: number) => {
	const before = [...MINIMA].reverse().find((m) => m <= year);
	const after = MINIMA.find((m) => m > year);
	const from = before ?? after! - 11;
	return Math.min(1, (year - from) / ((after ?? from + 11) - from));
};

export interface Group {
	/** degrees; lon −90 … 90 across the disc */
	lat: number;
	lon: number;
	/** 0,6 … 1,4: the size of the group */
	size: number;
}
/** The groups of the disc for a year: the same year always gives the same picture. */
export const groups = (year: number): Group[] => {
	const n = Math.round(spots(year) / 20);
	const lat = 30 - 22 * phase(year);
	let s = year * 7919;
	const dice = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
	dice();
	const out: Group[] = [];
	for (let k = 0; out.length < n && k < 400; k++) {
		const g = { lat: (out.length % 2 ? -1 : 1) * (lat + 10 * (dice() - 0.5)), lon: 130 * (dice() - 0.5), size: 0.6 + 0.8 * dice() };
		if (out.every((o) => Math.hypot(o.lat - g.lat, o.lon - g.lon) > 13) || k > 300) out.push(g);
	}
	return out;
};

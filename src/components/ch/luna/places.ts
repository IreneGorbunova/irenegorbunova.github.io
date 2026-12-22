/**
 * Seas and craters of the Moon for MoonMap: coordinates of the center, degrees (IAU Gazetteer of Planetary Nomenclature); sizes from there and from NASA.
 * `label`: where the name stands beside the globe, [−1 left | 1 right, height in radii, down]; `no` its number on a narrow page.
 */
export interface MoonPlace {
	no: number;
	name: string;
	lat: number;
	lon: number;
	far: boolean;
	about: string;
	label: [number, number];
	lines?: string[];
}
export const PLACES: MoonPlace[] = [
	{ no: 1, name: 'Океан Бурь', lat: 18, lon: -57, far: false, label: [-1, -0.4], about: 'самое большое море, больше 2500\u00a0км с севера на юг' },
	{ no: 2, name: 'Море Дождей', lat: 33, lon: -16, far: false, label: [-1, -0.72], about: '1150\u00a0км; здесь ездил «Луноход-1»' },
	{ no: 3, name: 'Море Ясности', lat: 28, lon: 18, far: false, label: [1, -0.72], about: 'около 670\u00a0км' },
	{ no: 4, name: 'Море Спокойствия', lat: 9, lon: 31, far: false, label: [1, 0.06], lines: ['Море', 'Спокойствия'], about: '870\u00a0км; здесь сел «Аполлон-11»' },
	{ no: 5, name: 'Море Кризисов', lat: 17, lon: 59, far: false, label: [1, -0.34], about: 'около 560\u00a0км, видно простым глазом как отдельное тёмное пятно' },
	{ no: 6, name: 'Море Облаков', lat: -21, lon: -17, far: false, label: [-1, 0.4], about: 'около 700\u00a0км' },
	{ no: 7, name: 'кратер Тихо', lat: -43, lon: -11, far: false, label: [-1, 0.76], about: '85\u00a0км; от него расходятся светлые лучи длиной больше 1000\u00a0км' },
	{ no: 8, name: 'кратер Коперник', lat: 10, lon: -20, far: false, label: [-1, -0.02], lines: ['кратер', 'Коперник'], about: 'около 95\u00a0км, глубина 3,8\u00a0км' },
	{ no: 1, name: 'Море Москвы', lat: 27, lon: 148, far: true, label: [-1, -0.6], about: '280\u00a0км, одно из немногих морей обратной стороны' },
	{ no: 2, name: 'кратер Циолковский', lat: -20, lon: 129, far: true, label: [-1, 0.45], lines: ['кратер', 'Циолковский'], about: 'около 185\u00a0км, дно залито тёмной лавой' },
	{ no: 3, name: 'бассейн Южный полюс — Эйткен', lat: -53, lon: -169, far: true, label: [1, 0.82], lines: ['бассейн Южный', 'полюс — Эйткен'], about: 'около 2500\u00a0км — самый большой кратер Луны' },
];

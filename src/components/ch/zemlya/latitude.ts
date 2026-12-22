/**
 * «Где стоит гномон?» (LatitudeTask): a gnomon of 100 см at true noon. The shadow gives the angle between the vertical and the ray, tg = shadow/100 см,
 * its direction the sign, the table of the chapter the declination: φ = δ + z (shadow to the north) or φ = δ − z (to the south).
 * The drawn shadows are rounded to 1 см, the declinations to 0,1°, as the pupil has them; the latitudes from them differ from those of the towns by up to 0,2°.
 */
import { DEG, noonHeight, noonShadow } from './sun';

export const GNOMON = 100; // см

export interface Town {
	name: string;
	lat: number;
	lon: number;
}
export const TOWNS: Town[] = [
	{ name: 'Мурманск', lat: 69.0, lon: 33.1 },
	{ name: 'Рейкьявик', lat: 64.1, lon: -21.9 },
	{ name: 'Санкт-Петербург', lat: 59.9, lon: 30.3 },
	{ name: 'Москва', lat: 55.8, lon: 37.6 },
	{ name: 'Волгоград', lat: 48.7, lon: 44.5 },
	{ name: 'Рим', lat: 41.9, lon: 12.5 },
	{ name: 'Токио', lat: 35.7, lon: 139.7 },
	{ name: 'Каир', lat: 30.0, lon: 31.2 },
	{ name: 'Гавана', lat: 23.1, lon: -82.4 },
	{ name: 'Бангкок', lat: 13.8, lon: 100.5 },
	{ name: 'Сингапур', lat: 1.4, lon: 103.8 },
	{ name: 'Лима', lat: -12.0, lon: -77.0 },
	{ name: 'Рио-де-Жанейро', lat: -22.9, lon: -43.2 },
	{ name: 'Кейптаун', lat: -33.9, lon: 18.4 },
	{ name: 'Ушуая', lat: -54.8, lon: -68.3 },
];

export interface Case {
	town: string;
	date: string;
	/** declination of the table, degrees */
	dec: number;
	/** length of the shadow, см, and its direction: 1 to the north, −1 to the south */
	shadow: number;
	to: 1 | -1;
}
export const CASES: Case[] = [
	{ town: 'Волгоград', date: '21 марта', dec: 0.4, shadow: 112, to: 1 },
	{ town: 'Санкт-Петербург', date: '21 июня', dec: 23.4, shadow: 74, to: 1 },
	{ town: 'Каир', date: '21 декабря', dec: -23.4, shadow: 135, to: 1 },
	{ town: 'Кейптаун', date: '21 апреля', dec: 12.0, shadow: 103, to: -1 },
	{ town: 'Бангкок', date: '21 мая', dec: 20.2, shadow: 11, to: -1 },
];
export const townOf = (name: string) => TOWNS.find((t) => t.name === name)!;
const r1 = (v: number) => Math.round(v * 10) / 10;
/** Angle between the gnomon and the ray, degrees, to 0,1°. */
export const angleOf = (c: Case) => r1(Math.atan(c.shadow / GNOMON) / DEG);
export const latitudeOf = (c: Case) => r1(c.dec + c.to * angleOf(c));
/** The town on the line of the slider: nearer than 2°, the nearest one. */
export const litTown = (lat: number) => TOWNS.filter((t) => Math.abs(t.lat - lat) < 2).sort((a, b) => Math.abs(a.lat - lat) - Math.abs(b.lat - lat))[0];

/** side: in this town the shadow would point the other way; night: the Sun would not rise; far: it would have another length. */
export type Verdict = { kind: 'none' } | { kind: 'right' } | { kind: 'side' } | { kind: 'far'; town: Town; shadow: number } | { kind: 'night'; town: Town };
export const judge = (c: Case, lat: number): Verdict => {
	const town = litTown(lat);
	if (!town) return { kind: 'none' };
	if (town.name === c.town) return { kind: 'right' };
	if (Math.sign(town.lat - c.dec) !== c.to) return { kind: 'side' };
	if (noonHeight(town.lat, c.dec) <= 0) return { kind: 'night', town };
	return { kind: 'far', town, shadow: noonShadow(GNOMON, town.lat, c.dec) };
};

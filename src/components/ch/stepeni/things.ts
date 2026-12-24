/** The things of LadderLab.astro: the size in metres as the nearest power of ten, from the largest to the smallest. */
export interface Thing {
	id: string;
	name: string;
	/** what is measured, in the genitive or as a phrase after the name */
	size: string;
	exp: number;
}
export const THINGS: Thing[] = [
	{ id: 'galaxy', name: 'Галактика', size: 'диаметр', exp: 21 },
	{ id: 'year', name: 'световой год', size: 'расстояние, которое свет проходит за год', exp: 16 },
	{ id: 'orbit', name: 'до Солнца', size: 'расстояние от Земли', exp: 11 },
	{ id: 'sun', name: 'Солнце', size: 'диаметр', exp: 9 },
	{ id: 'earth', name: 'Земля', size: 'диаметр', exp: 7 },
	{ id: 'everest', name: 'Эверест', size: 'высота', exp: 4 },
	{ id: 'house', name: 'дом', size: 'высота, 30 этажей', exp: 2 },
	{ id: 'step', name: 'шаг', size: 'длина', exp: 0 },
	{ id: 'nail', name: 'ноготь', size: 'ширина', exp: -2 },
	{ id: 'hair', name: 'волос', size: 'толщина', exp: -4 },
	{ id: 'bacterium', name: 'бактерия', size: 'длина', exp: -6 },
	{ id: 'virus', name: 'вирус', size: 'диаметр', exp: -7 },
	{ id: 'atom', name: 'атом', size: 'диаметр', exp: -10 },
	{ id: 'nucleus', name: 'ядро водорода', size: 'диаметр', exp: -15 },
];
export const AXIS = 170;
export const STEP = 9; // px for one power of ten
export const yOf = (exp: number) => 349 - STEP * (exp + 15);

/** 10ⁿ written out with its zeros, in groups of three; empty when there are more than nine of them. */
export const written = (n: number): string => (n > 9 ? '' : (10 ** n).toString().replace(/\B(?=(\d{3})+$)/g, '\\,'));
/** 1 ступень, 2 ступени, 5 ступеней */
export const steps = (n: number): string => {
	const [d, h] = [n % 10, n % 100];
	return `${n} ${d === 1 && h !== 11 ? 'ступень' : d > 1 && d < 5 && (h < 12 || h > 14) ? 'ступени' : 'ступеней'}`;
};

/**
 * Flights to the Moon for MoonMissions, in the order of time. Places of landing or fall, degrees: NSSDC / NASA, for the Chinese and Indian landers and
 * «Блю Гоуст» the published positions. `orbit`: a flight round the Moon has a path instead of a flag.
 */
export interface Mission {
	year: number;
	name: string;
	when: string;
	lat: number;
	lon: number;
	flag: boolean;
	orbit?: 'round' | 'past' | 'north'; // round the Moon, past its far side from right to left, over it from the south to the north
	text: string;
}
export const MISSIONS: Mission[] = [
	{ year: 1959, name: '«Луна-2»', when: 'СССР, 14\u00a0сентября', lat: 29, lon: 0, flag: true, text: 'Первый аппарат, достигший Луны: упал на неё восточнее Моря Дождей.' },
	{ year: 1959, name: '«Луна-3»', when: 'СССР, 7\u00a0октября', lat: 25, lon: 120, flag: false, orbit: 'north', text: 'Впервые сфотографировала обратную сторону Луны. Оказалось, что морей там почти нет.' },
	{ year: 1966, name: '«Луна-9»', when: 'СССР, 3\u00a0февраля', lat: 7, lon: -64, flag: true, text: 'Первая мягкая посадка и первые панорамы с поверхности. Стало ясно, что грунт выдержит посадку корабля.' },
	{ year: 1968, name: '«Аполлон-8»', when: 'США, 24–25\u00a0декабря', lat: 8, lon: 20, flag: false, orbit: 'round', text: 'Фрэнк Борман, Джеймс Ловелл и Уильям Андерс первыми из людей облетели Луну: 10 витков.' },
	{ year: 1969, name: '«Аполлон-11»', when: 'США, 20\u00a0июля', lat: 0.7, lon: 23.5, flag: true, text: 'Нил Армстронг и Базз Олдрин первыми ступили на Луну, Майкл Коллинз ждал их на орбите. Они привезли 21,5\u00a0кг лунных пород.' },
	{ year: 1970, name: '«Луна-16»', when: 'СССР, 20–24\u00a0сентября', lat: -0.5, lon: 56.4, flag: true, text: 'Автоматическая станция взяла пробу грунта и доставила на Землю 101\u00a0г: впервые без людей.' },
	{ year: 1970, name: '«Луноход-1»', when: 'СССР, 17\u00a0ноября', lat: 38.2, lon: -35, flag: true, text: 'Первый самоходный аппарат на другом небесном теле. За 10\u00a0месяцев он проехал почти 10\u00a0км.' },
	{ year: 1972, name: '«Аполлон-17»', when: 'США, 11–14\u00a0декабря', lat: 20.2, lon: 30.8, flag: true, text: 'Юджин Сернан и Харрисон Шмитт — пока последние люди, ходившие по Луне. Всего на ней побывали 12\u00a0человек.' },
	{ year: 2019, name: '«Чанъэ-4»', when: 'Китай, 3\u00a0января', lat: -45.5, lon: 177.6, flag: true, text: 'Первая мягкая посадка на обратной стороне. Земли оттуда не видно, и связь идёт через спутник-ретранслятор.' },
	{ year: 2023, name: '«Чандраян-3»', when: 'Индия, 23\u00a0августа', lat: -69.4, lon: 32.3, flag: true, text: 'Первая посадка вблизи южного полюса, где в вечной тени кратеров ищут водяной лёд.' },
	{ year: 2024, name: '«Чанъэ-6»', when: 'Китай, 25\u00a0июня', lat: -41.6, lon: -154, flag: true, text: 'Доставила на Землю 1935\u00a0г грунта — первые образцы с обратной стороны.' },
	{ year: 2025, name: '«Блю Гоуст»', when: 'США, 2\u00a0марта', lat: 18.6, lon: 61.8, flag: true, text: 'Аппарат частной компании Firefly сел в Море Кризисов и две недели передавал данные.' },
	{ year: 2026, name: '«Артемида-2»', when: 'США и Канада, 1–10\u00a0апреля', lat: 0, lon: 180, flag: false, orbit: 'past', text: 'Рид Уайзман, Виктор Гловер, Кристина Кук и Джереми Хансен облетели Луну: люди у Луны впервые с 1972\u00a0года. Они удалились от Земли на 406\u00a0771\u00a0км — дальше всех людей в истории.' },
];

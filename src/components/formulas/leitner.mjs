// Leitner boxes for the formula cards. A card is new until first answered; «Помню» moves it one box up,
// «Не помню» back to box 1. The box sets the days until the card is due again.
// State lives only in this browser: localStorage['ig:cards'] = { "<card key>": { box, due: "YYYY-MM-DD" } }.

export const KEY = 'ig:cards';
export const INTERVALS = [1, 2, 4, 8, 16];

const pad = (/** @type {number} */ n) => String(n).padStart(2, '0');

/** Local calendar date as YYYY-MM-DD. */
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** YYYY-MM-DD plus n days (calendar arithmetic in UTC, so no daylight-saving drift). */
export const addDays = (/** @type {string} */ day, /** @type {number} */ n) => {
	const [y, m, d] = day.split('-').map(Number);
	const t = new Date(Date.UTC(y, m - 1, d + n));
	return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
};

/**
 * New state of a card after an answer.
 * @param {{ box: number, due: string } | undefined} state
 * @param {boolean} remembered
 * @param {string} day
 */
export const answer = (state, remembered, day) => {
	const box = remembered ? Math.min((state?.box ?? 1) + 1, INTERVALS.length) : 1;
	return { box, due: addDays(day, INTERVALS[box - 1]) };
};

/** @param {{ due: string } | undefined} state @param {string} day */
export const isDue = (state, day) => Boolean(state) && /** @type {{ due: string }} */ (state).due <= day;

/**
 * Cards to show in a session: due ones first (oldest first), then new ones, then the rest by due date.
 * @param {string[]} keys
 * @param {Record<string, { box: number, due: string }>} states
 * @param {string} day
 */
export const order = (keys, states, day) => {
	const rank = (/** @type {string} */ k) => (isDue(states[k], day) ? 0 : states[k] ? 2 : 1);
	return keys
		.map((k, i) => ({ k, i }))
		.sort((a, b) => {
			const r = rank(a.k) - rank(b.k);
			if (r) return r;
			const da = states[a.k]?.due ?? '';
			const db = states[b.k]?.due ?? '';
			return da < db ? -1 : da > db ? 1 : a.i - b.i;
		})
		.map((x) => x.k);
};

/**
 * Cards that moved to another chapter keep their progress: the state saved under the old key is read under the new one.
 * Each move: the old chapter, the new chapter and the ids of the cards that went there.
 */
const MOVES = [
	// 22 Dec 2026: «Как родились Солнце, Земля и Луна» moved to «Солнечная система»
	{
		from: 'uchebnik/11-klass/stroenie-vselennoy/zemlya',
		to: 'uchebnik/11-klass/stroenie-vselennoy/solnechnaya-sistema',
		ids: ['rozhdenie'],
	},
	// 15 Nov 2026: «Солнечная система. Звёзды. Галактики» was split in three; «Галактики и Вселенная» keeps the address.
	{
		from: 'uchebnik/11-klass/stroenie-vselennoy/vselennaya',
		to: 'uchebnik/11-klass/stroenie-vselennoy/solnechnaya-sistema',
		ids: ['kepler-3', 'kepler-newton', 'orbital-speed', 'units', 'sun-energy'],
	},
	{
		from: 'uchebnik/11-klass/stroenie-vselennoy/vselennaya',
		to: 'uchebnik/11-klass/stroenie-vselennoy/zvezdy',
		ids: ['parallax', 'luminosity', 'binary-cm', 'binary-mass', 'hr'],
	},
	// 12 Nov 2026: «Электрический ток» was split, and these cards went to «Сила тока. Напряжение. Сопротивление».
	{
		from: 'uchebnik/8-klass/elektricheskie-yavleniya/elektricheskiy-tok',
		to: 'uchebnik/8-klass/elektricheskie-yavleniya/sila-toka-napryazhenie-soprotivlenie',
		ids: ['sila-toka', 'ampermetr', 'napryazhenie', 'voltmetr', 'elektricheskoe-soprotivlenie', 'soprotivlenie', 'udelnoe-soprotivlenie', 'rezistor', 'reostat'],
	},
	// 12 Nov 2026: «Магнитное поле тока. Электромагниты» was split, and these cards went to «Электромагниты и их применение».
	{
		from: 'uchebnik/8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-toka',
		to: 'uchebnik/8-klass/elektromagnitnye-yavleniya/elektromagnity',
		ids: ['elektromagnit', 'podyomnyy-elektromagnit', 'rele', 'zvonok'],
	},
	// 13 Nov 2026: «Постоянные магниты. Магнитное поле Земли» was split, and this card went to «Магнитное поле Земли».
	{
		from: 'uchebnik/8-klass/elektromagnitnye-yavleniya/postoyannye-magnity',
		to: 'uchebnik/8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-zemli',
		ids: ['pole-zemli'],
	},
	// 14 Nov 2026: «Отражение и преломление света» was split into «Отражение света. Плоское зеркало» and «Преломление света».
	{
		from: 'uchebnik/8-klass/svetovye-yavleniya/otrazhenie-i-prelomlenie',
		to: 'uchebnik/8-klass/svetovye-yavleniya/otrazhenie-sveta',
		ids: ['ugol-padeniya', 'ugol-otrazheniya', 'zakon-otrazheniya', 'ploskoe-zerkalo-opredelenie', 'rasseyannoe'],
	},
	{
		from: 'uchebnik/8-klass/svetovye-yavleniya/otrazhenie-i-prelomlenie',
		to: 'uchebnik/8-klass/svetovye-yavleniya/prelomlenie-sveta',
		ids: ['prelomlenie', 'ugol-prelomleniya', 'zakon-prelomleniya', 'pokazatel', 'polnoe-otrazhenie'],
	},
	// 28 Nov 2026: the section «Искусственные спутники Земли» moved from «Движение по окружности» to «Закон всемирного тяготения» (Irina).
	{
		from: 'uchebnik/9-klass/zakony-dvizheniya/ravnomernoe-dvizhenie-po-okruzhnosti',
		to: 'uchebnik/9-klass/zakony-dvizheniya/zakon-vsemirnogo-tyagoteniya',
		ids: ['iskusstvennyy-sputnik', 'pervaya-kosmicheskaya'],
	},
	// 12 Dec 2026: «Магнитное поле» of grade 11 was split, and these cards went to «Сила Лоренца. Магнитные свойства вещества».
	{
		from: 'uchebnik/11-klass/elektrodinamika/magnitnoe-pole',
		to: 'uchebnik/11-klass/elektrodinamika/sila-lorenca',
		ids: ['sila-lorenca-11', 'radius-okruzhnosti-chasticy', 'period-obrashcheniya-chasticy', 'mass-spektrograf', 'ciklotron', 'mp11-gipoteza-ampera', 'magnitnaya-pronicaemost', 'dia-i-paramagnetiki', 'ferromagnetiki', 'temperatura-kyuri'],
	},
	// 12 Dec 2026: «Электромагнитная индукция» of grade 11 was split, and these cards went to «Вихревое электрическое поле. Самоиндукция».
	{
		from: 'uchebnik/11-klass/elektrodinamika/elektromagnitnaya-indukciya',
		to: 'uchebnik/11-klass/elektrodinamika/samoindukciya',
		ids: ['eds-v-dvizhushchemsya-provodnike', 'samoindukciya', 'induktivnost', 'eds-samoindukcii', 'energiya-magnitnogo-polya'],
	},
	// 21 Dec 2026: «Механические колебания» of grade 11 was split, and these cards went to «Энергия колебаний. Затухающие и вынужденные колебания».
	{
		from: 'uchebnik/11-klass/kolebaniya-i-volny/mehanicheskie-kolebaniya',
		to: 'uchebnik/11-klass/kolebaniya-i-volny/energiya-kolebaniy',
		ids: ['energiya-garmonicheskih-kolebaniy', 'rezonans-11', 'avtokolebaniya'],
	},
	// 21 Dec 2026: «Электромагнитные колебания. Переменный ток» of grade 11 was split, and these cards went to «Переменный ток».
	{
		from: 'uchebnik/11-klass/kolebaniya-i-volny/elektromagnitnye-kolebaniya',
		to: 'uchebnik/11-klass/kolebaniya-i-volny/peremennyy-tok',
		ids: ['vynuzhdennye-em-kolebaniya', 'peremennoe-napryazhenie', 'aktivnoe-soprotivlenie', 'deystvuyushchie-znacheniya', 'emkostnoe-soprotivlenie', 'induktivnoe-soprotivlenie', 'rezonans-v-cepi', 'koefficient-transformacii'],
	},
	// 23 Dec 2026: «Электростатика» of grade 10 was split into «Электрическое поле» and «Потенциал».
	{
		from: 'uchebnik/10-klass/elektrodinamika/elektrostatika',
		to: 'uchebnik/10-klass/elektrodinamika/potencial',
		ids: ['potencial', 'zaryazhennyy-shar', 'raznost-potencialov'],
	},
	// 23 Dec 2026: «Работа и энергия. Закон сохранения энергии» of grade 10 was split into «Работа и энергия» and «Закон сохранения энергии».
	{
		from: 'uchebnik/10-klass/zakony-sohraneniya/mehanicheskaya-energiya',
		to: 'uchebnik/10-klass/zakony-sohraneniya/zakon-sohraneniya-mehanicheskoy-energii',
		ids: ['zakon-sohraneniya-mehanicheskoy-energii', 'energiya-v-pole-tyagoteniya', 'vtoraya-kosmicheskaya-skorost', 'energiya-i-trenie', 'ballisticheskiy-mayatnik'],
	},
	// 23 Dec 2026: «Законы постоянного тока» was split into «Закон Ома. Соединение проводников» and «ЭДС. Закон Ома для полной цепи».
	{
		from: 'uchebnik/10-klass/elektrodinamika/zakony-postoyannogo-toka',
		to: 'uchebnik/10-klass/elektrodinamika/zakon-oma-dlya-polnoy-cepi',
		ids: ['storonnie-sily', 'eds', 'zakon-oma-polnoy-cepi', 'napryazhenie-na-polyusah', 'korotkoe-zamykanie', 'kpd-istochnika', 'kondensator-v-cepi'],
	},
	// 23 Dec 2026: «Силы в механике» was split into «Тяготение и вес» and «Упругость и трение».
	{
		from: 'uchebnik/10-klass/dinamika/sily-v-mehanike',
		to: 'uchebnik/10-klass/dinamika/uprugost-i-trenie',
		ids: ['zakon-guka', 'soedinenie-pruzhin', 'sila-treniya', 'naklon-na-povorote', 'sila-soprotivleniya'],
	},
];

/** Old card key → new card key. */
export const MOVED = Object.fromEntries(MOVES.flatMap(({ from, to, ids }) => ids.map((id) => [`${from}/${id}`, `${to}/${id}`])));

/** @returns {Record<string, { box: number, due: string }>} */
export const load = () => {
	try {
		const raw = localStorage.getItem(KEY);
		const data = raw ? JSON.parse(raw) : {};
		if (!data || typeof data !== 'object') return {};
		for (const [from, to] of Object.entries(MOVED)) {
			if (from in data) {
				if (!(to in data)) data[to] = data[from];
				delete data[from];
			}
		}
		return data;
	} catch {
		return {};
	}
};

/** @param {Record<string, { box: number, due: string }>} states */
export const save = (states) => {
	try {
		localStorage.setItem(KEY, JSON.stringify(states));
	} catch {
		/* private mode or storage off: the cards still work, they just are not remembered */
	}
};

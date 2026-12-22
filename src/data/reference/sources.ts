/** Books and data services from which the reference tables were read (22 Dec 2026). Not shown on the page. */
const IA = 'https://archive.org/details/';

export const SOURCES = {
	peryshkin7: { title: 'Пёрышкин А. В. Физика. 7 класс. М.: Дрофа, 2006', url: `${IA}7.2006` },
	peryshkin8: {
		title: 'Таблицы учебника Пёрышкина (8 класс), перепечатка «ФИЗМАТ Академия»',
		url: 'https://physmathsch.ru/theory/spravochnik/heat_capacity.php',
	},
	junior: {
		title: 'Peryshkin A., Rodina N. Junior Physics. Moscow: Mir, 1985 (перевод «Физики» 6–7 классов, теперь 7–8)',
		url: `${IA}peryshkin-rodina-junior-physics-mir-1985`,
	},
	peryshkin9: { title: 'Пёрышкин А. В., Гутник Е. М. Физика. 9 класс (на татарском языке), 2010', url: `${IA}9-2010_202609` },
	myakishevMol: {
		title: 'Мякишев Г. Я., Синяков А. З. Физика. Молекулярная физика. Термодинамика. 10 класс',
		url: `${IA}fizika-10-11-kl_-ugl_ur_-jelektrodinamika_-mjakishev`,
	},
	myakishevEl: {
		title: 'Мякишев Г. Я., Синяков А. З., Слободсков Б. А. Физика. Электродинамика. 10–11 классы',
		url: `${IA}fizika-10-11-kl_-ugl_ur_-jelektrodinamika_-mjakishev`,
	},
	myakishev11: { title: 'Мякишев Г. Я., Буховцев Б. Б., Чаругин В. М. Физика. 11 класс (на татарском языке)', url: `${IA}11_20260920_20260920` },
	rymkevich: { title: 'Рымкевич А. П. Сборник задач по физике. Приложения', url: `${IA}B-001-024-183` },
	lukashik: { title: 'Лукашик В. И., Иванова Е. В. Сборник задач по физике. 7–9 классы. 2011', url: `${IA}Sbornik-zadach-Lukashik-2011` },
	enohovich: { title: 'Енохович А. С. Справочник по физике. 2-е изд. М.: Просвещение, 1990', url: `${IA}1990_20250525` },
	infotables: { title: 'Справочные таблицы infotables.ru, раздел «Физика»', url: 'https://infotables.ru/fizika' },
	wiki: { title: 'Википедия (русская)', url: 'https://ru.wikipedia.org/' },
	codata: { title: 'NIST, CODATA 2022', url: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt' },
	nistIso: { title: 'NIST, Atomic Weights and Isotopic Compositions', url: 'https://physics.nist.gov/cgi-bin/Compositions/stand_alone.pl' },
	pubchem: { title: 'PubChem Periodic Table (атомные массы IUPAC)', url: 'https://pubchem.ncbi.nlm.nih.gov/rest/pug/periodictable/CSV' },
	iaea: { title: 'IAEA LiveChart of Nuclides', url: 'https://nds.iaea.org/relnsd/v1/data?fields=ground_states' },
	jpl: { title: 'NASA JPL, Planetary Physical Parameters', url: 'https://ssd.jpl.nasa.gov/planets/phys_par.html' },
	nasa: { title: 'NASA Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/' },
	if97: { title: 'Уравнение насыщения IAPWS-IF97 (модель главы: components/ch/nasyshchennyy-par/psat.ts)', url: 'https://iapws.org/' },
	chapter: { title: 'Глава нашего учебника', url: 'https://physig.ru/uchebnik/' },
	computed: { title: 'Вычислено по определению', url: '' },
	ege2027: { title: 'ФИПИ. Демонстрационный вариант ЕГЭ 2027 года, физика', url: 'https://fipi.ru/ege/demoversii-specifikacii-kodifikatory' },
	oge2027: { title: 'ФИПИ. Демонстрационный вариант ОГЭ 2027 года, физика', url: 'https://fipi.ru/oge/demoversii-specifikacii-kodifikatory' },
} as const;

export type SourceId = keyof typeof SOURCES;

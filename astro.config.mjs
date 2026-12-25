// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { katexPlugin } from './src/plugins/katex.mjs';
import { motionCss, MOTION_SCRIPT } from './src/plugins/motion.mjs';
import { TEST_SCRIPT, SHORT_SCRIPT } from './src/plugins/testmode.mjs';
import { dedupeScripts } from './src/plugins/dedupe-scripts.mjs';

const GOATCOUNTER = 'https://irenegorbunova.goatcounter.com/count';

const grade = (/** @type {number} */ n, /** @type {any[]} */ chapters = []) => ({
	label: `${n} класс`,
	collapsed: true,
	items: [{ label: 'Содержание', slug: `uchebnik/${n}-klass` }, ...chapters],
});

// Groups start closed; Starlight still opens the group of the page being read.
const section = (/** @type {string} */ label, /** @type {string} */ dir, /** @type {string[]} */ slugs) => ({
	label,
	collapsed: true,
	items: slugs.map((slug) => ({ slug: `uchebnik/${dir}/${slug}` })),
});

export default defineConfig({
	site: 'https://physig.ru',
	// «Отражение и преломление света» was split in two (14 Nov 2026): the old address leads to its first part
	redirects: {
		'/uchebnik/8-klass/svetovye-yavleniya/otrazhenie-i-prelomlenie': '/uchebnik/8-klass/svetovye-yavleniya/otrazhenie-sveta/',
	},
	// animations play whatever the system's «reduce motion» setting says (src/plugins/motion.mjs)
	vite: { css: { postcss: { plugins: [motionCss()] } } },
	markdown: {
		processor: satteri({ features: { math: true }, mdastPlugins: [katexPlugin] }),
	},
	integrations: [
		// the sitemap Starlight would add, without the test-mode page: that page is «noindex», and Google reports a
		// listed page that forbids indexing
		sitemap({ filter: (page) => !page.startsWith('https://physig.ru/uchebnik/test/') }),
		starlight({
			title: 'Учебник физики',
			locales: { root: { label: 'Русский', lang: 'ru' } },
			// our own «page not found» in the style of the home page: src/pages/404.astro
			disable404Route: true,
			head: [
				{ tag: 'script', content: MOTION_SCRIPT },
				// pilot features are hidden unless the visitor switched test mode on (/uchebnik/test/)
				{ tag: 'script', content: TEST_SCRIPT },
				{ tag: 'script', content: SHORT_SCRIPT },
				// visit counter, no cookies: https://irenegorbunova.goatcounter.com
				{ tag: 'script', attrs: { 'data-goatcounter': GOATCOUNTER, async: true, src: '//gc.zgo.at/count.js' } },
			],
			routeMiddleware: './src/routeData.ts',
			components: {
				Footer: './src/components/Footer.astro',
				Head: './src/components/Head.astro',
				PageTitle: './src/components/PageTitle.astro',
				ThemeProvider: './src/components/theme/ThemeProvider.astro',
				ThemeSelect: './src/components/theme/ThemeSelect.astro',
			},
			customCss: [
				'katex/dist/katex.min.css',
				'@fontsource/alice',
				'@fontsource/great-vibes',
				'./src/styles/textbook.css',
			],
			sidebar: [
				{ label: 'Об учебнике', slug: 'uchebnik' },
				grade(7, [
					section('Введение', '7-klass/vvedenie', ['chto-izuchaet-fizika', 'fizicheskie-velichiny', 'tochnost-izmereniy']),
					section('Первоначальные сведения о строении вещества', '7-klass/stroenie-veshchestva', ['molekuly-diffuziya', 'vzaimodeystvie-molekul', 'tri-sostoyaniya-veshchestva']),
					section('Взаимодействие тел', '7-klass/vzaimodeystvie-tel', ['mehanicheskoe-dvizhenie', 'inerciya-massa-plotnost', 'sila', 'slozhenie-sil-trenie']),
					section('Давление твёрдых тел, жидкостей и газов', '7-klass/davlenie', ['davlenie-zakon-paskalya', 'davlenie-v-zhidkosti', 'atmosfernoe-davlenie', 'arhimedova-sila']),
					section('Работа и мощность. Энергия', '7-klass/rabota-i-energiya', ['mehanicheskaya-rabota', 'prostye-mehanizmy', 'kpd', 'potencialnaya-i-kineticheskaya-energiya']),
				]),
				grade(8, [
					section('Тепловые явления', '8-klass', [
						'teplovye-yavleniya/vnutrennyaya-energiya',
						'teplovye-yavleniya/kolichestvo-teploty',
						'teplovye-yavleniya/energiya-topliva',
						'teplovye-yavleniya/zakon-sohraneniya-energii',
						'agregatnye-sostoyaniya/plavlenie',
						'agregatnye-sostoyaniya/vlazhnost',
						'agregatnye-sostoyaniya/isparenie-i-kipenie',
						'agregatnye-sostoyaniya/teplovye-dvigateli',
					]),
					section('Электрические явления', '8-klass/elektricheskie-yavleniya', ['elektrizaciya', 'elektricheskiy-tok', 'sila-toka-napryazhenie-soprotivlenie', 'zakon-oma', 'soedinenie-provodnikov', 'rabota-i-moshchnost-toka']),
					section('Электромагнитные явления', '8-klass/elektromagnitnye-yavleniya', ['magnitnoe-pole-toka', 'elektromagnity', 'postoyannye-magnity', 'magnitnoe-pole-zemli', 'elektrodvigatel']),
					section('Световые явления', '8-klass/svetovye-yavleniya', ['istochniki-sveta', 'otrazhenie-sveta', 'prelomlenie-sveta', 'linzy', 'glaz-i-zrenie']),
				]),
				grade(9, [
					section('Законы взаимодействия и движения тел', '9-klass/zakony-dvizheniya', ['pryamolineynoe-dvizhenie', 'otnositelnost-dvizheniya', 'zakony-nyutona', 'svobodnoe-padenie-tel', 'ravnomernoe-dvizhenie-po-okruzhnosti', 'zakon-vsemirnogo-tyagoteniya', 'impuls-reaktivnoe-dvizhenie', 'sohranenie-mehanicheskoy-energii']),
					section('Механические колебания и волны', '9-klass/kolebaniya-i-volny', ['mayatnik', 'volny-dlina-volny', 'zvuk']),
					section('Электромагнитное поле', '9-klass/elektromagnitnoe-pole', ['magnitnaya-indukciya', 'yavlenie-elektromagnitnoy-indukcii', 'peremennyy-tok-transformator', 'elektromagnitnye-volny-svet']),
					section('Строение атома и атомного ядра', '9-klass/atom-i-yadro', ['radioaktivnost-modeli-atoma', 'sostav-atomnogo-yadra', 'yadernye-reakcii']),
					section('Строение и эволюция Вселенной', '9-klass/stroenie-vselennoy', ['planety-solnechnoy-sistemy', 'zvezdy-i-galaktiki']),
				]),
				grade(10, [
					section('Кинематика', '10-klass/kinematika', ['sistema-otscheta', 'ravnouskorennoe-dvizhenie', 'svobodnoe-padenie', 'brosok-pod-uglom', 'dvizhenie-po-okruzhnosti']),
					section('Динамика', '10-klass/dinamika', ['dinamika-zakony-nyutona', 'sily-v-mehanike', 'uprugost-i-trenie']),
					section('Законы сохранения', '10-klass/zakony-sohraneniya', ['impuls', 'mehanicheskaya-energiya', 'zakon-sohraneniya-mehanicheskoy-energii']),
					section('Статика', '10-klass/statika', ['ravnovesie-tel']),
					section('Молекулярная физика и термодинамика', '10-klass/molekulyarnaya-fizika', ['osnovy-mkt', 'gazovye-zakony', 'nasyshchennyy-par', 'tverdye-tela', 'osnovy-termodinamiki']),
					section('Электродинамика', '10-klass/elektrodinamika', ['elektrostatika', 'potencial', 'kondensatory', 'zakony-postoyannogo-toka', 'zakon-oma-dlya-polnoy-cepi', 'tok-v-sredah']),
				]),
				grade(11, [
					section('Электродинамика', '11-klass/elektrodinamika', ['magnitnoe-pole', 'sila-lorenca', 'elektromagnitnaya-indukciya', 'samoindukciya']),
					section('Колебания и волны', '11-klass/kolebaniya-i-volny', ['mehanicheskie-kolebaniya', 'energiya-kolebaniy', 'elektromagnitnye-kolebaniya', 'peremennyy-tok', 'mehanicheskie-volny', 'interferenciya-voln', 'elektromagnitnye-volny', 'radiosvyaz']),
					section('Оптика', '11-klass/optika', ['zakony-otrazheniya-i-prelomleniya', 'opticheskie-pribory', 'interferenciya-sveta', 'difrakciya-sveta', 'teoriya-otnositelnosti', 'izluchenie-i-spektry']),
					section('Квантовая физика', '11-klass/kvantovaya-fizika', ['fotoeffekt', 'postulaty-bora', 'fizika-atomnogo-yadra', 'energiya-yadernyh-reakciy', 'elementarnye-chasticy']),
					section('Строение Вселенной', '11-klass/stroenie-vselennoy', ['zvezdnoe-nebo', 'zemlya', 'luna', 'solnechnaya-sistema', 'zvezdy', 'vselennaya']),
				]),
				{
					label: 'ОГЭ и ЕГЭ',
					collapsed: true,
					items: [
						{ slug: 'uchebnik/ekzameny' },
						{ slug: 'uchebnik/ekzameny/oge' },
						{ slug: 'uchebnik/ekzameny/oge-temy' },
						{ slug: 'uchebnik/ekzameny/ege' },
						{ slug: 'uchebnik/ekzameny/ege-temy' },
						{ slug: 'uchebnik/ekzameny/blanki' },
					],
				},
				{
					label: 'Математика в физике',
					collapsed: true,
					items: [
						{ label: 'Содержание', slug: 'uchebnik/matematika' },
						section('Числа и формулы', 'matematika/chisla-i-formuly', ['stepeni', 'edinicy', 'procenty', 'proporcionalnost', 'vyrazit-velichinu', 'uravneniya']),
						section('Геометрия и векторы', 'matematika/geometriya-i-vektory', ['ploshchadi-i-podobie', 'sinus-i-kosinus', 'vektory']),
						section('Графики и функции', 'matematika/grafiki-i-funkcii', ['grafiki', 'sinusoida', 'proizvodnaya', 'logarifm']),
					],
				},
				{
					label: 'Современная физика',
					collapsed: true,
					items: [
						{ slug: 'uchebnik/sovremennaya-fizika' },
						{ slug: 'uchebnik/sovremennaya-fizika/nobelevskie-premii' },
						{ slug: 'uchebnik/sovremennaya-fizika/eksperimenty-i-instituty' },
						{ slug: 'uchebnik/sovremennaya-fizika/put-uchenogo' },
					],
				},
				{ label: 'Формулы', slug: 'uchebnik/formuly' },
				{ label: 'Справочные материалы', slug: 'uchebnik/spravochnik' },
				{ label: 'Моё небо', slug: 'uchebnik/nebo' },
				{ label: 'Карта открытий', slug: 'uchebnik/otkrytiya' },
				{ label: 'Посмотри в телескоп', slug: 'uchebnik/teleskop' },
			],
		}),
		// a component used several times on a page keeps one copy of its script (src/plugins/dedupe-scripts.mjs)
		dedupeScripts(),
	],
});

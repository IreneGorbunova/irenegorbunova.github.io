/**
 * The codifier of the ОГЭ 2027 (b2, section 2, table 2.1, pp. 8–15): every element with its code. The formulas are those of the codifier in the letters of the
 * textbook (l in M = Fl, N for the mechanical power as in the codifier; R → r in the law of gravitation). Many laws stand in the codifier without a formula:
 * theirs come from the chapters of grades 7–9 and are marked `extra`.
 */
import type { Section } from './types.ts';

const r = String.raw;
const VVED = '7-klass/vvedenie/';
const VESH = '7-klass/stroenie-veshchestva/';
const TEL = '7-klass/vzaimodeystvie-tel/';
const DAV = '7-klass/davlenie/';
const RAB = '7-klass/rabota-i-energiya/';
const TEP = '8-klass/teplovye-yavleniya/';
const AGR = '8-klass/agregatnye-sostoyaniya/';
const EL = '8-klass/elektricheskie-yavleniya/';
const MAG = '8-klass/elektromagnitnye-yavleniya/';
const SVET = '8-klass/svetovye-yavleniya/';
const DV = '9-klass/zakony-dvizheniya/';
const KOL = '9-klass/kolebaniya-i-volny/';
const EMP = '9-klass/elektromagnitnoe-pole/';
const ATOM = '9-klass/atom-i-yadro/';

export const sections: Section[] = [
	{
		id: 'mehanicheskie-yavleniya',
		code: '1',
		title: 'Механические явления',
		groups: [
			{
				topics: [
					{ code: '1.1', name: 'Механическое движение, материальная точка, система отсчёта, относительность движения', links: [`${DV}pryamolineynoe-dvizhenie#материальная-точка-и-система-отсчёта`, `${DV}otnositelnost-dvizheniya#относительность-движения`] },
					{ code: '1.2', name: 'Равномерное и неравномерное движение, средняя скорость', formulas: [{ name: 'Средняя скорость', tex: [r`\upsilon_{\text{ср}} = \dfrac{s}{t}`], note: r`$s$ — весь путь, $t$ — всё время` }], links: [`${TEL}mehanicheskoe-dvizhenie#равномерное-и-неравномерное-движение`, `${TEL}mehanicheskoe-dvizhenie#средняя-скорость`] },
					{ code: '1.3', name: 'Равномерное прямолинейное движение и его графики', formulas: [{ name: 'Равномерное движение', tex: [r`x = x_0 + \upsilon_x t`] }], links: [`${DV}pryamolineynoe-dvizhenie#прямолинейное-равномерное-движение`, `${TEL}mehanicheskoe-dvizhenie#графики-равномерного-движения`] },
					{
						code: '1.4',
						name: 'Равноускоренное прямолинейное движение и его графики',
						formulas: [
							{ name: 'Координата', tex: [r`x = x_0 + \upsilon_{0x}t + \dfrac{a_x t^2}{2}`] },
							{ name: 'Перемещение', tex: [r`s_x = \upsilon_{0x}t + \dfrac{a_x t^2}{2}`] },
							{ name: 'Скорость', tex: [r`\upsilon_x = \upsilon_{0x} + a_x t`, r`a_x = \text{const}`] },
							{ name: 'Без времени', tex: [r`\upsilon_{2x}^2 - \upsilon_{1x}^2 = 2a_x s_x`] },
						],
						links: [`${DV}pryamolineynoe-dvizhenie#ускорение`, `${DV}pryamolineynoe-dvizhenie#скорость-при-равноускоренном-движении`, `${DV}pryamolineynoe-dvizhenie#перемещение-при-равноускоренном-движении`],
					},
					{
						code: '1.5',
						name: 'Свободное падение',
						formulas: [
							{ name: 'Тело летит вниз', tex: [r`\upsilon = \upsilon_0 + gt`, r`h = \upsilon_0 t + \dfrac{gt^2}{2}`], extra: true },
							{ name: 'Тело брошено вверх', tex: [r`\upsilon_y = \upsilon_0 - gt`, r`y = \upsilon_0 t - \dfrac{gt^2}{2}`], note: r`ось $Oy$ направлена вверх`, extra: true },
						],
						links: [`${DV}svobodnoe-padenie-tel#скорость-и-перемещение-падающего-тела`, `${DV}svobodnoe-padenie-tel#движение-тела-брошенного-вертикально-вверх`],
					},
					{
						code: '1.6',
						name: 'Равномерное движение по окружности',
						formulas: [
							{ name: 'Скорость', tex: [r`\upsilon = \dfrac{2\pi R}{T}`] },
							{ name: 'Центростремительное ускорение', tex: [r`a_{\text{ц}} = \dfrac{\upsilon^2}{R}`] },
							{ name: 'Частота обращения', tex: [r`\nu = \dfrac{1}{T}`] },
						],
						links: [`${DV}ravnomernoe-dvizhenie-po-okruzhnosti#скорость-при-движении-по-окружности`, `${DV}ravnomernoe-dvizhenie-po-okruzhnosti#центростремительное-ускорение`],
					},
					{ code: '1.7', name: 'Масса и плотность', formulas: [{ name: 'Плотность', tex: [r`\rho = \dfrac{m}{V}`] }], links: [`${TEL}inerciya-massa-plotnost#масса`, `${TEL}inerciya-massa-plotnost#плотность`] },
					{ code: '1.8', name: 'Сила, сложение сил', links: [`${TEL}sila#сила`, `${TEL}slozhenie-sil-trenie#равнодействующая-сила`] },
					{ code: '1.9', name: 'Инерция, первый закон Ньютона', links: [`${TEL}inerciya-massa-plotnost#инерция`, `${DV}zakony-nyutona#первый-закон-ньютона`] },
					{ code: '1.10', name: 'Второй закон Ньютона', formulas: [{ name: 'Второй закон Ньютона', tex: [r`\vec F = m\vec a`], note: 'ускорение направлено туда же, куда сила' }], links: [`${DV}zakony-nyutona#второй-закон-ньютона`] },
					{ code: '1.11', name: 'Третий закон Ньютона', formulas: [{ name: 'Третий закон Ньютона', tex: [r`\vec F_1 = -\vec F_2`] }], links: [`${DV}zakony-nyutona#третий-закон-ньютона`] },
					{ code: '1.12', name: 'Трение покоя и трение скольжения', formulas: [{ name: 'Трение скольжения', tex: [r`F_{\text{тр}} = \mu N`] }], links: [`${TEL}slozhenie-sil-trenie#сила-трения`, `${TEL}slozhenie-sil-trenie#трение-покоя`] },
					{ code: '1.13', name: 'Упругая и неупругая деформация, закон Гука', formulas: [{ name: 'Закон Гука', tex: [r`F_{\text{упр}} = k\Delta l`] }], links: [`${TEL}sila#сила-упругости-закон-гука`, '10-klass/dinamika/uprugost-i-trenie#сила-упругости-закон-гука'] },
					{
						code: '1.14',
						name: 'Всемирное тяготение, сила тяжести, движение планет, первая космическая скорость, невесомость и перегрузки',
						formulas: [
							{ name: 'Закон всемирного тяготения', tex: [r`F = G\dfrac{m_1 m_2}{r^2}`] },
							{ name: 'Сила тяжести', tex: [r`F_{\text{тяж}} = mg`] },
							{ name: 'Первая космическая скорость', tex: [r`\upsilon_1 = \sqrt{gR}`], note: r`$R$ — радиус планеты`, extra: true },
						],
						links: [`${DV}zakon-vsemirnogo-tyagoteniya#закон-всемирного-тяготения`, `${DV}zakon-vsemirnogo-tyagoteniya#искусственные-спутники-земли`, `${DV}svobodnoe-padenie-tel#невесомость`, '10-klass/dinamika/sily-v-mehanike#вес-тела-невесомость'],
					},
					{
						code: '1.15',
						name: 'Импульс тела и системы тел, импульс силы',
						formulas: [
							{ name: 'Импульс тела', tex: [r`\vec p = m\vec\upsilon`] },
							{ name: 'Изменение импульса', tex: [r`\Delta\vec p = \vec F\Delta t`], note: r`$\vec F\Delta t$ — импульс силы`, extra: true },
						],
						links: [`${DV}impuls-reaktivnoe-dvizhenie#импульс-тела`, '10-klass/zakony-sohraneniya/impuls#импульс-силы'],
					},
					{ code: '1.16', name: 'Закон сохранения импульса, реактивное движение', formulas: [{ name: 'Закон сохранения импульса', tex: [r`\vec p = m_1\vec\upsilon_1 + m_2\vec\upsilon_2 = \text{const}`], note: 'для замкнутой системы тел' }], links: [`${DV}impuls-reaktivnoe-dvizhenie#закон-сохранения-импульса`, `${DV}impuls-reaktivnoe-dvizhenie#реактивное-движение`] },
					{
						code: '1.17',
						name: 'Механическая работа и мощность',
						formulas: [
							{ name: 'Работа силы', tex: [r`A = Fs\cos\alpha`], note: r`$\alpha$ — угол между силой и перемещением` },
							{ name: 'Мощность', tex: [r`N = \dfrac{A}{t}`] },
						],
						links: [`${RAB}mehanicheskaya-rabota#механическая-работа`, `${RAB}mehanicheskaya-rabota#мощность`, '10-klass/zakony-sohraneniya/mehanicheskaya-energiya#работа-силы'],
					},
					{
						code: '1.18',
						name: 'Кинетическая и потенциальная энергия',
						formulas: [
							{ name: 'Кинетическая энергия', tex: [r`E_{\text{к}} = \dfrac{m\upsilon^2}{2}`] },
							{ name: 'Тело над Землёй', tex: [r`E_{\text{п}} = mgh`] },
							{ name: 'Теорема о кинетической энергии', tex: [r`A = E_{\text{к}2} - E_{\text{к}1}`], note: r`$A$ — работа всех сил`, extra: true },
						],
						links: [`${DV}sohranenie-mehanicheskoy-energii#кинетическая-и-потенциальная-энергия`, `${DV}sohranenie-mehanicheskoy-energii#работа-и-кинетическая-энергия`],
					},
					{
						code: '1.19',
						name: 'Механическая энергия, её сохранение и превращение при трении',
						formulas: [
							{ name: 'Механическая энергия', tex: [r`E = E_{\text{к}} + E_{\text{п}}`] },
							{ name: 'Закон сохранения энергии', tex: [r`E = \text{const}`], note: 'если трения нет' },
							{ name: 'Энергия при трении', tex: [r`E_2 - E_1 = A_{\text{тр}}`], note: r`$A_{\text{тр}} < 0$`, extra: true },
						],
						links: [`${DV}sohranenie-mehanicheskoy-energii#закон-сохранения-механической-энергии`, `${DV}sohranenie-mehanicheskoy-energii#механическая-энергия-и-трение`],
					},
					{
						code: '1.20',
						name: 'Рычаг, блоки, «золотое правило» механики, КПД',
						formulas: [
							{ name: 'Момент силы', tex: [r`M = Fl`], note: r`$l$ — плечо силы` },
							{ name: 'Равновесие рычага', tex: [r`M_1 + M_2 + \ldots = 0`], note: 'моменты, которые вращают в разные стороны, берут с разными знаками' },
							{ name: 'КПД', tex: [r`\eta = \dfrac{A_{\text{п}}}{A_{\text{з}}}`], note: r`$A_{\text{п}}$ — полезная работа, $A_{\text{з}}$ — затраченная; в процентах — умножить на 100 %` },
						],
						links: [`${RAB}prostye-mehanizmy#рычаг`, `${RAB}prostye-mehanizmy#момент-силы`, `${RAB}prostye-mehanizmy#блоки`, `${RAB}kpd#коэффициент-полезного-действия`, `${RAB}prostye-mehanizmy#золотое-правило-механики`],
					},
					{
						code: '1.21',
						name: 'Давление твёрдого тела, газа, атмосферы и жидкости',
						formulas: [
							{ name: 'Давление твёрдого тела', tex: [r`p = \dfrac{F}{S}`] },
							{ name: 'Давление внутри жидкости', tex: [r`p = \rho gh + p_{\text{атм}}`] },
						],
						links: [`${DAV}davlenie-zakon-paskalya#давление`, `${DAV}davlenie-v-zhidkosti#расчёт-давления-жидкости`, `${DAV}atmosfernoe-davlenie#атмосферное-давление`, `${DAV}davlenie-zakon-paskalya#давление-газа`],
					},
					{ code: '1.22', name: 'Закон Паскаля, гидравлический пресс', formulas: [{ name: 'Гидравлический пресс', tex: [r`\dfrac{F_2}{F_1} = \dfrac{S_2}{S_1}`], extra: true }], links: [`${DAV}davlenie-zakon-paskalya#закон-паскаля`, `${DAV}davlenie-zakon-paskalya#гидравлический-пресс`] },
					{ code: '1.23', name: 'Закон Архимеда, плавание тел и судов, воздухоплавание', formulas: [{ name: 'Закон Архимеда', tex: [r`F_{\text{А}} = \rho gV`], note: r`$\rho$ — плотность жидкости или газа, $V$ — объём погружённой части тела` }], links: [`${DAV}arhimedova-sila#закон-архимеда`, `${DAV}arhimedova-sila#плавание-тел`, `${DAV}arhimedova-sila#плавание-судов`, `${DAV}arhimedova-sila#где-это-встречается`] },
					{ code: '1.24', name: 'Механические колебания: амплитуда, период, частота', formulas: [{ name: 'Частота колебаний', tex: [r`\nu = \dfrac{1}{T}`] }], links: [`${KOL}mayatnik#амплитуда-период-и-частота`] },
					{
						code: '1.25',
						name: 'Математический и пружинный маятники, превращение энергии при колебаниях',
						formulas: [
							{ name: 'Математический маятник', tex: [r`T = 2\pi\sqrt{\dfrac{l}{g}}`], extra: true },
							{ name: 'Пружинный маятник', tex: [r`T = 2\pi\sqrt{\dfrac{m}{k}}`], extra: true },
						],
						links: [`${KOL}mayatnik#от-чего-зависит-период-маятника`, `${KOL}mayatnik#гармонические-колебания`, `${RAB}potencialnaya-i-kineticheskaya-energiya#превращения-энергии`],
					},
					{ code: '1.26', name: 'Затухающие и вынужденные колебания, резонанс', links: [`${KOL}mayatnik#свободные-и-вынужденные-колебания-резонанс`] },
					{ code: '1.27', name: 'Продольные и поперечные волны, длина и скорость волны', formulas: [{ name: 'Длина волны', tex: [r`\lambda = \upsilon T`] }], links: [`${KOL}volny-dlina-volny#поперечные-и-продольные-волны`, `${KOL}volny-dlina-volny#длина-волны`] },
					{ code: '1.28', name: 'Звук: громкость, высота, отражение, инфразвук и ультразвук', links: [`${KOL}zvuk#высота-звука`, `${KOL}zvuk#громкость-и-тембр`, `${KOL}zvuk#отражение-звука-эхо`, `${KOL}zvuk#эхолокация`] },
					{ code: '1.29', name: 'Практические работы по механике', links: [`${VVED}tochnost-izmereniy#погрешность-измерений`, `${TEL}inerciya-massa-plotnost#измерьте-плотность-сами`, `${TEL}sila#динамометр`, `${TEL}slozhenie-sil-trenie#сила-трения`, `${DAV}arhimedova-sila#выталкивающая-сила`, `${RAB}prostye-mehanizmy#рычаг`, `${KOL}mayatnik#от-чего-зависит-период-маятника`] },
					{ code: '1.30', name: 'Механические явления в природе: трение, приливы, движение планет, реактивное движение животных, рычаги в теле, плавание рыб, землетрясения, цунами, эхо', links: [`${TEL}slozhenie-sil-trenie#трение-в-природе-и-технике`, `${RAB}prostye-mehanizmy#где-встречаются-рычаги`, `${DV}zakon-vsemirnogo-tyagoteniya#где-это-встречается`, `${KOL}zvuk#отражение-звука-эхо`, `${DV}impuls-reaktivnoe-dvizhenie#где-это-встречается`, `${KOL}volny-dlina-volny#где-это-встречается`] },
					{ code: '1.31', name: 'Механические устройства: спидометр, датчики, динамометр, подшипник, ракета, рычаг, блоки, водопровод, пресс, манометр, барометр, высотомер, поршневой насос, ареометр, эхолот', links: [`${TEL}sila#динамометр`, `${DAV}davlenie-v-zhidkosti#сообщающиеся-сосуды`, `${DAV}davlenie-v-zhidkosti#манометры`, `${DAV}atmosfernoe-davlenie#барометры`, `${DAV}arhimedova-sila#плавание-судов`, `${KOL}zvuk#эхолокация`, `${DAV}davlenie-zakon-paskalya#гидравлический-пресс`, `${DAV}atmosfernoe-davlenie#давление-и-высота`, `${DAV}atmosfernoe-davlenie#где-это-встречается`, `${TEL}slozhenie-sil-trenie#трение-в-природе-и-технике`, `${DV}impuls-reaktivnoe-dvizhenie#реактивное-движение`] },
				],
			},
		],
	},
	{
		id: 'teplovye-yavleniya',
		code: '2',
		title: 'Тепловые явления',
		groups: [
			{
				topics: [
					{ code: '2.1', name: 'Строение вещества: твёрдые тела, жидкости и газы, кристаллические и аморфные тела', links: [`${VESH}tri-sostoyaniya-veshchestva#три-состояния-вещества`, `${VESH}tri-sostoyaniya-veshchestva#как-расположены-и-движутся-молекулы`, `${AGR}plavlenie#температура-плавления`, '10-klass/molekulyarnaya-fizika/tverdye-tela#аморфные-тела'] },
					{ code: '2.2', name: 'Движение частиц и температура, броуновское движение, диффузия', links: [`${TEP}vnutrennyaya-energiya#тепловое-движение-и-температура`, `${VESH}molekuly-diffuziya#броуновское-движение`, `${VESH}molekuly-diffuziya#диффузия`] },
					{ code: '2.3', name: 'Смачивание и капиллярные явления', links: [`${VESH}vzaimodeystvie-molekul#смачивание`, '10-klass/molekulyarnaya-fizika/nasyshchennyy-par#для-любознательных-поверхностное-натяжение'] },
					{ code: '2.4', name: 'Тепловое расширение и сжатие', links: ['10-klass/molekulyarnaya-fizika/tverdye-tela#тепловое-расширение'] },
					{ code: '2.5', name: 'Тепловое равновесие', links: [`${TEP}kolichestvo-teploty#теплообмен-и-уравнение-теплового-баланса`] },
					{ code: '2.6', name: 'Внутренняя энергия и способы её изменить', links: [`${TEP}vnutrennyaya-energiya#внутренняя-энергия`, `${TEP}vnutrennyaya-energiya#два-способа-изменить-внутреннюю-энергию`] },
					{ code: '2.7', name: 'Теплопроводность, конвекция, излучение', links: [`${TEP}vnutrennyaya-energiya#три-вида-теплопередачи`] },
					{ code: '2.8', name: 'Количество теплоты, удельная теплоёмкость', formulas: [{ name: 'Нагревание и охлаждение', tex: [r`Q = cm(t_2 - t_1)`] }], links: [`${TEP}kolichestvo-teploty#количество-теплоты`, `${TEP}kolichestvo-teploty#удельная-теплоёмкость`] },
					{ code: '2.9', name: 'Сохранение энергии в тепловых процессах, уравнение теплового баланса', formulas: [{ name: 'Тепловой баланс', tex: [r`Q_1 + Q_2 + \ldots = 0`], note: r`у тела, которое отдаёт теплоту, $Q < 0$` }], links: [`${TEP}kolichestvo-teploty#теплообмен-и-уравнение-теплового-баланса`, `${TEP}zakon-sohraneniya-energii#закон-сохранения-и-превращения-энергии`] },
					{ code: '2.10', name: 'Испарение и конденсация, кипение, удельная теплота парообразования', formulas: [{ name: 'Удельная теплота парообразования', tex: [r`L = \dfrac{Q}{m}`] }], links: [`${AGR}vlazhnost#испарение`, `${AGR}isparenie-i-kipenie#кипение`, `${AGR}isparenie-i-kipenie#удельная-теплота-парообразования`] },
					{ code: '2.11', name: 'Влажность воздуха', formulas: [{ name: 'Относительная влажность', tex: [r`\varphi = \dfrac{\rho}{\rho_0} \cdot 100\,\%`], note: r`$\rho$ — абсолютная влажность, $\rho_0$ — плотность насыщенного пара при той же температуре`, extra: true }], links: [`${AGR}vlazhnost#влажность-воздуха`] },
					{ code: '2.12', name: 'Плавление и кристаллизация, удельная теплота плавления', formulas: [{ name: 'Удельная теплота плавления', tex: [r`\lambda = \dfrac{Q}{m}`] }], links: [`${AGR}plavlenie#график-плавления-и-отвердевания`, `${AGR}plavlenie#удельная-теплота-плавления`, `${AGR}plavlenie#плавление-и-отвердевание`] },
					{ code: '2.13', name: 'Удельная теплота сгорания топлива', formulas: [{ name: 'Удельная теплота сгорания', tex: [r`q = \dfrac{Q}{m}`] }], links: [`${TEP}energiya-topliva#удельная-теплота-сгорания`] },
					{ code: '2.14', name: 'Тепловые двигатели и их КПД', formulas: [{ name: 'КПД теплового двигателя', tex: [r`\eta = \dfrac{A_{\text{п}}}{Q_{\text{з}}} \cdot 100\,\%`], note: r`$A_{\text{п}}$ — полезная работа, $Q_{\text{з}}$ — энергия сгоревшего топлива`, extra: true }], links: [`${AGR}teplovye-dvigateli#тепловые-двигатели`, `${AGR}teplovye-dvigateli#кпд-теплового-двигателя`] },
					{ code: '2.15', name: 'Практические работы по теплоте', links: [`${TEP}kolichestvo-teploty#калориметр`, `${AGR}vlazhnost#как-измеряют-влажность`, `${AGR}plavlenie#удельная-теплота-плавления`, `${AGR}vlazhnost#от-чего-зависит-скорость-испарения`] },
					{ code: '2.16', name: 'Тепловые явления в природе: капилляры, кристаллы, излучение Солнца, замерзание водоёмов, бризы, роса, туман, иней', links: [`${TEP}vnutrennyaya-energiya#конвекция`, `${TEP}vnutrennyaya-energiya#излучение`, `${AGR}vlazhnost#точка-росы`] },
					{ code: '2.17', name: 'Тепловые устройства: термометр, датчик температуры, термос, отопление, гигрометр, психрометр, паровая турбина, двигатель внутреннего сгорания', links: [`${TEP}vnutrennyaya-energiya#все-три-сразу-термос`, `${AGR}vlazhnost#как-измеряют-влажность`, `${AGR}teplovye-dvigateli#двигатель-внутреннего-сгорания`, `${AGR}teplovye-dvigateli#паровая-турбина`] },
				],
			},
		],
	},
	{
		id: 'elektromagnitnye-yavleniya',
		code: '3',
		title: 'Электромагнитные явления',
		groups: [
			{
				topics: [
					{ code: '3.1', name: 'Электризация тел, два рода зарядов', links: [`${EL}elektrizaciya#электризация-тел`, `${EL}elektrizaciya#два-рода-зарядов`] },
					{ code: '3.2', name: 'Взаимодействие зарядов, закон Кулона', formulas: [{ name: 'Закон Кулона', tex: [r`F = k\dfrac{|q_1||q_2|}{r^2}`], extra: true }], links: [`${EL}elektrizaciya#два-рода-зарядов`, '10-klass/elektrodinamika/elektrostatika#закон-кулона'] },
					{ code: '3.3', name: 'Закон сохранения электрического заряда', formulas: [{ name: 'Закон сохранения заряда', tex: [r`q_1 + q_2 + \ldots + q_n = \text{const}`], note: 'если тела не обмениваются зарядом с другими телами', extra: true }], links: [`${EL}elektrizaciya#почему-тела-электризуются`] },
					{ code: '3.4', name: 'Электрическое поле, напряжённость, суперпозиция полей', links: [`${EL}elektrizaciya#электрическое-поле`, `${EMP}elektromagnitnye-volny-svet#электромагнитное-поле`, '10-klass/elektrodinamika/elektrostatika#электрическое-поле-напряжённость', '10-klass/elektrodinamika/elektrostatika#принцип-суперпозиции-полей'] },
					{ code: '3.5', name: 'Носители зарядов, проводники и диэлектрики', links: [`${EL}elektrizaciya#строение-атома`, `${EL}elektrizaciya#проводники-диэлектрики-и-полупроводники`] },
					{
						code: '3.6',
						name: 'Электрический ток, сила тока, напряжение',
						formulas: [
							{ name: 'Сила тока', tex: [r`I = \dfrac{q}{t}`] },
							{ name: 'Напряжение', tex: [r`U = \dfrac{A}{q}`] },
						],
						links: [`${EL}elektricheskiy-tok#действия-тока`, `${EL}sila-toka-napryazhenie-soprotivlenie#сила-тока`, `${EL}sila-toka-napryazhenie-soprotivlenie#напряжение`],
					},
					{ code: '3.7', name: 'Сопротивление, удельное сопротивление', formulas: [{ name: 'Сопротивление', tex: [r`R = \rho\dfrac{l}{S}`], note: r`$\rho$ — удельное сопротивление` }], links: [`${EL}sila-toka-napryazhenie-soprotivlenie#сопротивление`, `${EL}sila-toka-napryazhenie-soprotivlenie#расчёт-сопротивления`] },
					{ code: '3.8', name: 'Закон Ома для участка цепи', formulas: [{ name: 'Закон Ома', tex: [r`I = \dfrac{U}{R}`] }], links: [`${EL}zakon-oma#закон-ома`] },
					{
						code: '3.9',
						name: 'Соединение проводников',
						formulas: [
							{ name: 'Последовательное', tex: [r`I_1 = I_2`, r`U = U_1 + U_2`, r`R = R_1 + R_2`] },
							{ name: 'Параллельное', tex: [r`U_1 = U_2`, r`I = I_1 + I_2`] },
							{ name: 'Два равных сопротивления параллельно', tex: [r`R = \dfrac{R_1}{2}`] },
							{ name: 'Два любых сопротивления параллельно', tex: [r`\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2}`], extra: true },
						],
						links: [`${EL}soedinenie-provodnikov#последовательное-соединение`, `${EL}soedinenie-provodnikov#параллельное-соединение`, `${EL}soedinenie-provodnikov#смешанное-соединение`],
					},
					{
						code: '3.10',
						name: 'Работа и мощность тока',
						formulas: [
							{ name: 'Работа тока', tex: [r`A = UIt`] },
							{ name: 'Мощность тока', tex: [r`P = UI`] },
						],
						links: [`${EL}rabota-i-moshchnost-toka#работа-электрического-тока`, `${EL}rabota-i-moshchnost-toka#мощность-электрического-тока`],
					},
					{ code: '3.11', name: 'Закон Джоуля — Ленца', formulas: [{ name: 'Закон Джоуля — Ленца', tex: [r`Q = I^2Rt`] }], links: [`${EL}rabota-i-moshchnost-toka#закон-джоуля--ленца`] },
					{ code: '3.12', name: 'Опыт Эрстеда, магнитное поле прямого тока, магнитные линии', links: [`${MAG}magnitnoe-pole-toka#магнитные-линии`, `${MAG}magnitnoe-pole-toka#магнитное-поле-прямого-тока`, `${MAG}magnitnoe-pole-toka#магнитное-поле`] },
					{ code: '3.13', name: 'Постоянные магниты и их взаимодействие', links: [`${MAG}postoyannye-magnity#взаимодействие-магнитов`, `${MAG}postoyannye-magnity#магнитное-поле-постоянного-магнита`] },
					{ code: '3.14', name: 'Действие магнитного поля на проводник с током', links: [`${MAG}elektrodvigatel#действие-магнитного-поля-на-проводник-с-током`, `${EMP}magnitnaya-indukciya#действие-магнитного-поля-на-проводник-с-током`] },
					{ code: '3.15', name: 'Опыты Фарадея, электромагнитная индукция, правило Ленца', links: [`${EMP}yavlenie-elektromagnitnoy-indukcii#явление-электромагнитной-индукции`, `${EMP}yavlenie-elektromagnitnoy-indukcii#правило-ленца`] },
					{ code: '3.16', name: 'Практические работы по электричеству', links: [`${EL}zakon-oma#измерение-сопротивления`, `${EL}zakon-oma#зависимость-силы-тока-от-напряжения`, `${EL}soedinenie-provodnikov#соберите-цепь-сами`, `${EL}rabota-i-moshchnost-toka#мощность-электрического-тока`] },
					{ code: '3.17', name: 'Явления природы: молния, электричество живых организмов, магнитное поле Земли, дрейф полюсов, полярное сияние', links: [`${MAG}magnitnoe-pole-zemli#магнитное-поле-земли`, `${MAG}magnitnoe-pole-zemli#магнитные-бури-и-полярные-сияния`, '10-klass/elektrodinamika/tok-v-sredah#виды-самостоятельного-разряда', '10-klass/elektrodinamika/potencial#где-это-встречается'] },
					{ code: '3.18', name: 'Электрические устройства: электроскоп, амперметр, вольтметр, реостат, счётчик энергии, лампы и нагреватели, предохранитель, электромагнит, двигатель, генератор', links: [`${EL}elektrizaciya#электроскоп-и-электрометр`, `${EL}sila-toka-napryazhenie-soprotivlenie#реостаты`, `${EL}rabota-i-moshchnost-toka#короткое-замыкание-и-предохранители`, `${MAG}elektromagnity#электромагниты`, `${MAG}elektrodvigatel#электродвигатель`, `${EMP}yavlenie-elektromagnitnoy-indukcii#индукционный-генератор`, `${EL}sila-toka-napryazhenie-soprotivlenie#амперметр`, `${EL}sila-toka-napryazhenie-soprotivlenie#вольтметр`, `${EL}rabota-i-moshchnost-toka#счётчик-электроэнергии`, `${EL}rabota-i-moshchnost-toka#лампы-и-нагреватели`] },
					{ code: '3.19', name: 'Электромагнитные волны и их шкала', links: [`${EMP}elektromagnitnye-volny-svet#электромагнитные-волны`, `${EMP}elektromagnitnye-volny-svet#шкала-электромагнитных-волн`] },
					{ code: '3.20', name: 'Луч света, прямолинейное распространение света', links: [`${SVET}istochniki-sveta#прямолинейное-распространение-света`] },
					{ code: '3.21', name: 'Закон отражения света, плоское зеркало', formulas: [{ name: 'Закон отражения', tex: [r`\beta = \alpha`], note: 'углы отражения и падения, от перпендикуляра к поверхности', extra: true }], links: [`${SVET}otrazhenie-sveta#закон-отражения-света`, `${SVET}otrazhenie-sveta#плоское-зеркало`] },
					{ code: '3.22', name: 'Закон преломления света', formulas: [{ name: 'Закон преломления', tex: [r`\dfrac{\sin\alpha}{\sin\gamma} = n_{21} = \dfrac{n_2}{n_1}`], note: r`$\alpha$ — угол падения, $\gamma$ — угол преломления`, extra: true }], links: [`${SVET}prelomlenie-sveta#закон-преломления-света`] },
					{ code: '3.23', name: 'Дисперсия света', links: [`${EMP}elektromagnitnye-volny-svet#дисперсия-света`] },
					{ code: '3.24', name: 'Линза, ход лучей, оптическая сила', formulas: [{ name: 'Оптическая сила линзы', tex: [r`D = \dfrac{1}{F}`] }], links: [`${SVET}linzy#фокус-линзы`, `${SVET}linzy#оптическая-сила-линзы`, `${SVET}linzy#построение-изображения`] },
					{ code: '3.25', name: 'Глаз и оптические приборы', links: [`${SVET}glaz-i-zrenie#как-устроен-глаз`, `${SVET}linzy#где-работают-линзы`] },
					{ code: '3.26', name: 'Практические работы со светом', links: [`${SVET}linzy#изображение-даваемое-линзой`, `${SVET}prelomlenie-sveta#закон-преломления-света`] },
					{ code: '3.27', name: 'Световые явления в природе: затмения, цвета тел, цвет неба, рефракция, радуга, мираж', note: 'Рефракция — искривление лучей света в воздухе разной плотности. Небо голубое, потому что воздух сильнее рассеивает синие и голубые лучи.', links: [`${SVET}istochniki-sveta#солнечные-и-лунные-затмения`, `${EMP}elektromagnitnye-volny-svet#цвета-тел`, `${SVET}prelomlenie-sveta#где-это-встречается`, `${EMP}elektromagnitnye-volny-svet#дисперсия-света`] },
					{ code: '3.28', name: 'Оптические устройства: очки, перископ, фотоаппарат, световод', links: [`${SVET}glaz-i-zrenie#очки`, `${SVET}otrazhenie-sveta#где-это-встречается`, `${SVET}linzy#где-работают-линзы`, `${SVET}prelomlenie-sveta#для-любознательных-полное-отражение`] },
				],
			},
		],
	},
	{
		id: 'kvantovye-yavleniya',
		code: '4',
		title: 'Квантовые явления',
		groups: [
			{
				topics: [
					{
						code: '4.1',
						name: 'Радиоактивность, альфа-, бета- и гамма-излучение, реакции распада',
						formulas: [
							{ name: 'Альфа-распад', tex: [r`{}^{A}_{Z}\mathrm{X} \to {}^{A-4}_{Z-2}\mathrm{Y} + {}^{4}_{2}\mathrm{He}`], extra: true },
							{ name: 'Бета-распад', tex: [r`{}^{A}_{Z}\mathrm{X} \to {}^{\;\;\,A}_{Z+1}\mathrm{Y} + {}^{\;\;0}_{-1}e`], extra: true },
						],
						links: [`${ATOM}radioaktivnost-modeli-atoma#три-вида-излучения`, `${ATOM}sostav-atomnogo-yadra#альфа-распад-и-бета-распад`],
					},
					{ code: '4.2', name: 'Опыт Резерфорда, планетарная модель атома', links: [`${ATOM}radioaktivnost-modeli-atoma#опыт-резерфорда`, `${ATOM}radioaktivnost-modeli-atoma#ядерная-модель-атома`] },
					{ code: '4.3', name: 'Состав ядра, изотопы', formulas: [{ name: 'Массовое число', tex: [r`A = Z + N`], note: r`$Z$ — число протонов, $N$ — число нейтронов`, extra: true }], links: [`${ATOM}sostav-atomnogo-yadra#состав-атомного-ядра`, `${ATOM}sostav-atomnogo-yadra#изотопы`] },
					{ code: '4.4', name: 'Период полураспада', formulas: [{ name: 'Закон радиоактивного распада', tex: [r`N = \dfrac{N_0}{2^{\,t/T}}`], note: r`$T$ — период полураспада`, extra: true }], links: [`${ATOM}yadernye-reakcii#закон-радиоактивного-распада`] },
					{ code: '4.5', name: 'Ядерные реакции, сохранение массового и зарядового чисел', links: [`${ATOM}yadernye-reakcii#ядерные-реакции`, `${ATOM}sostav-atomnogo-yadra#альфа-распад-и-бета-распад`] },
					{ code: '4.6', name: 'Естественный радиоактивный фон, космические лучи, действие излучения на человека', links: [`${ATOM}yadernye-reakcii#действие-излучения-на-живые-организмы`] },
					{ code: '4.7', name: 'Устройства: спектроскоп, дозиметр, камера Вильсона, ядерный реактор', note: 'Дозиметр измеряет дозу излучения, которую получил человек.', links: [`${ATOM}sostav-atomnogo-yadra#открытие-протона`, `${ATOM}yadernye-reakcii#ядерный-реактор`, `${ATOM}yadernye-reakcii#атомная-электростанция`, '11-klass/optika/izluchenie-i-spektry#спектральные-аппараты'] },
				],
			},
		],
	},
];

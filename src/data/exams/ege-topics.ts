/**
 * The codifier of the ЕГЭ 2027 (a0, section 2, table 3, pp. 7–19): every element with its code. The formulas are those of the codifier in the letters of the
 * textbook. The letters that differ (codifier → textbook): μ → M (molar mass), P → N (mechanical power), l → d (arm of a force), A → A′ (work of a gas),
 * β → γ (angle of refraction), m → k (order of a maximum), h/H → H/h (heights in a lens), ω → ω₀, q_max → q_m, I_max → I_m, U_max → U_m (circuit), U_зап → U_з. Each
 * is said in the note of its formula: in a written solution a letter of our own has to be explained (c4, p. 11, note 2).
 */
import type { Section } from './types.ts';

const r = String.raw;
const KIN = '10-klass/kinematika/';
const DIN = '10-klass/dinamika/';
const ZAK = '10-klass/zakony-sohraneniya/';
const MOL = '10-klass/molekulyarnaya-fizika/';
const EL = '10-klass/elektrodinamika/';
const MAG = '11-klass/elektrodinamika/';
const KOL = '11-klass/kolebaniya-i-volny/';
const OPT = '11-klass/optika/';
const KV = '11-klass/kvantovaya-fizika/';
const ATOM = '9-klass/atom-i-yadro/';
const TEP = '8-klass/teplovye-yavleniya/';
const AGR = '8-klass/agregatnye-sostoyaniya/';
const EL8 = '8-klass/elektricheskie-yavleniya/';
const SVET = '8-klass/svetovye-yavleniya/';
const DAV = '7-klass/davlenie/';
const VESH = '7-klass/stroenie-veshchestva/';

export const sections: Section[] = [
	{
		id: 'mehanika',
		code: '1',
		title: 'Механика',
		groups: [
			{
				code: '1.1',
				title: 'Кинематика',
				topics: [
					{ code: '1.1.1', name: 'Механическое движение и его относительность, система отсчёта', links: [`${KIN}sistema-otscheta#система-отсчёта`, `${KIN}sistema-otscheta#относительность-движения`] },
					{
						code: '1.1.2',
						name: 'Материальная точка, радиус-вектор, траектория, путь и перемещение',
						formulas: [
							{ name: 'Радиус-вектор', tex: [r`\vec r(t) = (x(t),\, y(t),\, z(t))`] },
							{ name: 'Перемещение', tex: [r`\vec s = \Delta\vec r = \vec r_2 - \vec r_1 = (\Delta x,\, \Delta y,\, \Delta z)`] },
							{ name: 'Сложение перемещений', tex: [r`\vec s = \vec s_1 + \vec s_2`], note: r`$\vec s_1$ — относительно подвижной системы отсчёта, $\vec s_2$ — перемещение самой этой системы` },
						],
						links: [`${KIN}sistema-otscheta#материальная-точка`, `${KIN}sistema-otscheta#способы-описания-движения`, `${KIN}sistema-otscheta#перемещение-и-его-проекции`],
					},
					{
						code: '1.1.3',
						name: 'Скорость, сложение скоростей, путь по графику скорости',
						formulas: [
							{ name: 'Скорость', tex: [r`\vec\upsilon = \dfrac{\Delta\vec r}{\Delta t} = \vec r^{\,\prime}(t)`, r`\upsilon_x = \dfrac{\Delta x}{\Delta t} = x'(t)`], note: r`при $\Delta t \to 0$` },
							{ name: 'Сложение скоростей', tex: [r`\vec\upsilon = \vec\upsilon_1 + \vec\upsilon_2`], note: r`$\vec\upsilon_1$ — относительно подвижной системы отсчёта, $\vec\upsilon_2$ — скорость самой этой системы` },
						],
						links: [`${KIN}ravnouskorennoe-dvizhenie#мгновенная-скорость`, `${KIN}sistema-otscheta#закон-сложения-скоростей`, `${KIN}ravnouskorennoe-dvizhenie#графики-равномерного-и-равноускоренного-движения`],
					},
					{
						code: '1.1.4',
						name: 'Ускорение',
						formulas: [{ name: 'Ускорение', tex: [r`\vec a = \dfrac{\Delta\vec\upsilon}{\Delta t} = \vec\upsilon^{\,\prime}(t)`, r`a_x = \dfrac{\Delta\upsilon_x}{\Delta t} = \upsilon_x'(t)`], note: r`при $\Delta t \to 0$` }],
						links: [`${KIN}ravnouskorennoe-dvizhenie#ускорение`, `${KIN}ravnouskorennoe-dvizhenie#скорость-и-ускорение-как-производные`],
					},
					{
						code: '1.1.5',
						name: 'Равномерное прямолинейное движение',
						formulas: [{ name: 'Равномерное движение', tex: [r`x = x_0 + \upsilon_x t`, r`\upsilon_x = \text{const}`] }],
						links: [`${KIN}ravnouskorennoe-dvizhenie#равномерное-прямолинейное-движение`],
					},
					{
						code: '1.1.6',
						name: 'Равноускоренное прямолинейное движение',
						formulas: [
							{ name: 'Координата', tex: [r`x = x_0 + \upsilon_{0x}t + \dfrac{a_x t^2}{2}`] },
							{ name: 'Скорость', tex: [r`\upsilon_x = \upsilon_{0x} + a_x t`, r`a_x = \text{const}`] },
							{ name: 'Без времени', tex: [r`\upsilon_{2x}^2 - \upsilon_{1x}^2 = 2a_x(x_2 - x_1)`] },
							{ name: 'Путь при движении в одну сторону', tex: [r`s = \dfrac{\upsilon_1 + \upsilon_2}{2}\,t`] },
						],
						links: [`${KIN}ravnouskorennoe-dvizhenie#равноускоренное-движение`, `${KIN}ravnouskorennoe-dvizhenie#перемещение-при-равноускоренном-движении`],
					},
					{
						code: '1.1.7',
						name: 'Свободное падение, тело, брошенное под углом к горизонту',
						formulas: [
							{ name: 'Координаты', tex: [r`x = x_0 + \upsilon_0\cos\alpha \cdot t`, r`y = y_0 + \upsilon_0\sin\alpha \cdot t - \dfrac{gt^2}{2}`] },
							{ name: 'Проекции скорости', tex: [r`\upsilon_x = \upsilon_0\cos\alpha`, r`\upsilon_y = \upsilon_0\sin\alpha - gt`] },
							{ name: 'Проекции ускорения', tex: [r`g_x = 0`, r`g_y = -g`], note: r`ось $Oy$ направлена вверх` },
						],
						links: [`${KIN}svobodnoe-padenie#уравнения-свободного-падения`, `${KIN}brosok-pod-uglom#скорость-и-координаты`],
					},
					{
						code: '1.1.8',
						name: 'Движение по окружности',
						formulas: [
							{ name: 'Линейная и угловая скорость', tex: [r`\upsilon = \omega R`, r`\omega = \dfrac{2\pi}{T} = 2\pi\nu`] },
							{ name: 'Период', tex: [r`T = \dfrac{2\pi R}{\upsilon}`] },
							{ name: 'Центростремительное ускорение', tex: [r`a_{\text{ц}} = \dfrac{\upsilon^2}{R} = \omega^2 R`] },
							{ name: 'Полное ускорение', tex: [r`\vec a = \vec a_\tau + \vec a_{\text{ц}}`], note: r`$\vec a_\tau$ направлено по касательной`, extra: true },
						],
						links: [`${KIN}dvizhenie-po-okruzhnosti#линейная-и-угловая-скорость`, `${KIN}dvizhenie-po-okruzhnosti#центростремительное-ускорение`, `${KIN}dvizhenie-po-okruzhnosti#неравномерное-движение-по-окружности`],
					},
					{ code: '1.1.9', name: 'Твёрдое тело: поступательное и вращательное движение', links: [`${KIN}sistema-otscheta#материальная-точка`, `${KIN}dvizhenie-po-okruzhnosti#линейная-и-угловая-скорость`, `${KIN}dvizhenie-po-okruzhnosti#качение-колеса`] },
				],
			},
			{
				code: '1.2',
				title: 'Динамика',
				topics: [
					{ code: '1.2.1', name: 'Инерциальные системы отсчёта, первый закон Ньютона, принцип относительности Галилея', links: [`${DIN}dinamika-zakony-nyutona#инерциальные-системы-отсчёта`] },
					{ code: '1.2.2', name: 'Масса и плотность', formulas: [{ name: 'Плотность', tex: [r`\rho = \dfrac{m}{V}`] }], links: ['7-klass/vzaimodeystvie-tel/inerciya-massa-plotnost#плотность'] },
					{ code: '1.2.3', name: 'Сила, сложение сил', formulas: [{ name: 'Равнодействующая', tex: [r`\vec F = \vec F_1 + \vec F_2 + \ldots`] }], links: [`${DIN}dinamika-zakony-nyutona#сила-сложение-сил`] },
					{
						code: '1.2.4',
						name: 'Второй закон Ньютона',
						formulas: [{ name: 'Второй закон Ньютона', tex: [r`\vec F = m\vec a`, r`\Delta\vec p = \vec F\Delta t`], note: r`вторая запись — при $\vec F = \text{const}$` }],
						links: [`${DIN}dinamika-zakony-nyutona#второй-закон-ньютона`, `${ZAK}impuls#импульс-силы`],
					},
					{ code: '1.2.5', name: 'Третий закон Ньютона', formulas: [{ name: 'Третий закон Ньютона', tex: [r`\vec F_{12} = -\vec F_{21}`] }], links: [`${DIN}dinamika-zakony-nyutona#третий-закон-ньютона`] },
					{
						code: '1.2.6',
						name: 'Всемирное тяготение, сила тяжести, центр тяжести',
						formulas: [
							{ name: 'Закон всемирного тяготения', tex: [r`F = G\dfrac{m_1 m_2}{r^2}`] },
							{ name: 'Сила тяжести на высоте', tex: [r`mg = G\dfrac{Mm}{(R + h)^2}`], note: r`$M$ и $R$ — масса и радиус планеты, $h$ — высота над её поверхностью` },
						],
						links: [`${DIN}sily-v-mehanike#сила-всемирного-тяготения`, '10-klass/statika/ravnovesie-tel#центр-тяжести'],
					},
					{ code: '1.2.7', name: 'Сила упругости, вес тела', formulas: [{ name: 'Закон Гука', tex: [r`F_x = -kx`] }], links: [`${DIN}uprugost-i-trenie#сила-упругости-закон-гука`, `${DIN}sily-v-mehanike#вес-тела-невесомость`] },
					{
						code: '1.2.8',
						name: 'Сила трения',
						formulas: [
							{ name: 'Трение скольжения', tex: [r`F_{\text{тр}} = \mu N`] },
							{ name: 'Трение покоя', tex: [r`F_{\text{тр}} \le \mu N`] },
						],
						links: [`${DIN}uprugost-i-trenie#сила-трения`],
					},
					{ code: '1.2.9', name: 'Давление', formulas: [{ name: 'Давление', tex: [r`p = \dfrac{F_\perp}{S}`], note: r`$F_\perp$ — составляющая силы, перпендикулярная поверхности` }], links: [`${DAV}davlenie-zakon-paskalya#давление`] },
				],
			},
			{
				code: '1.3',
				title: 'Статика',
				topics: [
					{ code: '1.3.1', name: 'Момент силы', formulas: [{ name: 'Момент силы', tex: [r`|M| = Fd`], note: r`$d$ — плечо силы (в кодификаторе $l$)` }], links: ['10-klass/statika/ravnovesie-tel#момент-силы-второе-условие-равновесия'] },
					{
						code: '1.3.2',
						name: 'Центр масс',
						formulas: [{ name: 'Центр масс', tex: [r`\vec r_c = \dfrac{m_1\vec r_1 + m_2\vec r_2 + \ldots}{m_1 + m_2 + \ldots}`] }],
						links: [`${ZAK}impuls#центр-масс`, '10-klass/statika/ravnovesie-tel#центр-тяжести'],
					},
					{ code: '1.3.3', name: 'Условия равновесия тела', formulas: [{ name: 'Равновесие', tex: [r`M_1 + M_2 + \ldots = 0`, r`\vec F_1 + \vec F_2 + \ldots = 0`] }], links: ['10-klass/statika/ravnovesie-tel#равновесие-первое-условие-равновесия', '10-klass/statika/ravnovesie-tel#момент-силы-второе-условие-равновесия'] },
					{ code: '1.3.4', name: 'Закон Паскаля', links: [`${DAV}davlenie-zakon-paskalya#закон-паскаля`] },
					{ code: '1.3.5', name: 'Давление в жидкости', formulas: [{ name: 'Давление на глубине', tex: [r`p = p_0 + \rho gh`], note: r`$p_0$ — давление на поверхности жидкости; в главе — давление только самой жидкости, $\rho gh$` }], links: [`${DAV}davlenie-v-zhidkosti#расчёт-давления-жидкости`] },
					{
						code: '1.3.6',
						name: 'Закон Архимеда, плавание тел',
						formulas: [
							{ name: 'Закон Архимеда', tex: [r`\vec F_{\text{А}} = -\vec P_{\text{вытесн}}`, r`F_{\text{А}} = \rho gV_{\text{вытесн}}`], note: r`$P_{\text{вытесн}}$, $V_{\text{вытесн}}$ — вес и объём вытесненной жидкости, $\rho$ — её плотность` },
							{ name: 'Тело плавает', tex: [r`F_{\text{А}} = mg`], extra: true },
						],
						links: [`${DAV}arhimedova-sila#закон-архимеда`, `${DAV}arhimedova-sila#плавание-тел`],
					},
				],
			},
			{
				code: '1.4',
				title: 'Законы сохранения в механике',
				topics: [
					{ code: '1.4.1', name: 'Импульс тела', formulas: [{ name: 'Импульс тела', tex: [r`\vec p = m\vec\upsilon`] }], links: [`${ZAK}impuls#импульс-тела`] },
					{ code: '1.4.2', name: 'Импульс системы тел', formulas: [{ name: 'Импульс системы тел', tex: [r`\vec p = \vec p_1 + \vec p_2 + \ldots`] }], links: [`${ZAK}impuls#закон-сохранения-импульса`] },
					{
						code: '1.4.3',
						name: 'Изменение и сохранение импульса, реактивное движение',
						formulas: [
							{ name: 'Изменение импульса системы', tex: [r`\Delta\vec p = \vec F_{1\,\text{внеш}}\Delta t + \vec F_{2\,\text{внеш}}\Delta t + \ldots`] },
							{ name: 'Закон сохранения импульса', tex: [r`\Delta(\vec p_1 + \vec p_2 + \ldots) = 0`], note: r`если $\vec F_{1\,\text{внеш}} + \vec F_{2\,\text{внеш}} + \ldots = 0$` },
						],
						links: [`${ZAK}impuls#закон-сохранения-импульса`, `${ZAK}impuls#реактивное-движение`],
					},
					{ code: '1.4.4', name: 'Работа силы', formulas: [{ name: 'Работа силы', tex: [r`A = Fs\cos\alpha = F_x\Delta x`], note: r`сила постоянна, $\alpha$ — угол между силой и перемещением; ось $Ox$ — вдоль перемещения` }], links: [`${ZAK}mehanicheskaya-energiya#работа-силы`] },
					{ code: '1.4.5', name: 'Мощность силы', formulas: [{ name: 'Мощность', tex: [r`N = \dfrac{\Delta A}{\Delta t} = F\upsilon\cos\alpha`], note: r`$\alpha$ — угол между силой и скоростью; в кодификаторе мощность — $P$` }], links: [`${ZAK}mehanicheskaya-energiya#мощность`] },
					{
						code: '1.4.6',
						name: 'Кинетическая энергия',
						formulas: [
							{ name: 'Кинетическая энергия', tex: [r`E_{\text{к}} = \dfrac{m\upsilon^2}{2} = \dfrac{p^2}{2m}`] },
							{ name: 'Теорема о кинетической энергии', tex: [r`\Delta E_{\text{к}} = A_1 + A_2 + \ldots`], note: 'справа — работы всех сил' },
						],
						links: [`${ZAK}mehanicheskaya-energiya#кинетическая-энергия`],
					},
					{
						code: '1.4.7',
						name: 'Потенциальная энергия',
						formulas: [
							{ name: 'Работа потенциальной силы', tex: [r`A = E_{\text{п}1} - E_{\text{п}2} = -\Delta E_{\text{п}}`] },
							{ name: 'Тело над Землёй', tex: [r`E_{\text{п}} = mgh`] },
							{ name: 'Пружина', tex: [r`E_{\text{п}} = \dfrac{kx^2}{2}`] },
						],
						links: [`${ZAK}mehanicheskaya-energiya#потенциальная-энергия`, `${ZAK}mehanicheskaya-energiya#энергия-деформированной-пружины`],
					},
					{
						code: '1.4.8',
						name: 'Изменение и сохранение механической энергии',
						formulas: [
							{ name: 'Механическая энергия', tex: [r`E = E_{\text{к}} + E_{\text{п}}`] },
							{ name: 'Изменение энергии', tex: [r`\Delta E = A_{\text{непот}}`], note: r`$A_{\text{непот}}$ — работа всех непотенциальных сил, например силы трения` },
							{ name: 'Закон сохранения энергии', tex: [r`\Delta E = 0`], note: r`если $A_{\text{непот}} = 0$` },
						],
						links: [`${ZAK}zakon-sohraneniya-mehanicheskoy-energii#закон-сохранения-механической-энергии`, `${ZAK}zakon-sohraneniya-mehanicheskoy-energii#работа-силы-трения-и-механическая-энергия`],
					},
				],
			},
			{
				code: '1.5',
				title: 'Механические колебания и волны',
				topics: [
					{
						code: '1.5.1',
						name: 'Гармонические колебания',
						formulas: [
							{ name: 'Координата', tex: [r`x = A\sin(\omega t + \varphi_0)`, r`x = A\cos(\omega t + \varphi_0)`], note: r`синус или косинус: начальная фаза $\varphi_0$ разная; в кодификаторе — синус` },
							{ name: 'Скорость и ускорение', tex: [r`\upsilon_x = x'(t)`, r`a_x = \upsilon_x'(t) = -\omega^2 x`] },
							{ name: 'Амплитуды скорости и ускорения', tex: [r`\upsilon_{\mathrm{max}} = \omega A`, r`a_{\mathrm{max}} = \omega^2 A = \omega\upsilon_{\mathrm{max}}`] },
							{ name: 'Динамика', tex: [r`ma_x = -kx`, r`k = m\omega^2`] },
							{ name: 'Энергия', tex: [r`\dfrac{m\upsilon^2}{2} + \dfrac{kx^2}{2} = \dfrac{m\upsilon_{\mathrm{max}}^2}{2} = \dfrac{kA^2}{2}`] },
						],
						links: [`${KOL}mehanicheskie-kolebaniya#гармонические-колебания`, `${KOL}mehanicheskie-kolebaniya#скорость-и-ускорение-при-гармонических-колебаниях`, `${KOL}energiya-kolebaniy#превращения-энергии-при-гармонических-колебаниях`],
					},
					{
						code: '1.5.2',
						name: 'Период и частота, маятники',
						formulas: [
							{ name: 'Период', tex: [r`T = \dfrac{2\pi}{\omega}`, r`T = \dfrac{1}{\nu}`] },
							{ name: 'Математический маятник', tex: [r`T = 2\pi\sqrt{\dfrac{l}{g}}`, r`\omega = \sqrt{\dfrac{g}{l}}`], note: 'колебания малые' },
							{ name: 'Пружинный маятник', tex: [r`T = 2\pi\sqrt{\dfrac{m}{k}}`, r`\omega = \sqrt{\dfrac{k}{m}}`] },
						],
						links: [`${KOL}mehanicheskie-kolebaniya#период-колебаний-маятников`],
					},
					{ code: '1.5.3', name: 'Вынужденные колебания, резонанс', links: [`${KOL}energiya-kolebaniy#вынужденные-колебания-резонанс`] },
					{
						code: '1.5.4',
						name: 'Поперечные и продольные волны, интерференция и дифракция волн',
						formulas: [{ name: 'Длина волны', tex: [r`\lambda = \upsilon T = \dfrac{\upsilon}{\nu}`] }],
						links: ['9-klass/kolebaniya-i-volny/volny-dlina-volny#поперечные-и-продольные-волны', `${KOL}mehanicheskie-volny#волна-в-упругой-среде`, `${KOL}interferenciya-voln#интерференция-волн`, `${KOL}interferenciya-voln#дифракция-волн`],
					},
					{ code: '1.5.5', name: 'Звук, скорость звука', links: ['9-klass/kolebaniya-i-volny/zvuk#звуковая-волна', `${KOL}mehanicheskie-volny#скорость-звука`] },
				],
			},
		],
	},
	{
		id: 'molekulyarnaya-fizika',
		code: '2',
		title: 'Молекулярная физика. Термодинамика',
		groups: [
			{
				code: '2.1',
				title: 'Молекулярная физика',
				topics: [
					{
						code: '2.1.1',
						name: 'Строение газов, жидкостей и твёрдых тел, количество вещества',
						formulas: [{ name: 'Количество вещества', tex: [r`\nu = \dfrac{N}{N_{\text{А}}}`, r`\nu = \dfrac{m}{M}`], note: r`$M$ — молярная масса (в кодификаторе $\mu$)` }],
						links: [`${VESH}tri-sostoyaniya-veshchestva#как-расположены-и-движутся-молекулы`, `${MOL}osnovy-mkt#масса-и-размеры-молекул`],
					},
					{ code: '2.1.2', name: 'Тепловое движение атомов и молекул', links: [`${MOL}osnovy-mkt#основные-положения-мкт`] },
					{ code: '2.1.3', name: 'Взаимодействие частиц вещества', links: [`${VESH}vzaimodeystvie-molekul#притяжение-молекул`, `${MOL}osnovy-mkt#основные-положения-мкт`] },
					{ code: '2.1.4', name: 'Диффузия, броуновское движение', links: [`${VESH}molekuly-diffuziya#диффузия`, `${VESH}molekuly-diffuziya#броуновское-движение`] },
					{ code: '2.1.5', name: 'Идеальный газ в МКТ', links: [`${MOL}gazovye-zakony#идеальный-газ`] },
					{
						code: '2.1.6',
						name: 'Основное уравнение МКТ',
						formulas: [
							{ name: 'Основное уравнение МКТ', tex: [r`p = \dfrac{1}{3}m_0 n\overline{\upsilon^2}`, r`p = \dfrac{2}{3}n\overline{E}`], note: r`$\overline{E}$ — средняя кинетическая энергия поступательного движения молекулы` },
							{ name: 'Масса молекулы, концентрация', tex: [r`m_0 = \dfrac{M}{N_{\text{А}}}`, r`n = \dfrac{N}{V}`] },
						],
						links: [`${MOL}osnovy-mkt#давление-газа-основное-уравнение-мкт`],
					},
					{ code: '2.1.7', name: 'Абсолютная температура', formulas: [{ name: 'Абсолютная температура', tex: [r`T = t + 273`], note: r`$T$ в кельвинах, $t$ в градусах Цельсия` }], links: [`${MOL}osnovy-mkt#температура-и-тепловое-равновесие`] },
					{ code: '2.1.8', name: 'Температура и энергия молекул', formulas: [{ name: 'Средняя энергия молекулы', tex: [r`\overline{E} = \dfrac{m_0\overline{\upsilon^2}}{2} = \dfrac{3}{2}kT`] }], links: [`${MOL}osnovy-mkt#температура-и-тепловое-равновесие`, `${MOL}osnovy-mkt#скорости-молекул`] },
					{ code: '2.1.9', name: 'Давление, концентрация и температура газа', formulas: [{ name: 'Давление газа', tex: [r`p = nkT`] }], links: [`${MOL}osnovy-mkt#температура-и-тепловое-равновесие`] },
					{
						code: '2.1.10',
						name: 'Уравнение состояния и внутренняя энергия идеального газа',
						formulas: [
							{ name: 'Уравнение Менделеева — Клапейрона', tex: [r`pV = \dfrac{m}{M}RT`, r`pV = \nu RT`, r`pV = NkT`, r`p = \dfrac{\rho RT}{M}`] },
							{ name: 'Постоянное количество газа', tex: [r`\dfrac{pV}{T} = \text{const}`], note: r`при $\nu = \text{const}$` },
							{ name: 'Внутренняя энергия одноатомного газа', tex: [r`U = \dfrac{3}{2}\nu RT`, r`U = \dfrac{3}{2}NkT`, r`U = \dfrac{3}{2}\dfrac{m}{M}RT`, r`U = \dfrac{3}{2}pV`, r`U = \nu c_V T`], note: r`$c_V$ — молярная теплоёмкость газа при постоянном объёме` },
						],
						links: [`${MOL}gazovye-zakony#уравнение-состояния-идеального-газа`, `${MOL}osnovy-termodinamiki#внутренняя-энергия-идеального-газа`],
					},
					{ code: '2.1.11', name: 'Закон Дальтона', formulas: [{ name: 'Закон Дальтона', tex: [r`p = p_1 + p_2 + \ldots`] }], links: [`${MOL}nasyshchennyy-par#влажность-воздуха`] },
					{
						code: '2.1.12',
						name: 'Изопроцессы и их графики',
						formulas: [
							{ name: 'Изотерма', tex: [r`pV = \text{const}`], note: r`$T = \text{const}$, $\nu = \text{const}$` },
							{ name: 'Изохора', tex: [r`\dfrac{p}{T} = \text{const}`], note: r`$V = \text{const}$, $\nu = \text{const}$` },
							{ name: 'Изобара', tex: [r`\dfrac{V}{T} = \text{const}`], note: r`$p = \text{const}$, $\nu = \text{const}$` },
						],
						links: [`${MOL}gazovye-zakony#изопроцессы`, `${MOL}gazovye-zakony#закон-бойля--мариотта`, `${MOL}gazovye-zakony#закон-шарля`, `${MOL}gazovye-zakony#закон-гей-люссака`],
					},
					{ code: '2.1.13', name: 'Насыщенный и ненасыщенный пар', links: [`${MOL}nasyshchennyy-par#насыщенный-пар`, `${MOL}nasyshchennyy-par#давление-насыщенного-пара-и-температура`] },
					{
						code: '2.1.14',
						name: 'Влажность воздуха',
						formulas: [{ name: 'Относительная влажность', tex: [r`\varphi = \dfrac{p}{p_{\text{н}}}`, r`\varphi = \dfrac{\rho}{\rho_{\text{н}}}`], note: r`$p_{\text{н}}$, $\rho_{\text{н}}$ — давление и плотность насыщенного пара при той же температуре; в процентах — умножить на 100 %` }],
						links: [`${MOL}nasyshchennyy-par#влажность-воздуха`],
					},
					{ code: '2.1.15', name: 'Испарение и конденсация, кипение', links: [`${AGR}vlazhnost#испарение`, `${AGR}isparenie-i-kipenie#кипение`, `${MOL}nasyshchennyy-par#кипение`] },
					{ code: '2.1.16', name: 'Плавление и кристаллизация', links: [`${AGR}plavlenie#плавление-и-отвердевание`] },
					{ code: '2.1.17', name: 'Энергия при переходе вещества из одного состояния в другое', links: [`${AGR}isparenie-i-kipenie#график-агрегатных-переходов`] },
				],
			},
			{
				code: '2.2',
				title: 'Термодинамика',
				topics: [
					{ code: '2.2.1', name: 'Тепловое равновесие и температура', links: [`${MOL}osnovy-mkt#температура-и-тепловое-равновесие`] },
					{ code: '2.2.2', name: 'Внутренняя энергия', links: [`${TEP}vnutrennyaya-energiya#внутренняя-энергия`, `${MOL}osnovy-termodinamiki#внутренняя-энергия-идеального-газа`] },
					{ code: '2.2.3', name: 'Теплопередача: теплопроводность, конвекция, излучение', links: [`${TEP}vnutrennyaya-energiya#три-вида-теплопередачи`] },
					{ code: '2.2.4', name: 'Количество теплоты, удельная теплоёмкость', formulas: [{ name: 'Нагревание и остывание', tex: [r`Q = cm\Delta T`] }], links: [`${TEP}kolichestvo-teploty#удельная-теплоёмкость`] },
					{
						code: '2.2.5',
						name: 'Удельная теплота парообразования, плавления, сгорания',
						formulas: [
							{ name: 'Парообразование', tex: [r`Q = Lm`] },
							{ name: 'Плавление', tex: [r`Q = \lambda m`] },
							{ name: 'Сгорание топлива', tex: [r`Q = qm`] },
						],
						links: [`${AGR}isparenie-i-kipenie#удельная-теплота-парообразования`, `${AGR}plavlenie#удельная-теплота-плавления`, `${TEP}energiya-topliva#удельная-теплота-сгорания`],
					},
					{ code: '2.2.6', name: 'Работа в термодинамике', formulas: [{ name: 'Работа газа', tex: [r`A' = p\Delta V`], note: r`$A'$ — работа газа (в кодификаторе $A$); на графике $p(V)$ это площадь под линией` }], links: [`${MOL}osnovy-termodinamiki#работа-в-термодинамике`] },
					{
						code: '2.2.7',
						name: 'Первый закон термодинамики, адиабата',
						formulas: [
							{ name: 'Первый закон термодинамики', tex: [r`Q = \Delta U + A' = (U_2 - U_1) + A'`] },
							{ name: 'Адиабатный процесс', tex: [r`Q = 0`, r`A' = U_1 - U_2 = -\Delta U`] },
						],
						links: [`${MOL}osnovy-termodinamiki#первый-закон-термодинамики`, `${MOL}osnovy-termodinamiki#первый-закон-термодинамики-для-изопроцессов`],
					},
					{ code: '2.2.8', name: 'Второй закон термодинамики, необратимые процессы', links: [`${MOL}osnovy-termodinamiki#необратимость-процессов-второй-закон-термодинамики`] },
					{
						code: '2.2.9',
						name: 'Тепловые машины и их КПД',
						formulas: [{ name: 'КПД', tex: [r`\eta = \dfrac{A'}{Q_1} = \dfrac{Q_1 - |Q_2|}{Q_1} = 1 - \dfrac{|Q_2|}{Q_1}`], note: r`за цикл: $A'$ — работа газа, $Q_1$ получено от нагревателя, $|Q_2|$ отдано холодильнику` }],
						links: [`${MOL}osnovy-termodinamiki#тепловые-двигатели`],
					},
					{ code: '2.2.10', name: 'Наибольший КПД, цикл Карно', formulas: [{ name: 'Наибольший КПД', tex: [r`\eta_{\mathrm{max}} = \dfrac{T_1 - T_2}{T_1} = 1 - \dfrac{T_2}{T_1}`], note: r`$T_1$ — температура нагревателя, $T_2$ — холодильника` }], links: [`${MOL}osnovy-termodinamiki#наибольший-кпд-цикл-карно`] },
					{ code: '2.2.11', name: 'Уравнение теплового баланса', formulas: [{ name: 'Тепловой баланс', tex: [r`Q_1 + Q_2 + Q_3 + \ldots = 0`], note: r`у тела, которое отдаёт теплоту, $Q < 0$` }], links: [`${TEP}kolichestvo-teploty#теплообмен-и-уравнение-теплового-баланса`] },
				],
			},
		],
	},
	{
		id: 'elektrodinamika',
		code: '3',
		title: 'Электродинамика',
		groups: [
			{
				code: '3.1',
				title: 'Электрическое поле',
				topics: [
					{
						code: '3.1.1',
						name: 'Электризация тел, закон сохранения заряда',
						formulas: [{ name: 'Закон сохранения заряда', tex: [r`q_1 + q_2 + \ldots = \text{const}`], note: 'если тела не обмениваются зарядом с другими телами', extra: true }],
						links: [`${EL}elektrostatika#электрический-заряд-закон-сохранения-заряда`, `${EL8}elektrizaciya#электризация-тел`],
					},
					{
						code: '3.1.2',
						name: 'Закон Кулона',
						formulas: [{ name: 'Закон Кулона', tex: [r`F = k\dfrac{|q_1||q_2|}{\varepsilon r^2}`, r`F = \dfrac{1}{4\pi\varepsilon\varepsilon_0}\cdot\dfrac{|q_1||q_2|}{r^2}`], note: r`$\varepsilon$ — диэлектрическая проницаемость вещества, в вакууме $\varepsilon = 1$` }],
						links: [`${EL}elektrostatika#закон-кулона`],
					},
					{ code: '3.1.3', name: 'Электрическое поле и его действие на заряды', links: [`${EL}elektrostatika#электрическое-поле-напряжённость`] },
					{
						code: '3.1.4',
						name: 'Напряжённость, поле точечного заряда, линии напряжённости',
						formulas: [
							{ name: 'Напряжённость', tex: [r`\vec E = \dfrac{\vec F}{q}`], note: r`$q$ — пробный заряд` },
							{ name: 'Поле точечного заряда', tex: [r`E_r = k\dfrac{q}{\varepsilon r^2}`], note: r`$E_r$ — проекция на направление от заряда: у отрицательного заряда $E_r < 0$` },
							{ name: 'Однородное поле', tex: [r`\vec E = \text{const}`] },
						],
						links: [`${EL}elektrostatika#электрическое-поле-напряжённость`, `${EL}elektrostatika#линии-напряжённости`],
					},
					{
						code: '3.1.5',
						name: 'Потенциал, разность потенциалов, напряжение',
						formulas: [
							{ name: 'Работа поля', tex: [r`A = q(\varphi_1 - \varphi_2) = -q\Delta\varphi = qU`] },
							{ name: 'Энергия заряда в поле', tex: [r`W_{\text{п}} = q\varphi`, r`A = -\Delta W_{\text{п}}`] },
							{ name: 'Потенциал', tex: [r`\varphi = \dfrac{W_{\text{п}}}{q}`] },
							{ name: 'Напряжение в однородном поле', tex: [r`U = Ed`], note: r`$d$ — расстояние вдоль линии напряжённости` },
						],
						links: [`${EL}potencial#работа-электростатического-поля`, `${EL}potencial#потенциал-разность-потенциалов`, `${EL}potencial#связь-напряжённости-и-напряжения`],
					},
					{ code: '3.1.6', name: 'Принцип суперпозиции полей', formulas: [{ name: 'Суперпозиция полей', tex: [r`\vec E = \vec E_1 + \vec E_2 + \ldots`, r`\varphi = \varphi_1 + \varphi_2 + \ldots`] }], links: [`${EL}elektrostatika#принцип-суперпозиции-полей`] },
					{ code: '3.1.7', name: 'Проводники в электростатическом поле', formulas: [{ name: 'Равновесие зарядов', tex: [r`\vec E = 0`, r`\varphi = \text{const}`], note: r`поле — внутри проводника, потенциал — внутри и на поверхности` }], links: [`${EL}elektrostatika#проводники`, `${EL}potencial#поле-и-потенциал-заряженного-шара`] },
					{ code: '3.1.8', name: 'Диэлектрики в электростатическом поле', formulas: [{ name: 'Диэлектрическая проницаемость', tex: [r`\varepsilon = \dfrac{E_0}{E}`], note: r`$E_0$ — напряжённость в вакууме, $E$ — в диэлектрике`, extra: true }], links: [`${EL}elektrostatika#диэлектрики`] },
					{
						code: '3.1.9',
						name: 'Конденсатор, электроёмкость',
						formulas: [
							{ name: 'Электроёмкость', tex: [r`C = \dfrac{q}{U}`] },
							{ name: 'Плоский конденсатор', tex: [r`C = \dfrac{\varepsilon\varepsilon_0 S}{d}`] },
							{ name: 'Плоский воздушный конденсатор', tex: [r`C = \dfrac{\varepsilon_0 S}{d}`] },
						],
						links: [`${EL}kondensatory#конденсатор`, `${EL}kondensatory#ёмкость-плоского-конденсатора`],
					},
					{
						code: '3.1.10',
						name: 'Соединение конденсаторов',
						formulas: [
							{ name: 'Параллельное', tex: [r`q = q_1 + q_2 + \ldots`, r`U_1 = U_2 = \ldots`, r`C = C_1 + C_2 + \ldots`] },
							{ name: 'Последовательное', tex: [r`U = U_1 + U_2 + \ldots`, r`q_1 = q_2 = \ldots`, r`\dfrac{1}{C} = \dfrac{1}{C_1} + \dfrac{1}{C_2} + \ldots`] },
						],
						links: [`${EL}kondensatory#соединение-конденсаторов`],
					},
					{ code: '3.1.11', name: 'Энергия заряженного конденсатора', formulas: [{ name: 'Энергия конденсатора', tex: [r`W = \dfrac{qU}{2} = \dfrac{CU^2}{2} = \dfrac{q^2}{2C}`] }], links: [`${EL}kondensatory#энергия-заряженного-конденсатора`] },
				],
			},
			{
				code: '3.2',
				title: 'Законы постоянного тока',
				topics: [
					{ code: '3.2.1', name: 'Сила тока', formulas: [{ name: 'Сила тока', tex: [r`I = \dfrac{\Delta q}{\Delta t}`], note: r`при $\Delta t \to 0$` }, { name: 'Постоянный ток', tex: [r`I = \text{const}`, r`q = It`] }], links: [`${EL}zakony-postoyannogo-toka#электрический-ток-сила-тока`] },
					{ code: '3.2.2', name: 'Условия существования тока, напряжение и ЭДС', links: [`${EL}zakony-postoyannogo-toka#электрический-ток-сила-тока`, `${EL8}elektricheskiy-tok#источники-тока`, `${EL}zakon-oma-dlya-polnoy-cepi#электродвижущая-сила`] },
					{ code: '3.2.3', name: 'Закон Ома для участка цепи', formulas: [{ name: 'Закон Ома', tex: [r`I = \dfrac{U}{R}`] }], links: [`${EL}zakony-postoyannogo-toka#закон-ома-для-участка-цепи`] },
					{ code: '3.2.4', name: 'Сопротивление проводника', formulas: [{ name: 'Сопротивление', tex: [r`R = \rho\dfrac{l}{S}`], note: r`$\rho$ — удельное сопротивление` }], links: [`${EL8}sila-toka-napryazhenie-soprotivlenie#расчёт-сопротивления`] },
					{ code: '3.2.5', name: 'ЭДС и внутреннее сопротивление источника', formulas: [{ name: 'ЭДС', tex: [r`\mathcal{E} = \dfrac{A_{\text{ст}}}{q}`], note: r`$A_{\text{ст}}$ — работа сторонних сил` }], links: [`${EL}zakon-oma-dlya-polnoy-cepi#электродвижущая-сила`, `${EL}zakon-oma-dlya-polnoy-cepi#закон-ома-для-полной-цепи`] },
					{ code: '3.2.6', name: 'Закон Ома для полной цепи', formulas: [{ name: 'Полная цепь', tex: [r`\mathcal{E} = IR + Ir`, r`I = \dfrac{\mathcal{E}}{R + r}`] }], links: [`${EL}zakon-oma-dlya-polnoy-cepi#закон-ома-для-полной-цепи`] },
					{
						code: '3.2.7',
						name: 'Соединение проводников',
						formulas: [
							{ name: 'Параллельное', tex: [r`I = I_1 + I_2 + \ldots`, r`U_1 = U_2 = \ldots`, r`\dfrac{1}{R} = \dfrac{1}{R_1} + \dfrac{1}{R_2} + \ldots`] },
							{ name: 'Последовательное', tex: [r`U = U_1 + U_2 + \ldots`, r`I_1 = I_2 = \ldots`, r`R = R_1 + R_2 + \ldots`] },
						],
						links: [`${EL}zakony-postoyannogo-toka#соединение-проводников`, `${EL}zakony-postoyannogo-toka#смешанное-соединение`],
					},
					{
						code: '3.2.8',
						name: 'Работа тока, закон Джоуля — Ленца',
						formulas: [
							{ name: 'Работа тока', tex: [r`A = IUt`] },
							{ name: 'Закон Джоуля — Ленца', tex: [r`Q = I^2Rt`] },
							{ name: 'На резисторе', tex: [r`Q = A = I^2Rt = IUt = \dfrac{U^2}{R}t`] },
						],
						links: [`${EL8}rabota-i-moshchnost-toka#работа-электрического-тока`, `${EL8}rabota-i-moshchnost-toka#закон-джоуля--ленца`],
					},
					{
						code: '3.2.9',
						name: 'Мощность тока и источника',
						formulas: [
							{ name: 'Мощность тока', tex: [r`P = \dfrac{\Delta A}{\Delta t} = IU`], note: r`при $\Delta t \to 0$` },
							{ name: 'На резисторе', tex: [r`P = I^2R = \dfrac{U^2}{R} = IU`] },
							{ name: 'Мощность источника', tex: [r`P = \dfrac{\Delta A_{\text{ст}}}{\Delta t} = \mathcal{E}I`] },
						],
						links: [`${EL}zakony-postoyannogo-toka#мощность-при-соединении-проводников`, `${EL}zakon-oma-dlya-polnoy-cepi#мощность-и-кпд-источника`],
					},
					{ code: '3.2.10', name: 'Ток в металлах, электролитах, газах и полупроводниках, диод', links: [`${EL}tok-v-sredah#электрический-ток-в-металлах`, `${EL}tok-v-sredah#электрический-ток-в-жидкостях`, `${EL}tok-v-sredah#электрический-ток-в-газах`, `${EL}tok-v-sredah#электрический-ток-в-полупроводниках`, `${EL}tok-v-sredah#pn-переход-диод`] },
				],
			},
			{
				code: '3.3',
				title: 'Магнитное поле',
				topics: [
					{ code: '3.3.1', name: 'Магнитное поле и его линии, взаимодействие магнитов', formulas: [{ name: 'Суперпозиция полей', tex: [r`\vec B = \vec B_1 + \vec B_2 + \ldots`] }], links: ['8-klass/elektromagnitnye-yavleniya/postoyannye-magnity#взаимодействие-магнитов', `${MAG}magnitnoe-pole#вектор-магнитной-индукции`, `${MAG}magnitnoe-pole#принцип-суперпозиции`] },
					{ code: '3.3.2', name: 'Опыт Эрстеда, поле провода, витка и катушки с током', links: ['8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-toka#магнитное-поле', '8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-toka#магнитное-поле-прямого-тока', '8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-toka#магнитное-поле-катушки-с-током', `${MAG}magnitnoe-pole#линии-магнитной-индукции`] },
					{ code: '3.3.3', name: 'Сила Ампера', formulas: [{ name: 'Сила Ампера', tex: [r`F_{\text{А}} = BIl\sin\alpha`], note: r`$\alpha$ — угол между проводником и $\vec B$` }], links: [`${MAG}magnitnoe-pole#сила-ампера`] },
					{
						code: '3.3.4',
						name: 'Сила Лоренца, движение частицы в магнитном поле',
						formulas: [
							{ name: 'Сила Лоренца', tex: [r`F_{\text{Л}} = |q|\upsilon B\sin\alpha`], note: r`$\alpha$ — угол между $\vec\upsilon$ и $\vec B$` },
							{ name: 'Окружность частицы', tex: [r`r = \dfrac{m\upsilon}{|q|B}`, r`T = \dfrac{2\pi m}{|q|B}`], note: r`при $\vec\upsilon \perp \vec B$; выводится из $|q|\upsilon B = \dfrac{m\upsilon^2}{r}$`, extra: true },
						],
						links: [`${MAG}sila-lorenca#сила-лоренца`, `${MAG}sila-lorenca#движение-заряженной-частицы-в-магнитном-поле`],
					},
				],
			},
			{
				code: '3.4',
				title: 'Электромагнитная индукция',
				topics: [
					{ code: '3.4.1', name: 'Магнитный поток', formulas: [{ name: 'Магнитный поток', tex: [r`\Phi = B_n S = BS\cos\alpha`], note: r`$\alpha$ — угол между $\vec B$ и нормалью $\vec n$ к поверхности` }], links: [`${MAG}elektromagnitnaya-indukciya#магнитный-поток`] },
					{ code: '3.4.2', name: 'Явление электромагнитной индукции, ЭДС индукции', links: [`${MAG}elektromagnitnaya-indukciya#электромагнитная-индукция`] },
					{ code: '3.4.3', name: 'Закон электромагнитной индукции', formulas: [{ name: 'ЭДС индукции', tex: [r`\mathcal{E}_i = -\dfrac{\Delta\Phi}{\Delta t} = -\Phi'(t)`], note: r`при $\Delta t \to 0$` }], links: [`${MAG}elektromagnitnaya-indukciya#закон-электромагнитной-индукции`] },
					{ code: '3.4.4', name: 'ЭДС индукции в движущемся проводнике', formulas: [{ name: 'Движущийся проводник', tex: [r`|\mathcal{E}_i| = B\upsilon l\sin\alpha`], note: r`$\vec\upsilon \perp \vec l$; $\alpha$ — угол между $\vec B$ и плоскостью, в которой лежат $\vec l$ и $\vec\upsilon$ (в главе — $\beta$)` }, { name: 'Все направления перпендикулярны', tex: [r`|\mathcal{E}_i| = B\upsilon l`], note: r`$\vec l \perp \vec B$, $\vec\upsilon \perp \vec B$` }], links: [`${MAG}samoindukciya#эдс-индукции-в-движущихся-проводниках`] },
					{ code: '3.4.5', name: 'Правило Ленца', links: [`${MAG}elektromagnitnaya-indukciya#правило-ленца`] },
					{
						code: '3.4.6',
						name: 'Индуктивность, самоиндукция',
						formulas: [
							{ name: 'Индуктивность', tex: [r`L = \dfrac{\Phi}{I}`, r`\Phi = LI`] },
							{ name: 'ЭДС самоиндукции', tex: [r`\mathcal{E}_{is} = -L\dfrac{\Delta I}{\Delta t} = -LI'(t)`], note: r`при $\Delta t \to 0$` },
						],
						links: [`${MAG}samoindukciya#самоиндукция`],
					},
					{ code: '3.4.7', name: 'Энергия магнитного поля катушки', formulas: [{ name: 'Энергия поля катушки', tex: [r`W = \dfrac{LI^2}{2} = \dfrac{\Phi^2}{2L}`] }], links: [`${MAG}samoindukciya#энергия-магнитного-поля`] },
				],
			},
			{
				code: '3.5',
				title: 'Электромагнитные колебания и волны',
				topics: [
					{
						code: '3.5.1',
						name: 'Колебательный контур',
						formulas: [
							{ name: 'Заряд конденсатора', tex: [r`q = q_m\sin(\omega_0 t + \varphi_0)`] },
							{ name: 'Сила тока', tex: [r`i = q'(t) = \omega_0 q_m\cos(\omega_0 t + \varphi_0) = I_m\cos(\omega_0 t + \varphi_0)`] },
							{ name: 'Формула Томсона', tex: [r`T = 2\pi\sqrt{LC}`, r`\omega_0 = \dfrac{2\pi}{T} = \dfrac{1}{\sqrt{LC}}`] },
							{ name: 'Амплитуды', tex: [r`q_m = \dfrac{I_m}{\omega_0}`], note: r`в кодификаторе $q_{\mathrm{max}}$, $I_{\mathrm{max}}$ и $\omega$` },
						],
						links: [`${KOL}elektromagnitnye-kolebaniya#свободные-электромагнитные-колебания`, `${KOL}elektromagnitnye-kolebaniya#гармонические-колебания-в-контуре-формула-томсона`],
					},
					{ code: '3.5.2', name: 'Энергия колебательного контура', formulas: [{ name: 'Сохранение энергии', tex: [r`\dfrac{Cu^2}{2} + \dfrac{Li^2}{2} = \dfrac{CU_m^2}{2} = \dfrac{LI_m^2}{2} = \text{const}`], note: r`в кодификаторе $U_{\mathrm{max}}$, $I_{\mathrm{max}}$` }], links: [`${KOL}elektromagnitnye-kolebaniya#превращения-энергии`] },
					{ code: '3.5.3', name: 'Вынужденные электромагнитные колебания, резонанс', links: [`${KOL}peremennyy-tok#резонанс-в-электрической-цепи`] },
					{ code: '3.5.4', name: 'Переменный ток, производство и передача электроэнергии', links: [`${KOL}peremennyy-tok#переменный-ток`, '9-klass/elektromagnitnoe-pole/peremennyy-tok-transformator#передача-электроэнергии'] },
					{ code: '3.5.5', name: 'Электромагнитные волны и их свойства', formulas: [{ name: 'Направления в вакууме', tex: [r`\vec E \perp \vec B \perp \vec c`] }], links: [`${KOL}elektromagnitnye-volny#направление-электромагнитной-волны`, `${KOL}elektromagnitnye-volny#свойства-электромагнитных-волн`] },
					{ code: '3.5.6', name: 'Шкала электромагнитных волн', links: [`${KOL}elektromagnitnye-volny#шкала-электромагнитных-волн`] },
				],
			},
			{
				code: '3.6',
				title: 'Оптика',
				topics: [
					{ code: '3.6.1', name: 'Прямолинейное распространение света', links: [`${SVET}istochniki-sveta#прямолинейное-распространение-света`] },
					{ code: '3.6.2', name: 'Закон отражения света', formulas: [{ name: 'Отражение', tex: [r`\beta = \alpha`], note: 'углы отражения и падения, от перпендикуляра к поверхности' }], links: [`${OPT}zakony-otrazheniya-i-prelomleniya#закон-отражения-света`] },
					{ code: '3.6.3', name: 'Изображение в плоском зеркале', links: [`${SVET}otrazhenie-sveta#плоское-зеркало`] },
					{
						code: '3.6.4',
						name: 'Закон преломления света, ход лучей в призме',
						formulas: [
							{ name: 'Преломление', tex: [r`n_1\sin\alpha = n_2\sin\gamma`], note: r`$\gamma$ — угол преломления (в кодификаторе $\beta$)` },
							{ name: 'Абсолютный показатель преломления', tex: [r`n = \dfrac{c}{\upsilon}`] },
							{ name: 'Относительный показатель преломления', tex: [r`n_{21} = \dfrac{n_2}{n_1} = \dfrac{\upsilon_1}{\upsilon_2}`] },
							{ name: 'Свет одного цвета в двух средах', tex: [r`\nu_1 = \nu_2`, r`n_1\lambda_1 = n_2\lambda_2`] },
						],
						links: [`${OPT}zakony-otrazheniya-i-prelomleniya#закон-преломления-света`, `${OPT}zakony-otrazheniya-i-prelomleniya#призма`],
					},
					{ code: '3.6.5', name: 'Полное отражение', formulas: [{ name: 'Предельный угол', tex: [r`\sin\alpha_0 = \dfrac{n_2}{n_1}`, r`\sin\alpha_0 = \dfrac{1}{n_1}`], note: r`свет идёт из среды 1 в среду 2, $n_2 < n_1$; вторая запись — для выхода света в воздух; в кодификаторе угол $\alpha_{\text{пр}}$` }], links: [`${OPT}zakony-otrazheniya-i-prelomleniya#полное-отражение`] },
					{ code: '3.6.6', name: 'Линзы, оптическая сила', formulas: [{ name: 'Оптическая сила', tex: [r`D = \dfrac{1}{F}`] }], links: [`${SVET}linzy#фокус-линзы`, `${SVET}linzy#оптическая-сила-линзы`] },
					{
						code: '3.6.7',
						name: 'Формула тонкой линзы, увеличение',
						formulas: [
							{ name: 'Формула тонкой линзы', tex: [r`\dfrac{1}{d} + \dfrac{1}{f} = \dfrac{1}{F}`], note: r`расстояние $f$ до мнимого изображения — со знаком «минус»` },
							{ name: 'Увеличение', tex: [r`\Gamma = \dfrac{H}{h} = \dfrac{|f|}{d}`], note: r`$H$ — высота изображения, $h$ — предмета (в кодификаторе наоборот)` },
							{ name: 'Рассеивающая линза', tex: [r`D < 0`, r`F = \dfrac{1}{D} < 0`, r`\Gamma < 1`] },
						],
						links: [`${OPT}opticheskie-pribory#формула-тонкой-линзы-правило-знаков`, `${SVET}linzy#формула-тонкой-линзы`],
					},
					{ code: '3.6.8', name: 'Построение изображений в линзах и системах линз', links: [`${SVET}linzy#построение-изображения`, `${OPT}opticheskie-pribory#тонкая-линза-фокальная-плоскость`, `${OPT}opticheskie-pribory#система-линз`] },
					{ code: '3.6.9', name: 'Фотоаппарат и глаз', links: [`${SVET}linzy#где-работают-линзы`, `${SVET}glaz-i-zrenie#как-устроен-глаз`] },
					{
						code: '3.6.10',
						name: 'Интерференция света',
						formulas: [
							{ name: 'Максимумы', tex: [r`\Delta d = 2k\dfrac{\lambda}{2} = k\lambda`], note: r`$\Delta d$ — разность хода, $k = 0, \pm1, \pm2, \ldots$ (в кодификаторе $\Delta$ и $m$); источники колеблются в одинаковой фазе` },
							{ name: 'Минимумы', tex: [r`\Delta d = (2k + 1)\dfrac{\lambda}{2}`], note: r`$k = 0, \pm1, \pm2, \ldots$` },
						],
						links: [`${OPT}interferenciya-sveta#интерференция-света`],
					},
					{ code: '3.6.11', name: 'Дифракция света, дифракционная решётка', formulas: [{ name: 'Главные максимумы решётки', tex: [r`d\sin\varphi = k\lambda`], note: r`$d$ — период решётки, $k = 0, \pm1, \pm2, \ldots$ (в кодификаторе $m$); свет падает перпендикулярно решётке` }], links: [`${OPT}difrakciya-sveta#дифракция-света`, `${OPT}difrakciya-sveta#дифракционная-решётка`] },
					{ code: '3.6.12', name: 'Дисперсия света', links: [`${OPT}interferenciya-sveta#дисперсия-света`] },
				],
			},
		],
	},
	{
		id: 'kvantovaya-fizika',
		code: '4',
		title: 'Квантовая физика',
		groups: [
			{
				code: '4.1',
				title: 'Корпускулярно-волновой дуализм',
				topics: [
					{ code: '4.1.1', name: 'Гипотеза Планка о квантах', formulas: [{ name: 'Формула Планка', tex: [r`E = h\nu`] }], links: [`${KV}fotoeffekt#световые-кванты`] },
					{
						code: '4.1.2',
						name: 'Энергия и импульс фотона',
						formulas: [
							{ name: 'Энергия фотона', tex: [r`E = h\nu = \dfrac{hc}{\lambda} = pc`] },
							{ name: 'Импульс фотона', tex: [r`p = \dfrac{E}{c} = \dfrac{h\nu}{c} = \dfrac{h}{\lambda}`] },
						],
						links: [`${KV}fotoeffekt#свойства-фотона`],
					},
					{ code: '4.1.3', name: 'Фотоэффект, опыты Столетова, законы фотоэффекта', links: [`${KV}fotoeffekt#фотоэффект`, `${KV}fotoeffekt#законы-фотоэффекта`] },
					{
						code: '4.1.4',
						name: 'Уравнение Эйнштейна для фотоэффекта',
						formulas: [
							{ name: 'Уравнение Эйнштейна', tex: [r`h\nu = A_{\text{вых}} + \dfrac{m\upsilon_{\mathrm{max}}^2}{2}`], note: r`$h\nu = \dfrac{hc}{\lambda}$ — энергия фотона` },
							{ name: 'Красная граница', tex: [r`A_{\text{вых}} = h\nu_{\mathrm{min}} = \dfrac{hc}{\lambda_{\text{кр}}}`], note: r`в кодификаторе $\nu_{\text{кр}}$` },
							{ name: 'Задерживающее напряжение', tex: [r`\dfrac{m\upsilon_{\mathrm{max}}^2}{2} = eU_{\text{з}}`], note: r`в кодификаторе $U_{\text{зап}}$` },
						],
						links: [`${KV}fotoeffekt#уравнение-эйнштейна`],
					},
					{ code: '4.1.5', name: 'Давление света на зеркальную и чёрную поверхность', links: [`${KV}fotoeffekt#свойства-фотона`] },
				],
			},
			{
				code: '4.2',
				title: 'Физика атома',
				topics: [
					{ code: '4.2.1', name: 'Планетарная модель атома', links: [`${ATOM}radioaktivnost-modeli-atoma#ядерная-модель-атома`] },
					{ code: '4.2.2', name: 'Постулаты Бора', formulas: [{ name: 'Излучение и поглощение фотона', tex: [r`h\nu = \dfrac{hc}{\lambda} = |E_k - E_n|`] }], links: [`${KV}postulaty-bora#постулаты-бора`] },
					{ code: '4.2.3', name: 'Линейчатые спектры, уровни энергии атома водорода', formulas: [{ name: 'Атом водорода', tex: [r`E_n = -\dfrac{13{,}6~\text{эВ}}{n^2}`], note: r`$n = 1, 2, 3, \ldots$` }], links: [`${KV}postulaty-bora#атом-водорода`, `${OPT}izluchenie-i-spektry#виды-спектров`] },
				],
			},
			{
				code: '4.3',
				title: 'Физика атомного ядра',
				topics: [
					{ code: '4.3.1', name: 'Состав ядра, заряд и массовое число, изотопы', formulas: [{ name: 'Массовое число', tex: [r`A = Z + N`], note: r`$Z$ — число протонов, $N$ — число нейтронов`, extra: true }], links: [`${ATOM}sostav-atomnogo-yadra#состав-атомного-ядра`, `${ATOM}sostav-atomnogo-yadra#изотопы`] },
					{
						code: '4.3.2',
						name: 'Радиоактивность: альфа-, бета-распад, гамма-излучение',
						formulas: [
							{ name: 'Альфа-распад', tex: [r`{}^{A}_{Z}\mathrm{X} \to {}^{A-4}_{Z-2}\mathrm{Y} + {}^{4}_{2}\mathrm{He}`] },
							{ name: 'Электронный бета-распад', tex: [r`{}^{A}_{Z}\mathrm{X} \to {}^{\;\;\,A}_{Z+1}\mathrm{Y} + {}^{\;\;0}_{-1}e + \tilde\nu_e`] },
							{ name: 'Позитронный бета-распад', tex: [r`{}^{A}_{Z}\mathrm{X} \to {}^{\;\;\,A}_{Z-1}\mathrm{Y} + {}^{\;\;0}_{+1}e + \nu_e`] },
						],
						links: [`${ATOM}radioaktivnost-modeli-atoma#три-вида-излучения`, `${ATOM}sostav-atomnogo-yadra#альфа-распад-и-бета-распад`, `${KV}fizika-atomnogo-yadra#карта-ядер`],
					},
					{ code: '4.3.3', name: 'Закон радиоактивного распада', formulas: [{ name: 'Закон распада', tex: [r`N = N_0 \cdot 2^{-t/T}`, r`m = m_0 \cdot 2^{-t/T}`], note: r`$T$ — период полураспада` }], links: [`${ATOM}yadernye-reakcii#закон-радиоактивного-распада`] },
					{ code: '4.3.4', name: 'Ядерные реакции, деление и синтез ядер', links: [`${ATOM}yadernye-reakcii#ядерные-реакции`, `${ATOM}yadernye-reakcii#деление-ядер-урана`, `${ATOM}yadernye-reakcii#термоядерная-реакция`] },
				],
			},
		],
	},
];

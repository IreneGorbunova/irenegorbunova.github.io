/**
 * Nuclei for the chapters «Физика атомного ядра» and after it (grade 11): sizes, binding energies, decay modes, half-lives, activity.
 * Pure functions, no DOM; every rule stands here once.
 *
 *   radius          R = r₀·∛A, r₀ = 1,2·10⁻¹⁵ м
 *   binding energy  E_св = Δm·931,5 МэВ, per nucleon E_уд = E_св/A
 *   energy of decay Q = (M − M₁ − M₂)·931,5 МэВ, M atomic masses in а.е.м.
 *   activity        a = ln 2·N_я/T, a = a₀/2^(t/T)
 *
 * Atomic masses and binding energies: AME2020 (M. Wang et al., Chinese Physics C 45, 030003, 2021, file mass_1.mas20.txt), measured values
 * only. Half-lives and decay modes: NUBASE2020 (F. G. Kondev et al., Chinese Physics C 45, 030001, 2021), the table is in nuclide-map.ts.
 */
export const U_KG = 1.6605e-27; // 1 а.е.м., кг
export const U_MEV = 931.5; // the energy of 1 а.е.м., МэВ
export const R0 = 1.2; // фм = 10⁻¹⁵ м
export const N_A = 6.02e23; // 1/моль
export const LN2 = 0.693;
export const YEAR = 3.156e7; // с

/** Chemical symbols and Russian names by the charge number Z = 0 … 118 (Z = 0 is the free neutron). */
export const SYMBOLS = `n H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh
	Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr
	Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.split(/\s+/);
export const NAMES = `нейтрон водород гелий литий бериллий бор углерод азот кислород фтор неон натрий магний алюминий кремний фосфор сера хлор
	аргон калий кальций скандий титан ванадий хром марганец железо кобальт никель медь цинк галлий германий мышьяк селен бром
	криптон рубидий стронций иттрий цирконий ниобий молибден технеций рутений родий палладий серебро кадмий индий олово сурьма
	теллур йод ксенон цезий барий лантан церий празеодим неодим прометий самарий европий гадолиний тербий диспрозий гольмий эрбий
	тулий иттербий лютеций гафний тантал вольфрам рений осмий иридий платина золото ртуть таллий свинец висмут полоний астат
	радон франций радий актиний торий протактиний уран нептуний плутоний америций кюрий берклий калифорний эйнштейний фермий
	менделевий нобелий лоуренсий резерфордий дубний сиборгий борий хассий мейтнерий дармштадтий рентгений коперниций нихоний
	флеровий московий ливерморий теннессин оганесон`.split(/\s+/);

/** «железо-56» */
export const nameOf = (Z: number, A: number) => (Z ? `${NAMES[Z]}-${A}` : NAMES[0]);
/** «Железо-56», for the beginning of a sentence */
export const titleOf = (Z: number, A: number) => nameOf(Z, A).replace(/^./, (c) => c.toUpperCase());
/** «⁵⁶Fe» */
export const signOf = (Z: number, A: number) => `${String(A).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d])}${SYMBOLS[Z]}`;

/** Radius of a nucleus, фм. */
export const radius = (A: number) => R0 * Math.cbrt(A);
/** Density of nuclear matter, кг/м³: the same for every nucleus. */
export const NUCLEAR_DENSITY = U_KG / ((4 / 3) * Math.PI * (R0 * 1e-15) ** 3);

/** Atomic masses, а.е.м. (with the electrons of the neutral atom; n is the free neutron). */
export const MASS = {
	n: 1.008665,
	'1H': 1.007825,
	'4He': 4.002603,
	'27Al': 26.981538,
	'206Pb': 205.974465,
	'210Po': 209.982874,
	'222Rn': 222.017576,
	'226Ra': 226.025408,
	'234Th': 234.0436,
	'237U': 237.048728,
	'238U': 238.050787,
} as const;
export type MassOf = keyof typeof MASS;
/** Energy of the decay of `parent` into `parts`, МэВ; negative when the decay is impossible. */
export const decayEnergy = (parent: MassOf, ...parts: MassOf[]) => (MASS[parent] - parts.reduce((s, p) => s + MASS[p], 0)) * U_MEV;
/**
 * A nucleus at rest that decays into two bodies of the masses m1 and m2 (а.е.м.): their momenta are equal, so the energy Q (МэВ) is shared
 * in inverse proportion to the masses. Kinetic energies in МэВ, speeds in м/с (both far below c).
 */
export const twoBody = (Q: number, m1: number, m2: number) => {
	const [e1, e2] = [(Q * m2) / (m1 + m2), (Q * m1) / (m1 + m2)];
	const speed = (e: number, m: number) => Math.sqrt((2 * e) / (m * U_MEV)) * 2.998e8;
	return { e1, e2, v1: speed(e1, m1), v2: speed(e2, m2) };
};

/**
 * For every mass number A = 1 … 250 the charge number and the binding energy (МэВ) of its most stable nucleus: below A = 210 the isobar of
 * the least atomic mass, from A = 210 the one that lives longest. A stable nucleus stands for every A but 5 and 8 up to 209.
 */
const CURVE = `1 0.000,1 2.2246,2 7.7180,2 28.2957,2 27.5607,3 31.9940,3 39.2451,4 56.4995,4 58.1640,5 64.751,5 76.205,6 92.162,6 97.108,7 104.659,
7 115.492,8 127.619,8 131.762,8 139.808,9 147.801,10 160.645,10 167.406,10 177.770,11 186.564,12 198.257,12 205.588,12 216.681,
13 224.952,14 236.537,14 245.010,14 255.620,15 262.916,16 271.780,16 280.422,16 291.839,17 298.210,16 308.714,17 317.100,
18 327.343,19 333.724,18 343.810,19 351.619,20 361.896,20 369.829,20 380.960,21 387.852,22 398.197,22 407.078,22 418.705,
22 426.847,22 437.786,23 445.846,24 456.352,24 464.291,24 474.010,25 482.076,26 492.260,26 499.906,26 509.951,27 517.314,
28 526.847,28 534.667,28 545.262,29 551.385,28 561.758,29 569.211,30 578.136,30 585.188,30 595.386,31 601.996,32 610.519,
31 618.950,32 628.686,32 635.469,32 645.665,33 652.566,34 662.072,34 669.491,34 679.989,35 686.320,36 695.434,35 704.372,
36 714.275,36 721.746,36 732.266,37 739.283,38 748.927,38 757.356,38 768.468,39 775.547,40 783.897,40 791.092,40 799.726,
41 805.769,42 814.259,42 821.629,42 830.783,42 837.604,44 844.791,44 852.263,44 861.936,44 868.738,44 877.958,45 884.172,
46 892.824,46 899.918,46 909.479,47 915.267,46 925.239,47 931.723,48 940.640,48 947.616,48 957.010,49 963.091,50 971.573,
50 979.118,50 988.682,50 995.625,50 1004.951,50 1011.434,50 1020.539,51 1026.329,52 1034.332,51 1042.095,52 1050.686,52 1057.255,
52 1066.368,53 1072.576,54 1080.743,54 1087.649,54 1096.905,54 1103.510,54 1112.446,55 1118.527,56 1126.695,56 1133.667,
56 1142.775,56 1149.681,56 1158.292,57 1164.542,58 1172.683,59 1177.912,60 1185.136,60 1191.260,60 1199.077,60 1204.832,
62 1210.903,62 1217.244,62 1225.386,62 1231.257,62 1239.244,63 1244.134,62 1253.098,63 1258.991,64 1266.619,64 1273.054,
64 1281.591,64 1287.951,64 1295.888,65 1302.020,66 1309.448,66 1315.903,66 1324.100,66 1330.371,66 1338.029,67 1344.248,
68 1351.563,68 1358.000,68 1365.771,69 1371.345,70 1378.124,70 1384.738,70 1392.758,70 1399.125,70 1406.590,71 1412.100,
72 1418.799,72 1425.175,72 1432.801,72 1438.900,72 1446.288,73 1452.236,74 1459.332,74 1465.523,74 1472.934,75 1478.337,
76 1484.807,76 1491.097,76 1499.087,76 1505.008,76 1512.800,77 1518.090,78 1524.959,77 1532.060,78 1539.573,78 1545.678,
78 1553.600,79 1559.384,80 1566.488,80 1573.151,80 1581.179,80 1587.410,80 1595.164,81 1600.869,82 1607.506,81 1615.071,
82 1622.325,82 1629.062,82 1636.430,83 1640.229,82 1645.553,86 1644.522,82 1654.516,83 1659.488,82 1663.293,83 1668.769,
83 1672.596,83 1677.811,84 1685.474,84 1689.220,85 1694.815,86 1702.008,86 1708.179,88 1713.824,88 1720.303,88 1725.207,
88 1731.604,89 1736.711,88 1742.474,90 1748.335,90 1755.129,91 1759.857,90 1766.688,92 1771.722,92 1778.568,92 1783.865,
92 1790.411,93 1795.273,92 1801.690,94 1806.916,94 1813.450,95 1817.930,94 1825.001,95 1829.832,94 1836.055,96 1841.363,
96 1847.822,96 1852.977,96 1859.189,98 1863.365,96 1869.735`;
export interface Bound {
	A: number;
	Z: number;
	total: number; // E_св, МэВ
	per: number; // E_уд, МэВ
}
export const BOUND: Bound[] = CURVE.split(/,\s*/).map((s, i) => {
	const [Z, total] = s.split(' ').map(Number);
	return { A: i + 1, Z, total, per: total / (i + 1) };
});
/** The nucleus of the curve with the mass number A. */
export const boundOf = (A: number) => BOUND[A - 1];

/** The kinds of decay, one color each in the figures. Electron capture counts as β⁺: the nucleus changes in the same way. */
export type Kind = 'stable' | 'minus' | 'plus' | 'alpha' | 'fission' | 'nucleon';
export const KIND_NAME: Record<Kind, string> = {
	stable: 'устойчивое ядро',
	minus: 'β⁻-распад',
	plus: 'β⁺-распад или захват электрона',
	alpha: 'α-распад',
	fission: 'самопроизвольное деление',
	nucleon: 'испускание нуклона',
};
/** By the letter of the table: the kind, the change of Z and of A. */
const MODES: Record<string, [Kind, number, number]> = {
	S: ['stable', 0, 0],
	s: ['stable', 0, 0],
	'-': ['minus', 1, 0],
	'+': ['plus', -1, 0],
	e: ['plus', -1, 0],
	a: ['alpha', -2, -4],
	f: ['fission', 0, 0],
	p: ['nucleon', -1, -1],
	P: ['nucleon', -2, -2],
	n: ['nucleon', 0, -1],
	N: ['nucleon', 0, -2],
};
export interface Nuclide {
	Z: number;
	N: number;
	A: number;
	kind: Kind;
	almost: boolean; // not strictly stable, T > 10¹² years
	life: string; // the half-life as it stands in the table, '' when not measured
	next: [number, number] | null; // Z and N after the main decay; null for a stable nucleus and for fission
}
export interface NuclideMap {
	all: Nuclide[];
	at: (Z: number, N: number) => Nuclide | undefined;
}
/** Reads the table of nuclide-map.ts. */
export const parseMap = (text: string): NuclideMap => {
	const all: Nuclide[] = [];
	const index = new Map<number, Nuclide>();
	text.split('\n').forEach((line, Z) => {
		const [first, cells] = line.split(' ');
		cells.split(',').forEach((cell, i) => {
			if (!cell) return;
			const A = Number(first) + i;
			const [kind, dZ, dA] = MODES[cell[0]];
			const N = A - Z;
			const u: Nuclide = { Z, N, A, kind, almost: cell[0] === 's', life: cell.slice(1), next: kind === 'stable' || kind === 'fission' ? null : [Z + dZ, N + dA - dZ] };
			all.push(u);
			index.set(Z * 1000 + N, u);
		});
	});
	return { all, at: (Z, N) => index.get(Z * 1000 + N) };
};
let loading: Promise<NuclideMap> | undefined;
/** The table, loaded once for all figures of the page. */
export const loadMap = () => (loading ??= import('./nuclide-map').then((m) => parseMap(m.default)));

/** How a row of decays ends: in a stable nucleus, in fission, or in a nucleus that was never observed. */
export type End = 'stable' | 'fission' | 'unknown';
/** The nuclei from `start` on, each the product of the main decay of the one before it. */
export const chain = (map: NuclideMap, start: Nuclide): { row: Nuclide[]; end: End } => {
	const row = [start];
	for (;;) {
		const last = row[row.length - 1];
		if (!last.next) return { row, end: last.kind === 'fission' ? 'fission' : 'stable' };
		const u = map.at(...last.next);
		if (!u) return { row, end: 'unknown' };
		row.push(u);
	}
};

/** The Russian form for a number that is written as `s`: a fraction and 2–4 take «года», 1 «год», the rest «лет». */
const years = (s: string) => {
	if (s.includes(',')) return 'года';
	const [d, dd] = [+s % 10, +s % 100];
	return dd > 10 && dd < 15 ? 'лет' : d === 1 ? 'год' : d > 1 && d < 5 ? 'года' : 'лет';
};
const UNITS: Record<string, string> = { ns: 'нс', us: 'мкс', ms: 'мс', s: 'с', m: 'мин', h: 'ч', d: 'сут', ky: 'тыс. лет', My: 'млн лет', Gy: 'млрд лет' };
/** 65.9 → «66», 8.02 → «8,0», 433 → «433»: two significant digits, whole numbers from 10 on, and never more digits than were measured. */
const digits = (s: string) => {
	const v = Number(s);
	const known = s.replace('.', '').replace(/^0+/, '').length;
	return (v >= 10 ? String(Math.round(v)) : v.toFixed(Math.max(0, Math.min(2, known) - 1 - Math.floor(Math.log10(v))))).replace('.', ',');
};
/** The half-life in words, «8,0 сут», «около 5 мс», «меньше 1 нс»; null when it was not measured or is over 10¹² years. */
export const lifeText = (life: string): string | null => {
	const m = /^([~<>]?)([\d.]+)([a-zA-Z]+)$/.exec(life);
	if (!m) return null;
	const [, sign, num, unit] = m;
	const about = sign === '~' ? 'около ' : sign === '<' ? 'меньше ' : sign === '>' ? 'больше ' : '';
	if (/^(ps|as|zs|ys)$/.test(unit)) return sign === '>' ? null : 'меньше 1\u00a0нс';
	if (unit === 'ky' && +num < 10) {
		const s = String(Math.round(+num * 1000));
		return `${about}${s}\u00a0${years(s)}`;
	}
	if (unit !== 'y' && !UNITS[unit]) return null;
	const s = digits(num);
	return `${about}${s}\u00a0${unit === 'y' ? years(s) : UNITS[unit]}`;
};

/** Number of nuclei in m grams of a substance of the molar mass M (г/моль). */
export const nuclei = (grams: number, molar: number) => (grams / molar) * N_A;
/** Activity (Бк) of n radioactive nuclei with the half-life T (с). */
export const activity = (n: number, T: number) => (LN2 * n) / T;
/** The share of the activity, and of the nuclei, that is left after the time t. */
export const left = (t: number, T: number) => 2 ** (-t / T);

/**
 * The real Moon as a lit globe, pixel by pixel. Pure arithmetic without DOM; the canvases and images are in moondisc.ts.
 *
 * Map: public/moon/moon-map.webp, 1024 × 512, longitude −180…180° from left to right, north up, made from the LRO data of the
 * CGI Moon Kit (NASA's Scientific Visualization Studio, svs.gsfc.nasa.gov/4720, public domain). Channels: R the albedo, G and B the
 * slopes of the relief to the east and to the north (128 = flat), exaggerated so that the relief shows on a small disc.
 *
 * Orthographic view: (lon, lat) is the point of the Moon in the middle of the disc, (sunLon, sunLat) the point with the Sun overhead, degrees.
 * With P the unit vector of a surface point and E, N the local east and north, S the direction of the Sun:
 *   brightness = 1,12·albedo·cos(i)^0,45 · border + 0,20·ash·albedo,
 * i the angle of the sunlight on the sloping ground, border a soft edge over the sine 0…0,1 of the Sun's height, ash the light of the Earth
 * (0…1). Near the limb the relief fades out (cosine of the viewing angle below 0,35), otherwise a turning globe flickers there.
 */
export interface MoonMap {
	w: number;
	h: number;
	data: Uint8ClampedArray | Uint8Array; // RGBA
}
export interface MoonView {
	lon?: number;
	lat?: number;
	sunLon?: number;
	sunLat?: number;
	ash?: number;
	/** Scales the slopes of the relief, 1 by default. */
	relief?: number;
	/** The disc shines through the air: its light is added to the sky behind it, the unlit part is invisible. Otherwise the disc is opaque. */
	sky?: boolean;
}

const RAD = Math.PI / 180;
const SLOPE = 0.01; // slope per unit of the channels G and B
const FLAT: MoonMap = { w: 2, h: 2, data: new Uint8Array(16).fill(200).map((v, i) => (i % 4 === 1 || i % 4 === 2 ? 128 : v)) }; // a plain gray ball while the map loads

/** Lookup tables on 0…1: powers and the arcsine are too slow for a turning globe. */
const N = 4096;
const table = (f: (x: number) => number) => Float32Array.from({ length: N + 2 }, (_, i) => f(Math.min(1, i / N)));
const DIFFUSE = table((x) => x ** 0.45);
const BORDER = table((x) => x ** 0.7);
/** Arctangent on 0…1, the error is below 1e−7 of a turn. */
const ATAN = table(Math.atan);
const angle = (y: number, x: number) => {
	const ax = Math.abs(x);
	const ay = Math.abs(y);
	const swap = ay > ax;
	const t = ((swap ? ax / ay : ay / (ax || 1e-9)) || 0) * N;
	const i = t | 0;
	let a = ATAN[i] + (ATAN[i + 1] - ATAN[i]) * (t - i);
	if (swap) a = Math.PI / 2 - a;
	if (x < 0) a = Math.PI - a;
	return y < 0 ? -a : a;
};

/**
 * Fills `out` (RGBA, size × size) with the disc of the radius size/2 − 1. `relief` scales the slopes: small discs, which are drawn enlarged and
 * then reduced, take half of them.
 */
// The loop has no destructuring: in it that costs several times the arithmetic.
export const renderMoon = (out: Uint8ClampedArray, size: number, v: MoonView, map: MoonMap | null, relief = 1) => {
	const { w, h, data: T } = map ?? FLAT;
	const [lon, lat, sLon, sLat] = [v.lon ?? 0, v.lat ?? 0, v.sunLon ?? 0, v.sunLat ?? 0].map((a) => a * RAD);
	const ash = (v.ash ?? 0) * 0.2;
	const slope = SLOPE * relief * (v.relief ?? 1);
	const [cb, sb] = [Math.cos(lat), Math.sin(lat)];
	// the Sun in the frame whose first axis points at the central meridian on the equator, the second to the east, the third to the north
	const [s1, s2, s3] = [Math.cos(sLat) * Math.cos(sLon - lon), Math.cos(sLat) * Math.sin(sLon - lon), Math.sin(sLat)];
	const lon0 = ((lon / RAD + 180) / 360) * w - 0.5;
	const c = size / 2;
	const R = c - 1;
	for (let j = 0, o = 0; j < size; j++) {
		const Y = -(j + 0.5 - c) / R;
		for (let i = 0; i < size; i++, o += 4) {
			const X = (i + 0.5 - c) / R;
			const r2 = X * X + Y * Y;
			const edge = r2 < 0.9 ? 1 : (1 - Math.sqrt(r2)) * c;
			if (edge <= 0) {
				out[o + 3] = 0;
				continue;
			}
			const Z = r2 < 1 ? Math.sqrt(1 - r2) : 0;
			// the point in the same frame
			const p3 = Y * cb + Z * sb;
			const p1 = -Y * sb + Z * cb;
			const q = Math.sqrt(p1 * p1 + X * X) || 1e-6; // cosine of its latitude
			// the map, bilinear
			let u = lon0 + (angle(X, p1) / (2 * Math.PI)) * w;
			u -= Math.floor(u / w) * w;
			const t = (0.5 - angle(p3, q) / Math.PI) * h - 0.5;
			const u0 = u | 0;
			const t0 = Math.floor(t);
			const fu = u - u0;
			const ft = t - t0;
			const a = (t0 < 0 ? 0 : t0) * w;
			const b = (t0 + 1 >= h ? h - 1 : t0 + 1) * w;
			const u1 = u0 + 1 === w ? 0 : u0 + 1;
			const k00 = (a + u0) * 4;
			const k10 = (a + u1) * 4;
			const k01 = (b + u0) * 4;
			const k11 = (b + u1) * 4;
			const w11 = fu * ft;
			const w10 = fu - w11;
			const w01 = ft - w11;
			const w00 = 1 - fu - w01;
			const albedo = (T[k00] * w00 + T[k10] * w10 + T[k01] * w01 + T[k11] * w11) / 255;
			// the sine of the Sun's height over a level ground
			const up = p1 * s1 + X * s2 + p3 * s3;
			let light = ash * albedo;
			if (up > 0) {
				const f = Z < 0.35 ? Z / 0.35 : 1;
				const fade = slope * f * f * (3 - 2 * f);
				const e = -(T[k00 + 1] * w00 + T[k10 + 1] * w10 + T[k01 + 1] * w01 + T[k11 + 1] * w11 - 128) * fade;
				const n = -(T[k00 + 2] * w00 + T[k10 + 2] * w10 + T[k01 + 2] * w01 + T[k11 + 2] * w11 - 128) * fade;
				const east = (p1 * s2 - X * s1) / q;
				const north = q * s3 - (p3 * (p1 * s1 + X * s2)) / q;
				const cos = (up + e * east + n * north) / Math.sqrt(1 + e * e + n * n);
				if (cos > 0) light += Math.min(1, 1.12 * albedo * DIFFUSE[(Math.min(1, cos) * N) | 0] * BORDER[(Math.min(1, up * 10) * N) | 0]);
			}
			light = Math.min(1, light);
			const cover = Math.min(1, edge);
			// added light = its color at full strength with the opacity `light`
			const shade = v.sky ? 1 : light;
			out[o] = 250 * shade;
			out[o + 1] = 246 * shade;
			out[o + 2] = 236 * shade;
			out[o + 3] = 255 * cover * (v.sky ? light : 1);
		}
	}
};

/** With the Sun behind the viewer the ground casts no shadows: the relief is drawn weaker, and the seas show. */
const FRONT = 0.5;
/** The disc seen from the Earth at the elongation e, degrees: 0 new moon, 90 first quarter (the right side lit, as in the north), 180 full moon. */
export const phaseView = (e: number): MoonView => {
	const full = (1 - Math.cos(e * RAD)) / 2;
	return { sunLon: 180 - e, ash: 1 - full, relief: 1 - (1 - FRONT) * full ** 6 };
};
/** The disc lit from the viewer's side, without phases. */
export const facing = (lon: number, lat = 0): MoonView => ({ lon, lat, sunLon: lon, sunLat: lat, relief: FRONT });
/** Where the point (lon, lat) stands on the disc of `v`, in parts of its radius (y down); z < 0 is the hidden side. */
export const onDisc = (v: MoonView, lon: number, lat: number) => {
	const [d, b, B] = [(lon - (v.lon ?? 0)) * RAD, lat * RAD, (v.lat ?? 0) * RAD];
	return {
		x: Math.cos(b) * Math.sin(d),
		y: -(Math.sin(b) * Math.cos(B) - Math.cos(b) * Math.cos(d) * Math.sin(B)),
		z: Math.sin(b) * Math.sin(B) + Math.cos(b) * Math.cos(d) * Math.cos(B),
	};
};

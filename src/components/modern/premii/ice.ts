/**
 * A muon from a neutrino in the ice of IceCube (prize of 2026). No DOM. A vertical cut of 1 km × 1 km, lengths in км, y is counted down from
 * the depth of 1450 м, times in units of 1 км / c (3,34 мкс). The neutrino comes from below, from under the horizon, hits a nucleus at HIT;
 * the muon goes on in the same direction with the speed c. Its light leaves the track at θ, cos θ = 1/n, n = 1,33.
 * Sensors: 9 of the 86 cables of a cut (125 м apart), every fifth sensor of a cable (85 м apart).
 */
export const N = 1.33;
const T = Math.sqrt(N * N - 1); // tg θ
export const HIT = { x: 0.2, y: 0.74 };
const A = (32 * Math.PI) / 180;
export const DIR = { x: Math.cos(A), y: -Math.sin(A) };
export const SENSORS = Array.from({ length: 9 }, (_, i) => Array.from({ length: 13 }, (_, j) => ({ x: i * 0.125, y: j / 12 }))).flat();
/** When the sensor sees the first light (0 — the collision) and how much of it: light weakens as 1/d and is absorbed, 0…1. */
export const FLASHES = SENSORS.map((s) => {
	const v = { x: s.x - HIT.x, y: s.y - HIT.y };
	const l = v.x * DIR.x + v.y * DIR.y;
	const d = Math.max(0.012, Math.abs(v.x * DIR.y - v.y * DIR.x));
	const r = Math.hypot(v.x, v.y);
	const seen = l - d / T >= 0; // the point of the track that lights this sensor lies after the collision
	const t = seen ? l + d * T : r * N;
	const way = seen ? (d * N) / T : r;
	return { t, light: Math.min(1, (0.075 / way) * Math.exp(-way / 0.13)) };
});

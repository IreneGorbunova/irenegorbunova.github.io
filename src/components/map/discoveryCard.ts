// What «Карта открытий» says about its places (see MapKind in ./map.ts): one star is one discovery.
import { CLOSE_BUTTON, esc, type MapKind } from './map';
import type { Topic } from './discoveries';

export interface DiscoveryPlace {
	id: string;
	year: number;
	when: string;
	place: string;
	lat: number;
	lon: number;
	who: string;
	portrait: string;
	title: string;
	text: string;
	topic: Topic;
	topicLabel: string;
	href: string;
	chapter: string;
}

const cityOf = (d: DiscoveryPlace) => d.place.split(',')[0].replace(/ \(.*$/, '');
const century = (y: number) => (y < 1600 ? 'a' : y < 1700 ? '17' : y < 1800 ? '18' : y < 1900 ? '19' : '20');

export const DISCOVERY_MAP: MapKind<DiscoveryPlace> = {
	regions: {
		europe: [-11, 36, 33, 61],
		russia: [26, 49, 92, 64],
	},
	order: (a, b) => a.year - b.year,
	group: (d) => century(d.year),
	pinName: cityOf,
	town: cityOf,
	pinLabel: (d) => `${d.title}. ${d.who}, ${d.when}, ${d.place}`,
	circleLabel: (town, n) => (town ? `${town}: открытий здесь ${n}` : `Открытий рядом: ${n}. Приблизить`),
	listTitle: (n) => `Открытий здесь: ${n}`,
	listRow: (d) =>
		`<button type="button" class="dm-row" data-go="${d.id}"><span class="dm-dot" data-topic="${d.topic}"></span><span class="dm-row__when">${esc(d.when)}</span><span class="dm-row__title">${esc(d.title)}</span><span class="dm-row__who">${esc(d.who)}</span></button>`,
	card: (d, prev, next) => `
			${CLOSE_BUTTON}
			<p class="dm-card__when"><span class="dm-dot" data-topic="${d.topic}"></span>${esc(d.when)} · ${esc(d.place)}</p>
			<h3 class="dm-card__title">${esc(d.title)}</h3>
			<div class="dm-card__who">
				${d.portrait ? `<img class="dm-card__portrait" src="${d.portrait}" alt="" width="72" height="72" loading="lazy" />` : '<span class="dm-card__portrait dm-card__portrait--none" aria-hidden="true"></span>'}
				<span><span class="dm-card__name">${esc(d.who)}</span><span class="dm-card__topic">${esc(d.topicLabel)}</span></span>
			</div>
			<p class="dm-card__text">${esc(d.text)}</p>
			${d.href ? `<a class="dm-card__link" href="${d.href}">Читать в учебнике: ${esc(d.chapter)}</a>` : '<p class="dm-card__soon">Глава об этом в учебнике ещё не написана.</p>'}
			<div class="dm-card__nav">
				<button type="button" class="dm-btn" data-go="${prev?.id ?? ''}" ${prev ? '' : 'disabled'}>← Раньше${prev ? `<span>${esc(prev.when)}</span>` : ''}</button>
				<button type="button" class="dm-btn" data-go="${next?.id ?? ''}" ${next ? '' : 'disabled'}>Позже →${next ? `<span>${esc(next.when)}</span>` : ''}</button>
			</div>`,
};

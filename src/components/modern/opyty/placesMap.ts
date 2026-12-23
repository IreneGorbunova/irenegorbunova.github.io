// The map of «Эксперименты и институты» in the browser: what ../../map/map.ts has to know about its places. The text
// of a card is the text of the entry in the list below the map (PlacesList.astro), so it stands on the page once.
import { CLOSE_BUTTON, esc, mountMap, type MapKind, type MapPlace } from '../../map/map';

export interface PlaceOnMap extends MapPlace {
	name: string;
	short: string;
	/** Kind and place, as the entry in the list says it. */
	line: string;
	town: string;
}

const bodyOf = (id: string) => document.querySelector(`#mesto-${id} [data-place-body]`)?.innerHTML ?? '';
const plain = (html: string) => html.replace(/&nbsp;/g, '\u00a0');
const go = (d: PlaceOnMap | undefined, label: string) =>
	`<button type="button" class="dm-btn" data-go="${d?.id ?? ''}" ${d ? '' : 'disabled'}>${label}${d ? `<span>${esc(d.short)}</span>` : ''}</button>`;

/** The button in the text that brought the reader to the map: its card leads back there. */
let cameFrom: HTMLElement | null = null;

const PLACES_MAP: MapKind<PlaceOnMap> = {
	regions: { russia: [26, 41, 118, 62] },
	// Moscow and Novosibirsk open a list: the land has no streets to come closer to
	maxScale: 60,
	zoomStep: 14,
	namesFrom: 0,
	pinName: (d) => d.short,
	town: (d) => d.town,
	pinLabel: (d) => plain(`${d.name}. ${d.line}`),
	circleLabel: (town, n) => (town ? `${town}: мест здесь ${n}` : `Мест рядом: ${n}. Приблизить`),
	listTitle: (n) => `Мест здесь: ${n}`,
	listRow: (d) =>
		`<button type="button" class="dm-row" data-go="${d.id}"><span class="dm-dot" data-topic="${d.topic}"></span><span class="dm-row__title">${d.name}</span></button>`,
	card: (d, prev, next) => `
			${CLOSE_BUTTON}
			<p class="dm-card__when"><span class="dm-dot" data-topic="${d.topic}"></span><span>${d.line}</span></p>
			<h3 class="dm-card__title">${d.name}</h3>
			${bodyOf(d.id)}
			${cameFrom ? '<button type="button" class="dm-btn pl-return" data-return>↓ Вернуться к тексту</button>' : ''}
			<div class="dm-card__nav">${go(prev, '← Назад')}${go(next, 'Дальше →')}</div>`,
};

const root = document.querySelector<HTMLElement>('.pl-map');
if (root) {
	const map = mountMap<PlaceOnMap>(root, JSON.parse(root.querySelector('[data-dmap-data]')!.textContent!), PLACES_MAP);
	const view = root.querySelector('[data-dmap-view]')!;
	for (const b of document.querySelectorAll<HTMLElement>('[data-map-open]')) {
		b.hidden = false;
		b.addEventListener('click', () => {
			cameFrom = b;
			map.open(b.dataset.mapOpen!);
			view.scrollIntoView({ block: 'center', behavior: 'smooth' });
		});
	}
	// a button of another page leads here by the address: the map stands in sight
	const here = decodeURIComponent(location.hash.slice(1));
	if (here && document.getElementById(`mesto-${here}`)) view.scrollIntoView({ block: 'center' });
	root.addEventListener('click', (e) => {
		if (!cameFrom || !(e.target as Element).closest('[data-return]')) return;
		cameFrom.scrollIntoView({ block: 'center', behavior: 'smooth' });
		cameFrom.focus({ preventScroll: true });
	});
}

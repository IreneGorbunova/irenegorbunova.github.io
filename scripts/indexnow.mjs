// Tells Yandex which pages of the site to crawl now, without waiting for its robot (IndexNow,
// https://yandex.com/support/webmaster/indexnow/). The search engines that support IndexNow share what they receive.
// The key is the name and the content of public/<key>.txt, served at https://physig.ru/<key>.txt: the search engine
// reads it there to check that the request comes from the site.
//   node scripts/indexnow.mjs --changed dist   prints the pages of the build in dist whose text differs from the live
//                                              site (new pages too), one per line; run it before the deploy
//   node scripts/indexnow.mjs [url …]          sends these pages, or with none every page of the live sitemap; run it
//                                              after the deploy
// The deploy (.github/workflows/deploy.yml) runs both, so every deploy sends the pages it changed.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'https://physig.ru';
const ENDPOINT = 'https://yandex.com/indexnow';
const PUB = new URL('../public/', import.meta.url);

const locs = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);

/** What a search engine reads on a page: its title, its description and the text of <main> (the menu is left out,
 * so a new chapter does not count as a change of every page). */
const pageText = (html) => {
	const head = [/<title>([^<]*)<\/title>/, /<meta name="description" content="([^"]*)"/].map((re) => html.match(re)?.[1] ?? '');
	const main = html.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? html;
	const text = main.replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ');
	return [...head, text].join(' ').replace(/\s+/g, ' ').trim();
};

/** The pages of the build in `dist` whose text is new or differs from the live page. */
const changed = async (dist) => {
	const local = (url) => readFileSync(join(dist, decodeURIComponent(new URL(url).pathname).replace(/\/$/, '/index.html')), 'utf8');
	const urls = locs(local(`${SITE}/sitemap-index.xml`)).flatMap((map) => locs(local(map)));
	const stamp = Date.now(); // past the cache of the live site
	const out = [];
	for (let i = 0; i < urls.length; i += 8) {
		const batch = urls.slice(i, i + 8);
		const live = await Promise.all(
			batch.map((u) => fetch(`${u}?indexnow=${stamp}`).then((r) => (r.ok ? r.text() : ''), () => '')),
		);
		batch.forEach((u, j) => {
			if (!live[j] || pageText(live[j]) !== pageText(local(u))) out.push(u);
		});
	}
	return out;
};

/** Sends `urls` to Yandex once the live site serves the key. */
const send = async (urls) => {
	const keyFiles = readdirSync(PUB).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
	if (keyFiles.length !== 1) throw new Error(`expected one IndexNow key file in public/, found ${keyFiles.length}`);
	const keyLocation = `${SITE}/${keyFiles[0]}`;
	const key = readFileSync(new URL(keyFiles[0], PUB), 'utf8').trim();
	const live = await fetch(keyLocation);
	if (!live.ok || (await live.text()).trim() !== key) throw new Error(`${keyLocation} does not serve the key yet: deploy first`);
	if (!urls.length) {
		for (const map of locs(await (await fetch(`${SITE}/sitemap-index.xml`)).text())) urls.push(...locs(await (await fetch(map)).text()));
	}
	const foreign = urls.filter((u) => !u.startsWith(`${SITE}/`));
	if (foreign.length) throw new Error(`not on ${SITE}: ${foreign.join(' ')}`);
	const res = await fetch(ENDPOINT, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json; charset=utf-8' },
		body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList: urls }),
	});
	console.log(`${urls.length} addresses sent to ${ENDPOINT}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
	if (!res.ok) process.exit(1);
};

const args = process.argv.slice(2);
if (args[0] === '--changed') for (const u of await changed(args[1] ?? 'dist')) console.log(u);
else await send(args);

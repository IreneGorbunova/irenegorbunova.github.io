// Tells Yandex which pages of the site to crawl now, without waiting for its robot (IndexNow,
// https://yandex.com/support/webmaster/indexnow/). The search engines that support IndexNow share what they receive.
// The key is the name and the content of public/<key>.txt, served at https://physig.ru/<key>.txt: the search engine
// reads it there to check that the request comes from the site. Run it after a deploy, with the addresses of new or
// changed pages, or with none to send every page of the live sitemap:
//   node scripts/indexnow.mjs [https://physig.ru/uchebnik/… …]
import { readdirSync, readFileSync } from 'node:fs';

const SITE = 'https://physig.ru';
const ENDPOINT = 'https://yandex.com/indexnow';
const PUB = new URL('../public/', import.meta.url);

const keyFiles = readdirSync(PUB).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
if (keyFiles.length !== 1) throw new Error(`expected one IndexNow key file in public/, found ${keyFiles.length}`);
const keyLocation = `${SITE}/${keyFiles[0]}`;
const key = readFileSync(new URL(keyFiles[0], PUB), 'utf8').trim();
const live = await fetch(keyLocation);
if (!live.ok || (await live.text()).trim() !== key) throw new Error(`${keyLocation} does not serve the key yet: deploy first`);

const locs = async (url) => [...(await (await fetch(url)).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const urls = process.argv.slice(2);
if (!urls.length) for (const map of await locs(`${SITE}/sitemap-index.xml`)) urls.push(...(await locs(map)));
const foreign = urls.filter((u) => !u.startsWith(`${SITE}/`));
if (foreign.length) throw new Error(`not on ${SITE}: ${foreign.join(' ')}`);

const res = await fetch(ENDPOINT, {
	method: 'POST',
	headers: { 'Content-Type': 'application/json; charset=utf-8' },
	body: JSON.stringify({ host: new URL(SITE).host, key, keyLocation, urlList: urls }),
});
console.log(`${urls.length} addresses sent to ${ENDPOINT}: HTTP ${res.status} ${(await res.text()).slice(0, 300)}`);
if (!res.ok) process.exit(1);

// Checks the BUILT site (dist/) for what a reader would see as broken:
//  - a link inside the page's <main> (popovers included) to a page, file or anchor that does not exist;
//  - a picture, video or script whose file does not exist;
//  - a formula that KaTeX could not render (it shows as red source text).
// Exits with 1 when anything is found, so the check fails on GitHub after a push (.github/workflows/deploy.yml).
//
// Usage, after `npm run build`:
//   node scripts/check-site.mjs                      every page
//   node scripts/check-site.mjs /uchebnik/10-klass/  only the pages under these paths
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const SKIP = new Set(['_astro', 'pagefind']);
const prefixes = process.argv.slice(2);

const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const unescape = (s) =>
	s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
		if (e[0] !== '#') return entities[e.toLowerCase()] ?? m;
		return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
	});
const decode = (s) => {
	try {
		return decodeURIComponent(s);
	} catch {
		return s;
	}
};

/** every .html file of dist as [file, its address on the site] */
const pages = [];
const walk = (dir) => {
	for (const name of readdirSync(dir)) {
		const file = join(dir, name);
		if (statSync(file).isDirectory()) {
			if (dir !== DIST || !SKIP.has(name)) walk(file);
		} else if (name.endsWith('.html')) {
			const rel = relative(DIST, file).split(sep).join('/');
			pages.push([file, '/' + rel.replace(/(^|\/)index\.html$/, '$1')]);
		}
	}
};
walk(DIST);

const html = new Map();
const read = (file) => {
	if (!html.has(file)) html.set(file, readFileSync(file, 'utf8'));
	return html.get(file);
};
const ids = new Map();
const idsOf = (file) => {
	if (!ids.has(file)) ids.set(file, new Set([...read(file).matchAll(/\sid="([^"]*)"/g)].map((m) => decode(unescape(m[1])))));
	return ids.get(file);
};

/** the file a site address points to, or '' when there is none */
const target = (path) => {
	const file = join(DIST, decode(path).replace(/^\/+/, ''));
	if (existsSync(file) && statSync(file).isDirectory()) return existsSync(join(file, 'index.html')) ? join(file, 'index.html') : '';
	if (existsSync(file)) return file;
	return existsSync(`${file}.html`) ? `${file}.html` : '';
};

const problems = [];
let links = 0;
let files = 0;
const chosen = pages.filter(([, url]) => !prefixes.length || prefixes.some((p) => url.startsWith(p)));
for (const [file, url] of chosen) {
	const text = read(file);
	const main = text.match(/<main[\s>][\s\S]*<\/main>/)?.[0] ?? text;
	const base = new URL(url, 'http://site');
	for (const m of main.matchAll(/\shref="([^"]*)"/g)) {
		const href = unescape(m[1]);
		if (/^(https?:|mailto:|tel:|javascript:|data:)/i.test(href) || href.startsWith('//')) continue;
		links++;
		const u = new URL(href, base);
		const to = target(u.pathname);
		const anchor = decode(u.hash.slice(1));
		if (!to) problems.push([url, `ссылка на несуществующую страницу: ${href}`]);
		else if (anchor && to.endsWith('.html') && !idsOf(to).has(anchor)) problems.push([url, `ссылка на несуществующий якорь: ${href}`]);
	}
	for (const m of text.matchAll(/<(?:img|source|video|audio|script)\b[^>]*?\ssrc="([^"]*)"/g)) {
		const src = unescape(m[1]);
		if (/^(https?:|data:|blob:)/i.test(src) || src.startsWith('//')) continue;
		files++;
		if (!target(new URL(src, base).pathname)) problems.push([url, `нет файла: ${src}`]);
	}
	const bad = text.match(/class="katex-error"[^>]*>([^<]*)/g) ?? [];
	for (const b of bad) problems.push([url, `формула не отрисовалась: ${unescape(b.replace(/^[^>]*>/, '')).slice(0, 80)}`]);
}

const gh = !!process.env.GITHUB_ACTIONS;
for (const [url, what] of problems) console.log(gh ? `::error title=${url}::${what}` : `${url}: ${what}`);
console.log(`страниц: ${chosen.length}, ссылок: ${links}, файлов: ${files}, ошибок: ${problems.length}`);
process.exit(problems.length ? 1 : 0);

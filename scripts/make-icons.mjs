// The site's icons, drawn from public/favicon.svg (its background color, star path and star color), so that they all
// stay one picture:
//  - public/favicon.ico (16, 32 and 48 px): browsers and Yandex ask for /favicon.ico;
//  - public/apple-touch-icon.png (180 px, square, opaque): an iPhone draws it on the home screen and rounds it itself;
//  - public/icon-192.png, public/icon-512.png: the favicon as it is, for public/site.webmanifest;
//  - public/icon-maskable-512.png: square and opaque, the star inside the central circle that Android may cut out.
// src/components/SiteIcons.astro links them into every page. Run it again after favicon.svg changes:
//   node scripts/make-icons.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import sharp from 'sharp';

const PUB = new URL('../public/', import.meta.url);
const favicon = readFileSync(new URL('favicon.svg', PUB), 'utf8');
const bg = favicon.match(/<rect[^>]*fill="([^"]+)"/)[1];
const [, star, gold] = favicon.match(/<path d="([^"]+)" fill="([^"]+)"/);

/** square and opaque, the star scaled by k about the center (the star spans 24 of 32 units at k = 1) */
const square = (k) =>
	`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="${bg}"/>` +
	`<path d="${star}" fill="${gold}" transform="translate(16 16) scale(${k}) translate(-16 -16)"/></svg>`;
const png = (svg, size) => sharp(Buffer.from(svg), { density: (72 * size) / 32 }).resize(size, size).png().toBuffer();

/** an .ico that holds PNG images (every browser since 2007 reads it) */
const ico = (images) => {
	const head = Buffer.alloc(6 + 16 * images.length);
	head.writeUInt16LE(1, 2);
	head.writeUInt16LE(images.length, 4);
	let offset = head.length;
	images.forEach(({ size, data }, i) => {
		const e = 6 + 16 * i;
		head.writeUInt8(size % 256, e);
		head.writeUInt8(size % 256, e + 1);
		head.writeUInt16LE(1, e + 4);
		head.writeUInt16LE(32, e + 6);
		head.writeUInt32LE(data.length, e + 8);
		head.writeUInt32LE(offset, e + 12);
		offset += data.length;
	});
	return Buffer.concat([head, ...images.map((x) => x.data)]);
};

const out = {
	'apple-touch-icon.png': await png(square(0.8), 180),
	'icon-192.png': await png(favicon, 192),
	'icon-512.png': await png(favicon, 512),
	// the safe circle of a maskable icon has the radius 0.4 of its side: 12.8 units; the star's tips reach 12 k
	'icon-maskable-512.png': await png(square(0.7), 512),
	'favicon.ico': ico(await Promise.all([16, 32, 48].map(async (size) => ({ size, data: await png(favicon, size) })))),
};
for (const [name, data] of Object.entries(out)) {
	writeFileSync(new URL(name, PUB), data);
	console.log(`public/${name}: ${(data.length / 1024).toFixed(1)} KB`);
}

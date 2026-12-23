/**
 * The styles and scripts of a page have a hash in their names, so a new deploy takes the old ones off the site, while the reader's browser
 * keeps the page itself for ten minutes and longer: such a page falls apart (23 Dec 2026: a task without its stylesheet). So the files of
 * earlier builds stay on the site for a week after the last build that used them.
 *   node scripts/keep-assets.mjs <dist> <store>
 * <store> is a folder that outlives the run (actions/cache in deploy.yml): the files and the time of their last build.
 */
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const WEEK = 7 * 24 * 3600 * 1000;
const [dist, store] = process.argv.slice(2);
const site = join(dist, '_astro');
const kept = join(store, '_astro');
const list = join(store, 'last-build.json');
const now = Date.now();

mkdirSync(kept, { recursive: true });
const lastBuild = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : {};
const built = new Set(readdirSync(site));
for (const file of built) {
	if (!existsSync(join(kept, file))) copyFileSync(join(site, file), join(kept, file));
	lastBuild[file] = now;
}
let earlier = 0;
for (const file of readdirSync(kept)) {
	if (built.has(file)) continue;
	if (now - (lastBuild[file] ?? 0) > WEEK) {
		rmSync(join(kept, file));
		delete lastBuild[file];
	} else {
		copyFileSync(join(kept, file), join(site, file));
		earlier++;
	}
}
writeFileSync(list, JSON.stringify(lastBuild));
console.log(`files of this build: ${built.size}, kept from earlier builds: ${earlier}`);

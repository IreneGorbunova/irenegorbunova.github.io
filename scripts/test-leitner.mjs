// Checks the card schedule: node scripts/test-leitner.mjs
import assert from 'node:assert/strict';
import { KEY, MOVED, addDays, answer, isDue, load, order } from '../src/components/formulas/leitner.mjs';

assert.equal(addDays('2026-01-31', 1), '2026-02-01');
assert.equal(addDays('2026-12-31', 1), '2027-01-01');
assert.equal(addDays('2028-02-28', 1), '2028-02-29');
assert.equal(addDays('2026-03-28', 2), '2026-03-30'); // daylight-saving weekend

const day = '2026-11-07';
assert.deepEqual(answer(undefined, true, day), { box: 2, due: '2026-11-09' });
assert.deepEqual(answer(undefined, false, day), { box: 1, due: '2026-11-08' });
assert.deepEqual(answer({ box: 4, due: day }, true, day), { box: 5, due: '2026-11-23' });
assert.deepEqual(answer({ box: 5, due: day }, true, day), { box: 5, due: '2026-11-23' });
assert.deepEqual(answer({ box: 5, due: day }, false, day), { box: 1, due: '2026-11-08' });

assert.equal(isDue(undefined, day), false);
assert.equal(isDue({ box: 2, due: day }, day), true);
assert.equal(isDue({ box: 2, due: '2026-11-08' }, day), false);

const states = { a: { box: 3, due: '2026-11-20' }, b: { box: 1, due: '2026-11-07' }, d: { box: 2, due: '2026-11-01' } };
assert.deepEqual(order(['a', 'b', 'c', 'd', 'e'], states, day), ['d', 'b', 'c', 'e', 'a']);

// cards moved to another chapter keep their progress
const tok = 'uchebnik/8-klass/elektricheskie-yavleniya/elektricheskiy-tok';
const sila = 'uchebnik/8-klass/elektricheskie-yavleniya/sila-toka-napryazhenie-soprotivlenie';
const pole = 'uchebnik/8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-toka';
const em = 'uchebnik/8-klass/elektromagnitnye-yavleniya/elektromagnity';
const pm = 'uchebnik/8-klass/elektromagnitnye-yavleniya/postoyannye-magnity';
const zem = 'uchebnik/8-klass/elektromagnitnye-yavleniya/magnitnoe-pole-zemli';
const orp = 'uchebnik/8-klass/svetovye-yavleniya/otrazhenie-i-prelomlenie';
const otr = 'uchebnik/8-klass/svetovye-yavleniya/otrazhenie-sveta';
const pre = 'uchebnik/8-klass/svetovye-yavleniya/prelomlenie-sveta';
assert.equal(Object.keys(MOVED).length, 83);
const es = 'uchebnik/10-klass/elektrodinamika/';
assert.equal(MOVED[`${es}elektrostatika/potencial`], `${es}potencial/potencial`);
assert.equal(MOVED[`${es}elektrostatika/zakon-kulona`], undefined); // stays in «Электрическое поле»
const zs = 'uchebnik/10-klass/zakony-sohraneniya/';
assert.equal(MOVED[`${zs}mehanicheskaya-energiya/vtoraya-kosmicheskaya-skorost`], `${zs}zakon-sohraneniya-mehanicheskoy-energii/vtoraya-kosmicheskaya-skorost`);
assert.equal(MOVED[`${zs}mehanicheskaya-energiya/rabota-sily`], undefined); // stays in «Работа и энергия»
assert.equal(MOVED[`${es}zakony-postoyannogo-toka/eds`], `${es}zakon-oma-dlya-polnoy-cepi/eds`);
assert.equal(MOVED[`${es}zakony-postoyannogo-toka/zakon-oma-uchastka`], undefined); // stays in «Закон Ома. Соединение проводников»
const dn = 'uchebnik/10-klass/dinamika/';
assert.equal(MOVED[`${dn}sily-v-mehanike/zakon-guka`], `${dn}uprugost-i-trenie/zakon-guka`);
assert.equal(MOVED[`${dn}sily-v-mehanike/ves-tela`], undefined); // stays in «Тяготение и вес»
const ed = 'uchebnik/11-klass/elektrodinamika/';
assert.equal(MOVED[`${ed}magnitnoe-pole/sila-lorenca-11`], `${ed}sila-lorenca/sila-lorenca-11`);
assert.equal(MOVED[`${ed}magnitnoe-pole/sila-ampera-11`], undefined); // stays in «Магнитное поле. Сила Ампера»
assert.equal(MOVED[`${ed}elektromagnitnaya-indukciya/samoindukciya`], `${ed}samoindukciya/samoindukciya`);
assert.equal(MOVED[`${ed}elektromagnitnaya-indukciya/magnitnyj-potok`], undefined); // stays in «Электромагнитная индукция»
const kv = 'uchebnik/11-klass/kolebaniya-i-volny/';
assert.equal(MOVED[`${kv}mehanicheskie-kolebaniya/rezonans-11`], `${kv}energiya-kolebaniy/rezonans-11`);
assert.equal(MOVED[`${kv}mehanicheskie-kolebaniya/faza-kolebaniy`], undefined); // stays in «Механические колебания»
assert.equal(MOVED[`${kv}elektromagnitnye-kolebaniya/deystvuyushchie-znacheniya`], `${kv}peremennyy-tok/deystvuyushchie-znacheniya`);
assert.equal(MOVED[`${kv}elektromagnitnye-kolebaniya/formula-tomsona`], undefined); // stays in «Электромагнитные колебания»
const vs = 'uchebnik/11-klass/stroenie-vselennoy/';
assert.equal(MOVED[`${vs}vselennaya/kepler-3`], `${vs}solnechnaya-sistema/kepler-3`);
assert.equal(MOVED[`${vs}vselennaya/hr`], `${vs}zvezdy/hr`);
assert.equal(MOVED[`${vs}zemlya/rozhdenie`], `${vs}solnechnaya-sistema/rozhdenie`);
assert.equal(MOVED[`${vs}vselennaya/hubble`], undefined); // stays in «Галактики и Вселенная»
assert.equal(MOVED[`${orp}/zakon-otrazheniya`], `${otr}/zakon-otrazheniya`);
assert.equal(MOVED[`${orp}/ugol-padeniya`], `${otr}/ugol-padeniya`);
assert.equal(MOVED[`${orp}/zakon-prelomleniya`], `${pre}/zakon-prelomleniya`);
assert.equal(MOVED[`${orp}/polnoe-otrazhenie`], `${pre}/polnoe-otrazhenie`);
assert.equal(MOVED[`${orp}/obratimost`], undefined); // removed cards do not move
assert.equal(MOVED[`${pm}/pole-zemli`], `${zem}/pole-zemli`);
assert.equal(MOVED[`${pm}/polyusy`], undefined);
assert.equal(MOVED[`${tok}/reostat`], `${sila}/reostat`);
assert.equal(MOVED[`${pole}/rele`], `${em}/rele`);
assert.equal(MOVED[`${pole}/katushka`], undefined);
const store = {};
globalThis.localStorage = { getItem: (k) => store[k] ?? null, setItem: (k, v) => (store[k] = v) };
store[KEY] = JSON.stringify({
	[`${tok}/sila-toka`]: { box: 3, due: '2026-11-10' },
	[`${pole}/zvonok`]: { box: 2, due: '2026-11-09' },
	[`${pole}/elektromagnit`]: { box: 4, due: '2026-11-20' },
	[`${em}/elektromagnit`]: { box: 1, due: '2026-11-08' },
	[`${pole}/katushka`]: { box: 5, due: '2026-11-30' },
	[`${pm}/pole-zemli`]: { box: 2, due: '2026-11-12' },
	[`${pm}/polyusy`]: { box: 3, due: '2026-11-15' },
	[`${orp}/rasseyannoe`]: { box: 4, due: '2026-11-18' },
	[`${orp}/pokazatel`]: { box: 2, due: '2026-11-09' },
});
assert.deepEqual(load(), {
	[`${sila}/sila-toka`]: { box: 3, due: '2026-11-10' },
	[`${em}/zvonok`]: { box: 2, due: '2026-11-09' },
	[`${em}/elektromagnit`]: { box: 1, due: '2026-11-08' }, // a state already saved under the new key wins
	[`${pole}/katushka`]: { box: 5, due: '2026-11-30' },
	[`${zem}/pole-zemli`]: { box: 2, due: '2026-11-12' },
	[`${pm}/polyusy`]: { box: 3, due: '2026-11-15' },
	[`${otr}/rasseyannoe`]: { box: 4, due: '2026-11-18' },
	[`${pre}/pokazatel`]: { box: 2, due: '2026-11-09' },
});

console.log('leitner: all checks passed');

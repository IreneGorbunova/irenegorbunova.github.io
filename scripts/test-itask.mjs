/** What a pupil may type into a task with a number (src/components/itask/spec.ts). Run: node scripts/test-itask.mjs */
import assert from 'node:assert/strict';
import { judge, messages, parseNumber, rule } from '../src/components/itask/spec.ts';

const verdict = (answer, text) => judge(rule({ kind: 'number', ...answer }), { kind: 'number', text });
const right = (answer, ...texts) => texts.forEach((t) => assert.equal(verdict(answer, t).result, 'right', `«${t}» for ${answer.value} ${answer.unit}`));
const key = (answer, text, expected) => assert.deepEqual(verdict(answer, text).keys, expected, `«${text}» for ${answer.value} ${answer.unit}`);

// numbers in every usual spelling
right({ value: 0.004, unit: 'К⁻¹' }, '0,004', '0.004', ',004', '4·10⁻³', '4*10^-3', '4 · 10−3', '0,004 К-1', '4·10⁻³ К⁻¹');
right({ value: -600, unit: 'Дж' }, '−600', '-600', '–600 Дж', '- 600');
right({ value: 1200, unit: 'м' }, '1 200', '1200', '1\u00a0200 м', '1,2·10^3');

// a power of ten without a factor; its exponent is no part of the number
right({ value: 1000, unit: 'м' }, '10³', '10^3', '10 ^ 3', '10³ м', '10^3 м', '+10³', '1·10³', '1000 м', '1 000');
right({ value: 0.001, unit: 'м' }, '10⁻³', '10^-3', '10^−3', '10⁻³ м', '10^-3 м', '0,001');
right({ value: -100, unit: 'Дж' }, '−10²', '-10^2', '– 10² Дж');
right({ value: 10, unit: 'м²' }, '10 м²', '10м²', '10¹ м²', '10');
right({ value: 103, unit: 'м' }, '103', '103 м');
key({ value: 1000, unit: 'м' }, '10³ км', ['unit']);
key({ value: 1000, unit: 'м' }, '10³/2', ['unit']);
key({ value: 1000, unit: 'м', traps: [{ value: 100, hint: '' }] }, '10²', ['trap0']);

// where the exponent alone is asked, a typed power costs nothing
const exponent = { value: -12, unit: '', exponent: true, traps: [{ value: 12, hint: '' }] };
right(exponent, '−12', '-12');
for (const t of ['10⁻¹²', '10^-12', '10⁵', '1·10⁻¹²', '10⁻¹² с']) assert.deepEqual(verdict(exponent, t), { result: 'unfinished', keys: ['power'] }, `«${t}»`);
key(exponent, '12', ['trap0']);

// a fraction is a number too; a date, two bars, a division by zero and a mixed number are not
right({ value: 0.5, unit: 'Ом' }, '1/2', '1 / 2', '1\u20442', '2,5/5', '2.5 / 5', '1/2 Ом');
right({ value: 0.75, unit: 'Ом' }, '3/4 Ом', '3/4');
right({ value: 0.75, unit: 'м/с²' }, '3/4 м/с²', '30/40 м/с2');
right({ value: -0.5, unit: 'Ом' }, '-1/2', '−1/2', '– 1 / 2 Ом');
key({ value: 0.5, unit: 'Ом', traps: [{ value: 2, hint: '' }] }, '6/3', ['trap0']);
for (const unit of ['Ом', '']) for (const t of ['1/0', '0/0', '12/05/2026', '1/2/3', '12.05.2026', '23.12/2026/1', '1 1/2', '1½', '1/2²', '2²/4', '1/2·10³', '1/2 3']) key({ value: 0.5, unit }, t, ['unit']);
for (const t of ['/2', '1/', '1/а', 'a/2', '-/2']) assert.equal(verdict({ value: 0.5, unit: 'Ом' }, t).result, 'unfinished', `«${t}»`);
key({ value: 0.5, unit: 'Ом' }, '1/2 кОм', ['unit']);

// the right unit is right in every spelling
right({ value: 8, unit: 'Н·м' }, '8 Нм', '8 Н·м', '8 н*м', '8Hм');
right({ value: 200, unit: 'Н' }, '200 H', '200 н', '200Н');
right({ value: 1, unit: 'ч' }, '1 час', '1 ч.', '1ч');
right({ value: 10, unit: 'м/с²' }, '10 м/с2', '10 м/с^2', '10 м / с²');
right({ value: 748, unit: 'мм рт. ст.' }, '748 мм рт ст', '748 мм рт. ст.', '748');
right({ value: 3, unit: 'раза' }, '3 раз', '3 раза');
right({ value: 20, unit: '°C' }, '20 °С', '20°', '20 ℃');

// another unit, or none expected: the pupil is asked for the number alone and loses nothing
key({ value: 500, unit: 'Дж' }, '0,5 кДж', ['unit']);
key({ value: 5, unit: 'МДж' }, '5 мДж', ['unit']);
key({ value: 2, unit: '' }, '2 м', ['unit']);
key({ value: 2, unit: 'м' }, 'два', ['empty']);
const said = (unit) => messages({ ask: '', why: '', answer: { kind: 'number', value: 1, unit } }).find((m) => m.key === 'unit').html;
assert.equal(said('мм рт. ст.'), 'Впишите только число. Единицы ответа: мм рт. ст.');
assert.equal(said('Н·м'), 'Впишите только число. Единицы ответа: Н·м.');
assert.equal(said(''), 'Впишите только число.');

// a trap keeps to its own neighborhood
const pressure = { value: 2352, unit: 'Па', tol: 50, traps: [{ value: 24, hint: '' }, { value: 23520, hint: '' }] };
key(pressure, '24', ['trap0']);
key(pressure, '40', []);
key(pressure, '23500', ['trap1']);
right(pressure, '2350', '2400');
key({ value: 1000, unit: '', tol: 20, traps: [{ value: 1800, hint: '' }, { value: 1780, hint: '' }] }, '1780', ['trap1']);
assert.equal(parseNumber(''), null);
// a phone turns two hyphens into a long dash: it is a minus as well
for (const minus of ['-', '−', '–', '—']) assert.equal(parseNumber(`${minus}2,5`).value, -2.5);

// a hint under the first thing of the right order could never be seen
assert.throws(() => messages({ ask: '', why: '', answer: { kind: 'order', right: ['a', 'b'], reverse: '', wrong: { a: 'x' } } }));
console.log('itask: all typed answers judged as expected');

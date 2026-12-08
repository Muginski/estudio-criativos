import assert from 'node:assert/strict';
import { getPrecoPro, fmtPreco } from '../src/lib/offer.js';

for (const value of [undefined, '', 'abc', '-1', '0', 'Infinity', '29.999']) {
  assert.equal(getPrecoPro(value), '29.99', `invalid/default: ${value}`);
}
for (const [value, expected] of [['37.50', '37.50'], ['37,50', '37.50'], ['30', '30.00'], [' 9.5 ', '9.50']]) {
  assert.equal(getPrecoPro(value), expected);
  assert.equal(fmtPreco(getPrecoPro(value)), `R$ ${expected.replace('.', ',')}`);
}
console.log('PASS offer: default, override, comma, decimals, invalid values and formatting');

import assert from 'node:assert/strict';
import { bindDrop } from '../src/lib/vtool.js';

let clicks = 0, files;
const classes = new Set();
const drop = {
  textContent: 'Arraste um vídeo aqui', attrs: {},
  setAttribute(k, v) { this.attrs[k] = v; },
  classList: { add: k => classes.add(k), remove: k => classes.delete(k) },
  click() { this.onclick(); },
};
const input = { click: () => clicks++, files: [{ name: 'synthetic.mp4' }], value: 'chosen' };
bindDrop(null, drop, input, picked => { files = picked; });
assert.equal(drop.tabIndex, 0);
assert.equal(drop.attrs.role, 'button');
assert.match(drop.attrs['aria-label'], /Selecionar arquivo.*vídeo/);
for (const key of ['Enter', ' ']) {
  let prevented = false;
  drop.onkeydown({ target: drop, key, preventDefault: () => { prevented = true; } });
  assert.equal(prevented, true);
}
assert.equal(clicks, 2);
drop.onkeydown({ target: drop, key: 'Enter', repeat: true, preventDefault() {} });
drop.onkeydown({ target: input, key: 'Enter', preventDefault() {} });
assert.equal(clicks, 2);
let stopped = false;
input.onclick({ stopPropagation: () => { stopped = true; } });
assert.equal(stopped, true);
drop.ondragover({ preventDefault() {} });
assert.equal(classes.has('over'), true);
drop.ondrop({ preventDefault() {}, dataTransfer: { files: input.files } });
assert.deepEqual(files, input.files);
assert.equal(classes.has('over'), false);
files = null;
input.onchange();
assert.deepEqual(files, input.files);
assert.equal(input.value, '');
console.log('PASS drop: keyboard, repeat, nested input, propagation, drag/drop and file change');

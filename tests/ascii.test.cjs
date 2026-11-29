const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync('app/static/js/ascii.js', 'utf8');
const gallery = ['ghost', 'doge', 'linux'].map(id => ({id, name: id, art: id, render_id: id, wide: id === 'doge'}));
function visit(storage, blocked = false) {
  const art = {dataset: {gallery: JSON.stringify(gallery)}, classList: {toggle() {}}, setAttribute() {}};
  const elements = {'.ghost': art, '#art-subject': {}, '#art-render': {}};
  vm.runInNewContext(code, {document: {querySelector: key => elements[key]}, localStorage: {
    getItem: () => { if (blocked) throw Error('blocked'); return storage.value; },
    setItem: (key, value) => { if (blocked) throw Error('blocked'); storage.value = value; }
  }});
  return {art};
}
const storage = {};
const sequence = Array.from({length: 30}, () => visit(storage).art.textContent);
for (let i = 1; i < sequence.length; i++) assert.notEqual(sequence[i], sequence[i - 1]);
for (let i = 0; i < sequence.length; i += 3) assert.equal(new Set(sequence.slice(i, i + 3)).size, 3);
for (const value of ['broken json', 'null', '123', '[]', '{"remaining":["obsolete"]}']) assert.ok(visit({value}).art.textContent);
assert.ok(visit({}, true).art.textContent);
console.log('ASCII checks passed: reload deck, cycle boundaries, corrupt/blocked storage.');

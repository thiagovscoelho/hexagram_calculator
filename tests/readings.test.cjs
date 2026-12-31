'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const appPath = require('./support/app-path.cjs');
const {runInNewContext, Script} = require('node:vm');

const read = file => readFileSync(appPath(file),'utf8');
const page = read('index.html');
const scripts = [...page.matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
const sources = scripts.map(read);
const exportsForTest = [
  'Hexagram','decodeKey','numberKey','diceKey','parseRolls','parseNumber',
  'structureView','readingView','summaryView','derivedView','sequencesView',
  'LEGGE','ZHOUYI','IMAGES','REFLECTIONS','FORMATS','codeFor'
];
// Compile all scripts together to catch duplicate names. Evaluate only the
// DOM-independent portion in the same order as the actual entry point.
new Script(sources.join('\n'));
const api = runInNewContext(sources.slice(0,-1).join('\n') +
  '\n({' + exportsForTest.join(',') + '})');
const {Hexagram, decodeKey, numberKey, diceKey, parseRolls, parseNumber} = api;

test('only valid King Wen numbers and complete rolls enter a reading', () => {
  assert.equal(parseNumber(' 01 ', [2]).hex.number,1);
  assert.equal(parseNumber('64', []).hex.number,64);
  for (const number of ['0','65','-3','3.00','6e1','', '3a']) assert.ok(parseNumber(number,[]).error);
  const empty = Array(6).fill('');
  const still = parseRolls(['2','4',...empty]).hex;
  assert.equal(numberKey(still),'53');
  assert.equal(diceKey(still),'d8-24');
  assert.equal(parseRolls(['2','4','1',...empty.slice(1)]).index,3);
  assert.equal(parseRolls(['2','3.5',...empty]).index,1);
  assert.equal(parseRolls(['2','9',...empty]).index,1);
  const example = parseRolls([...('24784744')]).hex;
  assert.equal(numberKey(example),'53.2');
  assert.equal(example.target().number,57);
  assert.equal(diceKey(example),'d8-24784744');
  for (const bad of ['1.11','-1','65','0','1.0','d8-12abc','d8-111','d8-91','9x','<b>']) {
    assert.throws(() => decodeKey(bad));
  }
});

test('number, D8 links and all nine output choices restore the expected reading', () => {
  for (let n = 1; n <= 64; n++) {
    for (let mask=0; mask<64; mask++) {
      const hex = Hexagram.fromNumber(n,[1,2,3,4,5,6].filter(i => mask & (1 << (i-1))));
      for (const key of [numberKey(hex), diceKey(hex)]) {
        assert.equal(decodeKey(key).render(),hex.render());
      }
      for (const [fmt,label] of Object.entries(api.FORMATS)) {
        const restored = Hexagram.parse(api.codeFor(hex,fmt));
        assert.equal(restored.render(),label.endsWith('static') ? hex.binaryRepresentation : hex.render());
      }
    }
  }
});

test('each rendered figure has accurate moving marks, text, links and relationships', () => {
  for (let n = 1; n <= 64; n++) {
    const still = decodeKey('d8-' + diceKey(Hexagram.fromNumber(n)).slice(3,5));
    for (const h of [still, Hexagram.fromNumber(n,[2,5]), Hexagram.fromNumber(n,[1,2,3,4,5,6])]) {
      const summary = api.summaryView(h,false);
      const reading = api.readingView(h,'both');
      const derived = api.derivedView(h);
      const sequences = api.sequencesView(h);
      const structure = api.structureView(h,'binary*');
      const moves = h.movingLineNumbers;
      const html = [summary,reading,derived,sequences,structure].join('');
      assert.doesNotMatch(html,/undefined|NaN|\[object Object\]/);
      assert.equal([...summary.matchAll(/class="bar moving" data-line="(\d)"/g)].map(m => m[1]).reverse().join(),moves.join());
      assert.equal((derived.match(/data-go=/g) || []).length,moves.length ? 15 : 14);
      assert.equal((sequences.match(/data-go=/g) || []).length,19+h.cycle().length);
      assert.equal(summary.includes('Changes to'),moves.length>0);
      for (const entry of [api.ZHOUYI[n],api.LEGGE[n]]) {
        for (const text of [entry.judgment,...entry.lines,entry.image]) assert.ok(reading.includes(text));
        if (entry.special) assert.ok(reading.includes(entry.special));
      }
      assert.ok(reading.includes(api.REFLECTIONS[n]));
      assert.ok(reading.includes(api.IMAGES[n]));
      if (moves.length) assert.ok(reading.includes(api.LEGGE[h.target().number].judgment));
    }
  }
});


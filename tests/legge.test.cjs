'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const appPath = require('./support/app-path.cjs');
const { test } = require('node:test');
const vm = require('node:vm');

const scripts = ['iching-core.js', 'legge.js']
  .map(name => readFileSync(appPath('js', name), 'utf8'));
const { LEGGE, Hexagram } = vm.runInNewContext([...scripts, '({ LEGGE, Hexagram })'].join('\n'));

test('Each King Wen entry has a judgment and Great Image with separate print sources', () => {
  assert.equal(Object.keys(LEGGE).length, 64);
  for (let n = 1; n <= 64; n++) {
    const entry = LEGGE[n];
    for (const key of ['judgment', 'image']) {
      assert.ok(entry[key].length > 30, `Missing ${key} at ${n}`);
      const url = new URL(key === 'judgment' ? entry.url : entry.imageUrl);
      assert.equal(url.origin, 'https://archive.org');
      assert.match(url.pathname, /^\/details\/sacredbooksofchi16conf\/page\/n?\d+\/mode\/1up$/);
    }
    assert.equal(entry.lines.length, 6, `Line count at ${n}`);
    assert.equal(Boolean(entry.special), n === 1 || n === 2);
    const passages = [entry.judgment, entry.image, ...entry.lines];
    if (entry.special) passages.push(entry.special);
    for (const text of passages) {
      assert.match(text, /[.!?]’?$/, `Final punctuation at ${n}`);
      assert.doesNotMatch(text, /[\d<>\\�]|\s{2,}/, `Check for scanning errors at ${n}`);
      assert.equal(text.split('(').length, text.split(')').length, `Parentheses at ${n}`);
    }
  }
});

test('Every translated line agrees with its position and polarity in the calculator', () => {
  const positions = [/\bfirst\b/, /\bsecond\b/, /\bthird\b/, /\bfourth\b/, /\bfifth\b/, /\b(sixth|topmost)\b/];
  for (let n = 1; n <= 64; n++) {
    const hex = Hexagram.fromNumber(n);
    LEGGE[n].lines.forEach((line, i) => {
      const label = `Hexagram ${n}, line ${i + 1}`;
      assert.match(line, positions[i], label);
      const polarity = line.match(/\b(?:un)?divided\b/)?.[0];
      assert.equal(polarity, hex.lines[i] ? 'undivided' : 'divided', label);
    });
  }
});

test('Selected passages and both extra texts remain correctly assigned', () => {
  assert.match(LEGGE[1].lines[0], /dragon lying hid/);
  assert.match(LEGGE[1].special, /use of the number nine/);
  assert.match(LEGGE[2].special, /use of the number six/);
  assert.match(LEGGE[24].image, /solstice/);
  assert.match(LEGGE[63].image, /water above it/);
  assert.match(LEGGE[64].image, /fire above it/);
  assert.match(LEGGE[64].judgment, /young fox/);
  assert.match(LEGGE[64].lines[5], /it will fail of what is right/);
});

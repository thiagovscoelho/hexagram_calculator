'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const appPath = require('./support/app-path.cjs');
const { test } = require('node:test');
const vm = require('node:vm');

// Load the same classic scripts as the browser without requiring a bundler.
const scripts = ['iching-core.js', 'zhouyi.js', 'images.js']
  .map(name => readFileSync(appPath('js', name), 'utf8'));
const { ZHOUYI, IMAGES, Hexagram } = vm.runInNewContext([...scripts, '({ ZHOUYI, IMAGES, Hexagram })'].join('\n'));

test('Each King Wen number has one traditional title, judgment, Great Image and six lines', () => {
  assert.equal(Object.keys(ZHOUYI).length, 64);
  const titles = new Set();
  const text = /^[\p{Script=Han}，。；：、？]+[。？]$/u;
  for (let n = 1; n <= 64; n++) {
    const { title, pinyin, judgment, image, lines } = ZHOUYI[n];
    assert.match(title, /^\p{Script=Han}{1,2}$/u);
    titles.add(title);
    assert.match(pinyin, /^[A-Z]\p{Ll}+$/u);
    assert.match(pinyin.normalize('NFD'), /[\u0300\u0301\u0304\u030c]/u);
    assert.match(judgment, text);
    assert.match(image, text);
    // The opening Image has 健 rather than the title 乾.
    if (n === 1) assert.equal(image, '天行健，君子以自強不息。');
    else assert.ok(image.includes(title), 'Image must name hexagram ' + n);
    assert.equal(lines.length, 6);
    lines.forEach(line => assert.match(line, text));
  }
  assert.equal(titles.size, 64);
});

test('All 384 line labels agree with the diagram in position and polarity', () => {
  for (let n = 1; n <= 64; n++) {
    Hexagram.fromNumber(n).lines.forEach((bit, i) => {
      const value = bit ? '九' : '六';
      const position = '初二三四五上'[i];
      const label = (i === 0 || i === 5) ? position + value : value + position;
      assert.equal(ZHOUYI[n].lines[i].slice(0, 3), label + '：', 'Line ' + n + '.' + (i + 1));
    });
  }
});

test('Only Heaven and Earth carry the additional use-of-nine and use-of-six texts', () => {
  assert.deepEqual(Object.keys(ZHOUYI).filter(n => ZHOUYI[n].special), ['1', '2']);
  assert.equal(ZHOUYI[1].special, '用九：見群龍無首，吉。');
  assert.equal(ZHOUYI[2].special, '用六：利永貞。');
});

test('Each Great Image has a distinct English rendering under the same number', () => {
  assert.deepEqual(Object.keys(IMAGES), Object.keys(ZHOUYI));
  assert.equal(new Set(Object.values(IMAGES)).size, 64);
  for (const image of Object.values(IMAGES)) assert.match(image, /^[A-Z].+\.$/u);
});

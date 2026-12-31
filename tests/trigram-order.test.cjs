'use strict';

const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');
const appPath = require('./support/app-path.cjs');

const scripts = ['iching-core.js', 'readings.js']
  .map(name => readFileSync(appPath('js', name), 'utf8'));
const { Hexagram, decodeKey, diceKey, numberKey, parseRolls } = runInNewContext(
  [...scripts, '({ Hexagram, decodeKey, diceKey, numberKey, parseRolls })'].join('\n'));

// Independent of the implementation. Eighth Wing faces 1–8 are Heaven,
// Earth, Thunder, Wind, Water, Fire, Mountain and Lake (Hacker, pp. 37, 104).
const wingBits = ['111', '000', '100', '011', '010', '101', '001', '110'];
const faces = [1, 2, 3, 4, 5, 6, 7, 8];

test('all 64 two-roll casts preserve the original faces and keep binary as the default', () => {
  for (const lower of faces) {
    for (const upper of faces) {
      const pair = String(lower) + upper;
      const fields = [...pair, ...Array(6).fill('')];
      const binary = parseRolls(fields).hex;
      const wing = parseRolls(fields, 'wing').hex;
      assert.equal(binary.decimalBinaryValue, (lower - 1) * 8 + upper - 1);
      assert.equal(wing.binaryRepresentation, wingBits[lower - 1] + wingBits[upper - 1]);
      assert.equal(diceKey(binary), 'd8-' + pair);
      assert.equal(diceKey(wing, 'wing'), 'd8-wing-' + pair);
      assert.equal(parseRolls(fields, 'binary').hex.number, binary.number);
      assert.equal(decodeKey('d8-' + pair).number, binary.number);
      assert.equal(decodeKey('d8-wing-' + pair).number, wing.number);
      assert.equal(wing.movingLineNumbers.length, 0);
    }
  }
});

test('Eighth Wing retains the exact six line rolls and the yarrow probabilities', () => {
  for (const lower of faces) {
    for (const upper of faces) {
      const bits = wingBits[lower - 1] + wingBits[upper - 1];
      // Rotate the faces so each position sees every value and order matters.
      for (let start = 0; start < 8; start++) {
        const lines = faces.concat(faces).slice(start, start + 6);
        const rolls = String(lower) + upper + lines.join('');
        const hex = parseRolls([...rolls], 'wing').hex;
        const moving = lines.map((face, i) => bits[i] === '1' ? face <= 3 : face === 8);
        assert.deepEqual([...hex.movingLines], moving);
        assert.equal(diceKey(hex, 'wing'), 'd8-wing-' + rolls);
        assert.equal(decodeKey('d8-wing-' + rolls).render(), hex.render());
      }
    }
  }
  const example = decodeKey('d8-wing-74784744');
  assert.equal(numberKey(example), '53.2');
  assert.equal(example.target().number, 57);
  assert.equal(diceKey(example), 'd8-24784744');
  assert.equal(numberKey(decodeKey('d8-wing-33388388')), '51.123456');
});

test('all 4,096 readings convert from number or notation to equivalent Eighth Wing dice', () => {
  for (let n = 1; n <= 64; n++) {
    for (let mask = 0; mask < 64; mask++) {
      const moves = [1, 2, 3, 4, 5, 6].filter(i => mask & (1 << (i - 1)));
      const hex = Hexagram.fromNumber(n, moves);
      const lower = wingBits.indexOf(hex.lowerTrigram.binaryRepresentation) + 1;
      const upper = wingBits.indexOf(hex.upperTrigram.binaryRepresentation) + 1;
      const key = 'd8-wing-' + lower + upper + hex.draws.join('');
      assert.equal(diceKey(hex, 'wing'), key);
      assert.equal(diceKey(Hexagram.parse(hex.render('9876')), 'wing'), key);
      const restored = decodeKey(key);
      assert.equal(numberKey(restored), numberKey(hex));
      assert.equal(restored.target().number, hex.target().number);
    }
  }
});

test('invalid roll counts, faces and prefixes cannot become a different cast', () => {
  for (const bad of ['d8-wing-', 'd8-wing-1', 'd8-wing-09', 'd8-wing-74x', 'd8-wing-747',
    'd8-wing-74784749', 'd8-wing-747847441', 'd8-wing74', 'd8-other-74']) {
    assert.throws(() => decodeKey(bad), bad);
  }
  assert.equal(parseRolls([...'94784744'], 'wing').index, 0);
  assert.equal(parseRolls([...'70784744'], 'wing').index, 1);
  assert.equal(parseRolls([...'7478474', ''], 'wing').index, 7);
  for (const bad of ['7', '747', '747847447']) assert.ok(parseRolls([...bad], 'wing').error);
  assert.throws(() => parseRolls([...'74784744'], 'other'));
  assert.throws(() => diceKey(decodeKey('53.2'), 'other'));
});

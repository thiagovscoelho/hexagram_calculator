/**
 * Run from the project directory with Node >=18:
 *   node tests/core.cjs
 *   node tests/core.cjs ../original/js/iching-core.js
 * The optional comparison executes the supplied script. Use a trusted copy
 * of the original calculator, just as you would when opening it in a browser.
 */
'use strict';

const { strict: assert } = require('node:assert');
const { readFileSync } = require('node:fs');
const appPath = require('./support/app-path.cjs');
const { test } = require('node:test');
const { runInThisContext } = require('node:vm');

// Give each classic script its own lexical scope and shared built-in types.
function loadCore(filename) {
  const script = readFileSync(filename, 'utf8');
  return runInThisContext(`(() => {\n${script}\nreturn { Hexagram, Trigram }; })()`, { filename });
}

const { Hexagram, Trigram } = loadCore(appPath('js/iching-core.js'));
const original = process.argv[2] ? loadCore(process.argv[2]) : null;

// The I Ching Handbook, pp. 4–6. Decimal value indexed by King Wen no. − 1.
const values = [
  63,  0, 34, 17, 58, 23, 16,  2, 59, 55, 56,  7, 47, 61,  8,  4,
  38, 25, 48,  3, 37, 41,  1, 32, 39, 57, 33, 30, 18, 45, 14, 28,
  15, 60,  5, 40, 43, 53, 10, 20, 49, 35, 62, 31,  6, 24, 22, 26,
  46, 29, 36,  9, 11, 52, 44, 13, 27, 54, 19, 50, 51, 12, 42, 21
];
const positions = [1, 2, 3, 4, 5, 6];
const formats = ['binary', '9876', 'glyph', 'hanzi', 'shortStrength', 'longStrength'];
const figures = values.map((_, i) => Hexagram.fromNumber(i + 1));
const numbers = array => array.map(h => h.number);
const binary = value => value.toString(2).padStart(6, '0');
const weight = n => 1 << (6 - n);
const options = format => ['binary', '9876'].includes(format)
  ? { trigramSeparator: '-' } : { separator: ', ' };

test('King Wen numbers, trigram windows, themes and line relations', () => {
  const groups = new Map();
  for (const h of figures) {
    const value = values[h.number - 1];
    const bits = binary(value);
    assert.equal(h.decimalBinaryValue, value);
    assert.equal(h.textualNumber, String(h.number).padStart(2, '0'));
    assert.equal(h.glyph, String.fromCodePoint(0x4DC0 + h.number - 1));
    assert.equal(h.binaryRepresentation, bits);
    assert.equal(h.lowerTrigram.index, 1 + (value >> 3));
    assert.equal(h.upperTrigram.index, 1 + (value & 7));
    assert.deepEqual(h.trigrams().map(t => t.binaryRepresentation), [0, 1, 2, 3].map(i => bits.slice(i, i + 3)));
    assert.equal(h.nuclear().binaryRepresentation, bits.slice(1, 4) + bits.slice(2, 5));
    assert.ok(h.themeGroup);
    groups.set(h.themeGroup, (groups.get(h.themeGroup) || 0) + 1);
    assert.deepEqual(h.correctLines(), positions.filter(n => bits[n - 1] === '101010'[n - 1]));
    assert.deepEqual(h.incorrectLines(), positions.filter(n => bits[n - 1] !== '101010'[n - 1]));
    for (const { a, b, holds } of h.holdingPairs()) {
      assert.equal(b, a + 1);
      assert.equal(holds, bits[a - 1] !== bits[b - 1]);
    }
    for (const { a, b, corresponds } of h.correspondencePairs()) {
      assert.equal(b, a + 3);
      assert.equal(corresponds, bits[a - 1] !== bits[b - 1]);
    }
    assert.equal(h.inverse().binaryRepresentation, [...bits].reverse().join(''));
    assert.equal(h.opposite().decimalBinaryValue, 63 - value);
  }
  assert.deepEqual([...groups.values()], Array(8).fill(8));
});

test('worked examples in the Handbook, pp. 76–79 and 93–97', () => {
  assert.equal(Hexagram.fromNumber(25).nuclear().number, 53);
  const h = Hexagram.fromNumber(26);
  assert.deepEqual(numbers([h.nuclear(), h.secondNuclear(), h.thirdNuclear(),
    h.fourthNuclear(), h.fifthNuclear()]), [54, 43, 27, 34, 41]);
  assert.equal(Hexagram.fromNumber(63).nuclear().number, 64);
  assert.equal(Hexagram.fromNumber(64).nuclear().number, 63);
  assert.deepEqual(numbers(Hexagram.fromNumber(24).cycle()), [24, 7, 15, 16, 8, 23]);
  const army = Hexagram.fromNumber(7);
  assert.deepEqual(numbers(army.flower().antecedents), [19, 46, 40, 29, 4]);
  assert.deepEqual(numbers(army.flower().consequents), [2]);
  assert.deepEqual(numbers(army.story()), [7, 19, 24, 36, 55, 49, 13, 33, 44, 6, 59, 4, 7]);
});

test('all single, double and triple nuclear transformations use the intended windows', () => {
  // Each pair gives zero-based starts of two three-line windows.
  const windows = { nuclear: [1, 2], secondNuclear: [0, 1], thirdNuclear: [2, 3],
                    fourthNuclear: [0, 2], fifthNuclear: [1, 3] };
  for (const [method, [lo, hi]] of Object.entries(windows)) {
    const counts = new Map();
    for (const h of figures) {
      let actual = h;
      let bits = h.binaryRepresentation;
      const depth = hi - lo === 2 ? 3 : 2;
      for (let i = 0; i < depth; i++) {
        actual = actual[method]();
        bits = bits.slice(lo, lo + 3) + bits.slice(hi, hi + 3);
        assert.equal(actual.binaryRepresentation, bits, `#${h.number} ${method} pass ${i + 1}`);
      }
      counts.set(actual.number, (counts.get(actual.number) ?? 0) + 1);
    }
    if (method === 'nuclear') {
      assert.deepEqual([...counts.keys()].sort((a, b) => a - b), [1, 2, 63, 64]);
      assert.deepEqual([...counts.values()], [16, 16, 16, 16]);
    }
  }
});

test('every flower, story and rotation cycle agrees with direct bit operations', () => {
  for (const h of figures) {
    const center = h.decimalBinaryValue;
    const petals = h.flower();
    for (const n of positions) {
      const petal = center ^ weight(n);
      const group = petal > center ? petals.antecedents : petals.consequents;
      assert.ok(group.some(p => p.decimalBinaryValue === petal));
    }
    assert.equal(petals.antecedents.length + petals.consequents.length, 6);
    const story = h.story();
    assert.equal(story.length, 13);
    assert.equal(story[6].number, h.opposite().number);
    assert.equal(story[12].number, h.number);
    for (let step = 0; step < 12; step++) {
      assert.equal(story[step].decimalBinaryValue ^ story[step + 1].decimalBinaryValue, weight(step % 6 + 1));
    }
    const cycle = h.cycle();
    assert.ok([1, 2, 3, 6].includes(cycle.length));
    assert.equal(new Set(numbers(cycle)).size, cycle.length);
    let value = center;
    for (const item of cycle) {
      assert.equal(item.decimalBinaryValue, value);
      value = (value >> 1) | ((value & 1) << 5);
    }
    assert.equal(value, center);
  }
});

test('each line separately has exact 6, 7, 8, 9 frequencies of 1, 5, 7, 3 per 16', () => {
  const histograms = positions.map(() => [0, 0, 0, 0]);
  for (const h of figures) {
    for (let d = 1; d <= 8; d++) {
      const draws = Array(6).fill(d);
      const roll = new Hexagram(h.lowerTrigram, h.upperTrigram, draws);
      assert.deepEqual(roll.draws, draws);
      assert.deepEqual(roll.movingLines, h.lines.map(bit => bit ? d < 4 : d === 8));
      [...roll.render('9876')].forEach((digit, i) => histograms[i][Number(digit) - 6]++);
    }
  }
  for (const counts of histograms) assert.deepEqual(counts, [32, 160, 224, 96]);
});

test('4,096 readings with every target, emblem transition and notation round trip', () => {
  for (const h of figures) {
    for (let mask = 0; mask < 64; mask++) {
      const moving = positions.filter(n => mask & weight(n));
      const reading = Hexagram.fromNumber(h.number, moving);
      const target = h.decimalBinaryValue ^ mask;
      assert.deepEqual(reading.movingLineNumbers, moving);
      assert.equal(reading.target().decimalBinaryValue, target);
      assert.equal(reading.target().number, values.indexOf(target) + 1);
      assert.equal(reading.render('binary', { movingMask: Array(6).fill(false) }), h.binaryRepresentation);
      assert.equal(reading.emblems().length, 5);
      reading.emblems().forEach(({ pair, from, to, changed }, i) => {
        assert.deepEqual(pair, [i + 1, i + 2]);
        assert.equal(from.binary, h.binaryRepresentation.slice(i, i + 2));
        assert.equal(to.binary, binary(target).slice(i, i + 2));
        assert.equal(changed, pair.some(n => moving.includes(n)));
      });
      for (const format of formats) {
        const code = reading.render(format, options(format));
        const parsed = Hexagram.parse(code);
        assert.equal(parsed.number, h.number);
        assert.deepEqual(parsed.draws, reading.draws);
        assert.equal(Hexagram.parse(reading.render(format), { format }).render(), reading.render());
      }
    }
  }
});

test('valid static inputs, README examples, traditional characters and invalid inputs', () => {
  const staticReading = Hexagram.combine(new Trigram(5), new Trigram(3));
  assert.equal(staticReading.render(), '100010');
  assert.deepEqual(staticReading.movingLineNumbers, []);
  assert.throws(() => staticReading.target());
  assert.ok(staticReading.emblems().every(em => !('to' in em)));
  for (const code of ['1*0*0-010', '968-878', '阳*, 阴*, 阴, 阴, 阳, 阴', '陽*陰*陰陰陽陰',
    '⚊*, ⚋*, ⚋, ⚋, ⚊, ⚋', 'Strong→Weak, Weak→Strong, Weak, Weak, Strong, Weak']) {
    const h = Hexagram.parse(code);
    assert.equal(h.number, 3);
    assert.deepEqual(h.movingLineNumbers, [1, 2]);
    assert.deepEqual(h.draws, [3, 8, 7, 7, 4, 7]);
  }
  for (const code of ['', '0000', '0010010', '*111111', '001**100', '67891a', '⚋⚋⚊⚊⚋⚋?', '陰11111']) {
    assert.throws(() => Hexagram.parse(code));
  }
  for (const n of [0, 65, 2.5, NaN, '4']) assert.throws(() => Hexagram.fromNumber(n));
  for (const lines of [[0], [7], [2, 2], ['3'], [2.5], 1]) assert.throws(() => Hexagram.fromNumber(1, lines));
  for (const face of [0, 9, 1.5, '1', NaN]) assert.throws(() => new Trigram(face));
  for (const rolls of [[], Array(6), [1, 2, 3, 4, 5], [0, 2, 3, 4, 5, 6], [1, 2, 3, 4, 5, 9]]) {
    assert.throws(() => staticReading.setDraws(rolls));
  }
});

if (original) {
  test('original core parity across 64 figures and all 4,096 movement masks', () => {
    const { Hexagram: OldHex, Trigram: OldTri } = original;
    assert.deepEqual(Trigram._data, OldTri._data);
    assert.deepEqual(Hexagram._data, OldHex._data);
    for (const h of figures) {
      const old = new OldHex(new OldTri(h.lowerTrigram.index), new OldTri(h.upperTrigram.index));
      for (const prop of ['name', 'glyph', 'textualNumber', 'decimalBinaryValue', 'lines', 'lineRoles', 'lineDomains']) {
        assert.deepEqual(h[prop], old[prop]);
      }
      for (const method of ['correctLines', 'incorrectLines', 'holdingPairs', 'correspondencePairs']) {
        assert.deepEqual(h[method](), old[method]());
      }
      for (const method of ['opposite', 'inverse', 'rotate']) {
        assert.equal(h[method]().textualNumber, old[method]().textualNumber);
      }
      assert.deepEqual(numbers(h.cycle()), old.cycle().map(x => Number(x.textualNumber)));

      // The three deliberate changes follow from correcting line direction.
      // Reversal of the old nuclear result repairs one application.
      for (const method of ['nuclear', 'secondNuclear', 'thirdNuclear', 'fourthNuclear', 'fifthNuclear']) {
        assert.equal(h[method]().textualNumber, old[method]().inverse().textualNumber);
      }
      // Reversing the input and output repairs the old flipped index.
      const reversed = old.inverse();
      const correctedNumbers = list => list.map(item => Number(item.inverse().textualNumber));
      assert.deepEqual(numbers(h.story()), correctedNumbers(reversed.story()));
      // Only the classification and order of petals can change.
      const petals = ({ antecedents, consequents }) =>
        [...antecedents, ...consequents].map(p => p.textualNumber).sort();
      assert.deepEqual(petals(h.flower()), petals(old.flower()));

      for (let mask = 0; mask < 64; mask++) {
        const flags = positions.map(n => Boolean(mask & weight(n)));
        const reading = h.withKinetics(flags);
        const baseline = old.withKinetics(flags);
        assert.deepEqual(reading.draws, baseline.draws);
        assert.deepEqual(reading.movingLines, baseline.movingLines);
        assert.equal(reading.target().textualNumber, baseline.target().textualNumber);
        assert.deepEqual(reading.emblems(), baseline.emblems());
        assert.equal(reading.renderEmblems(), baseline.renderEmblems());
        for (const f of formats) {
          const code = reading.render(f, options(f));
          assert.equal(code, baseline.render(f, options(f)));
          assert.deepEqual(Hexagram.parse(code).draws, OldHex.parse(code).draws);
        }
      }
    }
  });
}

/**
 * I Ching calculator, independent of the DOM. In a classic browser script,
 * Trigram and Hexagram are globals. All sequences run from bottom to top.
 * Line n occupies array index n - 1, including in the nuclear patterns.
 * For numeric conversion the bottom line is the most significant bit.
 *
 * Page numbers below refer to Edward A. Hacker, The I Ching Handbook.
 */
class Trigram {
  static _data = {
    1: { binary: '000', name: 'Earth',    glyph: '☷', sequence: '2' },
    2: { binary: '001', name: 'Mountain', glyph: '☶', sequence: '7' },
    3: { binary: '010', name: 'Water',    glyph: '☵', sequence: '5' },
    4: { binary: '011', name: 'Wind',     glyph: '☴', sequence: '4' },
    5: { binary: '100', name: 'Thunder',  glyph: '☳', sequence: '3' },
    6: { binary: '101', name: 'Fire',     glyph: '☲', sequence: '6' },
    7: { binary: '110', name: 'Lake',     glyph: '☱', sequence: '8' },
    8: { binary: '111', name: 'Heaven',   glyph: '☰', sequence: '1' }
  };

  constructor(index) {
    if (!Number.isInteger(index) || index < 1 || index > 8) {
      throw new RangeError('Trigram index must be an integer between 1 and 8');
    }
    this._index = index;
    this._info = Trigram._data[index];
  }

  get index() { return this._index; } // Always binary value + 1
  get binaryRepresentation() { return this._info.binary; }
  get decimalBinaryValue() { return this.index - 1; }
  get name() { return this._info.name; }
  get glyph() { return this._info.glyph; }
  get sequence() { return this._info.sequence; } // Eighth Wing order

  // Only the first two dice use the chosen order. Keep all calculations
  // and King Wen lookups in binary order, with a single source for both maps.
  static _wingIndices = Object.fromEntries(
    Object.entries(Trigram._data).map(([index, info]) => [info.sequence, Number(index)])
  );

  static fromRoll(face, order = 'binary') {
    if (order === 'binary') return new Trigram(face);
    if (order !== 'wing') throw new RangeError('Unknown trigram order.');
    return new Trigram(Number.isInteger(face) ? Trigram._wingIndices[face] : undefined);
  }

  roll(order = 'binary') {
    if (order === 'binary') return this.index;
    if (order === 'wing') return Number(this.sequence);
    throw new RangeError('Unknown trigram order.');
  }

  static fromBinary(bits) {
    if (typeof bits !== 'string' || !/^[01]{3}$/.test(bits)) {
      throw new RangeError('A trigram requires three binary digits.');
    }
    return new Trigram(parseInt(bits, 2) + 1);
  }

  opposite() { return new Trigram(9 - this.index); }
  inverse() { return Trigram.fromBinary([...this.binaryRepresentation].reverse().join('')); }
}

class Hexagram {

  // Keys are lower,upper binary indices. Entries follow King Wen order.
  static _data = {
    '8,8': { textualNumber: '01', name: 'Heaven', glyph: '䷀' },
    '1,1': { textualNumber: '02', name: 'Earth', glyph: '䷁' },
    '5,3': { textualNumber: '03', name: 'Sprouting', glyph: '䷂' },
    '3,2': { textualNumber: '04', name: 'The Young Shoot', glyph: '䷃' },
    '8,3': { textualNumber: '05', name: 'Getting Wet', glyph: '䷄' },
    '3,8': { textualNumber: '06', name: 'Grievance', glyph: '䷅' },
    '3,1': { textualNumber: '07', name: 'An Army', glyph: '䷆' },
    '1,3': { textualNumber: '08', name: 'Alliance', glyph: '䷇' },
    '8,4': { textualNumber: '09', name: 'Small Restraint / Small Accumulation', glyph: '䷈' },
    '7,8': { textualNumber: '10', name: 'Treading', glyph: '䷉' },
    '8,1': { textualNumber: '11', name: 'Peace / Flowing', glyph: '䷊' },
    '1,8': { textualNumber: '12', name: 'Standstill', glyph: '䷋' },
    '6,8': { textualNumber: '13', name: 'Companions', glyph: '䷌' },
    '8,6': { textualNumber: '14', name: 'Great Possessions', glyph: '䷍' },
    '2,1': { textualNumber: '15', name: 'Modesty', glyph: '䷎' },
    '1,5': { textualNumber: '16', name: 'Contentment', glyph: '䷏' },
    '5,7': { textualNumber: '17', name: 'The Chase', glyph: '䷐' },
    '4,2': { textualNumber: '18', name: 'Illness / Decay', glyph: '䷑' },
    '7,1': { textualNumber: '19', name: 'Authority Approaches', glyph: '䷒' },
    '1,4': { textualNumber: '20', name: 'Observing', glyph: '䷓' },
    '5,6': { textualNumber: '21', name: 'Biting Through', glyph: '䷔' },
    '6,2': { textualNumber: '22', name: 'Adornment', glyph: '䷕' },
    '1,2': { textualNumber: '23', name: 'Falling', glyph: '䷖' },
    '5,1': { textualNumber: '24', name: 'Return', glyph: '䷗' },
    '5,8': { textualNumber: '25', name: 'No Error / No Expectations', glyph: '䷘' },
    '8,2': { textualNumber: '26', name: 'Big Restraint', glyph: '䷙' },
    '5,2': { textualNumber: '27', name: 'Bulging Cheeks', glyph: '䷚' },
    '4,7': { textualNumber: '28', name: 'Big in Excess', glyph: '䷛' },
    '3,3': { textualNumber: '29', name: 'Water', glyph: '䷜' },
    '6,6': { textualNumber: '30', name: 'Fire', glyph: '䷝' },
    '2,7': { textualNumber: '31', name: 'Mutual Influence', glyph: '䷞' },
    '4,5': { textualNumber: '32', name: 'Constancy', glyph: '䷟' },
    '2,8': { textualNumber: '33', name: 'The Piglet', glyph: '䷠' },
    '8,5': { textualNumber: '34', name: 'Big Uses Force', glyph: '䷡' },
    '1,6': { textualNumber: '35', name: 'Advance', glyph: '䷢' },
    '6,1': { textualNumber: '36', name: 'The Bright (Calling) Pheasant', glyph: '䷣' },
    '6,4': { textualNumber: '37', name: 'The Family', glyph: '䷤' },
    '7,6': { textualNumber: '38', name: 'Estrangement', glyph: '䷥' },
    '2,3': { textualNumber: '39', name: 'Obstruction', glyph: '䷦' },
    '3,5': { textualNumber: '40', name: 'Obstruction Removed', glyph: '䷧' },
    '7,2': { textualNumber: '41', name: 'Decrease', glyph: '䷨' },
    '5,4': { textualNumber: '42', name: 'Increase', glyph: '䷩' },
    '8,7': { textualNumber: '43', name: 'Decisive', glyph: '䷪' },
    '4,8': { textualNumber: '44', name: 'Meeting / Subjugated', glyph: '䷫' },
    '1,7': { textualNumber: '45', name: 'Gathering Together', glyph: '䷬' },
    '4,1': { textualNumber: '46', name: 'Pushing Upwards', glyph: '䷭' },
    '3,7': { textualNumber: '47', name: 'Burdened / Exhausted', glyph: '䷮' },
    '4,3': { textualNumber: '48', name: 'A Well', glyph: '䷯' },
    '6,7': { textualNumber: '49', name: 'Revolution', glyph: '䷰' },
    '4,6': { textualNumber: '50', name: 'The Ritual Caldron', glyph: '䷱' },
    '5,5': { textualNumber: '51', name: 'Thunder', glyph: '䷲' },
    '2,2': { textualNumber: '52', name: 'Mountain', glyph: '䷳' },
    '2,4': { textualNumber: '53', name: 'Gradual Advance', glyph: '䷴' },
    '7,5': { textualNumber: '54', name: 'A Maiden Marries', glyph: '䷵' },
    '6,5': { textualNumber: '55', name: 'Abundance', glyph: '䷶' },
    '2,6': { textualNumber: '56', name: 'The Traveler', glyph: '䷷' },
    '4,4': { textualNumber: '57', name: 'Wind', glyph: '䷸' },
    '7,7': { textualNumber: '58', name: 'Lake', glyph: '䷹' },
    '3,4': { textualNumber: '59', name: 'Flood / Dispersion', glyph: '䷺' },
    '7,3': { textualNumber: '60', name: 'Restraint (Regulations)', glyph: '䷻' },
    '7,4': { textualNumber: '61', name: 'Inmost Sincerity (Allegiance)', glyph: '䷼' },
    '2,5': { textualNumber: '62', name: 'Small in Excess', glyph: '䷽' },
    '6,3': { textualNumber: '63', name: 'Already Across the River', glyph: '䷾' },
    '3,6': { textualNumber: '64', name: 'Not Yet Across the River', glyph: '䷿' }
  };

  // Build a reverse index from the same table so the two input methods agree.
  static _byNumber = new Map(Object.entries(Hexagram._data).map(([pair, entry]) =>
    [Number(entry.textualNumber), pair.split(',').map(Number)]
  ));

  // Eight thematic groups (p. 68).
  static _themes = (() => {
    const themes = new Map();
    const add = (name, numbers) => numbers.forEach(n => themes.set(n, name));
    add('Groups',                    [7, 8, 13, 31, 32, 37, 45, 48]);
    add('Relationships',             [3, 4, 6, 21, 38, 49, 54, 56]);
    add('Small Advancing',           [10, 18, 23, 33, 36, 44, 47, 62]);
    add('Big Advancing',             [24, 35, 40, 42, 43, 46, 51, 53]);
    add('Obstacles & Limitations',   [5, 9, 26, 27, 29, 39, 41, 60]);
    add('Big in Power',              [14, 16, 17, 19, 20, 28, 34, 55]);
    add('Proper Conduct',            [15, 25, 30, 52, 57, 58, 59, 61]);
    add('Cosmic & Social',           [1, 2, 11, 12, 22, 50, 63, 64]);
    return themes;
  })();

  // Positions and their customary associations (p. 12).
  static _lineInfo = Object.freeze({
    1: { role: 'Common-man',         domain: 'Earth'  },
    2: { role: 'The Great Official', domain: 'Earth'  },
    3: { role: 'Transitional',       domain: 'Man'    },
    4: { role: 'Minister/Advisor',   domain: 'Man'    },
    5: { role: 'The Ruler',          domain: 'Heaven' },
    6: { role: 'The Sage',           domain: 'Heaven' }
  });

  // Hacker (p. 33) names mixed pairs by their bottom line. The glyphs
  // match the visible pattern even where Unicode uses a different name.
  static _EMBLEMS = Object.freeze({
    '11': { glyph: '⚌', name: 'Great Yang (Old Yang)' },
    '10': { glyph: '⚍', name: 'Little Yang (Young Yang)' },
    '00': { glyph: '⚏', name: 'Great Yin (Old Yin)' },
    '01': { glyph: '⚎', name: 'Little Yin (Young Yin)' }
  });

  constructor(lowerTrigram, upperTrigram, draws = null) {
    if (!(lowerTrigram instanceof Trigram) || !(upperTrigram instanceof Trigram)) {
      throw new TypeError('Both arguments must be Trigram instances.');
    }
    this.lowerTrigram = lowerTrigram;
    this.upperTrigram = upperTrigram;
    this._info = Hexagram._data[`${lowerTrigram.index},${upperTrigram.index}`];
    if (draws !== null) this.setDraws(draws);
  }

  static combine(lower, upper, draws = null) {
    return new Hexagram(lower, upper, draws);
  }

  /** Look up a King Wen number, with optional 1-based moving positions.
   * Like parse(), this supplies representative draws, even when all are static.
   * @param {number} number 1 to 64
   * @param {number[]} movingLineNumbers e.g. [1, 5]
   */
  static fromNumber(number, movingLineNumbers = []) {
    const pair = Hexagram._byNumber.get(number);
    if (!pair) throw new RangeError('Enter a whole number from 1 to 64.');
    if (!Array.isArray(movingLineNumbers)) throw new TypeError('Expected a list of moving lines.');
    const mask = Array(6).fill(false);
    for (const n of movingLineNumbers) {
      Hexagram.lineInfo(n); // validate before indexing
      if (mask[n - 1]) throw new RangeError(`Line ${n} was selected twice.`);
      mask[n - 1] = true;
    }
    return new Hexagram(new Trigram(pair[0]), new Trigram(pair[1])).withKinetics(mask);
  }

  /** Internal constructor shared by all transformations. Derived figures
   * have no draws. Changes belong to the original reading only. */
  static _fromLines(bits) {
    const lower = Trigram.fromBinary(bits.slice(0, 3).join(''));
    const upper = Trigram.fromBinary(bits.slice(3).join(''));
    return new Hexagram(lower, upper);
  }

  get textualNumber() { return this._info.textualNumber; }
  get number() { return Number(this.textualNumber); }
  get name() { return this._info.name; }
  get glyph() { return this._info.glyph; }
  get themeGroup() { return Hexagram._themes.get(this.number); }
  get decimalBinaryValue() { return parseInt(this.binaryRepresentation, 2); }
  get binaryRepresentation() {
    return this.lowerTrigram.binaryRepresentation + this.upperTrigram.binaryRepresentation;
  }
  get lines() { return Array.from(this.binaryRepresentation, Number); }

  /** Lower, lower nuclear, upper nuclear, upper (windows beginning at 1…4). */
  trigrams() {
    const bits = this.binaryRepresentation;
    return [this.lowerTrigram, Trigram.fromBinary(bits.slice(1, 4)),
      Trigram.fromBinary(bits.slice(2, 5)), this.upperTrigram];
  }

  // Real D8 rolls are retained exactly. A code or explicit list of lines
  // determines the states but cannot recover the original die faces.
  setDraws(draws) {
    if (!Array.isArray(draws) || draws.length !== 6 ||
        ![...draws].every(d => Number.isInteger(d) && d >= 1 && d <= 8)) {
      throw new RangeError('Enter all six draws as whole numbers from 1 to 8.');
    }
    this.draws = [...draws];
  }

  static _drawFor(bit, moving) {
    if (bit === 1) return moving ? 3 : 4;
    return moving ? 8 : 7;
  }

  /** Return a new reading with the requested movement, using canonical draws. */
  withKinetics(mask) {
    if (!Array.isArray(mask) || mask.length !== 6 ||
        ![...mask].every(v => typeof v === 'boolean')) {
      throw new RangeError('Expected six boolean movement flags.');
    }
    const draws = this.lines.map((bit, i) => Hexagram._drawFor(bit, mask[i]));
    return new Hexagram(this.lowerTrigram, this.upperTrigram, draws);
  }

  /** Conditional probabilities are 3/8 for yang and 1/8 for yin (pp. 130, 138). */
  get movingLines() {
    if (!this.draws) throw new Error('Draws not set. Call setDraws() first.');
    return this.lines.map((bit, i) => bit ? this.draws[i] <= 3 : this.draws[i] === 8);
  }

  get movingLineNumbers() {
    if (!this.draws) return [];
    return this.movingLines.flatMap((moves, i) => moves ? [i + 1] : []);
  }

  target() {
    const mask = this.movingLines;
    return Hexagram._fromLines(this.lines.map((bit, i) => mask[i] ? 1 - bit : bit));
  }

  // Notation. Each format lists the same four states in the same order:
  // static yang, moving yang, static yin, moving yin. Encoding and decoding
  // share this one table. Longer tokens take priority during parsing.
  static _tokens = Object.freeze({
    binary: ['1', '1*', '0', '0*'],
    '9876': ['7', '9', '8', '6'],
    hanzi: ['阳', '阳*', '阴', '阴*'],
    glyph: ['⚊', '⚊*', '⚋', '⚋*'],
    shortStrength: ['Strong', 'Strong*', 'Weak', 'Weak*'],
    longStrength: ['Strong', 'Strong→Weak', 'Weak', 'Weak→Strong']
  });

  static _alphabet(format) {
    if (!Object.hasOwn(Hexagram._tokens, format)) throw new Error('Unknown notation format.');
    return Hexagram._tokens[format];
  }

  /** @param {'binary'|'9876'|'hanzi'|'glyph'|'shortStrength'|'longStrength'} format
   * @param {{separator?: string, trigramSeparator?: string, movingMask?: boolean[]}} options
   */
  render(format = 'binary', options = {}) {
    const alphabet = Hexagram._alphabet(format);
    const { separator = '', trigramSeparator = '', movingMask } = options;
    const moves = movingMask ?? (this.draws ? this.movingLines : []);
    const tokens = this.lines.map((bit, i) => alphabet[(bit ? 0 : 2) + (moves[i] ? 1 : 0)]);
    if (trigramSeparator) tokens.splice(3, 0, trigramSeparator);
    return tokens.join(separator);
  }

  static _detectFormat(text) {
    if (/[01]/.test(text)) return 'binary';
    if (/[6789]/.test(text)) return '9876';
    if (/[阳阴]/.test(text)) return 'hanzi';
    if (/[⚊⚋]/.test(text)) return 'glyph';
    if (/Strong|Weak/.test(text)) return text.includes('→') ? 'longStrength' : 'shortStrength';
    throw new Error('Use binary digits, 6–9, yin and yang characters, line symbols or strength words.');
  }

  /** Read exactly six complete tokens. Never discard an unrecognized value,
   * since that could silently change the reading or the position of a line. */
  static parse(input, { format = 'auto' } = {}) {
    const text = String(input).trim().replaceAll('陽', '阳').replaceAll('陰', '阴');
    const alphabet = Hexagram._alphabet(format === 'auto' ? Hexagram._detectFormat(text) : format);
    const choices = [...alphabet].sort((a, b) => b.length - a.length);
    const bits = [], moves = [];
    for (let i = 0; i < text.length;) {
      if (/[\s,，、._\-–—/|\\]/.test(text[i])) {
        i++;
        continue;
      }
      const token = choices.find(t => text.startsWith(t, i));
      if (!token) throw new Error(`Check the notation at character ${i + 1}. Use one format throughout.`);
      const state = alphabet.indexOf(token);
      bits.push(state < 2 ? 1 : 0);
      moves.push(state % 2 === 1);
      i += token.length;
    }
    if (bits.length !== 6) throw new Error(`Expected six lines, received ${bits.length}.`);
    return Hexagram._fromLines(bits).withKinetics(moves);
  }

  // Line relationships and two-line emblems (pp. 12–14, 33).
  static lineInfo(n) {
    if (!Number.isInteger(n) || n < 1 || n > 6) throw new RangeError('Line number must be 1–6.');
    return Hexagram._lineInfo[n];
  }

  lineRole(n) { return Hexagram.lineInfo(n).role; }
  lineDomain(n) { return Hexagram.lineInfo(n).domain; }
  get lineRoles() { return [1, 2, 3, 4, 5, 6].map(n => this.lineRole(n)); }
  get lineDomains() { return [1, 2, 3, 4, 5, 6].map(n => this.lineDomain(n)); }

  isCorrect(n) { return this.lines[n - 1] === n % 2; }
  correctLines() { return [1, 2, 3, 4, 5, 6].filter(n => this.isCorrect(n)); }
  incorrectLines() { return [1, 2, 3, 4, 5, 6].filter(n => !this.isCorrect(n)); }

  holdingPairs() {
    const bits = this.lines;
    return [1, 2, 3, 4, 5].map(a => ({ a, b: a + 1, holds: bits[a - 1] !== bits[a] }));
  }

  correspondencePairs() {
    const bits = this.lines;
    return [1, 2, 3].map(a => ({ a, b: a + 3, corresponds: bits[a - 1] !== bits[a + 2] }));
  }

  static _emblemFromBits(b1, b2) {
    const binary = `${b1}${b2}`;
    return { binary, ...Hexagram._EMBLEMS[binary] };
  }

  emblemAt(n) {
    if (!Number.isInteger(n) || n < 1 || n > 5) throw new RangeError('Pair must begin at line 1–5.');
    return this.emblems()[n - 1];
  }

  /** Five overlapping pairs. Include 'to' and 'changed' only if draws exist. */
  emblems() {
    const now = this.lines;
    const next = this.draws ? this.target().lines : null;
    return [1, 2, 3, 4, 5].map(n => {
      const from = Hexagram._emblemFromBits(now[n - 1], now[n]);
      const pair = [n, n + 1];
      if (!next) return { pair, from };
      const to = Hexagram._emblemFromBits(next[n - 1], next[n]);
      return { pair, from, to, changed: from.binary !== to.binary };
    });
  }

  renderEmblems(format = 'glyph', { separator = ' | ', arrow = ' → ' } = {}) {
    const key = ['binary', 'name'].includes(format) ? format : 'glyph';
    return this.emblems().map(({ from, to }) => to ? from[key] + arrow + to[key] : from[key]).join(separator);
  }

  // Nuclear patterns (pp. 76–77). Each number is a one-based position
  // in the original. The list is already bottom-first, never reverse it.
  _nuclearFromPattern(pattern) {
    const bits = this.lines;
    return Hexagram._fromLines(pattern.map(n => bits[n - 1]));
  }

  nuclear()       { return this._nuclearFromPattern([2, 3, 4, 3, 4, 5]); }
  secondNuclear() { return this._nuclearFromPattern([1, 2, 3, 2, 3, 4]); }
  thirdNuclear()  { return this._nuclearFromPattern([3, 4, 5, 4, 5, 6]); }
  fourthNuclear() { return this._nuclearFromPattern([1, 2, 3, 3, 4, 5]); }
  fifthNuclear()  { return this._nuclearFromPattern([2, 3, 4, 4, 5, 6]); }

  opposite() { return Hexagram._fromLines(this.lines.map(bit => 1 - bit)); }
  inverse() { return Hexagram._fromLines(this.lines.reverse()); }

  /** Barber-pole rotation (p. 93). Line 6 becomes line 1. */
  rotate() {
    const bits = this.lines;
    return Hexagram._fromLines([bits[5], ...bits.slice(0, 5)]);
  }

  cycle() {
    const result = [this];
    let next = this.rotate();
    while (next.number !== this.number) {
      result.push(next);
      next = next.rotate();
    }
    return result;
  }

  _flipLines(positions) {
    const bits = this.lines;
    for (const n of positions) bits[n - 1] = 1 - bits[n - 1];
    return Hexagram._fromLines(bits);
  }

  /** A petal is antecedent if its changed line is yang, consequent if yin
   * (pp. 94–95). Classify and flip exactly the same line. */
  flower() {
    const antecedents = [], consequents = [];
    this.lines.forEach((bit, i) => {
      const group = bit === 0 ? antecedents : consequents;
      group.push(this._flipLines([i + 1]));
    });
    return { antecedents, consequents };
  }

  /** Change lines 1–6 twice in order (pp. 96–97). Step six is the opposite,
   * step twelve the original. Preserve the original reading at both ends. */
  story() {
    const sequence = [this];
    for (let step = 0; step < 11; step++) {
      sequence.push(sequence[step]._flipLines([step % 6 + 1]));
    }
    sequence.push(this);
    return sequence;
  }
}

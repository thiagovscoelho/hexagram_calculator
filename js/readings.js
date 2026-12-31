// Shareable hashes use a King Wen number and optional positions. With real
// dice, retain the actual two or eight rolls so the session can be reproduced.
function numberKey(hex) {
  const positions = hex.movingLineNumbers.join('');
  return String(hex.number) + (positions ? '.' + positions : '');
}
function diceKey(hex) {
  return 'd8-' + hex.lowerTrigram.index + hex.upperTrigram.index + (hex.draws || []).join('');
}
function decodeKey(key) {
  if (typeof key !== 'string') throw new Error('Invalid reading.');
  if (/^d8-[1-8]{2}([1-8]{6})?$/.test(key)) {
    const [lower, upper, ...rolls] = Array.from(key.slice(3), Number);
    return new Hexagram(new Trigram(lower), new Trigram(upper), rolls.length ? rolls : null);
  }
  if (!/^\d{1,2}(\.[1-6]{1,6})?$/.test(key)) throw new Error('Invalid reading.');
  const [number, moves = ''] = key.split('.');
  return Hexagram.fromNumber(Number(number), Array.from(moves, Number));
}
/** Validate every field before constructing a reading. Positions on input
 * errors refer to the form order, starting with the lower trigram. */
function parseRolls(fields) {
  const values = fields.map(x => x.trim());
  const includeLines = values.slice(2).some(Boolean);
  const index = values.findIndex((v, i) => (i < 2 || includeLines) && !/^[1-8]$/.test(v));
  if (index !== -1) return {index, error: index < 2
    ? 'Enter both trigram rolls as whole numbers from 1 to 8.'
    : 'Enter all six line rolls (1–8), or clear all six.'};
  return {hex: decodeKey('d8-' + values.join(''))};
}

function parseNumber(input, moves) {
  const number = input.trim();
  if (!/^\d{1,2}$/.test(number) || +number < 1 || +number > 64)
    return {error: 'Enter a whole number from 1 to 64.'};
  return {hex: Hexagram.fromNumber(+number, moves)};
}

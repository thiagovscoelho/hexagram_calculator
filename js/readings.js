// Shareable hashes use a King Wen number and optional positions. With real
// dice, retain the actual two or eight rolls so the session can be reproduced.
function numberKey(hex) {
  const positions = hex.movingLineNumbers.join('');
  return String(hex.number) + (positions ? '.' + positions : '');
}
function diceKey(hex, order = 'binary') {
  const prefix = order === 'wing' ? 'd8-wing-' : 'd8-';
  return prefix + hex.lowerTrigram.roll(order) + hex.upperTrigram.roll(order) + (hex.draws || []).join('');
}
// A bare d8- prefix always means binary, regardless of the current form.
function diceRecord(key) {
  const match = /^d8-(wing-)?([1-8]{2}(?:[1-8]{6})?)$/.exec(key);
  if (!match) return null;
  return {
    order: match[1] ? 'wing' : 'binary',
    label: match[1] ? 'Eighth Wing' : 'Binary',
    rolls: match[2]
  };
}
function castDice([lower, upper, ...lines], order = 'binary') {
  return new Hexagram(Trigram.fromRoll(lower, order), Trigram.fromRoll(upper, order),
    lines.length ? lines : null);
}
function decodeKey(key) {
  if (typeof key !== 'string') throw new Error('Invalid reading.');
  const dice = diceRecord(key);
  if (dice) return castDice(Array.from(dice.rolls, Number), dice.order);
  if (!/^\d{1,2}(\.[1-6]{1,6})?$/.test(key)) throw new Error('Invalid reading.');
  const [number, moves = ''] = key.split('.');
  return Hexagram.fromNumber(Number(number), Array.from(moves, Number));
}
/** Validate every field before constructing a reading. Positions on input
 * errors refer to the form order, starting with the lower trigram. */
function parseRolls(fields, order = 'binary') {
  if (fields.length !== 2 && fields.length !== 8)
    return {index: 0, error: 'Enter two trigram rolls and optionally six line rolls.'};
  const values = fields.map(x => x.trim());
  const includeLines = values.slice(2).some(Boolean);
  const index = values.findIndex((v, i) => (i < 2 || includeLines) && !/^[1-8]$/.test(v));
  if (index !== -1) return {index, error: index < 2
    ? 'Enter both trigram rolls as whole numbers from 1 to 8.'
    : 'Enter all six line rolls (1–8), or clear all six.'};
  return {hex: castDice(values.slice(0, includeLines ? 8 : 2).map(Number), order)};
}

function parseNumber(input, moves) {
  const number = input.trim();
  if (!/^\d{1,2}$/.test(number) || +number < 1 || +number > 64)
    return {error: 'Enter a whole number from 1 to 64.'};
  return {hex: Hexagram.fromNumber(+number, moves)};
}

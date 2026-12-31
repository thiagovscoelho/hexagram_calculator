'use strict';

// One committed reading drives all views. Incomplete form edits never mutate it.
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const modal = $('dialog');
const STORE = 'iching.v2.';
const EXAMPLE = '53.2';
let h, currentKey, method, exampleSelected;
let inheritedLines = false;
let equivalentRolls = false;
let equivalentTrigrams = false;
const rollHint = $('#draw-hint').textContent;
let format = 'binary*';
let language = getPref('language');
if (!['en','zh','both'].includes(language)) language = 'both';

function getPref(name) {
  try { return localStorage.getItem(STORE + name); } catch { return null; }
}
function setPref(name, value) {
  try { localStorage.setItem(STORE + name, value); return true; } catch { return false; }
}
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  const button = $('.theme-switch');
  button.setAttribute('aria-pressed', String(dark));
  button.innerHTML = icon(dark ? 'sun' : 'moon');
  button.title = dark ? 'Light mode' : 'Dark mode';
}
function toast(message) {
  $('#toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => $('#toast').textContent = '', 3000);
}
async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    toast(message);
  } catch {
    showDialog('Copy manually', '<textarea readonly aria-label="Text to copy" rows="4"></textarea>');
    const box = $('dialog textarea');
    box.value = text;
    box.select();
  }
}

function savedReadings() {
  try {
    return JSON.parse(getPref('saved') || '[]').flatMap(key => {
      try { return [{key, hex: decodeKey(key)}]; } catch { return []; }
    });
  } catch { return []; }
}
function isSaved() {
  return savedReadings().some(item => item.key === currentKey);
}
function toggleBookmark(key) {
  const keys = savedReadings().map(item => item.key);
  const remove = keys.includes(key);
  const next = remove ? keys.filter(k => k !== key) : [key, ...keys];
  if (!setPref('saved', JSON.stringify(next))) {
    if (modal.open) modal.close();
    return toast('Browser storage is unavailable. Copy the notation to keep this reading.');
  }
  const old = $('[data-action="save"]');
  const focused = document.activeElement === old;
  $('#summary').innerHTML = summaryView(h, isSaved(), exampleSelected);
  if (focused) $('[data-action="save"]').focus({preventScroll:true});
  if (modal.open) showSaved();
  else toast(remove ? 'Bookmark removed' : 'Reading saved in this browser');
}

// Both tab lists support arrow keys, Home and End, with one tab stop each.
function selectTab(tab) {
  for (const sibling of tab.parentElement.children) {
    const active = sibling === tab;
    sibling.setAttribute('aria-selected', String(active));
    sibling.tabIndex = active ? 0 : -1;
    document.getElementById(sibling.getAttribute('aria-controls')).hidden = !active;
  }
  if (tab.closest('.methods')) {
    method = tab.getAttribute('aria-controls');
    clearError();
  } else {
    // Remember the active detail panel when someone follows a derived figure.
    try { history.replaceState({panel: tab.id}, ''); } catch { /* Local file */ }
  }
}
document.addEventListener('keydown', e => {
  if (!e.target.matches('[role="tab"]')) return;
  const list = [...e.target.parentElement.children], i = list.indexOf(e.target);
  const j = {Home:0, End:list.length-1, ArrowLeft:(i+list.length-1)%list.length,
    ArrowRight:(i+1)%list.length}[e.key];
  if (j === undefined) return;
  e.preventDefault();
  selectTab(list[j]);
  list[j].focus();
});

function setLines(numbers) {
  for (const button of $$('#lines button')) {
    button.setAttribute('aria-pressed', String(numbers.includes(Number(button.dataset.move))));
  }
  $('#optional').hidden = numbers.length > 0;
  $('[data-action="clear-lines"]').hidden = !numbers.length;
}
function getLines() {
  return $$('#lines [aria-pressed="true"]').map(b => Number(b.dataset.move));
}
function updateRollHint() {
  const empty = $$('#draws input').every(field => !field.value);
  $('#rolls-optional').hidden = !empty;
  $('[data-action="clear-rolls"]').hidden = empty;
  $('#draw-hint').textContent = equivalentRolls
    ? 'Equivalent rolls for this reading. Enter your own or clear all six.'
    : rollHint;
}
function setRolls(values, equivalent = false) {
  equivalentRolls = equivalent;
  $$('#draws input').forEach((field,i) => field.value = values?.[i] ?? '');
  updateRollHint();
}
function trigramOrder() {
  return $('#consult').elements.order.value;
}
function previewTrigrams() {
  for (const field of [$('#lower'), $('#upper')]) {
    const value = field.value.trim();
    const trigram = /^[1-8]$/.test(value) && Trigram.fromRoll(Number(value), trigramOrder());
    $('#' + field.id + '-name').textContent = trigram ? trigram.name : '';
  }
}
function fillTrigrams() {
  const order = trigramOrder();
  $('#lower').value = exampleSelected ? '' : h.lowerTrigram.roll(order);
  $('#upper').value = exampleSelected ? '' : h.upperTrigram.roll(order);
  previewTrigrams();
}
function syncInputs() {
  // The introductory figure is illustrative. Leave all three drafts blank.
  $('#wen').value = exampleSelected ? '' : h.number;
  setLines(exampleSelected ? [] : h.movingLineNumbers);
  inheritedLines = !exampleSelected;
  equivalentTrigrams = !exampleSelected && !diceRecord(currentKey);
  fillTrigrams();
  setRolls(exampleSelected ? null : h.draws, equivalentTrigrams);
  $('#code').value = exampleSelected ? '' : codeFor(h);
}
function render() {
  $('#summary').innerHTML = summaryView(h, isSaved(), exampleSelected);
  $('#reading').innerHTML = readingView(h, language);
  $('#reading').dataset.lang = language;
  $('#structure').innerHTML = structureView(h, format);
  $('#derived').innerHTML = derivedView(h);
  $('#sequences').innerHTML = sequencesView(h);
  $('#announce').textContent = `Hexagram ${h.number}, ${h.name}. ${movingLabel(h)}.`;
  document.title = `${h.textualNumber} · ${h.name} | I Ching Hexagram Calculator`;
}
function consult(hex, input, {restore = false, example = false} = {}) {
  if (modal.open) modal.close();
  h = hex;
  currentKey = input === 'dice' && !example ? diceKey(h, trigramOrder()) : numberKey(h);
  exampleSelected = example;
  const previousTab = restore && document.getElementById(history.state?.panel);
  if (!restore && location.hash !== '#' + currentKey) {
    try { history.pushState({}, '', '#' + currentKey); }
    catch { location.hash = currentKey; }
  }
  syncInputs();
  selectTab($('#by-' + input));
  selectTab(previousTab && previousTab.closest('.tabs') ? previousTab : $('#tab-reading'));
  render();
  if (!restore) {
    const result = $('#results');
    const narrow = matchMedia('(max-width: 840px)').matches;
    if (narrow || result.getBoundingClientRect().top < 0) result.scrollIntoView({block:'start'});
    result.focus({preventScroll:true});
  }
}
// Restoring a dice reading also restores its numbering. A plain lookup
// keeps the user's choice for the next cast and for its equivalent rolls.
function openReading(key, restore = false) {
  const hex = decodeKey(key || EXAMPLE);
  const dice = diceRecord(key);
  if (dice) $('#consult').elements.order.value = dice.order;
  consult(hex, !key || dice ? 'dice' : 'number', {restore, example:!key});
}
function restoreReading() {
  const key = location.hash.slice(1);
  try {
    openReading(key, true);
  } catch {
    consult(decodeKey(EXAMPLE), 'dice', {restore:true, example:true});
    toast('Invalid reading link. Showing the example instead.');
  }
}
window.addEventListener('popstate', restoreReading);

function clearError() {
  $('#error').hidden = true;
  $$('[aria-invalid]').forEach(el => {
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-errormessage');
  });
}
function fail(field, message) {
  // Keep the feedback with its inputs, including when a phone keyboard is up.
  const group = field.closest('.stepper,.trigram-inputs,#draws') || field;
  const error = $('#error');
  (group.id === 'draws' ? $('#dice .ends') : group).after(error);
  error.textContent = message;
  error.hidden = false;
  field.setAttribute('aria-invalid','true');
  field.setAttribute('aria-errormessage','error');
  field.focus({preventScroll:true});
  const viewport = window.visualViewport;
  const top = viewport?.offsetTop || 0;
  const bottom = top + (viewport?.height || window.innerHeight);
  if (field.getBoundingClientRect().top < top + 12 || error.getBoundingClientRect().bottom > bottom - 12) {
    field.scrollIntoView({block:'center'});
  }
}
function discardInheritedLines() {
  // Keep explicit choices made in this draft, never a previous cast's mask.
  if (inheritedLines) setLines([]);
  inheritedLines = false;
}
$('#consult').addEventListener('input', e => {
  clearError();
  if (e.target.id === 'wen') discardInheritedLines();
  const index = diceInputs.indexOf(e.target);
  if (index < 0) return;
  if (index < 2) {
    equivalentTrigrams = false;
    if (equivalentRolls) setRolls([]);
    previewTrigrams();
  } else {
    equivalentRolls = false;
    updateRollHint();
  }
  if (/^[1-8]$/.test(e.target.value) && e.inputType === 'insertText' && !e.isComposing)
    diceInputs[index + 1]?.select();
});
$('.trigram-order').addEventListener('change', () => {
  // Preserve hand-entered faces and reinterpret them only on submit. When
  // faces were inferred from a lookup, translate them to keep that reading.
  if (equivalentTrigrams) fillTrigrams();
  else previewTrigrams();
});
$('#dice').addEventListener('keydown', event => {
  const index = diceInputs.indexOf(event.target);
  if (event.key === 'Backspace' && index > 0 && !event.target.value) {
    event.preventDefault();
    diceInputs[index - 1].select();
  }
});
$('#dice').addEventListener('paste', event => {
  const values = event.clipboardData.getData('text').trim().replace(/[\s,–-]/g, '');
  const whole = event.target.id === 'lower' && /^[1-8]{2}([1-8]{6})?$/.test(values);
  if (!whole && !(event.target.closest('#draws') && /^[1-8]{6}$/.test(values))) return;
  event.preventDefault();
  clearError();
  if (whole) {
    equivalentTrigrams = false;
    $('#lower').value = values[0];
    $('#upper').value = values[1];
    previewTrigrams();
  }
  setRolls([...values.slice(whole ? 2 : 0)]);
  diceInputs[values.length === 2 ? 1 : 7].select();
});
$('#consult').addEventListener('focusin', e => {
  if (e.target.matches('input[inputmode="numeric"]')) e.target.select();
});
$('#consult').addEventListener('submit', event => {
  event.preventDefault();
  clearError();
  if (method === 'number') {
    const {hex, error} = parseNumber($('#wen').value, getLines());
    if (error) return fail($('#wen'), error);
    return consult(hex, method);
  }
  if (method === 'notation') {
    let hex;
    try { hex = Hexagram.parse($('#code').value); }
    catch (err) { return fail($('#code'), err.message); }
    return consult(hex, method);
  }
  const {hex, index, error} = parseRolls(diceInputs.map(f => f.value), trigramOrder());
  if (error) return fail(diceInputs[index], error);
  consult(hex, 'dice');
});
$('#code').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); $('#consult').requestSubmit(); }
});

function showDialog(title, contents, style = '') {
  modal.className = style;
  modal.dataset.lang = language;
  $('#dialog-heading').textContent = title;
  $('#dialog-content').innerHTML = contents;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
  ($('#search') || $('[data-action="close"]')).focus({preventScroll:true});
}
function showGuide() {
  showDialog('Guide to the calculator', Object.entries(GUIDE).map(([id,[title, text]]) =>
    `<details ${id === 'reading' ? 'open' : ''}><summary>${title}</summary>${text}</details>`).join(''));
}
function savedDice(key) {
  const dice = diceRecord(key);
  return dice ? `<small>D8 · ${dice.label} · ${[...dice.rolls].join(' ')}</small>` : '';
}
function showSaved() {
  const items = savedReadings();
  showDialog('Saved readings', items.length ? `<p>Saved in this browser on this device.</p>${items.map(({key, hex}) =>
    `<div class="saved-row">
      <button class="figure-button" data-open="${key}"><span class="symbol">${hex.glyph}</span>
      <span><strong>${hex.textualNumber} · ${hex.name}</strong><small>${movingLabel(hex)} · ${codeFor(hex)}</small>
      ${savedDice(key)}</span></button>
      ${action('delete', 'trash', 'Remove saved reading ' + hex.number, `data-key="${key}"`)}
    </div>`).join('')}` : '<p>Use the bookmark next to a hexagram’s name to save its reading and moving lines in this browser.</p>');
}
function showDirectory() {
  const figures = Array.from({length:64}, (_,i) => Hexagram.fromNumber(i+1));
  showDialog('All hexagrams', `<label class="search-field">${icon('search')}<input type="search" id="search" placeholder="Number, name, theme, or binary" aria-label="Filter hexagrams"></label>
    <div class="directory"></div>`, 'wide');
  const normalize = str => str.toLowerCase().normalize('NFD').replace(/\p{M}|[-\s]/gu, '');
  function filter() {
    const query = normalize($('#search').value);
    $('.directory').innerHTML = figures.filter(hex => {
      const z = ZHOUYI[hex.number];
      if (/^\d{1,2}$/.test(query)) return hex.number === Number(query);
      return [hex.name, z.title, z.pinyin, hex.binaryRepresentation, hex.glyph,
        hex.themeGroup, hex.upperTrigram.name + ' over ' + hex.lowerTrigram.name].some(s => normalize(s).includes(query));
    }).map(hex => figureButton(hex, ZHOUYI[hex.number].title + ' · ' + ZHOUYI[hex.number].pinyin)).join('')
      || '<p>No matching hexagrams.</p>';
  }
  $('#search').addEventListener('input', filter);
  $('#search').addEventListener('keydown', e => {
    if (e.key === 'Enter') $('.directory button')?.click();
  });
  filter();
}
function inspectLine(n) {
  const moving = h.movingLineNumbers.includes(n);
  showDialog(`Line ${n} · ${lineLabel(h,n)}`,
    `<p>${h.lineRole(n)} · ${h.lineDomain(n)} · ${h.isCorrect(n) ? 'Correct' : 'Incorrect'} position</p>
    ${lineText(h,n)}
    <button class="secondary" data-adjust="${n}">${moving ? 'Make this line static' : 'Make this line move'}</button>`);
}

// A preview and its download reference the same PNG. A new render supersedes
// any in flight, including a previous dialog that closed before encoding ended.
let cardUrl, cardFile, cardRevision = 0;
function discardCard() {
  cardRevision++;
  if (cardUrl) {
    // Drop the decoded image too. The closed dialog may remain in the DOM.
    $('#card-preview')?.removeAttribute('src');
    $('#card-full')?.removeAttribute('href');
    $('#card-download')?.removeAttribute('href');
    URL.revokeObjectURL(cardUrl);
  }
  cardUrl = cardFile = null;
}
modal.addEventListener('close', () => { if (!modal.open) discardCard(); });

function showCard() {
  showDialog('Share card', `
    <div class="card-settings">
      <label>Layout<select id="card-layout">
        <option value="draw">Draw details</option><option value="reading">Reading</option>
        <option value="combined">Combined</option>
      </select></label>
      <label id="card-language-label" hidden>Language<select id="card-language">
        ${options({both:'Bilingual', en:'English', zh:'Chinese'}, language)}
      </select></label>
      <span id="card-size"></span>
    </div>
    <div class="card-stage">
      <a id="card-full" target="_blank" rel="noopener" title="Open full-size PNG in a new tab">
        <img id="card-preview" alt="Open full-size card for hexagram ${h.textualNumber}, ${h.name}. ${movingLabel(h)}." hidden>
      </a>
      <span role="status" id="card-status"></span>
    </div>
    <div class="card-buttons">
      <button data-action="share-png" hidden>${icon('share')} Share PNG</button>
      <button data-action="copy-png" hidden>${icon('copy')} Copy PNG</button>
      <a id="card-download" hidden>${icon('download')} Download PNG</a>
    </div>
    <p id="card-message" role="status" hidden></p>`, 'card-dialog');
  $('#card-layout').addEventListener('change', renderCard);
  $('#card-language').addEventListener('change', renderCard);
  renderCard();
}

async function renderCard() {
  discardCard();
  const revision = cardRevision;
  const layout = $('#card-layout').value;
  const lang = $('#card-language').value;
  const link = $('#card-download'), image = $('#card-preview');
  const full = $('#card-full');
  const share = $('[data-action="share-png"]');
  const copyButton = $('[data-action="copy-png"]');
  const status = $('#card-status');
  $('#card-language-label').hidden = layout === 'draw';
  const {width, height} = DrawCard.dimensions(layout);
  $('#card-size').textContent = `4:3 · ${width} × ${height} px`;
  $('#card-message').hidden = true;
  copyButton.hidden = share.hidden = link.hidden = image.hidden = true;
  status.textContent = 'Preparing image…';
  try {
    const blob = await DrawCard.render(h, currentKey, layout, lang);
    if (!modal.open || revision !== cardRevision) return;
    cardUrl = URL.createObjectURL(blob);
    link.href = full.href = image.src = cardUrl;
    link.download = 'I-Ching-' + numberKey(h) + '-' + layout + '.png';
    image.hidden = link.hidden = false;
    status.textContent = '';
    // Check support for PNG files specifically. Some browsers share links only.
    cardFile = blob;
    if (navigator.share && navigator.canShare && typeof File === 'function') {
      const file = new File([blob], link.download, {type:'image/png'});
      if (navigator.canShare({files:[file]})) {
        cardFile = file;
        share.hidden = false;
      }
    }
    copyButton.hidden = !share.hidden || !navigator.clipboard?.write || !window.ClipboardItem;
  } catch (err) {
    if (!modal.open || revision !== cardRevision || !link.hidden) return;
    status.textContent = 'Could not create the image. Close the preview and try again.';
  }
}

async function shareCardFile(button) {
  if (!cardFile) return;
  const revision = cardRevision;
  const message = $('#card-message');
  try {
    if (button.dataset.action === 'share-png') {
      await navigator.share({files:[cardFile]});
    } else {
      await navigator.clipboard.write([new ClipboardItem({'image/png':cardFile})]);
      if (revision !== cardRevision) return;
      message.textContent = 'Image copied to the clipboard.';
      message.hidden = false;
    }
  } catch (err) {
    if (revision !== cardRevision || err.name === 'AbortError') return;
    message.hidden = false;
    message.textContent = 'Sharing is unavailable here. Download the PNG to share it from your device.';
  }
}

const actions = {
  card: showCard, 'share-png': shareCardFile, 'copy-png': shareCardFile,
  theme() { setTheme(document.documentElement.dataset.theme !== 'dark'); setPref('theme',document.documentElement.dataset.theme); },
  browse: showDirectory, saved: showSaved, guide: showGuide,
  close() { modal.close(); },
  save() { toggleBookmark(currentKey); },
  delete(button) { toggleBookmark(button.dataset.key); },
  link() {
    if (location.protocol === 'file:') return copy(codeFor(h), 'Reading code copied');
    const url = new URL(location.pathname, location.origin);
    url.hash = currentKey;
    copy(url.href, 'Reading link copied');
  },
  copy() { copy(codeFor(h,format), 'Notation copied'); },
  print() { window.print(); },
  inputs() {
    // Leave the draft intact and avoid opening a touch keyboard on return.
    $('.controls').scrollIntoView({block:'start'});
    $('.methods [aria-selected=true]').focus({preventScroll:true});
  },
  'clear-lines'() { setLines([]); inheritedLines = false; },
  'clear-rolls'() { clearError(); setRolls([]); },
  example() { clearError(); $('#code').value = '1*0*0-010'; $('#code').focus(); },
  reset() {
    const order = trigramOrder();
    $('#consult').reset();
    $('#consult').elements.order.value = order;
    equivalentTrigrams = false;
    previewTrigrams();
    actions['clear-lines']();
    actions['clear-rolls']();
    $('#' + method + ' input[inputmode="numeric"], #' + method + ' textarea').focus();
  },
  random() {
    // 256 is a multiple of 8, so every face has exactly 32 byte values.
    const rolls = Array.from(crypto.getRandomValues(new Uint8Array(8)), byte => 1 + byte % 8);
    consult(castDice(rolls, trigramOrder()), 'dice');
  }
};
function toggleLine(numbers,n) {
  return numbers.includes(n) ? numbers.filter(x => x !== n) : [...numbers, n];
}
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const d = button.dataset;
  if (button.matches('[role="tab"]')) return selectTab(button);
  if (d.action) return actions[d.action](button);
  if (d.topic) return showDialog(...GUIDE[d.topic]);
  if (d.line) return inspectLine(+d.line);
  if (d.adjust) return consult(Hexagram.fromNumber(h.number, toggleLine(h.movingLineNumbers, +d.adjust)), 'number');
  if (d.go) return consult(Hexagram.fromNumber(+d.go), 'number');
  if (d.open) return openReading(d.open);
  if (d.move) {
    inheritedLines = false;
    setLines(toggleLine(getLines(), +d.move));
  }
  if (d.step) {
    discardInheritedLines();
    clearError();
    const n = Number($('#wen').value);
    $('#wen').value = Number.isInteger(n) && n >= 1 && n <= 64
      ? (n - 1 + Number(d.step) + 64) % 64 + 1 : +d.step === 1 ? 1 : 64;
  }
});
document.addEventListener('change', event => {
  if (event.target.id === 'language') {
    language = event.target.value;
    $('#reading').dataset.lang = language;
    setPref('language', language);
  }
  if (event.target.id === 'format') {
    format = event.target.value;
    $('#output').textContent = codeFor(h,format);
  }
});
modal.addEventListener('click', e => {
  if (e.target !== modal) return;
  const r = modal.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) modal.close();
});

$$('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
$('#lines').innerHTML = POSITIONS.map(n =>
  `<button type="button" data-move="${n}" aria-label="Moving line ${n}" aria-pressed="false">${n}</button>`).join('');
$('#draws').innerHTML = POSITIONS.map(n =>
  `<input inputmode="numeric" aria-label="Roll for line ${n}" placeholder="–">`).join('');
const diceInputs = $$('#dice input[inputmode="numeric"]');
setTheme(getPref('theme') === 'dark');
restoreReading();

/**
 * Small HTML renderers. Only bundled texts, trusted labels, validated numbers
 * and core results enter templates. User-entered strings stay in form fields.
 */
const ICONS = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book: 'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  card: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM2 16l5-5 5 5 4-4 6 6M16 8.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0Z',
  share: 'M12 16V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2',
  download: 'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  bookmark: 'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1z',
  moon: 'M20.8 14.4A9 9 0 0 1 9.6 3.2a9.1 9.1 0 1 0 11.2 11.2Z',
  sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
  reset: 'M3 10a9 9 0 1 1 .9 6M3 4v6h6',
  hash: 'M10 3 6 21M18 3l-4 18M4 9h17M3 15h17',
  // Octahedron seen from just above its equator. Four triangular faces meet
  // at the near vertex, and the four back faces are hidden.
  d8: 'M12 1.4 22 10.5 12 22.6 2 10.5Z M12 1.4 9.5 14.3 12 22.6 M2 10.5 9.5 14.3 22 10.5',
  code: 'M7 6 1 12l6 6m10-12 6 6-6 6M14.5 3l-5 18',
  info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v5.5M12 7.5v.1',
  minus: 'M5 12h14', plus: 'M5 12h14M12 5v14',
  shuffle: 'M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 4.5-3M14 9c1.5-2 2-3 4-3h3m-3-3 3 3-3 3',
  layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  network: 'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM12 8v4M5 16v-4h14v4',
  cycle: 'M21 10a9 9 0 0 0-16-4L3 9m0-6v6h6M3 14a9 9 0 0 0 16 4l2-3m0 6v-6h-6',
  close: 'm5 5 14 14M5 19 19 5',
  copy: 'M10 8h9q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2v-9q0-2 2-2ZM15 5V4q0-1-2-1H5q-2 0-2 2v8q0 2 2 2h.1',
  link: 'm9 15 6-6M9 7l3-3a5.6 5.6 0 0 1 8 8l-3 3m-2 2-3 3a5.6 5.6 0 0 1-8-8l3-3',
  up: 'M12 20V4m-7 7 7-7 7 7',
  right: 'm9 6 6 6-6 6',
  search: 'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0Zm-2 5 6 6',
  print: 'M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6zM18 11h.1',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7'
};
function icon(key) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${ICONS[key]}"/></svg>`;
}
function help(topic) {
  return `<button class="info" data-topic="${topic}" aria-label="${GUIDE[topic][0]}">${icon('info')}</button>`;
}
function action(key, glyph, text, extra = '') {
  return `<button class="icon" data-action="${key}" title="${text}" aria-label="${text}" ${extra}>${icon(glyph)}</button>`;
}
function options(values, current) {
  return Object.entries(values).map(([k, v]) =>
    `<option value="${k}" ${current === k ? 'selected' : ''}>${v}</option>`).join('');
}
const POSITIONS = [1, 2, 3, 4, 5, 6];
const kind = bit => bit ? 'Yang' : 'Yin';
function lineLabel(h, n) {
  const bit = h.lines[n - 1];
  return kind(bit) + (h.movingLineNumbers.includes(n) ? ' → ' + kind(1 - bit) : '');
}
function movingLabel(h) {
  const lines = h.movingLineNumbers;
  if (lines.length === 0) return 'No moving lines';
  if (lines.length === 6) return 'All six lines move';
  return lines.length === 1 ? `Line ${lines[0]} moves` : `Lines ${lines.join(', ')} move`;
}
function diagram(h) {
  // Only the visual order is reversed. Every reference is still bottom-based.
  const bars = POSITIONS.slice().reverse().map(n => {
    const moving = h.movingLineNumbers.includes(n);
    const title = `Line ${n} · ${lineLabel(h, n)} · ${h.lineRole(n)} (${h.lineDomain(n)})`;
    return `<button class="bar ${moving ? 'moving' : ''}" data-line="${n}" aria-label="${title}" title="${title}">
      <span>${n}</span><b class="${kind(h.lines[n-1])}"></b><i></i>
    </button>`;
  }).join('');
  return `<div class="diagram" role="group" aria-label="Read a line of hexagram ${h.number}">${bars}</div>`;
}
function summaryView(h, saved, example = false) {
  const zh = ZHOUYI[h.number];
  const offline = typeof location !== 'undefined' && location.protocol === 'file:';
  const target = h.movingLineNumbers.length ? h.target() : null;
  return `<div class="overview">
    ${diagram(h)}
    <div class="identity">
      <div class="row">
        <span class="eyebrow">${example ? '<span class="example-label">Example · </span>' : ''}<span${example ? ' class="example-type"' : ''}>Hexagram </span>${h.textualNumber}</span>
        <div class="actions">
          ${action('save', 'bookmark', saved ? 'Remove bookmark' : 'Save reading', `aria-pressed="${saved}"`)}
          ${action('link', offline ? 'copy' : 'link', offline ? 'Copy reading code' : 'Copy link to reading')}
          <button class="card-button" data-action="card" aria-haspopup="dialog" title="Create a 4:3 PNG">${icon('card')}Share card</button>
        </div>
      </div>
      <div class="identity-copy">
        <h2>${h.name}</h2>
        <div class="subtitle"><span lang="zh-Hant">${zh.title}</span> ${zh.pinyin}<span class="separator">·</span><span>${h.themeGroup} ${help('theme')}</span></div>
        <div class="trigram-names"><span>${h.upperTrigram.glyph} ${h.upperTrigram.name}</span> over <span>${h.lowerTrigram.glyph} ${h.lowerTrigram.name}</span></div>
      </div>
    </div>
  </div>
  ${target ? `<button class="change" data-go="${target.number}"><span class="motion">${movingLabel(h)}</span>
      <span class="target">Changes to <strong>${target.textualNumber} · ${target.name}</strong> ${icon('right')}</span></button>`
    : `<div class="change still">No moving lines <span class="separator">·</span> This hexagram stays the same.</div>`}`;
}

// The passage pairs stay adjacent in the DOM in either language mode.
function passage(en, zh) {
  return `<p class="original" lang="zh-Hant">${zh}</p><p class="translation">${en}</p>`;
}
function lineText(h, n) {
  const en = LEGGE[h.number], zh = ZHOUYI[h.number];
  return passage(en.lines[n - 1], zh.lines[n - 1]);
}
function lineArticle(h, n) {
  return `<article><h4>Line ${n}<span class="separator">·</span>${lineLabel(h, n)}</h4>${lineText(h, n)}</article>`;
}
function readingView(h, lang) {
  const zh = ZHOUYI[h.number], en = LEGGE[h.number];
  const moving = h.movingLineNumbers;
  const rest = POSITIONS.filter(n => !moving.includes(n));
  const target = moving.length ? h.target() : null;
  const allChanging = zh.special && moving.length === 6;
  const special = zh.special ? `<article><h4>${h.number === 1 ? 'All nines' : 'All sixes'}</h4>${passage(en.special, zh.special)}</article>` : '';
  return `<div class="row reading-head">
    <h3>The Judgment ${help('reading')}</h3>
    <select id="language" aria-label="Text language">${options({both:'Bilingual', en:'English', zh:'Chinese'}, lang)}</select>
    </div>
    ${passage(en.judgment, zh.judgment)}
    <div class="byline"><span lang="zh-Hant">周易</span> <span class="separator">·</span> <a href="${en.url}" target="_blank" rel="noopener">James Legge, 1882</a></div>
    ${moving.length ? `<section><h3>Moving ${moving.length === 1 ? 'line' : 'lines'} ${help('movement')}</h3>
      ${moving.map(n => lineArticle(h, n)).join('')}${allChanging ? special : ''}</section>` : ''}
    ${target ? `<section><h3>Resulting hexagram</h3>${figureButton(target)}
      ${passage(LEGGE[target.number].judgment, ZHOUYI[target.number].judgment)}</section>` : ''}
    <section><h3>The Great Image</h3>${passage(en.image, zh.image)}
      <div class="byline"><a href="${en.imageUrl}" target="_blank" rel="noopener">James Legge, Appendix II</a></div>
      <div class="modern"><h4>In plain English</h4><p>${IMAGES[h.number]}</p></div>
    </section>
    <aside><h4>For reflection</h4><p>${REFLECTIONS[h.number]}</p></aside>
    ${rest.length ? `<details><summary>${moving.length ? 'Other line texts' : 'All six line texts'}</summary>
      ${rest.map(n => lineArticle(h, n)).join('')}${allChanging ? '' : special}</details>` : ''}
    <div class="row end-actions"><button data-topic="sources">Sources &amp; credits</button><button data-action="print">${icon('print')} Print reading</button></div>`;
}

// The same figure link is used in the directory, sequence lists and tables.
function figureButton(h, meta = '') {
  return `<button class="figure-button" data-go="${h.number}"><span class="symbol">${h.glyph}</span>
    <span><strong>${h.textualNumber} · ${h.name}</strong>${meta ? `<small>${meta}</small>` : ''}</span>${icon('right')}</button>`;
}
function table(headers, rows) {
  return `<table><thead><tr>${headers.map(x => `<th scope="col">${x}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([label, ...cols]) => `<tr><th scope="row">${label}</th>${cols.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
const FORMATS = {
  'binary*': 'Binary*', binary: 'Binary · static', '9876': '9876', 'hanzi*': 'Hanzi*',
  hanzi: 'Hanzi · static', 'glyph*': 'Unicode*', glyph: 'Unicode · static',
  shortStrength: 'Strength*', longStrength: 'Strength changes'
};
function codeFor(h, format = 'binary*') {
  const base = format.replace('*', '');
  const opts = ['binary','9876'].includes(base) ? {trigramSeparator: '-'} : {separator: ', '};
  if (FORMATS[format].endsWith('static')) opts.movingMask = Array(6).fill(false);
  return h.render(base, opts);
}
function structureView(h, format) {
  const target = h.movingLineNumbers.length ? h.target() : null;
  const tri = (t) => `<span class="nowrap">${t.glyph} ${t.name}</span><small>${t.binaryRepresentation} · Dec ${t.decimalBinaryValue}</small><small>Binary ${t.index} · Eighth Wing ${t.sequence}</small>`;
  const emblem = e => `<span class="nowrap">${e.glyph} ${e.binary}</span><small>${e.name}</small>`;
  const cols = target ? ['Current', 'Target'] : ['Current'];
  const trigrams = ['Lower','Lower nuclear','Upper nuclear','Upper'];
  const pairs = (list, field) => list.map(p => `<span class="pair">${p.a}–${p.b} <strong>${p[field] ? 'Yes' : 'No'}</strong></span>`).join('');
  return `<h3>Notation ${help('notation')}</h3>
    <div class="code-bar"><select id="format" aria-label="Output format">${options(FORMATS, format)}</select><code id="output">${codeFor(h,format)}</code>${action('copy','copy','Copy notation')}</div>
    <p class="hint">Decimal ${h.decimalBinaryValue} · King Wen ${h.number} · ${h.glyph}</p>
    <section><h3>Line positions ${help('structure')}</h3>
    <p>Count from the bottom. Yang is correct in odd positions, yin in even ones.</p>
    ${table(['Line', 'Role & domain', 'Polarity', 'Correct'], POSITIONS.slice().reverse().map(n =>
      [n, `${h.lineRole(n).replace('/', '/<wbr>')}<small>${h.lineDomain(n)}</small>`, lineLabel(h,n), h.isCorrect(n) ? 'Yes' : 'No']))}
    <h4>Holding together</h4><p>Neighboring lines hold together when one is yin and the other yang.</p>
    <div class="pairs">${pairs(h.holdingPairs(), 'holds')}</div>
    <h4>Correspondence</h4><p>Opposite lines at matching positions in the upper and lower trigrams correspond.</p>
    <div class="pairs">${pairs(h.correspondencePairs(), 'corresponds')}</div></section>
    <section><h3>Trigrams</h3>
    <p>Each window spans three lines. The two numbers below the bits and decimal value are the D8 faces for this trigram in each order.</p>
    ${table(['Window', ...cols], h.trigrams().map((t,i) => [
      `${trigrams[i]}<small>${i+1}–${i+3}</small>`, tri(t), ...(target ? [tri(target.trigrams()[i])] : [])]))}</section>
    <section><h3>Emblems</h3><p>Each neighboring pair forms a two-line figure. The lower line comes first.</p>
    ${table(['Lines', ...cols], h.emblems().map(e => [e.pair.join('–'),emblem(e.from),...(target ? [emblem(e.to)] : [])]))}</section>`;
}

function nuclearResults(h) {
  const patterns = [
    ['Primary', 'nuclear', '234 · 345'], ['Second', 'secondNuclear', '123 · 234'],
    ['Third', 'thirdNuclear', '345 · 456'], ['Fourth', 'fourthNuclear', '123 · 345'],
    ['Fifth', 'fifthNuclear', '234 · 456']
  ];
  return patterns.map(([name, method, order], index) => {
    const figures = [];
    let result = h;
    for (let depth = 0; depth < (index < 3 ? 2 : 3); depth++) {
      result = result[method]();
      figures.push(result);
    }
    return {name, order, figures};
  });
}

function derivedView(h) {
  const patterns = nuclearResults(h);
  const rows = ['', 'Double ', 'Triple '].flatMap((prefix, depth) =>
    patterns.filter(p => p.figures[depth]).map(({name, order, figures}) =>
      [`${prefix}${name}<small>${order}</small>`, figureButton(figures[depth])]));
  return `<h3>Derived hexagrams ${help('derived')}</h3>
    <p>Choose any figure to read it on its own. Use your browser’s Back button to return.</p>
    ${table(['Relation', 'Hexagram'], [
      ...(h.movingLineNumbers.length ? [['Target', figureButton(h.target(),'Change moving lines')]] : []),
      ['Opposite', figureButton(h.opposite(), 'Switch all six lines')],
      ['Inverse', figureButton(h.inverse(), 'Reverse the order of the lines')]
    ])}
    <section><h3>Nuclear hexagrams</h3><p>Read the digits as line positions in the source figure, lower trigram first. Double and triple repeat the same pattern two and three times.</p>
    ${table(['Pattern', 'Hexagram'], rows)}</section>`;
}

function flowerPetals(h) {
  const {antecedents, consequents} = h.flower();
  return [...antecedents, ...consequents].map(p => ({
    n: p.lines.findIndex((bit, i) => bit !== h.lines[i]) + 1,
    label: antecedents.includes(p) ? 'Antecedent' : 'Consequent', figure: p
  })).sort((a,b) => a.n - b.n);
}

function sequencesView(h) {
  const petals = flowerPetals(h);
  const cycle = h.cycle();
  return `<h3>Cycle</h3><p>Move the top line to the bottom and shift the others up. This figure returns after ${cycle.length === 1 ? 'one rotation' : cycle.length + ' rotations'}.</p>
    ${table(['Step', 'Hexagram'], cycle.map((x,i) => [i+1, figureButton(x)]))}
    <section><h3>Flower</h3><p>Each petal differs in one line. Changing yin to yang gives an antecedent, changing yang to yin gives a consequent.</p>
    ${table(['Petal', 'Hexagram'], petals.map(p => [`${p.label}<small>Line ${p.n}</small>`, figureButton(p.figure)]))}</section>
    <section><h3>Story</h3><p>Change one line per step from bottom to top, then repeat. Step 6 reaches the opposite and step 12 returns to the start.</p>
    ${table(['Step', 'Hexagram'], h.story().map((x,i) => [i, figureButton(x, i ? `Change line ${1+(i-1)%6}` : 'Start')]))}</section>`;
}

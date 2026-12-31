'use strict';

/**
 * Draw a fixed 4:3 composition in 1200 × 900 logical units. All geometry
 * comes from the committed figure, independent of device, zoom or active tab.
 * The image asset is shared with the page via CSS. Reading a data URL also
 * keeps a file:// canvas origin-clean and therefore exportable.
 */
const DrawCard = (() => {
  const ink = '#29261f', muted = '#6c6355', red = '#a33625', rule = '#d9d1c1';
  const paper = '#fcf9f2', tint = '#f2ebdd';
  const sans = 'Yi, DM, Classic, sans-serif', serif = 'Cormorant, Classic, serif';
  let landscape;

  async function loadAssets() {
    if (!landscape) {
      const css = getComputedStyle(document.documentElement).getPropertyValue('--landscape');
      const src = css.match(/data:image\/webp;base64,[A-Za-z0-9+/=]+/)?.[0];
      if (src) {
        const image = new Image();
        image.src = src;
        try { await image.decode(); landscape = image; }
        catch { /* A plain paper background also works without the artwork. */ }
      }
    }
    // Load less common faces even if no Chinese or emblems are on screen.
    await Promise.all([
      ['700 40px Cormorant','Journey'], ['400 20px DM', 'Reading'],
      ['700 20px DM', 'Changes'], ['400 20px Classic','易經'], ['400 20px Yi','☶⚏䷴']
    ].map(([font, sample]) => document.fonts.load(font, sample)));
  }

  function paint(ctx, hex, key, layout, language) {
    const target = hex.movingLineNumbers.length ? hex.target() : null;
    const moves = hex.movingLineNumbers;
    const dice = diceRecord(key);
    const combined = layout === 'combined';
    ctx.textBaseline = 'middle';

    // Each cell has a measured limit so alternate titles and longer pinyin
    // cannot run into the next column. Use two lines for the longest names.
    function type(value, x, y, size, color = ink, weight = 400, max = 1100, font = sans, align = 'left') {
      ctx.fillStyle = color;
      ctx.textAlign = align;
      ctx.font = weight + ' ' + size + 'px ' + font;
      ctx.fillText(String(value), x, y, max);
    }
    function label(text, x, y, max, align) {
      type(text.toUpperCase(), x, y, 13.5, muted, 700, max, sans, align);
    }
    function heading(text, x, y) { type(text, x, y, 29, ink, 700, 510, serif); }
    function fill(x, y, w, height, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, height);
    }
    function line(x, y, w) { fill(x, y, w, 1, rule); }
    // Draw a section at a new origin, preserving text and diagram proportions.
    function place(x, y, scale, draw) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scale, scale);
      draw();
      ctx.restore();
    }
    function diagram(figure, x, y, width, pitch, colored = true) {
      const bar = pitch * .53;
      const bits = figure.lines || [...figure.binaryRepresentation].map(Number);
      bits.forEach((bit, i) => {
        const moving = colored && figure.movingLineNumbers?.includes(i + 1);
        const top = y + (bits.length - 1 - i) * pitch;
        const color = moving ? red : ink;
        if (bit) fill(x, top, width, bar, color);
        else {
          fill(x, top, width * .42, bar, color);
          fill(x + width * .58, top, width * .42, bar, color);
        }
        if (moving) {
          ctx.beginPath();
          ctx.arc(x + width + 11, top + bar / 2, 5, 0, 2 * Math.PI);
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      });
    }
    function banner() {
      fill(0, 0, 1200, 900, paper);
      if (landscape) {
        const depth = combined ? 93 : 145;
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, 1200, depth);
        ctx.clip();
        ctx.drawImage(landscape, 0, combined ? -110 : -83, 1200, 400);
        const veil = ctx.createLinearGradient(0, 28, 0, depth);
        veil.addColorStop(0, 'rgba(252,249,242,0)');
        veil.addColorStop(.46, 'rgba(252,249,242,.15)');
        veil.addColorStop(1, paper);
        fill(0, 0, 1200, depth, veil);
        ctx.restore();
      }
      if (combined) place(11, -12, .78, stamp);
      else stamp();
    }
    function stamp() {
      // The same small red seal as the app, drawn without an external SVG.
      fill(50, 38, 46, 46, red);
      for (let i = 0; i < 6; i++) {
        const y = 45 + 5.75 * i;
        fill(58, y, 30, 3, paper);
        if (i % 2) fill(70.5, y, 5, 3, red);
      }
      type('I Ching', 110, 62, 43, ink, 700, 144, serif);
      fill(257, 47, 1, 28, '#b8ab98');
      type('易經', 277, 62, 25, red);
    }

    function figureBlock(figure, x, initial) {
      const zh = ZHOUYI[figure.number];
      const start = x + (combined ? 126 : 149);
      const top = combined ? 87 : 140;
      if (combined) diagram(figure, x, 81, 98, 17, initial);
      else diagram(figure, x, 146, 119, 21, initial);
      label(initial ? 'Primary' : 'Result', start, top, 79);
      type(figure.textualNumber, start + 80, top, 23, red, 700);
      type(zh.title, start + 121, top - 1, 26, red);
      type(zh.pinyin, start + 133 + zh.title.length * 26, top, 18, muted, 400, 148);
      const name = figure.name, limit = combined ? 392 : 368;
      const size = combined ? 35 : 40;
      const middle = combined ? 127 : 185;
      ctx.font = '700 ' + size + 'px ' + serif;
      if (ctx.measureText(name).width <= limit * 1.13) {
        type(name, start, middle, size, ink, 700, limit, serif);
      } else {
        const words = name.split(' ');
        let split = 1, best = Infinity;
        for (let i = 1; i < words.length; i++) {
          const max = Math.max(ctx.measureText(words.slice(0, i).join(' ')).width,
            ctx.measureText(words.slice(i).join(' ')).width);
          if (max < best) { best = max; split = i; }
        }
        const step = combined ? 26 : 32;
        type(words.slice(0, split).join(' '), start, middle - step / 2, step, ink, 700, limit, serif);
        type(words.slice(split).join(' '), start, middle + step / 2, step, ink, 700, limit, serif);
      }
      const upper = figure.upperTrigram, lower = figure.lowerTrigram;
      const trigrams = upper.glyph + ' ' + upper.name + '  over  ' + lower.glyph + ' ' + lower.name;
      if (combined) {
        type(trigrams + '   ·   ' + figure.themeGroup, start, 168, 16, muted, 400, limit);
      } else {
        type(trigrams, start, 235, 18, ink, 400, limit);
        type(figure.themeGroup, start, 261, 17, muted, 400, limit);
      }
    }

    function figures() {
      figureBlock(hex, 50, true);
      if (target) {
        type('→', 598, combined ? 128 : 200, 35, red, 400, 42, sans, 'center');
        figureBlock(target, 633, false);
      } else {
        fill(600, combined ? 80 : 136, 1, combined ? 98 : 133, rule);
        [hex.upperTrigram, hex.lowerTrigram].forEach((tri, i) => {
          const y = combined ? 101 + i * 54 : 166 + i * 73;
          diagram(tri, 638, y - 19, 69, 15);
          label(i ? 'Lower trigram' : 'Upper trigram', 732, y - 15);
          type(tri.name, 732, y + (combined ? 9 : 14), combined ? 25 : 29, ink, 700, 150, serif);
          type(tri.binaryRepresentation + '  ·  Binary ' + tri.index + '  ·  Eighth Wing ' + tri.sequence,
            898, y + 2, 17, muted, 400, 250);
        });
      }
    }
    function notation() {
      const fields = [
        ['Movement', movingLabel(hex), 1.45],
        ['Line values', codeFor(hex, '9876'), .95],
        ['Binary', codeFor(hex), 1.02],
        ['Decimal', hex.decimalBinaryValue, .74]
      ];
      if (target) fields.push(['Result · binary / dec', codeFor(target, 'binary') + ' / ' + target.decimalBinaryValue, 1.28]);
      if (dice) {
        const {rolls, label} = dice;
        fields.push(['D8 rolls · ' + label, [...rolls.slice(0, 2)].join(' ') +
          (rolls.length === 8 ? '  ·  ' + [...rolls.slice(2)].join(' ') : ''), rolls.length === 8 ? 1.42 : 1.05]);
      }
      const center = combined ? 224 : 333;
      const half = combined ? 30 : 38;
      fill(50, center - half, 1100, half * 2, tint);
      const unit = 1100 / fields.reduce((sum, field) => sum + field[2], 0);
      let x = 50;
      fields.forEach(([title, value, scale], i) => {
        const width = unit * scale;
        if (i) fill(x, center - 21, 1, 42, '#d7cdbb');
        label(title, x + 16, center - (combined ? 12 : 15), width - 30);
        type(value, x + 16, center + 12, 20, i ? ink : red, 700, width - 30);
        x += width;
      });
    }

    function relations() {
      heading('Line positions', 50, 409);
      const cols = [50, 105, 227, 408, 503];
      ['Line', 'Polarity', 'Role', 'Domain', 'Correct'].forEach((title, i) => label(title, cols[i], 448));
      line(50, 465, 523);
      for (let n = 6; n > 0; n--) {
        const y = 484 + (6 - n) * 32;
        const color = moves.includes(n) ? red : ink;
        type(n, cols[0] + 9, y, 17.5, color, 700);
        type(lineLabel(hex,n), cols[1], y, 16.5, color, moves.includes(n) ? 700 : 400, 115);
        type(hex.lineRole(n), cols[2], y, 17, ink, 400, 171);
        type(hex.lineDomain(n), cols[3], y, 17, muted);
        type(hex.isCorrect(n) ? 'Yes' : 'No', cols[4], y, 17);
      }
      line(50, 663, 523);
      function pairs(list, prop) {
        return list.filter(p => p[prop]).map(p => p.a + '–' + p.b).join('    ') || 'None';
      }
      type('Holding together', 50, 687, 17, muted);
      type(pairs(hex.holdingPairs(), 'holds'), 230, 687, 17, ink, 700, 340);
      type('Correspondence', 50, 714, 17, muted);
      type(pairs(hex.correspondencePairs(), 'corresponds'), 230, 714, 17, ink, 700, 340);
    }

    function derived() {
      heading('Derived hexagrams', 631, 409);
      [['Opposite', hex.opposite()], ['Inverse', hex.inverse()]].forEach(([name, fig], i) => {
        const y = 451 + i * 35;
        type(name, 631, y, 17, muted);
        diagram(fig, 745, y - 11, 23, 4, false);
        type(fig.textualNumber + '  ·  ' + fig.name, 783, y, 17, ink, 700, 366);
      });
      line(631, 511, 519);
      label('Nuclear', 631, 539);
      ['Single', 'Double', 'Triple'].forEach((name, i) => type(name, 631, 592 + i * 34, 17, muted));
      nuclearResults(hex).forEach(({name, order, figures}, i) => {
        const x = 759 + 88 * i;
        type(name, x, 538, 15.5, ink, 700, 84, sans, 'center');
        type(order, x, 560, 13.5, muted, 400, 82, sans, 'center');
        for (let j = 0; j < 3; j++) {
          const y = 592 + j * 34, fig = figures[j];
          if (fig) {
            diagram(fig, x - 25, y - 9.5, 20, 3.45, false);
            type(fig.textualNumber, x + 3, y, 17, ink, 700);
          } else type('–', x, y, 17, muted, 400, 20, sans, 'center');
        }
      });
      line(631, 681, 519);
      function comparison(text, x, figures, after, width) {
        type(text, x, 708, 16, muted);
        const current = figures.map(f => f.glyph).join(' ');
        const changed = after?.map(f => f.glyph).join(' ');
        const symbols = changed ? current + ' → ' + changed : current;
        type(symbols, x + 79, 708, 17, ink, 400, width);
      }
      const emblems = hex.emblems();
      comparison('Trigrams', 631, hex.trigrams(), target?.trigrams(), 155);
      comparison('Emblems', 875, emblems.map(e => e.from), target && emblems.map(e => e.to), 196);
    }

    function sequences() {
      const first = combined ? 821 : 774;
      const last = combined ? 849 : 814;
      const size = combined ? 16 : 18;
      line(50, combined ? 801 : 741, 1100);
      const series = figures => figures.map(f => f.textualNumber).join('   →   ');
      const petals = flowerPetals(hex).map(p => (p.label === 'Antecedent' ? '+' : '−') + p.figure.textualNumber);
      label('Cycle', 50, first);
      type(series(hex.cycle()), 149, first, size, ink, 700, 432);
      label('Flower', 631, first);
      type(petals.join('   '), 720, first, size, ink, 700, 428);
      label('Story', 50, last);
      type(series(hex.story()), 149, last, size, ink, 700, 996);
      line(50, combined ? 867 : 844, 1100);
    }

    // Stack the two existing draw tables in a narrow left column. This leaves
    // the full height of the right column for variable-length passages.
    function combinedBody() {
      const scale = .79;
      const table = (x, y, originX, fn) => place(x - scale * originX, y - scale * 395, scale, fn);
      table(50, 269, 50, relations);
      line(50, 529, 412);
      table(50, 541, 631, derived);
      fill(484, 270, 1, 518, rule);
      drawPassages(ctx, hex, language, {x:508, top:268, width:642, height:519});
      sequences();
      const source = language === 'zh' ? '周易' : 'Zhouyi    ·    James Legge, 1882';
      type(source + '     |     Read bottom to top    ·    * moving line    ·    Flower   + antecedent   /   − consequent',
        50, 883, 13, muted, 400, 920);
    }

    banner();
    figures();
    notation();
    if (combined) {
      combinedBody();
    } else if (layout === 'reading') {
      drawPassages(ctx, hex, language);
      type(language === 'zh' ? '周易   ·   易經' : 'Zhouyi    ·    English translation by James Legge, 1882', 50, 875, 14, muted);
    } else {
      fill(600, 395, 1, 328, rule);
      relations();
      derived();
      sequences();
      type('Read from bottom to top    ·    * moving line    ·    Flower   + antecedent   /   − consequent', 50, 872, 14, muted);
    }
    type('KING WEN    ' + numberKey(hex), 1150, combined ? 883 : 873, 14, red, 700, 210, sans, 'right');
  }

  function dimensions(layout) {
    const scale = layout === 'combined' ? 3 : 2;
    return {width:1200 * scale, height:900 * scale, scale};
  }

  async function render(hex, key, layout, language) {
    await loadAssets();
    const canvas = document.createElement('canvas');
    const {width, height, scale} = dimensions(layout);
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', {alpha:false});
    context.scale(scale,scale);
    paint(context, hex, key, layout, language);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('PNG export failed')), 'image/png');
    });
  }
  return {render, dimensions};
})();

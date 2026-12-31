/**
 * One column for Combined, two for Reading. Keep each passage and its
 * translation together and choose a column break only between passages.
 */
function drawPassages(ctx, hex, language, column = null) {
  const {width, height, top} = column || {width:524, height:466, top:389};
  const ink = '#29261f', muted = '#6c6355', accent = '#a33625', rule = '#d9d1c1';
  const number = hex.number;
  const zh = ZHOUYI[number], en = LEGGE[number];
  const moving = hex.movingLineNumbers;
  const blocks = [{title:'The Judgment', chinese:zh.judgment, english:en.judgment}];
  // An unchanging reading in Chinese has room for all six reference texts.
  const lines = !moving.length && language === 'zh' ? [1,2,3,4,5,6] : moving;
  for (const n of lines) {
    blocks.push({title:'Line ' + n, chinese:zh.lines[n-1], english:en.lines[n-1]});
  }
  if (moving.length === 6 && zh.special) {
    blocks.push({title:number === 1 ? 'All nines' : 'All sixes', chinese:zh.special, english:en.special});
  }
  if (moving.length) {
    const to = hex.target().number;
    blocks.push({title:'Resulting Judgment · ' + to, chinese:ZHOUYI[to].judgment, english:LEGGE[to].judgment});
  }
  blocks.push({title:'The Great Image', chinese:zh.image, english:en.image});

  function wrap(text, font, chinese) {
    ctx.font = font;
    // Attach closing punctuation to its preceding Chinese character.
    const words = chinese ? text.match(/.[。，：；？]*/gu) : text.split(/\s+/);
    const lines = [];
    let line = '';
    for (const word of words) {
      const next = line && !chinese ? line + ' ' + word : line + word;
      if (line && ctx.measureText(next).width > width) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return lines.concat(line);
  }

  function layout(items, size) {
    const dense = column && size <= 13;
    const gap = size * (column ? (dense ? .63 : .77) : 1.12);
    const titleSize = Math.min(33, size * (column ? 1.28 : 1.4));
    const sections = items.map(({title, chinese, english, modern}) => {
      const heading = {text:title, font:'700 ' + titleSize + 'px Cormorant,serif',
        color:modern ? muted : accent, leading:titleSize * 1.26};
      const rows = [heading];
      if (chinese && language !== 'en') {
        const font = size * 1.12 + 'px Classic,serif';
        // Short Chinese originals fit beside the heading, saving a full line
        // per passage while keeping long judgments on their own lines.
        ctx.font = heading.font;
        const offset = ctx.measureText(title).width + size * .85;
        ctx.font = font;
        if (column && offset + ctx.measureText(chinese).width <= width) {
          heading.side = {text:chinese, font, offset};
        } else {
          for (const text of wrap(chinese, font, true)) rows.push({text,font,color:ink,leading:size * 1.64});
        }
      }
      if (language !== 'zh') {
        const font = size + 'px DM,sans-serif';
        for (const text of wrap(english, font, false)) rows.push({text,font,color:modern ? muted : ink,leading:size * (dense ? 1.27 : 1.32)});
      }
      return {rows, h:rows.reduce((total,row) => total + row.leading, 0)};
    });

    const total = sections.reduce((sum, section) => sum + section.h + gap, 0);
    if (column) return {size, gap, tallest:total - gap, columns:[sections]};
    let left = 0, best = Infinity, split;
    for (let i = 1; i < sections.length; i++) {
      left += sections[i-1].h + gap;
      const tallest = Math.max(left, total - left) - gap;
      if (tallest < best) { best = tallest; split = i; }
    }
    return {size, gap, tallest:best, columns:[sections.slice(0,split), sections.slice(split)]};
  }

  // Binary search keeps even six moving lines plus a special passage intact.
  function fit(items) {
    // Combined is rendered at 3×. Try sizes one output pixel apart to make
    // the most of the column on long bilingual readings.
    const precision = column ? 3 : 1;
    let low = precision, high = (language === 'zh' ? 30 : 23) * precision, best;
    while (low <= high) {
      const trial = Math.floor((low + high) / 2);
      const result = layout(items, trial / precision);
      if (result.tallest <= height) { best = result; low = trial + 1; }
      else high = trial - 1;
    }
    return best;
  }

  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  let plan = fit(blocks);
  // Use spare room for the app's modern reading aids, with distinct labels.
  if (language !== 'zh' && plan.size >= 17) {
    const reflection = {title:'For reflection', english:REFLECTIONS[number], modern:true};
    const plain = {title:'In plain English', english:IMAGES[number], modern:true};
    const minimum = Math.max(16, plan.size - 2);
    // A short, static Judgment often leaves space for the reflection below it.
    for (const extras of [[plain,reflection],[reflection]]) {
      const extended = fit(blocks.concat(extras));
      const alternate = !column && !moving.length
        ? fit([blocks[0], reflection, blocks[1], ...extras.slice(0,-1)]) : extended;
      const preferred = alternate.size > extended.size ||
        (alternate.size === extended.size && alternate.tallest < extended.tallest)
        ? alternate : extended;
      if (preferred.size >= minimum) { plan = preferred; break; }
    }
  }
  ctx.fillStyle = rule;
  if (!column) ctx.fillRect(600, top, 1, height);
  plan.columns.forEach((sections, i) => {
    const x = column ? column.x : (i === 0 ? 50 : 626);
    const space = height - sections.reduce((sum, s) => sum + s.h, 0);
    const gap = Math.min(plan.gap * 1.6, space / Math.max(1, sections.length - 1));
    let y = top;
    sections.forEach(({rows}, index) => {
      if (index) {
        ctx.fillStyle = rule;
        ctx.fillRect(x, y + gap / 2, width, 1);
        y += gap;
      }
      for (const row of rows) {
        ctx.fillStyle = row.color;
        ctx.font = row.font;
        ctx.fillText(row.text, x, y + row.leading / 2);
        if (row.side) {
          ctx.fillStyle = ink;
          ctx.font = row.side.font;
          ctx.fillText(row.side.text, x + row.side.offset, y + row.leading / 2);
        }
        y += row.leading;
      }
    });
  });
  ctx.restore();
}

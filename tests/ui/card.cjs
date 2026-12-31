'use strict';

// Optional offline export checks. Run with the same Chromium setup as offline.cjs.
const assert = require('node:assert/strict');
const {readFile} = require('node:fs/promises');
const {pathToFileURL} = require('node:url');
const appPath = require('../support/app-path.cjs');
const {chromium} = require('playwright');
const home = pathToFileURL(appPath('index.html')).href;

async function downloadCard(page, number, layout) {
  const before = await page.getAttribute('#card-preview', 'src');
  const current = await page.inputValue('#card-layout');
  if (current !== layout) await page.selectOption('#card-layout', layout);
  // A layout change replaces the image asynchronously. Don't capture a stale preview.
  await page.waitForFunction(([previous, expected]) => {
    const img = document.querySelector('#card-preview');
    const link = document.querySelector('#card-download');
    return !img.hidden && img.src.startsWith('blob:') && img.src !== previous &&
      img.complete && img.naturalWidth && link.download.endsWith('-' + expected + '.png');
  }, [current === layout ? null : before, layout]);
  const preview = await page.locator('#card-preview').evaluate(img => {
    const box = img.getBoundingClientRect();
    const dialog = img.closest('dialog');
    return {
      dimensions: [img.naturalWidth, img.naturalHeight],
      fits: box.width > 0 && box.left >= 0 && box.right <= innerWidth &&
        dialog.scrollWidth <= dialog.clientWidth + 1
    };
  });
  const expectedSize = layout === 'combined' ? [3600, 2700] : [2400, 1800];
  assert.deepEqual(preview.dimensions, expectedSize);
  assert.ok((await page.textContent('#card-size')).includes(expectedSize.join(' × ')));
  assert.equal(await page.isVisible('#card-language'), layout !== 'draw');
  assert.ok(preview.fits, 'Preview and controls must fit the viewport');

  const [file] = await Promise.all([page.waitForEvent('download'), page.click('#card-download')]);
  assert.match(file.suggestedFilename(), new RegExp(number + '.*\\.png$', 'i'));
  const png = await readFile(await file.path());
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a');
  assert.equal(png.toString('ascii', 12, 16), 'IHDR');
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], expectedSize);
  return png;
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  try {
    const page = await browser.newPage({offline:true, reducedMotion:'reduce', acceptDownloads:true});
    page.setDefaultTimeout(10000);
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('request', r => { if (r.url().startsWith('http')) errors.push(r.url()); });
    await page.setViewportSize({width:320,height:568});
    await page.goto(home);
    await page.focus('#lower');
    await page.keyboard.type('24784744');
    await page.click('.main-button');
    await page.click('[data-action=card]');
    assert.equal(await page.inputValue('#card-layout'), 'draw');
    const draw = await downloadCard(page, 53, 'draw');
    const reading = await downloadCard(page, 53, 'reading');
    assert.ok(!draw.equals(reading), 'Changing layout must regenerate the PNG');
    assert.equal(await page.inputValue('#card-language'), 'both');
    const original = await page.getAttribute('#card-preview','src');
    await page.selectOption('#card-language','zh');
    await page.waitForFunction(previous => {
      const image = document.getElementById('card-preview');
      return !image.hidden && image.complete && image.src !== previous;
    }, original);
    const chinese = await downloadCard(page, 53, 'reading');
    assert.ok(!chinese.equals(reading), 'Changing card language must regenerate the PNG');
    const combined = await downloadCard(page, 53, 'combined');
    assert.equal(await page.inputValue('#card-language'), 'zh');
    await page.selectOption('#card-language','en');
    const english = await downloadCard(page, 53, 'combined');
    assert.ok(!combined.equals(english), 'Combined card must honor the selected language');
    await page.keyboard.press('Escape');
    assert.equal(new URL(page.url()).hash, '#d8-24784744');
    assert.equal(await page.inputValue('#language'), 'both');

    // Keep the original die faces and order on every layout even if the
    // reader flips the input switch without submitting a new cast.
    await page.goto(home + '#d8-wing-74784744');
    await page.waitForSelector('[name=order][value=wing]:checked', {state:'attached'});
    await page.click('.trigram-order label:first-child');
    await page.evaluate(() => {
      const fillText = CanvasRenderingContext2D.prototype.fillText;
      window.cardLabels = [];
      CanvasRenderingContext2D.prototype.fillText = function(text, ...args) {
        window.cardLabels.push(text);
        return fillText.call(this, text, ...args);
      };
    });
    await page.click('[data-action=card]');
    for (const layout of ['draw', 'reading', 'combined']) {
      await downloadCard(page, 53, layout);
      const labels = await page.evaluate(() => window.cardLabels.splice(0));
      assert.ok(labels.includes('D8 ROLLS · EIGHTH WING'));
      assert.ok(labels.includes('7 4  ·  7 8 4 7 4 4'));
    }
    await page.keyboard.press('Escape');

    // Check a long title with no movement, then a full six-line change.
    await page.setViewportSize({width:700,height:900});
    await page.click('#by-number');
    await page.fill('#wen', '9');
    await page.click('.main-button');
    await page.click('[data-action=card]');
    const still = await downloadCard(page, 9, 'draw');
    assert.ok(!draw.equals(still), 'New reading must replace the previous card');
    await downloadCard(page, 9, 'combined');
    await page.keyboard.press('Escape');
    await page.setViewportSize({width:1366,height:768});
    await page.click('#by-notation');
    await page.fill('#code', '999-999');
    await page.click('.main-button');
    await page.click('[data-action=card]');
    const moving = await downloadCard(page, 1, 'reading');
    assert.ok(!moving.equals(reading), 'Reading layout must reflect the current draw');
    await downloadCard(page, 1, 'combined');
    assert.equal(await page.inputValue('#card-language'), 'both');
    assert.deepEqual(errors, []);
    console.log('Passed offline PNG exports for both D8 orders, static number and all-moving notation');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });

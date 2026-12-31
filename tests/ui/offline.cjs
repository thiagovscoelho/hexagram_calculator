'use strict';

// Optional integration test. Loads exactly the file a reader opens after extraction.
const assert = require('node:assert/strict');
const {pathToFileURL} = require('node:url');
const appPath = require('../support/app-path.cjs');
const {chromium} = require('playwright');
const home = pathToFileURL(appPath('index.html')).href;
const viewports = [
  [320,568], [360,640], [375,667], [390,844], [395,760], [396,800], [430,932],
  [480,800], [481,800], [540,720], [640,830], [641,840], [667,375], [700,900], [768,1024],
  [840,900], [841,900], [850,570], [960,720], [961,720], [1024,768],
  [1100,850], [1101,851], [1280,720], [1366,768], [1440,900], [1920,1080]
];

// Detect both full-page overflow and content escaping a panel or dialog.
async function fit(page, state) {
  const issues = await page.evaluate(async () => {
    await document.fonts.ready;
    const problems = [];
    if (document.documentElement.scrollWidth > innerWidth) problems.push('page scrolls horizontally');
    const elements = document.querySelectorAll('nav, .panel, .content, .row, .methods, .trigram-order, .trigram-inputs, .tabs, table, button, dialog, .directory, .code-bar, summary, .identity');
    for (const el of elements) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const panel = el.parentElement.closest('.panel, dialog');
      const box = panel ? panel.getBoundingClientRect() : {left:0, right:innerWidth};
      if (r.left < box.left - 1 || r.right > box.right + 1 || (el.scrollWidth > el.clientWidth + 2 && !el.matches('.row,.identity')))
        problems.push([el.id || el.className || el.tagName, el.innerText.slice(0,25), el.scrollWidth, el.clientWidth]);
    }
    return problems;
  });
  assert.deepEqual(issues, [], state + ' at ' + JSON.stringify(page.viewportSize()) + ' ' + JSON.stringify(issues));
}

async function sweep(browser, errors) {
  const page = await browser.newPage({offline:true, reducedMotion:'reduce'});
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => {if (r.url().startsWith('http')) errors.push(r.url());});
  await page.goto(home);
  assert.equal(await page.locator('.methods [aria-selected=true]').getAttribute('id'), 'by-dice');
  assert.deepEqual(await page.locator('#dice input[inputmode="numeric"]').evaluateAll(fields => fields.map(f => f.value)), Array(8).fill(''));
  async function resize(state) {
    for (const [width,height] of viewports) {
      await page.setViewportSize({width,height});
      await fit(page, state);
      if (state === 'D8' && (width <= 430 || height >= 720)) {
        const action = await page.locator('.main-button').boundingBox();
        assert.ok(action.y + action.height <= height, 'View button at ' + width + 'x' + height);
      }
    }
  }
  await resize('D8');
  await page.goto(home + '#d8-wing-77784744');
  await page.waitForSelector('[name=order][value=wing]:checked', {state:'attached'});
  assert.equal(await page.textContent('#upper-name'),'Mountain');
  await resize('Eighth Wing');
  // The input strip gets much narrower when the form becomes a side column.
  // Check the painted contents of each tab, not just its button boundaries.
  for (const width of [320, 680, 700, 720, 840, 841, 1024, 1101]) {
    await page.setViewportSize({width,height:900});
    const failures = await page.evaluate(() => {
      const tabs = [...document.querySelectorAll('.methods button')];
      const failures = [];
      for (const scale of [100, 125, 150, 200]) {
        document.documentElement.style.fontSize = scale + '%';
        const numbering = document.querySelector('.trigram-order');
        if (numbering.scrollWidth > numbering.clientWidth + 1)
          failures.push([innerWidth, scale, 'trigram numbering']);
        for (const active of tabs) {
          active.click();
          for (const tab of tabs) {
            const range = document.createRange();
            range.selectNodeContents(tab);
            const content = range.getBoundingClientRect();
            const box = tab.getBoundingClientRect();
            if (content.left < box.left || content.right > box.right) {
              failures.push([innerWidth, scale, active.id, tab.id]);
            }
          }
        }
      }
      document.documentElement.style.removeProperty('font-size');
      tabs[0].click();
      return failures;
    });
    assert.deepEqual(failures, []);
  }
  await page.goto(home + '#64.123456');
  await page.waitForSelector('.moving');
  for (const panel of ['reading','structure','derived','sequences']) {
    await page.click('#tab-' + panel);
    if (panel === 'structure') await page.selectOption('#format','longStrength');
    await resize(panel);
  }
  await page.close();
}

async function exercise(browser, mobile, errors) {
  const viewport = mobile ? {width:320,height:568} : {width:1366,height:768};
  const page = await browser.newPage({offline:true, viewport, isMobile:mobile, hasTouch:mobile, reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  page.on('pageerror', e => errors.push(e.message));
  const hit = s => mobile ? page.tap(s) : page.click(s);
  const submit = () => hit('.main-button');
  const checkHash = key => assert.equal(new URL(page.url()).hash, '#' + key);
  await page.goto(home);
  await submit();
  const error = await page.locator('#error').boundingBox();
  assert.ok(error && error.y >= 0 && error.y + error.height < viewport.height);
  await page.keyboard.type('5338');
  await submit();
  assert.equal(await page.getAttribute('[aria-invalid=true]', 'aria-label'), 'Roll for line 3');
  await page.keyboard.type('7747');
  await page.keyboard.press('Enter');
  checkHash('d8-53387747');
  assert.equal(await page.locator('.bar.moving').count(), 2);
  await hit('[data-action=inputs]');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'by-dice');
  assert.equal(await page.inputValue('#lower'), '5');
  await hit('[data-action=save]');
  await hit('#tab-derived');
  await hit('#derived section button');
  await page.goBack();
  await page.waitForSelector('#derived');
  checkHash('d8-53387747');
  await hit('#by-number');
  await page.fill('#wen','7');
  assert.equal(await page.locator('#lines [aria-pressed=true]').count(), 0);
  await submit();
  checkHash('7');
  await hit('#by-notation');
  await page.fill('#code','968-878');
  await page.keyboard.press('Enter');
  checkHash('3.12');
  await page.selectOption('#language','en');
  await hit('[data-line="2"]');
  assert.equal(await page.isVisible('dialog .original'), false);
  await hit('[data-adjust="2"]');
  checkHash('3.1');
  await page.selectOption('#language','zh');
  await hit('[data-line="2"]');
  assert.equal(await page.isVisible('dialog .translation'), false);
  await hit('[data-action=close]');
  await hit('[data-action=theme]');
  await hit('#by-dice');
  await hit('[data-action=reset]');
  await page.keyboard.type('53');
  await submit();
  checkHash('d8-53');
  for (const trigger of ['[data-topic=dice]','[data-action=browse]','[data-action=guide]','[data-action=saved]']) {
    await hit(trigger);
    await page.locator('dialog details').evaluateAll(list => list.forEach(d => d.open = true));
    await fit(page, trigger);
    if (trigger.endsWith('saved]')) await hit('[data-open]');
    else await hit('[data-action=close]');
  }
  checkHash('d8-53387747');
  await page.reload();
  assert.equal(await page.isVisible('#dice'), true);
  assert.equal(await page.locator('#dice input[inputmode="numeric"]').evaluateAll(fields => fields.map(f => f.value).join('')), '53387747');

  const order = () => page.locator('[name=order]:checked').inputValue();
  assert.equal(await order(), 'binary');
  if (mobile) await hit('.trigram-order label:last-child');
  else {
    await page.focus('[name=order]:checked');
    await page.keyboard.press('ArrowRight');
  }
  assert.equal(await order(), 'wing');
  checkHash('d8-53387747');
  await page.locator('#lower').evaluate(el => {
    const data = new DataTransfer();
    data.setData('text/plain', '7 4 7 8 4 7 4 4');
    el.dispatchEvent(new ClipboardEvent('paste', {bubbles:true, clipboardData:data}));
  });
  assert.equal(await page.textContent('#lower-name'),'Mountain');
  assert.equal(await page.textContent('#upper-name'),'Wind');
  await submit();
  checkHash('d8-wing-74784744');
  assert.equal(await page.textContent('.identity h2'), 'Gradual Advance');
  assert.equal(await page.getAttribute('.change','data-go'), '57');
  await page.goBack();
  checkHash('d8-53387747');
  assert.equal(await order(), 'binary');
  await page.goForward();
  checkHash('d8-wing-74784744');
  assert.equal(await order(), 'wing');
  await page.reload();
  assert.equal(await order(),'wing');
  assert.equal(await page.inputValue('#lower'),'7');
  assert.equal(await page.inputValue('#code'),'00*1-011');
  await page.close();
}

(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
  const errors = [];
  try {
    await sweep(browser, errors);
    await exercise(browser, true, errors);
    await exercise(browser, false, errors);
    assert.deepEqual(errors, []);
    console.log('Passed offline in Chromium', browser.version(), 'at', viewports.length, 'sizes, with touch and desktop interactions.');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exitCode = 1; });


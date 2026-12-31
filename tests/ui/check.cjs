'use strict';
// Optional DOM checks with jsdom 26. See README for setup.
const {JSDOM}=require('jsdom');
const {readFileSync}=require('node:fs');
const assert=require('node:assert/strict');
const appPath=require('../support/app-path.cjs');
const read=path=>readFileSync(appPath(path),'utf8');
const doc = new JSDOM(read('index.html'), {url:'https://example.org/', runScripts:'dangerously', pretendToBeVisual:true});
const window=doc.window, document=window.document;
// jsdom has no visual layout engine or native dialog implementation.
// The stubs below test the app's own handlers and state transitions only.
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const click=s=>$(s).click();
const title=()=>$('.identity h2').textContent;
const fill=(s,v)=>{const field=$(s); field.value = v; field.dispatchEvent(new window.Event('input',{bubbles:true}));};
const submit=()=>click('.main-button');
const errors=[];
window.addEventListener('error',e=>errors.push(e.message));
window.HTMLDialogElement.prototype.showModal=function(){this.open=true};
window.HTMLDialogElement.prototype.close=function(){this.open=false};
window.HTMLElement.prototype.scrollIntoView=function(){};
window.matchMedia=()=>({matches:false});
const style=document.createElement('style');
style.textContent=read('styles.css'); document.head.append(style);
for(const script of $$('script[src]')) {
  const el=document.createElement('script'); el.textContent=read(script.getAttribute('src')); document.head.append(el);
}
assert.deepEqual(errors,[]);
assert.equal(title(),'Gradual Advance');
assert.equal($('button.change').dataset.go,'57');
assert.equal($('#by-dice').getAttribute('aria-selected'),'true');
assert.equal($('[name=order]:checked').value, 'binary');
assert.equal($('#dice').hidden,false);
assert.equal($('#wen').value,'');
assert.equal($$('#dice input[inputmode="numeric"]').length,8);
assert.ok($$('#dice input[inputmode="numeric"]').every(el=>el.value===''));
assert.equal($$('.bar.moving').length,1);
assert.equal($$('.bar').length,6);
console.log('Default D8 entry, all CSS rules parsed:',style.sheet.cssRules.length);
click('#by-number');
fill('#wen','65');submit();assert.equal($('#error').hidden,false);assert.equal(title(),'Gradual Advance');
fill('#wen','25');submit();assert.equal($('#error').hidden,true);
assert.equal(title(),'No Error / No Expectations');
assert.equal(window.location.hash,'#25');
click('#tab-derived');assert.equal($('#derived').hidden,false);
assert.equal($$('#derived section button')[0].dataset.go,'53');
click('#derived section button');assert.equal(title(),'Gradual Advance');
click('#lines button[data-move="2"]');submit();assert.equal(window.location.hash,'#53.2');
click('[data-line="2"]');assert.ok($('dialog').open);click('[data-adjust="2"]');assert.equal(window.location.hash,'#53');assert.equal($('dialog').open,false);
console.log('King Wen numbers, validation, movement, individual line reading, derived navigation passed');
click('[data-action="reset"]');click('#by-dice');fill('#lower','5');fill('#upper','3');fill('#draws input','3');submit();
assert.equal($('#error').hidden,false);
click('[data-action="clear-rolls"]');submit();
assert.equal(title(),'Sprouting');assert.equal(window.location.hash,'#d8-53');
for(const [i,n] of [...'387747'].entries()) fill('#draws input:nth-child('+(i+1)+')',n);
submit();assert.equal(window.location.hash,'#d8-53387747');assert.equal($('#code').value,'1*0*0-010');
click('#by-notation');fill('#code','968-878');submit();
assert.equal(window.location.hash,'#3.12');assert.equal($$('.bar.moving').length,2);
click('#by-number');assert.equal($$('#lines [aria-pressed=true]').length,2);
fill('#wen','7');assert.equal($$('#lines [aria-pressed=true]').length,0);
click('#by-notation');
click('#tab-structure'); assert.equal($('#output').textContent,'1*0*0-010');
for(const choice of $$('#format option')){
  $('#format').value=choice.value;$('#format').dispatchEvent(new window.Event('change',{bubbles:true}));
  assert.ok($('#output').textContent.length>=6);
}
click('#tab-sequences');assert.equal($$('#sequences table').length,3);
click('#by-notation');fill('#code','999-999');submit();assert.equal(window.location.hash,'#1.123456');
assert.ok($('#reading').textContent.includes('All nines'));
assert.equal($('.change').dataset.go,'2');
click('[data-action="random"]');assert.match(window.location.hash,/^#d8-[1-8]{8}$/);assert.equal($('#dice').hidden,false);
console.log('D8, partial draw rejection, static rolls, movement, random casting and code rendering passed');
const dice=window.location.hash;
click('[data-action="save"]');click('[data-action="saved"]');assert.equal($$('.saved-row').length,1);
click('[data-action="close"]');click('[data-action="browse"]');assert.equal($$('.directory button').length,64);
fill('#search','jiàn');assert.ok($('.directory [data-go="53"]'));fill('#search','7');assert.equal($$('.directory button').length,1);
click('.directory button');assert.equal(title(),'An Army');click('#tab-sequences');
assert.equal($$('#sequences table')[2].querySelectorAll('button')[1].dataset.go,'19');
click('[data-action="saved"]');click('[data-open]');assert.equal(window.location.hash,dice);
click('[data-action="saved"]');click('[data-action="delete"]');assert.equal($$('.saved-row').length,0);
click('[data-action="close"]');click('[data-action="guide"]');assert.ok($$('details').length>6);click('[data-action="close"]');
click('[data-action="theme"]');assert.equal(document.documentElement.dataset.theme,'dark');
for(const choice of $$('#language option')){
  $('#language').value=choice.value;$('#language').dispatchEvent(new window.Event('change',{bubbles:true}));
  assert.equal($('#reading').dataset.lang,choice.value);
}
assert.deepEqual(errors,[]);
console.log('Browser-local bookmarks, directory, search, guide, language and theme changes passed');
// A raw roll keeps its face on an order change. A lookup supplies equivalent
// faces instead. Editing either draft must leave the displayed result intact.
click('#by-dice');click('[data-action=reset]');
fill('#lower','1');fill('#upper','1');submit();
assert.equal(title(),'Earth');
click('[value=wing]');
assert.equal($('#lower-name').textContent,'Heaven');
assert.equal($('#lower').value,'1');
assert.equal(title(),'Earth');
submit();assert.equal(title(),'Heaven');assert.equal(window.location.hash,'#d8-wing-11');
click('[data-action=save]');
click('#by-notation');fill('#code','867-877');submit();
click('#by-dice');
const faces=()=>$$('#dice input[inputmode="numeric"]').map(f=>f.value).join('');
assert.equal(faces(),'74784744');
click('[value=binary]');assert.equal(faces(),'24784744');
assert.equal(window.location.hash,'#53.2');
click('[data-action=saved]');
assert.match($('.saved-row').textContent,/D8 · Eighth Wing · 1 1/);
click('[data-open="d8-wing-11"]');
assert.equal($('[name=order]:checked').value,'wing');
assert.equal(faces(),'11');
click('[data-action=reset]');assert.equal(faces(),'');
assert.equal($('#lower-name').textContent,'');
click('[data-action=random]');assert.match(window.location.hash,/^#d8-wing-[1-8]{8}$/);
assert.equal(window.location.hash,'#d8-wing-'+faces());
click('[data-topic=sources]');
assert.doesNotMatch($('#dialog-content').innerHTML,/original hexagram calculator|github\.io/i);
assert.match($('#dialog-content').textContent,/Hacker/);
click('[data-action=close]');
console.log('Trigram numbering, equivalent lookup faces, bookmarks, random casts and credits passed');
for (let n = 1; n <= 64; n++) {
  click('#by-number');click('[data-action="clear-lines"]');fill('#wen', String(n));submit();
  assert.equal($('#reading').hidden,false);assert.equal($$('.bar').length,6);assert.equal(window.location.hash,'#'+n);
  assert.equal($$('#reading article').length,n===1||n===2?7:6);
  assert.equal($$('#derived button[data-go]').length,14);
  assert.equal($$('#structure table').length,3);assert.equal($$('#sequences table').length,3);
  const ids = $$('[id]').map(x=>x.id);assert.equal(ids.length,new Set(ids).size);
}
assert.deepEqual(errors,[]);
console.log('Successfully opened all 64 numbers through the form');
window.close()

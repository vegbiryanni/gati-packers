const {chromium}=require('playwright'),assert=require('assert').strict;
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
const page=await b.newPage({viewport:{width:1260,height:720}});
page.setDefaultTimeout(10000);
const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORT'))errors.push(r.url())});
const L=s=>page.locator(s), wait=n=>page.waitForTimeout(n);
await page.goto(require('node:url').pathToFileURL(__dirname+'/../docs/index.html').href);await page.evaluate(()=>document.fonts.ready);
await page.mouse.move(950,315);await L('.model-hero.painted').waitFor();console.log('webgl hero ok');
await page.click('.toplinks [data-jump=care]');await wait(840);
await page.click('#item-button');await wait(420);await page.click('[data-item-key=fridge]');await page.click('[data-stage="1"]');await wait(500);
await page.click('.rotate-model');await L('.model-view.painted').waitFor();
await page.click('[data-stage="2"]');await wait(470);
await page.click('[data-stage="3"]');await wait(500);
assert.match(await L('.model-view img').getAttribute('src'),/fridge-film/);

await page.click('[data-type=vehicle]');await wait(1200);await page.click('#item-button');await wait(440);await page.click('[data-item-key=bike]');await page.click('[data-stage="2"]');await wait(1180);
await page.click('.dock [data-popup=menu]');await wait(500);await page.click('.list .close');await wait(320);assert(await L('.veil').isHidden());
await page.click('.dock [data-popup=menu]');await wait(520);await page.click('.list [data-jump=scope]');await wait(770);assert(await L('.veil').isHidden());
await page.emulateMedia({reducedMotion:'reduce'});
for(let w of [1366,920,740,651,540,390,320]){
 await page.setViewportSize({width:w,height:810});
 const state=await page.evaluate(async(full)=>{
 const root=document.querySelector('#sg-studio'),q=s=>root.querySelector(s),all=s=>Array.from(root.querySelectorAll(s)),issues=[];
 if(q('.toplinks').scrollWidth>q('.toplinks').clientWidth+1)issues.push('nav');
 if(q('header').scrollWidth>q('header').clientWidth)issues.push('header');
 if(q('.intro').getBoundingClientRect().top<q('.toplinks').getBoundingClientRect().bottom)issues.push('header hits title');
 for(const t of all('[data-type]')){
 t.click();
 if(q("[data-record]:not([hidden])").dataset.record!==t.dataset.type)issues.push("record");
 if(q('[data-service][aria-pressed=true]').dataset.service!==t.dataset.type)issues.push('sync');
 if(all('[data-item-key]').length!==({home:5,office:5,vehicle:2})[t.dataset.type])issues.push('options');
 for(const key of all('[data-item-key]').map(k=>k.dataset.itemKey)){
 q('#item-button').click();q('[data-item-key='+key+']').click();
 if(q('.frames').scrollWidth>q('.frames').clientWidth+1)issues.push('tabs '+key);
 for(const step of all('[data-stage]').filter(b=>!b.hidden)){
 step.click();
 if(q('.care').dataset.item!==key||!q('#sg-caption').textContent)issues.push(key);
 if(['monitor','vase'].includes(key)&&step.dataset.stage==='2'){
  const overlay=q(key==='monitor'?'.item-office .film-wrap':'.item-home .film-wrap');
  if(!getComputedStyle(overlay).clipPath.startsWith('inset(0px'))issues.push(key+' missing film');
 }
 if(full&&!q('.model-view').hidden){try{await q('.model-view img').decode()}catch{issues.push('asset '+q('.model-view img').src)}}
 }
 if(['vase','monitor'].includes(key)&&q('.spin').hidden)issues.push('box');
 }
 }
 return issues;
 },w===1366);
 assert.deepEqual(state,[],String(w));
}
// A restored guide must pick up a change made in another page.
await page.goto(require('node:url').pathToFileURL(__dirname+'/../docs/locations/noida/index.html').href);
for(const theme of ['dark','light']){
 await page.evaluate(value=>{
  localStorage.setItem('gati-theme',value);
  window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
 },theme);
 assert.equal(await L('#sg-studio').getAttribute('data-mode'),theme);
 assert.equal(await L('.mode').getAttribute('aria-pressed'),String(theme==='dark'));
 const panel=()=>L('.guide').evaluate(el=>getComputedStyle(el).backgroundColor);
 const initial=await panel();
 for(const kind of ['office','vehicle','home']){
  await L('[data-service='+kind+']').evaluate(el=>el.click());
  assert.equal(await panel(),initial);
 }
}
if(errors.length)console.log(errors.slice(0,4));assert(!errors.length);
}finally{await b.close()}})()

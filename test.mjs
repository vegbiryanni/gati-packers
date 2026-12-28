import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';

const config = JSON.parse(readFileSync('src/site.json'));
const locations = JSON.parse(readFileSync('src/locations.json'));
const pages = readdirSync('docs', {recursive:true}).filter(file=>file.endsWith('index.html'));
assert.equal(pages.length,locations.length+7);
const titles = new Set();
for (const path of pages) {
  const file=join('docs',path);
  const html=readFileSync(file,'utf8');
  assert.doesNotMatch(html,/Safegati|<form\b|get (a )?quote|{{|undefined|window\.openai/i,path);
  assert.equal((html.match(/<h1>/g)||[]).length,1,path);
  const title=html.match(/<title>(.+)<\/title>/)[1];
  assert(!titles.has(title),title);
  titles.add(title);
  assert.equal(html.includes('noindex'),config.preview,path);
  for(const [channel,scheme] of [['whatsapp','https://wa.me/'],['phone','tel:+']]){
    assert.equal((html.match(new RegExp('data-channel="'+channel+'"','g'))||[]).length,3,path);
    assert.equal(html.includes(scheme),Boolean(config[channel]),path);
  }
  assert.doesNotMatch(html,/Featured route|Preferred route|sg-route|Gurgaon (?:to|→) Hyderabad/i,path);
  if(config.whatsapp){
    const drafts=[...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)];
    assert.equal(drafts.length,html.includes('class="pickup"')?4:3);
    for(const [,href] of drafts){
      const target=new URL(href);
      assert.equal(target.pathname,'/'+config.whatsapp);
      assert.match(target.searchParams.get('text'),/\n\nFrom: (?:____|[A-Za-z ]+)\nTo: ____$/);
    }
  }
  if(config.phone)assert.equal(html.split('href="tel:+'+config.phone+'"').length,4);
  const slides=[...html.matchAll(/<figure class="plate [^"]+" aria-label="(\d+) of (\d+)"/g)];
  assert(slides.length>=11);
  slides.forEach(([,i,n],k)=>{assert.equal(+i,k+1);assert.equal(+n,slides.length)});
  assert.equal((html.match(/assets\/makes\/\w+\.svg/g)||[]).length,16);
  const footer=html.match(/<footer>([\s\S]+?)<\/footer>/)[1];
  assert.equal((footer.match(/locations\/[a-z]+\/index.html/g)||[]).length,locations.length,path);
  assert(footer.includes(config.name),path);
  assert.equal((html.match(/class="art (home|office|vehicle)"/g)||[]).length,3,path);
  for(const [,url] of html.matchAll(/(\.{1,2}\/(?:\.\.\/)*assets\/settings\/[a-z-]+\.webp) \d+w/g)){
    assert(existsSync(join(dirname(file),url)),path+' '+url);
  }
  assert.equal((html.match(/class="zoom"[^>]*><svg/g)||[]).length,(html.match(/class="zoom"/g)||[]).length,path);
  for (const nav of html.matchAll(/<(?:nav class="toplinks"|div class="links")[^>]*>([\s\S]*?)<\/(?:nav|div)>/g)) {
    assert.doesNotMatch(nav[1],/locations|route/i,path);
  }
  assert.match(html,/site\.css\?v=[a-f0-9]{12}"/);
  assert.match(html,/site\.js\?v=[a-f0-9]{12}"/);
  assert.doesNotMatch(html.split('<main>')[0], /photos\/(?:crew|warehouse)/);
  assert.equal((html.match(/data-stage="/g)||[]).length,5);
  assert.match(html, /id="item-button"/);
  assert.equal((html.match(/data-type="/g)||[]).length,3);
  assert.match(html, /data-engine="scene3d.js\?v=[a-f0-9]{12}"/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,path);
  for (const [,url] of html.matchAll(/(?:href|src|data-full|data-wide)="([^"]+)"/g)) {
    if (url.startsWith('#')) assert(ids.includes(url.slice(1)),path+' '+url);
    else if (!/^(https:|tel:)/.test(url)) assert(existsSync(join(dirname(file),url.split('?')[0])),path+' '+url);
  }
  for (const [,target] of html.matchAll(/data-jump="([^"]+)"/g)) assert(ids.includes('sg-'+target),target);
}
console.log('Checked '+pages.length+' pages, navigation targets, contact modes and preview settings.');

assert(existsSync("docs/assets/models/vase-bubbles.webp"));
const scenes = JSON.parse(readFileSync('engine/stages.json'));
for(const [item,sequence] of Object.entries(scenes)){
  for(const step of ['turn',...sequence.split(' ')]){
    const image = readFileSync('docs/assets/models/'+item+'-'+step+'.webp');
    assert.equal(image.toString('ascii',8,12),'WEBP',item+' '+step);
  }
}
console.log('Checked fallback renders for '+Object.keys(scenes).length+' scenes.');

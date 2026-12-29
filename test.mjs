import assert from 'node:assert/strict';
import {existsSync, readFileSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';

import {contact,address,forCity} from './src/directory.mjs';
const config = JSON.parse(readFileSync('src/site.json'));
const locations = JSON.parse(readFileSync('src/locations.json'));
const pages = readdirSync('docs', {recursive:true}).filter(file=>file.endsWith('index.html'));
assert.equal(pages.length,locations.length+7);
const titles = new Set();
for (const path of pages) {
  const file=join('docs',path);
  const html=readFileSync(file,'utf8');
  const city=html.match(/data-city="([^"]*)"/)[1],local=contact(city);
  assert(html.includes(config.name),path);
  for(const file of ['safegati.png','safegati-name.png','safegati-lockup.jpg',local.card,'chat-'+local.whatsapp+'.svg'])assert(html.includes('assets/'+file),file);
  const card=readFileSync(join('docs/assets',local.card),'utf8');
  assert(card.includes('ORG:'+config.name)&&card.includes('VOICE:+'+local.phone)&&card.includes('VOICE:+'+local.whatsapp),local.card);
  for(const n of config.regional[city]?.phones||[])assert(card.includes("VOICE:+"+n)&&html.includes("tel:+"+n),city);
  assert.doesNotMatch(html,/\bGATI Packers|\bGATI\.vcf|photos\/brand\.webp|<form\b|get (a )?quote|{{|undefined|window\.openai/i,path);
  assert.equal((html.match(/<h1>/g)||[]).length,1,path);
  const title=html.match(/<title>(.+)<\/title>/)[1];
  assert(!titles.has(title),title);
  titles.add(title);
  assert.equal(html.includes('noindex'),config.preview,path);
  for(const [channel,scheme] of [['whatsapp','https://wa.me/'],['phone','tel:+']]){
    assert.equal((html.match(new RegExp('data-channel="'+channel+'"','g'))||[]).length,3,path);
    assert.equal(html.includes(scheme),Boolean(local[channel]),path);
  }
  assert.doesNotMatch(html,/Featured route|Preferred route|sg-route|Gurgaon (?:to|→) Hyderabad/i,path);
  if(local.whatsapp){
    const drafts=[...html.matchAll(/href="(https:\/\/wa\.me\/[^"]+)"/g)];
    assert.equal(drafts.length,html.includes('class="pickup"')?4:3);
    for(const [,href] of drafts){
      const target=new URL(href);
      assert.equal(target.pathname,'/'+local.whatsapp);
      assert.match(target.searchParams.get('text'),/\n\nFrom: (?:____|[A-Za-z ]+)\nTo: ____$/);
    }
  }
  if(local.phone)assert.equal(html.split('data-channel="phone" href="tel:+'+local.phone+'"').length,4,path);
  const slides=[...html.matchAll(/<figure class="plate [^"]+" aria-label="(\d+) of (\d+)"/g)];
  assert(slides.length>=11);
  slides.forEach(([,i,n],k)=>{assert.equal(+i,k+1);assert.equal(+n,slides.length)});
  assert.equal((html.match(/assets\/makes\/\w+\.svg/g)||[]).length,16);
  const footer=html.match(/<footer>([\s\S]+?)<\/footer>/)[1];
  assert.equal((footer.match(/locations\/[a-z]+\//g)||[]).length,locations.length,path);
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
  assert.doesNotMatch(html.split('<main>')[0].split('<body>')[1], /photos\/(?:crew|warehouse)/);
  assert.equal((html.match(/data-stage="/g)||[]).length,5);
  assert.match(html, /id="item-button"/);
  assert.equal((html.match(/data-type="/g)||[]).length,3);
  assert.match(html, /data-engine="scene3d.js\?v=[a-f0-9]{12}"/);
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size,ids.length,path);
  for (const [,url] of html.matchAll(/(?:href|src|data-full|data-wide)="([^"]+)"/g)) {
    if (url.startsWith('#')) assert(ids.includes(url.slice(1)),path+' '+url);
    else if (!/^(https:|tel:|mailto:)/.test(url)) assert(existsSync(join(dirname(file),url.split(/[?#]/)[0])),path+' '+url);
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


const base = new URL(config.url);
const map=readFileSync('docs/sitemap.xml','utf8');
const listed=[...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
const offices=JSON.parse(readFileSync('src/offices.json'));
const descriptions=new Set(), canonicals=new Set(), addresses=new Set();
const expected=new Set(pages.map(path=>new URL(path.replaceAll('\\','/').replace(/index\.html$/,''),base).href));
assert.equal(listed.length,config.preview?0:pages.length);
assert.deepEqual(new Set(listed),config.preview?new Set():expected);
for(const path of pages){
  const html=readFileSync(join('docs',path),'utf8');
  const url=new URL(path.replaceAll('\\','/').replace(/index\.html$/,''),base).href;
  assert.equal(html.match(/<link rel="canonical" href="([^"]+)"/)[1],url,path);
  assert.equal(html.match(/property="og:url" content="([^"]+)"/)[1],url,path);
  assert(!canonicals.has(url));canonicals.add(url);
  if(!config.preview)assert.match(html,/name="robots" content="index,follow,/);
  const description=html.match(/name="description" content="([^"]+)"/)[1];
  assert(description.length>50&&!descriptions.has(description),description);
  descriptions.add(description);
  const image=html.match(/property="og:image" content="([^"]+)"/)[1];
  assert(image.startsWith(base.href)&&existsSync(join('docs',image.slice(base.href.length))),image);
  const graph=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph'];
  assert.equal(graph.find(x=>x['@id']===url+'#page').url,url);
  if(url!==base.href)assert.equal(graph.find(x=>x['@type']==='BreadcrumbList').itemListElement.at(-1).item,url);
  const slug=url.slice(base.href.length);
  const locationsOnPage=['contact/','locations/'].includes(slug)?offices:forCity(slug.split('/')[1]||'');
  const branches=graph.filter(x=>['MovingCompany','LocalBusiness'].includes(x['@type']));
  assert.equal(branches.length,locationsOnPage.length,path);
  assert.equal((html.match(/<address>/g)||[]).length,locationsOnPage.length,path);
  for(const o of locationsOnPage){
    const branch=branches.find(x=>x['@id']===base.href+'locations/'+o.areas[0]+'/#office-'+o.id);
    addresses.add(branch['@id']);
    assert.deepEqual(branch.telephone,o.phones.map(n=>'+'+n));
    for(const n of o.phones) assert(html.includes('href="tel:+'+n+'"'));
    for(const m of o.emails) assert(html.includes('href="mailto:'+m+'"'));
    for(const k of ['streetAddress','addressLocality','addressRegion','postalCode']){
      assert.equal(branch.address[k]||"",o[k]);assert(html.split('<body>')[1].includes(o[k]));
    }
    if(o.postalCode)assert.match(o.postalCode,/^[1-9]\d{5}$/);
    assert(html.includes(encodeURIComponent(address(o)+', India')));
  }
  for(const [,href] of html.matchAll(/<a [^>]*href="([^"]+)"/g)){
    if(!href.endsWith('/')||href.startsWith('https:'))continue;
    assert(expected.has(new URL(href,url).href),href);
  }
  assert.doesNotMatch(html,/<a [^>]*href="[^"]*index\.html"/);
  assert.equal((html.match(/<div class="step"><span>\d+<\/span><h3>[^<]+<\/h3><p>[^<]+<\/p>/g)||[]).length,4,path);
  assert.equal((html.match(/<details class="variable"><summary>[^<]+<\/summary><p>[^<]+<\/p>/g)||[]).length,2,path);
  const kind=slug.match(/^services\/(\w+)\//)?.[1]||'home';
  assert(html.includes('id="sg-which">your '+kind+'.'),path);
  assert(html.includes('<article data-record="'+kind+'">'),path);
  if(slug.startsWith('services/'))assert(graph.some(x=>x['@type']==='Service'&&x.url===url));
}
assert.equal(addresses.size,offices.length);
console.log('Checked sitemap, canonical links, descriptions, structured data, initial service content and '+addresses.size+' distinct offices.');

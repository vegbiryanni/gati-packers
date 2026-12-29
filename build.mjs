import {searchFields} from './src/search.mjs';
import contentData from './docs/assets/move-data.js';
import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const version = file => createHash('sha256').update(readFileSync('docs/assets/'+file)).digest('hex').slice(0,12);
const urls = new Set();
const versions = {contentVersion:version('move-data.js'),engineVersion:version('scene3d.js'),cssVersion:version('site.css'),jsVersion:version('site.js'),iconVersion:version('g.svg')};
const truckMark = readFileSync('docs/assets/g.svg','utf8').replace('<svg ', '<svg x="-8" y="2.75" width="39" height="19.5" ');
const read = file => readFileSync('src/'+file,'utf8').trim();
const site = JSON.parse(read('site.json'));
writeFileSync('docs/assets/GATI.vcf', ['BEGIN:VCARD','VERSION:3.0','FN:'+site.name,'N:GATI;;;;','ORG:'+site.name,'TEL;TYPE=WORK,VOICE:+'+site.phone,'END:VCARD',''].join('\r\n'));
const qrFile='chat-'+site.whatsapp+'.svg';
const hasQR=site.whatsapp && existsSync('docs/assets/'+qrFile);
const locations = JSON.parse(read('locations.json'));
const template = read('page.html');
const services = [
  ['home','Home relocation','Your home','Start with a room list','Count large pieces first, then note what needs dismantling. Photograph anything fragile before it is wrapped.','Pack the kettle, chargers and fresh linen together. Mark the box so it comes off the truck first.'],
  ['office','Office relocation','Your office','Start with a floor plan','Mark the destination of every desk and cabinet. Give each workstation an ID and use it on the monitor and cable pouch.','Agree on a shutdown window with IT. Decide which desks need to be operational first.'],
  ['vehicle','Vehicle transport','Your vehicle','Prepare for handover','Share the make, model and condition of your car or bike. Agree on an accessible collection point for the carrier.','Remove loose items, photograph each side and record the odometer reading before handing over the keys.']
];
const ready = site.phone && site.whatsapp;
for (const number of [site.phone,site.whatsapp]){
  if(typeof number!=='string'||(number&&!/^[1-9]\d{7,14}$/.test(number))) throw Error('Use country code and digits only');
}
if(!site.preview && !ready) throw Error('Set both contact numbers before launch');
const displayPhone=site.phone.replace(/^91(\d{5})(\d{5})$/,'91 $1 $2');
const request='Could you share an estimate and availability for this route?\n\nFrom: ____\nTo: ____';
function actions(dialog,kind){
  const move=({office:'an office move',vehicle:'vehicle transport'})[kind]||'a move';
  const draft=encodeURIComponent('Hi GATI, I’m planning '+move+'. '+request);
  const missing=dialog?'aria-disabled="true"':'href="#sg-contact" aria-haspopup="dialog"';
  return read('actions.html')
    .replace('{{whatsappAttrs}}',site.whatsapp?'href="https://wa.me/'+site.whatsapp+'?text='+draft+'" target="_blank" rel="noopener noreferrer"':missing)
    .replace('{{phoneAttrs}}',site.phone?'href="tel:+'+site.phone+'"':missing);
}
function guide(label,heading,first,second,city=""){
  const local=locations.find(([name])=>name===city)?.[5];
  const advice=local?'<p>'+local[1]+' <a class="related" href="../../services/'+local[0]+'/">'+local[2]+' ↗</a></p>':'';
  const pickup=city&&site.whatsapp?'<a class="pickup" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+site.whatsapp+'?text='+encodeURIComponent("Hi GATI, I’m planning a move. "+request.replace("From: ____","From: "+city))+'">Use '+city+' as pickup on WhatsApp ↗</a>':"";
  return '<section class="guide bodypart" id="sg-guide"><div><div class="kicker">'+label+'</div><h2>'+heading+'</h2></div><div><p>'+first+'</p><p>'+second+'</p>'+advice+pickup+'</div></section>';
}
// Render the selected service before JavaScript runs, using the same copy as the picker.
function renderMove(kind,base){
  const {moves,guideCopy,library,labels,selected}=contentData;
  const move=moves[kind], key=selected[kind];
  const [object,note,story]=library[kind][key],stages=Object.keys(story);
  const steps=move.steps.map(([label,copy],i)=>'<div class="step"><span>0'+(i+1)+'</span><h3>'+label+'</h3><p>'+copy+'</p></div>');
  const questions=move.faqs.map(([label,copy])=>'<details class="variable"><summary>'+label+'</summary><p>'+copy+'</p></details>');
  const checklist=guideCopy[kind].map(([label,copy])=>'<div><h3>'+label+'</h3><p>'+copy+'</p></div>');
  return read('moves.html')
    .replace('{{materials}}',read('materials.svg')).replace('{{planning}}',read('planning.html'))
    .replace('{{photos}}',read('photos.html')).replaceAll('{{base}}',base)
    .replace('data-choice="home"','data-choice="'+kind+'"')
    .replace(/data-service="(\w+)" aria-pressed="\w+"/g,(_,k)=>'data-service="'+k+'" aria-pressed="'+(kind===k)+'"')
    .replace(/<div id="sg-(res|biz|car)"(?: hidden)?>/g,(_,id)=>'<div id="sg-'+id+'"'+(id===({home:'res',office:'biz',vehicle:'car'})[kind]?'':' hidden')+'>')
    .replace('your home.</span>','your '+move.label+'.</span>')
    .replace('{{steps}}',steps.join('\n')).replace('{{questions}}',questions.join('\n'))
    .replace('Before your move.', 'Before your '+({home:'home move',office:'office move',vehicle:'vehicle pickup'})[kind]+'.')
    .replace('{{checklist}}',checklist.join('\n'))
    .replace(/data-record="(\w+)"(?: hidden)?/g,(_,k)=>'data-record="'+k+'"'+(kind===k?'':' hidden'))
    .replace('class="care bodypart"','class="care bodypart has-model" data-item="'+key+'"')
    .replace('<div class="model-view"><img alt="">','<div class="model-view"><img loading="lazy" alt="'+object+' · '+labels[stages[0]]+'" src="'+base+'assets/models/'+key+'-'+stages[0]+'.webp?v='+versions.engineVersion+'">')
    .replace('id="sg-object">','id="sg-object">'+object).replace('id="sg-note">','id="sg-note">'+note)
    .replace('class="stage-count">','class="stage-count">Step 1 of '+stages.length)
    .replace('id="sg-caption" aria-live="polite">','id="sg-caption" aria-live="polite">'+story[stages[0]])
    .replace(/<button data-stage="(\d)"[^>]*><\/button>/g,(_,i)=>'<button data-stage="'+i+'" aria-pressed="'+(i==='0')+'"'+(stages[i]?'':' hidden')+'>'+(labels[stages[i]]||'')+'</button>');
}
function page(path,title,heading,intro,content='',city='',kind='home'){
  const base=path?'../'.repeat(path.split('/').length):'./';
  const link=(slug,label)=>'<a href="'+base+slug+'/">'+label+'</a>';
  const cities=[...locations].sort(([a],[b])=>a.localeCompare(b)).map(([name])=>link('locations/'+name.toLowerCase(),name)).join('\n');
  const serviceLinks=services.map(([key,label])=>link('services/'+key,label)).join('\n');

  const tip=locations.find(([name])=>name===city)?.[3];
  const search=searchFields({path,base,city,title,kind,tip});
  if(urls.has(search.canonical))throw Error('Duplicate canonical '+search.canonical);
  urls.add(search.canonical);
  const fields={
    ...site,...versions,request:encodeURIComponent(request),base,heading,intro,kind,city,cities,serviceLinks,guide:content,
    ...search,
    robots:site.preview?'<meta name="robots" content="noindex,nofollow">':'<meta name="robots" content="index,follow,max-image-preview:large">',
    logo:'<a class="logo" aria-label="'+site.name+' home" href="'+base+'"><svg viewBox="-8 0 39 25" aria-hidden="true"><use href="#sg-logo"/></svg><b>GATI</b> <span>Packers and Movers<br>India Pvt Ltd</span></a>',
    mode:read('mode.html'),scene:read('scene.svg').replace('{{truckMark}}',truckMark).replaceAll('{{base}}',base),skyline:read('skyline.svg').replaceAll('{{base}}',base),moves:renderMove(kind,base),
    next:content?'guide':'services',
    nextLabel:path==='locations'?'Browse guides':content?'Read more':'Our services',
    actions:actions(false,kind),dialogActions:actions(true,kind),
    chatCode:hasQR?'<img width="114" height="114" loading="lazy" alt="GATI WhatsApp QR code" src="'+base+'assets/'+qrFile+'">':'',
    chatLabel:hasQR?'<span>Scan to chat on WhatsApp</span>':'',
    contactNumber:site.phone?'+'+displayPhone:'',
    contactActions:actions(false,kind).replace('Connect via Call',site.phone?'+'+displayPhone:'Connect via Call'),
    x:'<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="1.6"/></svg>',
    notice:ready?'On WhatsApp, fill in From and To, then tap send.':'Preview · '+(!site.whatsapp&&!site.phone?'WhatsApp and phone':!site.phone?'Phone':'WhatsApp')+' details pending.'
  };
  const html=template.replace(/{{(\w+)}}/g,(_,key)=>fields[key]);
  mkdirSync('docs/'+path,{recursive:true});
  writeFileSync('docs/'+path+'/index.html',html+'\n');
}
page('','Home, office and vehicle moving','<span class="lead">Your home,</span><br><span class="detail">room by room.</span>','Home shifting, office relocation and vehicle transport, from packing at pickup to checks at delivery.');
const directory = locations.map(([name,state,topic])=>
  '<a href="'+name.toLowerCase()+'/"><span>'+name+', '+state+'</span>'+topic+' ↗</a>'
).join('\n');
page('locations','Locations','Plan a move<br>by location.','Find practical tips for pickup and delivery in your city.',
  '<section class="bodypart directory" id="sg-guide"><h2>Local moving guides</h2><p>Check both PIN codes with the team to confirm availability.</p><div>'+directory+'</div></section>');
for(const [name,state,topic,a,b] of locations){
  page('locations/'+name.toLowerCase(),'Packers and movers in '+name,'Moving in<br>'+name+'?','Plan a home, office or vehicle move in '+name+'. Check dates and pickup access.',guide(name+' · '+state,topic,a,b,name),name);
}
for(const [key,title,lead,topic,a,b] of services){
  page('services/'+key,title,lead+',<br>'+({home:'room by room.',office:'desk by desk.',vehicle:'from A to B.'})[key],({home:'Plan your home move, from packing fragile items to placing furniture at delivery.',office:'Plan your office relocation around work hours, IT shutdowns and desk setup.',vehicle:'Arrange car or bike transport, from the pickup inspection to handover.'})[key],guide(title,topic,a,b),'',key);
}
page('about','About GATI','Meet GATI<br>Packers.','Home and office relocation, plus transport for cars and bikes.',guide('About us',site.name,'A move begins with the things you care about. Walk us through what needs packing, what travels with you and what you want unpacked first.','The service lift at one end and the width of the stairs at the other can change how we pack a wardrobe. Tell us about both addresses when you get in touch.'));
page('contact','Contact GATI','Let’s plan<br>your move.','Choose WhatsApp or a call to discuss your move.',guide('Contact GATI','Where are you moving?','Open WhatsApp and add the pickup and delivery areas to the draft. You can review the message before you send it.','Prefer to talk? Use the call button to discuss your move with the team.'));

const entries=site.preview?[]:[...urls].sort();
writeFileSync("docs/sitemap.xml",[
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries.map(url=>'  <url><loc>'+url+'</loc></url>'),
  '</urlset>',''
].join('\n'));

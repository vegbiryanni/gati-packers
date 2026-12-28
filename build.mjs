import {existsSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
const version = file => createHash('sha256').update(readFileSync('docs/assets/'+file)).digest('hex').slice(0,12);
const versions = {engineVersion:version('scene3d.js'),cssVersion:version('site.css'),jsVersion:version('site.js'),iconVersion:version('g.svg')};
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
  const pickup=city&&site.whatsapp?'<a class="pickup" target="_blank" rel="noopener noreferrer" href="https://wa.me/'+site.whatsapp+'?text='+encodeURIComponent("Hi GATI, I’m planning a move. "+request.replace("From: ____","From: "+city))+'">Use '+city+' as pickup on WhatsApp ↗</a>':"";
  return '<section class="guide bodypart" id="sg-guide"><div><div class="kicker">'+label+'</div><h2>'+heading+'</h2></div><div><p>'+first+'</p><p>'+second+'</p>'+pickup+'</div></section>';
}
function page(path,title,heading,intro,content='',city='',kind='home'){
  const base=path?'../'.repeat(path.split('/').length):'./';
  const link=(slug,label)=>'<a href="'+base+slug+'/index.html">'+label+'</a>';
  const cities=[...locations].sort(([a],[b])=>a.localeCompare(b)).map(([name])=>link('locations/'+name.toLowerCase(),name)).join('\n');
  const serviceLinks=services.map(([key,label])=>link('services/'+key,label)).join('\n');

  const fields={
    ...site,...versions,request:encodeURIComponent(request),base,title,heading,intro,kind,city,cities,serviceLinks,guide:content,
    description:city?'Planning a move in '+city+'? '+intro+' Check route availability and explore home, office and vehicle transport.':title+'. '+intro,
    robots:site.preview?'<meta name="robots" content="noindex,nofollow">':'',
    logo:'<a class="logo" aria-label="'+site.name+' home" href="'+base+'index.html"><svg viewBox="-8 0 39 25" aria-hidden="true"><use href="#sg-logo"/></svg><b>GATI</b> <span>Packers and Movers<br>India Pvt Ltd</span></a>',
    mode:read('mode.html'),scene:read('scene.svg').replace('{{truckMark}}',truckMark).replaceAll('{{base}}',base),skyline:read('skyline.svg').replaceAll('{{base}}',base),moves:read('moves.html').replace('data-choice="home"','data-choice="'+kind+'"')
      .replace('{{materials}}',read('materials.svg'))
      .replace('{{planning}}',read('planning.html'))
      .replace('{{photos}}',read('photos.html')).replaceAll('{{base}}',base),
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
  '<a href="'+name.toLowerCase()+'/index.html"><span>'+name+', '+state+'</span>'+topic+' ↗</a>'
).join('\n');
page('locations','Locations','Plan a move<br>by location.','Find practical tips for pickup and delivery in your city.',
  '<section class="bodypart directory" id="sg-guide"><h2>Local moving guides</h2><p>Check both PIN codes with the team to confirm availability.</p><div>'+directory+'</div></section>');
for(const [name,state,topic,a,b] of locations){
  page('locations/'+name.toLowerCase(),'Packers and movers in '+name,'Moving in<br>'+name+'?','Check pickup access, plan your dates and ask about availability.',guide(name+' · '+state,topic,a,b,name),name);
}
for(const [key,title,lead,topic,a,b] of services){
  page('services/'+key,title,lead+',<br>'+({home:'room by room.',office:'desk by desk.',vehicle:'from A to B.'})[key],topic+'. See how to get ready for moving day.',guide(title,topic,a,b),'',key);
}
page('about','About GATI','Meet GATI<br>Packers.','Home and office relocation, plus transport for cars and bikes.',guide('About us',site.name,'A move begins with the things you care about. Walk us through what needs packing, what travels with you and what you want unpacked first.','The service lift at one end and the width of the stairs at the other can change how we pack a wardrobe. Tell us about both addresses when you get in touch.'));
page('contact','Contact GATI','Let’s plan<br>your move.','Choose WhatsApp or a call to discuss your move.',guide('Contact GATI','Where are you moving?','Open WhatsApp and add the pickup and delivery areas to the draft. You can review the message before you send it.','Prefer to talk? Use the call button to discuss your move with the team.'));

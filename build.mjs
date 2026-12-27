import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read = file => readFileSync('src/'+file,'utf8').trim();
const site = JSON.parse(read('site.json'));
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
function actions(dialog){
  const missing=dialog?'aria-disabled="true"':'href="#sg-contact" aria-haspopup="dialog"';
  return read('actions.html')
    .replace('{{whatsappAttrs}}',site.whatsapp?'href="https://wa.me/'+site.whatsapp+'" target="_blank" rel="noopener noreferrer"':missing)
    .replace('{{phoneAttrs}}',site.phone?'href="tel:+'+site.phone+'"':missing);
}
function guide(label,heading,first,second){
  return '<section class="guide bodypart" id="sg-guide"><div><div class="kicker">'+label+'</div><h2>'+heading+'</h2></div><div><p>'+first+'</p><p>'+second+'</p></div></section>';
}
function page(path,title,heading,intro,content='',city='',kind='home'){
  const base=path?'../'.repeat(path.split('/').length):'./';
  const link=(slug,label)=>'<a href="'+base+slug+'/index.html">'+label+'</a>';
  const cities=locations.map(([name])=>link('locations/'+name.toLowerCase(),name)).join('\n');
  const serviceLinks=services.map(([key,label])=>link('services/'+key,label)).join('\n');
  const directory=path==='locations';
  const fields={
    ...site,base,title,heading,intro,kind,city,cities,serviceLinks,guide:content,
    description:city?'Planning a move in '+city+'? '+intro+' Check route availability and explore home, office and vehicle transport.':title+'. '+intro,
    robots:site.preview?'<meta name="robots" content="noindex,nofollow">':'',
    logo:'<a class="logo" aria-label="Gati home" href="'+base+'index.html"><svg viewBox="-8 0 39 25" aria-hidden="true"><use href="#sg-logo"/></svg>Gati</a>',
    mode:read('mode.html'),scene:read('scene.svg'),moves:read('moves.html'),
    next:directory?'cities':content?'guide':'services',
    nextLabel:directory?'All locations':content?'Read more':'Our services',
    actions:actions(false),dialogActions:actions(true),
    x:'<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4 4L16 16M16 4L4 16" stroke="currentColor" stroke-width="1.6"/></svg>',
    notice:ready?'Have your pickup area, destination and dates handy.':'Preview · '+(!site.whatsapp&&!site.phone?'WhatsApp and phone':!site.phone?'Phone':'WhatsApp')+' details pending.'
  };
  let html=template.replace(/{{(\w+)}}/g,(_,key)=>fields[key]);
  if(directory)html=html.replace(/(<section class="services"[\s\S]+?)(<section class="bodypart directory"[\s\S]+?<\/section>)/,'$2$1');
  mkdirSync('docs/'+path,{recursive:true});
  writeFileSync('docs/'+path+'/index.html',html+'\n');
}
page('','Home, office and vehicle moving','<span class="lead">Your home,</span><br>in good hands.','Packers and movers for homes, offices and vehicles.');
page('locations','Locations','Plan a move<br>by location.','Explore local moving guides and check your route with the team.');
for(const [name,state,topic,a,b] of locations){
  page('locations/'+name.toLowerCase(),'Packers and movers in '+name,'Moving in<br>'+name+'?','Check pickup access, plan your dates and ask about availability.',guide(name+' · '+state,topic,a,b),name);
}
for(const [key,title,lead,topic,a,b] of services){
  page('services/'+key,title,lead+',<br>in good hands.',topic+'. See how to get ready for moving day.',guide(title,topic,a,b),'',key);
}
page('about','About Gati','Meet Gati<br>Packers.','Home and office relocation, plus transport for cars and bikes.',guide('About us',site.name,'A move begins with the things you care about. Walk us through what needs packing, what travels with you and what you want unpacked first.','Moving between cities? We feature the Gurgaon to Hyderabad route. For another journey, share both PIN codes so the team can check availability.'));
page('contact','Contact Gati','Let’s plan<br>your move.','Choose WhatsApp or a call to discuss your move.',guide('Contact Gati','What to have handy','Start with your pickup area, destination and preferred date. For a home or office, mention the floor, lift access and any large items.','For a vehicle, share the make and model and where you can meet the carrier. Confirm availability before making plans.'));

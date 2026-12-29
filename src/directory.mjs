import {readFileSync,writeFileSync} from 'node:fs';
export const offices=JSON.parse(readFileSync('src/offices.json'));
export const site=JSON.parse(readFileSync('src/site.json'));
export const forCity=city=>offices.filter(o=>o.areas.includes(city.toLowerCase()));
export const display=phone=>phone.startsWith("9140")?phone.replace(/^9140(\d{4})(\d{4})$/,"+91 40 $1 $2"):phone.replace(/^91(\d{5})(\d{5})$/,'+91 $1 $2');
export const address=o=>[o.streetAddress,o.addressLocality,...(o.addressLocality===o.addressRegion?[]:[o.addressRegion])].join(', ')+(o.postalCode?' '+o.postalCode:'');
const call=n=>'<a href="tel:+'+n+'">'+display(n)+'</a>';
const mail=m=>'<a href="mailto:'+m+'">'+m+'</a>';
const primary=o=>o?o.phones[0]:site.phone;
export function contact(city){
  const o=forCity(city)[0];
  return {phone:primary(o),whatsapp:o?.whatsapp||site.whatsapp,card:'SafeGati'+(city?'-'+city:'')+'.vcf'};
}
export function saveContact(city){
  const {phone,whatsapp,card}=contact(city);
  const o=forCity(city)[0],name=city?'SafeGati • '+city:site.name;
  const clean=s=>s.replaceAll(',','\\,');
  const phones=new Set([phone,...(o?.phones||[site.alternate]),...(site.regional[city]?.phones||[]),site.phone,whatsapp]);
  const lines=['BEGIN:VCARD','VERSION:3.0','FN:'+name,'N:'+name+';;;;','ORG:'+site.name,
    ...[...phones].filter(Boolean).map(n=>'TEL;TYPE=WORK,VOICE:+'+n),
    ...[...o?.emails||(site.regional[city]?[site.regional[city].email]:[]),site.email].map(m=>'EMAIL;TYPE=WORK:'+m),
    'URL:'+site.url+(city?'locations/'+city.toLowerCase()+'/':'')];
  if(o)lines.push('ADR;TYPE=WORK:;;'+[o.streetAddress,o.addressLocality,o.addressRegion,o.postalCode,'India'].map(clean).join(';'));
  if(whatsapp)lines.push('NOTE:WhatsApp '+display(whatsapp));
  writeFileSync('docs/assets/'+card,[...lines,'END:VCARD',''].map(s=>s.replace(/(.{68,72}\S)(?=.)/g,'$1\r\n ')).join('\r\n'));
}
export function officeMarkup(o,base,city){
  const local=city.toLowerCase()===o.areas[0];
  const title=local?o.label:'<a href="'+base+'locations/'+o.areas[0]+'/#office-'+o.id+'">'+o.label+'&nbsp;↗</a>';
  const maps='https://www.google.com/maps/search/?api=1&amp;query='+encodeURIComponent(address(o)+', India');
  return '<article id="office-'+o.id+'"><h3>'+title+'</h3><address>'+address(o)+'</address>'+
    '<div class="branch-lines">'+o.phones.map(call).join('')+
    (o.emails.length?o.emails:[site.email]).map(mail).join('')+'</div>'+
    '<a class="map-link" target="_blank" rel="noopener noreferrer" href="'+maps+'" aria-label="Find '+o.label+' on Google Maps">View on Google Maps ↗</a></article>';
}
export function directory(path,base,city,listed){
  const all=path==='locations'||path==='contact';
  if(!all&&!listed.length){
    if(!city)return '';
    const region=site.regional[city];
    return '<div class="bodypart regional"><p>For '+city+' pickups, contact SafeGati customer care at '+call(site.phone)+' or '+mail(site.email)+'.</p>'+
      (region?'<p>'+region.label+' · '+region.phones.map(call).join(' or ')+' · '+mail(region.email)+'</p>':'')+'</div>';
  }
  const heading=all?'Offices and warehouse':city==='Delhi'?'Delhi NCR offices':listed.length>1?'Local contacts':'Local office';
  return '<section class="offices bodypart" id="offices"><h2>'+heading+'</h2>'+
    (all?'<p class="hours">Customer care · '+site.hours+' IST</p>':'')+
    '<div class="branch-grid">'+listed.map(o=>officeMarkup(o,base,city)).join('')+'</div></section>';
}
export function contactBar(base){
  return '<div class="help-lines"><div><strong>Customer care · '+site.hours+' IST</strong>'+call(site.phone)+'</div>'+
    '<div><strong>Enquiries</strong>'+call(site.alternate)+'</div><div><strong>Email</strong>'+mail(site.email)+'</div>'+
    '<div><strong>Find a branch</strong><a href="'+base+'contact/#offices">Addresses and numbers ↗</a></div></div>';
}

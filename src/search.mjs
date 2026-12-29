// Keep public identities stable across city guides, contact and service pages.
import {readFileSync} from 'node:fs';
const offices = JSON.parse(readFileSync('src/offices.json'));
const site = JSON.parse(readFileSync('src/site.json'));
const root = new URL(site.url);
if(root.protocol!=='https:' || !root.pathname.endsWith('/') || root.search || root.hash)
  throw Error('Set an HTTPS site URL ending in /');
const absolute = path => new URL(path,root).href;
const officeURL = o => absolute('locations/'+o.slug+'/');
const officeID = o => officeURL(o)+'#office';
const org = absolute('#company');
const address = o => [o.streetAddress,o.addressLocality,o.addressRegion+' '+o.postalCode].join(', ');
const maps = o => 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(address(o)+', India');
const escape = text => text.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const at = slug => address(offices.find(o=>o.slug===slug));
const summary = {
  '':['Home, Office and Vehicle Moving in India','Plan home shifting, office relocation or car and bike transport with GATI. Compare packing options, see moving-day photos and request a route estimate.'],
  'about':['About GATI Packers and Movers','See how GATI plans household moves, office relocations and vehicle transport, from checking building access to matching items at delivery.'],
  'locations':['Moving Guides and Office Addresses','Find GATI addresses in Badshahpur, Rewari and Noida. Browse local moving guides and check pickup access, loading space and delivery arrangements.'],
  'contact':['Contact GATI Packers and Movers','Call GATI at '+site.phone.replace(/^91(\d{5})(\d{5})$/,'+91 $1 $2')+' or send your route on WhatsApp. Find directions to our Badshahpur, Rewari and Noida offices.'],
  'services/home':['Home Shifting and Household Packing','Plan a house move with GATI. List furniture and appliances, see how fragile items are packed and make a room-by-room checklist for delivery.'],
  'services/office':['Office Relocation and IT Equipment Moving','Plan an office move by department. See how to label workstations, protect monitors, arrange building access and coordinate handover with IT.'],
  'services/vehicle':['Car and Bike Transport','Arrange car or bike transport with GATI. Check carrier access, prepare your vehicle for collection and compare its condition at delivery.'],
  'locations/badshahpur':['Packers and Movers in Badshahpur, Gurgaon','Find GATI at '+at('badshahpur')+'. Plan loading access off Sohna Road.'],
  'locations/gurgaon':['Packers and Movers in Gurgaon (Gurugram)','Moving in Gurgaon? Plan service lift slots, tower access and handover times. Get directions to GATI’s Badshahpur office in Sector 49.'],
  'locations/rewari':['Packers and Movers in Rewari','Find GATI at '+at('rewari')+'. Plan a household or office move, a second pickup or vehicle transport.'],
  'locations/noida':['Packers and Movers in Noida','Find GATI at '+at('noida')+'. Plan gate passes, loading bay access and a move for your home, office or vehicle.']
};
function officeMarkup(o,base,local){
  const city = local ? o.label : '<a href="'+base+'locations/'+o.slug+'/">'+o.label+' ↗</a>';
  return '<article><h3>'+city+'</h3><address>'+o.streetAddress+'<br>'+o.addressLocality+', '+o.addressRegion+' '+o.postalCode+
    '</address><a class="map-link" target="_blank" rel="noopener noreferrer" href="'+escape(maps(o))+
    '" aria-label="Find the '+o.label+' address on Google Maps">View on Google Maps ↗</a></article>';
}
function companyOffice(o){
  const {streetAddress,addressLocality,addressRegion,postalCode}=o;
  return {'@type':'MovingCompany','@id':officeID(o),name:site.name,url:officeURL(o),
    parentOrganization:{'@id':org},telephone:'+'+site.phone,
    address:{'@type':'PostalAddress',streetAddress,addressLocality,addressRegion,postalCode,addressCountry:'IN'}};
}
export function searchFields({path,base,city,title,kind,tip}){
  const canonical=absolute(path?path+'/':'');
  const isService=path.startsWith('services/');
  const office = offices.find(o=>o.slug===(city==='Gurgaon'?'badshahpur':city.toLowerCase()));
  const listed = ['locations','contact'].includes(path)?offices:office?[office]:[];
  const [topic,description]=summary[path] || [title,tip.includes(city)?tip:'Moving in '+city+'? '+tip];
  const pageTitle = topic+(path==='about'||path==='contact'?'':path?' | GATI':' | GATI Packers and Movers');
  const image=absolute('assets/photos/'+(isService?{office:'office',vehicle:'carrier',home:'furniture'}[kind]:'van')+'.jpg');
  const crumbs=[['Home','']];
  if(city)crumbs.push(['Locations','locations/']);
  if(path)crumbs.push([city||({about:'About GATI',locations:'Locations',contact:'Contact'}[path]||title),path+'/']);
  const breadcrumbs=path?'<nav class="crumbs" aria-label="Breadcrumb">'+crumbs.map(([name,slug],i)=>
    i===crumbs.length-1?'<span aria-current="page">'+name+'</span>':'<a href="'+base+slug+'">'+name+'</a>').join('<i aria-hidden="true">/</i>')+'</nav>':'';
  const officeSection=listed.length?'<section class="offices bodypart" id="offices"><h2>'+
    (office?'Local office':'GATI offices')+'</h2><div>'+listed.map(o=>officeMarkup(o,base,city.toLowerCase()===o.slug)).join('')+
    '</div></section>':'';
  const page={'@type':path==='contact'?'ContactPage':path==='about'?'AboutPage':path==='locations'?'CollectionPage':'WebPage',
    '@id':canonical+'#page',url:canonical,name:pageTitle,description,inLanguage:'en-IN',isPartOf:{'@id':absolute('#site')}};
  const graph=[{'@type':'Organization','@id':org,name:site.name,url:root.href,logo:absolute('assets/g.svg'),telephone:'+'+site.phone},
    {'@type':'WebSite','@id':absolute('#site'),url:root.href,name:site.name,publisher:{'@id':org}},page,...listed.map(companyOffice)];
  if(path){
    page.breadcrumb={'@id':canonical+'#breadcrumbs'};
    graph.push({'@type':'BreadcrumbList','@id':page.breadcrumb['@id'],itemListElement:crumbs.map(([name,slug],i)=>
      ({'@type':'ListItem',position:i+1,name,item:absolute(slug)}))});
  }
  if(isService){
    page.mainEntity={'@id':canonical+'#service'};
    graph.push({'@type':'Service','@id':page.mainEntity['@id'],name:topic,serviceType:title,description,url:canonical,provider:{'@id':org}});
  }else if(office)page.about={'@id':officeID(office)};
  else if(listed.length)page.mentions=listed.map(o=>({'@id':officeID(o)}));
  else page.about={'@id':org};
  const metadata=[
    '<link rel="canonical" href="'+canonical+'">',
    '<link rel="sitemap" type="application/xml" href="'+absolute('sitemap.xml')+'">',
    ...Object.entries({type:'website',locale:'en_IN',site_name:site.name,title:pageTitle,description,url:canonical,image}).map(
      ([key,value])=>'<meta property="og:'+key+'" content="'+escape(value)+'">'),
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
  return {canonical,title:escape(pageTitle),description:escape(description),metadata,breadcrumbs,officeSection};
}

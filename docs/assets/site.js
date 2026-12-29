(()=>{
const root=document.getElementById("sg-studio");
const q=selector=>root.querySelector(selector);
const page=q(".window"),dock=q(".dock"),veil=q(".veil"),chat=q(".chatbox"),mode=q(".mode");
const messageTail=decodeURIComponent(root.dataset.request);
const {moves,library,guideCopy,labels,selected}=gatiContent;
// Local downloads use explicit filenames. Published pages link to the canonical directories.
if(location.protocol==="file:"){
  for(const link of root.querySelectorAll('a[href$="/"],a[href*="/#"]')){
    if(link.protocol==="file:")link.pathname+="index.html";
  }
}
const services=q(".services"),menu=q(".list"),track=q(".track"),mini=q(".mini"),process=q("#sg-process");
// Warm the other choices only once the picker is near the viewport.
if("IntersectionObserver" in window && !navigator.connection?.saveData){
 const warmScenes=new IntersectionObserver(entries=>{
   if(!entries[0].isIntersecting)return;
   warmScenes.disconnect();
   services.querySelectorAll(".vignette img").forEach(img=>{
     if(!img.offsetWidth)img.fetchPriority="low";
     img.loading="eager";
   });
 },{rootMargin:"180px"});
 warmScenes.observe(services);
}
const skyline=q("svg.skyline"),van=q(".street-truck");
const steps=[...process.querySelectorAll(".step")];
const choices=[...services.querySelectorAll("[data-service]")];
const frames=[...root.querySelectorAll("[data-stage]")];
const care=q("#sg-care"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
let opener=null,stage=0,kind="home",intent=false,active=-1,animFrame=0;
const parcel=q(".parcel"),spin=q(".spin");
// Each step pairs a customer-facing explanation with the matching scene.
const trigger=q("#item-button"), options=q("#item-list"), viewport=q(".model-view");
function togglePicker(on){
 trigger.setAttribute("aria-expanded",String(on));
 options.inert=!on;
 options.classList.toggle("expanded",on);
 if(on){
  options.querySelector('[aria-pressed=true]').focus({preventScroll:true});
  const room=window.innerHeight-trigger.getBoundingClientRect().bottom;
  options.classList.toggle("above",room<options.offsetHeight+80&&trigger.getBoundingClientRect().top>options.offsetHeight+14);
 }
}
function fillPicker(){
 root.querySelectorAll("[data-type]").forEach(el=>el.setAttribute("aria-pressed",String(el.dataset.type===kind)));
 options.replaceChildren();
 for(const [key,[title]] of Object.entries(library[kind])){
  const b=document.createElement("button");
  b.type="button";b.textContent=title;b.dataset.itemKey=key;
  b.setAttribute("aria-pressed",String(selected[kind]===key));
  b.onclick=()=>{selected[kind]=key;togglePicker(false);trigger.focus({preventScroll:true});fillPicker();setFrame(0)};
  options.append(b);
 }
 root.querySelectorAll("[data-record]").forEach(el=>el.hidden=el.dataset.record!==kind);
 const notes=q(".plan-points");
 notes.replaceChildren();
 for(const [title,copy] of guideCopy[kind]){
  const section=document.createElement("div"), h=document.createElement("h3"), p=document.createElement("p");
  h.textContent=title;p.textContent=copy;section.append(h,p);notes.append(section);
 }
 q("#plan-title").textContent="Before your "+({home:"home move",office:"office move",vehicle:"vehicle pickup"})[kind]+".";
}
q(".print-plan").onclick=()=>window.print();
trigger.onclick=()=>togglePicker(options.inert);
q(".picker").addEventListener("keydown",e=>{
 if(e.key==="Escape"&&!options.inert){togglePicker(false);trigger.focus();e.preventDefault()}
 if(e.key==="ArrowDown"||e.key==="ArrowUp"){
  e.preventDefault();
  if(options.inert)return togglePicker(true);
  const buttons=Array.from(options.children);
  buttons[(buttons.indexOf(document.activeElement)+(e.key==="ArrowUp"?-1:1)+buttons.length)%buttons.length].focus();
 }
});
for(const type of ["focusin","pointerdown"])document.addEventListener(type,e=>{
 if(!options.inert&&!e.target.closest(".picker"))togglePicker(false)
});
// Project rows onto the front of a surface of revolution. Compress each
// bubble near the silhouette and curve each row with the viewing angle.
let showingLabel=false;
function faceLabel(show){
  showingLabel=show;
  const dest=kind==="office"?"Desk 12":"Living room";
  if(show)parcel.style.setProperty("--angle","-188deg");
  else parcel.style.removeProperty("--angle");
  q(".labeltag span").textContent=dest;
  q(".spin span").textContent=show?"Turn back ↺":"View label ↻";
  spin.setAttribute("aria-label",show?"Label reads "+dest+". Turn box back":"Rotate box to view destination label");
}
spin.addEventListener("click",()=>faceLabel(!showingLabel));

// Recheck HTML on navigation without changing the canonical URLs or asset caching.
if(location.protocol!=="file:" && window.isSecureContext && "serviceWorker" in navigator){
  const worker=new URL(root.dataset.assets+"../sw.js",document.baseURI);
  navigator.serviceWorker.register(worker).catch(error=>console.warn("Page revalidation unavailable",error));
}
// A worker prepares WebGL and compiles materials while the page stays interactive.
// Offline copies and older browsers use the same renderer on the main thread.
let engine,viewId=0,frameHandle,pendingFrame,rendering=false;
const hero=q(".model-hero"), assetBase=root.dataset.assets;
const saver=navigator.connection?.saveData||/2g/.test(navigator.connection?.effectiveType||"");
const idle=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:650}):setTimeout(fn,65);
const near=(el,fn,margin=1000)=>{
 const obs=new IntersectionObserver(rows=>{
  if(rows.some(row=>row.isIntersecting)){obs.disconnect();fn()}
 },{rootMargin:margin+"px 0px"});
 obs.observe(el);
};
if(!saver)near(process,()=>mini.querySelector("image").setAttribute("href",assetBase+"safegati.png"),700);
function mainRenderer(){
 return new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  script.src=assetBase+root.dataset.engine;
  script.onload=()=>{
   let current,render;
   resolve(async data=>{
    await window.safeGatiReady;
    if(current!==data.key){
     render=window.gatiDraw(data.key,data.width,data.height);current=data.key;
    }
    return render(data.t,data.turn);
   });
  };
  script.onerror=reject;document.head.append(script);
 });
}
function loadEngine(){
 if(engine)return engine;
 if(location.protocol!=="file:"&&window.Worker&&window.OffscreenCanvas&&window.createImageBitmap){
  try{
   const worker=new Worker(assetBase+root.dataset.engine);
   let broken=false,fail;
   worker.onerror=()=>{broken=true;fail?.(Error("Renderer unavailable"))};
   return engine=Promise.resolve(async data=>{
    try{
     if(broken)throw Error("Worker stopped");
     return await new Promise((resolve,reject)=>{
      fail=reject;
      worker.onmessage=e=>e.data.error?reject(Error(e.data.error)):resolve(e.data.bitmap);
      worker.postMessage(data);
     });
    }catch{
     worker.terminate();
     engine=mainRenderer();
     return (await engine)(data);
    }
   });
  }catch{}
 }
 return engine=mainRenderer();
}
// Keep only the newest pointer position while a frame is rendering.
async function requestFrame(job){
 if(rendering){pendingFrame=job;return}
 rendering=true;
 const {target,key,id,turn,animate,start,warm}=job;
 const canvas=target.querySelector("canvas");
 try{
  const render=await loadEngine();
  if(id!==viewId)return;
  const progress=animate?(start?Math.min(1,(performance.now()-start)/680):0):1;
  const source=await render({key,width:canvas.width,height:canvas.height,t:progress*progress*(3-2*progress),turn});
  if(!warm&&id===viewId&&target.dataset.key===key){
   const ctx=canvas.getContext("2d");
   ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0);
   target.classList.remove("primed");target.classList.add("painted");
   if(progress<1){
    job.start||=performance.now();
    frameHandle=requestAnimationFrame(()=>{if(id===viewId)requestFrame(job)});
   }
  }
  source.close?.();
 }catch{
  if(!warm){root.dataset.flat="1";target.classList.remove("painted");q(".rotate-model").hidden=stage!==0}
 }finally{
  rendering=false;
  if(pendingFrame){
   const latest=pendingFrame;pendingFrame=null;
   if(latest.id===viewId)requestFrame(latest);
  }
 }
}
function playModel(target,key,animate,turn=0){
 cancelAnimationFrame(frameHandle);
 requestFrame({target,key,id:++viewId,turn,animate});
}
function warmModel(target){
 if(saver||reduce.matches||root.dataset.flat)return;
 const id=viewId;
 idle(()=>{
  if(id===viewId&&!rendering&&!target.hidden&&!target.classList.contains('painted')){
   requestFrame({target,key:target.dataset.key,id,turn:0,warm:true});
  }
 });
}
const prepared=new Map();
function prepareImage(url){
 if(saver||prepared.has(url))return;
 const img=new Image();img.decoding="async";img.fetchPriority="low";img.src=url;
 prepared.set(url,img);
 if(prepared.size>12)prepared.delete(prepared.keys().next().value);
 img.decode().catch(()=>prepared.delete(url));
}
const stageURL=(key,step)=>assetBase+"models/"+key+"-"+step+".webp?v="+root.dataset.engine.split("?v=")[1];
function ahead(key,names,index){
 for(const step of names.slice(index+1,index+3))prepareImage(stageURL(key,step));
}
function prepareItem(key){
 const states=library[kind][key]?.[2];
 if(states)ahead(key,Object.keys(states),-1);
 if(key==="vase")loadBubbles();
}
function loadBubbles(){
 const mask=q("image.bubbles");
 if(!mask.hasAttribute("href"))mask.setAttribute("href",assetBase+"models/vase-bubbles"+(innerWidth<650?"-small":"")+".webp");
}
// Display a pre-rendered reverse angle while the GPU starts up. The real
// renderer takes over as soon as the same view is ready.
function turnPreview(target,angle){
 if(!angle){
  target.classList.remove("painted","primed");
  return;
 }
 const [model,step,sequence]=target.dataset.key.split(":");
 if(sequence.split(",")[0]!==step)return;
 const url=stageURL(model,"turn"),ticket=viewId;
 const image=prepared.get(url)||new Image();
 const display=()=>{
  if(ticket!==viewId||target.classList.contains("painted")||!image.naturalWidth)return;
  const canvas=target.querySelector("canvas"),ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  target.classList.add("primed");
 };
 if(!image.src)image.src=url;
 if(image.complete)display();
 else image.decode().then(display).catch(()=>{});
}
function tilt(target){
 let pending=0;
 target.addEventListener("pointermove",e=>{
  if(reduce.matches||e.pointerType==="touch"||!target.dataset.key)return;
  const rect=target.getBoundingClientRect();
  const turn=((e.clientX-rect.left)/rect.width-.5)*(target===hero ? .24 : .38);
  cancelAnimationFrame(pending);
  pending=requestAnimationFrame(()=>playModel(target,target.dataset.key,false,turn));
 });
 target.addEventListener("pointerleave",e=>{
  if(e.pointerType==="touch")return;
  cancelAnimationFrame(pending);
  if(target.classList.contains("painted"))playModel(target,target.dataset.key,false);
 });
}
tilt(hero);
hero.addEventListener("pointerup",e=>{
 if(e.pointerType==="touch"&&!reduce.matches){
  const angle=hero.classList.toggle("turned")?-.36:0;
  playModel(hero,hero.dataset.key,false,angle);turnPreview(hero,angle);
 }
});
const afterHero=()=>{
 if(window.scrollY<innerHeight)warmModel(hero);
 if(navigator.maxTouchPoints&&!reduce.matches)prepareImage(stageURL("hero","turn"));
};
hero.querySelector("img").decode().catch(()=>{}).then(afterHero);
near(viewport,()=>{if(!viewport.hidden)warmModel(viewport)},650);
for(const event of ["pointerover","focusin"])options.addEventListener(event,e=>{
 const item=e.target.closest("[data-item-key]");
 if(item)prepareItem(item.dataset.itemKey);
});
for(const el of root.querySelectorAll("[data-service],[data-type]")){
 el.addEventListener("pointerenter",()=>{
  const group=el.dataset.service||el.dataset.type,k=selected[group];
  if(library[group][k][2])ahead(k,Object.keys(library[group][k][2]),-1);
 });
}
let lastModel="",reveal,previousLayer;
function clearReveal(){
 reveal?.cancel();
 viewport.querySelector("img").style.removeProperty("visibility");
 previousLayer?.remove();
 previousLayer=null;
}
function revealCover(still,prior,step,id){
 // The same baked views also work without WebGL. Decode both before the wipe.
 const bottom=prior;
 bottom.alt="";bottom.setAttribute("aria-hidden","true");
 previousLayer=bottom;
 still.after(bottom);
 still.style.visibility="hidden";
 const reset=()=>{if(previousLayer===bottom)still.style.removeProperty("visibility")};
 Promise.all([still.decode(),bottom.decode()]).then(()=>{
  reset();
  if(id!==viewId||reduce.matches){bottom.remove();return}
  const scooter=care.dataset.item==="bike";
  const timing={duration:scooter?590:step==="film"?440:365,easing:"cubic-bezier(.3,.08,.29,1)",fill:"both"};
  // Reveal the tyres, body and handlebars in order. Crop both layers along
  // the same edge so a previous silhouette never shows through the new one.
  const edge=step==="bubble"?[[0,0],[100,100]]:scooter?
    [[100,100],[72,74],[54,42],[37,40],[0,0]]:[[100,100],[0,0]];
  const cuts=out=>edge.map(([a,b])=>{
   const line=step==="bubble"?a+"% 0%,"+b+"% 100%":"0% "+a+"%,100% "+b+"%";
   const side=step==="bubble"?(out?"100% 100%,100% 0%":"0% 100%,0% 0%"):(out?"100% 0%,0% 0%":"100% 100%,0% 100%");
   return {clipPath:"polygon("+line+","+side+")"};
  });
  const old=bottom.animate(cuts(true),timing);
  reveal=still.animate(cuts(false),timing);
  reveal.onfinish=()=>{bottom.remove();old.cancel();if(previousLayer===bottom)clearReveal()};
 }).catch(()=>{reset();bottom.remove()});
}
function setFrame(n){
 clearReveal();
 const key=selected[kind], [title,note,description]=library[kind][key];
 const names=description?Object.keys(description):[];
 const story=description?names.map(s=>[labels[s],description[s]]):moves[kind].stages;
 stage=Number.isInteger(n)&&n>=0&&n<story.length?n:0;
 const step=names[stage],isModel=Boolean(description);
 if(key==="vase")loadBubbles();
 care.dataset.item=key;
 care.dataset.frame=String(stage);
 care.classList.toggle("has-model",isModel);
 viewport.hidden=!isModel;
 q("#sg-object").textContent=title;
 q("#sg-note").textContent=note;
 q(".stage-count").textContent="Step "+(stage+1)+" of "+story.length;
 q(".step-next").textContent=stage===story.length-1?"Start again ↺":"Next step →";
 spin.hidden=isModel||stage!==3;

 faceLabel(false);
 frames.forEach((b,i)=>{
  b.hidden=!story[i];b.textContent=story[i]?.[0]??"";
  b.setAttribute("aria-pressed",String(i===stage));
 });
 q("#sg-caption").textContent=story[stage][1];
 ++viewId;
 if(isModel){
  const code=[key,step,names.join(",")].join(":");
  viewport.dataset.key=code;
  viewport.classList.remove("turned");
  q(".rotate-model").textContent="Turn view ↻";
  q(".rotate-model").hidden=!!root.dataset.flat&&stage!==0;
  viewport.classList.remove("painted","primed");
  const still=viewport.querySelector("img"), prior=still.cloneNode();
  still.alt=title+" · "+labels[step];
  still.src=stageURL(key,step);
  if(stage===0)prepareImage(stageURL(key,"turn"));
  idle(()=>{if(viewport.dataset.key===code)ahead(key,names,stage)});
  if(!reduce.matches&&lastModel!==code&&lastModel&&care.getBoundingClientRect().bottom>0&&care.getBoundingClientRect().top<innerHeight){
   if(["sheet","bubble","film"].includes(step)&&prior.src&&lastModel.startsWith(key+":"+names[stage-1]+":"))revealCover(still,prior,step,viewId);
   else if(["load","ramp","parts"].includes(step))playModel(viewport,code,true);
   else viewport.animate([{opacity:.35},{opacity:1}],{duration:320});
  }
  if(care.getBoundingClientRect().top<innerHeight&&care.getBoundingClientRect().bottom>0&&!['load','ramp','parts'].includes(step))warmModel(viewport);
  lastModel=code;
 }
}
q(".step-next").onclick=()=>setFrame(stage+1);
q(".rotate-model").onclick=()=>{
 clearReveal();
 const angle=viewport.classList.toggle("turned")?-.51:0;
 q(".rotate-model").textContent=angle?"Front view ↺":"Turn view ↻";
 playModel(viewport,viewport.dataset.key,false,angle);
 turnPreview(viewport,angle);
};
function selectMove(next,explicit=true,frame=0){
  if(!Object.hasOwn(moves,next))next="home";
  const changed=next!==kind;
  kind=next;intent=explicit;
  const m=moves[kind];
  services.dataset.choice=root.dataset.kind=kind;
  choices.forEach(b=>{
    const selected=b.dataset.service===kind;
    b.setAttribute("aria-pressed",String(selected));
    b.nextElementSibling.hidden=!selected;
  });
  if(q(".lead")){
    q(".lead").textContent="Your "+m.label+",";
    q(".detail").textContent=m.detail;
  }
  q("#sg-which").textContent="your "+m.label+".";
  steps.forEach((row,i)=>{
    row.querySelector("h3").textContent=m.steps[i][0];
    row.querySelector("p").textContent=m.steps[i][1];
  });
  if(changed&&!reduce.matches){
    q(".itinerary").animate([{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"});
  }
  togglePicker(false);fillPicker();setFrame(frame);
  root.querySelectorAll(".faq .variable").forEach((f,i)=>{
    if(changed)f.open=false;
    f.querySelector("summary").textContent=m.faqs[i][0];
    f.querySelector("p").textContent=m.faqs[i][1];
  });
  if(changed)q("#sg-status").textContent="Showing "+m.label+" moving steps, care guide and FAQs.";
  updateLinks();
  if(galleryReady)setGallery();
  queueTruck();
}
function setMode(dark){
  root.dataset.mode=dark?"dark":"light";
  mode.setAttribute("aria-pressed",String(dark));
}

function syncTheme(){
  let saved;
  try { saved=localStorage.getItem("gati-theme") } catch { saved=root.dataset.mode }
  const dark=saved==="dark";
  if(dark!==(root.dataset.mode==="dark"))delete root.dataset.skyMotion;
  setMode(dark);
}
let galleryReady=false;
syncTheme();
window.addEventListener("pageshow",syncTheme);
window.addEventListener("storage",event=>{
  if(event.key==="gati-theme"||event.key===null)syncTheme();
});
selectMove(root.dataset.kind,root.dataset.kind!=="home");
mode.addEventListener("click",()=>{
  root.dataset.skyMotion="";
  setMode(root.dataset.mode!=="dark");
  try { localStorage.setItem("gati-theme",root.dataset.mode) } catch {}
});
function queueTruck(){
  if(!animFrame)animFrame=requestAnimationFrame(moveTruck);
}
function moveTruck(){
  animFrame=0;
  syncDock();
  const y=window.innerHeight*.52-process.getBoundingClientRect().top;
  const street=skyline.getBoundingClientRect();
  const travel=Math.max(1,Math.min(window.innerHeight,document.documentElement.scrollHeight-window.scrollY-street.top));
  const progress=reduce.matches ? .5 : Math.min(1,Math.max(0,(window.innerHeight-street.top)/travel));
  const visibleWidth=1200*skyline.parentElement.clientWidth/street.width;
  const x=495+(progress-.5)*(visibleWidth-260);
  van.setAttribute("transform","translate("+x+" 0)");
  const h=track.offsetHeight;
  if(!h)return;
  // Match the road centreline x = 50 + 23 sin(7.9t - 1.7) and scale its tangent to the track.
  const margin=Math.min(.24,(mini.clientHeight*.6+6)/h);
  const pos=reduce.matches ? .5 : Math.min(1-margin,Math.max(margin,y/h));
  const angle=pos*7.9-1.7;
  const lean=-Math.atan(.23*7.9*Math.cos(angle)*track.clientWidth/h);
  const index=reduce.matches?-1:Math.max(0,steps.filter(row=>y>=row.offsetTop).length-1);
  if(index!==active){
    steps.forEach((row,i)=>row.classList.toggle("current",i===index));
    active=index;
  }
  mini.style.top=100*pos+"%";
  mini.style.setProperty("--curve",(50+23*Math.sin(angle))+"%");
  mini.style.setProperty("--lean",lean+"rad");
}
const observe=new ResizeObserver(queueTruck);
[track,page,services,q(".cover"),skyline].forEach(el=>observe.observe(el));
reduce.addEventListener("change",queueTruck);

function syncDock(){
  dock.inert=!veil.hidden||q(".cover").getBoundingClientRect().bottom>9||q(".end").getBoundingClientRect().top<window.innerHeight-90;
}
window.addEventListener("scroll",queueTruck,{passive:true});
window.addEventListener("resize",queueTruck);
window.addEventListener("pageshow",queueTruck);

function updateLinks(){
  if(!root.dataset.whatsapp)return;
  const greeting=intent?moves[kind].message:"Hi SafeGati, I’m planning a move";
  const text=greeting+". "+messageTail;
  for(const link of root.querySelectorAll('[data-channel="whatsapp"]')){
    link.href="https://wa.me/"+root.dataset.whatsapp+"?text="+encodeURIComponent(text);
  }
}
let exitTimer;
function open(view,button){
 clearTimeout(exitTimer);
 if(veil.hidden)opener=button;
 const isMenu=view==="menu";
 veil.classList.remove("leaving");
 veil.dataset.view=view;
 menu.hidden=!isMenu;
 chat.hidden=isMenu;
 veil.hidden=false;
 document.body.classList.add("paused");
 page.inert=true;dock.inert=true;
 dock.classList.toggle("folding",isMenu);
 q(".box:not([hidden]) .close").focus({preventScroll:true});
}
function close(after){
 clearTimeout(exitTimer);
 const finish=()=>{
  document.body.classList.remove("paused");
  veil.hidden=true;chat.hidden=true;menu.hidden=true;page.inert=false;
  dock.classList.remove("folding");
  syncDock();
  if(opener)opener.focus({preventScroll:true});
   if(after)after();
 };
 if(reduce.matches||menu.hidden||!veil.getAnimations)return finish();
 if(veil.classList.contains("leaving"))return finish();
 veil.classList.add("leaving");
 // Reverse from the current frame, even if the visitor closes mid-expansion.
 for(const animation of veil.getAnimations({subtree:true})){
   const end=animation.effect.getComputedTiming().endTime;
   if(end>0&&Number.isFinite(end))animation.playbackRate=-end/230;
 }
 exitTimer=setTimeout(finish,245);
}
// Prepare the current spread and its neighbours. Reserve originals for the viewer.
const album=q(".album"), collection=[...album.querySelectorAll(".plate")];
const spreads={home:[1,2,3,4,5,7,10],office:[6,1,3,2,7,10],vehicle:[0,9,8,10]};
let plates=[],photo=0,activeGroup,visibleAlbum=false;
const wrap=(n,len)=>(n%len+len)%len;
function warmPhoto(index){
 const plate=plates[wrap(index,plates.length)];
 for(const img of plate.querySelectorAll("img")){
  if(!img.dataset.small)img.dataset.small=img.getAttribute("src");
  const source=!saver&&window.innerWidth>640?img.dataset.wide:img.dataset.small;
  if(img.getAttribute("src")!==source)img.src=source;
  img.fetchPriority=index===photo?"auto":"low";
  img.loading="eager";img.decode().catch(()=>{});
 }
}
function adjacent(){
 if(saver)return;
 warmPhoto(photo+1);
 if(visibleAlbum)warmPhoto(photo-1);
}
function showPhoto(index,animate=true){
 photo=wrap(index,plates.length);
 const plate=plates[photo];
 warmPhoto(photo);
 collection.forEach(el=>el.hidden=el!==plate);
 album.querySelector(".paging span").innerHTML="<strong>"+String(photo+1).padStart(2,"0")+"</strong> / "+String(plates.length).padStart(2,"0");
 if(!reduce.matches&&animate)plate.querySelector(".film").animate([{opacity:.7},{opacity:1}],{duration:170});
 idle(adjacent);
}
function swipe(area,move){
 let start;
 area.addEventListener("touchstart",e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 area.addEventListener("touchend",e=>{
  if(!start)return;
  const end=e.changedTouches[0],dx=end.clientX-start.clientX;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-start.clientY))move(dx<0?1:-1);
  start=null;
 },{passive:true});
}
function arrows(area,move){
 area.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();move(e.key==="ArrowLeft"?-1:1)}
 });
}
const viewer=q(".viewer"),large=q(".enlarged img");
let imageIndex=0,images=[],revision=0,origin;
function displayFull(index){
 const ticket=++revision;
 imageIndex=wrap(index,images.length);
 const img=images[imageIndex],full=new Image();
 large.alt=img.alt;large.src=img.currentSrc||img.src;
 viewer.querySelector("span").textContent=(imageIndex+1)+" / "+images.length+"  ·  "+img.closest("figure").querySelector("h3").textContent;
 full.src=img.dataset.full;
 full.decode().then(()=>{if(revision===ticket)large.src=full.src}).catch(()=>{});
 const next=images[wrap(imageIndex+1,images.length)];
 prepareImage(next.getAttribute("src"));
}
viewer.addEventListener("close",()=>{
 revision++;large.removeAttribute("src");origin?.focus({preventScroll:true});
});
viewer.addEventListener("click",e=>{
 const dir=e.target.closest("[data-browse]");
 if(dir)displayFull(imageIndex+Number(dir.dataset.browse));
 else if(e.target===viewer||e.target.closest("[data-dismiss]")||e.target.matches(".enlarged"))viewer.close();
});
swipe(q(".enlarged"),dir=>displayFull(imageIndex+dir));
arrows(viewer,dir=>displayFull(imageIndex+dir));
album.addEventListener("click",event=>{
 const arrow=event.target.closest("[data-turn]"),button=event.target.closest(".zoom");
 if(arrow)showPhoto(photo+Number(arrow.dataset.turn));
 if(button){
  origin=button;
  images=plates.flatMap(el=>[...el.querySelectorAll("img")]);
  displayFull(images.indexOf(button.querySelector("img")));viewer.showModal();
 }
});
arrows(album,dir=>showPhoto(photo+dir));
swipe(album,dir=>showPhoto(photo+dir));
near(album,()=>{visibleAlbum=true;adjacent()},1400);
window.matchMedia("(min-width:641px)").addEventListener("change",()=>{warmPhoto(photo);adjacent()});

// Three copies allow native touch scrolling across the seam in either direction.
const strip=q(".makes"),rail=q(".rail"),belt=q("#makes-track"),pause=q(".autoplay");
let paused=reduce.matches,over=false,touching=false,onscreen=false,until=0,tick=0,offset=0,lastTick=0;
function loopWidth(){return belt.getBoundingClientRect().width/3}
function toggleMotion(){
 pause.setAttribute("aria-label",paused?"Play slideshow":"Pause slideshow");
 pause.querySelector("path").setAttribute("d",paused?"M6 4 19 12 6 20Z":"M8 5v14M16 5v14");
 cancelAnimationFrame(tick);lastTick=0;
 if(!paused&&onscreen&&!strip.hidden&&!document.hidden&&!touching&&!over&&!rail.matches(":focus-visible"))tick=requestAnimationFrame(drift);
}
function drift(now){
 const width=loopWidth();
 if(width&&lastTick&&now>until){
  offset+=Math.min(60,now-lastTick)*.028;
  if(offset>=width*2)offset-=width;
  rail.scrollLeft=offset;
 }
 lastTick=now;tick=requestAnimationFrame(drift);
}
function manual(){
 until=performance.now()+2700;
 offset=rail.scrollLeft;
}
function slide(dir){
 const cycle=loopWidth();
 if(!cycle)return;
 manual();
 const step=cycle/8;
 const left=cycle+wrap(Math.round(offset/step)+dir,8)*step;
 const target=left-offset>cycle/2?left-cycle:left-offset< -cycle/2?left+cycle:left;
 rail.scrollTo({left:target,behavior:reduce.matches?"instant":"smooth"});
}
rail.addEventListener("scroll",()=>{
 const cycle=loopWidth();
 if(!cycle)return;
 if(Math.abs(rail.scrollLeft-offset)>1)manual();
 if(rail.scrollLeft<=1||rail.scrollLeft>=rail.scrollWidth-rail.clientWidth-1){
  rail.scrollLeft=cycle+wrap(rail.scrollLeft,cycle);offset=rail.scrollLeft;
 }
},{passive:true});
rail.addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"){over=true;toggleMotion()}});
rail.addEventListener("pointerleave",()=>{over=false;toggleMotion()});
rail.addEventListener("touchstart",()=>{touching=true;toggleMotion()},{passive:true});
for(const type of ["touchend","touchcancel"])rail.addEventListener(type,()=>{touching=false;manual();toggleMotion()},{passive:true});
for(const type of ["focus","blur"])rail.addEventListener(type,()=>requestAnimationFrame(toggleMotion));
strip.addEventListener("click",event=>{
 const arrow=event.target.closest("[data-slide]");
 if(arrow)slide(Number(arrow.dataset.slide));
 if(event.target.closest(".autoplay")){paused=!paused;toggleMotion()}
});
arrows(rail,slide);
new IntersectionObserver(([entry])=>{onscreen=entry.isIntersecting;toggleMotion()}).observe(strip);
new ResizeObserver(()=>{if(!strip.hidden){offset=loopWidth();rail.scrollLeft=offset}}).observe(rail);
reduce.addEventListener("change",()=>{paused=reduce.matches;toggleMotion()});
document.addEventListener("visibilitychange",toggleMotion);
function setGallery(){
 if(activeGroup===kind)return;
 activeGroup=kind;
 root.querySelectorAll("[data-choose]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.choose===kind));
 plates=spreads[kind].map(i=>collection[i]);
 plates.forEach((el,i)=>el.setAttribute("aria-label",(i+1)+" of "+plates.length));
 album.querySelector(".kicker").textContent=moves[kind].label+" gallery";
 showPhoto(0,false);
 strip.hidden=kind==="home";belt.replaceChildren();
 if(!strip.hidden){
  const office=kind==="office";
  strip.querySelector(".kicker").textContent=office?"Office relocation":"Vehicle transport";
  q("#makes-title").innerHTML=office?"Office equipment <em>we move.</em>":"Cars <em>we move.</em>";
  q(".makes-copy").textContent=office?"We pack screens, computers and printers by workstation so each team can find its equipment.":"From a hatchback to an SUV, we check the ground clearance and wheel position before loading.";
  const template=q("#logos-"+kind);
  for(let i=0;i<3;i++){
   const copy=template.content.cloneNode(true);
   if(i!==1)copy.querySelectorAll("li").forEach(li=>li.setAttribute("aria-hidden","true"));
   belt.append(copy);
  }
  offset=loopWidth();rail.scrollLeft=offset;until=0;
 }
 toggleMotion();
}
galleryReady=true;setGallery();
function jump(target){
  if(!veil.hidden)return close(()=>jump(target));
  const to=q("#sg-"+target);
  if(target==="photos") {to.focus({preventScroll:true})}
  const top=target==="home"?0:Math.max(0,to.offsetTop-8);
  window.scrollTo({top,behavior:reduce.matches?"instant":"smooth"});
}


root.addEventListener("click",event=>{
  const link=event.target.closest("[data-channel]");
  if(link){
    if(!root.dataset[link.dataset.channel]){
      event.preventDefault();
      if(veil.hidden)open("chat",link);
    }else{
      window.dispatchEvent(new CustomEvent("gati:contact",{detail:{channel:link.dataset.channel,move:kind,city:root.dataset.city}}));
    }
    return;
  }
  const b=event.target.closest("button");
  if(event.target===veil||b?.hasAttribute("data-close")){close();return}
  if(!b)return;
  if(b.dataset.type){
    const y=care.getBoundingClientRect().top;
    selectMove(b.dataset.type);
    window.scrollBy({top:care.getBoundingClientRect().top-y,behavior:"instant"});
    return;
  }
  if(b.dataset.service){
    selectMove(b.dataset.service,true,b.dataset.service===kind?stage:0);
  }
  if(b.dataset.choose){selectMove(b.dataset.choose);jump("services")}
  if(b.hasAttribute("data-stage")){setFrame(Number(b.dataset.stage))}
  if(b.dataset.popup)open(b.dataset.popup,b);
  if(b.dataset.jump){
    if(b.classList.contains("see")){intent=true;updateLinks()}
    jump(b.dataset.jump);
  }
});
root.addEventListener("keydown",event=>{
  if(veil.hidden)return;
  if(event.key==="Escape"){event.preventDefault();close()}
  if(event.key==="Tab"){
    const tabs=[...veil.querySelectorAll("button,a[href]")].filter(el=>el.getClientRects().length);
    const first=tabs[0],end=tabs[tabs.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();end.focus()}
    if(!event.shiftKey&&document.activeElement===end){event.preventDefault();first.focus()}
  }
});
})();

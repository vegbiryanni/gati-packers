(()=>{
const root=document.getElementById("sg-studio");
const q=selector=>root.querySelector(selector);
const page=q(".window"),dock=q(".dock"),veil=q(".veil"),chat=q(".chatbox"),mode=q(".mode");
const messageTail=decodeURIComponent(root.dataset.request);
const moves={
  home:{
    label:"home",
    detail:"room by room.",
    steps:[
      ["Walk room to room","List the large pieces, flag the fragile ones and check the stairs, lifts and parking at both homes."],
      ["Pack by room","We wrap breakables individually and mark each carton with its contents and destination room."],
      ["Load in order","We secure furniture and set aside the boxes you’ll need first so they come off the truck early."],
      ["Settle in","We take boxes to the rooms on their labels, place the larger pieces and check the list with you."]
    ],
    object:"A ceramic vase.",
    stages:[
      ["Check","Look closely at the rim and base for chips. A photo gives you a clear record of the vase before it travels."],
      ["Wrap","Soft paper protects the glaze. We wind bubble wrap around the neck, body and base, with extra cushioning at the rim."],
      ["Stretch film","Clear stretch film holds the bubble wrap in place and helps keep dust and splashes off the vase."],
      ["Box","Padding separates the vase from all six sides of the carton. The room label tells the crew where to unpack it."]
    ],
    faqs:[
      ["What should I share about my home?","Start with the number of rooms, floor levels and lift access. Mention furniture that may need to come apart before it fits through the door."],
      ["What should I keep with me?","Keep keys, documents, valuables, medicines and anything you need on the first night in a separate bag that travels with you."]
    ],
    message:"Hi Gati, I’m planning a home move"
  },
  office:{
    label:"office",
    detail:"desk by desk.",
    steps:[
      ["Map the workspace","We match each department to its new floor plan and agree on building access, lift reservations and a moving window."],
      ["Tag each desk","Your IT team disconnects equipment. We give the monitor, cable pouch and other desk items the same workstation ID."],
      ["Move in batches","We load by department and move priority teams first, in the order agreed with your office coordinator."],
      ["Hand over by team","We match desk IDs to the new layout, check the inventory with your coordinator and hand devices back to IT."]
    ],
    object:"A desk monitor.",
    stages:[
      ["Match","Before your IT team disconnects the display, record the desk number. The same ID travels with the monitor and its accessories."],
      ["Shield","A soft screen cover and four corner protectors keep the display surface away from hard edges. The desk label stays visible."],
      ["Stretch film","Clear stretch film keeps the corner protectors in place and helps shield the monitor from dust and splashes."],
      ["Box","The monitor sits upright between padded supports. Its cables travel in a separate labelled pouch so plugs stay clear of the screen."]
    ],
    faqs:[
      ["How do we plan around working hours?","Share building access times, loading bay rules and the order in which teams need their equipment. These set the schedule for each batch."],
      ["Who reconnects our computers?","Plan for your IT team to disconnect, reconnect and test devices. Grouping cables and displays by workstation helps them match each set."]
    ],
    message:"Hi Gati, I’m organising an office relocation"
  },
  vehicle:{
    label:"vehicle",
    detail:"from A to B.",
    steps:[
      ["Plan collection","Share the make and model of your car or bike. We’ll agree on pickup and handover points with room for the carrier."],
      ["Record its condition","At pickup, we walk around the vehicle together, photograph existing marks and record the items handed over."],
      ["Secure for transit","The loading team positions the vehicle on the carrier and checks the restraints before departure."],
      ["Check on arrival","We compare the vehicle with the pickup photos, review the handover record together and return the keys."]
    ],
    object:"A car in transit.",
    stages:[
      ["Inspect","Photograph each side and note existing marks on the handover record. These photos are the reference for delivery."],
      ["Secure","The car sits on the carrier deck. The transport crew checks the wheel restraints and clearance around the bodywork."],
      ["Compare","At delivery, check the same areas against the original photos. Record any changes before completing the handover."]
    ],
    faqs:[
      ["What details do you need for a car or bike?","Tell us the make, model, pickup area and destination. Mention low ground clearance or any issues that affect loading."],
      ["How should I prepare for pickup?","Remove personal belongings and loose accessories. Have the keys ready and confirm the required documents with the team before pickup."]
    ],
    message:"Hi Gati, I’d like to transport a vehicle"
  }
};
const services=q(".services"),menu=q(".list"),track=q(".track"),mini=q(".mini"),process=q("#sg-process");
const skyline=q("svg.skyline"),van=q(".street-truck");
const steps=[...process.querySelectorAll(".step")];
const choices=[...services.querySelectorAll("[data-service]")];
const frames=[...root.querySelectorAll("[data-stage]")];
const care=q("#sg-care"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
let opener=null,stage=0,kind="home",intent=false,active=-1,animFrame=0;
const parcel=q(".parcel"),spin=q(".spin");
// Each step pairs a customer-facing explanation with the matching scene.
const library={
 home:{
  fridge:["Refrigerator","Share the height, width and number of doors. Empty the fridge and follow the maker’s instructions for defrosting before pickup.",{
   check:"We check the door finish and handles, then label loose shelves and trays for the same kitchen.",
   sheet:"A padded cargo sheet covers the cabinet. We fold it over the corners so the finish stays protected as the fridge passes through doorways.",
   bubble:"Bubble wrap adds cushioning at the handles and door edges, where knocks are most likely.",
   film:"Overlapping stretch film holds the padding in place without putting adhesive tape on the finish.",
   load:"The wrapped fridge travels upright in the enclosed truck, with space set aside for the labelled shelves and trays."
  }],
  ac:["Air conditioner","Arrange disconnection with a qualified AC technician. Confirm separately who will reinstall the unit at the new address.",{
   check:"We match the indoor and outdoor units and label the remote and fittings for the right room.",
   sheet:"Each unit gets its own cargo sheet. The folds protect the outer casing and keep loose fittings away from the grille.",
   film:"Clear stretch film holds each cover together. Matching labels stay visible on both pieces.",
   load:"The units go into the truck as a pair. We keep other cartons clear of the fan and grille."
  }],
  tv:["Television","Share the screen size and whether the TV is wall-mounted. Keep the original carton and foam if you still have them.",{
   check:"We record the condition of the display and match the stand, cables and remote to the screen.",
   sheet:"A soft cover goes over the screen first. A padded sheet surrounds the frame and protects the corners.",
   bubble:"The outer cushioning sits around the protected frame. The screen stays clear of pressure from straps and accessories.",
   film:"Stretch film keeps the protective layers together. The screen side is marked so it’s easy to recognise.",
   load:"The protected TV travels upright, separated from heavy furniture. We check that nothing rests against the display."
  }],
  bed:["Bed frame","Tell us if the bed has storage, a hydraulic lift or a fixed headboard. These details affect dismantling time and access.",{
   check:"We check the joints and photograph how the headboard, side rails and supports fit together.",
   parts:"The frame comes apart into labelled sections. Screws, brackets and bolts travel in a marked hardware pouch.",
   sheet:"The headboard and rails get padded separately. Finished surfaces face inwards and the corners are covered.",
   film:"Stretch film holds the labelled parts in bundles so the rails and fittings stay together.",
   load:"The bundles go into the enclosed truck along the side wall. The room label tells the delivery crew where each piece goes."
  }],
  vase:["Ceramic vase","Point out existing chips and let us know if the vase has a loose lid, a repaired handle or a delicate finish."]
 },
 office:{
  desktop:["Desktop computer","Have your IT team back up and shut down the workstation. Mark the desk number on the tower, display and accessories.",{
   check:"We match the tower and display with the cable pouch. A common desk number follows every piece.",
   sheet:"Separate padded covers protect the display and the tower. Plugs and accessories stay away from the screen.",
   bubble:"A second layer cushions the corners of both units, with extra protection around the monitor frame.",
   film:"Stretch film holds the covers in place. The desk number stays visible for the receiving team.",
   load:"We group the components by workstation in the truck and follow the agreed unloading order for each department."
  }],
  rack:["Server rack","Share rack dimensions, weight and access restrictions. Your IT team handles shutdown, data, cabling and removal of equipment before the empty rack moves.",{
   check:"We compare the empty cabinet with the lift, door and loading bay dimensions. Removable parts receive matching labels.",
   sheet:"A cargo sheet covers the frame, door edges and panels. Each detachable part is protected separately.",
   film:"An outer film keeps the padding together and the cabinet ID visible during handling.",
   load:"We confirm the loading equipment and access plan before moving the empty cabinet into its allocated position."
  }],
  chair:["Office chair","Count chairs by department and flag any with loose armrests or damaged castors.",{
   check:"We check the seat, backrest and base, then record the destination floor or workstation group.",
   sheet:"A padded sheet protects the upholstery, arms and wheelbase. Folds separate the base from the seat fabric.",
   bubble:"Bubble wrap cushions the armrests, base and exposed edges of the backrest.",
   load:"The chairs are grouped in the truck by floor, with the bases kept away from screens and finished surfaces."
  }],
  table:["Office table","Measure the longest edge and the narrowest doorway. Tell us about attached cable trays, drawers or glass tops.",{
   check:"We check the corners, legs and drawer unit. A destination label identifies the room or floor.",
   sheet:"Padded sheets cover the tabletop and legs, with extra folds over exposed corners.",
   bubble:"Bubble wrap cushions the edges, legs and drawer fronts so they stay protected through narrow passages.",
   load:"We place the table in the truck with the top protected from other furniture. The unloading team checks the floor label."
  }],
  monitor:["Desk monitor","Keep the stand, mounting hardware and cable pouch together. A matching desk ID makes it easier to rebuild a workstation."]
 },
 vehicle:{
  car:["Car","Share the model, ground clearance and access at both ends. Confirm the carrier meeting point and keep the pickup photos until delivery.",{
   ramp:"At the agreed collection point, we record existing marks and check the ramp clearance as the car enters the enclosed carrier.",
   secure:"This cutaway shows the wheel restraints inside the carrier. The team checks wheel positions and clearance around the body before departure.",
   inspect:"At delivery, compare the panels, glass and wheels with the pickup photos. Note any changes on the handover record before accepting the keys."
  }],
  bike:["Bike or scooter","Share the make and model, remove loose accessories and photograph both sides before handover.",{
   check:"We record the mirrors, body panels, wheels and seat. The pickup record travels with the bike.",
   sheet:"Padded cargo sheets cover the handlebars, mirrors, seat and body. The wrapping extends around both tyres.",
   film:"Clear stretch film goes around the covered bike in overlapping passes. This holds the padding and helps keep out dust and splashes.",
   load:"The covered bike moves into an enclosed truck. Its position is secured independently of the other packed goods.",
   inspect:"At the destination we remove the wrapping and compare the bodywork, wheels and mirrors with the pickup record."
  }]
 }
};
const guideCopy={
 home:[
  ["A room-by-room list","Start with the largest items in each room. Include appliances, storage beds and wardrobes, then estimate the number of cartons. Photos help with unusually shaped pieces."],
  ["Access at both homes","Share floor numbers, lift dimensions and the walk from the parking spot to the entrance. Check whether the society needs a gate pass or a reserved lift slot."],
  ["The first night","Keep medicines, keys and documents with you. Label a separate carton for bedding, chargers and kitchen essentials so it can come off the truck first."]],
 office:[
  ["A desk and asset register","List the desks, screens and towers by department. Mark shared equipment such as printers separately and give each item a destination on the new floor plan."],
  ["A handover window","Agree on a shutdown time with IT. Check the loading bay, goods lift and security list at both offices, including any restrictions on weekend moves."],
  ["An order for restarting","Decide which teams need their desks first. Give the receiving lead the inventory so they can check each batch before IT starts reconnecting equipment."]],
 vehicle:[
  ["The right carrier","Share the vehicle model, dimensions and any modifications. Mention low clearance, a separate top box or a vehicle that does not start before confirming transport."],
  ["A collection point","A car carrier may need a wider approach than a household truck. Agree on the exact pickup and delivery points and who will be present at each."],
  ["A condition record","Photograph all sides, wheels and existing marks. Record the odometer and key count, remove personal items and confirm which documents the team needs."]]
};
const labels={check:"Check",sheet:"Cargo sheet",bubble:"Bubble wrap",film:"Film",load:"Load",parts:"Dismantle",ramp:"Ramp",secure:"Inside",inspect:"Inspect"};
const selected={home:"fridge",office:"desktop",vehicle:"car"};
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

function remember(){
  try { localStorage.setItem("gati-theme",root.dataset.mode) } catch {}
}
// Static renders paint immediately. Load one shared 3D renderer on interaction.
let engine,viewId=0,currentView=null,frameHandle;
const hero=q(".model-hero"), assetBase=root.dataset.assets;
function loadEngine(){
 if(!engine)engine=new Promise((resolve,reject)=>{
  const script=document.createElement("script");
  script.src=assetBase+root.dataset.engine;
  script.onload=()=>resolve(window.gatiDraw);script.onerror=reject;
  document.head.append(script);
 });
 return engine;
}
async function playModel(target,key,animate,turn=0){
 const id=++viewId;
 cancelAnimationFrame(frameHandle);
 try{
  const draw=await loadEngine();
  if(id!==viewId)return;
  const canvas=target.querySelector("canvas"),ctx=canvas.getContext("2d");
  if(!currentView||currentView.key!==key){
   currentView={key,render:draw(key,canvas.width,canvas.height)};
  }
  const start=performance.now();
  function paint(time){
   if(id!==viewId)return;
   const progress=animate?Math.min(1,(time-start)/680):1;
   const source=currentView.render(progress*progress*(3-2*progress),turn);
   ctx.clearRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(source,0,0);target.classList.add("painted");
   if(progress<1)frameHandle=requestAnimationFrame(paint);
  }
  paint(start);
 }catch{root.dataset.flat="1";target.classList.remove("painted");q(".rotate-model").hidden=true}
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
 target.addEventListener("pointerleave",()=>{
  cancelAnimationFrame(pending);
  if(target.classList.contains("painted"))playModel(target,target.dataset.key,false);
 });
}
tilt(hero);
hero.addEventListener("pointerup",e=>{
 if(e.pointerType==="touch"&&!reduce.matches)playModel(hero,hero.dataset.key,false,hero.classList.toggle("turned")?-.36:0);
});
if(!reduce.matches){
 const watch=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting)){loadEngine().catch(()=>{});watch.disconnect()}
 },{rootMargin:"220px"});
 watch.observe(viewport);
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
  q(".rotate-model").hidden=!!root.dataset.flat;
  viewport.classList.remove("painted");
  const still=viewport.querySelector("img"), prior=still.cloneNode();
  still.alt=title+" · "+labels[step];
  still.src=assetBase+"models/"+key+"-"+step+".webp?v="+root.dataset.engine.split("?v=")[1];
  if(!reduce.matches&&lastModel!==code&&lastModel&&care.getBoundingClientRect().bottom>0&&care.getBoundingClientRect().top<innerHeight){
   if(["sheet","bubble","film"].includes(step)&&prior.src&&lastModel.startsWith(key+":"+names[stage-1]+":"))revealCover(still,prior,step,viewId);
   else if(["load","ramp","parts"].includes(step))playModel(viewport,code,true);
   else viewport.animate([{opacity:.35},{opacity:1}],{duration:320});
  }
  lastModel=code;
 }
}
q(".step-next").onclick=()=>setFrame(stage+1);
q(".rotate-model").onclick=()=>{
 clearReveal();
 const angle=viewport.classList.toggle("turned")?-.51:0;
 q(".rotate-model").textContent=angle?"Front view ↺":"Turn view ↻";
 playModel(viewport,viewport.dataset.key,false,angle);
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
  queueTruck();
}
function setMode(dark){
  root.dataset.mode=dark?"dark":"light";
  mode.setAttribute("aria-pressed",String(dark));
}

try { setMode(localStorage.getItem("gati-theme")==="dark") } catch { setMode(false) }
selectMove(root.dataset.kind,root.dataset.kind!=="home");
mode.addEventListener("click",()=>{
  const dark=root.dataset.mode!=="dark";
  setMode(dark);
  remember();
});
function queueTruck(){
  if(!animFrame)animFrame=requestAnimationFrame(moveTruck);
}
function moveTruck(){
  animFrame=0;
  syncDock();
  const middle=window.scrollY+window.innerHeight*.52;
  const y=middle-process.offsetTop;
  const street=skyline.getBoundingClientRect();
  const travel=Math.max(1,Math.min(window.innerHeight,document.documentElement.scrollHeight-window.scrollY-street.top));
  const progress=reduce.matches ? .5 : Math.min(1,Math.max(0,(window.innerHeight-street.top)/travel));
  const visibleWidth=1200*skyline.parentElement.clientWidth/street.width;
  const x=562+(progress-.5)*(visibleWidth-212);
  van.setAttribute("transform","translate("+x+" 0)");
  const h=track.offsetHeight;
  if(!h)return;
  const pos=Math.min(.89,Math.max(.11,y/h));
  const index=reduce.matches?-1:Math.max(0,steps.filter(row=>y>=row.offsetTop).length-1);
  if(index!==active){
    steps.forEach((row,i)=>row.classList.toggle("current",i===index));
    active=index;
  }
  mini.style.top=(reduce.matches?50:100*pos)+"%";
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
  const greeting=intent?moves[kind].message:"Hi Gati, I’m planning a move";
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
const album=q(".album"), plates=[...album.querySelectorAll("figure")];
let photo=0, finger;
function showPhoto(index){
  photo=(index+plates.length)%plates.length;
  plates.forEach((el,i)=>el.hidden=i!==photo);
  album.querySelector(".paging strong").textContent=String(photo+1).padStart(2,"0");
  if(!reduce.matches)plates[photo].querySelector(".film").animate([{opacity:.55},{opacity:1}],{duration:200});
}
album.addEventListener("click",event=>{
  const arrow=event.target.closest("[data-turn]");
  if(arrow)showPhoto(photo+Number(arrow.dataset.turn));
});
album.addEventListener("keydown",event=>{
  if(event.key==="ArrowLeft"||event.key==="ArrowRight"){
    event.preventDefault();
    showPhoto(photo+(event.key==="ArrowLeft"?-1:1));
  }
});
album.addEventListener("touchstart",event=>{
  finger=event.touches.length===1&&event.target.closest(".film")?event.touches[0]:null;
},{passive:true});
album.addEventListener("touchend",event=>{
  if(!finger)return;
  const end=event.changedTouches[0],dx=end.clientX-finger.clientX;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(end.clientY-finger.clientY))showPhoto(photo+(dx<0?1:-1));
  finger=null;
},{passive:true});
const makes=q("#makes-track");
function slideMakes(dir){
  const last=makes.scrollWidth-makes.clientWidth;
  const step=makes.firstElementChild.getBoundingClientRect().width;
  const left=dir>0 && makes.scrollLeft>=last-2 ? 0 :
    dir<0 && makes.scrollLeft<2 ? last : makes.scrollLeft+dir*step;
  makes.scrollTo({left,behavior:reduce.matches?"instant":"smooth"});
}
q(".makes").addEventListener("click",e=>{
  const button=e.target.closest("[data-slide]");
  if(button)slideMakes(Number(button.dataset.slide));
});
makes.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){
    e.preventDefault();
    slideMakes(e.key==="ArrowLeft"?-1:1);
  }
});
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
    selectMove(b.dataset.service,true,b.dataset.service===kind?stage:0);remember();
  }
  if(b.dataset.choose){selectMove(b.dataset.choose);remember();jump("services")}
  if(b.hasAttribute("data-stage")){setFrame(Number(b.dataset.stage));remember()}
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

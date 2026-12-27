(()=>{
const root=document.getElementById("sg-studio");
const q=selector=>root.querySelector(selector);
const page=q(".window"),dock=q(".dock"),veil=q(".veil"),chat=q(".chatbox"),mode=q(".mode");
const moves={
  home:{
    label:"home",
    steps:[
      ["Walk room to room","List the large pieces, flag the fragile ones and check the stairs, lifts and parking at both homes."],
      ["Pack by room","We wrap breakables individually and mark each carton with its contents and destination room."],
      ["Load in order","We secure furniture and set aside the boxes you’ll need first so they come off the truck early."],
      ["Settle in","We take boxes to the rooms on their labels, place the larger pieces and check the list with you."]
    ],
    object:"A ceramic vase.",
    stages:[
      ["Check","Look closely at the rim and base for chips. A photo gives you a clear record of the vase before it travels."],
      ["Wrap","Soft paper goes around the glaze first. A cushioned outer layer protects the rim and the widest part of the vase."],
      ["Box","Padding separates the vase from all six sides of the carton. The room label tells the crew where to unpack it."]
    ],
    route:"Moving home from Gurgaon to Hyderabad? Share the size of your home and your preferred moving date.",
    faqs:[
      ["What should I share about my home?","Start with the number of rooms, floor levels and lift access. Mention furniture that may need to come apart before it fits through the door."],
      ["What should I keep with me?","Keep keys, documents, valuables, medicines and anything you need on the first night in a separate bag that travels with you."]
    ],
    message:"Hi Gati, I’m planning a home move",
    ask:"Can we discuss packing and available dates?"
  },
  office:{
    label:"office",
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
      ["Box","The monitor sits upright between padded supports. Its cables travel in a separate labelled pouch so plugs stay clear of the screen."]
    ],
    route:"Planning a Gurgaon to Hyderabad office move? Tell us the number of desks and when each team needs to be up and running.",
    faqs:[
      ["How do we plan around working hours?","Share building access times, loading bay rules and the order in which teams need their equipment. These set the schedule for each batch."],
      ["Who reconnects our computers?","Plan for your IT team to disconnect, reconnect and test devices. Grouping cables and displays by workstation helps them match each set."]
    ],
    message:"Hi Gati, I’m organising an office relocation",
    ask:"Can we discuss workstation packing and scheduling the move in batches?"
  },
  vehicle:{
    label:"vehicle",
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
    route:"Taking your car or bike from Gurgaon to Hyderabad? Share the model and the dates you’re considering.",
    faqs:[
      ["What details do you need for a car or bike?","Tell us the make, model, pickup area and destination. Mention low ground clearance or any issues that affect loading."],
      ["How should I prepare for pickup?","Remove personal belongings and loose accessories. Have the keys ready and confirm the required documents with the team before pickup."]
    ],
    message:"Hi Gati, I’d like to transport a vehicle",
    ask:"Can we discuss carrier availability, pickup and delivery?"
  }
};
const services=q(".services"),menu=q(".list"),track=q(".track"),mini=q(".mini"),process=q("#sg-process");
const routeView=q("#sg-route"),routeTruck=q(".route-truck");
const steps=[...process.querySelectorAll(".step")];
const choices=[...services.querySelectorAll("[data-service]")];
const frames=[...root.querySelectorAll("[data-stage]")];
const care=q("#sg-care"),reduce=matchMedia("(prefers-reduced-motion: reduce)");
let opener=null,stage=0,kind="home",intent=false,active=-1,animFrame=0;
const parcel=q(".parcel"),spin=q(".spin");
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
function setFrame(n){
  stage=Number.isInteger(n)&&n>=0&&n<frames.length?n:0;
  const story=moves[kind].stages;
  care.dataset.frame=String(stage);
  spin.hidden=kind==="vehicle"||stage!==2;
  faceLabel(false);
  frames.forEach((b,i)=>{
    b.textContent=story[i][0];
    b.setAttribute("aria-pressed",String(i===stage));
  });
  q("#sg-caption").textContent=story[stage][1];
}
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
  if(q(".lead"))q(".lead").textContent="Your "+m.label+",";
  q("#sg-which").textContent="your "+m.label+".";
  steps.forEach((row,i)=>{
    row.querySelector("h3").textContent=m.steps[i][0];
    row.querySelector("p").textContent=m.steps[i][1];
  });
  if(changed&&!reduce.matches){
    q(".itinerary").animate([{opacity:.45,transform:"translateY(5px)"},{opacity:1,transform:"none"}],{duration:260,easing:"ease-out"});
  }
  q("#sg-object").textContent=m.object;
  setFrame(frame);
  q("#sg-routecopy").textContent=m.route;
  root.querySelectorAll(".faq .variable").forEach((f,i)=>{
    if(changed)f.open=false;
    f.querySelector("summary").textContent=m.faqs[i][0];
    f.querySelector("p").textContent=m.faqs[i][1];
  });
  if(changed)q("#sg-status").textContent="Showing "+m.label+" moving steps, care guide and FAQs.";
  updateLinks(false);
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
  const t=reduce.matches ? .5 : Math.min(1,Math.max(0,(middle-routeView.offsetTop+55)/(routeView.offsetHeight+110)));
  routeTruck.setAttribute("transform","translate("+(96+709*t)+",0)");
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
[track,page,services,q(".cover")].forEach(el=>observe.observe(el));
reduce.addEventListener("change",queueTruck);

function syncDock(){
  dock.inert=!veil.hidden||q(".cover").getBoundingClientRect().bottom>9;
}
window.addEventListener("scroll",queueTruck,{passive:true});
window.addEventListener("resize",queueTruck);
window.addEventListener("pageshow",queueTruck);

function updateLinks(route){
  const m=moves[kind];
  const place=route?" from Gurgaon to Hyderabad":root.dataset.city?" in "+root.dataset.city:"";
  const text=(intent||route?m.message:"Hi Gati, I’m planning a move")+place+". "+(intent||route?m.ask:"Can we discuss the route and dates?");
  for(const link of root.querySelectorAll("[data-channel]")){
    const channel=link.dataset.channel,number=root.dataset[channel];
    if(number)link.href=channel==="phone"?"tel:+"+number:"https://wa.me/"+number+"?text="+encodeURIComponent(text);
  }
}
function open(view,button){
  if(veil.hidden)opener=button;
  veil.dataset.view=view;
  menu.hidden=view!=="menu";
  chat.hidden=view==="menu";
  if(!chat.hidden)updateLinks(view==="route");
  veil.hidden=false;
  document.body.classList.add("paused");
  page.inert=true;dock.inert=true;
  q(".box:not([hidden]) .close").focus({preventScroll:true});
}
function close(){
  document.body.classList.remove("paused");
  veil.hidden=true;chat.hidden=true;menu.hidden=true;page.inert=false;
  syncDock();updateLinks(false);
  if(opener)opener.focus({preventScroll:true});
}
function jump(target){
  if(!veil.hidden)close();
  const to=q("#sg-"+target);
  const top=target==="home"?0:Math.max(0,to.offsetTop-8);
  window.scrollTo({top,behavior:reduce.matches?"instant":"smooth"});
}


const locations=q(".locations");
document.addEventListener("click",e=>{
  if(!locations.contains(e.target))locations.open=false;
});
locations.addEventListener("focusout",e=>{
  if(e.relatedTarget&&!locations.contains(e.relatedTarget))locations.open=false;
});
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
  if(b.dataset.service){
    selectMove(b.dataset.service,true,b.dataset.service===kind?stage:0);remember();
  }
  if(b.dataset.choose){selectMove(b.dataset.choose);remember();jump("services")}
  if(b.hasAttribute("data-stage")){setFrame(Number(b.dataset.stage));remember()}
  if(b.dataset.popup)open(b.dataset.popup,b);
  if(b.dataset.jump){
    if(b.classList.contains("see")){intent=true;remember()}
    jump(b.dataset.jump);
  }
});
root.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&locations.open){locations.open=false;locations.querySelector("summary").focus();return}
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

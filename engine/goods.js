function scooter(p){
 const paint=mat(0xc82319,{roughness:.24,metalness:.32}),white=0xf4e6c6;
 for(let x of [-1.13,1.17]){
 cyl(p,x,.41,0,.41,.22,black);
 for(let s of [-1,1]){
 wheel(p,x,.415,s*.16,.403,.19);
 cyl(p,x,.415,s*.182,.21,.05,metal)
 }}
 rod(p,[.79,1.32,0],[1.17,.41,0],.079,metal);
 rod(p,[-1.13,.44,0],[-.4,.59,0],.113,ink);
 box(p,0,.62,0,1.72,.17,.68,paint,.077);
 box(p,.1,.715,0,1.34,.044,.64,black,.015);
 ball(p,-.79,.99,0,.92,.46,.42,paint);
 ball(p,-.84,.91,.24,.68,.31,.24,paint);
 ball(p,-.77,1.36,0,.88,.15,.42,ink);
 box(p,-.78,1.38,0,1.49,.16,.78,black,.073);
 for(let i=0;i<4;i++)box(p,-1.2+i*.086,.93,.452,.035,.19,.021,metal).rotation.z=-.42;
 box(p,-1.65,1.12,0,.09,.205,.32,0x8b1318,.025);
 box(p,-1.13,.43,.34,.82,.189,.18,metal,.075);
 ball(p,1.17,.72,0,.49,.19,.24,paint);
 ball(p,.815,1.14,0,.19,.63,.51,paint).rotation.z=-.27;
 ball(p,.924,1.21,0,.134,.5,.2,white).rotation.z=-.27;
 cyl(p,.84,1.63,0,.095,.46,metal,'y');
 ball(p,.863,1.82,0,.31,.193,.33,paint);
 cyl(p,1.125,1.842,0,.167,.091,metal,'x');
 cyl(p,1.18,1.842,0,.136,.028,cream,'x');
 for(let s of [-1,1]){
 rod(p,[.84,1.82,0],[.71,1.82,s*.67],.046,ink);
 rod(p,[.79,1.82,s*.38],[.89,2.17,s*.5],.019,metal);
 ball(p,.89,2.17,s*.5,.047,.105,.123,metal);
 rod(p,[-.24,.62,0],[-.44,.02,.27*s],.021,ink);
 }
}
function object(p,name,split=false){
 const wood=0xaa7043,white=0xeeeae1;
 if(name==='bike')scooter(p);
 if(name==='fridge'){
 box(p,0,1.4,0,1.48,2.76,1.21,0x5e6971,.055);
 for(let [y,h] of [[1.02,1.91],[2.4,.79]]){
 box(p,0,y,.653,1.465,h,.18,metal,.042);
 box(p,-.594,y+(h>1?.56:-.12),.78,.059,.427,.089,ink,.025)
 }
 box(p,.36,2.53,.75,.38,.16,.025,ink,.012);
 box(p,.35,2.55,.77,.165,.034,.012,0x74faff)
 }
 if(name==='ac'){
 box(p,0,1.73,0,3,.78,.71,white,.1);
 box(p,0,1.49,.361,2.76,.135,.02,ink,.01);
 box(p,0,1.46,.41,2.74,.03,.13,metal);
 box(p,1.13,1.83,.36,.39,.165,.02,glass);
 box(p,-.23,.593,0,1.89,1.18,.91,white,.03);
 cyl(p,-.57,.59,.48,.5,.05,ink);
 for(let i=0;i<16;i++)box(p,-.57,.59,.514,.96,.014,.012,metal).rotation.z=i*pi/16;
 cyl(p,-.57,.59,.52,.123,.059,metal);
 for(let i=0;i<9;i++)box(p,.39,.35+i*.065,.47,.36,.019,.05,metal)
 }
 if(['tv','desktop'].includes(name)){
 const tv=name==='tv',w=tv?3.12:2.15;
 box(p,0,1.18,0,w,w*.57,.18,ink,.045);
 box(p,0,1.18,.093,w-.075,w*.57-.08,.02,glass);
 if(tv)for(let s of [-1,1])rod(p,[1.12*s,.39,0],[1.36*s,.03,.25],.035,ink);
 else{
 box(p,0,.37,-.09,.21,.7,.12,metal);
 box(p,0,.042,0,.85,.085,.52,metal,.03);
 box(p,1.58,.79,0,.64,1.58,1.12,ink,.06);
 box(p,1.58,.78,.565,.55,1.42,.025,0x384555);
 cyl(p,1.58,1.2,.598,.067,.03,0x78cee9);
 for(let i=0;i<13;i++)box(p,1.58,.19+i*.047,.586,.41,.015,.01,black)
 }}
 if(name==='bed'){
 if(split){
 for(let j=0;j<5;j++)box(p,0,.12+j*.18,.19,3.12,.15,j<2?1.15:.32,wood,.025);
 box(p,0,1.12,-.49,3.1,1.81,.17,wood,.064);
 box(p,0,1.16,-.37,2.72,1.45,.13,0xedc699,.04)
 }else{
 box(p,0,.43,0,3.19,.34,2.35,wood,.04);
 box(p,-1.53,.94,0,.2,1.86,2.42,wood,.075);
 box(p,0,.8,0,3,.44,2.22,cream,.1);
 for(let s of [-1,1]) {
 box(p,-.96,1.13,s*.53,.68,.24,.92,white,.11);
 for(let j of [-1,1])box(p,1.4*j,.16,s,.14,.32,.14,wood)
 }box(p,.55,1.03,0,1.69,.135,2.26,0x316374,.06)
 }}
 if(name==='rack'){
 box(p,0,1.56,0,1.65,3.12,1.58,ink,.04);
 box(p,0,1.56,.807,1.5,2.91,.069,0x424c56);
 for(let j=0;j<13;j++){
 box(p,0,.28+j*.216,.86,1.36,.174,.114,0x111c23,.012);
 for(let x of [-.47,-.15,.17,.49])box(p,x,.28+j*.216,.925,.23,.08,.014,0x3f515f);
 for(let x of [-.57,-.49])cyl(p,x,.28+j*.216,.945,.019,.02,0x53e696)
 }}
 if(name==='table'){
 box(p,0,1.31,0,3.25,.152,1.62,wood,.04);
 for(let i of [-1,1])for(let j of [-1,1])box(p,1.42*i,.64,.64*j,.116,1.28,.116,ink);
 box(p,-.96,.93,0,.82,.61,1.25,0xd79863,.03);
 for(let y of [.79,1.055])box(p,-.96,y,.665,.29,.042,.074,ink)
 }
 if(name==='chair'){
 cyl(p,0,.55,0,.091,.83,metal,'y');
 for(let a=0;a<6;a++){
 let x=.74*Math.cos(a*pi/3),z=.74*Math.sin(a*pi/3);
 rod(p,[0,.27,0],[x,.14,z],.05,ink);ball(p,x,.094,z,.097,.097,.097,black)
 }
 box(p,0,1,0,1.52,.279,1.33,0x244f60,.132);
 box(p,0,1.79,-.63,1.41,1.6,.24,ink,.115).rotation.x=-.137;
 box(p,0,1.85,-.53,1.29,1.42,.23,0x31596a,.114).rotation.x=-.137;
 for(let s of [-1,1]){box(p,.78*s,1.26,0,.09,.51,.13,ink);box(p,.78*s,1.5,0,.18,.11,.81,ink,.05)}
 }}
const bounds={fridge:[1.52,2.85,1.5],tv:[3.23,2.14,.52],desktop:[2.14,1.85,.61],bed:[3.28,2.1,1.63],table:[3.33,1.44,1.66],chair:[1.82,2.64,1.64],rack:[1.77,3.22,1.82],bike:[3.49,2.32,1.5],ac:[3.08,2.19,1.1]};
function coating(type){
 const map=canvas(512,512,c=>{
 if(type==='sheet'){
 c.fillStyle='#c29361';c.fillRect(0,0,512,512);
 for(let i=0;i<512;i+=4){c.fillStyle='#7f593a3b';c.fillRect(i,0,1,512);c.fillRect(0,i,512,1)}
 for(let x of [12,476]){c.fillStyle='#f8d690';c.fillRect(x,0,24,512)}
 }else if(type==='bubble'){
 c.fillStyle='#bee5ff4a';c.fillRect(0,0,512,512);
 for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=32){
 let g=c.createRadialGradient(x+13,y+10,1,x+16,y+16,15);
 g.addColorStop(0,'#ffffffef');g.addColorStop(.4,'#d2e5ff4a');g.addColorStop(.85,'#57627388');g.addColorStop(1,'#ffffffd0');
 c.fillStyle=g;c.beginPath();c.arc(x+16,y+16,15,0,2*pi);c.fill()
 }
 }else{
 c.fillStyle='#dcefff33';c.fillRect(0,0,512,512);
 for(let i=-120;i<660;i+=4){c.strokeStyle=i%36?'#ffffff47':'#ffffffdb';c.lineWidth=i%36?1.25:5;c.beginPath();c.moveTo(0,i);c.lineTo(512,i+(i%12?86:-107));c.stroke()}
 }});
 return mat(0xffffff,{map,transparent:type!=='sheet',depthWrite:type==='sheet',roughness:type==='sheet'?.86:.23})
}
function wrap(p,name,type){
 const m=coating(type),extra=type==='sheet'?0:type==='bubble'?.07:.115;
 function pack(x,y,z,w,h,d){box(p,x,y,z,w+extra,h+extra,d+extra,m,Math.min(.12,w*.1))}
 const [w,h,d]=bounds[name];
 if(name==='bike'){
 // The tyre covers follow the profile of the full wheels.
 for(let x of [-1.13,1.17]){
  cyl(p,x,.43,0,.435+extra*.35,.56+extra,m);
  if(type==='sheet')for(let side of [-1,1])box(p,x,.44,side*.284,.112,.827,.012,0xeed196);
 }
 profile(p,[[-1.68,.67],[-1.73,1.12],[-1.62,1.41],[-1.43,1.5],[-.18,1.49],[.06,1.24],[.11,.85],[.54,.87],[.58,1.61],[.49,1.88],[.89,2.11],[1.19,2.04],[1.26,1.81],[1.06,1.55],[1.16,1.06],[1.55,.85],[1.57,.66],[1.28,.67],[.65,.51],[-.41,.47],[-.98,.55]],.96+extra,0,m,.05+extra*.38);
 pack(.88,1.97,0,.69,.62,1.46);
 if(type==='sheet')for(let x of [-1.41,-.43])box(p,x,1.026,0,.13,1.044,1.075,0xf1d1a2,.02);
 }else if(name==='ac'){pack(0,1.75,0,3.07,.82,.8);pack(-.23,.61,0,2,1.23,1.08)}
 else if(name==='desktop'){pack(0,1,0,2.2,1.87,.6);pack(1.59,.84,0,.8,1.68,1.22)}
 else if(name==='table'){
 pack(0,1.3,0,w,.26,d);
 for(let i of [-1,1])for(let j of [-1,1])pack(i*1.42,.61,j*.64,.21,1.25,.21);
 pack(-.96,.94,0,.91,.67,1.34)
 }else if(name==='chair'){pack(0,.76,0,w,1.56,d);pack(0,2.03,-.55,1.51,1.28,.62)}
 else pack(0,h/2,0,w,h,d);
 if(type==='sheet'&&name!=='table')sign(p,name==='bike'?-.92:0,name==='bike'?1.12:h*.54,name==='bike'?.59:d*.5+.02,.61,.23,'Gati','#05396b','#fffaf2')
}
function freight(p,name,stage,types){
 if(name==='bike'&&stage==='inspect'){
  scooter(p);
  for(const [x,y,z] of [[1.2,.43,.36],[-.8,1.18,.51],[.9,2.18,.59]]){
   const tex=canvas(120,120,c=>{c.fillStyle='#14785e';c.strokeStyle='white';c.lineWidth=9;c.beginPath();c.arc(60,60,55,0,7);c.fill();c.stroke();c.beginPath();c.moveTo(32,60);c.lineTo(53,80);c.lineTo(87,40);c.stroke()});
   const mark=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:false}));p.add(mark);mark.position.set(x,y,z);mark.scale.setScalar(.31);
  }
  return;
 }
 const cargo=group(p),loading=stage==='load',steps=types.slice(0,types.indexOf(stage)+1);
 const packed=steps.includes('sheet');
 if(stage==='parts')panels=cargo;
 if(!packed)object(cargo,name,stage==='parts');
 for(const type of steps.filter(x=>['sheet','bubble','film'].includes(x))){
 const part=group(cargo);wrap(part,name,type);
 if(type===stage){animated=part;if(type==='sheet'){uncovered=group(cargo);object(uncovered,name,name==='bed')}}
 }
 if(loading){
 const g=group(p,1.1,0,-.25);g.scale.setScalar(.77);lorry(g,false,true);
 for(let i=0;i<2;i++)for(let j=0;j<=i;j++)box(g,.81-i*.98,1.54+j*.85,-.15,.87,.83,1.14,0xc69255,.028);
 const packedWidth=name==='desktop'?3.1:bounds[name][0];
 const scale=Math.min(1.85/bounds[name][1],2.58/packedWidth);
 cargo.scale.setScalar(scale);cargo.position.set(-.96,.89,.12);
 if(name==='desktop')cargo.position.x-=.3;
 if(name==='rack'||name==='fridge')cargo.position.x+=.15;
 const ramp=group(g,-3.95,1.061,0);ramp.rotation.z=.32;
 box(ramp,-1.64,0,0,3.4,.093,2.18,metal);
 for(let i=0;i<17;i++)box(ramp,-i*.193,.057,0,.042,.024,2.1,ink);
 shift=cargo;
 }}

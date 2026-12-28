// Cross-sections from rear to front: x, lower edge, upper edge, half-width.
// Interpolate both the silhouette and the width of each moulded panel.
function shell(p,rows,m,round=.58){
 const rails=[1,2,3].map(i=>new T.CatmullRomCurve3(rows.map(row=>V(row[0],row[i],0)),false,'catmullrom',.38));
 const verts=[],uv=[],indices=[],n=48,L=(rows.length-1)*7;
 const power=x=>Math.sign(x)*Math.pow(Math.abs(x),round);
 for(let i=0;i<=L;i++){
  const [low,high,wide]=rails.map(r=>r.getPoint(i/L));
  for(let j=0;j<=n;j++){
   const a=2*pi*j/n,y=(high.y+low.y+(high.y-low.y)*power(Math.cos(a)))/2;
   verts.push(low.x,y,wide.y*power(Math.sin(a)));
   uv.push(i/L,1-j/n);
   if(i&&j){let b=i*(n+1)+j;indices.push(b-n-2,b-n-1,b,b-n-2,b,b-1)}
  }
 }
 for(let i=1;i<n-1;i++){
  const k=L*(n+1);
  indices.push(0,i+1,i,k,k+i,k+i+1);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 return mesh(p,g,m,0,0,0)
}
function pipe(p,pts,r,m){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),36,r,10,false),m,0,0,0)
}
function scooter(p){
 const paint=mat(0x006072,{roughness:.27,metalness:.52}),trim=mat(0x08101b,{roughness:.33});
 const rubber=mat(0x12151a,{roughness:.93}),silver=mat(0xc2cdd3,{roughness:.23,metalness:.82});
 const leather=mat(0x342a26,{roughness:.82});
 for(const x of [-1.13,1.17]){
  const hub=group(p,x,.4,0);
  for(const [r,section,z,m] of [[.304,.098,0,rubber],[.239,.018,.065,metal],[.239,.018,-.065,metal],[.255,.01,.085,black],[.255,.01,-.085,black]]){
   mesh(hub,new T.TorusGeometry(r,section,18,64),m,0,0,z);
  }
  cyl(hub,0,0,0,.212,.05,trim);
  for(const side of [-1,1]){
   cyl(hub,0,0,.042*side,.148,.02,metal);
   for(let j=0;j<10;j++){
    const a=j*pi/5;
    cyl(hub,.12*Math.cos(a),.12*Math.sin(a),side*.055,.012,.009,ink);
    const spoke=group(hub);spoke.rotation.z=a;
    rod(spoke,[.04,0,.081*side],[.23,.061,.065*side],.018,0x56616a);
   }
   cyl(hub,0,0,side*.07,.079,.11,trim);
   cyl(hub,0,0,side*.137,.04,.02,silver);
  }
 }
 // Floorboard, engine housing, twin forks, rear damper and exhaust.
 shell(p,[[-1.5,.77,.94,.1],[-1.03,.74,1.13,.31],[-.56,.38,.98,.3],[-.12,.35,.53,.31],[.49,.36,.51,.32],[.79,.58,.73,.2]],trim);
 box(p,.16,.516,0,1,.042,.66,rubber,.016);
 for(let i=0;i<9;i++)box(p,i*.084-.16,.54,0,.018,.013,.59,0x4c5256);
 for(const side of [-1,1]){
  const z=.145*side;
  rod(p,[1.17,.395,z],[.85,1.16,z],.038,silver);
  rod(p,[1.17,.395,z],[1.064,.65,z],.055,ink);
  rod(p,[-1.13,.4,z],[-.51,.48,z],.069,ink);
  rod(p,[-1.01,.45,z],[-.82,.99,z],.036,metal);
  for(let j=0;j<9;j++)cyl(p,-1.006+j*.015,.48+.04*j,z,.062,.024,black,'y').rotation.z=-.32;
  rod(p,[-.36,.41,z],[-.53,.018,side*.23],.018,ink);
  rod(p,[-.59,.022,side*.23],[-.45,.022,side*.23],.02,ink);
  pipe(p,[[-1.45,1.245,side*.29],[-1.61,1.35,side*.26],[-1.65,1.36,0]],.027,silver);
 }
 const sil=group(p,-.99,.389,.26);sil.rotation.z=-.17;
 box(sil,0,0,0,1.05,.204,.21,trim,.07);
 box(sil,.04,.018,.108,.78,.123,.052,silver,.024);
 for(let x of [-.25,.33])cyl(sil,x,.018,.142,.019,.013,black);
 cyl(sil,-.544,.01,0,.077,.128,metal,'x');
 box(p,-1.52,.766,0,.065,.436,.23,black,.02).rotation.z=-.27;
 // Tapered seat and side cowls.
 shell(p,[[-1.63,1.1,1.17,.1],[-1.48,.96,1.27,.281],[-1.04,.795,1.22,.369],[-.59,.649,1.142,.382],[-.19,.46,1.11,.291],[.01,.51,.664,.26]],paint);
 shell(p,[[-1.49,1.245,1.294,.17],[-1.32,1.218,1.385,.319],[-.99,1.184,1.376,.341],[-.54,1.099,1.246,.345],[-.25,1.074,1.226,.289],[-.139,1.099,1.18,.16]],leather,.71);
 shell(p,[[-1.63,1.08,1.19,.11],[-1.5,1.035,1.23,.276],[-1.23,1.089,1.165,.361]],0xc62212);
 for(const side of [-1,1]){
  const z=side;
  pipe(p,[[-1.47,1.27,.236*z],[-1.11,1.25,.341*z],[-.58,1.161,.346*z],[-.21,1.13,.28*z]],.009,0xcc9662);
  pipe(p,[[-1.32,1.03,.338*z],[-.91,.941,.39*z],[-.5,.784,.386*z],[-.23,.661,.315*z]],.014,silver);
  for(let i=0;i<3;i++)box(p,-.71+i*.073,.996-i*.022,.382*z,.031,.102,.017,trim,.006).rotation.z=-.51;
  pipe(p,[[-.38,.435,.29*z],[.336,.425,.316*z],[.677,.56,.286*z]],.018,paint);
 }
 shell(p,[[.717,.55,.62,.06],[.89,.719,.858,.147],[1.174,.797,.905,.172],[1.437,.693,.818,.135],[1.61,.631,.696,.051]],paint);
 shell(p,[[.293,.53,.664,.289],[.449,.51,1.117,.343],[.649,.608,1.583,.365],[.803,.854,1.577,.351],[1.05,.943,1.458,.291],[1.158,1.16,1.372,.211]],paint);
 shell(p,[[.253,.547,.697,.251],[.444,.693,1.214,.296],[.57,1.023,1.568,.309],[.67,1.401,1.599,.239]],trim);
 for(const side of [-1,1]){
  pipe(p,[[.506,.748,side*.332],[.846,1.014,side*.354],[1.105,1.34,side*.252]],.018,silver);
  rod(p,[.952,1.084,side*.318],[1.087,1.321,side*.285],.034,amber);
 }
 cyl(p,.72,1.574,0,.102,.25,ink,'y');
 shell(p,[[.48,1.699,1.768,.191],[.617,1.593,1.836,.366],[.89,1.606,1.841,.321],[1.027,1.664,1.807,.218]],paint);
 box(p,1.02,1.741,0,.073,.188,.499,trim,.04).rotation.z=.208;
 box(p,1.061,1.747,0,.057,.132,.412,cream,.028).rotation.z=.208;
 box(p,.721,1.866,0,.067,.226,.439,glass,.026).rotation.z=.472;
 for(const side of [-1,1]){
  rod(p,[.72,1.741,side*.232],[.48,1.72,side*.66],.042,rubber);
  rod(p,[.69,1.692,side*.344],[.6,1.645,side*.63],.014,silver);
  pipe(p,[[.731,1.791,side*.27],[.72,1.965,side*.36],[.698,2.078,side*.564]],.014,black);
  const mirror=box(p,.694,2.106,side*.581,.069,.153,.242,trim,.034);
  mirror.rotation.y=side*.385;mirror.rotation.x=-side*.32;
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
// The blanket is stitched on the diagonal. The two clear layers use different
// highlights so film stays legible even over a busy bubble texture.
function coating(type,blue=false){
 const map=canvas(512,512,c=>{
  function line(a,b,col,w){
   c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()
  }
  if(type==='sheet'){
   c.fillStyle=blue?'#295472':'#ba8956';c.fillRect(0,0,512,512);
   for(let i=0;i<512;i+=4){
    line([0,i],[512,i],'#2c1a1630',1);
    line([i,0],[i,512],'#ffefc428',1)
   }
   for(let i=-512;i<1024;i+=72)for(let dy of [-512,512]){
    line([0,i],[512,i+dy],'#110e1616',7);
    line([0,i+2],[512,i+dy+2],'#f9faff59',2);
    c.setLineDash([6,4]);line([0,i],[512,i+dy],'#08182980',1.6);c.setLineDash([])
   }
   for(let y of [0,493]){
    c.fillStyle=blue?'#101e30':'#67431e';c.fillRect(0,y,512,19);
    c.setLineDash([6,4]);line([0,y+9],[512,y+9],'#ffddad',2);c.setLineDash([])
   }
  }else if(type==='bubble'){
   c.fillStyle='#92d3ff17';c.fillRect(0,0,512,512);
   for(let y=0;y<512;y+=32)for(let x=0;x<512;x+=32){
    let g=c.createRadialGradient(x+13,y+10,1,x+16,y+16,15);
    g.addColorStop(0,'#ffffffaa');g.addColorStop(.42,'#ccdeff14');g.addColorStop(.81,'#27334952');g.addColorStop(1,'#ffffffb0');
    c.fillStyle=g;c.beginPath();c.arc(x+16,y+16,15,0,2*pi);c.fill()
   }
  }else{
   const g=c.createLinearGradient(0,0,512,68);
   for(let [t,col] of [[0,'#c9eeff99'],[.16,'#a2dfff32'],[.27,'#f8ffffaa'],[.35,'#94c7ee4d'],[.62,'#5f94c144'],[.83,'#ffffff95'],[1,'#8ec2f357']])g.addColorStop(t,col);
   c.fillStyle=g;c.fillRect(0,0,512,512);
   for(let i=-200;i<780;i+=67){
    const dy=(i%3===0?143:-93);
    for(let offset of [0,4,12,28,33,48,50])line([0,i+offset],[512,i+offset+dy],offset?'#f5ffff6e':'#ffffffed',offset?1:3.7);
   }
  }
 });
 return mat(0xffffff,{map,transparent:type!=='sheet',depthWrite:type==='sheet',roughness:type==='sheet'?.91:.33,metalness:0})
}
const rooms={fridge:'KITCHEN',ac:'AC SET',desktop:'DESK 12',bed:'BEDROOM',rack:'IT ROOM',chair:'CHAIR',table:'TABLE',tv:'SCREEN',bike:'SCOOTER'};
function tag(p,name,x,y,z,w,part){
 const map=canvas(512,232,c=>{
  c.fillStyle='#fff9e9';c.fillRect(0,0,512,232);
  c.fillStyle='#112e4a';c.fillRect(0,0,512,78);
  c.fillStyle='#fff';c.font='bold 58px Arial';c.fillText('Gati',22,59);
  c.font='bold 38px Arial';c.fillText(part||'01 / 01',355,53);
  c.fillStyle='#192c43';c.font='bold 76px Arial';c.fillText(rooms[name],19,170,339);
  c.fillStyle='#e74e1f';
  for(let x of [393,454]){
   c.beginPath();c.moveTo(x,98);c.lineTo(x+27,132);c.lineTo(x-27,132);c.fill();c.fillRect(x-8,128,16,46)
  }
  for(let i=0;i<84;i++)c.fillRect(20+i*5.6,193,1+i%4,20)
 });
 mesh(p,new T.PlaneGeometry(w,w*.453),mat(0xffffff,{map,roughness:.92}),x,y,z)
}
function wrap(p,name,type){
 const sheet=type==='sheet',extra=sheet?0:type==='bubble'?.073:.137;
 const m=coating(type,['bike','chair','fridge','bed','table'].includes(name));
 const tape=mat(0xee6824,{roughness:.76}),edge=0x13263b;
 const [w,h,d]=bounds[name];
 function pack(x,y,z,W,H,D,options={}){
  const {bands=true,label=0,part,offset=0}=options;
  box(p,x,y,z,W+extra,H+extra,D+extra,m,Math.min(.085,W*.09,H*.2));
  if(!sheet)return;
  if(bands){
   const vertical=W>=H*.93, ribbon=Math.min(.126,Math.max(W,H)*.064);
   for(let s of [-1,1]){
    const X=x+(vertical?s*W*.33:0),Y=y+(vertical?0:s*H*.312);
    box(p,X,Y,z,vertical?ribbon:W+.028,vertical?H+.028:ribbon,D+.028,tape,.014);
    box(p,X,Y,z,vertical?ribbon*.44:W+.034,vertical?H+.034:ribbon*.44,D+.034,edge,.009);
    box(p,X,Y,z+D/2+.019,vertical?ribbon*1.24:.154,vertical?.154:ribbon*1.24,.017,0x3d464b,.008);
    box(p,X,Y,z+D/2+.032,vertical?ribbon*.62:.091,vertical?.103:ribbon*.62,.01,tape,.004);
   }
  }
  if(label)tag(p,name,x,y+offset,z+D*.5+.024,label,part);
 }
 if(name==='bike'){
  for(const x of [-1.13,1.17]){
   cyl(p,x,.419,0,.424+extra*.33,.69+extra,m,'z',64);
   if(sheet){
    mesh(p,new T.TorusGeometry(.38,.022,10,48),tape,x,.419,.347);
    box(p,x,.419,.35,.076,.827,.012,edge);
   }
  }
  // Each folded section follows the seat, the step-through and the handlebars.
  const cover=rows=>shell(p,rows.map(([x,y,Y,z])=>[x,y-extra*.35,Y+extra*.35,z+extra*.55]),m,.43);
  cover([[-1.72,.64,1.39,.291],[-1.42,.496,1.45,.41],[-.87,.439,1.436,.447],[-.32,.347,1.31,.424],[.035,.339,.935,.361],[.144,.348,.63,.351]]);
  cover([[-.08,.329,.632,.373],[.23,.312,.704,.386],[.418,.342,1.343,.406],[.61,.471,1.687,.43],[.889,.687,1.644,.432],[1.213,.793,1.362,.346],[1.49,.694,.932,.271],[1.639,.609,.786,.167]]);
  cover([[.39,1.641,1.926,.626],[.529,1.56,2.227,.737],[.817,1.542,2.258,.739],[1.128,1.588,1.933,.324]]);
  if(sheet){
   for(let x of [-1.34,-.38]){
    const y=x< -1?1.45:1.33;
    for(let off of [-.032,0,.032])pipe(group(p,off,0,0),[[x,.48,.389],[x,.66,.439],[x,1.19,.45],[x,y-.03,.36],[x,y+.016,0],[x,y-.03,-.36],[x,.89,-.449]],.024,off===0?edge:tape);
   }
   tag(p,name,-.875,.95,.462,.704);
   pipe(p,[[.406,1.78,.62],[.57,1.798,.75],[.83,1.802,.75],[1.13,1.812,.329]],.042,tape);
  }
 }else if(name==='ac'){
  pack(0,1.8,0,3.07,.82,.8,{label:.78,part:'01 / 02'});
  pack(-.23,.61,0,2,1.23,1.08,{label:.8,part:'02 / 02'})
 }else if(name==='desktop'){
  pack(0,1.179,0,2.22,1.301,.327,{label:.85,part:'01 / 02'});
  pack(0,.314,-.05,.38,.576,.26,{bands:false});
  pack(0,.088,0,.958,.145,.575,{bands:false});
  pack(1.59,.84,0,.8,1.68,1.224,{label:.63,part:'02 / 02'})
 }else if(name==='table'){
  pack(0,1.3,0,w,.26,d);
  for(let i of [-1,1])for(let j of [-1,1])pack(i*1.42,.61,j*.64,.21,1.25,.21,{bands:false});
  pack(-.96,.94,0,.91,.67,1.34,{label:.47})
 }else if(name==='chair'){
  pack(0,.216,0,w,.396,d);
  pack(0,.609,0,.34,.62,.34,{bands:false});
  pack(0,1,0,1.754,.373,1.44);
  for(let x of [-.775,.775])pack(x,1.34,0,.245,.541,.92,{bands:false});
  pack(0,1.888,-.55,1.51,1.512,.62,{label:.833,offset:.16})
 }else if(name==='bed'){
  pack(0,1.079,-.465,3.25,1.99,.422,{label:.93,offset:.391,part:'01 / 02'});
  pack(0,.241,.19,3.28,.461,1.212,{label:.77,part:'02 / 02'});
  for(let i=0;i<3;i++)pack(0,.573+i*.18,.19,3.21,.175,.4)
 }else pack(0,h/2,0,w,h,d,{label:Math.min(.98,w*.54)})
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

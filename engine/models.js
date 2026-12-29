import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';

const ink=0x182435,black=0x101318,metal=0xaebbc4,navy=0x064593,red=0xed5020,glass=0x153043,cream=0xfdf5e6,amber=0xffa729;
const pi=Math.PI, V=(...v)=>new T.Vector3(...v);
let renderer,scene,camera,model,baseYaw,plane,animated,shift,uncovered,panels;
function group(p,x=0,y=0,z=0){let o=new T.Group();p.add(o);o.position.set(x,y,z);return o}
const mat=(color,opts={})=>new T.MeshStandardMaterial({color,roughness:.52,metalness:color===metal?.66:.09,...opts});
function mesh(p,g,m,x,y,z){const o=new T.Mesh(g,m.isMaterial?m:mat(m));o.position.set(x,y,z);p.add(o);return o}
function box(p,x,y,z,w,h,d,m,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,3,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function ball(p,x,y,z,w,h,d,m){let o=mesh(p,new T.SphereGeometry(1,28,18),m,x,y,z);o.scale.set(w,h,d);return o}
function cyl(p,x,y,z,r,d,m,axis='z',n=36){
 let o=mesh(p,new T.CylinderGeometry(r,r,d,n),m,x,y,z);if(axis==='z')o.rotation.x=pi/2;if(axis==='x')o.rotation.z=pi/2;return o
}
function rod(p,a,b,r,m){const v=V(...b).sub(V(...a)),c=V(...a).addScaledVector(v,.5),o=cyl(p,...c,r,v.length(),m,'y',12);o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o}
function profile(p,pts,d,z,m,b=.015){
 const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
 const geo=new T.ExtrudeGeometry(s,{depth:d,bevelSegments:4,bevelSize:b,bevelThickness:b,bevelEnabled:b>0});
 return mesh(p,geo,m,0,0,z-d/2)
}
// Decode the original SafeGati lockup once for both live and pre-rendered textures.
let logo;
const brandReady=(async()=>{
 if(typeof document==="undefined"){
  const bytes=Uint8Array.from(atob(badgeData),c=>c.charCodeAt(0));
  logo=await createImageBitmap(new Blob([bytes],{type:"image/jpeg"}));
 }else{
  logo=new Image();logo.src="data:image/jpeg;base64,"+badgeData;
  await logo.decode();
 }
})();
function canvas(w,h,draw){const a=typeof document==='undefined'?new OffscreenCanvas(w,h):document.createElement('canvas');a.width=w;a.height=h;draw(a.getContext('2d'),w,h);let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex}
function sign(p,x,y,z,w,h,words,fg,bg,angle=0){
 const map=canvas(1000,Math.round(1000*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';
 if(words==='wordmark'){
 const h=W*.95*logo.height/logo.width;
 c.drawImage(logo,W*.025,(H-h)/2,W*.95,h);
 }else{c.font='bold '+Math.min(H*.65,W*1.55/words.length)+'px Arial';c.fillText(words,W/2,H*.52,W*.94)}
 });
 const o=mesh(p,new T.PlaneGeometry(w,h),mat(0xffffff,{map}),x,y,z);o.rotation.y=angle;return o
}
function wheel(p,x,y,z,r=.49,d=.32){
 const o=group(p,x,y,z),side=Math.sign(z)||1;
 o.scale.setScalar(r/.49);
 cyl(o,0,0,0,.479,d,black);
 for(const off of [-.113,-.056,0,.056,.113])cyl(o,0,0,off,.49,.045,0x22242a);
 const face=side*d/2;
 for(const [R,D,C] of [[.436,.014,0x20212a],[.31,.035,metal],[.268,.045,0x515c63],[.212,.06,metal],[.114,.103,ink],[.082,.117,metal]])cyl(o,0,0,face,R,D,C);
 for(let j=0;j<8;j++){const a=pi*j/4;for(const [R,S,C,offset] of [[.174,.036,ink,.035],[.094,.013,cream,.06]])cyl(o,R*Math.cos(a),R*Math.sin(a),face+side*offset,S,.01,C)}
}
function lorry(p,carrier=false,inside=false){
 const g=group(p),paint=mat(red,{metalness:.35,roughness:.24});
 box(g,0,.72,0,7.6,.38,1.82,ink,.06);
 for(let s of [-1,1]){
 for(const x of (carrier?[-3,-1.91,2.95]:[-2.55,2.95]))wheel(g,x,.49,s*.96);
 box(g,.1,.49,s*.96,2.85,.51,.32,0x39414b,.07);
 for(let y of [.39,.64]){box(g,-.1,y,s*1.13,2.98,.09,.07,metal);for(let i=-1.35;i<1.3;i+=.47)box(g,i,y,s*1.17,.19,.065,.02,amber)}
 box(g,-3.76,.64,s*.94,.14,.26,.34,red);
 }
 box(g,-1.12,1.01,0,5.66,.2,2.36,metal,.02);
 if(!inside){
 box(g,-1.12,3.58,0,5.63,.09,2.29,navy,.02);
 box(g,1.64,2.35,0,.09,2.55,2.29,navy);
 for(let s of [-1,1]){
 box(g,-1.12,2.35,s*1.121,5.63,2.55,.06,navy,.018);
 for(let i=0;i<36;i++)box(g,-3.79+i*.153,2.35,s*1.15,.062,2.43,.04,0x104e95,.008);
 for(let y of [1.13,3.59])box(g,-1.12,y,s*1.17,5.68,.083,.055,0x4372a1);
 for(let x of [-3.9,1.66])box(g,x,2.35,s*1.17,.085,2.53,.05,metal);
 box(g,-1.12,1.26,s*1.18,5.6,.068,.023,amber);
 sign(g,-1.12,2.43,s*1.18,4.55,1.36,'wordmark','#05396b','#ffffff',s>0?0:pi)
 }
 }else{
 box(g,-1.12,2.38,-1.12,5.6,2.57,.07,navy);
 for(let x=-3.85;x<1.69;x+=.27)box(g,x,2.38,-1.07,.046,2.52,.045,0x3478ac);
 box(g,-1.12,3.65,0,5.7,.08,2.34,navy);
 box(g,1.65,2.38,0,.12,2.5,2.3,navy);
 box(g,-1.12,2.4,1.16,5.6,2.5,.025,mat(0x78cfff,{transparent:true,opacity:carrier?.17:.05,depthWrite:false}));
 sign(g,-1.1,3.25,-1.03,1.79,.52,'wordmark','#05396b','#ffffff');
 for(let x of [-3.91,1.65])box(g,x,2.38,1.16,.08,2.54,.08,0x6fd1ff)
 }
 const cab=group(g);
 profile(cab,[[1.81,.98],[1.81,2.96],[3.35,2.98],[3.75,2],[3.77,1]],2.1,0,paint,.09);
 box(cab,2.66,3.02,0,1.53,.1,2.16,paint,.05);
 profile(cab,[[1.85,3.07],[1.85,3.57],[2.38,3.52],[3.16,3.07]],2,0,paint,.04);
 const shine=mat(glass,{metalness:.38,roughness:.13});
 box(cab,3.67,2.47,0,.08,.95,2.04,shine,.04).rotation.z=.38;
 for(let s of [-1,1]){
 profile(cab,[[2.04,2.02],[2.04,2.87],[3.3,2.87],[3.62,2.05],[3.2,1.92]],.04,s*1.15,shine,.025);
 box(cab,2.4,2.44,s*1.19,.043,.87,.035,ink);
 box(cab,2.015,1.95,s*1.151,.022,1.18,.021,0x973315);
 box(cab,3.575,1.76,s*1.155,.022,.48,.021,0xa03610);
 box(cab,2.13,1.82,s*1.17,.22,.062,.04,ink,.012);
 box(cab,2.86,1.5,s*1.166,1.83,.064,.03,amber);
 for(let y of [.64,.83]) box(cab,2.09,y,s*1.04,.55,.09,.28,metal);
 rod(cab,[3.25,2.83,s*1.15],[3.51,2.63,s*1.39],.037,ink);
 box(cab,3.51,2.41,s*1.4,.17,.46,.21,ink,.07);
 box(cab,3.89,1.07,s*.81,.095,.32,.5,cream,.043);
 box(cab,3.93,1.21,s*.85,.034,.06,.39,amber);
 for(let j=0;j<3;j++)box(cab,3.12,1.03+j*.045,s*1.157,.4,.021,.02,ink)
 }
 box(cab,3.86,1.36,0,.14,.76,1.35,ink,.049);
 for(let y=1.1;y<1.69;y+=.12)box(cab,3.94,y,0,.05,.038,1.27,metal);
 box(cab,3.97,1.46,0,.045,.23,.34,ink,.018);
 sign(cab,4,1.46,0,.33,.17,'SAFEGATI','#ffffff','#19253a',pi/2);
 box(cab,3.8,.77,0,.34,.28,2.35,metal,.05);
 box(cab,3.99,.76,0,.045,.19,.58,amber);
 for(let s of [-1,1])rod(cab,[3.86,1.95,s*.8],[3.76,2.22,s*.28],.016,black);
 return g
}
function car(p){
 const g=group(p),blue=mat(0xf55820,{roughness:.24,metalness:.35});
 profile(g,[[-1.96,.27],[-1.97,.83],[-1.51,1],[-.92,1.46],[.54,1.46],[1.27,.92],[1.98,.74],[2.02,.26]],1.52,0,blue,.075);
 profile(g,[[-1.57,.94],[-.93,1.41],[.55,1.41],[1.23,.94]],1.65,0,glass,.02);
 for(let s of [-1,1]){
 for(let x of [-1.26,1.29])wheel(g,x,.34,s*.82,.345,.25);
 for(let x of [-.46,.54])box(g,x,1.17,s*.856,.064,.49,.025,ink);
 for(let x of [-1.13,-.25])box(g,x,.81,s*.847,.185,.032,.036,metal);
 box(g,.85,.96,s*.96,.23,.125,.23,blue,.05);
 box(g,1.88,.7,s*.72,.32,.14,.26,cream,.05);
 box(g,-1.94,.79,s*.72,.21,.18,.27,0xaa1822,.03)
 }
 box(g,2.09,.45,0,.026,.26,1.15,ink);
 box(g,2.11,.45,0,.022,.14,.43,cream);
 return g
}
function transport(p,id){
 if(id==='inspect'){
 const body=car(p);body.rotation.y=-.34;
 for(let [x,y] of [[-1.39,1.1],[.45,1.69],[1.65,.98]]){
 const glyph=canvas(120,120,c=>{c.fillStyle='#14785e';c.beginPath();c.arc(60,60,55,0,7);c.fill();c.lineWidth=9;c.strokeStyle='white';c.stroke();c.beginPath();c.moveTo(32,60);c.lineTo(53,80);c.lineTo(87,40);c.stroke()});
 const icon=new T.Sprite(new T.SpriteMaterial({map:glyph,depthTest:false}));p.add(icon);icon.position.set(x,y,1);icon.scale.setScalar(.41)
 }return
 }
 const inside=id==='secure';
 lorry(p,true,inside);
 const c=car(p);
 if(inside){
 c.position.set(-1.1,1.11,0);
 for(const x of [-2.36,.19]){
 for(const z of [-.8,.8])box(p,x,1.14,z,1.1,.065,.46,0x506677);
 box(p,x,1.48,1,.35,.1,.2,amber);
 for(let d of [-1,1]){
 box(p,x+d*.36,1.17,.8,.2,.15,.49,amber);
 rod(p,[x+d*.48,1.13,1.03],[x+d*.15,1.49,1.03],.045,amber)
 }}
 }else{
 // First part of the ramp rises into the open rear of the transporter.
 const a=.246;
 const ramp=group(p,-3.95,1.055,0);ramp.rotation.z=a;
 box(ramp,-2.13,0,0,4.35,.105,2.18,metal);
 for(let i=0;i<21;i++)box(ramp,-i*.21,.061,0,.045,.028,2.14,ink);
 for(let z of [-1.08,1.08])box(ramp,-2.13,.06,z,4.3,.09,.055,amber);
 c.position.set(-4.18,.915,0);c.rotation.z=.148;shift=c;
 }
}

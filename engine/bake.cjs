const {chromium}=require('playwright'),fs=require('node:fs');
const turns=process.argv.includes('--turns');
const plans=require('./stages.json');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage({reducedMotion:'reduce'});p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,280))});
 const dest='../docs/assets/models/';fs.mkdirSync(dest,{recursive:true});
 await p.goto(require('node:url').pathToFileURL(process.cwd()+'/../docs/index.html').href);await p.addScriptTag({path:'../docs/assets/scene3d.js'});
 await p.evaluate(()=>window.safeGatiReady);
 if(process.argv.length===2 || process.argv.includes('vase')){
 const bubbles=await p.evaluate(()=>{
  // One projected bubble texture keeps the SVG light during the wrap reveal.
  const canvas=document.createElement("canvas");
  canvas.width=1320;canvas.height=1086;
  const ctx=canvas.getContext("2d");
  ctx.scale(3,3);
  const air=ctx.createRadialGradient(-1.6,-2.3,0,0,0,5.6);
  for(const [pos,c] of [[0,"#ffffff98"],[.56,"#effaff12"],[.84,"#35485d4d"],[1,"#ffffffbd"]])air.addColorStop(pos,c);
  const profile=[[47,39],[55,48],[71,48],[87,39],[103,37],[115,41],[129,55],
    [142,76],[157,91],[176,99],[193,102],[207,103],[222,101],[241,94],
    [261,81],[279,60],[291,56],[299,53]];
  const round=x=>Math.round(x*10)/10;
  let segment=1;
  for(let row=0;row<24;row++){
    const y=51+row*10.45;
    while(profile[segment][0]<y)segment++;
    const [y0,r0]=profile[segment-1], [y1,r1]=profile[segment];
    const radius=r0+(r1-r0)*(y-y0)/(y1-y0);
    const arc=Math.round(Math.PI*radius/12);
    for(let i=0;i<arc;i++){
      const angle=Math.PI*((i+(row%2 ? .75 : .25))/arc-.5);
      const depth=Math.cos(angle);
      const x=round(220+radius*Math.sin(angle));
      const top=round(y+radius*.092*depth);
      ctx.save();ctx.translate(x,top);ctx.scale(.24+.76*depth,1);
      ctx.fillStyle=air;ctx.beginPath();ctx.arc(0,0,5.35,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle="#ffffffac";ctx.lineWidth=.55;ctx.stroke();
      ctx.strokeStyle="white";ctx.lineWidth=1.2;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(0,0,3.9,3.4,4.62);ctx.stroke();ctx.restore();
    }
  }
  return canvas.toDataURL("image/webp",.93);
 });
 fs.writeFileSync(dest+'vase-bubbles.webp',Buffer.from(bubbles.split(',')[1],'base64'));
 }
 for(let [name,line] of Object.entries(plans)){
 if(!turns&&process.argv.length>2&&!process.argv.includes(name))continue;
 const items=line.split(' ');
 if(turns||process.argv.length===2||process.argv.includes(name)){
  // An instant first tap even on devices still starting the WebGL context.
  const still=await p.evaluate(([name,list])=>{
    const hero=name==='hero',key=name+':'+list[0]+':'+list.join(',');
    const fn=window.gatiDraw(key,hero?736:528,hero?421:435);
    return fn(1,hero?-.36:-.51).toDataURL('image/webp',.86);
  },[name,items]);
  fs.writeFileSync(dest+name+'-turn.webp',Buffer.from(still.split(',')[1],'base64'));
  if(turns)continue;
 }
 for(const id of items){
 const src=await p.evaluate(([name,id,list])=>{const hero=name==='hero';const key=name+':'+id+':'+list.join(',');const fn=window.gatiDraw(key,hero?1472:792,hero?842:652);return fn().toDataURL('image/webp',.93)},[name,id,items]);
 if(!src.includes('image/webp'))throw Error(src.slice(0,30));
 fs.writeFileSync(dest+name+'-'+id+'.webp',Buffer.from(src.split(',')[1],'base64'))
 if(name==='hero'){
  const small=await p.evaluate(()=>window.gatiDraw('hero:cover:cover',776,444)().toDataURL('image/webp',.88));
  fs.writeFileSync(dest+'hero-cover-small.webp',Buffer.from(small.split(',')[1],'base64'));
 }
 }console.log(name)
 }
}finally{await b.close()}})()

const {chromium}=require('playwright'),fs=require('node:fs');
const plans=require('./stages.json');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});try{
 const p=await b.newPage();p.on('pageerror',e=>console.log(e.message));p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,280))});
 const dest='../docs/assets/models/';fs.mkdirSync(dest,{recursive:true});
 await p.goto(require('node:url').pathToFileURL(process.cwd()+'/../docs/index.html').href);await p.addScriptTag({path:'../docs/assets/scene3d.js'});
 for(let [name,line] of Object.entries(plans)){
 if(process.argv.length>2&&!process.argv.includes(name))continue;
 const items=line.split(' ');
 for(const id of items){
 const src=await p.evaluate(([name,id,list])=>{const hero=name==='hero';const key=name+':'+id+':'+list.join(',');const fn=window.gatiDraw(key,hero?1472:792,hero?842:652);return fn().toDataURL('image/webp',.93)},[name,id,items]);
 if(!src.includes('image/webp'))throw Error(src.slice(0,30));
 fs.writeFileSync(dest+name+'-'+id+'.webp',Buffer.from(src.split(',')[1],'base64'))
 }console.log(name)
 }
}finally{await b.close()}})()

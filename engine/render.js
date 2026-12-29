function init(){
 renderer=new T.WebGLRenderer({canvas:typeof document==='undefined'?new OffscreenCanvas(1,1):undefined,alpha:true,antialias:true,preserveDrawingBuffer:true});
 renderer.localClippingEnabled=true;
 scene=new T.Scene();
 camera=new T.OrthographicCamera(-5,5,4,-4,.01,100);
 const env=new T.PMREMGenerator(renderer),room=new RoomEnvironment();
 scene.environment=env.fromScene(room,.04).texture;
 room.dispose();env.dispose();
 scene.environmentIntensity=.63;
 scene.add(new T.HemisphereLight(0xfffaff,0xcdd7eb,.92));
 for(let [x,y,z,i,c] of [[5,8,4,2.2,0xffeed8],[-6,3,-5,2.8,0xffd7a6],[-3,2,5,.65,0xd0e7ff]]){
 const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)
 }
}
function clear(){
 if(!model)return;
 scene.remove(model);
 model.traverse(o=>{if(!o.material)return;o.geometry.dispose();o.material.map?.dispose();o.material.dispose()})
}
function draw(key,width,height){
 if(!renderer)init();clear();
 const [name,id,steps]=key.split(':');
 model=group(scene);panels=null;uncovered=null;animated=null;shift=null;
 const hero=name==='hero',load=id==='load',rolling=name==='car'&&id==='ramp';
 if(hero)lorry(model);
 else if(name==='car')transport(model,id);
 else freight(model,name,id,steps.split(','));
 const bounds3=new T.Box3().setFromObject(model),mid=bounds3.getCenter(V()),size=bounds3.getSize(V());
 const yaw=hero?.52:rolling?-.38:id==='secure'?.06:load?-.42:name==='bike'?.58:name==='car'?.7:.48;
 baseYaw=yaw;
 const pitch=hero?.122:load?.24:id==='secure'?.13:name==='bed'?.41:.225;
 const ratio=width/height;
 const span=Math.max((size.x*Math.cos(yaw)+size.z*Math.abs(Math.sin(yaw)))/ratio,size.y*Math.cos(pitch)+Math.sin(pitch)*(size.z*Math.cos(yaw)+size.x*Math.abs(Math.sin(yaw))))*(hero?1.036:load||name==='car'?1.065:1.22);
 camera.left=-span*ratio/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-span/2;camera.updateProjectionMatrix();
 renderer.setSize(width,height,false);
 const shape=canvas(256,256,c=>{let gr=c.createRadialGradient(128,128,0,128,128,128);gr.addColorStop(0,'#161522ae');gr.addColorStop(.58,'#12121c6a');gr.addColorStop(1,'#10121c00');c.fillStyle=gr;c.fillRect(0,0,256,256)});
 mesh(model,new T.PlaneGeometry(size.x*1.33,size.z*1.52),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:shape}),mid.x,bounds3.min.y-.005,mid.z).rotation.x=-pi/2;
 plane=new T.Plane(V(0,-1,0),0);
 animated?.traverse(o=>{if(o.material)o.material.clippingPlanes=[plane]});
 const reverse=new T.Plane(V(0,1,0),0);
 uncovered?.traverse(o=>{if(o.material)o.material.clippingPlanes=[reverse]});
 const start=shift?.position.clone();
 const plankY=panels?.children.map(o=>o.position.y);
 return function frame(t=1,turn=0){
 const a=baseYaw+turn;
 camera.position.set(mid.x+24*Math.sin(a),mid.y+24*Math.tan(pitch),mid.z+24*Math.cos(a));camera.lookAt(mid);
 plane.constant=-.22+(size.y+.55)*t;
 reverse.constant=-plane.constant;
 // The rails start spread apart, then settle into one bundle in front of the headboard.
 if(panels)panels.children.forEach((o,i)=>{
   o.position.y=plankY[i]+(1-t)*(i<5?.12*i:.25);
   o.rotation.y=(1-t)*(i<5?(i-2)*.21:.57);
 });
 if(shift){shift.position.copy(start);const d=1-t;
 if(rolling){shift.position.x-=3.15*d;shift.position.y-=.698*d;shift.rotation.z=.148+Math.sin(d*pi)*.09}
 else{shift.position.x-=2.62*d;shift.position.y-=Math.max(0,d-.36)*.79;shift.rotation.z=Math.min(.32,d*.6)}
 }
 renderer.render(scene,camera);
 return renderer.domElement
 }
}
// Use the same scene builder in the website worker and the offline renderer.
if(typeof document!=="undefined"){window.gatiDraw=draw;window.safeGatiReady=brandReady;}
else {
 let key,frame;
 self.onmessage=async ({data})=>{
  try{
   await brandReady;
   if(key!==data.key){
    frame=draw(data.key,data.width,data.height);
    key=data.key;
   }
   const surface=frame(data.t,data.turn);
   const bitmap=surface.transferToImageBitmap();
   self.postMessage({bitmap},[bitmap]);
  }catch(error){self.postMessage({error:String(error)})}
 };
}

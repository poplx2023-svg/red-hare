// A thin lens with a plane of focus through the subject. Each exposure
// projects the world from a different point on the aperture. The image
// converges in linear light while gameplay, cloth and particles stand still.
function photoStudio(){
 const bar=$('photo'),meter=$('meter'),clip=$('shutter'),readouts=bar.querySelectorAll('output');
 let distTo=5.8,theta=0,phi=0,pan=0,rise=0,mm=42,stop=2.8,bias=0,light=0;
 let surveyBase=V(),restoreFog=0;
 let total=0,count=0,save=false,drag=null,subject='Free',lastSave=null;
 const panel=bar.querySelector('footer'),frame=$('framing');
 const pivot=V(),at=V(),eye=V(),dx=V(),dy=V(),forward=V(),groundProbe=V();
 let oldFov=54,oldZoom=1,oldExposure=1,changed=false;
 const smoothLight=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear');
 let accum=null,activeLens=false;
 const full=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const finalStage=new T.ShaderMaterial({
  uniforms:{plate:{value:null},weight:{value:1}},depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 p;uniform sampler2D plate;uniform float weight;
   void main(){
    gl_FragColor=vec4(texture2D(plate,p).rgb*weight,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 let plane=new T.Mesh(new T.PlaneGeometry(2,2),finalStage);plane.frustumCulled=false;full.add(plane);
 const keysDown=new Set();
 function redraw(){
  count=0;changed=true;meter.textContent=localText('Focusing');clip.disabled=true;
  if(lastSave){URL.revokeObjectURL(lastSave);lastSave=null}
 }
 function enter(){
  if(paused==='photo')return;
  if(paused==='pause')storeOptions();
  if(!paused)resumeLook=freeLook||wasLocked||document.pointerLockElement===cv;
  restoreFog=scene.fog.density;oldFov=camera.fov;oldZoom=camera.zoom;oldExposure=renderer.toneMappingExposure;
  fordCard.hidden=true;clearKeys();paused='photo';if(document.pointerLockElement)document.exitPointerLock();
  bar.hidden=false;bar.classList.remove('hideTools');frame.hidden=true;
  toggle('veil',false);$('hud').classList.add('hidden');$('shade').hidden=true;
  panel.scrollLeft=0;keysDown.clear();save=false;
  const c=camera;
  c.getWorldDirection(forward);distTo=camDist;
  pivot.copy(c.position).addScaledVector(forward,distTo);
  phi=Math.asin(clamp(-forward.y,-1,1));theta=atan2(-forward.x,-forward.z);
  mm=12/Math.tan(oldFov*PI/360);light=pan=rise=bias=0;stop=2.8;
  subject='Free';
  activeLens=smoothLight&&quality>=.9;
  $('iris').hidden=$('focusPlane').hidden=!activeLens;
  bar.querySelector('.camera-note').textContent=localText(activeLens?'Drag to orbit  ·  Scroll to move  ·  V hides controls':'Fast mode  ·  Drag to orbit  ·  Scroll to move');
  redraw()
 }
 function leave(){
  paused='';bar.hidden=true;frame.hidden=true;$('shade').hidden=false;
  camera.fov=oldFov;camera.zoom=oldZoom;camera.updateProjectionMatrix();renderer.toneMappingExposure=oldExposure;
  accum?.dispose();accum=null;finalStage.uniforms.plate.value=null;
  if(lastSave)URL.revokeObjectURL(lastSave);lastSave=null;
  drag=null;save=false;keysDown.clear();clearKeys();acc=0;lastMirror=-100;last=performance.now();
  for(let u of units){u.obscure=0;u.occluded=false}
  if(resumeLook)grab();
  draw(0)
 }
 function preset(mode){
  pan=rise=bias=0;subject=mode;theta=P.yaw+PI-.38;phi=.02;
  if(mode==='Aerial'){
   let target=P,nearest=180;
   for(let s of sites.slice(0,6)){
    let l=dist(P,s);
    if(l<nearest){target=s;nearest=l}
   }
   pivot.set(target.x,target.y+2.4,target.z);
   surveyBase.copy(pivot);theta=.563;phi=.71;
   distTo=target.kind==='city'?166:target.kind==='village'?118:127;mm=26;stop=16
  }else if(mode==='Portrait'){
   pivot.set(0,.105,-.074);hero.head.localToWorld(pivot);
   theta+=.191;distTo=1.94;mm=69;stop=4;phi=-.023
  }else{
   pivot.set(P.x,P.y+(P.mounted?1.82:1.21),P.z);
   if(mode==='Rider'){theta=P.yaw+PI-.88;if(!P.bow)pivot.y+=P.mounted?.20:.22;distTo=P.mounted?9.28:7.31;mm=42;stop=2.8;phi=-.048}
   if(mode==='Vista'){theta=yaw-.57;distTo=14.8;mm=22;stop=11;phi=.29}
  }
  redraw()
 }
 function change(which,dir){
  if(which==='focal')mm=clamp(Math.round(mm+dir*4),16,120);
  if(which==='focus')bias=clamp(bias+dir*max(distTo*.024,.035),-distTo+.26,32);
  if(which==='height')rise=clamp(rise+dir*.18,-2.5,8);
  if(which==='light')light=clamp(light+dir*.25,-2,2);
  if(which==='stop'){
   let f=[1.2,1.6,2,2.8,4,5.6,8,11,16,32];
   stop=f[clamp(f.indexOf(stop)+dir,0,f.length-1)]
  }
  redraw()
 }
 function position(){
  const fov=Math.atan(12/mm)*360/PI;
  camera.fov=fov;camera.zoom=1;camera.updateProjectionMatrix();
  dx.set(cos(theta),0,-sin(theta));
  at.copy(pivot).addScaledVector(dx,pan);at.y+=rise;
  at.y=max(at.y,ground(at.x,at.z)+.31);
  forward.set(sin(theta)*cos(phi),sin(phi),cos(theta)*cos(phi));
  const aerial=subject==='Aerial';
  bar.querySelector('.camera-note').textContent=localText(aerial?'Drag to orbit  ·  Scroll to zoom  ·  WASD to pan':activeLens?'Drag to orbit  ·  Scroll to move  ·  V hides controls':'Fast mode  ·  Drag to orbit  ·  Scroll to move');
  let actual=distTo;
  if(!aerial)for(let k=.12;k<distTo+.08;k+=.08){
   groundProbe.copy(at).addScaledVector(forward,min(k,distTo));
   let {x,y,z}=groundProbe,obs=tiles.get(tileID(x,z));
   if(y<ground(x,z)+.18||cameraLintel(x,y,z)||obs?.some(b=>b.active&&abs(x-b.x)<b.w+(b.court?.812:.14)&&abs(z-b.z)<b.d+(b.court?.812:.14)&&b.base+b.h+.15>y)){actual=max(.2,k-.14);break}
  }
  eye.copy(at).addScaledVector(forward,actual);
  if(aerial){
   eye.y=max(eye.y,ground(eye.x,eye.z)+26);
   actual=eye.distanceTo(at);forward.subVectors(eye,at).normalize()
  }
  dy.crossVectors(forward,dx);
  scene.fog.density=restoreFog*(aerial?.444:1);
  setSunAtlas(aerial?at:P,aerial?clamp(actual*1.124,85,289):32);
  for(let s of allSites)s.obj.group.visible=dist(aerial?at:P,s)<(aerial?525:385);
  if(aerial){
   for(let s of allSites)if(s.obj.group.visible)s.obj.update?.(t,night)
  }
  lastForest.x=Infinity;
  camera.position.copy(eye);camera.lookAt(at);camera.updateMatrixWorld(true);
  screenSight.value=0;trees(true,aerial?at:P);sky.position.copy(eye);lastMirror=-100;mirrorRiver(aerial);
  hero.horse.visible=true;visibleUnits=columns(true);showHorses(visibleUnits.concat(remounts),t,camera);
  showArmy(visibleUnits,t,camera);showVillagers(battle?[]:locale,t,camera);
  blobShadows();renderer.toneMappingExposure=oldExposure*pow(2,light);
  let focus=max(.25,actual+bias);
  readouts[0].textContent=Math.round(mm)+' mm';readouts[1].textContent='ƒ / '+stop;
  readouts[2].textContent=focus.toFixed(2)+' m';readouts[3].textContent=(rise>0?'+':'')+rise.toFixed(1)+' m';
  readouts[4].textContent=(light>0?'+':'')+light.toFixed(2)+' EV';
  for(let el of bar.querySelectorAll('[data-preset]'))el.classList.toggle('selected',el.dataset.preset===subject);
  total=activeLens?48:1;
  if(activeLens&&(!accum||accum.width!==cv.width||accum.height!==cv.height)){
   accum?.dispose();accum=new T.WebGLRenderTarget(cv.width,cv.height,{type:T.HalfFloatType,depthBuffer:false,magFilter:T.NearestFilter,minFilter:T.NearestFilter});
   finalStage.uniforms.plate.value=accum.texture
  }
  changed=false
 }
 function shoot(){
  if(count<total){save=true;return}
  const link=document.createElement('a');
  link.download='Red-Hare-'+subject+'-day-'+(day+1)+'.png';
  if(lastSave)link.href=lastSave;
  else link.href=cv.toDataURL('image/png');
  link.click()
 }
 function tickPhoto(dt){
  let side=+keysDown.has('ArrowRight')-keysDown.has('ArrowLeft');
  let up=+keysDown.has('ArrowDown')-keysDown.has('ArrowUp');
  let slide=+keysDown.has('KeyD')-keysDown.has('KeyA');
  let tilt=+keysDown.has('KeyW')-keysDown.has('KeyS');
  if(side||up||slide||tilt){
   theta-=side*dt;phi=clamp(phi+up*dt,subject==='Aerial'?.37:-1.23,subject==='Aerial'?1.54:1.45);
   if(subject==='Aerial'){
    const step=distTo*dt*.39;
    pivot.x=clamp(pivot.x+step*(slide*cos(theta)-tilt*sin(theta)),max(-451,surveyBase.x-184),min(451,surveyBase.x+184));
    pivot.z=clamp(pivot.z-step*(slide*sin(theta)+tilt*cos(theta)),max(-451,surveyBase.z-184),min(451,surveyBase.z+184));
    pivot.y=ground(pivot.x,pivot.z)+2.4
   }else{
   pan=clamp(pan+slide*dt*1.84,-7,7);rise=clamp(rise+tilt*dt*1.84,-2.5,8);}
   redraw()
  }
  if(changed)position();
  if(count===total)return;
  if(!activeLens)paint();
  else{
   let focal=max(.25,at.distanceTo(eye)+bias);
   let angle=2.3999632297*count,r=mm*.0005/stop*sqrt(count/(total-1));
   let x=cos(angle)*r,y=sin(angle)*r;
   camera.position.copy(eye).addScaledVector(dx,x).addScaledVector(dy,y);
   camera.updateProjectionMatrix();
   let p=camera.projectionMatrix.elements;
   p[8]=-x*p[0]/focal+2*((.5+count*.754877666)%1-.5)/cv.width;
   p[9]=-y*p[5]/focal+2*((.5+count*.569840296)%1-.5)/cv.height;
   camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   camera.updateMatrixWorld(true);
   const shadows=renderer.shadowMap.autoUpdate;
   renderer.shadowMap.autoUpdate=count===0;
   paint(accum,count);
   renderer.shadowMap.autoUpdate=shadows;
   finalStage.uniforms.weight.value=1/(count+1);
   renderer.render(full,flat)
  }
  count++;
  meter.textContent=count<total?localText('Refining · ')+Math.floor(100*count/total)+'%':cv.width+' × '+cv.height;
  if(count===total){
   const stamp=++captureToken;
   cv.toBlob(blob=>{
    if(paused!=='photo'||stamp!==captureToken||count!==total||!blob)return;
    if(lastSave)URL.revokeObjectURL(lastSave);
    lastSave=URL.createObjectURL(blob);clip.disabled=false;if(save){save=false;shoot()}
   },'image/png')
  }
 }
 let captureToken=0;
 bar.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.preset)preset(btn.dataset.preset);
  if(btn.dataset.field)change(btn.dataset.field,+btn.value);
  if(btn.id==='shutter')shoot();
  if(btn.id==='returnGame')leave();
  if(btn.id==='gridToggle')frame.hidden=!frame.hidden
 });
 function key(e){
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  let k=e.code;
  if(!e.repeat){
   if(k==='Escape'||k==='KeyO')return leave();
   if(k==='KeyV')bar.classList.toggle('hideTools');
   if(k==='KeyG')frame.hidden=!frame.hidden;
   if(k==='Digit1')preset('Portrait');
   if(k==='Digit2')preset('Rider');
   if(k==='Digit3')preset('Vista');
   if(k==='Digit4')preset('Aerial');
   if(k==='KeyX'&&lastSave)shoot()
  }
  if(k.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(k)){
   e.preventDefault();keysDown.add(k)
  }
 }
 addEventListener('keyup',e=>keysDown.delete(e.code));
 addEventListener('blur',()=>{drag=null;keysDown.clear()});
 addEventListener('resize',()=>{if(paused==='photo')redraw()});
 cv.addEventListener('pointerdown',e=>{
  if(paused!=='photo')return;
  drag={x:e.clientX,y:e.clientY,id:e.pointerId};cv.setPointerCapture(e.pointerId)
 });
 cv.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id||paused!=='photo')return;
  theta-=(e.clientX-drag.x)*.006;phi=clamp(phi+(e.clientY-drag.y)*.005,subject==='Aerial'?.37:-1.23,subject==='Aerial'?1.54:1.45);
  drag.x=e.clientX;drag.y=e.clientY;redraw()
 });
 cv.addEventListener('lostpointercapture',()=>drag=null);
 cv.addEventListener('wheel',e=>{
  if(paused!=='photo')return;
  if(e.shiftKey)change('focus',Math.sign(e.deltaY||e.deltaX));
  else{distTo=clamp(distTo*exp(clamp(e.deltaY*.0016,-.5,.5)),subject==='Aerial'?48:.75,subject==='Aerial'?298:29);redraw()}
 },{passive:true});
 return {enter,leave,key,step:tickPhoto}
}
const studio=photoStudio();

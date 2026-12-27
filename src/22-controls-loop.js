// A riverside practice ride uses the actual campaign river, horse, controls
// and renderer. On return restore the campaign transforms and calendar.
let excursion=null,trackingAngle=0,flank=0;
const fordCard=document.createElement('div');
fordCard.hidden=true;fordCard.id='fordCard';
fordCard.style.cssText='position:absolute;bottom:5%;left:50%;transform:translateX(-50%);background:linear-gradient(90deg,transparent,#171510b8 13%,#18150ed9 50%,#171510b8 87%,transparent);padding:10px 7%;width:min(100%,880px);box-sizing:border-box;text-align:center;pointer-events:none;color:#f6e6cd;text-shadow:0 1px 3px #131111;font:clamp(11px,1.1vw,17px)/1.7 system-ui;letter-spacing:.045em';
document.body.append(fordCard);
function atBank(){
 const z=146.6,x=riverX(z)-22.7;
 clearKeys();resetFlight();bowBlend=0;lockTarget=null;
 Object.assign(P,{x,z,y:ground(x,z),mounted:true,speed:0,turn:0,hit:0,attack:0,dodge:0,bow:false,stamina:100,block:false,yaw:-PI/2});
 Object.assign(H,{x,z,y:P.y,retreat:0,speed:0,phase:0,yaw:P.yaw,calling:false,stamina:horseMax(),tired:false});
 hour=16.34;weather=wet=0;weatherAt=Infinity;
 yaw=P.yaw;pitch=.067;cy=P.y;lift=2.11;flank=-1;trackingAngle=-1.149;
 camDist=zoom=5.38;excursion.time=null;excursion.end=null;shake=0;uiOn=true;posedAt=-1;
}
function crossRiver(){
 if(paused==='pause')closePanel();
 if(excursion){
  const a=excursion;
  clearKeys();Object.assign(P,a.player);Object.assign(H,a.horse);
  hour=a.hour;day=a.day;weather=a.weather;weatherAt=a.weatherAt+(t-a.t);wet=a.wet;
  yaw=a.yaw;pitch=a.pitch;camDist=a.distance;zoom=a.zoom;lift=a.lift;cy=P.y;
  uiOn=a.ui;intro=a.intro;flank=a.flank;trackingAngle=a.angle;
  autoAt=a.autoAt+(t-a.t);noteEnd=0;
  lockTarget=a.target;followCart=a.follow;bowBlend=a.bow;
  excursion=null;resetFlight();fordCard.hidden=true;
  shake=0;posedAt=-1;nearby();hudKey='';acc=0;return
 }
 if(battle||ridingSchool.running||leap.active||P.attack||P.dodge||hasCargo()){
  note(han?'离开战斗、护送或试炼后再试骑':'Finish combat, escort or trial first');return
 }
 save();
 excursion={player:{...P},horse:{...H},hour,day,weather,wet,weatherAt,yaw,pitch,distance:camDist,
   zoom,lift,ui:uiOn,intro,flank,angle:trackingAngle,t,autoAt,target:lockTarget,follow:followCart,bow:bowBlend};
 followCart=false;intro=false;started=true;atBank()
}
function fordControls(k,repeat){
 if(k==='KeyY'&&(!paused||paused==='pause')){if(!repeat)crossRiver();return true}
 if(!paused&&k==='KeyZ'&&P.mounted&&!battle&&!P.bow){
  if(!repeat)flank=flank===0?-1:flank===-1?1:0;
  return true
 }
 if(!excursion)return false;
 if(paused==='pause'){
  if(k==='KeyR'){closePanel();atBank();return true}
  if(k==='KeyO'||k==='KeyP'||k==='Escape')return false;
  return true
 }
 if(paused)return false;
 if(k==='KeyR'&&!repeat){atBank();return true}
 return !['ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyP','KeyJ','KeyK','KeyO','KeyV','KeyX','Space','Escape'].includes(k)
}
function tickFord(){
 move();
 if(excursion.time===null&&abs(P.speed)>.15)excursion.time=t;
 if(excursion.time!==null&&P.x>riverX(146.6)+18.3&&abs(P.z-146.6)<11&&excursion.end===null&&!leap.active){
   excursion.end=t-excursion.time;sfx('horn')
 }
}
function fordHUD(){
 $('hud').classList.add('hidden');fordCard.hidden=!uiOn||!!paused;
 if(fordCard.hidden)return;
 const running=excursion.time!==null,done=excursion.end!==null;
 const text=done?(han?'已渡河':'Across'):han?'汜水试骑':'River ride';
 const time=running?' &nbsp; '+(done?excursion.end:t-excursion.time).toFixed(2)+' s':'';
 const urge=han?'Shift + W 直驰对岸':'Shift + W to cross';
 markup('fordCard','<b style="font:600 1.22em Georgia,STSong,serif;color:#ffd796">'+text+time+'</b><br>'+
   '<span style="display:inline-flex;flex-wrap:wrap;column-gap:1.25em;justify-content:center">'+
   (done?[]:[urge]).concat(han?['Z 换机位','O 拍照','V 隐藏','R 重来','Y 返回']:['Z View','O Photo','V Hide','R Retry','Y Return']).map(x=>'<span style="white-space:nowrap">'+x+'</span>').join('')+'</span>')
}
function riverMenu(){
 return headingBox(han?'赤兔':'Red Hare',han?'汜水试骑':'River ride')+
 desc(han?'沿浅滩直驰对岸。试骑不改变战役进度。':'Ride straight across the shallows. Your campaign is held at the point you left it.')+
 btn('Resume',closePanel,'P',true,'primary')+btn('Photo mode',studio.enter,'O')+
 btn(han?'再骑一次':'Try again',()=>{closePanel();atBank()},'R')+
 btn(han?'回到战役':'Return to campaign',crossRiver,'Y')
}


function resize(){
 let r=min(devicePixelRatio,Math.sqrt(2180000/(innerWidth*innerHeight)))*quality;
 renderer.setPixelRatio(r);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
addEventListener('resize',resize);restoreOptions();resize();
let edgeLook=0,edgeTilt=0;
function clearKeys(){edgeLook=edgeTilt=0;P.draw=0;drawStart=false;freeLook=false;for(let k in keys)keys[k]=false;mouseAttack=mouseBlock=false;swingUntil=0}
addEventListener('blur',()=>{clearKeys();if(started&&!paused)menu('pause')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearKeys()});
cv.addEventListener('contextmenu',e=>e.preventDefault());
let resumeLook=false,freeLook=false,wasLocked=false,looked=false;
const lookHint=()=>!looked&&intro&&!battle&&!place&&!freeLook&&!document.pointerLockElement;
document.addEventListener('pointerlockchange',()=>{
 const locked=document.pointerLockElement===cv;edgeLook=edgeTilt=0;
 if(wasLocked&&!locked&&!paused){freeLook=false;menu('pause')}
 wasLocked=locked
});
function grab(mouse=true){
 started=true;unmute();
 if(!mouse||document.pointerLockElement===cv)return;
 freeLook=true;looked=true;
 try{cv.requestPointerLock?.()?.catch(()=>{})}catch{}
}
cv.addEventListener('mousedown',e=>{
 if(paused)return;
 const enabling=!e.button&&lookHint()&&uiOn&&!P.bow;
 grab();if(enabling)return;
 if(!e.button){mouseAttack=true;swingUntil=t+.23}if(e.button===2)mouseBlock=true
});
addEventListener('mouseup',e=>{if(!e.button)mouseAttack=false;if(e.button===2)mouseBlock=false});
addEventListener('mousemove',e=>{
 if(paused||!(document.pointerLockElement===cv||freeLook||e.buttons===4||started&&e.buttons))return;
 // File previews and some embedded browsers refuse pointer capture.
 // Keep continuous turns available at the viewport edge in that case.
 if(freeLook&&!document.pointerLockElement){
  edgeLook=smooth(16,1,e.clientX)-smooth(innerWidth-16,innerWidth-1,e.clientX);
  edgeTilt=smooth(innerHeight-16,innerHeight-1,e.clientY)-smooth(16,1,e.clientY)
 }
 if(abs(e.movementX)>500||abs(e.movementY)>500)return;
 yaw-=sensitivity*e.movementX*(P.bow?.0018:.003);pitch=clamp(pitch+sensitivity*e.movementY*(P.bow?.00155:.0027),P.bow?-.68:-.26,1.04)
});
cv.addEventListener('wheel',e=>{if(!paused)zoom=clamp(zoom+e.deltaY*.006,3.6,10)},{passive:true});
addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 let k=e.code;if(k==='KeyL'&&paused!=='photo'){if(!e.repeat)toggleLanguage();return}if(paused==='photo'){studio.key(e);return}
 if(fordControls(k,e.repeat)){e.preventDefault();if(!paused)unmute();return}
 if(paused==='pause'&&!e.shiftKey&&['Tab','KeyM','KeyH','KeyO'].includes(k)){
  e.preventDefault();if(e.repeat)return;
  if(k==='KeyO')studio.enter();
  else menu(k==='Tab'?'company':k==='KeyM'?'map':'help');
  return
 }
 if(paused&&k==='Tab'&&(!['report','settlement','company'].includes(paused)||e.shiftKey))return;
 if(!paused&&['Tab','Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
 if(e.repeat)return;
 if(paused){if(k==='Tab'&&['report','settlement','company'].includes(paused)){e.preventDefault();if(paused==='company')closePanel();else menu('company');return}if(['Escape','KeyP','Tab','KeyM','KeyB','KeyI','KeyE','KeyH','KeyT','KeyN'].includes(k))closePanel();return}
 started=true;unmute();keys[k]=true;
 if(k==='KeyJ')swingUntil=t+.22;
 if(k==='KeyF')mount();
 if(k==='KeyQ')changeArm();
 if(k==='KeyC')escortKey();
 if(k==='Digit4')cycleRiders();
 if(k==='Space')dodge();
 if(k==='KeyX')jumpHorse();
 if(k==='KeyU'){valor.use();valor.draw()}
 if(k==='KeyE')interact();
 if(k==='KeyT')greet();
 if(k==='KeyO')return studio.enter();
 if(k==='KeyP'||k==='Escape')menu('pause');
 if(k==='KeyM')menu('map');
 if(k==='Digit5'||k==='Digit6')bowOrder(k==='Digit6');
 if(k==='KeyR'&&(battle||P.bow))lockTarget=lockTarget?null:P.bow?bestMark():nearestFoe();
 if(k==='KeyN'&&!battle)menu('realm');
 if(k==='KeyH')menu('help');
 if(k==='KeyV')uiOn=!uiOn;
 if(k==='KeyG'&&!battle){save();note(saving?'Campaign saved':'Local storage unavailable')}
 if(k==='Tab'||k==='KeyB'||k==='KeyI')menu('company');
 if(k.startsWith('Digit')&&+k[5]<=3&&+k[5]>0)command(+k[5]-1)
});
addEventListener('keyup',e=>keys[e.code]=false);
resumeSave();P.y=ground(P.x,P.z);H.y=ground(H.x,H.z);
setupSites();citizens();nearby();parties();prepareFreight();prepareCounter();townRoutes();outerWards();groundCover8();const grainRows=sowFields();highWood();layRoads();weatherGround();const ridingSchool=practiceGround();bakeShelter();
const selectGround=groundTiles();
const fx=makeEffects(T,scene),burst=(...args)=>fx.burst(...args);
const hero=createChampion(T);scene.add(hero.rider,hero.horse);surfaceDetail(hero.rider); registerRig(hero);
const imprints=wornTrail();
const lightning=thunderhead(),rainSplash=raindrops();
const updateWildlife=createWildlife(T,scene);
const showVillagers=createVillagers(T,scene,54);
const showArmy=createArmy(T,scene,164),showHorses=cavalryRenderer();
let visibleUnits=[];
let crowdPitch=0,lift=2.13,cy=P.y,duelAngle=0,duelLead=0,sideView=0;
function cameraLintel(x,y,z){
 if(abs(x)<8.1&&abs(z-68)<1.42&&y>arch.y+5.35&&y<arch.y+10.4)return true;
 for(let j=0;j<3;j++){
  const s=sites[j];
  if(abs(x-s.x)<5.2&&abs(z-s.z-32)<3.78&&y>s.y+5.48&&y<s.y+18.3)return true
 }
 return false
}
function follow(el){
 bowBlend=damp(bowBlend,P.bow?1:0,10,el);let m=P.mounted;lift=damp(lift,m?2.13:1.38,9,el);cy=damp(cy,P.y-leap.clearance*.54,leap.active?11:16,el);
 if(lockTarget){
 if(!battle&&!lockTarget.sideBoard&&!raidMarks().includes(lockTarget)||lockTarget.death||!P.bow&&(lockTarget.tower||lockTarget.reserve&&battle.gate)||dist(P,lockTarget)>(P.bow?86:P.mounted?74:24))lockTarget=null;
 else{
 let a=lockTarget,r=max(1.4,dist(P,a)),rate=min(1,el*(P.bow?15:7));
 const steer=angle(atan2(P.x-a.x,P.z-a.z)-yaw+(P.bow?atan2(.89,r):0))*rate;
 yaw+=P.bow?steer:clamp(steer,-5.2*el,5.2*el);
 if(P.bow)pitch=lerp(pitch,atan2(cy+lift+.32-a.y-(a.riding?2.12:1.26),r),rate)
 }
 }
 // On a melee lock frame both combatants. Preserve input direction through
 // the transition so the character's facing still follows the target.
 let range=lockTarget&&!P.bow?dist(P,lockTarget):90;
 let near=(1-smooth(4,13,range));
 duelAngle=damp(duelAngle,near*(battle?.duel?.91:m?.42:.59),9,el);
 duelLead=damp(duelLead,near*min(2.15,range*.46),10,el);
 sideView=damp(sideView,P.bow?.89:battle&&!lockTarget?(m?.34:.53):0,9,el);
 if(battle||!m||P.bow)flank=0;
 trackingAngle=damp(trackingAngle,flank*1.149,battle||P.bow?14:5.62,el);
 let orbit=yaw+duelAngle+trackingAngle,tilt=pitch+duelAngle*.17;
 // Allow sight of close pursuers over the player's shoulder, with a slow
 // return to the requested camera angle as the melee opens up.
 let high=0;
 if(battle&&!P.bow&&!battle.duel)for(let u of units){
  if(!u.side||u.death||u.tower)continue;
  let x=u.x-P.x,z=u.z-P.z,depth=x*sin(orbit)+z*cos(orbit);
  if(depth<=0||depth>=6)continue;
  let side=abs(x*cos(orbit)-z*sin(orbit)-sideView);
  high=max(high,(1-smooth(.4,2.3,side))*smooth(0,.98,depth)*(1-smooth(3,6,depth))*(u.riding?.47:m?.28:.38))
 }
 crowdPitch=damp(crowdPitch,high,high>crowdPitch?5.1:2.4,el);
 tilt+=max(0,crowdPitch-max(0,tilt))*(1-bowBlend)*smooth(-.25,.06,tilt)

 let dx=sin(orbit)*cos(tilt),dy=sin(tilt),dz=cos(orbit)*cos(tilt);
 let ax=P.x+cos(yaw)*sideView-sin(yaw)*duelLead,ay=cy+lift+.32*bowBlend-duelAngle*(m?.46:.16),az=P.z-sin(yaw)*sideView-cos(yaw)*duelLead;
 ay-=.261*abs(trackingAngle);
 let goal=lerp(zoom*(m?1:.79)+duelLead*.34,m?3.18:2.62,bowBlend);
 for(let k=.5;k<goal;k+=.2){
 let x=ax+dx*k,z=az+dz*k,y=ay+dy*k;
 let bs=tiles.get(tileID(x,z));
 if(ground(x,z)+.25>y||cameraLintel(x,y,z)||bs&&bs.some(b=>b.active&&abs(x-b.x)<b.w+(b.court?.847:.24)&&abs(z-b.z)<b.d+(b.court?.847:.24)&&b.h+b.base+.16>y)){goal=max(.48,k-.22);break}
 }
 camDist=min(goal,damp(camDist,goal,6,el));
 let clearance=clamp((2.7-camDist)/1.92);
 // Transfer a small part of the stride into the chase rig, then damp it
 // while aiming or moving close to a wall.
 const gait=m?H.phase:P.phase;
 let travel=smooth(1,12,abs(P.speed))*(1-bowBlend)*(1-clearance);
 ay+=travel*(.027*sin(gait*2-.38)+.015*sin(gait+.72));
 ay+=clearance*(m?1.47:1.02);shake*=exp(-el*12);
 camera.position.set(ax+dx*camDist,ay+dy*camDist+shake*sin(t*143),az+dz*camDist);
 camera.lookAt(ax+shake*cos(t*135),ay-clearance*1.24,az);
 let fov=damp(camera.fov,lerp(54+max(0,P.speed-7)*.77-focusStrike()*5.5-valor.power()*3,45-4*P.draw,bowBlend),5,el);
 if(abs(camera.fov-fov)>.001){camera.fov=fov;camera.updateProjectionMatrix()}
 camera.updateMatrixWorld();
}
function draw(el,live=false){
 follow(el);screenSight.value=camDist;
 if(posedAt!==t||live&&!P.attack)alignRider(el);
 else{
  hero.horse.position.set(H.x,H.y,H.z);hero.horse.rotation.y=H.yaw;
  hero.rider.position.set(P.x,P.y,P.z);hero.rider.rotation.y=P.yaw
 }
 let h=hero.horse;
 // Cull the parked horse only while it crosses the view of Lü Bu.
 h.visible=true;
 if(!P.mounted){
 let cx=camera.position.x-P.x,cz=camera.position.z-P.z,l2=max(.01,cx*cx+cz*cz);
 for(let j of [-.82,0,.74]){
 let x=H.x-P.x+j*sin(H.yaw),z=H.z-P.z+j*cos(H.yaw),r=(x*cx+z*cz)/l2;
 if(r>.01&&r<1.18&&hypot(x-r*cx,z-r*cz)<.72&&H.y+2.32>lerp(P.y+1.08,camera.position.y,r)){h.visible=false;break}
 }
 }

 // An unmounted horse can also overlap a locked target behind the saddle.
 if(!P.mounted&&h.visible&&battle&&dist(P,H)<4.5){
  for(let j of [-1.03,-.5,0,.7]){
   let eye=V(H.x+j*sin(H.yaw),H.y+1.29,H.z+j*cos(H.yaw)).project(camera);
   if(eye.z>0&&eye.z<1&&abs(eye.x)<.151&&abs(eye.y)<.295){h.visible=false;break}
  }
 }
 mountOcclusion.value=P.mounted?0:damp(mountOcclusion.value,h.visible?0:1,18,el);
 if(mountOcclusion.value<.006)mountOcclusion.value=0;
 if(mountOcclusion.value<.987)h.visible=true;
 ridingSchool.draw();traceBlade();imprints();drawCarts();visibleUnits=columns(false,el);showHorses(visibleUnits.concat(remounts),t,camera);showArmy(visibleUnits,t,camera);showVillagers(battle?[]:locale.filter(q=>!blocksChase(q)),t,camera);propTime.value=t;
 skylight.fade.value=smooth(0,.64,t-skylight.readyAt);selectGround();atmosphere(el);lightning();rainSplash();updateWildlife(t,el);groves();grainRows();autumnFloor();scene.environmentIntensity=.244-.134*night;
 for(let s of allSites){s.obj.group.visible=dist(P,s)<385;if(s.obj.group.visible)s.obj.update?.(t,night)}
 waterTrail.draw();mirrorRiver();paint(null,live?frame%16:0,live);hud()
}
function tick(delta){
 dt=delta;t+=dt;if(!started)return;hour+=dt*.018;
 if(hour>=24){hour-=24;day++}
 if(freeLook&&!document.pointerLockElement&&!lockTarget){
  yaw+=edgeLook*dt*sensitivity*(P.bow?.79:1.94);
  pitch=clamp(pitch+edgeTilt*dt*sensitivity*(P.bow?.44:.96),P.bow?-.68:-.26,1.04)
 }
 if(excursion){tickFord();return}
 move();handleBow();if(missiles.length)arrowsStep();ridingSchool.tick();if(paused)return;if(battle){weaponStep();ai()}else explore()
}
let last=0,acc=0,fps=60;
function loop(now){
 let delta=(now-last)*.001;last=now;frame++;
 if(paused){if(paused==='photo')studio.step(clamp(delta,0,.06));ambient();return}
 let el=clamp(delta,0,.1);
 if(delta>0)fps=damp(fps,1/delta,1.6,el);
 if(stopTime>0)stopTime-=el;else acc+=el*valor.clock();
 while(acc>=1/60&&!paused){motion.remember();tick(1/60);acc-=1/60}
 if(!paused){motion.render(el,acc*60);ambient()}
}
addEventListener('pagehide',()=>{if(started&&!battle&&!resetting)save()});
draw(.016);$("loading").hidden=true;
renderer.setAnimationLoop(loop);

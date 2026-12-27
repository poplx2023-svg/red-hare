// Keep the collision solver on a fixed clock. Sample the previous and
// current transforms for every display refresh, including 120 Hz screens.
function motionSampler(){
 const list=[],pool=[];
 let step=-1,actors=0,placeInClock=-1;
 function record(o){
  const k=actors++;
  let pair=pool[k]||(pool[k]={});
  pair.o=o;pair.x=o.x;pair.y=o.y;pair.z=o.z;pair.yaw=o.yaw;pair.phase=o.phase;
  pair.mount=o.mounted||o.riding;pair.fallen=!!o.death
 }
 function remember(){
  actors=0;step=t;
  record(P);record(H);
  if(battle)for(let o of units)record(o);
  for(let m of missiles)if(!m.stuck)record(m.obj.position)
 }
 function interpolate(alpha){
  if(!(t>step&&t-step<.02)||alpha>=1)return;
  placeInClock=alpha;
  for(let i=0;i<actors;i++){
   const p=pool[i],u=p.o;
   if(!u||p.mount!==(u.mounted||u.riding)||p.fallen!==!!u.death)continue;
   if(abs(u.x-p.x)+abs(u.z-p.z)>2.2||abs(u.y-p.y)>.7)continue;
   p.endX=u.x;p.endY=u.y;p.endZ=u.z;p.endYaw=u.yaw;p.endPhase=u.phase;
   u.x=lerp(p.x,u.x,alpha);u.y=lerp(p.y,u.y,alpha);u.z=lerp(p.z,u.z,alpha);
   if(Number.isFinite(u.yaw)&&Number.isFinite(p.yaw))u.yaw=p.yaw+alpha*angle(u.yaw-p.yaw);
   if(Number.isFinite(u.phase)&&Number.isFinite(p.phase))u.phase=lerp(p.phase,u.phase,alpha);
   list.push(p)
  }
 }
 function restore(){
  for(let i=0;i<list.length;i++){
   let p=list[i],u=p.o;
   u.x=p.endX;u.y=p.endY;u.z=p.endZ;
   if(p.endYaw!==undefined)u.yaw=p.endYaw;
   if(p.endPhase!==undefined)u.phase=p.endPhase
  }
  list.length=0;placeInClock=-1
 }
 function render(el,alpha){
  interpolate(clamp(alpha));
  try{draw(el,true)}finally{restore()}
 }
 return {remember,render,interpolate,restore}
}
const motion=motionSampler();

// The halberd still has to touch the opponent. Only the player's confirmed
// contacts refill the meter. No charge, slowed time or bonuses cross a battle.
const valor=(()=>{
 const span=4.6;
 function start(b){
  b.spirit=b.type==='Ambush'?100:36;
  b.furyEnd=-10;b.flurry=0;b.peak=0;b.lastKill=-10;b.unleashed=0
 }
 function active(){return !!battle&&!battle.duel&&battle.furyEnd>t}
 function power(){
  if(!active())return 0;
  const left=battle.furyEnd-t;
  return smooth(0,.36,left)*smooth(0,.18,span-left)
 }
 function gain(points){
  if(!battle||battle.duel||active())return;
  battle.spirit=min(100,(battle.spirit||0)+points)
 }
 function kill(){
  const b=battle;
  if(!b||b.duel)return;
  b.flurry=t-b.lastKill<=4?b.flurry+1:1;b.peak=max(b.peak||0,b.flurry);b.lastKill=t;
  gain(8)
 }
 function use(){
  const b=battle;
  if(!b||active())return;
  if(b.duel)return note(han?'切磋时不可用无双':'No Fury in a friendly duel',1);
  if(b.spirit<100)return note(han?'命中敌军或招架，积蓄战意':'Hit or parry an enemy to build Fury',1.1);
  if(P.bow)return note(han?'按 Q 换戟，再按 U 发动无双':'Q for halberd, then U for Fury',1.3);
  b.spirit=0;b.furyEnd=t+span;b.unleashed++;P.stamina=100;
  sfx('awaken');shake=max(.058,shake);
  note(han?'无 双   ·   按住 J 连击':'Fury   ·   Hold J to chain',.87)
 }
 function clock(){
  if(!active())return 1;
  return .63+.37*smooth(.06,.68,t-battle.furyEnd+span)
 }
 function draw(){
  const b=battle,show=b&&!b.duel;
  toggle('ferocity',!!show);
  if(!show){$('firelight').style.opacity=0;return}
  const on=active(),v=clamp(on?(b.furyEnd-t)/span:b.spirit*.01),hot=on||v>=1;
  const el=$('ferocity');
  el.classList.toggle('lit',hot);
  const count=on?(b.furyEnd-t).toFixed(1)+(han?' 秒':' s'):hot?(han?'就绪':'Ready'):Math.floor(100*v)+'%';
  markup('flame',keycap('U')+(han?'无双':'Fury')+'<i>'+count+'</i>');
  $('ember').style.transform='scaleX('+v.toFixed(3)+')';
  $('firelight').style.opacity=power()*.79;
  const surge=t-b.lastKill;
  const n=b.flurry>1&&surge<3.75?b.flurry:0;
  markup('chain',n?'<b>'+n+'</b>'+(han?' 连斩':' streak'):'');
  $('chain').style.opacity=clamp((3.75-surge)*3);
  $('chain').style.transform='scale('+(1+.33*(1-smooth(0,.26,surge)))+')'
 }
 function tutor(){
  const hint=(en,cn)=>han?cn:en;
  if(!battle){
   if(lookHint()&&abs(P.speed)<2)return keycap('Shift')+' + '+keycap('W')+hint(' Gallop    ·    Click to look',' 策马疾驰　·　单击画面转动视角');
   return ''
  }
  const b=battle;
  if(b.type!=='Ambush'||b.routedAt||b.time>24||innerWidth<770||innerHeight<550||P.bow)return '';
  if(b.time<3.4&&!b.kills&&!active())return keycap('J')+hint(' Hold to chain',' 按住连击')+'　'+keycap('K')+hint(' Guard',' 格挡')+'　'+keycap('U')+hint(' Fury',' 无双');
  if(!lockTarget&&b.time>3.4){
   const threat=nearestFoe();
   if(threat&&!facingUnit(P,threat,1.73))return keycap('R')+(P.mounted?hint(' Wheel around',' 回马锁敌'):hint(' Turn to face the enemy',' 转身锁敌'))
  }
  if(!active()&&b.spirit===100&&b.time<16)return keycap('U')+hint(' Unleash Fury',' 发动无双')+'　'+keycap('J')+hint(' Hold to strike',' 按住出戟');
  return ''
 }
 return {active,power,start,kill,gain,use,clock,draw,tutor}
})();
// Optional, once-only invitations. The visit costs no rations, awards no
// second victory and does not automatically bind the player to any faction.
function invitations(){
 const labels=han?['讨伐黑风军','驰援新野','渡江运粮']:['Hunt the raiders','Hold the city','Deliver grain'];
 let rows=sites.slice(0,3).map((s,i)=>{
  const lord=teams[s.side];
  return btn('<span class="invite"><b>'+lord.glyph+'</b>'+lord.lord+' · '+s.name+'</span>',()=>{
   if(paused!=='letters'||report?.b.type!=='Ambush'||!report.win||report.visited)return;
   report.visited=true;teleport(s);waypoint=s;openSite=s;lockTarget=null;
   if(!visited.includes(i)){visited.push(i);P.xp+=20;checkLevel()}
   save();draw(0);menu('settlement')
  },labels[i],true,'missive flag'+i)
 }).join('');
 return headingBox(han?'虎牢关 · 捷报':'Tiger Gate · Victory',han?'三封邀书':'Three invitations')+
  desc(han?'一战扬名，三家使者已在关外等候。任选一位，随使者直达城门。此行不耗军粮，也无需结盟。':'Choose one envoy for free passage to a city. You owe the lord no allegiance.')+rows+
  btn(han?'回看战报':'Back to report',()=>menu('report'))+btn(han?'自行上路':'Ride on',closePanel)
}

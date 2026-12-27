// The horse and rider share a ballistic centre during flight. Steering, water
// drag and footfalls resume when the local surface catches up to the hooves.
const leap={active:false,altitude:0,velocity:0,age:0,clearance:0,arc:0,recovery:0,compression:0};
function resetFlight(){
 Object.assign(leap,{active:false,altitude:0,velocity:0,age:0,clearance:0,arc:0,recovery:0,compression:0})
}
function jumpHorse(){
 if(!P.mounted)return note('Mount Red Hare to jump');
 if(leap.active||leap.recovery>0||P.dodge||P.block)return;
 if(P.speed<4.5)return note('Build speed to jump');
 if(H.stamina<16||H.tired)return note('Let Red Hare recover');
 if(P.y<.06)return note('Jump from dry ground');
 const grade=ground(P.x-sin(P.yaw),P.z-cos(P.yaw))-P.y;
 const impulse=3.62+.061*min(18,P.speed)+.066*H.training;
 H.stamina-=14;
 Object.assign(leap,{active:true,age:0,arc:0,clearance:0,velocity:impulse+clamp(grade*P.speed,-1.2,1.5),altitude:P.y});
 sfx('hoof')
}
function advanceLeap(){
 if(leap.recovery>0){
  leap.recovery=max(0,leap.recovery-dt);
  let elapsed=.33-leap.recovery;
  leap.compression=smooth(0,.098,elapsed)*(1-smooth(.096,.33,elapsed))
 }
 if(!leap.active)return;
 leap.age+=dt;
 leap.altitude+=dt*(leap.velocity-4.905*dt);
 leap.velocity-=dt*9.81
}
function resolveLeap(){
 if(!leap.active)return;
 let y=ground(P.x,P.z),gap=leap.altitude-y;
 // Synchronize the extended leading foreleg with the projected
 // touchdown. Mid-flight the limbs are tucked and free to change phase.
 if(leap.velocity<0||gap<=0){
  const run=clamp((H.speed-4)*.136),split=lerp(.5,.137,run);
  const lead=(.048-split)*TAU;
  let approach=max(0,gap)/max(.65,-leap.velocity);
  let phase=lead-min(.218,approach)*hoofCadence(H.speed)*.66;
  const weight=gap<=0?1:smooth(.99,.125,gap)*smooth(.05,1.38,-leap.velocity);
  H.phase+=angle(phase-H.phase)*weight
 }
 if(gap<=0){
  const impact=clamp(-leap.velocity/5,.3,1);
  P.y=H.y=y;resetFlight();leap.recovery=.33;
  shake=max(shake,.046*impact);
  sfx(y<.06?'water':'hoof');
  return
 }
 leap.clearance=gap;
 leap.arc=smooth(0,.61,gap)*smooth(.0,.18,leap.age);
 P.y=H.y=leap.altitude
}

// A successful directional parry exposes one opponent for a short reply.
// There is no damage on pressing the counter. It must connect at the blade.
function openGuard(u){
 if(u.death||P.bow||P.mounted)return;
 battle.opening={foe:u,until:t+.64};
 battle.parries=(battle.parries||0)+1
}
function challenge(){
 let edge=battle?.opening;
 if(!edge||edge.until<t||P.bow||P.mounted||P.dodge)return null;
 let u=edge.foe;
 return !u.death&&u.stun>0&&dist(u,P)<3.73&&!coverBetween(P,u)?u:null
}
function engageReply(target){
 battle.opening=null;
 battle.counter={foe:target,facing:atan2(P.x-target.x,P.z-target.z),began:t,landed:false};
 P.block=false;P.parry=0;P.combo=2;P.swingDir=0;
 P.yaw=battle.counter.facing;
 P.stamina=min(100,P.stamina+5);
 sweep.offset=.167;
 sfx('swing')
}
function countering(){
 let m=battle?.counter;
 return m&&P.attack&&!P.mounted&&t-m.began<.51?m:null
}
function riposteContact(u,p){
 let m=countering();
 if(!m||m.foe!==u||m.landed)return;
 m.landed=true;battle.replies=(battle.replies||0)+1;
 note('Riposte',.65);sfx('clash',u);
 burst(p.x,p.y,p.z,13,1)
}
function focusStrike(){
 const m=countering();
 return m?smooth(0,.31,P.attack)*smooth(1,.65,P.attack):0
}

// Segment vs the vertical column between a combatant's knees and helm.
// Interpolate both blade edges so a fast swing cannot tunnel through a target.
function bladeContact(a,b,u,width){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z;
 let k=clamp(((u.x-a.x)*dx+(u.z-a.z)*dz)/max(.000001,dx*dx+dz*dz));
 let y=a.y+k*dy;
 if(y>u.y+1.68||y<u.y+.47){
 const height=clamp(y,u.y+.47,u.y+1.68);
 k=clamp(((u.x-a.x)*dx+(height-a.y)*dy+(u.z-a.z)*dz)/max(.000001,dx*dx+dy*dy+dz*dz));
 y=a.y+k*dy
 }
 let x=a.x+k*dx,z=a.z+k*dz,d=y-clamp(y,u.y+.47,u.y+1.68);
 if((x-u.x)**2+(z-u.z)**2+d*d<=width*width)return {x,y,z}
}
function coverBetween(a,b,height=1.17){
 // Vertical slab intersection. Obstacles are indexed into overlapping tiles.
 let obs=tiles.get(tileID((a.x+b.x)*.5,(a.z+b.z)*.5));if(!obs)return false;
 let dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y;
 for(let ob of obs){
 if(!ob.active)continue;
 let lx=ob.x-ob.w-a.x,hx=ob.x+ob.w-a.x,lz=ob.z-ob.d-a.z,hz=ob.z+ob.d-a.z;
 if(abs(dx)<1e-6&&(lx>0||hx<0)||abs(dz)<1e-6&&(lz>0||hz<0))continue;
 let s=0,e=1;
 if(abs(dx)>1e-6){s=max(s,min(lx/dx,hx/dx));e=min(e,max(lx/dx,hx/dx))}
 if(abs(dz)>1e-6){s=max(s,min(lz/dz,hz/dz));e=min(e,max(lz/dz,hz/dz))}
 if(s<=e&&ob.base+ob.h>height+a.y+dy*s)return true
 }
 return false
}
function facingUnit(a,b,angleLimit){return abs(angle(atan2(a.x-b.x,a.z-b.z)-a.yaw))<=angleLimit}
const sweep={enemies:new Set(),a:V(),b:V(),previous:false,gate:false,offset:0,landed:false};
// Explicit locks can turn the fighter around. Unlocked strikes favor the
// direction of the view on foot, and the two flanks of the moving saddle.
function meleeAssist(){
 if(!battle)return null;
 if(lockTarget&&!lockTarget.death)return lockTarget;
 let best=null,score=Infinity,heading=P.mounted?P.yaw:yaw;
 for(let u of units){
  if(!u.side||u.death||u.tower||u.reserve&&battle.gate)continue;
  let d=dist(P,u);if(d>(P.mounted?5:3.6))continue;
  let a=abs(angle(atan2(P.x-u.x,P.z-u.z)-heading));
  if(a>(P.mounted?1.91:1.24))continue;
  let cost=d+.51*a;
  if(cost<score&&!coverBetween(P,u)){score=cost;best=u}
 }
 return best
}
function windUp(){
 sweep.previous=false;sweep.enemies.clear();sweep.gate=sweep.landed=false;sweep.offset=0;
 if(!battle)return;
 let u=meleeAssist();
 if(u&&dist(P,u)<5){
 const rel=angle(atan2(P.x-u.x,P.z-u.z)-P.yaw);
 if(P.mounted){
 // Select the near flank when riding. Leave the shape of the swing to the skeleton.
 if(!P.dir&&abs(rel)>.14)P.swingDir=rel<0?1:-1;
 let side=P.swingDir||1;
 sweep.offset=clamp(rel+side*.69,-.24,.24)
 }else if(P.combo===2)sweep.offset=.18
 }
 return u
}
let posedAt=-1;
function alignRider(el){
 const h=hero.horse,a=hero.rider,sn=sin(H.yaw),cs=cos(H.yaw);
 const groundAt=(x,z)=>ground(H.x+cs*x+sn*z,H.z-sn*x+cs*z,H.y-leap.clearance<.13)-H.y+leap.clearance;
 h.position.set(H.x,H.y,H.z);h.rotation.order='YXZ';h.rotation.y=H.yaw;
 const pitchTarget=atan2(groundAt(0,-.86)-groundAt(0,.86),1.72);
 const rollTarget=atan2(groundAt(.42,0)-groundAt(-.42,0),.84);
 h.rotation.x=damp(h.rotation.x,clamp(pitchTarget*(1-leap.arc)+leap.arc*clamp(leap.velocity*.066,-.21,.21),-.45,.45),21,el);
 h.rotation.z=damp(h.rotation.z,clamp(rollTarget*.68+(P.mounted?P.turn*min(.11,abs(P.speed)*.008):0),-.3,.3),16,el);
 a.position.set(P.x,P.y,P.z);a.rotation.order='YXZ';a.rotation.y=P.yaw;
 a.rotation.x=P.mounted?h.rotation.x*.64:0;a.rotation.z=P.mounted?h.rotation.z*.7:0;
 const aim=sweep.offset*smooth(.04,.34,P.attack)*smooth(.96,.67,P.attack);
 const ca=cos(P.yaw),sa=sin(P.yaw);
 const footGroundAt=P.mounted?null:(x,z)=>ground(P.x+ca*x+sa*z,P.z-sa*x+ca*z)-P.y;
 hero.pose({...P,reply:focusStrike(),flight:leap.arc,recover:leap.recovery,descent:leap.active&&leap.velocity<0?smooth(1.48,.29,leap.clearance):0,ascend:leap.arc*clamp(leap.velocity/3,-1,1),landing:leap.compression,reverse:P.speed<0,footGroundAt,speed:abs(P.speed),horseSpeed:H.speed,dir:P.attack?P.swingDir:P.dir,horsePhase:H.phase,t,dt:el,aim,groundAt,slope:h.rotation.x,bank:h.rotation.z});
 posedAt=t
}
const bladeRoot=V(),bladeTip=V(),cutA=V(),cutB=V();
function weaponStep(){
 if(!battle||P.attack<.25||P.attack>.79){sweep.previous=false;return}
 alignRider(dt);
 hero.weapon.updateWorldMatrix(true,false);
 bladeRoot.set(0,.66,0).applyMatrix4(hero.weapon.matrixWorld);
 bladeTip.set(0,1.97,0).applyMatrix4(hero.weapon.matrixWorld);
 if(!sweep.previous){sweep.a.copy(bladeRoot);sweep.b.copy(bladeTip);sweep.previous=true}
 if(P.attack>=.316&&P.attack<=.742){
 let samples=min(6,1+floor(max(sweep.a.distanceTo(bladeRoot),sweep.b.distanceTo(bladeTip))/.18));
 let speed=P.mounted?abs(P.speed):0;
 let damage=(42+P.weapon*10+P.level*4+(ally('Zhang Liao')?12:0)+1.7*speed)*(P.combo===2?1.52:1)*(valor.active()?1.52:1);
 for(let j=1;j<=samples;j++){
 cutA.lerpVectors(sweep.a,bladeRoot,j/samples);cutB.lerpVectors(sweep.b,bladeTip,j/samples);
 if(!sweep.gate&&battle.gate>0){
 let wall=battle.site.z+32;
 if(min(cutA.z,cutB.z)-.23<=wall+.29&&max(cutA.z,cutB.z)+.23>=wall-.29&&P.z>wall){
 let alpha=clamp((wall-cutA.z)/(cutB.z-cutA.z||.00001)),x=lerp(cutA.x,cutB.x,alpha);
 if(abs(x-battle.x)<4.43){
 let y=lerp(cutA.y,cutB.y,alpha);sweep.gate=true;
 battle.gate=max(0,battle.gate-damage);battle.struckAt=t;
 burst(x,y,wall+.33,19,3);sfx(battle.gate?'oak':'timber');shake=.13;stopTime=.05;
 if(!battle.gate){
 battle.breachAt=t;battle.breached=true;note('Gate breached');sfx('horn');order=0;
 for(let k=-3;k<=3;k++)burst(battle.x+k,battle.site.y+2.1,wall,7,3)
 }
 }
 }
 }
 for(let u of units){
 if(!u.side||u.death||sweep.enemies.has(u.id)||u.reserve&&battle.gate>0||abs(P.x-u.x)>3.8||abs(P.z-u.z)>3.8)continue;
 const shield=u.block&&u.stun<=0&&facingUnit(u,P,1.39);
 let contact=bodyHit(cutA,cutB,u,shield?.71:.54);
 if(!contact||coverBetween(P,u))continue;
 sweep.enemies.add(u.id);
 let guard=shield&&P.combo!==2&&speed<7&&!valor.active();
 const endPower=max(.66,1-(sweep.enemies.size-1)*.067);
 riposteContact(u,contact);
 alterHP(u,damage*endPower*(guard?.33:countering()?1.21:1),P.x,P.z,guard?1.7:(valor.active()?7.1:4.4)+speed*.33);
 u.stun=max(u.stun,u.champion?(P.combo===2?.33:.025):guard?.09:.31);
 if(guard){sfx('parry');u.block=false}
 burst(contact.x,contact.y,contact.z,guard?13:valor.active()?17:7,1);
 if(!sweep.landed){sweep.landed=true;if(!guard)sfx('hit');shake=guard?.046:.071;stopTime=P.combo===2?.054:.032}
 hitMarker=sweep.enemies.size;markerTime=t+.37
 }
 }
 }
 sweep.a.copy(bladeRoot);sweep.b.copy(bladeTip)
}
// Both doors swing away from the attacking force. Keep the threshold
// solid until the opening has cleared a horse's shoulders.
function doorMotion(b){
 const gate=b.site.obj.gate;
 let age=t-(b.struckAt??-10),swing=t-(b.breachAt??-10);
 let recoil=.016*sin(age*51)*exp(-age*7.3);
 if(b.breached&&swing>=.185)b.site.door.active=false;
 for(let j=0;j<2;j++){
  let k=j?1:-1;
  let u=max(0,swing-(j?.038:0)),r=smooth(0,.64,u);
  let hit=1.47*r+.157*sin(max(0,u-.54)*16.2)*exp(-4*max(0,u-.54));
  gate.children[j].rotation.y=-k*(b.breached?hit:recoil)
 }
}
// Capsule collision for the chest, barrel and hindquarters at any heading.
const horseProbe={x:0,y:0,z:0};
function saddleFit(o){
 let x=o.x,z=o.z,s=sin(o.yaw),c=cos(o.yaw);
 for(let a of [-.98,.7,0,-.48,.34]){
 let px=o.x+s*a,pz=o.z+c*a;
 horseProbe.x=px;horseProbe.z=pz;horseProbe.bottom=o===P&&leap.active?leap.altitude+.17*leap.arc:-Infinity;collide(horseProbe,.445);
 o.x+=horseProbe.x-px;o.z+=horseProbe.z-pz
 }
 o.x=clamp(o.x,-boundary,boundary);o.z=clamp(o.z,-boundary,boundary);o.y=ground(o.x,o.z);
 return hypot(o.x-x,o.z-z)
}
function keepApart(u,o,r){
 let x=u.x-o.x,z=u.z-o.z,d=hypot(x,z);if(d>=r)return;
 if(d<.001){x=.001;z=0;d=.001}
 u.x+=x*(r/d-1);u.z+=z*(r/d-1)
}
function equineSpace(o,r){
 if(abs(o.x-H.x)>2.6||abs(o.z-H.z)>2.6)return;
 let s=sin(H.yaw),c=cos(H.yaw),a=clamp((o.x-H.x)*s+(o.z-H.z)*c,-1.05,.8);
 horseProbe.x=H.x+a*s;horseProbe.z=H.z+a*c;
 keepApart(o,horseProbe,r+.43)
}

// Evaluate a line against either a foot soldier, or rider and supporting mount.
function bodyHit(a,b,u,r){
 let riding=u===P?P.mounted:u.riding;
 if(!riding)return bladeContact(a,b,u,r);
 const base=u===P?.8:u.seat-.91;
 let hit=bladeContact(a,b,{x:u.x,y:u.y+base,z:u.z},r);
 if(hit)return hit;
 const sn=sin(u.yaw),cs=cos(u.yaw);
 for(let k of [-.77,0,.67]){
  let proxy={x:u.x+sn*k,y:u.y,z:u.z+cs*k};
  let q=bladeContact(a,b,proxy,r);
  if(q&&q.y>=u.y+.67&&q.y<=u.y+(k<0?1.86:1.54)){q.harness=true;return q}
 }
}
const npcBase=V(),npcTip=V(),probeA=V(),probeB=V();
function troopBlow(u){
 if(u.stun>0){u.attack=0;u.cool=.38;u.prevContact=false;return}
 u.attack+=dt*(u.champion?.tempo||(u.riding?1.63:u.target===P?1.05:1.48));
 if(!u.landed&&u.attack>.295&&u.attack<.7&&showArmy.weaponLine(u,t,npcBase,npcTip)){
  if(!u.prevContact){u.edgeA??=V();u.edgeB??=V();u.edgeA.copy(npcBase);u.edgeB.copy(npcTip);u.prevContact=true}
  if(u.attack>=.366){
   let n=1+min(5,floor(max(u.edgeA.distanceTo(npcBase),u.edgeB.distanceTo(npcTip))/.15));
   for(let i=1;i<=n&&!u.landed;i++){
    probeA.lerpVectors(u.edgeA,npcBase,i/n);probeB.lerpVectors(u.edgeB,npcTip,i/n);
    // A rider moving through a packed line can catch the next man in his path.
    if(u.target&&!u.target.death)strikeTroop(u,u.target,probeA,probeB);
    if(u.riding&&!u.landed){
     if(u.side&&u.target!==P)strikeTroop(u,P,probeA,probeB);
     for(let v of units){
      if(u.landed)break;
      if(v.side!==u.side&&!v.death&&!v.tower&&v!==u.target)strikeTroop(u,v,probeA,probeB)
     }
    }
   }
  }
  u.edgeA.copy(npcBase);u.edgeB.copy(npcTip)
 }
 if(u.attack>=1){u.attack=0;u.cool=u.champion?(u.combo%3===0?1.16:.25):roll(.36,1.14);u.prevContact=false}
}
function strikeTroop(u,v,start,end){
 if(v.death||v.tower||abs(v.x-u.x)>4.7||abs(v.z-u.z)>4.7||!facingUnit(u,v,1.49))return;
 let raised=v.block&&facingUnit(v,u,1.37);
 let hit=bodyHit(start,end,v,raised?.615:u.kind===1?.438:.49);
 if(!hit||coverBetween(u,v))return;
 u.landed=true;
 if(v===P){
  hurt(u,false,hit);return
 }
 let b=battle;
 let base=u.riding?(23+u.speed*1.7):u.kind===2?24:14;
 if(u.side&&b.type==='Ambush')base*=.86;
 let dmg=base*(!u.side&&P.formation===2&&b.time<9?1.46:1)*(!u.side?(.72+(ally('Gao Shun')?.15:0)+P.morale*.003+P.trained*.12):1);
 if(hit.harness)dmg*=.72;
 alterHP(v,raised?dmg*.28:dmg,u.x,u.z,u.riding?4.7:1.65);
 if(u.riding&&!raised)v.stun=max(.28,v.stun);
 if(dist(P,u)<19&&random()<.41){burst(hit.x,hit.y,hit.z,4,1);sfx('clash',u)}
}
// Resolve rider/footsoldier contact over several projections. Bodies have
// weight; charging horses have more inertia than stopped ones.
function contactAxis(u){
 let isPlayer=u===P,horse=u===H||isPlayer&&P.mounted||u.riding;
 u.hull=horse?1:0;u.axisX=horse?sin(u.yaw):0;u.axisZ=horse?cos(u.yaw):0;
 u.mass=horse?3+abs(u.speed||0)*.34:1;u.width=horse?.478:.437
}
function separatePair(a,b,pinned=false){
 let dx=a.x-b.x,dz=a.z-b.z;
 if(abs(dx)>3.3||abs(dz)>3.3)return;
 let r=a.width+b.width,ax=a.axisX,az=a.axisZ,bx=b.axisX,bz=b.axisZ;
 if(a.hull||b.hull){
  let dot=ax*bx+az*bz,h=ax*dx+az*dz,k=bx*dx+bz*dz;
  // Closest points on two finite axes. Clamp and re-solve at each end.
  let j=a.hull?clamp((k*dot-h)/max(1e-6,1-dot*dot),-1.14,.76):0;
  let l=b.hull?clamp(k+dot*j,-1.14,.76):0;
  if(a.hull)j=clamp(l*dot-h,-1.14,.76);
  if(b.hull)l=clamp(k+j*dot,-1.14,.76);
  dx+=j*ax-l*bx;dz+=j*az-l*bz
 }
 let d2=dx*dx+dz*dz;if(d2>=r*r)return;
 if(d2<.000001){
  if(a.hull){dx=az*.001;dz=-ax*.001}
  else if(b.hull){dx=bz*.001;dz=-bx*.001}
  else{dx=a.id%2?.001:-.001;dz=0}
  d2=.000001
 }
 let strength=r/sqrt(d2)-1,share=pinned?1:b.mass/(a.mass+b.mass);
 a.x+=dx*strength*share;a.z+=dz*strength*share;
 if(!pinned){b.x-=dx*strength*(1-share);b.z-=dz*strength*(1-share)}
}
function infantryContact(){
 contactAxis(P);contactAxis(H);
 for(let u of units)if(!u.death&&!u.tower)contactAxis(u);
 for(let pass=0;pass<4;pass++){
  for(let i=0;i<units.length;i++){
   let a=units[i];if(a.death||a.tower)continue;
   for(let j=i+1;j<units.length;j++){
    let b=units[j];if(b.death||b.tower)continue;
    let dx=a.x-b.x,dz=a.z-b.z;
    if(dx*dx+dz*dz>(a.hull||b.hull?10.7:.77))continue;
    separatePair(a,b)
   }
   separatePair(a,P,true);if(!P.mounted)separatePair(a,H,true);
   wagonSpace(a,a.riding?.95:.38);
   if(a.riding)saddleFit(a);else collide(a,.365)
  }
 }
}

// Men in a file carry their pikes at the vertical until the rank opens up.
// A thrust still uses the live hand and blade matrices for contact.
function orderedCarry(u,force=false){
 if(u.riding||u.death||u.kind!==1&&u.kind!==2)return;
 let amount=0;
 if(!u.attack&&!(u.stun>0)){
  const sx=sin(u.yaw),sz=cos(u.yaw);
  let dx=u.x-P.x,dz=u.z-P.z,front=dx*sx+dz*sz;
  let side=abs(dx*sz-dz*sx+.27);
  if(front>-.46&&front<3.27)amount=(1-smooth(.57,1.69,side))*(1-smooth(2.37,3.27,front));
  if(!force&&amount<.9)for(let v of units){
   if(v===u||u.side!==v.side||v.death||abs(u.x-v.x)>2.4||abs(u.z-v.z)>2.4)continue;
   let r=u.x-v.x,f=u.z-v.z,gap=r*sx+f*sz;
   if(gap>.09&&gap<2.18&&abs(r*sz-f*sx+.22)<.58){amount=max(amount,.96*(1-smooth(1.43,2.18,gap)));break}
  }
 }
 u.raisePole=damp(u.raisePole||0,amount,u.attack?23:12,dt);
 if(u.raisePole<.001)u.raisePole=0
}
const startPoint=V(),endPoint=V(),shaft=V(),viewSegment=V();
function blocksChase(u){
 if(u.tower||u===lockTarget)return false;
 let eye=camera.position,dx=eye.x-P.x,dz=eye.z-P.z,r=dx*dx+dz*dz;
 let ox=u.x-P.x,oz=u.z-P.z;
 if(ox*ox+oz*oz>r+7.5*sqrt(r)+14)return false;
 if((ox*dx+oz*dz)<0&&hypot(ox,oz)>2.9)return false;
 let nearHand=P.mounted?1.97:1.28,goalY=P.y+nearHand;
 let h=u.y+(u.riding?3.1:u.kind===3?3.91:2.04);
 let parts=u.riding?3:1;
 for(let j=0;j<parts;j++){
  let x=ox,z=oz,head=h;
  if(j){let f=j===1?-1.26:.7;x+=sin(u.yaw)*f;z+=cos(u.yaw)*f;head=u.y+(j===1?2.1:1.57)}
  let k=(x*dx+z*dz)/max(.01,r);
  if(k<.112||k>1.19)continue;
  let goal=lerp(goalY,eye.y,clamp(k));
  if(head<goal-.26*(1.-k))continue;
  let gap=hypot(x-k*dx,z-k*dz),width=(u.kind===3?.92:u.riding?.72:.52)+.13*(1-k);
  if(gap<width||hypot(x-dx,z-dz)<.65)return true
 }
 // Inspect the actual reach of a nearby polearm as well as its owner's
 // centre. A soldier outside the sight line can still obscure the rider.
 if(u.variant!==undefined||u.side===1||u.death||u.kind!==1&&u.kind!==2)return false;
 if(!showArmy.weaponLine(u,t,startPoint,endPoint))return false;
 shaft.subVectors(endPoint,startPoint);
 startPoint.addScaledVector(shaft,u.kind===1?-3.95:-2.36);
 shaft.subVectors(endPoint,startPoint);
 viewSegment.set(eye.x-P.x,eye.y-goalY,eye.z-P.z);
 let inv=1/max(.01,viewSegment.lengthSq());
 for(let j=0;j<=7;j++){
  let x=startPoint.x-P.x+shaft.x*j/7,y=startPoint.y-goalY+shaft.y*j/7,z=startPoint.z-P.z+shaft.z*j/7;
  let k=(x*dx+y*viewSegment.y+z*dz)*inv;
  if(k<-.022||k>1.084)continue;
  let vx=x-k*dx,vy=y-k*viewSegment.y,vz=z-k*dz;
  if(vx*vx+vz*vz+vy*vy*.29<.129)return true
 }
 return false
}

// Line cavalry use the same articulated skeleton as Red Hare, with a lighter
// surface mesh and independently dyed saddle cloth and coat for each animal.
function cavalryRenderer(){
 const rig=createChampion(T,true),root=rig.horse,bones=[],mounts=[],capacity=24;
 const coats=[0x463330,0xa87a54,0x49251b,0x2c2728,0xa79b86,0x652f18,0x643820].map(C);
 const coatBase=C(0x99351c);
 const standard=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71});
 standard.onBeforeCompile=program=>{
  program.vertexShader='attribute float coatKind;attribute vec3 silk;attribute float conceal;varying float vConceal;\n'+program.vertexShader.replace('#include <color_vertex>',`
     vConceal=conceal;vColor = color.rgb;
     if(coatKind>.5&&coatKind<1.5)vColor*=instanceColor;
     else if(coatKind>1.5&&coatKind<2.5)vColor*=mix(vec3(.47,.58,.68),instanceColor,.096);
     else if(coatKind>2.5)vColor=silk*(color.r*.92);
  `);
  program.fragmentShader='varying float vConceal;\n'+program.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   if(vConceal>0.0&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<vConceal)discard;`)
 };
 // Cluster vertices in bind space, preserving selected surface boundaries.
 function cluster(g,cell){
  const p=g.attributes.position,idx=g.index,colors=g.attributes.color,kind=g.attributes.coatKind;
  let cache=new Map(),id=new Int32Array(p.count),pos=[],cols=[],tags=[],weights=[],faces=[];
  for(let j=0;j<p.count;j++){
   let x=p.getX(j),y=p.getY(j),z=p.getZ(j),u=colors.getX(j),v=colors.getY(j),w=colors.getZ(j);
   let h=kind?kind.getX(j):u>.12&&u>v*5&&v>w*2?1:0;
   let n=Math.round(x/cell)+256*(Math.round(y/cell)+256*(Math.round(z/cell)+256*h));
   let k=cache.get(n);
   if(k===undefined){k=tags.length;cache.set(n,k);tags.push(h);weights.push(0);pos.push(0,0,0);cols.push(0,0,0)}
   pos[3*k]+=x;pos[3*k+1]+=y;pos[3*k+2]+=z;
   cols[3*k]+=u;cols[3*k+1]+=v;cols[3*k+2]+=w;weights[k]++;id[j]=k
  }
  for(let j=0;j<pos.length;j++){let inv=1/weights[floor(j/3)];pos[j]*=inv;cols[j]*=inv}
  const source=idx?.array;
  for(let i=0;i<(idx?.count||p.count);i+=3){
   let a=id[source?source[i]:i],b=id[source?source[i+1]:i+1],c=id[source?source[i+2]:i+2];
   if(a!==b&&a!==c&&b!==c)faces.push(a,b,c)
  }
  let result=new T.BufferGeometry();result.setIndex(faces);
  result.setAttribute('position',new T.Float32BufferAttribute(pos,3));result.setAttribute('color',new T.Float32BufferAttribute(cols,3));result.setAttribute('coatKind',new T.Float32BufferAttribute(tags,1));result.computeVertexNormals();
  return result
 }
 root.traverse(o=>{
  if(!o.isMesh||!o.geometry.attributes.patina)return;
  let groups=[];
  for(let tier of [0,1]){
   let g=cluster(o.geometry,tier?.063:.018);
   let mesh=new T.InstancedMesh(g,standard,capacity);
   g.setAttribute('conceal',new T.InstancedBufferAttribute(new Float32Array(capacity),1));
   g.setAttribute('silk',new T.InstancedBufferAttribute(new Float32Array(capacity*3),3));
   mesh.frustumCulled=false;mesh.castShadow=!tier;mesh.receiveShadow=true;mesh.setColorAt(0,coats[0]);mesh.count=0;
   scene.add(mesh);groups.push(mesh);mounts.push(mesh)
  }
  bones.push({source:o,groups})
 });
 const reins=new T.InstancedMesh(new T.CylinderGeometry(.009,.011,1,4),basic(0x291510),capacity*4);
 scene.add(reins);reins.count=0;reins.frustumCulled=false;
 const a=V(),b=V(),c=V(),up=V(0,1,0),stick=new T.Object3D(),delta=V(),tint=C(0),silk=C(0);
 function rein(x,y){
  delta.subVectors(y,x);stick.position.copy(x).lerp(y,.5);stick.scale.y=delta.length();
  stick.quaternion.setFromUnitVectors(up,delta.normalize());stick.updateMatrix();reins.setMatrixAt(reins.count++,stick.matrix)
 }
 function render(list,t,cam){
  for(let m of mounts)m.count=0;
  reins.count=0;
  let num=0;
  for(let u of list){
   if(!u.riding||num>=capacity)continue;
   let d=dist(u,cam.position);if(d>110)continue;
   let tier=d>(quality<.9?13:23)?1:0;
   num++;
   const scale=u.build||.945;
   const cy=cos(u.yaw),sy=sin(u.yaw);
   const groundAt=tier?null:(x,z)=>(ground(u.x+scale*(x*cy+z*sy),u.z+scale*(-x*sy+z*cy))-u.y)/scale;
   root.rotation.set(u.pitch,u.yaw,u.bank,'YXZ');root.scale.setScalar(scale);root.position.set(u.x,u.y,u.z);
   rig.pose({horseOnly:true,horsePhase:u.phase,horseSpeed:u.speed,mounted:true,t:t+u.id*.293,turn:u.steer||0,groundAt,slope:u.pitch,bank:u.bank});
   root.updateMatrixWorld(true);
   tint.copy(coats[u.id%coats.length]);tint.r/=coatBase.r;tint.g/=coatBase.g;tint.b/=coatBase.b;
   silk.setHex(u.color??0x5d3534).multiplyScalar(1.76);
   for(let part of bones){
    const m=part.groups[tier],i=m.count++;
    m.setMatrixAt(i,part.source.matrixWorld);m.setColorAt(i,tint);
    m.geometry.attributes.silk.setXYZ(i,silk.r,silk.g,silk.b);m.geometry.attributes.conceal.setX(i,u.obscure||0)
   }
   if(!tier&&!u.flee&&!(u.obscure>.46)){
    const neck=root.children[0].children.find(o=>o.isGroup&&o.position.z<-.3);
    for(let s of [-1,1]){
     if(neck)a.set(s*.13,.13,-1.03).applyMatrix4(neck.matrixWorld);
     else a.set(s*.13,1.58,-1.65).applyMatrix4(root.matrixWorld);
     b.set(-.11+s*.055,1.96,-.35).applyMatrix4(root.matrixWorld);
     c.copy(a).lerp(b,.5);c.x+=.31*cy*s;c.y-=.11;c.z-=.31*sy*s;
     rein(a,c);rein(c,b)
    }
   }
  }
  for(let m of mounts){
   m.visible=m.count>0;if(!m.count)continue;
   m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.geometry.attributes.silk.needsUpdate=true;m.geometry.attributes.conceal.needsUpdate=true
  }
  reins.visible=reins.count>0;reins.instanceMatrix.needsUpdate=true
 }
 render.triangles=[0,1].map(i=>bones.reduce((sum,p)=>sum+p.groups[i].geometry.index.count/3,0));
 return render
}
const remounts=[];
function cavalryPose(u){
 let sn=sin(u.yaw),cs=cos(u.yaw);
 const height=(x,z)=>ground(u.x+cs*x+sn*z,u.z-sn*x+cs*z);
 const tilt=atan2(height(0,-.85)-height(0,.85),1.7),roll=atan2(height(.43,0)-height(-.43,0),.86);
 u.pitch=damp(u.pitch,clamp(tilt,-.48,.48),21,dt);
 u.bank=damp(u.bank,clamp(roll*.7+u.steer*min(.135,u.speed*.013),-.34,.34),19,dt);
 let f=u.phase,run=clamp((u.speed-4)*.136),gait=clamp(u.speed/3);
 u.seat=u.build*(1.703+(.031*cos(2*f-.72)+.033*run*sin(f-.84))*gait+.005*sin((t+u.id*.293)*2)+.019*run*cos(f));
 u.lean=.05+.23*run;
}
function horseman(u,index){
 u.riding=true;u.build=.93+.036*sin(u.id*1.31);
 u.pitch=u.bank=u.steer=0;u.lane=index%2===0?1:-1;u.runout=0;u.reform=0;u.gallop=0;
 u.kind=index%3?1:2;
 u.full=u.hp=max(93,u.hp+23);u.cool=.35;
 cavalryPose(u)
}
function marshalCavalry(b){
 remounts.length=0;
 if(b.siege||b.defend||b.type==='Raid')return;
 let heading=b.site.cart?b.site.yaw:b.site.patrol?atan2(P.x-b.x,P.z-b.z):0;
 for(let side of [0,1]){
  let candidates=units.filter(u=>u.side===side&&!u.support&&!u.ally&&u.kind!==3);
  let riders=side?min(6,2+floor(b.enemyCount/10)):min(P.horses,candidates.length);
  for(let i=0;i<riders;i++){
   const u=candidates[candidates.length-1-i],flank=(i%2?-1:1)*(10.5+floor(i/2)*1.96);
   let depth=(!side&&b.site.deployAt?max(4,b.site.deployAt-7):(side?-1:1)*(b.site.patrol?6:10))+sin(i)*.41;
   u.x=b.x+cos(heading)*flank+sin(heading)*depth;u.z=b.z-sin(heading)*flank+cos(heading)*depth;
   u.yaw=heading+(side?PI:0);
   saddleFit(u);horseman(u,i)
  }
 }
}
function throwRider(u){
 let q={x:u.x,y:u.y,z:u.z,id:u.id,yaw:u.yaw,color:u.color,riding:true,flee:true,speed:max(2,u.speed),phase:u.phase,build:u.build,steer:0,pitch:u.pitch,bank:u.bank,age:0};
 remounts.push(q);u.riding=false;u.fallFrom=u.seat-.91;u.y+=u.fallFrom;
 u.impX+=(cos(u.yaw)*u.lane)*3.74;u.impZ-=sin(u.yaw)*u.lane*3.74
}
function riderless(){
 for(let j=remounts.length-1;j>=0;j--){
  let u=remounts[j];u.age+=dt;
  let distToPlayer=dist(u,P);
  if(u.age>12||distToPlayer>72){remounts.splice(j,1);continue}
  let a=atan2(P.x-u.x,P.z-u.z)+.62*sin(u.id);
  u.yaw+=clamp(angle(a-u.yaw),-dt*2.63,dt*2.63);
  u.speed=min(11.2,u.speed+7*dt);
  u.x-=sin(u.yaw)*u.speed*dt;u.z-=cos(u.yaw)*u.speed*dt;
  if(saddleFit(u)>.058)u.yaw+=dt*5.3*(u.id%2?1:-1);
  u.phase+=dt*min(u.speed*2.12,5.4+.61*u.speed);cavalryPose(u)
 }
}
let cavalryOrder=0;
function cycleRiders(){
 if(!battle||!units.some(u=>u.riding&&!u.side&&!u.death))return;
 cavalryOrder=(cavalryOrder+1)%3;
 note(['Riders · Sweep the flanks','Riders · Guard my side','Riders · Follow army orders'][cavalryOrder]);
 for(let u of units)if(u.riding&&!u.side)u.runout=0;
 sfx('horn')
}
function steerHorse(u,target,tx,tz){
 let ox=u.x,oz=u.z,head=u.yaw,goal=atan2(u.x-tx,u.z-tz);
 let d=hypot(tx-u.x,tz-u.z),charging=u.runout>t,drive=target?10.4:min(10.8,d*1.58);
 if(charging){goal=u.course;drive=10.1}
 else if(target){
  // Pass on the left. A couched spear travels just outside the right shoulder.
  goal+=atan2(.73,max(1.05,d));
  if(d>8)goal+=u.lane*.16*smooth(8,23,d);
  if(d<2.22&&!u.attack){u.runout=t+.69;u.course=head+u.lane*.24}
 }
 const diff=angle(goal-head),rate=3.26-.158*u.gallop;
 u.steer=damp(u.steer,clamp(diff*1.7,-1,1),9,dt);
 u.yaw+=clamp(diff,-dt*rate,dt*rate);
 drive*=clamp(1.18-abs(diff)*.52,.13,1);
 if(u.y<0)drive*=.49;
 if(u.stun>0)drive=0;
 u.gallop+=clamp(drive-u.gallop,-dt*13.4,dt*7.8);
 if(target&&!charging&&u.cool<=0&&u.stun<=0&&!u.attack&&abs(diff)<.68&&d<3.04+u.gallop*.285){
  u.attack=.001;u.dir=1;u.target=target;u.landed=false;u.prevContact=false;
  u.course=u.yaw;u.runout=t+(u.gallop>5?1.12:.84)
 }
 if(u.attack)troopBlow(u);
 if(u.death)return;
 let sn=sin(u.yaw),cs=cos(u.yaw);
 u.x+=(-sn*u.gallop+u.impX)*dt;u.z+=(-cs*u.gallop+u.impZ)*dt;
 u.impX*=exp(-7*dt);u.impZ*=exp(-7*dt);
 let hit=saddleFit(u);
 if(hit>.03&&u.gallop>2){u.runout=0;u.gallop*=.65}
 u.vx=(u.x-ox)/dt;u.vz=(u.z-oz)/dt;u.speed=min(12,hypot(u.vx,u.vz));
 u.phase+=dt*min(u.speed*2.12,5.4+.61*u.speed);cavalryPose(u);
 if(u.speed>5&&floor(u.phase/PI)!==u.hoof&&dist(P,u)<18){
  u.hoof=floor(u.phase/PI);burst(u.x+.65*sn,u.y+.13,u.z+.65*cs,2,u.y<.05?2:0);
  if(dist(P,u)<9)sfx('riders',u)
 }
}
function fieldMorale(b){
 if(b.routedAt||b.siege||b.defend||b.duel||b.type==='Raid'||b.time<5||!b.foes)return;
 const standard=units.some(u=>u.side&&u.kind===3&&!u.death);
 if(b.foes>Math.ceil(b.enemyCount*(standard?.107:.19))||b.foes*1.45>b.allies+1)return;
 b.routedAt=t;b.broken=b.foes;
 for(let u of units){
  if(!u.side||u.death)continue;
  u.flee=true;u.attack=0;u.target=null;u.runout=0;u.block=false;
  u.outward=atan2(P.x-u.x,P.z-u.z)+(u.id%5-2)*.143
 }
 note('Their line has broken  ·  '+b.foes+' fleeing',2.7);sfx('horn')
}
function withdrawFoe(u){
 let tx=u.x-sin(u.outward)*18,tz=u.z-cos(u.outward)*18;
 if(reroute(u,tx,tz)){tx=u.detour.x;tz=u.detour.z}
 if(u.riding){steerHorse(u,null,tx,tz);return}
 u.yaw+=clamp(angle(atan2(u.x-tx,u.z-tz)-u.yaw),-dt*5.3,dt*5.3);
 u.speed=damp(u.speed,u.stun>0?0:5.46,9,dt);
 u.vx=-sin(u.yaw)*u.speed;u.vz=-cos(u.yaw)*u.speed;
 u.x+=dt*u.vx;u.z+=dt*u.vz;u.phase+=dt*u.speed*3.43;collide(u,.37)
}

function respectHorse(o,r){if(!P.mounted)equineSpace(o,r)}
let lockTarget=null;
function nearestFoe(reach=P.mounted?70:24){return units.reduce((a,u)=>u.side&&!u.death&&!u.tower&&!(u.reserve&&battle?.gate)&&dist(P,u)<(a?dist(P,a):reach)?u:a,null)}
function unit(x,z,side,kind,color,ally=''){
 let hp=kind===2||kind===4?110:kind===3?70:56;
 if(!side)hp+=P.trained*10;
 return {x,z,y:ground(x,z),side,kind,color,id:nextID++,ally,yaw:side===1?PI:0,hp,full:hp,phase:roll(0,TAU),speed:0,attack:0,cool:roll(.3,1.3),block:false,hit:0,death:0,dir:0,stun:0,impX:0,impZ:0,vx:0,vz:0,chargeTime:0}
}
function startFight(type,site,enemy=4){
 if(battle)return;
 if(type!=='Ambush')freeCampaign();
 followCart=false;for(let road of freightRoads)road.speed=0;
 let siege=type==='Siege',defend=type==='Defense',z=site.z+(siege||defend?54:type==='Raid'?site.r+16:0),x=site.x;
 let foes=type==='Intercept'?32:type==='Escort'?20+min(P.level,9):type==='Skirmish'?17+min(9,P.level):type==='Ambush'?30:siege?37+min(12,P.level):defend?32:22+min(15,P.level*2);
 battle={type,site,x,z,enemy,siege,defend,capture:0,enemyCount:foes,allies:P.troops+P.companions.length+retinue(),foes,dead:0,gate:siege?240:0,breached:false,time:0,kills:0};
 valor.start(battle);
 if(defend&&!site.side){
  let g=watchAt(site);
  battle.homeGuard=true;battle.garrison=g.guards;battle.guardLost=0;
  battle.allies+=g.guards
 }
 if(siege){site.door.active=true;site.obj.gate.visible=true;doorMotion(battle)}
 clearMissiles();P.arrows=quiverSize();units=[];order=0;
 for(let side of [0,1])for(let i=0;i<(side?foes:battle.allies);i++){
 let a=i%10-4.5,b=floor(i/10),near=side===0?1:-1;
 let px=x+a*1.94+roll(-.22,.22),pz=z+near*(12+b*1.83)+roll(-.2,.2);
 if(!side){let [lx,lz]=deploy(i);px=x+lx;pz=z+near*(11.5+lz)}
 if(site.cart){
 let lateral=(i%8-3.5)*1.82,step=(side?-1:1)*((side?13:6)+floor(i/8)*1.71);
 px=x+sin(site.yaw)*step+cos(site.yaw)*lateral;
 pz=z+cos(site.yaw)*step-sin(site.yaw)*lateral
 }
 if(site.patrol){
 let facing=atan2(P.x-x,P.z-z),step=side?-4:(site.deployAt||13),width=(i%7-3)*1.81;
 px=x+sin(facing)*(step+near*floor(i/7)*1.9)+cos(facing)*width;
 pz=z+cos(facing)*(step+near*floor(i/7)*1.9)-sin(facing)*width
 }
 if(type==='Ambush'&&side===0){px+=a>0?1.35:-1.35;pz+=1.2}
 if(defend)pz=side?z+11+b*1.7:z-11-deploy(i)[1];
 if(siege&&side&&i>=foes-8){px=x+(i%4-1.5)*1.6;pz=site.z+23-floor((foes-1-i)/4)*2}
 let friend=!side&&P.companions[i]||'';
 let u=unit(px,pz,side,friend?2:i===4?3:i%12===0?2:i%3?0:1,teams[side?enemy:0].color,friend);
 if(!side&&u.kind<2){
 u.kind=P.formation===1?1:P.formation===0?(i>=10&&i%10<8?1:0):u.kind;
 if(!P.formation)u.hp=u.full+=9
 }
 if(!side&&i>=P.troops+P.companions.length){
 u.support=true;u.kind=pact===2?1:pact===1?2:0;u.color=teams[pact].color;u.hp=u.full=pact===1?121:84
 }
 if(defend&&!side&&battle.homeGuard&&i>=battle.allies-battle.garrison){
  u.local=true;u.support=true;u.kind=i%3===0?1:0;u.color=teams[0].color;
  u.hp=u.full=81+watchAt(site).rampart*29;
 }
 if(side&&site.scouts?.[i]){
  const v=site.scouts[i];
  Object.assign(u,{x:v.x,z:v.z,y:v.y,yaw:v.yaw,kind:v.kind,phase:v.phase,hp:v.hp,full:v.full,id:v.id});
  if(lockTarget===v)lockTarget=u
 }
 if(defend)u.yaw+=PI;
 u.index=i;u.reserve=siege&&side&&i>=foes-8;collide(u,.36);if(u.reserve&&i>=foes-4)placeWatch(u,foes-i-1,site);units.push(u)
 }
 cavalryOrder=0;marshalCavalry(battle);bowDetail(battle);
 note(type==='Ambush'?'Black Wind attacks':type+' · '+site.name);
 sfx('horn')
}
function alterHP(u,dmg,ax,az,push){
 if(u.death)return;
 if(u.champion){push*=.32;dmg*=.86}
 let l=max(.01,hypot(u.x-ax,u.z-az));
 u.impX=(u.x-ax)/l*push;u.impZ=(u.z-az)/l*push;u.hit=.001;u.hp-=dmg;
 if(u.side&&ax===P.x&&az===P.z)valor.gain(dmg>25?16:8);
 if(u.hp<=0){
 u.death=.001;u.attack=0;if(u.riding)throwRider(u);
 if(u.side){battle.foes--;if(!battle.duel&&ax===P.x&&az===P.z){valor.kill();P.kills++;battle.kills++;P.xp+=8}}
 else {battle.allies--;if(u.local)battle.guardLost++;if(!u.ally&&!u.support)battle.dead++}
 }
}
function hurt(u,arrow=false,contact=null){
 let facing=abs(angle(atan2(P.x-u.x,P.z-u.z)-P.yaw))<1.92;
 if(P.immune>0||(P.dodge>.09&&P.dodge<.77)||!battle)return;
 let guard=facing&&P.block&&P.stamina>1;
 if(!arrow&&guard&&P.dir===u.dir&&P.parry>0){
 u.stun=1.45;P.stamina=min(100,P.stamina+14);alterHP(u,34,P.x,P.z,5.6);valor.gain(22);openGuard(u);note(challenge()?'Parry  ·  J to counter':'Parry',.65);sfx('parry');burst(P.x,P.y+1.5,P.z,12,1);stopTime=.068;return
 }
 let hit=(u.champion?.weight||(u.riding?20:u.kind===2?16:11))*(1-P.armor*.105);
 if(battle.type==='Ambush')hit*=.74;
 if(contact?.harness){hit*=.66;H.stamina=max(0,H.stamina-4)}
 if(guard){P.stamina=max(0,P.stamina-10);hit*=P.dir===u.dir?0:.45;sfx('parry');burst(P.x,P.y+1.5,P.z,7,1)}
 if(hit>0){P.hp-=hit*(valor.active()?.69:1);P.hit=.001;shake=.095;sfx('hit')}
 P.immune=.36
}
let markerTime=0,hitMarker=0,chainUntil=0,cmdPoint={x:0,z:0},horseStep=0;
function command(i){if(battle?.duel)return;order=i;cmdPoint={x:P.x,z:P.z,yaw:P.yaw};note(['Charge','Rally on me','Hold the line'][i]);sfx('horn')}
function ai(){
 let b=battle;b.time+=dt;if(b.siege)doorMotion(b);riderless();fieldMorale(b);
 // Allocate space around each opponent. Do not send an entire line after
 // a passing horse when there are undefended infantry only steps away.
 P.engaged=0;
 for(let v of units)v.engaged=0;
 for(let u of units){
 if(u.death){
 u.death=min(1,u.death+dt*1.6);
 if(!u.tower&&u.death<.94){u.x+=u.impX*dt;u.z+=u.impZ*dt;u.impX*=exp(-7.3*dt);u.impZ*=exp(-7.3*dt);collide(u,.34);if(u.fallFrom)u.y+=u.fallFrom*max(0,1-u.death*u.death*1.72)}
 continue
 }
 u.cool-=dt;u.stun-=dt;u.chargeTime-=dt;
 if(u.hit&&(u.hit+=dt*3.5)>1)u.hit=0;
 if(u.flee){withdrawFoe(u);continue}
 if(u.tower){towerAI(u,b);continue}
 let side=u.side,target=side?P:null,near=side?dist(P,u):1e5;
 let best=near+max(0,P.engaged-2)*(near<2.66?.39:2.29);
 for(let v of units){
 if(u.side===v.side||v.death||v.tower||b.gate>0&&!!v.reserve!==!!u.reserve)continue;
 let dx=u.x-v.x,dz=u.z-v.z,k=dx*dx+dz*dz;if(k>=best*best)continue;
 let d=sqrt(k),cost=d+max(0,v.engaged-1)*(d<2.66?.37:2.27);
 if(v.riding&&!u.riding&&v.speed>4.9)cost+=clamp(d-2.7,0,4.7);
 if(cost<best){target=v;near=d;best=cost}
 }
 if(u.fieldBow&&fieldArcher(u,target,near,b))continue;
 if(target)target.engaged++;
 let pole=u.kind===1||u.kind===2,reach=pole?2.41:1.76;
 if(!pole&&target&&(target===P?P.mounted:target.riding)){
  let axial=(sin(target.yaw)*(target.x-u.x)+cos(target.yaw)*(target.z-u.z))/max(.01,near);
  reach+=.58*axial*axial
 }
 let tx=target?.x??u.x,tz=target?.z??u.z;
 if(side&&b.type==='Escort'&&near>reach+.64&&u.index%3===0){
 tx=b.x;tz=b.z;target=null
 }
 if(side&&b.defend&&near>reach+.64&&u.index%3===0){
 tx=b.x+((u.index%5)-2)*.83;tz=b.site.z+32;target=null
 }
 if(!side&&u.riding&&cavalryOrder===1&&near>3.7){
 let shift=u.lane*(3.6+floor((u.index%6)/2)*2.23);
 tx=P.x+cos(P.yaw)*shift+sin(P.yaw)*2;tz=P.z-sin(P.yaw)*shift+cos(P.yaw)*2;target=null
 }
 if(!side&&order&&(!u.riding||cavalryOrder===2)){
 let anchor=order===1?P:cmdPoint;
 let [dx,dz]=deploy(u.index),a=order===1?P.yaw:cmdPoint.yaw;
 let fx=anchor.x+dx*cos(a)+(dz+1.92)*sin(a),fz=anchor.z-dx*sin(a)+(dz+1.92)*cos(a);
 if(near>reach+.5&&(order===2||dist(u,anchor)>12||near>7)){tx=fx;tz=fz;target=null}
 }
 if(u.reserve&&b.gate>0){target=null;tx=u.x;tz=u.z}
 if(b.siege&&!side&&order===0&&(!target||!b.gate&&u.z>b.site.z+34&&tz<b.site.z+31)){
 tx=b.x+(u.index%5-2)*.98;tz=b.site.z+(b.gate>0?34+floor(u.index/5)*1.24:29);target=null
 }
 if(b.siege&&!b.gate&&u.z<b.site.z+30&&tz>b.site.z+34){tx=b.x;tz=b.site.z+33;target=null}
 if(reroute(u,tx,tz)){tx=u.detour.x;tz=u.detour.z;target=null}
 if(u.riding){steerHorse(u,target,tx,tz);continue}
 let r=hypot(tx-u.x,tz-u.z),direction=atan2(u.x-tx,u.z-tz);
 let move=r>(target?reach*.82:.46)&&!u.attack&&u.stun<=0;
 let speed=move?(side?3.35:3.58)*(.9+.2*sin(u.id))*(r<1?.6:1):0;
 if(r>.1&&u.attack<.22)u.yaw+=angle(direction-u.yaw)*min(1,dt*10);
 u.block=!!target&&u.kind===0&&near<3.9&&u.cool>.32&&!u.attack&&u.stun<=0;
 if(u.champion){
 u.block=u.stun<=0&&u.attack<.19&&near<3.7&&u.cool<.63;
 if(!u.attack&&u.stun<=0&&near<3.4&&u.cool>.26){
 direction+=sin(u.id+u.combo*3.6)>0?PI*.56:-PI*.56;speed=1.74
 }
 }
 let crowded=pole&&target&&near<1.48&&!u.attack&&u.stun<=0;
 if(crowded){
  speed=-2.52;direction=atan2(u.x-target.x,u.z-target.z);
  u.backstep=(u.backstep||0)+dt;
 }else u.backstep=0;
 if(target&&(!crowded||u.backstep>.47)&&near<reach&&u.cool<=0&&u.stun<=0&&!u.attack){
 u.landed=u.prevContact=false;u.attack=.001;u.target=target;u.dir=floor(random()*3)-1;if(u.champion)u.combo++
 }
 orderedCarry(u);
 if(u.attack)troopBlow(u);
 let vx=-sin(direction)*speed,vz=-cos(direction)*speed;
 for(let v of units){if(v===u||v.death||v.tower)continue;
 let x=u.x-v.x,z=u.z-v.z,d=x*x+z*z;if(d>.98||d===0)continue;let m=(1/sqrt(d)-1)*6;vx+=x*m;vz+=z*m
 }
 let d=dist(u,P),rad=P.mounted?1.24:.78;
 if(d<(P.mounted?2.12:rad)){
 if(P.mounted&&leap.clearance<.5&&P.speed>7&&side&&u.chargeTime<=0&&facingUnit(P,u,.89)&&
   hypot((u.x-P.x)*cos(P.yaw)-(u.z-P.z)*sin(P.yaw),max(0,(P.x-u.x)*sin(P.yaw)+(P.z-u.z)*cos(P.yaw)-1.14))<.97&&!coverBetween(P,u)){alterHP(u,P.speed*2.45,P.x,P.z,9);u.stun=.75;u.chargeTime=2;P.speed*=.94;shake=.044;sfx('hit')}
 let f=max(0,rad/max(.02,d)-1)*12;vx+=(u.x-P.x)*f;vz+=(u.z-P.z)*f
 }
 u.vx=damp(u.vx,vx,15,dt);u.vz=damp(u.vz,vz,15,dt);u.x+=(u.vx+u.impX)*dt;u.z+=(u.vz+u.impZ)*dt;u.impX*=exp(-6*dt);u.impZ*=exp(-6*dt);
 u.speed=hypot(u.vx,u.vz);u.phase+=u.speed*dt*3.43;respectHorse(u,.33);collide(u,.37)
 }
 infantryContact();
 if(b.defend||b.type==='Escort'){
 const inside=o=>b.type==='Escort'?dist(o,b)<6:abs(o.x-b.x)<4.8&&abs(o.z-b.site.z-32)<5.5;
 let enemy=false,friendly=inside(P);
 for(let u of units)if(!u.death&&inside(u)){if(u.side)enemy=true;else friendly=true}
 b.capture=clamp(b.capture+(enemy&&!friendly?dt:-dt*1.5),0,9);
 }
 if(P.hp<=0||b.capture>=9)finish(false);
 else if(!b.foes&&!b.gate&&(!b.breached||t-b.breachAt>.72)||b.routedAt&&t-b.routedAt>3.6)finish(true);
 else if(dist(P,b)>(b.duel?15:112))finish(false,true)
}
function makeWay(){
 H.retreat=0;
 if(!battle)return;
 let best=0;
 for(let k of [-1,1])for(let turn of [-.72,0,.72]){
  const theta=H.yaw+turn,dx=k*sin(theta),dz=k*cos(theta);
  let q={x:H.x+dx*1.34,z:H.z+dz*1.34,yaw:theta};
  if(dist(P,q)>3.31||dist(P,q)<1.56||saddleFit(q)>.08||coverBetween(H,q,.77))continue;
  const u=q.x-P.x,v=q.z-P.z;
  let room=abs(u*cos(yaw)-v*sin(yaw))+.32*(u*sin(yaw)+v*cos(yaw));
  for(let o of units)if(!o.death&&!o.tower&&dist(q,o)<1.37)room-=1.46;
  room-=.17*abs(turn);
  if(room>best){best=room;H.depart=theta;H.retreat=k}
 }
 H.backUntil=t+.89
}
function easeOut(){
 const rem=H.backUntil-t;
 if(!H.retreat||rem<=0||!battle||dist(P,H)>3.14){
  H.retreat=0;H.speed=0;return
 }
 const a=H.yaw+clamp(angle(H.depart-H.yaw),-1.72*dt,1.72*dt);
 let speed=2.29*sin(PI*clamp(rem/.89)),d=speed*dt*H.retreat;
 const q={x:H.x+d*sin(a),z:H.z+d*cos(a),yaw:a};
 if(dist(P,q)<1.23||saddleFit(q)>.023||units.some(u=>!u.death&&!u.tower&&dist(u,q)<.87&&dist(u,H)>dist(u,q))){
   H.retreat=H.speed=0;return
 }
 Object.assign(H,q);
 H.speed=speed;H.phase-=H.retreat*dt*hoofCadence(speed)
}
function mount(){
 if(leap.active||countering())return;
 if(battle?.duel)return note("On foot only  ·  Leave the court to yield");
 if(P.mounted){
 let trial=null;
 for(let flank of [1,-1]){
  let q={x:P.x+cos(P.yaw)*1.55*flank,z:P.z-sin(P.yaw)*1.55*flank};
  collide(q,.46);
  if(dist(q,P)>=1.06&&!coverBetween(P,q,.7)){trial=q;break}
 }
 if(!trial)return note('Find room to dismount');
 P.attack=P.dodge=0;P.mounted=false;P.speed=P.vx=P.vz=H.speed=0;Object.assign(P,trial);makeWay();if(!battle)note('On foot')
 }else if(dist(P,H)<3.4){
 if(coverBetween(P,H,.7))return note('Move around the obstacle to mount');
 P.attack=P.dodge=P.vx=P.vz=0;P.yaw=H.yaw;P.speed=H.speed;P.mounted=true;P.x=H.x;P.z=H.z;P.y=H.y;H.calling=false;H.retreat=0;note('Red Hare')}
 else {H.retreat=0;H.calling=true;H.since=t;sfx('whistle');note('Red Hare is coming')}
}
function dodge(){
 if(leap.active)return;
 if(P.dodge||P.stamina<21||P.attack>.1&&P.attack<.57)return;
 P.dodge=.001;P.stamina-=21;P.attack=0;P.evade=yaw+(keys.KeyA?PI/2:keys.KeyD?-PI/2:keys.KeyW?0:PI);sfx('swing')
}
function hoofCadence(speed){
 return speed<.001?0:min(max(6.36,speed*2.12),5.4+max(speed,1.58)*.61)
}
function move(){
 let forward=(keys.KeyW?1:0)-(keys.KeyS?1:0),right=(keys.KeyD?1:0)-(keys.KeyA?1:0);
 let old=P.yaw,m=P.mounted,guide=cartGuide();
 const reply=(mouseAttack||keys.KeyJ||t<swingUntil)&&!P.attack?challenge():null;
 if(keys.ArrowLeft)yaw+=dt*(P.bow?.85:1.82);if(keys.ArrowRight)yaw-=dt*(P.bow?.85:1.82);
 if(keys.ArrowUp)pitch=clamp(pitch-dt*(P.bow?.6:1),P.bow?-.68:-.26,1.04);if(keys.ArrowDown)pitch=clamp(pitch+dt*(P.bow?.6:1),P.bow?-.68:-.26,1.04);
 P.dir=right;let wantBlock=!reply&&!P.bow&&!!(mouseBlock||keys.KeyK)&&P.stamina>2&&!P.attack&&!P.dodge;
 if(wantBlock&&!P.block)P.parry=.31;P.parry-=dt;P.block=wantBlock;
 P.immune-=dt;
 if(!P.bow&&!P.attack&&!P.block&&!P.dodge&&(mouseAttack||keys.KeyJ||t<swingUntil)&&P.stamina>=8){
 P.attack=.001;P.combo=t<chainUntil?(P.combo+1)%3:0;P.swingDir=right||[1,-1,0][P.combo];swingUntil=0;P.stamina-=valor.active()?3:8;let victim=windUp();
 if(reply)engageReply(reply);
 else if(!m){
 P.yaw=yaw;
 if(victim&&dist(victim,P)<3.6)P.yaw=atan2(P.x-victim.x,P.z-victim.z)
 }
 }
 if(P.attack){
 let pre=P.attack;P.attack+=dt*(valor.active()?1.34:1)/(countering()?.49:P.combo===2?.76:.54);
 if(pre<.28&&P.attack>=.28)sfx('swing');

 if(P.attack>=1){if(battle)battle.counter=null;P.attack=0;chainUntil=t+.63}
 }
 if(P.hit&&(P.hit+=dt*3.6)>=1)P.hit=0;
 if(!P.dodge)P.stamina=min(100,P.stamina+dt*(P.attack?4:P.block?6:22));
 if(H.stamina<=1)H.tired=true;if(H.stamina>=20)H.tired=false;
 let run=(keys.ShiftLeft||keys.ShiftRight)&&(!m||!H.tired),water=P.y<.08;
 let ox=P.x,oz=P.z;
 advanceLeap();
 if(m&&!leap.active){
 let steer=right&&!P.block?right:0;
 if(ridingSchool.running&&!right&&forward>0)guide={heading:clamp((P.x-laneX)*.35,-.34,.34),speed:run?15.8+H.training:8.4};
 if(steer&&!lockTarget)yaw-=steer*dt*(2.14-abs(P.speed)*.051);
 let maxTurn=dt*(3.75-abs(P.speed)*.125);
 if(guide||forward||steer||abs(P.speed)>.6||P.block||P.attack||P.bow||lockTarget)P.yaw+=clamp(angle((guide?guide.heading:yaw)-P.yaw),-maxTurn,maxTurn);
 let speed=guide?guide.speed:forward>0?(run?15.8+H.training:8.4):forward*4;
 // Reel in the reins when a locked target is behind Red Hare. Ease
 // back into the rider's requested pace as we come around the bend.
 if(lockTarget&&!P.bow&&forward>0&&battle){
  const heading=atan2(P.x-lockTarget.x,P.z-lockTarget.z);
  const bend=smooth(.61,1.94,abs(angle(heading-P.yaw)));
  speed=lerp(speed,min(4.25,speed),bend);
 }
 let slope=(ground(P.x-sin(P.yaw),P.z-cos(P.yaw))-P.y);
 if(battle&&speed>9&&P.attack&&units.some(u=>u.side&&!u.death&&dist(u,P)<5))speed=8.7;
 speed*=clamp(1-slope*.68,.36,1.14)*(water?.48:1)*(P.block?.52:1);
 P.speed+=clamp(speed-P.speed,-dt*14,dt*(P.speed<0?14:9));
 if(run&&P.speed>8)H.stamina=max(0,H.stamina-dt*7);else H.stamina=min(horseMax(),H.stamina+dt*6);
 P.x-=sin(P.yaw)*P.speed*dt;P.z-=cos(P.yaw)*P.speed*dt
 }else if(m){
  P.x-=sin(P.yaw)*P.speed*dt;P.z-=cos(P.yaw)*P.speed*dt
 }else{
 let a=yaw-atan2(right,forward),n=(forward||right)?(run?6.7:4.05)*(water?.56:1)*(P.block?.48:P.attack?.68:1):0;
 if(guide){a=guide.heading;n=guide.speed}
 const riposte=countering();
 if(riposte){
  let foe=riposte.foe,d=dist(foe,P);
  a=riposte.facing;
  if(!foe.death&&d>1&&!coverBetween(P,foe)){
   a=atan2(P.x-foe.x,P.z-foe.z);
   P.yaw+=angle(a-P.yaw)*min(1,dt*15)
  }
  n=!foe.death&&P.attack<.53&&d>1.57?min(5.7,(d-1.57)*14):0
 }
 if(!P.attack&&(guide||n||P.bow||P.block||lockTarget))P.yaw+=angle((P.bow||P.block||lockTarget?yaw:a)-P.yaw)*min(1,dt*15);
 P.vx=damp(P.vx,-sin(a)*n,14,dt);P.vz=damp(P.vz,-cos(a)*n,14,dt);P.x+=P.vx*dt;P.z+=P.vz*dt;
 H.stamina=min(horseMax(),H.stamina+dt*7);
 if(H.calling){
 H.yaw=atan2(H.x-P.x,H.z-P.z);H.speed=min(13,dist(H,P)*2);H.x-=sin(H.yaw)*dt*H.speed;H.z-=cos(H.yaw)*dt*H.speed;saddleFit(H);H.phase+=dt*hoofCadence(H.speed);
 if(t-H.since>8&&dist(H,P)>3){
  let g=battle?.gate&&battle.site;
  if(g&&(H.z-g.z-32)*(P.z-g.z-32)<0){H.calling=false;H.speed=0;note('Red Hare is on the far side of the gate')}
  else{let q={x:P.x+cos(yaw)*2,z:P.z-sin(yaw)*2,yaw:H.yaw};saddleFit(q);if(!coverBetween(P,q,.7))Object.assign(H,q)}
 }
 if(dist(H,P)<2.35){H.calling=false;H.speed=0}
 }else if(H.retreat)easeOut();
 }
 if(P.dodge){let s=sin(P.dodge*PI)*(m?12:10)*dt;P.x-=sin(P.evade)*s;P.z-=cos(P.evade)*s;if((P.dodge+=dt*2.05)>=1)P.dodge=0}
 wagonSpace(P,m?1.05:.38);
 if(m){
 let adjustment=saddleFit(P);
 if(adjustment>.025&&abs(P.speed)>6){shake=.048;P.speed*=.64}
 }else{respectHorse(P,.38);collide(P,.4)}
 let actual=hypot(P.x-ox,P.z-oz)/dt;
 if(m){if(actual<abs(P.speed)*.18)P.speed*=.7;
 H.x=P.x;H.z=P.z;H.y=P.y;H.yaw=P.yaw;H.speed=abs(P.speed);H.phase+=dt*hoofCadence(actual)*(leap.active?.36:1);resolveLeap();
 }else {P.speed=actual;P.phase+=dt*actual*3.27}
 P.turn=damp(P.turn,clamp((P.yaw-old)/dt*.55,-1,1),10,dt);
 let beat=floor((m?H.phase:P.phase)/PI);
 if(!leap.active&&beat!==horseStep&&actual>.55){horseStep=beat;sfx(water?'water':m?'hoof':'step');if(!m)burst(P.x+sin(P.yaw)*.11,P.y+.04,P.z+cos(P.yaw)*.11,2,water?2:0)}
}
// Short local detours around garrison corners, tree trunks and boulders.
function reroute(u,tx,tz){
 if(u.detour&&u.detour.expires>t&&dist(u,u.detour)>.55)return true;
 u.detour=null;
 if(t<(u.rethink||0))return false;
 u.rethink=t+.17;
 let dx=tx-u.x,dz=tz-u.z,r=hypot(dx,dz);
 if(r<1.9)return false;
 let blocks=tiles.get(tileID(u.x,u.z));if(!blocks)return false;
 let x=u.x+dx/r*.87,z=u.z+dz/r*.87;
 for(let b of blocks){
 if(!b.active||abs(x-b.x)>b.w+.34||abs(z-b.z)>b.d+.34)continue;
 let mx=b.w+.71,mz=b.d+.71;
 let sx=u.x>=b.x?1:-1,sz=u.z>=b.z?1:-1;
 if(abs(u.x-b.x)-b.w>abs(u.z-b.z)-b.d){
 if(abs(u.z-b.z)<b.d*.56)sz=tz>b.z?1:-1;
 }else if(abs(u.x-b.x)<b.w*.56)sx=tx>b.x?1:-1;
 u.detour={x:b.x+sx*mx,z:b.z+sz*mz,expires:t+1.12};return true
 }
 return false
}
// The sweep follows the actual blade tip instead of drawing a fixed HUD arc.
const bladePath=[],trailGeo=new T.BufferGeometry(),trailPos=new T.BufferAttribute(new Float32Array(3*30),3),trailColor=new T.BufferAttribute(new Float32Array(4*30),4),trailFaces=[];
for(let j=2;j<30;j+=2)trailFaces.push(j-2,j-1,j,j,j-1,j+1);
trailGeo.setAttribute('position',trailPos);trailGeo.setAttribute('color',trailColor);trailGeo.setIndex(trailFaces);
const trail=put(trailGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,blending:T.AdditiveBlending,side:T.DoubleSide,depthWrite:false,forceSinglePass:true}),0,0,0,false);trail.frustumCulled=false;
function traceBlade(){
 const bright=valor.active(),life=bright?.207:.115;
 while(bladePath.length&&t-bladePath[0].t>life)bladePath.shift();
 if(P.attack>.23&&P.attack<.78&&bladePath.at(-1)?.t!==t){
 hero.weapon.updateWorldMatrix(true,false);
 bladePath.push({t,a:V(0,1.15,0).applyMatrix4(hero.weapon.matrixWorld),b:V(0,1.964,0).applyMatrix4(hero.weapon.matrixWorld)})
 }
 trail.visible=bladePath.length>1;if(!trail.visible)return;
 for(let i=0;i<bladePath.length;i++){
 let {a,b,t:s}=bladePath[i],f=clamp(1-(t-s)/life);
 trailPos.setXYZ(i*2,a.x,a.y,a.z);trailPos.setXYZ(i*2+1,b.x,b.y,b.z);
 trailColor.setXYZW(i*2,1,.31,.04,bright?f*.18:0);trailColor.setXYZW(i*2+1,bright?2:1,.82,bright?.18:.47,f*f*(bright?.79:.37))
 }
 trailPos.needsUpdate=trailColor.needsUpdate=true;trailGeo.setDrawRange(0,(bladePath.length-1)*6)
}

// Draw and loose. The arrow flies from the animated bow, with a moving sight
// line for locked targets. A free shot follows the reticle and drops under gravity.
const missiles=[],flightAxis=V(0,0,-1);
let bowBlend=0,drawStart=false,recover=0,drawCancel=false;
Object.assign(P,{bow:false,draw:0,bowYaw:0,elevation:0,arrows:18});
function changeArm(){
 if(battle?.duel)return note("Halberds only in a trial");
 if(P.dodge||P.attack)return;
 P.bow=!P.bow;P.draw=0;drawStart=false;drawCancel=false;P.block=false;lockTarget=null;
 swingUntil=0;mouseAttack=false;keys.KeyJ=false;
 if(P.bow&&!battle)P.arrows=quiverSize();
 note(P.bow?'Horn bow  ·  Hold to draw, release to fire':'Sky Piercer')
}
function bestMark(){
 if(ridingSchool.running)return ridingSchool.markTarget();
 let best=null,score=1e4;
 for(let u of battle?units:raidMarks()){
 if(!u.side||u.death||u.reserve&&battle.gate&&!u.tower||dist(P,u)>80)continue;
 let p=V(u.x,u.y+(u.riding?2.12:1.24),u.z).project(camera);
 if(p.z>1||p.z<0||abs(p.x)>1.15||abs(p.y)>1.15)continue;
 let v=hypot(p.x*camera.aspect,p.y)+dist(P,u)*.0016;
 if(v<score){score=v;best=u}
 }
 return best
}
function clearMissiles(){
 for(let v of missiles)scene.remove(v.obj);missiles.length=0;
 P.draw=0;drawCancel=drawStart=false;recover=0
}
const shaftShape=new T.CylinderGeometry(.012,.009,.84,6).rotateX(-PI/2).translate(0,0,.42);
const pointShape=new T.ConeGeometry(.029,.13,5).rotateX(-PI/2).translate(0,0,-.022);
const woodMat=basic(0xac6e38),tipMat=basic(0x484031);
const traceShape=new T.BufferGeometry().setFromPoints([V(),V(0,0,2.24)]);
const arrowTrail=[0xffebad,0xff9155].map(color=>new T.LineBasicMaterial({color,transparent:true,opacity:.68,depthWrite:false,blending:T.AdditiveBlending}));
function looseArrow(from,velocity,owner,power=1){
 let obj=new T.Group(),trace=new T.Line(traceShape,arrowTrail[+(owner!==P)]);
 obj.add(new T.Mesh(shaftShape,woodMat),new T.Mesh(pointShape,tipMat),trace);
 obj.position.copy(from);obj.quaternion.setFromUnitVectors(flightAxis,velocity.clone().normalize());
 scene.add(obj);missiles.push({obj,trace,velocity,owner,power,age:0})
}
function arcVelocity(from,to,speed,tracked){
 let d=to.clone().sub(from);
 if(!tracked)return d.normalize().multiplyScalar(speed);
 let sec=clamp(d.length()/speed,.04,3);
 for(let k=0;k<3;k++){
 d.copy(to).sub(from);
 d.x+=(tracked.vx||0)*sec;d.z+=(tracked.vz||0)*sec;d.y+=4.905*sec*sec;
 sec=clamp(d.length()/speed,.04,3)
 }
 return d.normalize().multiplyScalar(speed)
}
function loosePlayer(){
 alignRider(dt);
 const pos=hero.bowNock?.getWorldPosition(V())||V(P.x,P.y+(P.mounted?2.59:1.48),P.z);
 const forward=camera.getWorldDirection(V());
 let range=60,mark=lockTarget&&!lockTarget.death?lockTarget:null;
 if(!mark){
 // Sight in at the first surface under the reticle. Retain gravity for a free shot.
 for(let j=1;j<=90;j++){
 let q=camera.position.clone().addScaledVector(forward,j);
 if(q.y<=ground(q.x,q.z)){range=j;break}
 }
 if(battle){
 let focus=.035;
 for(let u of units){
 if(!u.side||u.death||dist(P,u)>80||u.reserve&&battle.gate&&!u.tower)continue;
 let q=V(u.x,u.y+(u.riding?2.12:1.28),u.z).project(camera),r=hypot(q.x*camera.aspect,q.y);
 if(q.z>0&&q.z<1&&r<focus){focus=r;range=camera.position.distanceTo(V(u.x,u.y+(u.riding?2.12:1.28),u.z))}
 }
 }
 }
 let to=mark?V(mark.x,mark.y+(mark.riding?2.12:1.26),mark.z):camera.position.clone().addScaledVector(forward,range);
 if(!mark&&to.clone().sub(pos).dot(forward)<1.3)to.copy(pos).addScaledVector(forward,17);
 let v=arcVelocity(pos,to,27+P.draw*37,mark);
 looseArrow(pos,v,P,P.draw);P.arrows--;sfx('loose');shake=.022;
 P.draw=0;recover=t+.46;drawStart=false
}
function handleBow(){
 if(!P.bow)return;
 P.bowYaw=clamp(angle(yaw-P.yaw),-1.24,1.24);
 P.elevation=clamp(-pitch,-.9,.6);
 if(mouseBlock||keys.KeyK||P.dodge){drawCancel=true;P.draw=0;drawStart=false;swingUntil=0;return}
 let holding=mouseAttack||keys.KeyJ;
 if(!holding)drawCancel=false;
 if(drawCancel||t<recover)return;
 if(holding||t<swingUntil){
 swingUntil=0;
 if(!P.arrows){note('Empty quiver  ·  Q for halberd');drawCancel=true;return}
 if(!drawStart)sfx('draw');
 drawStart=true
 }
 if(drawStart){
 P.draw=clamp(P.draw+dt*1.46);
 if(!holding&&P.draw>.16)loosePlayer()
 }
}
function placeWatch(u,i,s){
 u.kind=5;u.tower=true;u.yaw=PI;
 u.x=s.x+[-21.65,-11.3,11.3,21.65][i];u.z=s.z+32.52;u.y=s.y+5.43;
 u.cool=.75+i*.59;u.hp=u.full=53
}
function towerAI(u,b){
 if(!b.gate){
 // After a breach the survivors regroup out of sight behind the gatehouse.
 u.tower=false;u.kind=1;u.attack=0;u.cool=.51;u.target=null;
 u.x=b.x+Math.sign(u.x-b.x)*(abs(u.x-b.x)>16?3.1:1.22);u.z=b.site.z+26;
 u.impX=u.impZ=0;collide(u,.37);return
 }
 let v=u.target;
 if(!u.attack||!v||v.death){
 let best=68;v=null;
 for(let a of [P,...units]){
 if(a.side||a.death||a.z<b.site.z+36.5)continue;
 let d=dist(a,u);if(d>65)continue;
 let score=d*(a===P?(u.index%2?.71:1.3):1);
 if(score<best){v=a;best=score}
 }
 u.target=v
 }
 if(!v||u.stun>0){u.attack=0;return}
 let from=V(u.x,u.y+1.48,u.z),aim=V(v.x,v.y+(v===P&&P.mounted?2.17:1.23),v.z);
 let vec=arcVelocity(from,aim,39,v===P&&P.mounted?{vx:-P.speed*sin(P.yaw),vz:-P.speed*cos(P.yaw)}:v);
 u.yaw=atan2(-vec.x,-vec.z);u.elevation=atan2(vec.y,hypot(vec.x,vec.z));u.dir=0;
 if(u.cool<=0&&!u.attack)u.attack=.001;
 if(!u.attack)return;
 let prev=u.attack;u.attack+=dt*.89;
 if(prev<.62&&u.attack>=.62){
 from.x-=.105*cos(u.yaw)+.07*sin(u.yaw);from.z+=.105*sin(u.yaw)-.07*cos(u.yaw);
 vec.x+=roll(-.48,.48);vec.z+=roll(-.48,.48);vec.y+=roll(-.29,.29);
 looseArrow(from,vec,u);if(dist(P,u)<31)sfx('volley',u)
 }
 if(u.attack>=1){u.attack=0;u.cool=roll(1.25,2.25)}
}
function arrowsStep(){
 for(let i=missiles.length-1;i>=0;i--){
 const a=missiles[i],pos=a.obj.position;a.age+=dt;
 if(a.age>4.4||a.stuck&&a.age>2.6){
 scene.remove(a.obj);missiles.splice(i,1);continue
 }
 if(a.stuck)continue;
 let last=pos.clone(),v=a.velocity;
 pos.addScaledVector(v,dt);pos.y-=4.905*dt*dt;v.y-=9.81*dt;
 a.obj.quaternion.setFromUnitVectors(flightAxis,v.clone().normalize());
 let wall=coverBetween(last,pos,0)||pos.y<=max(ground(pos.x,pos.z),0);
 let impact=null,hit=null,player=a.owner===P;
 if(!wall&&player&&ridingSchool.contact(a,last,pos)){missiles.splice(i,1);continue}
 if(!wall&&!battle&&player&&firstShot(a,last,pos))return;
 const friendly=player||a.owner.side===0;
 if(!wall&&battle){
 let nearest=1e5;
 for(let u of friendly?units:[P,...units]){
 if(u.death||!!u.side!==friendly||abs(u.x-pos.x)>1.86||abs(u.z-pos.z)>1.86)continue;
 let h=bodyHit(last,pos,u,u===P?.48:.385);
 if(!h)continue;
 let r=dist(last,h);if(r<nearest){nearest=r;hit=u;impact=h}
 }
 }
 if(hit){
 if(hit===P)hurt(a.owner,true);
 else{
 let shield=hit.block&&facingUnit(hit,a.owner,1.3);
 let damage=player?(15+53*a.power+P.level*2)*(impact.y>hit.y+(hit.riding?2.42:1.6)?1.6:1):friendly?25+P.trained*3:25;
 alterHP(hit,shield?damage*.19:damage,a.owner.x,a.owner.z,1.6);
 if(player){sfx(shield?'clash':'hit');hit.stun=.17;markerTime=t+.29;hitMarker=1}
 }
 burst(impact.x,impact.y,impact.z,5,1);scene.remove(a.obj);missiles.splice(i,1)
 }else if(wall){
 a.trace.visible=false;a.stuck=true;
 if(dist(pos,P)<16)sfx('thunk',pos);
 burst(pos.x,pos.y,pos.z,5,pos.y<.06?2:3)
 }else if(!friendly&&!a.heard&&dist(P,pos)<3){a.heard=true;sfx('whizz',pos)}
 }
}
function bowSight(g,x,y){
 let r=18-P.draw*10,color=P.draw===1?'#ffcf68':'#fff2d2';
 g.save();g.shadowColor='#211508';g.shadowBlur=3;
 circle(g,x,y,1.75,color);circle(g,x,y,r,null,'#17130c88',2.7);
 g.lineWidth=1.8;g.strokeStyle=color;
 for(let i=0;i<4;i++){g.beginPath();g.arc(x,y,r,PI*i*.5+.21,PI*(i+1)*.5-.21);g.stroke()}
 line(g,x-27,y+33,x+27,y+33,'#140f08b0',4);
 line(g,x-27,y+33,x-27+54*P.draw,y+33,color,2);
 g.fillStyle=color;g.font='bold 14px Georgia';g.fillText(P.arrows+(lockTarget?'   ·   '+Math.round(dist(P,lockTarget))+' m':''),x,y+53);
 g.restore()
}

// Scouts on the road remain at their positions when engaged from a distance.
// A hit can open a skirmish without crossing the patrol's proximity trigger.
function raidMarks(){
 if(battle||hasCargo()||place)return [];
 return patrols.filter(b=>b.cool<=t&&dist(b,P)<83).flatMap(b=>b.members)
}
function engageBand(band){
 if(battle||place||hasCargo()||band.cool>t)return;
 const d=dist(P,band);
 if(d>83)return;
 let scouts=band.members.slice();
 save();band.cool=t+174;lastWarned=null;
 const site={x:band.x,z:band.z,name:band.name,patrol:true,scouts,deployAt:max(13,d+3.6)};
 startFight('Skirmish',site)
}
function firstShot(a,last,pos){
 let victim=null,impact=null,range=Infinity;
 for(let u of raidMarks()){
  if(abs(u.x-pos.x)>1.88||abs(u.z-pos.z)>1.88)continue;
  let h=bodyHit(last,pos,u,.4);
  if(h&&dist(last,h)<range){victim=u;impact=h;range=dist(last,h)}
 }
 if(!victim)return false;
 let band=patrols.find(o=>o.members.includes(victim)),index=band.members.indexOf(victim);
 let left=P.arrows,kept=P.bow;
 engageBand(band);if(!battle)return false;
 let mark=units.find(u=>u.side&&u.index===index);
 P.arrows=left;
 if(kept)lockTarget=mark;
 let damage=(15+53*a.power+P.level*2)*(impact.y>mark.y+1.6?1.6:1);
 alterHP(mark,damage,P.x,P.z,1.6);
 mark.stun=.17;markerTime=t+.29;hitMarker=1;
 burst(impact.x,impact.y,impact.z,7,1);sfx('hit',impact);
 return true
}
// Train and equip a rear rank. The archers are drawn from existing infantry,
// dismounting at city battles like the rest of the troop.
function bowDetail(b){
 b.waitForVolley=false;b.bowmen=0;b.fireAt=-20;b.shots=[0,0];
 for(let side of [0,1]){
  let list=units.filter(u=>u.side===side&&!(side&&b.site.scouts?.[u.index])&&!u.support&&!u.ally&&!u.riding&&!u.tower&&!u.reserve&&u.kind<3);
  let wanted=side?(b.type==='Skirmish'?3:b.type==='Raid'||b.type==='Intercept'||b.homeGuard?5:0):P.bows;
  let n=min(max(0,list.length-3),wanted);
  if(!side)b.bowmen=n;
  for(let i=0;i<n;i++){
   let u=list[list.length-i-1];
   u.fieldBow=true;u.quiver=side?8:12;u.kind=5;u.elevation=0;u.volleyAt=-100;
   u.cool=.34+.16*(i%7);u.shooter=i;u.rangedAim=null;
  }
 }
}
function bowOrder(volley){
 let b=battle;if(!b||b.duel)return;
 let archers=units.filter(u=>!u.side&&u.fieldBow&&u.quiver&&!u.death);
 if(!archers.length)return note('No archers ready');
 if(!volley){
  b.waitForVolley=!b.waitForVolley;
  if(b.waitForVolley){
   b.fireAt=-20;
   for(let u of archers)if(u.kind===5){u.attack=0;u.rangedAim=null}
  }
  note(b.waitForVolley?'Hold fire  ·  6 to loose a volley':'Fire at will');sfx('horn');return
 }
 if(t-b.fireAt<2.8)return note('Archers are nocking arrows');
 b.waitForVolley=true;b.fireAt=t;
 for(let u of archers){
  if(u.kind===5){u.attack=0;u.rangedAim=null;u.cool=.04+.045*(u.shooter%5)}
 }
 note('Volley  ·  '+archers.length+' archers');sfx('horn')
}
function arcClear(origin,velocity,endpoint){
 const range=dist(origin,endpoint),speed=hypot(velocity.x,velocity.z);
 let prev=origin,pts=Math.ceil(range/2),sec=range/max(speed,1);
 for(let j=1;j<=pts;j++){
  let s=sec*j/pts;
  let q={x:origin.x+velocity.x*s,y:origin.y+velocity.y*s-4.905*s*s,z:origin.z+velocity.z*s};
  if(ground(q.x,q.z)>q.y||coverBetween(prev,q,0))return false;
  prev=q
 }
 return true
}
function shoulderBow(u){
 if(u.kind!==5)return;
 u.kind=0;u.attack=0;u.block=false;u.cool=.12;u.elevation=0;u.rangedAim=null;u.target=null;u.prevContact=false
}
function fieldArcher(u,target,near,b){
 // Ground threats always decide when to draw a sword, even when targeting the parapet.
 const marked=!u.side&&lockTarget&&!lockTarget.death&&dist(u,lockTarget)<52&&
              (!lockTarget.reserve||lockTarget.tower||!b.gate)?lockTarget:null;
 const aimAt=marked||target;
 if(!u.quiver||near<6.4||u.stun>0||!u.side&&b.siege&&!b.gate&&!aimAt){
  shoulderBow(u);return false
 }
 if(u.kind!==5){
  if(near<10||u.attack)return false;
  u.kind=5;u.cool=max(.18,u.cool)
 }
 let commanded=!u.side&&b.waitForVolley,ready=commanded&&t-b.fireAt<1.64&&u.volleyAt!==b.fireAt;
 const advance=!u.side&&order===1&&dist(u,P)>18;
 if(!u.attack&&(advance||!aimAt||(!marked&&near>49)||t<u.seekLane&&!ready)){
  u.rangedAim=null;return false
 }
 let foe=u.rangedAim;
 if(!u.attack||!foe||foe.death){
  foe=aimAt;
  if(!foe||foe.death||dist(foe,u)>57){u.attack=0;u.rangedAim=null;return false}
  u.rangedAim=foe
 }
 const aiming=atan2(u.x-foe.x,u.z-foe.z);
 u.yaw+=angle(aiming-u.yaw)*min(1,dt*11);
 let dirX=sin(u.yaw),dirZ=cos(u.yaw);
 u.block=false;
 if(!u.attack&&u.cool<=0&&(!commanded||ready)&&abs(angle(aiming-u.yaw))<.25){
  u.attack=.001;u.landed=false;u.target=foe
 }
 if(u.attack){
  let q=u.attack;u.attack+=dt*.98;
  const start=V(u.x-dirZ*.105-dirX*.07,u.y+1.48,u.z+dirX*.105-dirZ*.07);
  let aim=V(foe.x,foe.y+((foe===P?P.mounted:foe.riding)?2.04:1.18),foe.z);
  let motion=foe===P&&P.mounted?{vx:-P.speed*sin(P.yaw),vz:-P.speed*cos(P.yaw)}:foe;
  let v=arcVelocity(start,aim,u.side?41:44,motion);
  u.elevation=atan2(v.y,hypot(v.x,v.z));u.yaw=atan2(-v.x,-v.z);
  if(q<.62&&u.attack>=.62){
   if(!arcClear(start,v,aim)){
    u.attack=0;u.seekLane=t+1.3;u.rangedAim=null;u.cool=.53;u.volleyAt=b.fireAt;return false
   }
   let spread=u.side?.86:max(.31,.68-.09*P.trained);
   v.x+=roll(-spread,spread);v.z+=roll(-spread,spread);v.y+=roll(-spread*.62,spread*.62);
   looseArrow(start,v,u);u.landed=true;u.quiver--;u.volleyAt=b.fireAt;b.shots[u.side]++;
   if(dist(P,u)<37)sfx('volley',u)
  }
  if(u.attack>=1){
   u.attack=0;u.cool=roll(1.38,1.99);u.rangedAim=null;u.target=null
  }
 }
 let speed=near<9.4?-2.17:0;
 u.vx=damp(u.vx,-speed*dirX,12,dt);u.vz=damp(u.vz,-speed*dirZ,12,dt);
 u.x+=(u.vx+u.impX)*dt;u.z+=(u.vz+u.impZ)*dt;
 u.impX*=exp(-6*dt);u.impZ*=exp(-6*dt);
 u.speed=hypot(u.vx,u.vz);u.phase+=u.speed*dt*3.28;
 respectHorse(u,.38);collide(u,.37);
 return true
}
function bowState(b){
 let n=0,shafts=0;for(let u of units)if(!u.side&&u.fieldBow&&!u.death&&u.quiver){n++;shafts+=u.quiver}
 return n?'5 '+(b.waitForVolley?'Holding fire':'Fire at will')+' · 6 Volley · '+n+' bows · '+shafts+' arrows':'Archers fighting on foot'
}

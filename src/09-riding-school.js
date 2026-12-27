// On the downs beyond Dragon Ford a long strip of ground has been levelled
// for the cavalry. The rails hinge forward when the horse catches one.
function practiceGround(){
 const course=new T.Group();scene.add(course);
 const circles=[],rails=[],red=0x811b17,plum=0x351516,gold=0xe3ac53,ink=0x172431,white=0xecd7a0;
 const geometry=new T.CylinderGeometry(.5,.5,1,12),beam=new T.BoxGeometry(),marker=new T.Object3D();
 const timber=new T.MeshStandardMaterial({roughness:.73});
 function batch(shape,cap){
  let mesh=new T.InstancedMesh(shape,timber,cap);mesh.castShadow=mesh.receiveShadow=true;mesh.count=0;
  course.add(mesh);return mesh
 }
 const pillars=batch(geometry,700),planks=batch(beam,400);
 function stick(x,y,z,a,b,c,r,color,section=pillars){
  let start=V(x,y,z),end=V(a,b,c);
  marker.position.copy(start).lerp(end,.5);
  marker.scale.set(r,start.distanceTo(end),r);
  marker.quaternion.setFromUnitVectors(V(0,1,0),end.sub(start).normalize());
  marker.updateMatrix();section.setMatrixAt(section.count,marker.matrix);
  section.setColorAt(section.count++,C(color))
 }
 const cloth=canvas(128,384),g=cloth.getContext('2d');
 g.fillStyle='#7f1711';g.fillRect(0,0,128,384);
 g.strokeStyle='#e5a64d';g.lineWidth=4;g.strokeRect(8,9,112,362);g.lineWidth=1.5;g.strokeRect(15,17,98,345);
 g.font='bold 88px serif';g.fillStyle='#f6d899';g.textAlign='center';
 for(let i=0;i<2;i++)g.fillText('飛騎'[i],64,153+i*105);
 g.beginPath();g.arc(64,58,15,0,TAU);g.fill();g.beginPath();g.arc(64,316,14,0,TAU);g.fill();
 const colors=new T.MeshStandardMaterial({map:texture(cloth),side:T.DoubleSide,roughness:.88});
 colors.onBeforeCompile=shader=>{
  shader.uniforms.clockTime=propTime;
  shader.vertexShader='uniform float clockTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float v=(1.-uv.y)*(.36+.06*uv.x);
   float k=clockTime*3.5+uv.y*5.8+instanceMatrix[3].x*.9;
   transformed.z+=v*(.53*sin(k)+.27*sin(k*1.9+uv.x*5.3));
   transformed.x+=v*(.61+.52*sin(k*.62));
   transformed.y+=v*(.16-.16*sin(k));`)
 };
 const flags=new T.InstancedMesh(new T.PlaneGeometry(.84,2.52,6,18),colors,32);
 flags.count=0;flags.castShadow=true;course.add(flags);
 function standard(x,z,side){
  let y=ground(x,z);
  stick(x,y-.08,z,x,y+4.79,z,.123,red);
  stick(x-.53,y+4.45,z,x+.53,y+4.45,z,.076,gold);
  stick(x,y+4.65,z,x,y+4.94,z,.153,gold);
  for(let i of [0,.19,.38,1.12,4.35])stick(x,y+i,z,x,y+i+.061,z,.142,i>1?gold:ink);
  flags.setMatrixAt(flags.count++,new T.Matrix4().makeTranslation(x,y+3.15,z+.076));
  obstacle(x,z,.22,.22,4.9,y)
 }
 for(let z of [477,455,407,359,327])for(let side of [-1,1])standard(laneX+side*5.9,z,side);
 for(let z=321;z<494;z+=5){
  for(let side of [-1,1]){
   let x=laneX+side*8.3,y=ground(x,z),j=ground(x,z+5);
   stick(x,y-.11,z,x,y+1.2,z,.15,0x65432c);
   stick(x,y+1.12,z,x,y+1.21,z,.162,gold);
   for(let k of [.45,.94])stick(x,y+k,z,x,j+k,z+5,.096,0x825738,planks);
   obstacle(x,z+2.5,.14,5,1.1,min(y,j))
  }
 }
 const targetFace=canvas(384),a=targetFace.getContext('2d'),reed=rng(4771);
 for(let i=190;i>0;i--){
  let burn=i>134?'#ac7c3d':i>119?'#331d14':i>85?'#ead39d':i>64?'#28404a':i>40?'#d0a661':i>22?'#942a1d':'#d64d2c';
  a.fillStyle=burn;a.beginPath();a.arc(192,192,i,0,TAU);a.fill();
  a.strokeStyle=i%6===0?'#24120877':'#ffdf8a33';a.lineWidth=1.5;a.stroke();
 }
 for(let j=0;j<4000;j++){
  let theta=reed()*TAU,r=reed()*187;
  a.beginPath();a.strokeStyle=reed()>.47?'#ffdda634':'#2915073a';a.arc(192,192,r,theta,theta+reed()*.22);a.stroke()
 }
 const bull=new T.MeshStandardMaterial({map:texture(targetFace),roughness:.98,side:T.DoubleSide});
 for(let i=0;i<3;i++){
  let z=455-48*i,x=laneX,y=ground(x,z);
  for(let side of [-1,1]){
   const bx=x+side*4.5;
   stick(bx,y-.15,z,bx,y+1.22,z,.19,red,planks);
   for(let m of [.14,.84,1.15])stick(bx,y+m,z,bx,y+m+.08,z,.205,gold,planks);
   stick(bx,y+.94,z,bx,y-.03,z+.85,.107,0x543320);
   obstacle(bx,z,.23,.34,1.25,y)
  }
  const rail=new T.Group();rail.position.set(x,y+.02,z);course.add(rail);
  function rod(y,d,width,hue,x=0){
   const m=new T.Mesh(new T.CylinderGeometry(d,d,width,10),new T.MeshStandardMaterial({color:hue,roughness:.65}));
   m.position.set(x,y,0);m.rotation.z=PI/2;m.castShadow=m.receiveShadow=true;rail.add(m)
  }
  rod(.62,.078,8.94,red);rod(.27,.043,8.94,0x663922);
  for(let k=-4;k<=4;k++)rod(.62,.082,.44,k%2?white:gold,k*.98);
  let block=obstacle(x,z,8.93,.15,.694,y);block.practice=true;
  rails.push({x,y,z,rail,block,passed:false,dropped:-Infinity});
  x+=i===1?-4.06:4.06;z-=21;y=ground(x,z);
  let disc=new T.Group();disc.position.set(x,y+1.74,z);course.add(disc);
  let face=new T.Mesh(new T.CircleGeometry(1.04,48),bull);
  face.position.z=.132;disc.add(face);
  let straw=new T.Mesh(new T.CylinderGeometry(1.046,1.046,.26,48),new T.MeshStandardMaterial({color:0x936030,roughness:1}));
  straw.rotation.x=PI*.5;straw.castShadow=straw.receiveShadow=true;disc.add(straw);
  for(let s of [-1,1]){
   stick(x+s*.77,y-.11,z+.39,x+s*.26,y+2.3,z-.18,.141,0x57311c);
   stick(x+s*.55,y-.12,z-1,x+s*.39,y+1.98,z,.115,0x856039)
  }
  stick(x-.59,y+.91,z+.19,x+.59,y+.91,z+.19,.13,gold);
  obstacle(x,z-.12,1.04,.55,1.57,y);
  circles.push({x,y:y+.48,z,side:1,disc,sideBoard:true,struck:false,struckAt:-Infinity})
 }
 let riding=null,result=null,lastZ=0;
 function clear(){
  riding=null;
  if(lockTarget?.sideBoard)lockTarget=null
 }
 function start(){
  if(battle||hasCargo()||frontier.march)return;
  teleport({x:laneX,z:477});closePanel();
  resetFlight();clearMissiles();P.bow=false;lockTarget=null;
  P.attack=P.dodge=P.turn=P.hit=0;
  H.stamina=horseMax();H.tired=false;H.phase=0;P.stamina=100;
  P.arrows=quiverSize();pitch=.149;zoom=camDist=6.25;lastZ=P.z;
  for(let item of rails){
   item.passed=false;item.dropped=-Infinity;item.block.active=true;item.rail.rotation.x=0
  }
  for(let drum of circles){drum.struck=false;drum.struckAt=-Infinity;drum.disc.rotation.x=0}
  riding={began:0,index:0,cleared:0,targets:0};
  note('Flying cavalry   ·   Hold Shift + W to run',2.4);draw(0)
 }
 function finish(){
  const seconds=t-riding.began,cleared=riding.cleared,targets=riding.targets,under=seconds<=20;
  let rank=under&&cleared===3?(targets===3?3:targets?2:1):0;
  let amount=(rank>0&&rank>(H.record||0))?(rank-(H.record||0))*46:0;
  if(amount){H.record=rank;P.gold+=amount;P.renown+=amount*3/46;P.xp+=amount*18/46;checkLevel()}
  result={seconds,cleared,targets,rank,amount};
  clear();sfx(rank?'coin':'horn');save();menu('course')
 }
 function panel(){
  const r=result;
  return headingBox('Dragon Ford   ·   Flying cavalry',['Try the course again','Bronze seal','Silver seal','Gold seal'][r.rank])+
    stats(r.seconds.toFixed(2)+' s',r.cleared+' / 3 rails',r.targets+' / 3 targets')+
    desc(r.amount?'The stable master awards '+r.amount+' coin, '+(r.amount*3/46)+' renown and '+(r.amount*18/46)+' experience.':r.rank?'Your best seal is recorded. Earn a higher seal to claim the difference.':'Clear three rails in 20 seconds. Press X when Red Hare is about seven metres from each rail.')+
    desc('Q equips the bow. R marks a straw target ahead. Hold J to draw, then release. Hit one for silver or all three for gold.')+
    btn('Run again',start,'Retry',!frontier.march,'primary')+btn('Return to Dragon Ford',()=>{teleport(sites[7]);closePanel();save()},'Camp')+btn('Keep riding',closePanel,'Free ride')
 }
 function markTarget(){
  for(let q of circles)if(!q.struck&&q.z+3<P.z&&P.z-q.z<46)return q;
  return null
 }
 function contact(a,p,q){
  if(abs(q.x-laneX)>12||q.z<316||q.z>463)return false;
  for(let mark of circles){
   let s=(mark.z+.135-p.z)/(q.z-p.z||1e-7);
   if(s<0||s>1||mark.struck)continue;
   let v=p.clone().lerp(q,s);
   if(hypot(v.x-mark.x,v.y-(mark.y+1.26))>1.05)continue;
   mark.struck=true;mark.struckAt=t;
   if(riding&&riding.began&&P.mounted){riding.targets++;note('Bullseye   ·   '+riding.targets+' / 3',.58)}
   burst(v.x,v.y,v.z,10,3);sfx('thunk',v);markerTime=t+.25;hitMarker=1;
   if(lockTarget===mark)lockTarget=null;
   scene.remove(a.obj);
   return true
  }
  return false
 }
 function tick(){
  const range=abs(P.x-laneX)<16&&P.z<498&&P.z>305;
  if(!range&&!riding)return;
  if(riding&&(!P.mounted||!range||battle||frontier.march||P.z>492||abs(P.x-laneX)>8)){
   clear();if(!battle)note('Riding trial ended');return
  }
  if(riding&&!riding.began&&P.z<483.9)riding.began=t;
  for(let item of rails){
   let gap=P.z-item.z;
   const hitSpeed=cos(P.yaw)*P.speed;
   if(item.block.active&&P.mounted&&abs(P.x-item.x)<4.27&&abs(gap)<1.56&&gap*hitSpeed>0&&abs(hitSpeed)>1&&leap.clearance+.17*leap.arc<.77){
    // The crossbar takes the impulse along the track. Carry it clear
    // of the forelegs, then let it rebound against its leather stop.
    item.block.active=false;item.dropped=t;
    item.direction=Math.sign(hitSpeed);
    item.hinge8=clamp(.99/abs(hitSpeed),.057,.263);
    P.speed*=.73;shake=.058;sfx('oak');burst(P.x,item.y+.56,item.z,7,3)
   }
   if(!item.block.active&&item.hinge8){
    const u=max(0,t-item.dropped)/item.hinge8;
    const stop=1.47,angle=u<1?stop*(1.22-.22*u)*u:stop-.091*abs(sin((u-1)*3.86))*Math.exp(-1.37*(u-1));
    item.rail.rotation.x=-item.direction*angle
   }
   if(riding&&!item.passed&&gap<-.95&&lastZ>=item.z-.95){
    item.passed=true;riding.index++;
    if(abs(P.x-item.x)<4.27&&item.block.active&&leap.active){riding.cleared++;sfx('coin');note('Clear   ·   '+riding.cleared+' / 3',.65)}
   }
  }
  for(let q of circles){
   if(q.struck){
    if(t-q.struckAt>6&&!riding){q.struck=false;q.disc.rotation.x=0}
    else q.disc.rotation.x=-1.44*smooth(0,.26,t-q.struckAt)
   }
   if(lockTarget===q&&(q.struck||P.z<q.z+2.8))lockTarget=null
  }
  if(riding){
   lastZ=P.z;
   if(riding.began&&P.z<327)finish()
  }
 }
 function hud(){
  const r=riding,next=rails[r.index],d=next?P.z-next.z:P.z-327;
  const clock=r.began?t-r.began:0;
  let goal=!r.began?'Gallop   ·   Shift + W':next?(d<10.4&&d>3.5&&!leap.active?'X   ·   Jump now':d>0?'Rail '+(1+r.index)+'   ·   '+Math.ceil(d)+' m':'Over the rail'):'Finish   ·   '+Math.ceil(d)+' m';
  return ['Flying cavalry  /  '+clock.toFixed(1)+' s',goal,'X Jump   ·   '+r.cleared+' / 3 clear   ·   '+r.targets+' / 3 targets']
 }
 const waypoint=()=>riding?rails[riding.index]||{x:laneX,z:327}:null;
 return {rails,circles,start,clear,finish,contact,panel,markTarget,tick,hud,waypoint,get running(){return !!riding},get record(){return result},draw(){course.visible=P.z>120&&abs(P.x-laneX)<325}}
}

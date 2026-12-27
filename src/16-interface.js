const icon=d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+d+'</svg>';
const sunIcon=icon('<circle cx="12" cy="12" r="4"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3"/>');
const moonIcon=icon('<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>');
const rainIcon=icon('<path d="M7 14a4 4 0 0 1 0-8 6 6 0 0 1 11 1 3.5 3.5 0 0 1 0 7H7Zm1 3-2 4m7-4-2 4m7-4-2 4"/>');
const mouse=side=>icon('<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M5 11h14M12 2v9"/><path fill="#f8e8c4" stroke="none" d="'+(side?'M13 3q5 1 5 7h-5Z':'M11 3Q6 4 6 10h5Z')+'"/>');
const keycap=k=>'<kbd>'+k+'</kbd>',strip=(key,name,cls='')=>'<span class="'+cls+'">'+(key[0]==='<'?key:keycap(key))+name+'</span>';
let sensitivity=1;
let noteEnd=0,infoOn=false,uiOn=true,soundOn=true,hudKey='',chosen=sites[0],actions=[],mapPaper;
function note(msg,duration=2.1){$('notes')._text=msg;$('notes').textContent=localText(msg);noteEnd=t+duration}
function markup(id,html){let e=$(id);if(e._html!==html){e.innerHTML=html;writeHan(e);e._html=html}}
function toggle(id,v){$(id).hidden=!v}
function line(g,x,y,x2,y2,color,w=1){g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()}
function circle(g,x,y,r,c,outline,w=1){g.beginPath();g.arc(x,y,r,0,TAU);if(c){g.fillStyle=c;g.fill()}if(outline){g.lineWidth=w;g.strokeStyle=outline;g.stroke()}}
function mark(g,x,y,s,c){
 g.save();g.translate(x,y);g.rotate(PI/4);g.lineWidth=1.7;g.strokeStyle=c;g.fillStyle='#1f201b';g.fillRect(-s,-s,2*s,2*s);g.strokeRect(-s,-s,s*2,s*2);g.fillStyle=c;g.fillRect(-s*.5,-s*.5,s,s);g.restore()
}
function arrow(g,x,y,a,r){g.save();g.translate(x,y);g.rotate(-a);g.fillStyle='#fff3cc';g.strokeStyle='#341b0c';g.lineWidth=1.4;g.beginPath();g.moveTo(0,-r);g.lineTo(.66*r,.74*r);g.lineTo(0,.45*r);g.lineTo(-r*.66,r*.74);g.closePath();g.fill();g.stroke();g.restore()}
function cartography(){
 const c=canvas(1024),g=c.getContext('2d'),data=g.createImageData(1024,1024);
 for(let i=0;i<1024;i++)for(let j=0;j<1024;j++){
 let x=i-512,z=j-512,h=ground(x,z),a=ground(x-3,z-3)-h;
 let f=clamp(190+roll(-8,8)+noise(x*.033,z*.033)*16+a*6-max(0,h-8)*1.55-((h*1.46)%5<.28?15:0),54,236);
 let idx=4*(i+j*1024);data.data[idx]=f;data.data[idx+1]=f*.872;data.data[idx+2]=f*.642;data.data[idx+3]=255
 }
 g.putImageData(data,0,0);g.save();g.translate(512,512);
 for(let {x,z} of groveData){g.fillStyle='#45533557';g.beginPath();g.moveTo(x-3,z+3);g.lineTo(x,z-4);g.lineTo(x+3,z+3);g.fill()}
 g.lineCap='round';
 for(let [w,c] of [[25,'#827451'],[22,'#526e71'],[17,'#739196']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();for(let z=-512;z<513;z++)g.lineTo(riverX(z),z);g.stroke()}
 for(let [w,c] of [[4.2,'#83633c'],[2.3,'#e9d398']])for(let r of roads)line(g,r.x,r.z,r.x+r.dx,r.z+r.dz,c,w);
 g.restore();return c
}
function poi(g,x,y,s,r,lit=false){
 g.save();g.translate(x,y);
 if(lit)circle(g,0,0,r+6,'#ffdd8066','#ffdb77',2);
 let c='#'+teams[s.side].color.toString(16).padStart(6,'0');g.fillStyle=c;g.strokeStyle='#ffe7b1';g.lineWidth=1.8;
 if(s.kind==='city'){
 g.beginPath();g.moveTo(-r,r);g.lineTo(-r,-r*.44);g.lineTo(-r*1.35,-r*.44);g.lineTo(0,-r*1.3);g.lineTo(r*1.35,-r*.44);g.lineTo(r,-r*.44);g.lineTo(r,r);g.closePath();g.fill();g.stroke();g.fillStyle='#f1ce8a';g.fillRect(-r*.21,.12*r,r*.42,r*.92)
 }else if(s.kind==='camp'){
 g.beginPath();g.moveTo(-r,r*.9);g.lineTo(0,-r);g.lineTo(r,r*.9);g.closePath();g.fill();g.stroke()
 }else circle(g,0,0,r*.76,c,'#ffefd1',2);g.restore()
}
function chart(){
 if(!mapPaper)mapPaper=cartography();let c=$('cart'),g=c.getContext('2d');g.drawImage(mapPaper,0,0);g.save();g.translate(512,512);
 g.lineWidth=4;g.strokeStyle='#543b20';g.strokeRect(-506,-506,1012,1012);
 g.textAlign='center';g.font='bold 26px Georgia';g.lineJoin='round';
 warChart(g);
 for(let s of sites){
 poi(g,s.x,s.z,s,18,s===chosen);
 let label=s.z+50;
 if(abs(P.x-s.x)<90&&abs(P.z-label+9)<39||expedition&&abs(expedition.x-s.x)<84&&abs(expedition.z-label+10)<27)label=s.z-47;
 g.fillStyle='#2e261b';g.strokeStyle='#e4cb9d';g.strokeText(localText(s.name),s.x,label);g.fillText(localText(s.name),s.x,label)
 }
 for(let side of [-1,1])line(g,laneX+side*8,328,laneX+side*8,488,'#854729',2);
 for(let gate of ridingSchool.rails)line(g,laneX-6,gate.z,laneX+6,gate.z,'#854729',3);
 g.font='italic 22px Georgia';g.fillStyle='#382313';g.fillText(localText('Riding trial'),laneX-70,427);
 if(intro){mark(g,0,39,10,'#fbce64');g.font='italic 22px Georgia';g.fillText(localText('Tiger Gate'),78,46)}
 let supply=convoy();
 if(supply){
 for(let q of supply.legs)line(g,q.x,q.z,q.x+q.dx,q.z+q.dz,'#a1490a',5);
 mark(g,supply.x,supply.z,11,'#ffcf7a')
 }
 if(waypoint)mark(g,waypoint.x,waypoint.z-27,9,'#ffe891');
 g.fillStyle='#352619';g.font='italic 28px Georgia';g.fillText(localText('Central Plains'),0,-390);
 arrow(g,0,-456,0,20);g.fillText(han?'北':'N',0,-420);
 g.fillStyle='#563929';g.font='21px Georgia';g.fillText('100 m',-410,437);line(g,-460,455,-360,455,'#543b23',4);
 circle(g,P.x,P.z,21,'#651e15','#efb258',3);arrow(g,P.x,P.z,P.yaw,16);g.restore();
 c.onclick=e=>{let r=c.getBoundingClientRect(),p={x:(e.clientX-r.x)/r.width*1024-512,z:(e.clientY-r.y)/r.height*1024-512};
 chosen=sites.reduce((a,b)=>dist(b,p)<dist(a,p)?b:a);menu('map')}
}
function radar(){
 let g=$('radar').getContext('2d'),s=battle?2.26:1.13;
 g.clearRect(0,0,368,368);g.save();g.translate(184,184);
 circle(g,0,0,169,'#201b14','#e4c283',2.8);circle(g,0,0,162,'#433b2b','#c9a968',1.3);circle(g,0,0,156,'#302e29');g.save();g.clip();
 if(!mapPaper)mapPaper=cartography();
 g.save();g.scale(s,s);g.translate(-P.x,-P.z);
 g.fillStyle='#7a6d52';g.fillRect(-720,-720,1440,1440);g.drawImage(mapPaper,-512,-512);
 if(abs(P.x)>350||abs(P.z)>350){g.strokeStyle='#533e25';g.lineWidth=2;g.strokeRect(-509,-509,1018,1018)}
 if(abs(P.x-laneX)<174&&P.z>160){
  for(let side of [-1,1])line(g,laneX+side*8,322,laneX+side*8,496,'#804624',1.9);
  for(let gate of ridingSchool.rails)line(g,laneX-6,gate.z,laneX+6,gate.z,gate.passed?'#4a7845':'#931d12',3);
 }
 g.restore();
 let shading=g.createRadialGradient(0,0,0,0,0,165);shading.addColorStop(0,'#18100828');shading.addColorStop(.82,'#1d140c43');shading.addColorStop(1,'#130d08b0');
 g.fillStyle=shading;g.fillRect(-160,-160,320,320);
 g.fillStyle='#fff7d82b';g.beginPath();g.moveTo(0,0);g.arc(0,0,142,-yaw-2.07,-yaw-1.07);g.fill();
 for(let a of sites)poi(g,(a.x-P.x)*s,(a.z-P.z)*s,a,12,a===waypoint);
 if(convoy())mark(g,(convoy().x-P.x)*s,(convoy().z-P.z)*s,8,'#ffe391');
 if(expedition&&!battle)mark(g,(expedition.x-P.x)*s,(expedition.z-P.z)*s,9,'#ff5340');
 if(!P.mounted)circle(g,(H.x-P.x)*s,(H.z-P.z)*s,7,'#ab4329','#ffffe0',2);
 if(!battle)for(let a of patrols)if(a.cool<=t)mark(g,(a.x-P.x)*s,(a.z-P.z)*s,6,'#fa5940');
 for(let u of units)if(!u.death)circle(g,(u.x-P.x)*s,(u.z-P.z)*s,3.8,!u.side?'#8ed7ff':'#e12d20','#371913',1);
 const goal=ridingSchool.waypoint()||waypoint;
 if(goal&&!battle){let f=min(135/max(1,dist(goal,P)),s);mark(g,(goal.x-P.x)*f,(goal.z-P.z)*f,9,'#ffe689')}
 circle(g,0,0,17,'#1d150fcc');arrow(g,0,0,P.yaw,16);g.restore();
 for(let i=0;i<32;i++){g.rotate(TAU/32);line(g,0,161,0,i%4?166:173,'#dfc58e',i%4?1:2)}
 circle(g,0,-163,19,'#201910','#e4c281',2);g.font='bold 24px Georgia';g.fillStyle='#ffdf9d';g.textAlign='center';g.fillText(han?'北':'N',0,-155);g.restore()
}
function heading(){
 let g=$('compass').getContext('2d');g.clearRect(0,0,960,124);g.save();g.translate(480,0);
 let gradient=g.createLinearGradient(-480,0,480,0);for(let [k,c] of [[0,'#ffe1a000'],[.5,'#ffe9bad0'],[1,'#ffe1a000']])gradient.addColorStop(k,c);
 line(g,-480,55,480,55,gradient,2);g.textAlign='center';
 for(let i=0;i<48;i++){
 let x=angle(yaw+i*TAU/48)*346;if(abs(x)>448)continue;
 g.globalAlpha=clamp((450-abs(x))/150);line(g,x,55,x,i%6?48:40,'#ffedc8',1.5);
 if(i%6===0){g.font=i%12===0?'bold 28px Georgia':'22px Georgia';g.fillStyle='#fff2da';g.fillText((han?['北','东北','东','东南','南','西南','西','西北']:['N','NE','E','SE','S','SW','W','NW'])[i/6],x,33)}
 }
 g.globalAlpha=1;g.fillStyle='#ffde9b';g.beginPath();g.moveTo(-9,60);g.lineTo(9,60);g.lineTo(0,70);g.fill();
 let w=ridingSchool.waypoint()||convoy()||frontTarget()||waypoint;
 if(battle){
 if(battle.type==='Escort')w=convoy();
 else if(battle.gate||battle.defend&&battle.capture>0)w={x:battle.x,z:battle.site.z+32};
 else w=units.reduce((a,u)=>u.side&&!u.death&&(!a||dist(u,P)<dist(a,P))?u:a,null)
 }
 if(w){let a=angle(yaw-atan2(P.x-w.x,P.z-w.z)),x=clamp(a*346,-413,413);mark(g,x,54,11,battle?'#ff9a73':'#ffdc89');g.font='24px Georgia';g.fillStyle='#fff2da';g.fillText(Math.ceil(dist(P,w))+' m',x,100)}
 g.restore()
}
function cues(){
 const c=$('marks'),w=innerWidth,h=innerHeight;if(c.width!==w||c.height!==h){c.width=w;c.height=h}
 let g=c.getContext('2d');g.clearRect(0,0,w,h);g.textAlign='center';g.globalAlpha=1;
 drawFreight(g,w,h);if(P.bow)bowSight(g,w*.5,h*.5);
 if(!battle)return;
 if(lockTarget&&!battle.duel){let p=V(lockTarget.x,lockTarget.y+(lockTarget.riding?3.41:2.55),lockTarget.z).project(camera);if(p.z<1)mark(g,(p.x+1)*w*.5,(1-p.y)*h*.5,5,'#ffe8a6')}
 let soon=2,urgent=null;
 for(let u of units){
 if(u.death||dist(u,P)>21)continue;
 if(u.side&&u.occluded&&dist(u,P)<5.8){
  let a=angle(atan2(P.x-u.x,P.z-u.z)-yaw);
  let x=w*.5-sin(a)*w*.108,y=h*.49-cos(a)*h*.2;
  g.save();g.translate(x,y);g.rotate(-a);g.globalAlpha=.82;
  g.strokeStyle='#321707';g.lineWidth=2;g.fillStyle=u.attack?'#ffb56c':'#e05536';
  g.beginPath();g.moveTo(0,-9);g.lineTo(8,4);g.lineTo(0,1);g.lineTo(-8,4);g.closePath();g.stroke();g.fill();g.restore();
 }
 let pos=V(u.x,u.y+(u.riding?3.08:2.25),u.z).project(camera);if(pos.z>1||pos.z<0)continue;
 let x=(pos.x+1)*w/2,y=(1-pos.y)*h/2;
 if(!u.occluded&&!battle.duel&&u.side&&u.hp<u.full){line(g,x-14,y,x+14,y,'#281a15',4);line(g,x-14,y,x-14+28*u.hp/u.full,y,'#ec7054',2)}
 if(u.side&&!u.landed&&u.target===P&&u.attack>.01&&u.attack<.70&&dist(u,P)<(u.riding?6.2:3.4)&&.70-u.attack<soon){soon=.70-u.attack;urgent=u}
 }
 if(challenge()){
  let u=battle.opening.foe,point=V(u.x,u.y+(u.riding?3.02:2.09),u.z).project(camera);
  if(point.z>0&&point.z<1){
   let x=(1+point.x)*w*.5,y=(1-point.y)*h*.5;
   circle(g,x,y,13,'#211608ce','#efcca3',1);
   g.strokeStyle='#ffcc6b';g.lineWidth=3;
   g.beginPath();g.arc(x,y,14,-PI/2,-PI/2+TAU*clamp((battle.opening.until-t)/.64));g.stroke();
   g.fillStyle='#fff3cd';g.font='bold 15px Georgia';g.fillText('J',x,y+5)
  }
 }
 if(urgent){
 let x=w*.5+urgent.dir*60,y=h*.46-(urgent.dir?0:38);
 circle(g,x,y,17,P.block&&P.stamina>1&&P.dir===urgent.dir&&facingUnit(P,urgent,1.92)?'#24705b':'#8e2115','#ffe1ad',2);
 g.fillStyle='white';g.font='bold 18px Georgia';g.fillText(['←','↑','→'][urgent.dir+1],x,y+6)
 }
 if(markerTime>t){let x=w/2,y=h*(P.bow?.5:.465);g.globalAlpha=clamp((markerTime-t)*5);for(let i of [-1,1])for(let j of [-1,1])line(g,x+i*5,y+j*5,x+i*14,y+j*14,'#ffebc3',2);g.font='bold 16px Georgia';g.fillStyle='#ffe3a3';if(hitMarker>1)g.fillText('× '+hitMarker,x+37,y+5)}
}
function hud(){
 if(excursion)return fordHUD();
 $('hud').classList.toggle('hidden',!uiOn);if(!uiOn)return;
 const m=P.mounted,b=battle,s=place;
 markup('level','Lv. '+P.level);markup('health',Math.ceil(P.hp)+' / '+maxHp());
 for(let [id,v] of [['life',P.hp/maxHp()],['energy',P.stamina*.01],['horse',H.stamina/horseMax()]])$(id).style.transform='scaleX('+v.toFixed(3)+')';
 toggle('horse',m);$('hurt').style.opacity=P.hit?1-P.hit:P.hp<35?.34:0;
 $('notes').style.opacity=t<noteEnd?1:0;
 valor.draw();heading();if(frame%3===0)radar();cues();
 let hourText=String(floor(hour)).padStart(2,'0')+':'+String(floor(hour*60)%60).padStart(2,'0');
 markup('time',(wet>.48?rainIcon:night>.5?moonIcon:sunIcon)+'Day '+(day+1)+' · '+hourText);
 let prompt=!b&&(s?keycap('E')+' &nbsp; '+(s.side===4?'Challenge':'Enter')+' '+s.name:valor.tutor());
 contactPerson=neighbor();
 if(contactPerson)prompt=keycap('T')+' &nbsp; '+speaker(contactPerson)+' &nbsp; · &nbsp; '+keycap('E')+' &nbsp; '+place.name;
 if(!b&&!place&&P.bow&&!hasCargo()&&raidMarks().length)prompt=lockTarget?keycap('E')+' &nbsp; Engage patrol or shoot to attack':keycap('R')+' &nbsp; Aim at patrol';
 if(!b&&expedition&&!hasCargo()&&!frontier.march.fall&&dist(P,expedition)<=19)prompt=keycap('E')+' &nbsp; Intercept '+expedition.name;
 if(!b&&ridingSchool.running)prompt=keycap('Q')+' Bow &nbsp; '+keycap('R')+' Mark target &nbsp; '+keycap('E')+' End trial';
 else if(!b&&P.mounted&&abs(P.x-laneX)<7.3&&abs(P.z-484)<7&&!frontier.march&&!hasCargo())prompt=keycap('E')+' Flying cavalry trial';
 if(b)prompt=valor.tutor();
 $('prompt').style.bottom=!s&&lookHint()?'9.4%':'16%';toggle('prompt',!!prompt);if(prompt)markup('prompt',prompt);
 toggle('score',!!b);
 let title,body,sub;
 if(b){
 let c='#'+teams[b.enemy].color.toString(16).padStart(6,'0');
 markup('score',b.duel?trialScore(b):'<div class="balance">'+b.allies+'<small>'+b.type+'</small>'+b.foes+'</div><div class="line" style="background:'+c+'"><b style="width:'+100*b.allies/max(1,b.foes+b.allies)+'%"></b></div>'+(b.gate?'Gate &nbsp; '+Math.ceil(b.gate)+' / 240':b.defend||b.type==='Escort'?(b.defend?'Gate control · ':'Cargo · ')+Math.ceil((9-b.capture)/.09)+'%':''));
 title=b.site.name;body=b.routedAt?(b.enemy===4?'The raiders are fleeing':'The enemy is fleeing'):b.type==='Escort'?(b.capture>0?'Retake the grain cart':'Protect the grain cart'):b.gate?'Break the south gate':b.defend?(b.capture>0?'Retake the gate':'Hold the gate'):(b.enemy===4?'Defeat the Black Wind':'Break the '+teams[b.enemy].name+' garrison');sub='Order · '+['Charge','Rally','Hold'][order]+' &nbsp; / &nbsp; '+b.kills+' kills';
 if(units.some(u=>u.riding&&!u.side&&!u.death))sub+=' &nbsp; · &nbsp; 4 '+(han?['包抄','护卫','听令']:['Flank','Guard','Orders'])[cavalryOrder];
 if(b.bowmen)sub+='<br>'+bowState(b);
 if(b.duel){title=b.site.name;body='Duel '+units[0].champion.name;sub='Match the guard with A, neutral or D · K to parry'}
 markup('orderText',countering()?'Counterstrike':P.block?'Guard · '+['Left','High','Right'][P.dir+1]:P.attack?'Strike '+(P.combo+1)+' / 3':'')
 }else{
 markup('orderText','');
 let onQuest=quest&&waypoint===sites[quest.returning?quest.from:quest.to];
 title=onQuest?quest.title:intro&&waypoint===field?'The first charge':s?s.kind+' · '+teams[s.side].name:'Central Plains';
 body=onQuest?objective():intro&&waypoint===field?'Ride through Tiger Gate':waypoint?waypoint.name:s?s.name:'Free roam';
 sub=(waypoint?Math.round(dist(P,waypoint))+' m &nbsp; · &nbsp; ':'')+P.troops+' troops &nbsp; · &nbsp; '+P.gold+' coin'
 }
 if(!b&&hasCargo())[title,body,sub]=freightHUD();
 if(!b&&frontier.march&&!hasCargo()){
  const s=sites[frontier.march.id],target=frontTarget();
  if(target){title=teams[s.original].name+' · '+s.name;body=frontier.march.fall?'Defend the south gate':'Intercept the column';sub=Math.ceil(dist(P,target))+' m · '+distanceToGate()+' · N for orders'}
  else sub+='<br><b style="color:#ffc07f">N · '+s.name+' · '+distanceToGate()+'</b>'
 }
 if(!b&&ridingSchool.running)[title,body,sub]=ridingSchool.hud();
 if(infoOn)sub+=' &nbsp; · &nbsp; '+Math.round(fps)+' fps · '+skylight.mode+' lighting';
 markup('task','<div class="tiny"><span class="diamond"></span>'+title+'</div><main>'+body+'</main><div class="desc">'+sub+'</div>');
 let cid=[m,!!b,b?.duel,P.bow,dist(P,H)<3.4].join();
 if(hudKey!==cid){
 hudKey=cid;markup('controls',strip('WASD',m?'Ride':'Move')+strip('Shift',m?'Gallop':'Sprint','hide')+strip(mouse(false),P.bow?'Draw / loose':'Strike')+strip(mouse(true),P.bow?'Cancel':'Guard','hide')+(b?.duel?'':strip('Q',P.bow?'Halberd':'Bow'))+strip('Space','Dodge','minor')+(b?.duel?'':strip('F',m?'Dismount':dist(P,H)<3.4?'Mount':'Call horse','hide'))+(m&&!b?strip('X','Jump','minor'):'')+(b&&!b.duel?strip('1 2 3','Orders','hide'):'')+strip('M','Map')+strip('Tab','Warband','hide')+strip('H','Help'))
 }
}
function btn(name,fn,hint='',enabled=true,style=''){
 let i=actions.push(fn)-1;
 return '<button type="button" class="'+style+'" data-action="'+i+'" '+(enabled?'':'disabled')+'>'+name+'<i>'+hint+'</i></button>'
}
function pay(label,cost,fn,ok=true,style=''){return btn(label,()=>buy(cost,fn),cost+' coin',ok&&P.gold>=cost,style)}
function headingBox(category,title){return '<header><div class="overline">'+category+'</div><h1>'+title+'</h1></header>'}
const desc=s=>'<p class="desc">'+s+'</p>',head=s=>'<h2>'+s+'</h2>',stats=(...lines)=>'<div class="stats">'+lines.map(l=>'<span>'+l+'</span>').join('')+'</div>';
const purse=()=>stats(P.gold+' coin',P.rations+' grain',P.loot+' spoils',P.troops+' / '+limit()+' troops',P.morale+' morale');
const cols=(left,right)=>'<div class="grid"><section>'+left+'</section><section>'+right+'</section></div>';
function settlement(){
 let s=openSite,a=teams[s.side],enemy=s.side===4,own=!s.side,city=s.kind==='city',q=offer(s),here=quest?.to===s.id&&!quest.returning;
 let left='',right='';
 if(s.id===7)left+=head('Flying cavalry')+desc('Clear three rails in twenty seconds. Gallop with Shift + W. Press X seven metres out. Shoot straw targets for higher honors. Red Hare keeps to the course when you ride straight.'+(H.record?' Best seal · '+['','Bronze','Silver','Gold'][H.record]+'.':''))+btn('Ride the course',ridingSchool.start,hasCargo()||frontier.march?'Finish your duty':'46 coin per seal',!hasCargo()&&!frontier.march);
 if(city&&!own){
 left+=head(a.lord+' · '+a.name);
 if(quest?.from===s.id){
 left+='<p>'+quest.title+'</p>'+desc(objective()+'.');
 if(quest.returning)left+=btn('Collect reward',turnIn,'+'+Math.round(quest.pay*(ally('Diao Chan')?1.25:1))+' coin',true,'primary')
 }else if(!quest){
 left+='<p>“'+({raid:'Every caravan we send west comes back light. Bring down the Black Wind standard.',supply:'My people cannot live on promises. Carry two measures of grain across the river.',defend:'Their scouts are already at our gate. Ride with my garrison before the drums sound.'}[q.type])+'”</p>'+desc(objective(q)+'. Report back for '+q.pay+' coin and 34 renown.')+btn('Accept commission',accept,'+'+q.pay,true,'primary')
 }else left+=desc('Finish or abandon your active commission before pledging to another lord.')
 }
 if(s.kind==='village'&&!quest){
 let r=freightRoads[s.id-3];
 left+=head('Grain caravan')+desc('Guard an ox cart on its way to '+sites[r.to].name+'. Stay within 24 m and press C to match pace. Defend it against raiders en route.')+btn('Escort to '+sites[r.to].name,()=>hireCart(r),'+'+(ally('Diao Chan')?413:330)+' coin',true,'primary')
 }
 if(here&&quest.type==='supply')left+=btn('Deliver supplies',deliver,'2 grain',P.rations>=2,'primary');
 if(hasCargo()&&(city||enemy))left+=desc('Finish or abandon your escort before starting another battle.');
 if(enemy)left+=head('Black Wind camp')+desc('Break their shield wall and claim the spoils. A swift mounted pass can stagger the front rank.')+btn('Raid camp',()=>sortie('Raid'),'Crossed blades',!hasCargo(),'primary');
 if(city){
 left+=head(own?'Your garrison':'At the gate');
 if(own)left+=manageGuards(s)+btn('Council of war',()=>menu('realm'),'N')+desc('Each victory funds two payments of 28 coin per city. Lose a defense and the former lord retakes the city.');
 left+=btn('Defend '+s.name,()=>sortie('Defense'),beset(s)?teams[s.original].name+' · 32':'32 raiders',!hasCargo(),here||beset(s)?'primary':'');
 if(!own)left+=btn('Visit court',()=>menu('court'),pact===s.side?'Allied':'Duel or pact');
 if(!own&&s.side!==pact)left+=btn('Lay siege',()=>menu('siege'),'Seize the city',!hasCargo())
 }
 if(!enemy){
 let hero=heroes.find(h=>h.site===s.id&&!ally(h.name));
 if(hero)left+=head('Companion')+desc(hero.ability)+pay('Recruit '+hero.name,hero.fee,()=>{P.companions.push(hero.name);note(hero.name+' joined')});
 if(!left)left=head('Village green')+desc('A place to rest the horses and rally new recruits. Grain feeds the band every six hours and pays for fast travel.');
 let r=max(0,min(6,limit()-P.troops));
 right+=head('Quartermaster')+(r?pay('Recruit '+r+' soldiers',r*9,()=>P.troops+=r):btn('Recruit soldiers',()=>{},P.troops>limit()?'Over capacity':'At capacity',false))+pay('Buy 4 grain',24,()=>P.rations+=4)+btn('Sell all spoils',()=>{P.gold+=P.loot*17;P.loot=0;sfx('coin');save();menu('settlement')},'+'+P.loot*17+' coin',P.loot>0)+restWarning()+btn('Rest until dawn',()=>rest((30-hour)%24||24),'10 coin',P.gold>=10)+btn('Rest until dusk',()=>rest((41-hour)%24||24),'10 coin',P.gold>=10);
 if(own&&P.troops<12)right+=btn('Call up the levy',()=>{P.troops=12;save();menu('settlement')},'Free');
 right+=btn('Inspect warband',()=>menu('company'),'Equipment')
 }else right=head('Your force')+desc((P.troops+P.companions.length)+' fighters stand ready. To withdraw, ride 112 m from the battlefield.')+btn('Review forces',()=>menu('company'));
 return headingBox(s.kind+' · '+a.name,s.name)+purse()+cols(left,right)+btn('Return to the road',closePanel,'E')
}
function company(){
 let next=x=>x===3?'Masterwork':'Rank '+(x+1);
 let l=head('Fangtian halberd')+desc((46+P.weapon*10+(P.level-1)*4+(ally('Zhang Liao')?12:0))+' base damage · +10 per upgrade')+
 pay('Temper blade · '+next(P.weapon),95+P.weapon*70,()=>P.weapon++,P.weapon<3&&!battle)+
 head('Lamellar armor')+desc(maxHp()+' health · '+Math.round(P.armor*10.5)+'% damage reduction')+
 pay('Reinforce · '+next(P.armor),90+P.armor*70,()=>{P.armor++;P.hp+=18},P.armor<3&&!battle)+
 head('Red Hare · 赤兔')+desc((15.8+H.training).toFixed(1)+' m/s gallop · '+horseMax()+' endurance')+pay('Train horse · '+next(H.training),80+H.training*70,()=>{H.training++;H.stamina=horseMax()},H.training<3&&!battle);
 l+=head('Cavalry')+desc(min(P.horses,P.troops)+' riders ready · '+P.horses+' warhorses. Riders serve on foot at the city gates and in camp raids.')+
 pay('Buy 2 warhorses',125,()=>P.horses=min(8,P.horses+2),!battle&&P.horses<8);
 l+=head('Foot archers')+desc(P.bows+' bows · Issued to infantry behind the line. Keep three foot soldiers in reserve. Each archer carries 12 arrows and a sword.')+
 pay('Equip 4 bows',88,()=>P.bows=min(12,P.bows+4),!battle&&P.bows<12);
 let r=head(pact?'Allied with '+teams[pact].name:'The Free Banner')+(pact?desc(benefits[pact]):'')+desc(P.victories+' victories · '+P.kills+' kills · '+P.renown+' renown<br>'+P.xp+' / '+xpNeed()+' experience to level '+(P.level+1))+
 btn('Formation',()=>{P.formation=(P.formation+1)%3;save();menu('company')},formations[P.formation],!battle)+
 desc(['Shields in front, spears behind. Infantry gain 9 extra health.','Long spears keep the enemy at a distance.','Charge for 46% more damage in the first 9 seconds.'][P.formation])+
 pay('Drill troops · '+next(P.trained),85+P.trained*60,()=>P.trained++,P.trained<3&&!battle)+
 btn('Hold a feast',()=>{P.rations-=2;P.morale=min(100,P.morale+24);save();menu('company')},'2 grain',!battle&&P.morale<100&&P.rations>=2)+
 head('Companions')+desc(heroes.map(h=>ally(h.name)?'<b>'+h.name+'</b> · '+h.ability:h.name+' · '+sites[h.site].name).join('<br>'))+
 (quest?head(quest.title)+desc(objective())+btn('Abandon commission',()=>{quest=null;waypoint=null;save();menu('company')},'',!battle):desc('Recruit companions at settlements for permanent battlefield bonuses.'));
 return headingBox(titles[rank()]+' · Level '+P.level,'Lü Bu’s warband')+purse()+cols(l,r)+btn('Return',closePanel,'Tab')
}
function mapMenu(){
 let s=chosen,d=Math.round(dist(s,P)),cost=travelCost(s),tracked=s===waypoint&&!frontier.track;
 let info=head(s.name)+desc(teams[s.side].name+' · '+s.kind+' · '+d+' m<br>'+(!s.side?'Your banner':s.side===4?'Black Wind encampment':teams[s.side].lord))+
 btn(hasCargo()?'Tracking cart':tracked?'Tracking':'Track destination',()=>{frontier.track=false;waypoint=s;save();closePanel()},'Compass',!hasCargo()&&!battle&&!tracked,'primary')+
 btn('Fast travel',()=>travel(s),hasCargo()?'On escort':visited.includes(s.id)?travelLabel(s):'Undiscovered',!hasCargo()&&!battle&&visited.includes(s.id)&&P.rations>=cost)+travelWarning(s)+
 (hasRealm()&&!battle?btn('Council of war',()=>menu('realm'),'N'):'' )+head('Orders')+desc(quest?objective():intro?'Ride north from your escort, through the arch to Tiger Gate.':'Take commissions at city gates or capture all three cities under your own banner.')+
 (hasCargo()?desc('Stay with the cart. Press C within 18 m to follow it.'):quest||intro?btn('Track objective',()=>{frontier.track=false;waypoint=quest?sites[quest.returning?quest.from:quest.to]:field;save();closePanel()},'',!battle):'')+
 desc(hasCargo()?'Finish the delivery or abandon it in Warband to fast travel.':'Select a settlement on the map. Visited places allow fast travel outside battle.')+btn('Close map',closePanel,'M');
 return headingBox('Campaign map · Day '+(day+1),'Central Plains')+'<div class="chart"><canvas id="cart" width="1024" height="1024"></canvas><section>'+info+'</section></div>'
}
function controls(){
 let list=rows=>rows.map(([a,b])=>'<div class="keys"><span>'+a+'</span>'+keycap(b)+'</div>').join('');
 return headingBox('Field manual','Riding & combat')+cols(list([['Move / steer','W A S D'],['Gallop or sprint','Shift'],['Jump on horseback','X'],[han?'无双 · 战意满时发动':'Unleash Fury','U'],['Look around','Mouse / arrows'],['Mount, dismount or call','F'],['Interact at a settlement','E'],['Talk to someone nearby','T'],['Zoom camera','Wheel'],['Lock enemy','R'],['Bow / halberd','Q'],['Match cart pace','C']]),list([['Strike · hold to chain','LMB / J'],['Guard · tap to parry','RMB / K'],['Choose guard direction','A / neutral / D'],['Dodge · add direction','Space'],['Charge, rally, hold','1 / 2 / 3'],['Riders · flank, guard, obey','4'],['Archers · hold or resume','5'],['Loose one volley','6'],['Council of war','N'],['Photo mode','O'],['Pause','P'],['Save outside battle','G']]))+
 desc('If the cursor stays visible, move it to a screen edge to keep turning. Arrow keys also move the camera.')+
 desc('Q readies your bow. Hold J or the left button to draw, then release. A full draw shoots farther. R tracks a foe near the reticle and leads the shot. K cancels. On the road, aim at a raider with R. Hit a scout or press E while locked to start a skirmish. In battle, 6 calls one volley, then archers hold fire until ordered. You carry '+quiverSize()+' arrows into battle.')+
 head(han?'无双':'Fury')+desc(han?'虎牢首战可直接按 U 发动无双。其余战斗靠命中或招架积蓄战意。持戟发动后立即恢复体力，4.6 秒内出戟更快、伤害提高 52%、无视盾挡，受到的伤害减少 31%。校场切磋不可发动。':'U unleashes Fury with the halberd. Start full at Tiger Gate. Land hits or parry to recharge. Recover stamina and strike faster for 4.6 seconds, deal 52% more melee damage through shields and take 31% less damage. Unavailable in duels.')+head('Read the next blow')+desc('A red arrow warns of an incoming strike. Face your attacker and raise the matching guard just before impact to stagger them. The center arrow calls for a high guard. After a parry on foot, strike while the gold J is visible for a lunging counter. Your third strike breaks a shield guard.')+
 desc(han?'骑行途中按 Z 从侧面跟拍。按 Y 到汜水试骑，沿浅滩直驰对岸。再按 Y 回到原地。':'Z cycles the tracking camera. Y enters a river ride or returns to your campaign.')+
 desc('Jump with X at a canter or gallop. A jump costs 14 endurance. Train at Dragon Ford for seals and coin. While riding the course, R marks the next straw target.')+
 desc('Build speed to trample the front line. Circle back with A or D. On foot, attacks favor foes ahead. R turns to face a foe. In the saddle, lock up to 70 m away and hold W to wheel around. Tap R again to release. Small red chevrons mark opponents hidden behind you. Ride 112 m from the field to withdraw.')+
 desc('The gold bar tracks stamina. The blue bar tracks Red Hare’s endurance. Red minimap dots are enemies and blue dots are allies. Open the map with M and your warband with Tab. V toggles the HUD.')+
 btn('Back to the field',closePanel,'H',true,'primary')
}
function settings(){
 if(excursion)return riverMenu();
 return headingBox('Three Kingdoms · Day '+(day+1),'Red Hare')+desc(battle?'Battle paused. Saving resumes after the battle.':saving?'Campaign saved in this browser on this device.':'Local saving unavailable. Keep this window open.')+
 btn('Resume',closePanel,'P',true,'primary')+(!battle?btn(han?'汜水试骑':'River ride',crossRiver,'Y'):'' )+btn('Campaign map',()=>menu('map'),'M')+btn('Warband',()=>menu('company'),'Tab')+btn('Field manual',()=>menu('help'),'H')+
 '<div class="rows">'+btn('Sound',()=>{soundOn=!soundOn;setSound(soundOn);menu('pause')},soundOn?'On':'Off')+
 btn('Resolution',()=>{quality=quality===1?.72:quality===.72?1.2:1;resize();draw(0);menu('pause')},quality===1?'Balanced':quality>1?'High':'Fast')+'</div>'+
 btn(han?'语言 · English':'Language · 中文',toggleLanguage,'L')+btn('Photo mode',studio.enter,'O')+btn('Mouse sensitivity',()=>{sensitivity=sensitivity===1?.65:sensitivity===.65?1.4:1;menu('pause')},Math.round(sensitivity*100)+'%')+
 btn('Frame rate counter' ,()=>{infoOn=!infoOn;menu('pause')},infoOn?'On':'Off')+btn('Start new campaign',()=>menu('reset'),'…')
}
function outcome(){
 let {b,win,retreat,coin,trophy,lost,news}=report;
 if(b.duel)return headingBox('Trial of arms · '+b.site.name,win?'Victory':retreat?'You yielded':'Defeat')+
 (coin?stats('+'+coin+' coin','+24 renown'):desc('Your health and warband are unchanged.'))+'<p>'+news+'</p>'+btn('Return to court',()=>{openSite=b.site;menu('court')},teams[b.enemy].lord,true,'primary')+btn('Continue riding',closePanel);
 return headingBox(b.type+' · '+b.site.name,win?(b.siege&&rank()===5?'The plains are yours':'Victory'):retreat?'Withdrawal':'Defeat')+
 stats(b.kills+' personal kills',lost+' troops lost',(coin>=0?'+':'')+coin+' coin',trophy+' spoils')+
 (b.routedAt&&b.foes?desc(b.foes+(b.enemy===4?' raiders':' soldiers')+' escaped the field.'):'')+(b.peak>1?desc(han?'最高连斩　'+b.peak+' 人　 ·　无双　'+b.unleashed+' 次':'Best streak · '+b.peak+'   /   Fury · '+b.unleashed):'')+'<p>'+news+'</p>'+desc(P.troops+' soldiers remain under your command. '+(win?'Sell spoils to a quartermaster for coin.':'Recruit troops before the next fight.'))+
 (win&&b.type==='Ambush'?btn(han?'赴诸侯之邀':'Meet the lords',()=>menu('letters'),han?'免费前往三城之一':'Free passage',true,'primary'):'')+
 btn('Continue riding',closePanel,'Return',true,'primary')+btn('Inspect warband',()=>menu('company'),'Tab')
}
function storeOptions(){
 try{localStorage.setItem('red-hare:options',JSON.stringify({quality,sensitivity,soundOn,infoOn}))}catch{}
}
function restoreOptions(){
 try{
 let o=JSON.parse(localStorage.getItem('red-hare:options'));
 if(!o)return;if([1,.72,1.2].includes(o.quality))quality=o.quality;
 if([1,.65,1.4].includes(o.sensitivity))sensitivity=o.sensitivity;
 infoOn=!!o.infoOn;soundOn=o.soundOn!==false;setSound(soundOn)
 }catch{}
}
function menu(id){
 if(excursion)fordCard.hidden=true;
 if(!paused)resumeLook=freeLook||wasLocked||document.pointerLockElement===cv;
 if(paused==='pause')storeOptions();
 if(id==='pause'&&!battle)save();
 clearKeys();if(document.pointerLockElement)document.exitPointerLock();
 if(id==='map'&&paused!=='map')chosen=waypoint?.kind?waypoint:nearSite||sites[0];
 paused=id;actions=[];toggle('veil',true);
 let el=$('box');el.className=['talk','report','letters','pause','reset','siege'].includes(id)?'narrow':id==='map'?'wide':'';
 let content=({letters:invitations,course:ridingSchool.panel,settlement,court,company,realm:showRealm,talk:conversation,map:mapMenu,pause:settings,help:controls,report:outcome,
 reset:()=>headingBox('Local save','Begin again?')+desc('This replaces your current campaign, including captured cities and companions.')+btn('Keep playing',closePanel,'',true,'primary')+btn('Erase save and restart',endCampaign),
 siege:()=>headingBox('Siege · '+openSite.name,'Raise your banner?')+desc('Cut through the defenders, strike the south gate with your halberd, then defeat the garrison inside. Capturing the city ends any commission from its lord.')+btn('Begin siege',()=>sortie('Siege'),'Attack',true,'primary')+btn('Stand down',()=>menu('settlement'))
 })[id]();
 el.innerHTML=content+btn('×',closePanel,'',true,'close');el.scrollTop=0;writeHan(el);
 el.querySelector('.close').setAttribute('aria-label',localText('Close'));
 if(id==='map')chart();
 el.querySelector('button.primary:not(:disabled)')?.focus({preventScroll:true});
}
$('box').onclick=e=>{let b=e.target.closest('button');if(b&&!b.disabled){sfx('click');actions[Number(b.dataset.action)]()}};
function closePanel(){
 if(paused==='pause')storeOptions();
 toggle('veil',false);paused='';clearKeys();started=true;acc=0;last=performance.now();grab(resumeLook||window.event?.type==='click'&&window.event.detail>0)
}

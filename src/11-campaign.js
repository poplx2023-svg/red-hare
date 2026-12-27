const keySave='red-hare:chronicle:1';
const heroes=[
 {name:'Gao Shun',site:7,fee:125,ability:'Infantry captain · +15% troop damage'},
 {name:'Zhang Liao',site:0,fee:165,ability:'Vanguard · +12 halberd damage'},
 {name:'Hua Tuo',site:3,fee:120,ability:'Physician · twice as many wounded return'},
 {name:'Diao Chan',site:2,fee:145,ability:'Envoy · +25% contract pay'}
];
const titles=['Wanderer','Vanguard','Commander','General','Warlord','Unifier'];
const rank=()=>sites.slice(0,3).every(s=>!s.side)?5:min(4,floor(P.renown/65));
const limit=()=>min(64,32+rank()*6+P.level*2);
const xpNeed=()=>70+35*P.level;
const ally=name=>P.companions.includes(name);
let resetting=false,place=null,nearSite=null,openSite=null,report=null,autoAt=18,fedAt=0,taxCycles=0,visited=[7],done={},saving=true,lastSafe=null;
function capture(){
 const {x,z,mounted,hp,level,xp,gold,renown,weapon,armor,loot,rations,horses,bows,troops,formation,morale,trained,companions,kills,victories}=P;
 return {realm:frontier,bands:patrols.map(b=>({x:b.x,z:b.z,next:b.next,remaining:max(0,b.cool-t)})),pact,trials,p:{x,z,mounted,hp,level,xp,gold,renown,weapon,armor,loot,rations,horses,bows,troops,formation,morale,trained,companions,kills,victories},horse:{x:H.x,z:H.z,record:H.record||0,training:H.training,yaw:H.yaw},sides:sites.map(s=>s.side),quest,day,hour,weather,done,intro,visited,yaw,fedAt,taxCycles,waypoint:waypoint===field?-1:waypoint?.id}
}
function save(){
 if(battle||excursion)return;
 try{lastSafe=JSON.stringify(capture());localStorage.setItem(keySave,lastSafe);saving=true}catch{saving=false}
}
function resumeSave(){
 try{
 let data=JSON.parse(localStorage.getItem(keySave));if(!data||!Number.isFinite(data.p.x)||!Number.isFinite(data.p.z)||data.sides.length!==sites.length)return;
 let a=data.realm;
 if(a&&a.posts?.length===3&&Number.isFinite(a.clock)&&Array.isArray(a.journal))Object.assign(frontier,a);
 savedPatrols=Array.isArray(data.bands)?data.bands:[];
 pact=[1,2,3].includes(data.pact)?data.pact:0;if(data.trials?.length===3)trials=data.trials;
 Object.assign(P,data.p);Object.assign(H,data.horse);sites.forEach((s,i)=>s.side=data.sides[i]);
 ({day,hour,weather,done,quest,intro,visited,yaw,fedAt,taxCycles=0}=data);waypoint=data.waypoint===-1?field:sites[data.waypoint]||null;
 P.yaw=yaw;P.y=ground(P.x,P.z);H.y=ground(H.x,H.z);H.stamina=horseMax();if(!intro)note('Campaign resumed')
 }catch{saving=false}
}
function refreshBanners(){
 for(let s of sites){
 for(let u of people)if(u.home===s.id)u.color=teams[s.side].color
 }
}
function setLord(s,side){
 s.side=side;
 if(!s.obj)return;
 let old=s.obj,obj=makeSite(T,s.kind,teams[side].color,teams[side].glyph,134+s.id);
 scene.remove(old.group);obj.group.position.copy(old.group.position);if(obj.gate)obj.gate.visible=false;scene.add(obj.group);s.obj=obj;
 let disposed=new Set();old.group.traverse(o=>{if(o.geometry&&!disposed.has(o.geometry)){disposed.add(o.geometry);o.geometry.dispose()}});
 refreshBanners()
}
function citizens(){
 people=[];
 for(let s of sites){
 let city=s.kind==='city',f=teams[s.side],d=city?36:s.r+1;
 for(let i=0;i<(city?6:3);i++){
 let x=i===0?2:i%2?3.32:-3.32,z=i===0?5:i<3?d:i===3?12:i===4?22:-3;
 let u=unit(s.x+x,s.z+z,2,i===0?4:i===1?3:1,f.color);
 u.home=s.id;u.yaw=PI;if(city&&(i===3||i===4)){u.x=s.x+(i===3?6.42:-6.42);u.walk={x:u.x,z:s.z+(i===3?23.5:4),wait:0}}people.push(u)
 }
 }
 for(let i=0;i<6;i++){
 let a=unit((i%2?1:-1)*(4.5+floor(i/2)*.92),87-floor(i/2)*2.5,2,i<2?3:i<4?1:0,teams[0].color);
 a.yaw=i%2?.58:-.58;a.home=-1;people.push(a)
 }
}
function nearby(){
 nearSite=null;place=null;
 for(let s of sites){
 let dx=abs(s.x-P.x),dz=P.z-s.z;
 if(!nearSite||dist(P,s)<dist(P,nearSite))nearSite=s;
 if(max(dx,abs(dz))<s.r+.8||dx<12&&dz>=s.r&&dz<s.r+13)place=s
 }
}
function checkLevel(){
 while(P.xp>=xpNeed()){P.xp-=xpNeed();P.level++;P.hp=maxHp();note('Level '+P.level+' · Health restored')}
}
function jumpTime(hours){
 let dispatch='';
 if(!fedAt)fedAt=day*24+hour;
 while(hours>1e-8){
  const step=min(hours,max(1e-6,fedAt+6-day*24-hour));
  hour+=step;if(hour>=24){hour-=24;day++}
  dispatch=advanceFront(step)||dispatch;provisions();hours-=step
 }
 return dispatch
}
function provisions(){
 let total=day*24+hour;
 if(!fedAt)fedAt=total;
 while(total-fedAt>=6){
 fedAt+=6;
 let food=P.troops?1+floor(P.troops/40):0;
 if(P.rations>=food){P.rations-=food;P.morale=min(100,P.morale+3)}
 else {P.rations=0;P.morale=max(15,P.morale-12);note('No grain · Morale fell')}
 if(taxCycles>0){P.gold+=sites.slice(0,3).filter(s=>!s.side).length*28;taxCycles--}
 }
}
function freeCampaign(){
 if(!intro)return;
 intro=false;if(waypoint===field)waypoint=null
}
function explore(){
 nearby();checkLevel();provisions();freight();if(battle)return;march();if(battle)return;stepVillage();
 if(!started)return;
 if(hasRealm())advanceFront(dt*.018);
 if(P.hp<maxHp())P.hp=min(maxHp(),P.hp+dt*.6);
 if(intro&&(place||quest))freeCampaign();
 if(intro&&dist(P,field)<33){
 save();startFight('Ambush',field);return
 }
 if(place&&!visited.includes(place.id)){visited.push(place.id);P.xp+=20;note('Discovered · '+place.name);save()}
 if(P.x*P.x>508*508||abs(P.z)>508)note('Beyond the pass · Turn back',.5);
 if(t>=autoAt){save();autoAt=t+22}
}
function interact(){
 if(leap.active)return;
 if(ridingSchool.running){ridingSchool.clear();note('Riding trial ended');return}
 if(P.mounted&&abs(P.x-laneX)<7.3&&abs(P.z-484)<7&&!battle&&!hasCargo()&&!frontier.march)return ridingSchool.start();
 if(battle)return note('Break contact to withdraw');
 nearby();if(battleOnFront())return;
 if(!place&&!hasCargo()&&P.bow&&lockTarget&&!lockTarget.sideBoard){
  let band=patrols.find(b=>b.members.includes(lockTarget)&&b.cool<=t&&dist(P,b)<83);
  if(band)return engageBand(band)
 }
 if(place){freeCampaign();openSite=place;menu('settlement')}
 else if(intro&&dist(P,field)<85){waypoint=field;note('Ride north through Tiger Gate')}
 else {frontier.track=false;waypoint=quest?sites[quest.returning?quest.from:quest.to]:nearSite;note('Tracking · '+waypoint.name)}
}
function offer(s){
 let i=s.id,n=done[i]||0;
 if(i>2||!s.side)return null;
 let opts=[
 [['raid',6,'Smoke over Wolf Ridge'],['supply',5,'Grain for Guandu'],['defend',0,'The iron gate']],
 [['defend',1,'Stand at Xinye'],['raid',6,'The western road'],['supply',3,'A village in winter']],
 [['supply',4,'Across the river'],['defend',2,'The southern watch'],['raid',8,'Crows at dusk']]
 ][i], [type,to,title]=opts[n%opts.length];
 return {from:i,to,type,title,pay:type==='supply'?190:270,returning:false}
}
function objective(q=quest){
 if(!q)return '';
 let a=sites[q.to].name;
 return q.type==='escort'?'Guard the grain cart to '+a:q.returning?'Report to '+sites[q.from].name:q.type==='raid'?'Defeat the raiders at '+a:q.type==='defend'?'Defend the gates of '+a:'Deliver 2 grain to '+a
}
function accept(){
 frontier.track=false;quest=offer(openSite);waypoint=sites[quest.to];save();note('Commission accepted');menu('settlement')
}
function turnIn(){
 let q=quest,amount=Math.round(q.pay*(ally('Diao Chan')?1.25:1));
 P.gold+=amount;P.renown+=34;P.xp+=65;done[q.from]=(done[q.from]||0)+1;quest=null;waypoint=null;
 note('Commission fulfilled · +'+amount+' coin');sfx('coin');checkLevel();save();menu('settlement')
}
function deliver(){frontier.track=false;P.rations-=2;quest.returning=true;waypoint=sites[quest.from];note('Grain delivered');save();menu('settlement')}
function travelCost(s){return 1+floor(dist(P,s)/300)}
function travel(s){
 if(battle||hasCargo()||!visited.includes(s.id))return;
 let cost=travelCost(s);if(P.rations<cost)return note('Insufficient grain');
 P.rations-=cost;let news=jumpTime(cost*.7);teleport(s);waypoint=quest?sites[quest.returning?quest.from:quest.to]:s;closePanel();save();note(news||'Arrived · '+s.name,news?5:2.1)
}
function teleport(s){
 ridingSchool.clear();resetFlight();
 let z=s.z+(s.r||0)+7;
 P.x=H.x=s.x;P.z=H.z=z;P.y=H.y=ground(s.x,z);H.yaw=P.yaw=yaw=P.speed=P.vx=P.vz=H.speed=0;H.calling=false;P.mounted=true;H.tired=false;cy=P.y;pitch=.16;nearby()
}
function sortie(type){
 let s=openSite,enemy=type==='Siege'?s.side:type==='Defense'&&beset(s)?s.original:4;
 if(battle||hasCargo()||type==='Siege'&&pact&&pact===s.side)return;
 closePanel();teleport(s);
 if(type==='Raid'){P.z=H.z=s.z+s.r+35}
 if(type==='Siege'){P.z=H.z=s.z+77}
 if(type==='Defense'){P.z=H.z=s.z+36;P.yaw=yaw=H.yaw=PI}
 P.y=H.y=cy=ground(P.x,P.z);
 save();startFight(type,s,enemy)
}
function finish(win,retreat=false){
 if(battle.duel)return trialReport(win,retreat);
 let b=battle,s=b.site;
 if(b.siege){s.door.active=false;s.obj.gate.visible=false}
 let lost=min(P.troops,Math.ceil(b.dead*(ally('Hua Tuo')?.18:.36))),coin=0,trophy=0;
 P.troops-=lost;let change=win?12:retreat?-7:-15;
 P.morale=clamp(P.morale+change,10,100);
 let news='';
 if(win){
 taxCycles=2;P.victories++;coin=b.siege?245:95+b.kills*4;trophy=3+floor(b.kills*.6);P.gold+=coin;P.loot+=trophy;P.renown+=b.siege?52:18;P.xp+=72;
 if(b.siege){setLord(s,0);news='Your standard flies over '+s.name+'. Your treasury will pay 28 coin at the next two collections. Win battles to renew this income.';if(quest?.from===s.id)quest=null}
 if(b.type==='Ambush'){intro=false;news='The road north is clear. Meet Cao Cao at Xuchang, or ride for another banner.';waypoint=quest?sites[quest.returning?quest.from:quest.to]:sites[0]}
 if(quest&&quest.to===s.id&&((b.type==='Raid'&&quest.type==='raid')||(b.defend&&quest.type==='defend'))){
 quest.returning=true;waypoint=sites[quest.from];news=objective()+'.'
 }
 if(s.id!==undefined&&!visited.includes(s.id))visited.push(s.id);
 sfx('win')
 }else{
 if(!retreat){coin=-min(P.gold,48);P.gold+=coin;teleport(sites[7]);P.hp=maxHp()*.68;news='The survivors carried you to Dragon Ford. A new levy awaits at the camp.'}
 else {news='Your troops broke contact. Rest and regroup before riding back.'}
 if(b.defend&&!s.side){setLord(s,s.original);news+=' '+teams[s.original].lord+' has reclaimed '+s.name+'.'}
 sfx('loss')
 }
 if(b.type==='Escort'&&hasCargo()){
 if(win){quest.cleared=true;news='The cart is safe. Ride alongside it to '+sites[quest.to].name+' to earn your fee.'}
 else {quest=null;waypoint=null;news='The grain has been scattered. Return to a village to lead another caravan.'}
 }
 news+=completeFront(b,win);coin+=b.bounty||0;
 report={b,win,retreat,coin,trophy,lost,news};
 P.attack=P.dodge=P.hit=P.speed=P.vx=P.vz=H.speed=0;P.block=false;P.stamina=100;H.stamina=horseMax();P.hp=max(P.hp,1);
 if(win&&b.siege&&rank()===5)news='The standards of Wei, Shu and Wu have fallen. You hold all three cities. Keep riding to defend your realm or seek out the Black Wind.';
 if(win&&b.siege&&rank()===5)news+=' Press N to review the garrisons.';
 report.news=news;clearMissiles();remounts.length=0;P.bow=false;lockTarget=null;units=[];battle=null;order=0;checkLevel();nearby();save();menu('report')
}
function buy(cost,mutate,where=paused){
 if(cost>P.gold)return;P.gold-=cost;mutate();sfx('coin');save();menu(where)
}
function supply(cost,field,value){buy(cost,()=>P[field]+=value)}
function rest(hours){
 let message='';
 buy(10,()=>{message=jumpTime(hours);P.hp=maxHp();P.stamina=100;H.stamina=horseMax();P.morale=min(100,P.morale+9)});
 if(message)menu('realm')
}
function endCampaign(){resetting=true;try{localStorage.removeItem(keySave)}catch{}location.reload()}

// Each court offers a non-lethal trial. Either a victory or a completed
// commission wins the right to a pact. The player can remain independent.
let pact=0,trials=[false,false,false];
const champions=[
 {name:'Dian Wei',weapon:'glaive',guard:310,weight:28,tempo:.99,words:'Hold your ground. When my blade rises, meet it.'},
 {name:'Guan Yu',weapon:'crescent blade',guard:274,weight:32,tempo:1.08,words:'Courage comes easily on horseback. Show me your footwork.'},
 {name:'Zhou Tai',weapon:'spear',guard:238,weight:23,tempo:1.31,words:'A reed bends before the flood. See if you can touch my sleeve.'}
];
const benefits=['','Five veteran guards fight under Wei colors.','Seven spearmen join you from Shu.','Four Wu guards march with you. Your quiver holds 28 arrows.'];
const retinue=()=>[0,5,7,4][pact]||0,quiverSize=()=>pact===3?28:18;
function accord(side){
 pact=side;save();menu('court');sfx('horn')
}
function court(){
 const s=openSite,lord=teams[s.side],i=s.id,c=champions[i],signed=pact===s.side;
 const merit=trials[i]||done[i]>0;
 let left=head('Trial of arms')+'<p>“'+c.words+'”</p>'+desc(c.name+' · '+c.weapon+'. A friendly duel on foot. You start with full health. No troops or coin are at risk.')+
 desc(trials[i]?'You have earned his respect. Spar again to practice.':'Win once for 140 coin, 24 renown and the right to an alliance.')+
 btn(trials[i]?'Spar with '+c.name:'Challenge '+c.name,beginTrial,hasCargo()?'On escort':'Duel',!hasCargo(),'primary');
 let right=head(lord.name+' alliance')+desc(benefits[s.side]+' These soldiers take no space in your warband.')+
 desc(signed?'You may leave this alliance at court before laying siege.':pact?'Signing here ends your alliance with '+teams[pact].name+'.':merit?'The court offers an alliance. You remain in command.':'Complete one commission for this lord or prevail in the duel to earn a pact.')+
 btn(signed?'Leave alliance':'Ally with '+lord.name,()=>accord(signed?0:s.side),signed?'Independent':merit?'Pact':'Locked',merit||signed);
 return headingBox(s.name+' · '+lord.name,'Court of '+lord.name)+cols(left,right)+btn('Return to '+s.name,()=>menu('settlement'))
}
function beginTrial(){
 let s=openSite,fighter=champions[s.id];
 if(battle||hasCargo()||!s.side)return;
 closePanel();save();clearMissiles();followCart=false;
 let home={x:P.x,z:P.z,hp:P.hp,stamina:P.stamina,yaw:P.yaw,mounted:P.mounted,hx:H.x,hz:H.z,hyaw:H.yaw,view:yaw,pitch};
 battle={type:'Duel',duel:true,site:s,home,x:s.x,z:s.z+12,enemy:s.side,enemyCount:1,foes:1,allies:1,dead:0,time:0,kills:0,gate:0,capture:0};
 Object.assign(P,{x:s.x,z:s.z+16,hp:maxHp(),mounted:false,yaw:0,speed:0,vx:0,vz:0,stamina:100,parry:0,attack:0,immune:0,dodge:0,bow:false,block:false});
 Object.assign(H,{x:s.x-5.4,z:s.z+20,yaw:-.6,speed:0,calling:false});H.y=ground(H.x,H.z);
 yaw=0;pitch=.16;P.y=cy=ground(P.x,P.z);
 let u=unit(s.x,s.z+9,1,s.id===2?1:2,teams[s.side].color);
 u.ally=fighter.name;u.hp=u.full=fighter.guard+min(125,15*(P.level-1));u.champion=fighter;u.cool=.27;u.combo=0;
 battle.audience=[];
 for(let side of [-1,1])for(let j=0;j<5;j++){
 let v=unit(s.x+side*5.68,s.z+7+j*2.4,2,j===0?3:j===2&&side>0?4:j%2,teams[s.side].color);
 v.yaw=side*PI/2;battle.audience.push(v)
 }
 units=[u];lockTarget=u;order=0;note(fighter.name+'  ·  Watch the guard arrows');sfx('horn')
}
function trialReport(win,retreat){
 const b=battle,s=b.site,h=b.home,name=champions[s.id].name,earned=win&&!trials[s.id];
 if(earned){trials[s.id]=true;P.gold+=140;P.renown+=24;P.xp+=58}
 let news=earned?name+' bows. You can now make a pact with '+teams[s.side].name+' at court.':win?'You salute '+name+' and lower your halberd.':'Face '+name+' and tap K as the arrow appears. Choose A for left, D for right or neither for high.';
 report={b,win,retreat,coin:earned?140:0,trophy:0,lost:0,news};
 Object.assign(P,{x:h.x,z:h.z,hp:h.hp,stamina:h.stamina,mounted:h.mounted,yaw:h.yaw,speed:0,attack:0,block:false,dodge:0,hit:0,immune:0,vx:0,vz:0});
 Object.assign(H,{x:h.hx,z:h.hz,yaw:h.hyaw,speed:0});yaw=h.view;pitch=h.pitch;cy=P.y=ground(P.x,P.z);H.y=ground(H.x,H.z);
 lockTarget=null;battle=null;units=[];checkLevel();nearby();save();sfx(win?'win':'loss');menu('report')
}
function trialScore(b){
 let u=units[0];return '<div class="balance"><small>'+u.champion.name+'</small><small>'+Math.ceil(u.hp)+' / '+u.full+'</small></div><div class="line"><b style="width:'+clamp(u.hp/u.full)*100+'%"></b></div>Trial of arms'
}

// Patrols move on the same routes drawn on the campaign map. Their scouts tip
// the player off before a clash, leaving room to outrun them on horseback.
const patrols=[],escort=[];
let savedPatrols=[];
function parties(){
 const routes=[
 [[-192,98],[-234,141],[-242,208]],
 [[-218,-19],[-319,-40]],
 [[-204,-222],[-104,-180],[38,-166]],
 [[315,-144],[365,-84],[378,39]],
 [[66,303],[225,303],[291,282]],
 [[9,157],[24,246]]
 ];
 for(let i=0;i<routes.length;i++){
 let path=routes[i],band={path,next:1,x:path[0][0],z:path[0][1],cool:0,name:['Wild Goose Pass','Black Pine Road','North March','Eastern Hills','Red Cliffs','The South Road'][i],id:-2-i,members:[]};
 const prior=savedPatrols[i];
 if(prior&&Number.isFinite(prior.x)&&Number.isFinite(prior.z)&&path[prior.next]){
  band.x=prior.x;band.z=prior.z;band.next=prior.next;band.cool=t+clamp(+prior.remaining||0,0,174)
 }
 for(let j=0;j<7;j++)band.members.push(unit(band.x+(j%3-1)*1.46,band.z+floor(j/3)*1.54,1,j===0?3:j===1?2:j%2,teams[4].color));
 patrols.push(band)
 }
 for(let i=0;i<9;i++)escort.push(unit(P.x+(i%2?1:-1)*3,P.z+7+i,0,i===0?3:i%2,teams[0].color))
}
let lastWarned=null,escortAnchor=0;
function marching(u,x,z,speed){
 let l=hypot(u.x-x,u.z-z);
 if(l>33){u.x=x;u.z=z;collide(u,.39);u.speed=0;return}
 let dir=atan2(u.x-x,u.z-z);
 u.speed=l<.4?0:min(speed,l*2.6);
 if(u.speed){
 u.yaw+=angle(dir-u.yaw)*min(dt*7,1);u.x-=sin(dir)*dt*u.speed;u.z-=cos(dir)*dt*u.speed;collide(u,.37);u.phase+=u.speed*dt*3.28
 }
}
function march(){
 for(let band of patrols){
 if(hasCargo()&&dist(convoy(),band)<65){band.cool=max(t+4,band.cool);continue}
 if(expedition&&dist(expedition,band)<49){band.cool=max(band.cool,t+3);continue}
 if(band.cool>t)continue;
 let target=band.path[band.next],dx=target[0]-band.x,dz=target[1]-band.z,len=hypot(dx,dz);
 if(len<1){band.next=(band.next+1)%band.path.length;continue}
 band.x+=dx/len*1.48*dt;band.z+=dz/len*1.48*dt;
 let d=dist(P,band);if(d>130)continue;
 for(let j=0;j<band.members.length;j++){
 let u=band.members[j],x=band.x+(j%3-1)*1.46,z=band.z+floor(j/3)*1.54;
 let ox=u.x,oz=u.z;marching(u,x,z,3.1);
 u.vx=dt?clamp((u.x-ox)/dt,-3.1,3.1):0;u.vz=dt?clamp((u.z-oz)/dt,-3.1,3.1):0
 }
 if(d<38&&lastWarned!==band){lastWarned=band;note('Raider patrol · Close to engage')}
 if(d<13&&!place&&!hasCargo()){engageBand(band);return}
 }
 if(P.speed>1.5)escortAnchor=P.yaw;
 for(let i=0;i<escort.length;i++){
 let u=escort[i],row=floor(i/2),spacing=4+row*1.66,dx=(i%2?1:-1)*(place?1.55:2.44);
 let sx=P.x+spacing*sin(escortAnchor)+dx*cos(escortAnchor),sz=P.z+spacing*cos(escortAnchor)-dx*sin(escortAnchor);
 u.ally=P.companions[i]||'';u.kind=i<P.companions.length?2:i===P.companions.length?3:i%2;
 marching(u,sx,sz,6.1);wagonSpace(u,.4);collide(u,.37)
 }
}
function columns(photo=false,elapsed=dt){
 let active=people.filter(u=>dist(P,u)<95&&(u.home!==-1||intro&&!battle)&&(!battle||u.home!==battle.site.id));
 if(!battle){
 if(expedition&&dist(P,expedition)<125)active.push(...front);
 if(!intro)for(let u of escort.slice(0,min(P.troops+P.companions.length,escort.length)))if(dist(u,P)>2.15&&dist(u,H)>1.1&&dist(u,camera.position)>2.5)active.push(u);
 for(let a of patrols)if(a.cool<=t&&dist(a,P)<114)active.push(...a.members)
 }
 if(battle?.duel)for(let v of battle.audience)if(dist(v,P)>1.7&&dist(v,units[0])>1.6)active.push(v);
 let crowd=units.concat(active);
 if(!battle)for(let u of crowd)orderedCarry(u,true);
 return crowd.filter(v=>{
  let hide=!photo&&blocksChase(v);
  // Keep the silhouette in the shot. A stable screen-door mask is shared by
  // all parts of each warrior and mount. It works with depth and full shadows.
  let goal=hide?(dist(v,camera.position)<1?.997:v.side===1?.78:.86):0;
  v.obscure=photo?0:damp(v.obscure||0,goal,hide?31:14,elapsed);
  if(v.obscure<.004)v.obscure=0;
  if(v.side===1)v.occluded=hide;
  return v.obscure<.996
 })
}
const formations=['Shield wall','Spear line','Flying wedge'];
function deploy(j){
 const n=j%10-4.5;
 if(P.formation===1)return [n*2.07,floor(j/10)*2.2];
 if(P.formation===2)return [n*1.58,floor(j/10)*1.59+abs(n)*1.29];
 return [n*1.66,floor(j/10)*1.52]
}

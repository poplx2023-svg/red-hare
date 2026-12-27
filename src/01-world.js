const T=THREE, $=id=>document.getElementById(id), cv=$('view');
const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.085,3100);
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
renderer.toneMapping=T.ACESFilmicToneMapping; renderer.toneMappingExposure=1.0;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const hemi=new T.HemisphereLight(0xd6e7ff,0xcab394,1.55), sun=new T.DirectionalLight(0xffe5b9,3);
scene.add(sun,sun.target,hemi);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-32,right:32,bottom:-32,top:32,near:2,far:185});
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00014;sun.shadow.normalBias=.03;
scene.fog=new T.FogExp2(0xead6b8,.005);scene.background=scene.fog.color;
const {sin,cos,atan2,hypot,sqrt,abs,max,min,floor,PI,exp,pow}=Math,TAU=PI*2;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),C=x=>new T.Color(x);
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,fade=t=>t*t*(3-2*t),smooth=(a,b,t)=>fade(clamp((t-a)/(b-a)));
const damp=(a,b,k,dt)=>lerp(a,b,1-exp(-k*dt)),angle=x=>atan2(sin(x),cos(x)),dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
function rng(n){return ()=>{n=Math.imul(n,1664525)+1013904223|0;return (n>>>0)/4294967296}}
const random=rng(1237),roll=(a,b)=>lerp(a,b,random()),randTable=Float32Array.from({length:65536},random);
function noise(x,z){
 let i=floor(x),j=floor(z),u=fade(x-i),v=fade(z-j),k=(j&255)<<8,l=((j+1)&255)<<8,a=i&255,b=(i+1)&255;
 return lerp(lerp(randTable[k+a],randTable[k+b],u),lerp(randTable[l+a],randTable[l+b],u),v)
}
function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function texture(c,tile=false){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(tile)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function put(g,m,x=0,y=0,z=0,sh=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=sh;o.receiveShadow=true;scene.add(o);return o}
const basic=(color)=>new T.MeshStandardMaterial({color,roughness:.87});
let t=0,dt=0,day=0,hour=16.45,weather=0,wet=0,night=0,quality=1,paused='',started=false,frame=0,shake=0,stopTime=0,focus=0;
let yaw=0,pitch=.13,zoom=6.15,camDist=zoom;
const teams=[{lord:'Lü Bu',name:'Free Banner',glyph:'呂',color:0xb72421},{lord:'Cao Cao',name:'Wei',glyph:'魏',color:0x315486},{lord:'Liu Bei',name:'Shu',glyph:'蜀',color:0x227568},{lord:'Sun Quan',name:'Wu',glyph:'吳',color:0xcd782d},{lord:'Hei Feng',name:'Black Wind',glyph:'賊',color:0x733d74}];
const sites=[
 ['Xuchang','city',0,-46,1],['Xinye','city',-298,222,2],['Jianye','city',345,199,3],
 ['Peach Hollow','village',-155,68,2],['White Reed','village',261,-204,3],['Guandu','village',-253,-245,1],
 ['Wolf Ridge','camp',-374,-53,4],['Dragon Ford','camp',27,294,0],['Crow Hill','camp',374,-82,4]
].map(([name,kind,x,z,side],id)=>({id,name,kind,x,z,side,original:side,r:{city:36,camp:18,village:21}[kind]}));
const field={x:0,z:39,name:'Tiger Gate'},spawn={x:0,z:100};
const player={...spawn,y:0,yaw:-.91,speed:0,vx:0,vz:0,hp:160,stamina:100,mounted:true,phase:0,turn:0,attack:0,combo:0,block:false,dir:0,dodge:0,hit:0,parry:0,immune:0,armor:0,weapon:0,xp:0,level:1,gold:180,renown:0,loot:0,rations:4,horses:4,bows:0,troops:26,formation:0,morale:82,trained:0,companions:[],kills:0,victories:0};
const P=player,H={...spawn,y:0,yaw:-.91,speed:0,phase:0,stamina:100,training:0,calling:false};
const keys={};let mouseAttack=false,mouseBlock=false,swingUntil=0;
const maxHp=()=>150+P.level*10+P.armor*18,horseMax=()=>100+H.training*20;
let battle=null,units=[],people=[],nextID=1,order=0,waypoint=field,quest=null,intro=true;
const propTime={value:0};

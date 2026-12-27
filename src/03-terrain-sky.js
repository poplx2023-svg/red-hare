const laneX=56;
const byRails=(x,z)=>abs(x-laneX)<10&&z>314&&z<501;
const boundary=510,riverX=z=>136+22*sin(z/83)+12*sin(z/34),fords=[-166,125,303];
const roads=[],obstacles=[],tiles=new Map();
function path(...ps){for(let i=1;i<ps.length;i++){
 let [x,z]=ps[i-1],dx=ps[i][0]-x,dz=ps[i][1]-z;roads.push({x,z,dx,dz,inv:1/(dx*dx+dz*dz)})
}}
path([0,-46],[0,104],[12,169],[27,294],[33,370],[-136,450]);
path([0,84],[-88,91],[-155,68],[-223,120],[-242,272],[-298,278],[-298,222]);
path([-298,278],[-117,313],[27,318],[80,303],[226,303],[345,257],[345,199]);
path([0,17],[-113,-8],[-234,-17],[-374,-53],[-332,-152],[-253,-245],[-98,-179],[64,-166],[210,-166],[261,-204],[374,-82],[380,75],[329,125],[221,125],[55,125],[0,104]);
path([329,125],[268,218],[284,284]);path([-253,-245],[-155,68]);path([0,0],[68,-42],[64,-166]);path([261,-204],[280,-337],[430,-402]);
path([-253,-245],[-177,-194],[-142,-103],[-113,-8]);
path([68,-42],[52,-18],[36,-4],[0,-3]);
function roadDistance(x,z){
 let d=1e5;for(let i=0;i<roads.length;i++){let r=roads[i],u=x-r.x,v=z-r.z,f=clamp((u*r.dx+v*r.dz)*r.inv);u-=r.dx*f;v-=r.dz*f;d=min(d,u*u+v*v)}
 return sqrt(d)
}
const atBridge=(x,z)=>abs(x-riverX(z))<25&&fords.some(f=>abs(f-z)<3.6);
function ridge(x,z){
 return 1.5+7*noise(5+x*.008,z*.008)+2*noise(x*.027,z*.027)+1.35*sin(x*.034-z*.012)+1.35*cos(z*.046+x*.008)
}
for(let s of sites)s.y=ridge(s.x,s.z);
const arch={x:0,z:68,y:ridge(0,68),kind:'arch',r:8,side:0,name:'Tiger Gate'};
const allSites=[...sites,arch];
function elevation(x,z){
 let d=roadDistance(x,z),h=ridge(x,z)+smooth(6,54,d)*(22*pow(noise(x*.014,z*.014),2.2)+1.5*noise(x*.102,z*.102))+.13*noise(x*.23,z*.23);
 // A long, shallow descent into the pass.
 h=lerp(h,arch.y+clamp((z-68)*.058,-2.3,3)+.2*sin(x*.31),smooth(43,9,abs(x))*smooth(-8,24,z)*smooth(130,94,z));
 for(let s of allSites){let r=max(abs(x-s.x),abs(z-s.z));if(r<s.r+35)h=lerp(h,s.y,smooth(s.r+35,s.r,r))}
 let bank=abs(x-riverX(z));h=lerp(-.86+.24*noise(x/4,z/4),h,smooth(8,35,bank));
 for(let f of fords)if(abs(f-z)<12){
 let offset=abs(x-riverX(f)),lane=smooth(19,5,abs(f-z));
 h=lerp(h,lerp(-.9,1.12,smooth(10.3,15.6,offset)),lane*smooth(54,19,offset))
 }
 // A gravel shelf forms a quieter ford just upstream of the bridge.
 let shelf=(1.-smooth(4.,15.,abs(z-146.6-.94*sin(x*.54))))*(1.-smooth(8.,13.,bank));
 h=lerp(h,-.389+.224*noise(x*.75,z*.51),shelf);
 h+=smooth(440,618,max(abs(x),abs(z)))*(19+35*noise(x*.009,z*.009)+8*noise(x*.033,z*.033));
 const track=smooth(39,9,abs(x-laneX))*smooth(307,325,z)*smooth(526,491,z);
 return lerp(h,6.4+sin(z*.036)*.56+.009*(z-360),track)
}
const extent=600,N=600,step=2,terrain=new T.PlaneGeometry(extent*2,extent*2,N,N).rotateX(-PI/2);
const heights=new Float32Array((N+1)**2),tint=new Float32Array(heights.length*3);
for(let i=0;i<heights.length;i++){
 let x=i%(N+1)*step-extent,z=floor(i/(N+1))*step-extent,h=elevation(x,z);
 heights[i]=h;terrain.attributes.position.setY(i,h);
 let d=byRails(x,z)?min(abs(x-laneX),roadDistance(x,z)):roadDistance(x,z),plaza=sites.some(s=>max(abs(s.x-x),abs(s.z-z))<s.r),u=noise(x*.06,z*.06),v=noise(x*.26,z*.26),m=clamp(noise(x*.019,z*.019)*1.5+u*.48-.5);
 let c=C(0x70763a).lerp(C(0xb39a54),m).lerp(C(0x76654b),smooth(14,35,h)).lerp(C(0xc6a372),max(plaza?.9:0,smooth(5.5,2,d+v-.5),smooth(2,0,h)));
 c.multiplyScalar((.65+.43*u+.29*v)*(.95+.12*noise(x,z))).toArray(tint,3*i)
}
terrain.setAttribute('color',new T.BufferAttribute(tint,3));terrain.computeVertexNormals();
function ground(x,z,bed=false){
 if(!bed&&x>70&&x<207)for(let f of fords)if(abs(z-f)<3.58&&abs(x-riverX(f))<17)return 1.14;
 let a=clamp((x+extent)/step,0,N-.0001),b=clamp((z+extent)/step,0,N-.0001),i=floor(a),j=floor(b),k=i+j*(N+1);a-=i;b-=j;
 return a+b<=1?heights[k]*(1-a-b)+heights[k+1]*a+heights[k+N+1]*b:heights[k+N+2]*(a+b-1)+heights[k+1]*(1-b)+heights[k+N+1]*(1-a)
}
function soil(){
 let c=canvas(512),g=c.getContext('2d'),im=g.createImageData(512,512);
 for(let j=0;j<512;j++)for(let i=0;i<512;i++){let k=(j*512+i)*4,val=clamp(161+random()*57+42*(noise(i/4,j/4)-.5)+32*(noise(i/1.7,j/1.7)-.5),85,255);im.data.set([val,val,val,255],k)}
 g.putImageData(im,0,0);
 for(let i=0;i<5400;i++){let x=roll(0,512),y=roll(0,512),r=roll(.4,2.3);g.fillStyle='#392c2080';g.beginPath();g.ellipse(x,y,r*1.5,r,x,0,TAU);g.fill();g.fillStyle='#fff4db80';g.fillRect(x-1,y-1,r*1.6,r*.65)}
 let tx=texture(c,true);tx.repeat.set(165,165);return tx
}
let soilMap=soil(),floorMat=new T.MeshStandardMaterial({map:soilMap,bumpMap:soilMap,bumpScale:.024,roughness:.94,vertexColors:true});
// Sculpt two broken wheel tracks in the road surface.
const roadBand=new Float32Array(heights.length);
for(let i=0;i<roadBand.length;i++)roadBand[i]=min(8,roadDistance(terrain.attributes.position.getX(i),terrain.attributes.position.getZ(i)));
terrain.setAttribute('roadBand',new T.BufferAttribute(roadBand,1));
floorMat.onBeforeCompile=s=>{
 s.uniforms.moisture=cloudWash;s.uniforms.plats=plainsSheet;s.uniforms.farmUse=farmMap;s.uniforms.rangeland=green8;
 s.vertexShader='attribute float roadBand;varying float rut;varying vec2 soilAt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n rut=roadBand;soilAt=position.xz;');
 s.vertexShader='varying float altitude;\n'+s.vertexShader.replace('soilAt=position.xz;', 'soilAt=position.xz; altitude=position.y;');
 s.fragmentShader='varying float altitude;\n'+s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
  #ifdef USE_FOG
  float high=smoothstep(2.,43.,altitude+5.*(coarse.b-.5));
  vec3 distanceHue=fogColor*vec3(.426,.489,.576)*(.845+.222*coarse.b);
  float ridge=smoothstep(103.,329.,vFogDepth)*(.62+.347*high);
  gl_FragColor.rgb=mix(gl_FragColor.rgb,distanceHue,ridge*(1.-.55*moisture)*(1.-.42*smoothstep(18.,82.,cameraPosition.y)));
  #endif`);
 s.fragmentShader='uniform sampler2D farmUse,plats,rangeland;uniform float moisture;varying float rut;varying vec2 soilAt;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 float grain=texture2D(map,soilAt*.063).r;
 float march=landUse.r*6.;
 vec2 wash=vec2((coarse.a-.615)*.44+(loam.a-.595)*.153,(coarse.z-.53)*.33);
 float track=march+wash.x+wash.y;
 float distWheel=abs(track-1.017);
 float shade=(1.-smoothstep(.026,.217,distWheel))*(.88+.17*coarse.a);
 float rim7=smoothstep(.115,.221,distWheel)*(1.-smoothstep(.221,.415,distWheel));
 float rut2=(1.-smoothstep(.028,.227,abs(track-1.53)))*smoothstep(.29,.74,coarse.w);
 float verge=smoothstep(1.49,3.27,march+wash.x*2.+wash.y);
 float mud=1.-smoothstep(1.26,3.36,march+wash.x*2.4);
 float islands=smoothstep(.38,.668,coarse.b)*smoothstep(.35,.75,loam.a);
 diffuseColor.rgb*=mix(vec3(.95,.94,.965),vec3(.811,.821,.79),mud);
 diffuseColor.rgb*=mix(vec3(1.),vec3(.67,.74,.75),shade*(1.13-.53*islands)+rut2*.57);
 diffuseColor.rgb*=1.+rim7*.126+(.24*coarse.r-.118)*mud+.106*loam.r;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.131,.104,.064)*(.64+loam.w*.61),(.27+.43*islands)*(1.-smoothstep(.039,.154,distWheel)));
 diffuseColor.rgb*=1.-.297*islands*verge;
 diffuseColor.rgb*=mix(vec3(1.),vec3(.82,.93,.71),islands*(1.-smoothstep(.28,.78,track)));
 diffuseColor.rgb*=mix(vec3(1.),vec3(.58,.46,.36),.73*landUse.g);
 float settlement=landUse.b;
 float greens=texture2D(rangeland,soilAt/1200.+.5).r;
 float cover8=verge*(1.-settlement)*smoothstep(.11,1.25,altitude);
 float rangeTurf8=smoothstep(.24,.78,greens+.161*(coarse.b-.51)+.27*(loam.r-.52));
 vec3 yellow=vec3(.245,.192,.078);
 vec3 olive=vec3(.062,.082,.023);
 float mottle=smoothstep(.265,.738,greens*.56+coarse.r*.24+loam.g*.2);
 vec3 straw=mix(yellow,olive,mottle);
 straw*=.51+.72*coarse.g+.24*loam.b;
 float mid=smoothstep(21.,57.,length(cameraPosition.xz-soilAt));
 float rainGain=1.-.24*moisture;
 diffuseColor.rgb=mix(diffuseColor.rgb,straw*rainGain,cover8*(.16+.23*mid));
 diffuseColor.rgb*=1.+cover8*(.22-.58*rangeTurf8-.28*landUse.g);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.109,.052,.015)*(.44+.86*coarse.b),.48*landUse.g);
 vec3 scuff=vec3(.259,.174,.094)*(.74+.37*coarse.a);
 diffuseColor.rgb=mix(diffuseColor.rgb,scuff,settlement*(.741+.21*loam.r));
 vec4 fieldData=texture2D(farmUse,(soilAt+(.082*loam.z+.204*coarse.w-.217))/1200.+.5);
 if(fieldData.r>.03){
  vec3 row=fieldData.gba/fieldData.r;
  float furrow=soilAt.x*9.213+(coarse.w-.57)*.81;
  float lines=.5+.5*sin(furrow);
  vec3 crop=mix(vec3(.138,.079,.034),vec3(.347,.235,.054),smoothstep(.14,.35,row.x));
  crop=mix(crop,vec3(.095,.114,.036),smoothstep(.41,.59,row.x));
  crop=mix(crop,vec3(.237,.197,.086),smoothstep(.71,.88,row.x));
  crop*=.682+.45*row.z;
  crop*=.668+.385*loam.g+.24*coarse.w+.31*(lines-.5)*(1.-smoothstep(1.,4.,fwidth(furrow)));
  crop=mix(crop,vec3(.061,.048,.023),row.y);
  diffuseColor.rgb=mix(diffuseColor.rgb,crop,smoothstep(.114,.968,fieldData.r)*.804);
 }
 diffuseColor.rgb*=1.-.63*landUse.a;
 vec2 poolUv=soilAt*.0044;
 float pond=texture2D(map,poolUv).r*.72+texture2D(map,poolUv*.32+.65).r*.28;
 float puddle=smoothstep(.51,.65,pond+.107*shade+.034*islands)*smoothstep(.55,.9,moisture)*(1.-smoothstep(3.,5.,rut));
 diffuseColor.rgb*=1.-moisture*.199-puddle*.41;
 `).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
 roughnessFactor=mix(roughnessFactor*(1.-.134*shade-.07*mud-.094*cover8*rangeTurf8),.124,puddle);`);
};
// Fade the distant fog band into the mountains instead of stamping a
// bright silhouette of the square terrain boundary over the ranges.
const land=put(terrain,floorMat,0,0,0,false);
function tileID(x,z){return floor(x/16)+floor(z/16)*256}
function obstacle(x,z,w,d,h,base=ground(x,z),active=true){
 let ob={x,z,w:w/2,d:d/2,h,base,active};obstacles.push(ob);
 for(let j=floor((z-d/2-2)/16);j<=floor((z+d/2+2)/16);j++)for(let i=floor((x-w/2-2)/16);i<=floor((x+w/2+2)/16);i++){
 let k=i+j*256;if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(ob)
 }return ob
}
function collide(o,r){
 let obs=tiles.get(tileID(o.x,o.z));if(obs)for(let b of obs){if(!b.active||o.bottom>b.base+b.h+.04)continue;
 let dx=o.x-b.x,dz=o.z-b.z,a=b.w+r-abs(dx),c=b.d+r-abs(dz);
 if(a>0&&c>0){if(a<c)o.x+=dx<0?-a:a;else o.z+=dz<0?-c:c}
 }
 o.x=clamp(o.x,-boundary,boundary);o.z=clamp(o.z,-boundary,boundary);o.y=ground(o.x,o.z)
}
function setupSites(){
 for(let s of allSites){
 let obj=makeSite(T,s.kind,teams[s.side].color,teams[s.side].glyph,134+(s.id||0));s.obj=obj;obj.group.position.set(s.x,s.y,s.z);scene.add(obj.group);
 for(let b of obj.colliders)obstacle(s.x+b.x,s.z+b.z,b.w,b.d,b.h,s.y);
 if(s.kind==='city'){s.door=obstacle(s.x,s.z+32,8.8,.55,6,s.y,false);if(obj.gate)obj.gate.visible=false}
 }
}

// Forks develop in the space between the hills and the cloud base. Sound
// arrives later, according to the horizontal distance to the channel.
const stormGlow={value:0},stormLight={value:V()};
function thunderhead(){
 const seed=rng(131088),cloud=V(),point=V(),other=V();
 const n=1200,positions=new T.BufferAttribute(new Float32Array(n*6),3),color=new T.BufferAttribute(new Float32Array(n*6),3);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',positions);geometry.setAttribute('color',color);
 const material=new T.LineBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending});
 const flash=new T.LineSegments(geometry,material);
 flash.frustumCulled=false;flash.renderOrder=23;flash.visible=false;scene.add(flash);
 let next=16,last=-5,heard=true,delay=0,used=0;
 function channel(a,b,depth,energy){
  if(used+1>=n*2)return;
  if(!depth){
   positions.setXYZ(used,a.x,a.y,a.z);positions.setXYZ(used+1,b.x,b.y,b.z);
   for(let j=0;j<2;j++)color.setXYZ(used+j,energy,energy*1.16,energy*1.92);
   used+=2;return
  }
  const mid=a.clone().lerp(b,.425+seed()*.15),length=a.distanceTo(b);
  mid.x+=length*(seed()-.5)*.47;mid.z+=length*(seed()-.5)*.53;mid.y+=length*(seed()-.5)*.12;
  channel(a,mid,depth-1,energy);channel(mid,b,depth-1,energy);
  if(depth>3&&energy>1.2&&seed()<.42){
   let tip=mid.clone().add(V((seed()-.5)*length,-length*.47,(seed()-.5)*length));
   channel(mid,tip,depth-1,energy*.31)
  }
 }
 function ignite(direction,distance){
  last=t;next=t+16+seed()*22;heard=false;
  point.set(P.x-sin(direction)*distance,0,P.z-cos(direction)*distance);
  delay=distance/343;
  cloud.copy(point).add(V((seed()-.5)*86,282+seed()*106,(seed()-.5)*82));
  other.lerpVectors(cloud,point,.37);
  stormLight.value.subVectors(other,camera.position).normalize();
  used=0;channel(cloud,point,7,3.55);geometry.setDrawRange(0,used);
  positions.needsUpdate=color.needsUpdate=true
 }
 function pulse(){
  if(t>next&&wet>.78&&weather===1)ignite(seed()*TAU,402+seed()*297);
  let age=t-last;
  if(!heard&&age>=delay){sfx('thunder',point);heard=true}
  const light=wet*exp(-age*4.69)*smooth(0,.052,age);
  stormGlow.value=light;
  flash.visible=light>.04;material.opacity=.8*light;
  hemi.intensity+=light*1.29;
  fill.intensity+=light*1.25;
  scene.fog.color.lerp(C(0xbbceff),light*.29);
 }
 pulse.ignite=ignite;
 return pulse
}
// Narrow annuli from falling rain appear on the ford and on packed earth.
function raindrops(){
 const count=294,geo=new T.PlaneGeometry(1,1).rotateX(-PI/2);
 const ages=new T.InstancedBufferAttribute(new Float32Array(count),1);
 geo.setAttribute('age',ages);
 const rings=new T.InstancedMesh(geo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{dark:lunar,light:stormGlow},
  vertexShader:`attribute float age;varying vec2 f;varying float life;
  void main(){f=uv*2.-1.;life=age;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 f;varying float life;uniform float light,dark;
   void main(){
    float r=length(f);
    float band=1.-smoothstep(.021,.135,abs(r-.19-.72*life));
    float ring=1.-smoothstep(.022,.12,abs(r+.1-.73*life));
    float strength=pow(1.-life,1.35)*(.27*band+.135*ring);
    gl_FragColor=vec4(vec3(.68,.83,.94)*(.76-.42*dark+light),strength);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }),count);
 rings.frustumCulled=false;rings.count=0;rings.renderOrder=4;rings.material.forceSinglePass=true;scene.add(rings);
 const item=new T.Object3D(),randomDrop=rng(87654),spots=Array.from({length:count},()=>({until:-1,a:randomDrop()}));
 function spawn(f){
  let angle=randomDrop()*TAU,dist=1.05+randomDrop()*11.93;
  f.x=P.x+dist*cos(angle);f.z=P.z+dist*sin(angle);
  let y=ground(f.x,f.z);
  f.start=t;f.until=t+.31+randomDrop()*.29;
  f.water=y<0;
  f.width=(f.water?.71:.245)*(.58+.49*randomDrop());
  f.y=max(0,y)+.012;
  if(!f.water&&(f.a<.36||roadDistance(f.x,f.z)>4.6||place||atBridge(f.x,f.z))){f.hide=true;return}
  f.hide=false;
  f.rx=f.water?0:atan2(ground(f.x,f.z-.122)-ground(f.x,f.z+.122),.244);
  f.rz=f.water?0:atan2(ground(f.x+.122,f.z)-ground(f.x-.122,f.z),.244)
 }
 return ()=>{
  rings.count=0;rings.visible=wet>.55;
  if(!rings.visible)return;
  for(let i=0;i<floor(count*smooth(.55,.98,wet));i++){
   const f=spots[i];
   if(f.until<t){spawn(f);if(f.fresh!==true){f.start-=f.a*.44;f.fresh=true}}
   if(f.hide)continue;
   item.position.set(f.x,f.y,f.z);item.rotation.set(f.rx,0,f.rz);item.scale.setScalar(f.width);
   item.updateMatrix();ages.setX(rings.count,clamp((t-f.start)/(f.until-f.start)));
   rings.setMatrixAt(rings.count++,item.matrix)
  }
  ages.needsUpdate=rings.instanceMatrix.needsUpdate=true
 }
}

// Sky radiance is integrated through a moving cloud layer. A small, tiled 3D
// density field lets the light sample a second point inside each cloud.
const lut=new Uint8Array(64**3);
for(let i=0;i<lut.length;i++)lut[i]=random()*255;
const volume=new T.Data3DTexture(lut,64,64,64);
volume.minFilter=volume.magFilter=T.LinearFilter;volume.wrapR=volume.wrapS=volume.wrapT=T.RepeatWrapping;volume.format=T.RedFormat;volume.needsUpdate=true;
const softRay={value:V()},twilight={value:1},lampWeight={value:0};
const sunlight={value:V()},skyTone={value:C(0x3976a0)},horizon={value:C(0xffd79b)},shine={value:C(0xffd18c)},cloudWash={value:0},lunar={value:0};
const skySample={value:0};
const sky=new T.Mesh(new T.SphereGeometry(2670,48,24),new T.ShaderMaterial({
 uniforms:{skySample,twilight,stormGlow,stormLight,lightDir:sunlight,skyTone,horizon,shine,tm:propTime,clouds:{value:volume},cloudWash,lunar},
 side:T.BackSide,depthWrite:false,vertexShader:`
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
 fragmentShader:`
 precision highp sampler3D;
 varying vec3 dir;
 uniform vec3 lightDir,skyTone,horizon,shine,stormLight; uniform float stormGlow,twilight,skySample;
 uniform sampler3D clouds; uniform float tm,cloudWash,lunar;
 // Integrate extinction through a layer of broken cumulus. The sample
 // footprint expands at the horizon and we erode the sun-facing edges.
 float density(vec3 p) {
  return texture(clouds,p).r*.506+
         texture(clouds,p.yzx*2.03+vec3(.711,.187,.419)).r*.272+
         texture(clouds,p.zxy*4.38+.629).r*.144+
         texture(clouds,p*9.28+.107).r*.078;
 }
 float field(vec3 p,float h){
  float profile=abs(h-.38)*.233+max(.09-h,0.)*1.54;
  return density(p)-.536-profile+cloudWash*.201;
 }
 void main(){
 vec3 d=normalize(dir);
 float mu=clamp(dot(lightDir,d),-1.,1.),sun=max(0.,mu),h=max(.001,d.y);
 float amber=1.-smoothstep(.01,.39,lightDir.y);
 vec3 col=mix(horizon,skyTone,1.-exp(-h*3.5));
 vec3 sunTone=mix(shine,vec3(.46,.61,1.),lunar);
 float daylit=1.-lunar;
 float haze=pow(sun,4.)*.155+pow(sun,19.)*.33+pow(sun,117.)*.38+pow(sun,460.)*.63;
 col+=twilight*sunTone*haze*(.065+.97*daylit)*(1.-cloudWash*.82);
 // Bright narrow solar core with a copper halo, or a textured moon.
 float core=smoothstep(.999772,.999837,sun)*twilight;
 if(lunar>.0001){
  vec3 u=normalize(cross(lightDir,vec3(.032,1.,.08))),v=cross(lightDir,u);
  vec2 st=vec2(dot(d,u),dot(d,v))*47.;
  vec3 moon=vec3(st,sqrt(max(.0,1.-dot(st,st))));
  float rock=texture(clouds,moon*.079).r*.49+.46+.19*texture(clouds,moon*.193).r;
  col+=vec3(.77,.897,1.)*lunar*core*rock*(.15+max(0.,dot(moon,vec3(.47,.18,.87)))*2.58);
  vec2 uv=d.xz/(.43+h)*435.;
  vec2 cell=floor(uv);
  float n=fract(52.982*fract(dot(cell,vec2(.06711056,.00583715))));
  float star=smoothstep(.993,1.,n)*lunar*max(0.,1.-length(fract(uv)-.5)*2.);
  col+=star*(.79+.157*sin(1413.*n+tm*2.6))*smoothstep(.06,.33,h);
 }
 col+=sunTone*daylit*(core*15.3+twilight*pow(sun,1720.)*2.8)*(1.-cloudWash*.93);
 if(d.y>.017){
  float w=1./sqrt(h*h+.0085);
  vec3 ray=d*w;
  vec3 origin=vec3(cameraPosition.x*.000064,0.,cameraPosition.z*.000064)+vec3(tm*.00048,.193,.198-tm*.00016);
  vec3 pt0=ray*.049+origin;
  float tr=1.;
  vec3 scatter=vec3(0.);
  float jitter=fract(.618034*skySample+52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float glow=.15+twilight*(.72*pow(sun,8.)+.68*pow(sun,38.));
  vec3 cool=mix(skyTone*.53+horizon*.193,vec3(.013,.023,.046),lunar);
  vec3 key=sunTone*(.96+glow)*(1.-.82*cloudWash)*(.074+.97*daylit);
  for(int i=0;i<12;i++){
   float a=(float(i)+.54+(jitter-.5)*.71)/12.;
   vec3 p=pt0+ray*(a*.015)+vec3(0.,a*.011,0.);
   float f=field(p,a);
   if(f<.0)continue;
   float z=1.-exp(-min(3.9,.54*w+1.08)*f);
   float block=field(p+lightDir*(.0062*twilight),a+lightDir.y*(.145*twilight));
   float shade=exp(-5.5*max(0.,block));
   float slope=clamp(.76+(f-block)*1.8,.17,1.);
   vec3 light=cool*(.62+.66*a)+key*(shade*slope+.14+.08*a);
   scatter+=tr*z*light;tr*=1.-z;
   if(tr<.025)break;
  }
  col=mix(col,scatter+tr*col,smoothstep(.017,.159,d.y));
  // High, wind-sheared cirrus remains just visible between the cloud banks.
  float streak=texture(clouds,ray*vec3(.011,.023,.109)+vec3(.19,tm*.00005,.14)).r;
  col+=vec3(.13,.119,.098)*smoothstep(.47,.79,streak)*tr*daylit*smoothstep(.1,.4,h);
 }
 col+=vec3(.52,.65,1.)*(.37+1.41*pow(max(0.,dot(stormLight,d)),13.))*stormGlow;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}));
sky.renderOrder=20;sky.frustumCulled=false;scene.add(sky);
// Three continuous ridges around the square playable area. Adjacent spurs
// carry erosion gullies from summit to valley and dissolve into low mist.
function mountains(layer){
 const count=[1856,1472,1664][layer],rings=24,pos=[],colors=[],indices=[];
 const jag=(x,z)=>1.-abs(2*noise(x,z)-1);
 for(let i=0;i<=count;i++){
 let a=(i%count)*TAU/count,u=cos(a),v=sin(a),d=max(abs(u),abs(v)),k=layer*19+2;

 let prominence=pow(noise(4.75*u+k,4.75*v+31),1.38),lobes=noise(u*11.5,v*11.5+k);
 let crags=noise(13*u+k,13*v)*.41+jag(u*29,v*29+k)*.27+jag(u*65+k,v*65)*.19+jag(u*127,v*127+k)*.09+jag(u*310,v*310+k)*.04;
 let talus=(noise(397*u+k,397*v+27)-.5)*2.1+(noise(723*u,723*v+k)-.5)*1.6;
 // Foothills and the high tableland have independent silhouettes.
 let notch=smooth(.17,.83,noise(u*2.76+23+k,v*2.76+37));
 let summit=47+layer*37+(44+layer*34)*prominence+lobes*(31+layer*11)+crags*(16+layer*13)+talus;
 let ledge=sin(3*a+layer*4.57);
 summit*=[.77,.63,.61][layer]+notch*[.32,.51,.56][layer]+.081*ledge;
 let gully=noise(8*u+k,8*v+39);
 summit*=.86+.26*gully;
 for(let j=0;j<=rings;j++){
 let t=j/rings,f=1-t,dist=(550+layer*184)/d+t*(193+layer*71)+noise(8*u+k,v*8)*47;
 let x=u*dist,z=v*dist,foldX=21*u+f*1.5+k,foldZ=21*v+1.3*noise(u*9+f,v*9);
 let strata=jag(foldX,foldZ)*.54+jag(foldX*2.4,foldZ*2.4)*.28+jag(foldX*5.7,foldZ*5.7)*.18;
 let cliff=smooth(.53,.71+.18*lobes,t)*(.15+.16*prominence);
 let flank=lerp(pow(t,.83+.34*gully),t*.74+cliff,layer*.39);
 let buttress=(strata-.47)*sin(PI*t)*(11+27*prominence+layer*9);
 buttress+=sin(PI*t)*(noise(7.51*u+k+2.4*t,7.51*v+3.23*t)-.4)*(26+34*layer);
 let y=-18+flank*summit+buttress+(noise(x*.033,z*.033)-.47)*5+(jag(x*.063,z*.063)-.52)*3.5;
 pos.push(x,y,z);
 colors.push(strata,noise(x*.014,z*.014),t);
 if(j&&i){let q=i*(rings+1)+j;indices.push(q-rings-2,q-1,q,q,q-rings-1,q-rings-2)}
 }}
 let g=new T.BufferGeometry();g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('crag',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
 let m=new T.ShaderMaterial({
  side:T.DoubleSide,
  uniforms:{stormGlow,sunDir:softRay,light:shine,air:horizon,sky:skyTone,storm:cloudWash,dark:lunar,ridgeNo:{value:layer},weathering:{value:volume},tm:propTime},
  vertexShader:`attribute vec3 crag; varying vec3 p,n,veins;void main(){
  p=position;n=normal;veins=crag;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`precision highp sampler3D;
  uniform vec3 sunDir,light,air,sky;uniform float stormGlow,tm,storm,dark,ridgeNo;uniform sampler3D weathering;
  varying vec3 p,n,veins;
  void main(){
  vec3 dir=p-cameraPosition;float r=length(dir);dir/=r;
  vec3 N=normalize(n);if(N.y<0.)N=-N;
  // A broad rocky substrate, folded ribs and small-scale channels in the scree.
  vec3 u=p*vec3(.0023,.00089,.0023);
  float macro=texture(weathering,u*.31).r;
  float rock=texture(weathering,u+macro*.011).r;
  float grit=texture(weathering,u*3.45+rock*.036).r;
  float crack=1.-abs(texture(weathering,u*1.71+grit*.014).r-.5)*2.;
  float strata=texture(weathering,p*vec3(.0011,.026,.0011)+rock*.066).r;
  float shape=rock*.23+grit*.11+crack*.17+veins.x*.34+macro*.15;
  float face=dot(N,sunDir);
  float slope=clamp(N.y+(rock-.51)*.26+(grit-.5)*.16-.09*crack,0.,1.);
  float forested=smoothstep(.31,.55,slope)*(1.-smoothstep(91.,167.,p.y+41.*grit));
  forested+=.31*smoothstep(.36,.83,macro)*(1.-forested);
  vec3 granite=mix(vec3(.061,.057,.062),vec3(.32,.289,.249),shape);
  granite*=.53+.78*shape+.20*strata;
  float scree=smoothstep(.55,.9,grit+.35*crack);
  vec3 albedo=mix(granite,vec3(.038,.073,.052)*(.35+.97*macro+.4*strata),forested);
  float frost=smoothstep(364.,449.,p.y+45.*slope+38.*rock-45.*scree-15.*grit);
  albedo=mix(albedo,vec3(.76,.791,.843),frost*smoothstep(.12,.6,slope));
  float rim=pow(max(dot(dir,sunDir),0.),9.);
  float direct=clamp(face*1.14+(shape-.5)*.82+(grit-.45)*.33,.0,1.)*(1.-.91*storm);
  float shapeLight=.39+.38*shape+.1*grit;
  vec3 c=albedo*shapeLight*(vec3(.32,.45,.61)+light*direct*1.31);
  vec3 drift=vec3(tm*.00034,0.,tm*.00011);
  float low=texture(weathering,p*vec3(.00027,.00068,.00027)+drift).r;
  float wisp=texture(weathering,p*vec3(.0012,.0041,.0012)+drift*2.03+.012*low).r;
  float shoulder=p.y+(low-.54)*64.+(wisp-.5)*24.;
  float haze=exp(-max(0.,shoulder-4.)*.014);
  float cloud=.45*smoothstep(.38,.78,low*.69+wisp*.31)*exp(-abs(shoulder-74.)*.017);
  float airMass=(.00055+storm*.00155)*r+ridgeNo*.098+(.37+low*.39)*haze;
  vec3 mist=mix(air,sky,clamp(.24+shoulder*.0016,.24,.69));
  mist*=mix(vec3(.473,.552,.711),vec3(.553,.597,.677),haze);
  mist+=rim*light*(.025+.054*haze);
  c=mix(c*(1.-dark*.79),mist,clamp(1.-exp(-airMass),0.,.986));
  vec3 fog=mix(air,sky,.24);
  c=mix(c,fog*.982+rim*.12*light,cloud);
  float limit=clamp((r-250.)/400.,0.,1.);
  float density=mix(.065,.35,ridgeNo*.5);
  vec3 foot=fog*vec3(.452,.504,.584);
  float breeze=clamp(.49*macro+.51*wisp,0.,1.);
  foot*=.93+.14*breeze;
  c=mix(foot,c,smoothstep(-21.,66.+36.*limit,shoulder)*(1.-density*haze));
  c=mix(c,air,.113*smoothstep(9.,210.,shoulder));
  c=mix(c,fog*.875,storm*.5);
  c=mix(c,vec3(.56,.65,.97),.291*stormGlow);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`
 });let obj=put(g,m,0,0,0,false);obj.receiveShadow=false;return obj
}
const ranges=[mountains(0),mountains(1),mountains(2)];
// Preserve seed position of the original procedural bridge planks.
for(let i=0;i<204;i++)random();
// Broad, soft contact shadows anchor boots and hooves outside the shadow cascade.
const shadeCanvas=canvas(64),shadeCtx=shadeCanvas.getContext('2d'),grad=shadeCtx.createRadialGradient(32,32,0,32,32,32);
grad.addColorStop(0,'rgba(14,9,4,.68)');grad.addColorStop(1,'rgba(20,12,9,0)');shadeCtx.fillStyle=grad;shadeCtx.fillRect(0,0,64,64);
const blobs=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:texture(shadeCanvas),transparent:true,depthWrite:false}),224);
blobs.frustumCulled=false;scene.add(blobs);const ghost=new T.Object3D();
function blobShadows(){
 let i=0;
 function shadow(u,w,l,bias=.054){
 if(i>=blobs.instanceMatrix.count||dist(P,u)>88)return;
 ghost.position.set(u.x,u.y+bias-(u===H?leap.clearance:0),u.z);ghost.rotation.set(atan2(ground(u.x,u.z-.25)-ground(u.x,u.z+.25),.5),0,atan2(ground(u.x+.25,u.z)-ground(u.x-.25,u.z),.5));ghost.rotateY(u.yaw);
 ghost.scale.set(w,1,l);ghost.updateMatrix();blobs.setMatrixAt(i++,ghost.matrix)
 }
 shadow(H,1.98,3.51);if(!P.mounted)shadow(P,1.44,1.14);
 // Follow each articulated hoof, fading contact as it leaves the earth.
 for(let bone of hero.hooves){
  let v=bone.localToWorld(V(0,-.18,-.048)),y=ground(v.x,v.z),low=1-smooth(.02,.21,v.y-y);
  if(low>.04){
   let foot={x:v.x,y,z:v.z,yaw:H.yaw};
   shadow(foot,.45*low,.55*low,.014);
   if(low>.83)shadow(foot,.23,.29,.018)
  }
 }
 for(let u of visibleUnits)shadow(u,u.riding?1.89:1.55,u.riding?3.49:u.death?2.34:1.5);
 if(!battle)for(let v of locale)shadow(v,1.37,1.3);
 for(let u of remounts)shadow(u,1.86,3.45);
 for(let r of freightRoads)shadow(r,2.66,5.5);
 blobs.count=i;blobs.instanceMatrix.needsUpdate=true
}
const skyColors=[0x416791,0x25659e,0x101d39,0x5c7184,0xffbb86,0xb8d2de,0x304671,0x99aeb6,0xffaa58,0xffefd4,0x6985bc,0x8593ac].map(C);
const fill=new T.DirectionalLight(0xe0e8ff,.88),lantern=new T.PointLight(0xff9533,0,19,2);
scene.add(fill,fill.target,lantern);
let weatherAt=112;
function atmosphere(el){
 if(t>weatherAt){weather=weather?0:random()<.6?1:2;weatherAt=t+roll(70,142)}
 wet=damp(wet,weather===1?1:weather===2?.32:0,.12,el);
 const sunA=(hour-6)*PI/12,alt=sin(sunA),dawn=1-smooth(.0,.61,alt),haze=weather===2?.002:0;
 night=smooth(.076,-.24,alt);let moon=alt<-.075;
 // Suppress directional terms while the sun hands over to the moon.
 twilight.value=smooth(.0,.076,abs(alt+.075));
 // East to west through the southern sky with a slight northward bias at dusk.
 sunlight.value.set(cos(sunA),alt*.998,.57*alt-.079).normalize();
 if(moon)sunlight.value.negate();
 softRay.value.copy(sunlight.value).multiplyScalar(twilight.value);
 function blend(c,i){c.copy(skyColors[i+1]).lerp(skyColors[i],dawn).lerp(skyColors[i+3],wet*.92).lerp(skyColors[i+2],night)}
 blend(skyTone.value,0);blend(horizon.value,4);blend(shine.value,8);
 lunar.value=night;cloudWash.value=wet;
 scene.fog.color.copy(horizon.value).lerp(skyTone.value,.24);scene.fog.density=(.00254+wet*.0047+haze)*lerp(1,.47,smooth(17,88,camera.position.y));
 sky.position.copy(camera.position);
 hemi.color.set(0xc3e1ff).lerp(C(0x819fee),night);hemi.groundColor.set(0xb49f88).lerp(C(0x685c76),night);
 hemi.intensity=.903+.227*night+.534*wet*(1-night)-wet*.064;
 fill.position.set(P.x+14,P.y+16,P.z+24);fill.target.position.set(P.x,P.y,P.z);fill.intensity=.27+night*.71+wet*.18*(1-night);fill.color.set(0xdbe6ff).lerp(C(0xa4bdec),night);
 let nearest,first=Infinity,second=Infinity;
 for(let site of allSites){
  let range=dist(P,site);
  if(range<first){second=first;first=range;nearest=site}
  else if(range<second)second=range
 }
 lampWeight.value=smooth(0,19,second-first)*smooth(120,80,first);
 streetLight(nearest);
 lantern.position.set(nearest.x+2,nearest.y+4,nearest.z+(nearest.kind==='city'?33:6));lantern.intensity=lampWeight.value*night*(86+9*sin(5*t));
 sun.color.set(0xffefd7).lerp(C(0xffc17d),dawn).lerp(C(0xaacaff),night);
 sun.intensity=(lerp(5.56+.9*dawn,2.79-1.91*night,night))*(1-.883*wet)*smooth(0,.145,abs(alt+.075));
 setSunAtlas(P,32);
 floorMat.roughness=.95-wet*.56;blobShadows();fx.update(el)
}

// Survey photographs need shadows over the whole settlement. Anchor them
// to the pivot, including when the photographer remains at Tiger Gate.
function setSunAtlas(point,radius){
 const span=radius===32?94:radius*2.46;
 const c=sun.shadow.camera;
 if(c.right!==radius){
  Object.assign(c,{left:-radius,right:radius,top:radius,bottom:-radius,far:radius===32?185:span*2});
  c.updateProjectionMatrix();
  sun.shadow.normalBias=radius===32?.03:radius*.00082;
  sun.shadow.bias=radius===32?-.00014:-.000104
 }
 // Stabilise the directional atlas in its own texel coordinates.
 let u=sunlight.value,rx=u.z,rz=-u.x,d=max(.001,hypot(rx,rz));rx/=d;rz/=d;
 let vx=u.y*rz,vy=d,vz=-u.y*rx,grid=radius*2/sun.shadow.mapSize.x;
 let zx=point.x*rx+point.z*rz,zy=point.x*vx+point.y*vy+point.z*vz;
 let a=Math.round(zx/grid)*grid-zx,b=Math.round(zy/grid)*grid-zy;
 sun.target.position.set(point.x+rx*a+vx*b,point.y+vy*b,point.z+rz*a+vz*b);
 sun.position.copy(sun.target.position).addScaledVector(sunlight.value,span);
}

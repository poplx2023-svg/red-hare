// A generated sky probe gives lacquer, the halberd and the lamellar plates a
// continuous environment to reflect, including the warm strip near the ground.
function studioSky(){
 const w=256,h=128,buf=new Float32Array(w*h*4);
 for(let i=0;i<w*h;i++){
 let a=(i%w/w-.5)*TAU,b=(floor(i/w)/h-.5)*PI,y=sin(b);
 let f=pow(max(0,cos(b)*cos(a+2)*.891+y*.454),190);
 let c=y>0?C(0xffe4b9).lerp(C(0x8dc4fa),sqrt(y)):C(0x928269).lerp(C(0x988777),-y);
 c.multiplyScalar(y>0?.75+noise(cos(a)*8,y*7)*.5:.42);
 buf.set([c.r+5.3*f,c.g+4.2*f,c.b+2.8*f,1],i*4)
 }
 let map=new T.DataTexture(buf,w,h,T.RGBAFormat,T.FloatType);map.mapping=T.EquirectangularReflectionMapping;map.needsUpdate=true;
 if(renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear')){
 let factory=new T.PMREMGenerator(renderer);scene.environment=factory.fromEquirectangular(map).texture;factory.dispose();map.dispose()
 }
}
studioSky();
// Material-space grain remains fixed to the horse through every gallop cycle.
function surfaceDetail(root){
 let seen=new Set();
 root.traverse(o=>{
 let mat=o.material;if(!mat||seen.has(mat)||!o.geometry.attributes.patina)return;
 seen.add(mat);let metal=mat.onBeforeCompile;
 mat.onBeforeCompile=s=>{
 metal(s);s.uniforms.fibres={value:volume};s.uniforms.storm=cloudWash;s.uniforms.bodyLight=softRay;
 s.vertexShader='varying vec3 modelPos;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nmodelPos=position;');
 s.fragmentShader='precision highp sampler3D;uniform sampler3D fibres;uniform float storm;uniform vec3 bodyLight;varying vec3 modelPos;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 grain=vec3(modelPos.x,modelPos.y+.07*modelPos.z,modelPos.z)*vec3(3.6,5.,1.3);
 float fibresFine=texture(fibres,grain).r;
 float broad=texture(fibres,modelPos*.22).r;
 float coat=smoothstep(.12,.24,diffuseColor.r)*(1.-smoothstep(.096,.21,diffuseColor.g))*(1.-step(.01,sheen.y));
 float hair=.69+.31*fibresFine+.26*broad;
 float metalWear=.777+.272*fibresFine+.188*broad;
 diffuseColor.rgb*=mix(metalWear,hair*vec3(.97,.92,.81),coat);
 float rainSoak=smoothstep(.25,.94,storm);
 diffuseColor.rgb*=1.-rainSoak*(.08+.28*(1.-sheen.y));
 `.replace('mix(metalWear,','mix(vec3(metalWear),')).replace('float roughnessFactor=sheen.x;','float roughnessFactor=clamp(sheen.x+(fibresFine-.5)*.17-.22*coat-.29*rainSoak,.14,.94);').replace('#include <opaque_fragment>',`
 // Backlit shoulder plates, wool and fur catch the sun at grazing angles.
 vec3 lamp=mat3(viewMatrix)*bodyLight;
 float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
 float sideLight=clamp(dot(normal,lamp)*.63+.47,0.,1.);
 outgoingLight+=diffuseColor.rgb*vec3(.136,.152,.178)*(.5+.5*max(normal.y,0.))*(1.-.63*storm);
 outgoingLight+=rim*sideLight*vec3(.573,.342,.138)*(.44+fibresFine)*(1.-storm*.88);
 #include <opaque_fragment>`)
 };
 mat.customProgramCacheKey=()=> 'forged-and-groomed'
 })
}
barkM.onBeforeCompile=s=>{
 s.uniforms.barkNoise={value:volume};
 s.vertexShader='varying vec3 treeCoord;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntreeCoord=position;');
 s.fragmentShader='precision highp sampler3D;uniform sampler3D barkNoise;varying vec3 treeCoord;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 axis=treeCoord*vec3(1.1,.14,1.1);
 float bark=texture(barkNoise,axis).r*.65+texture(barkNoise,axis*2.65).r*.35;
 float lichen=texture(barkNoise,treeCoord*.17).r;
 diffuseColor.rgb*=vec3(.94,.98,.97)*(.28+1.45*bark);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.16,.077),.32*smoothstep(.62,.84,lichen));
 `)
};

// Pack meso-scale silt, fractures, stone height and two surface gradients into
// a single tiling texture. The larger forms repeat on a different orientation.
function alluvialSoil(){
 const N=512,levels=new Float32Array(N*N),tint=new Float32Array(N*N),rgba=new Uint8Array(N*N*4);
 let seed=rng(18196),pos=(i,j)=>(i&511)+((j&511)<<9);
 function field(x,y,q){
  const i=floor(x),j=floor(y),dx=fade(x-i),dy=fade(y-j),k=q-1;
  const g=(a,b)=>randTable[((b&k)<<8)|(a&k)];
  return lerp(lerp(g(i,j),g(i+1,j),dx),lerp(g(i,j+1),g(i+1,j+1),dx),dy)
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let h=0,w=.49;
  for(let q=8;q<257;q*=2){
   let s=field(x*q/N,y*q/N,q);
   h+=w*s;w*=.61
  }
  let fissure=1-2*abs(field((x+h*11)/32,(y+h*12)/32,16)-.5);
  let mask=smooth(.86,.99,fissure),i=pos(x,y);
  levels[i]=h-.069*mask+.096*seed();tint[i]=h-.16*mask+.21*seed()
 }
 for(let j=0;j<3500;j++){
  let x=floor(seed()*N),y=floor(seed()*N),r=.72+pow(seed(),5)*5.54;
  let wide=.48+.64*seed(),a=TAU*seed(),c=cos(a),s=sin(a),l=r*.051+.05,m=.32+.67*seed();
  for(let i=-Math.ceil(r*1.2);i<=r*1.2;i++)for(let k=-Math.ceil(r*1.2);k<=r*1.2;k++){
   let f=(i*c+k*s)/r,b=(k*c-i*s)/(r*wide),d=f*f+b*b;
   if(d>1.11)continue;
   let n=pos(x+i,y+k);
   let cap=max(0,1-d);
   levels[n]+=sqrt(cap)*l;
   tint[n]=lerp(tint[n],m+.12*cap,min(1,cap*4))-.22*(1-smooth(.0,.27,cap))
  }
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=pos(x,y),a=levels[pos(x-1,y)]-levels[pos(x+1,y)],b=levels[pos(x,y-1)]-levels[pos(x,y+1)];
  rgba[4*i]=clamp(.5+1.74*a)*255;rgba[4*i+1]=clamp(.5+1.74*b)*255;
  rgba[4*i+2]=clamp(levels[i])*255;rgba[4*i+3]=clamp(tint[i])*255
 }
 let map=new T.DataTexture(rgba,N,N,T.RGBAFormat);
 map.wrapS=map.wrapT=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;map.anisotropy=4;return map
}
function weatherGround(){
 let shades=new Float32Array(heights.length).fill(1);
 let rows=N+1;
 for(let i=rows*4+4;i<heights.length-4*rows-4;i++){
  let loss=0;
  for(let d of [1,4,rows,4*rows]){
   loss+=clamp((heights[i+d]+heights[i-d]-2*heights[i])/(d===1||d===rows?1:3),0,.45)*.22
  }
  shades[i]=1-loss
 }
 for(let o of obstacles){
  if(!o.active||o.h<.7)continue;
  let w=clamp(o.h*.59,1.45,5.4);
  for(let iz=max(0,floor((extent+o.z-o.d-w)/step));iz<=min(N,(extent+o.z+o.d+w)/step);iz++){
   for(let ix=max(0,floor((extent+o.x-o.w-w)/step));ix<=min(N,(extent+o.x+o.w+w)/step);ix++){
    let dx=max(0,abs(ix*step-extent-o.x)-o.w),dz=max(0,abs(iz*step-extent-o.z)-o.d);
    let occ=(1-smooth(0,w,hypot(dx,dz)))*clamp(o.h*.08,.19,.47);
    shades[iz*rows+ix]*=1-occ
   }
  }
 }
 terrain.setAttribute('occluded',new T.BufferAttribute(shades,1));
 const sediments=alluvialSoil(),soilCode=floorMat.onBeforeCompile;
 floorMat.onBeforeCompile=g=>{
  soilCode(g);g.uniforms.sediments={value:sediments};
  g.vertexShader='attribute float occluded;varying vec2 shelter;\n'+g.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshelter=vec2(occluded,normal.y);');
  g.fragmentShader='uniform sampler2D sediments;varying vec2 shelter;\n'+g.fragmentShader.replace('#include <map_fragment>',`diffuseColor.rgb*=.411+.234*texture2D(map,vMapUv).r;`).replace('float grain=texture2D(map,soilAt*.063).r;',`
  vec4 landUse=texture2D(plats,soilAt/1200.+.5);
  vec2 coordinate=soilAt*.173;
  vec4 loam=texture2D(sediments,coordinate);
  vec4 coarse=texture2D(sediments,mat2(.461,.887,-.887,.461)*coordinate*.194);
  float grain=loam.z*.61+coarse.w*.39;
  float turf=smoothstep(2.5,4.9,rut+coarse.z*1.36);
  float bank=1.-smoothstep(-.04,1.77,altitude+loam.w*.22);
  float stone=(1.-smoothstep(.67,.92,shelter.y+.11*(grain-.55)))*turf;
  vec3 warm=mix(vec3(.82,.71,.56),vec3(1.19,1.15,1.01),coarse.z);
  diffuseColor.rgb*=warm*(.49+.86*loam.w)*(.615+.48*coarse.z);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.137,.123,.112)*(.27+grain),stone*.8);
  diffuseColor.rgb*=mix(vec3(1.),vec3(.63,.72,.69),bank)*clamp(shelter.x,.34,1.);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
  vec2 granular=(loam.rg-.5)*.82+mat2(.461,-.887,.887,.461)*(coarse.rg-.5)*.36;
  granular*=.71+.12*turf+stone-.38*puddle;
  vec2 screenSlope=vec2(dFdx(march),dFdy(march));
  float relief=sign(track-1.017)*(.148*rim7-.181*shade)*(1.-smoothstep(.06,.59,length(screenSlope)));
  normal=normalize(normal+vec3(screenSlope*relief/max(.001,length(screenSlope)),0.));
  normal=normalize(normal+mat3(viewMatrix)*vec3(granular.x,0.,granular.y));
  `)
 }
}
function wornTrail(){
 const c=canvas(128),g=c.getContext('2d'),rand=rng(453);
 g.beginPath();g.ellipse(64,59,39,46,0,0,TAU);
 g.shadowBlur=9;g.shadowColor='#fff';g.fillStyle='#d1d1d174';g.fill();
 g.beginPath();g.ellipse(64,61,42,47,0,-.12*PI,1.12*PI,true);
 g.lineWidth=14;g.strokeStyle='#fff';g.stroke();
 for(let i=0;i<52;i++){g.fillStyle='#ffffffa1';g.fillRect(7+rand()*110,rand()*124,1+rand()*2,1+rand()*3)}
 let tex=texture(c);
 const geo=new T.PlaneGeometry(.244,.272).rotateX(-PI/2);
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1});
 const cap=184,tracks=new T.InstancedMesh(geo,mat,cap);
 tracks.count=0;tracks.frustumCulled=false;scene.add(tracks);
 const ages=new T.InstancedBufferAttribute(new Float32Array(cap),1);
 geo.setAttribute('deposited',ages);
 mat.onBeforeCompile=s=>{
  s.uniforms.clock=propTime;s.uniforms.dark=lunar;
  s.vertexShader='attribute float deposited;varying float life;uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlife=1.-smoothstep(20.,29.,clock-deposited);');
  s.fragmentShader='varying float life;uniform float dark;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.a*=life*.52;diffuseColor.rgb*=mix(vec3(.055,.026,.012),vec3(.009,.006,.004),dark);')
 };
 let last=[0,0,0,0],p=V(),mark=new T.Object3D(),next=0,previous=-1;
 function update(){
  if(previous===t||H.speed<1||!hero.hooves)return;
  previous=t;
  let changed=false;
  for(let i=0;i<4;i++){
   let hoof=hero.hooves[i];hoof.updateWorldMatrix(true,false);
   p.set(0,-.181,-.048).applyMatrix4(hoof.matrixWorld);
   let x=p.x,z=p.z,y=ground(x,z),deep=p.y-y;
   if(deep>.071)last[i]=0;
   if(deep>.033||last[i])continue;
   last[i]=1;
   if(y<.015)waterTrail.tread(x,z,i);
   else if(!leap.active&&wet<.72&&!atBridge(x,z)&&dist(P,H)<26){
    const load=clamp((abs(H.speed)-1.15)/12);
    const bare=byRails(x,z)||roadDistance(x,z)<2.85;
    if(load>.035)burst(x,y+.012,z,1+floor(load*(bare?4.81:2.51)),0)
   }
   if(y<.015||atBridge(x,z)||sites.some(o=>max(abs(o.x-x),abs(o.z-z))<o.r)||roadDistance(x,z)>4.7)continue;
   mark.position.set(x,y+.009,z);
   mark.rotation.set(atan2(ground(x,z-.09)-ground(x,z+.09),.18),0,atan2(ground(x+.09,z)-ground(x-.09,z),.18));mark.rotateY(H.yaw);
   mark.updateMatrix();tracks.setMatrixAt(next,mark.matrix);ages.setX(next,t);changed=true;
   next=(next+1)%cap;tracks.count=min(cap,tracks.count+1)
  }
  if(changed){ages.needsUpdate=true;tracks.instanceMatrix.needsUpdate=true}
 }
 update.count=()=>tracks.count;
 return update
}

// Distances to the closest cart route, organic debris, earth courtyards and
// contact occlusion share one world-space texture. Only rasterize touched cells.
const plainsSheet={value:null},precincts=[];
function inCourt(x,z){
 let l=tiles.get(tileID(x,z));
 if(l)for(let o of l)if(o.court&&abs(x-o.x)<o.w+1.45&&abs(z-o.z)<o.d+1.45)return true;
 return false
}
function layRoads(){
 const n=2048,scale=n/1200,arr=new Uint8Array(n*n*4);
 for(let k=0;k<arr.length;k+=4)arr[k]=255;
 function each(x,z,w,h,cb){
  let l=max(0,floor((x-w+600)*scale)),r=min(n,Math.ceil((x+w+600)*scale));
  for(let j=max(0,floor((z-h+600)*scale));j<min(n,(z+h+600)*scale);j++){
   for(let i=l;i<r;i++)cb((j*n+i)*4,(i+.5)/scale-600-x,(j+.5)/scale-600-z)
  }
 }
 for(let {x,z,dx,dz,inv} of [...roads,{x:laneX,z:314,dx:0,dz:187,inv:1/(187*187)}]){
  each(x+dx*.5,z+dz*.5,abs(dx)*.5+6,abs(dz)*.5+6,(k,u,v)=>{
   let offset=clamp((u*dx+v*dz)*inv,-.5,.5);
   u-=offset*dx;v-=offset*dz;
   arr[k]=min(arr[k],sqrt(u*u+v*v)*42.5)
  })
 }
 for(let o of groveData){
  const size=o.h*6.65;
  each(o.x,o.z,size,size,(k,u,v)=>{
   let q=sqrt(u*u+v*v)/size;
   let duff=(1-smooth(.04,1,q))*(.38+.58*noise(.73*u,.73*v));
   arr[k+1]=max(arr[k+1],duff*255);
   arr[k+3]=max(arr[k+3],(1-smooth(.015,.28,q))*236)
  })
 }
 for(let o of obstacles){
  if(!o.active||o.h<.26)continue;
  let pad=o.court?3.6:1.45;
  each(o.x,o.z,o.w+pad,o.d+pad,(k,u,v)=>{
   let edge=max(abs(u)-o.w,abs(v)-o.d);
   if(o.court)arr[k+2]=max(arr[k+2],255*smooth(pad,.76,edge));
   arr[k+3]=max(arr[k+3],207*smooth(.97,-.21,edge))
  })
 }
 // Worn paths fan away from thresholds. Where buildings face one
 // another these marks join to form narrow, irregular residential lanes.
 for(let {x,z,sn,cs,w,d} of courtyard8){
  const len=4.9+3.1*noise(x,z);
  each(x,z,9,9,(k,u,v)=>{
   const run=u*sn+v*cs,side=u*cs-v*sn;
   if(run<-.5||run>len)return;
   const drift=(noise((x+u)*.43,(z+v)*.43)-.5)*.74;
   const axial=smooth(1.97,.57,abs(side+drift))*smooth(len,len-2.6,run);
   const lane=smooth(1.78,.38,abs(run-1.81+drift))*smooth(w+3.1,w,abs(side));
   arr[k+2]=max(arr[k+2],224*max(axial,lane));
   arr[k+3]=max(arr[k+3],67*smooth(1.17,.272,abs(run))*smooth(w+.33,w-.19,abs(side)))
  })
 }
 let sheet=new T.DataTexture(arr,n,n,T.RGBAFormat);
 sheet.magFilter=T.LinearFilter;sheet.minFilter=T.LinearMipmapLinearFilter;sheet.generateMipmaps=true;sheet.anisotropy=2;sheet.needsUpdate=true;plainsSheet.value=sheet
}
// Folded maple blades, olive-brown windrows, gravel fans, snapped stems.
// The scatter is cell-seeded, so turning or crossing a cell does not re-roll it.
function driftLeaf(){
 const p=[],f=[],n=[];
 let angles=[[-.22,-.43],[-.19,-.13],[-.57,.079],[-.41,.153],[-.64,.442],[-.29,.31],[-.38,.699],[-.14,.543],[0,1],[.16,.48],[.43,.73],[.31,.28],[.68,.452],[.41,.124],[.56,.035],[.16,-.11],[.21,-.38]];
 for(let i=0;i<angles.length;i++){
  let a=angles[i],b=angles[(i+1)%angles.length];
  for(let [x,z] of [[0,.08],a,b]){
   let t=.64+.32*abs(x)+.36*z+.148*(i%2);
   p.push(x,.023+.161*abs(x)+.082*z*z,z);f.push(t,t*(.87+.24*z),t*.69);n.push(-.65*x,1,-.16*z)
  }
 }
 for(let [x,z] of [[.026,.29],[.021,-.67],[-.025,.2]]){
  p.push(x,.047,z);f.push(.71,.55,.34);n.push(0,1,0)
 }
 return geom(p,n,null,f)
}
const litter=batch(driftLeaf(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),11200,false);
const shingle=batch(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({roughness:.87,flatShading:true}),4500,false);
const twig7=batch(new T.CylinderGeometry(.45,1,1,5,1,true).rotateX(Math.PI/2),new T.MeshLambertMaterial(),650,false);
const dapple7=batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),blobs.material,14700,false);
const driftPalette=[0xb95719,0x8f3114,0x6a3a1f,0xe9a53c,0xdba24b,0x906029,0xac6524,0x913920,0x6b481b,0xe98e27,0xd24a16,0x7c301c,0xcb8d33].map(C);
let litterZone={x:-1234,z:0};
function autumnFloor(){
 const bx=floor(P.x/8),bz=floor(P.z/8);
 if(bx===litterZone.x&&bz===litterZone.z)return;
 litterZone={x:bx,z:bz};
 const materials=[litter,shingle,twig7,dapple7],c=C(0);
 for(let mesh of materials)mesh.count=0;
 function speck(mesh,x,z,w,d,h,rot,col,offset,shadow){
  if(mesh.count>=mesh.instanceMatrix.count)return;
  let y=ground(x,z);if(y<.079||atBridge(x,z)||sites.some(s=>s.kind==="city"&&abs(s.x-x)<3.68&&abs(s.z-z)<35.1))return;
  ghost.position.set(x,y+offset,z);
  ghost.rotation.set(atan2(ground(x,z-.053)-ground(x,z+.053),.106),0,atan2(ground(x+.053,z)-ground(x-.053,z),.106));
  ghost.rotateY(rot);ghost.scale.set(w,h,d);ghost.updateMatrix();
  mesh.setMatrixAt(mesh.count,ghost.matrix);mesh.setColorAt(mesh.count++,col);
  if(dapple7.count<dapple7.instanceMatrix.count&&shadow>0){
   ghost.scale.set(w*shadow,1,d*shadow);ghost.position.y=y+.004;
   ghost.updateMatrix();dapple7.setMatrixAt(dapple7.count++,ghost.matrix)
  }
 }
 let r;
 function drifts(x,z,width,amount,red){
  const dir=r()*TAU;
  for(let j=0;j<amount;j++){
   let theta=r()*TAU,a=sqrt(r())*width;
   let u=sin(theta)*a,v=cos(theta)*a*.52,b=(.035+.095*r())*(1+.04*r());
   let index=red&&r()<.65?(r()<.57?10:1):floor(r()*driftPalette.length);
   c.copy(driftPalette[index]).multiplyScalar(.53+r()*.82);
   speck(litter,x+u*cos(dir)+v*sin(dir),z+v*cos(dir)-u*sin(dir),b,.9*b,b*(.51+1.14*r()),r()*TAU,c,.008+r()*.009,2.24)
  }
 }
 for(let tr of groveData){
  if((tr.x-bx*8-4)**2+(tr.z-bz*8-4)**2>27**2)continue;
  r=rng(floor(tr.x*4196+tr.z*4567893));
  for(let j=0;j<27;j++){
   let theta=r()*TAU,a=pow(r(),.72)*(tr.h*5.73+2.92);
   drifts(tr.x+a*sin(theta),tr.z+a*cos(theta),.34+1.83*r(),8+floor(r()*24),tr.j===1)
  }
 }
 for(let i=bx-2;i<=bx+2;i++)for(let k=bz-2;k<=bz+2;k++){
  r=rng(i*281341+k*95913+2188155);
  for(let j=0;j<43;j++){
   let x=(i+r())*8,z=(k+r())*8,d=roadDistance(x,z);
   if(d>6.3&&r()<.54||inCourt(x,z))continue;
   let fringe=d>1.75&&d<3.81;
   if(r()<.114+(fringe?.345:0))drifts(x,z,.4+r()*1.36,fringe?12+24*r():4+r()*4,r()<.36);
   if(d>1.54&&r()<.236)speck(twig7,x,z,.004+r()*.008,.08+.223*r(),.0065,r()*TAU,c.set(0x653f26).multiplyScalar(.43+r()*.61),.013,.0);
   let count=fringe?3+floor(r()*7):1+floor(r()*4);
   for(let n=0;n<count;n++){
    let a=r()*TAU,t=r()*.71,s=(.013+pow(r(),3)*.063)*(fringe?1.21:d<1.5?.55:1);
    c.set(r()<.32?0xa98b6a:0x73695f).multiplyScalar(.46+.92*r());
    speck(shingle,x+t*sin(a),z+t*cos(a),s*1.3,s*(.73+.33*r()),s*(.38+.37*r()),a,c,s*.03,3.16)
   }
  }
 }
 for(let mesh of materials){
  mesh.instanceMatrix.needsUpdate=true;
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}

// Sheet 0: panelled timber hall. 1: roof pans. 2: plaster and infill.
// 3: masonry. Roof and wall colours are independent of the tile variation.
function alleyTextures(){
 const c=canvas(1024),g=c.getContext('2d'),r=rng(3365);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function wash(x,y,w,h,a,b){
  let k=g.createLinearGradient(x,y,x,y+h);k.addColorStop(0,a);k.addColorStop(1,b);rect(x,y,w,h,k)
 }
 for(let f of [0,1]){
  const y=f*512;
  wash(0,y,512,512,'#433735','#e5d7b5');
  for(let i=0;i<4510;i++){
   rect(512*r(),y+482*r(),3+r()*18,1+r()*24,r()<.5?'#46342609':'#e0dac914')
  }
  for(let x of [0,178,325,494]){
   rect(x-1,y,22,512,'#472925');
   for(let j=0;j<22;j++)rect(x+17*r(),y+361*r(),.5+r(),110,'#12090542');
   rect(x+2,y,2,512,'#9c643d71')
  }
  for(let h of [0,63,414,470])rect(0,h+y,512,29,'#38201a');
  rect(0,y+406,512,8,'#af8867');
  if(!f){
   for(let x of [38,352]){
    rect(x-9,113,143,226,'#291817');
    wash(x,126,124,202,'#5c4431','#edc186');
    for(let j=0;j<=13;j++)rect(x+9.4*j,125,4,207,'#34201b');
    for(let j=0;j<6;j++)rect(x,125+38*j,124,6,'#37211c');
    rect(x-12,335,149,15,'#4e2619')
   }
   rect(194,93,136,419,'#1d1511');
   for(let i=0;i<8;i++){
    wash(202+i*15.2,99,14.2,413,'#251410','#5d3725');
    for(let y of [112,146,397,449])rect(202+i*15.2,y,14,12,'#412718')
   }
   rect(257,94,5,418,'#1d1312');
   for(let x of [247,269])rect(x,287,6,13,'#cf9155')
  }
  for(let k=0;k<280;k++)rect(512*r(),y,1+4*r(),230*r(),'#120b0919')
 }
 rect(512,0,512,512,'#251e1c');
 for(let j=0;j<512;j+=32){
  for(let i=512;i<1024;i+=16){
   let l=62+43*r();
   wash(i,j,15.8,30,'rgb('+l+','+(l+2)+','+(l+6)+')','#414249');
   rect(i,j,2,32,'#1916199f');rect(i+3,j,2,31,'#d6d5ca65');
   rect(i,j,15,1.6,'#e3dac16f')
  }
 }
 for(let j=0;j<3200;j++)rect(512+511*r(),482*r(),r()*4,r()*27,'#16141526');
 rect(512,512,512,512,'#302e2d');
 for(let j=0;j<12;j++)for(let i=-1;i<11;i++){
  let x=512+i*51+23*(j%2),y=512+42.67*j,l=floor(60+53*r());
  rect(max(512,x),y,min(49,x+49-512),40,'rgb('+l+','+(l-3)+','+(l-8)+')');
  rect(max(512,x),y,min(49,x+49-512),3,'#d7c7aa3e')
 }
 const image=g.getImageData(0,0,1024,1024),data=image.data;
 for(let k=0;k<data.length;k+=4){
  const d=(r()+r()-1)*24;
  data[k]+=d;data[k+1]+=d;data[k+2]+=d
 }
 g.putImageData(image,0,0);
 return texture(c)
}
function laneHouse(style){
 const p=[],uv=[],colors=[],index=[],tags=[];
 function face(points,slot,tint,shade=1,area=[0,0,1,1],lit=0){
  let start=p.length/3,ink=C(tint);
  for(let j=0;j<4;j++){
   const point=points[j];p.push(...point);
   let u=(slot%2)*.5+.004+.492*area[j===1||j===2?2:0];
   let v=(slot<2?.5:0)+.004+.492*area[j>1?3:1];
   uv.push(u,v);
   let lum=typeof shade==='number'?shade:shade[j];
   colors.push(ink.r*lum,ink.g*lum,ink.b*lum);tags.push(lit)
  }
  index.push(start,start+1,start+2,start,start+2,start+3)
 }
 function block(x,y,z,w,h,d,slot,tint=0xffffff,glow=false,shade=1,top=false){
  let a=x-w,b=x+w,u=z+d,v=z-d,t=y+h;
  face([[a,y,u],[b,y,u],[b,t,u],[a,t,u]],slot,tint,shade,undefined,glow?1:0);
  face([[b,y,v],[a,y,v],[a,t,v],[b,t,v]],glow?2:slot,tint,shade);
  face([[b,y,u],[b,y,v],[b,t,v],[b,t,u]],glow?2:slot,tint,shade);
  face([[a,y,v],[a,y,u],[a,t,u],[a,t,v]],glow?2:slot,tint,shade);
  if(top)face([[a,t,u],[b,t,u],[b,t,v],[a,t,v]],slot,tint)
 }
 function roof(top,w,d,rise,hip){
  let tile=[0xd4d8da,0xe0d6c9,0xc4c8be,0xd6e0e8,0x978a7b,0xc3bbad][style];
  function pt(a,s,t){
   let bend=abs(a)**4,slope=t*.39+.61*t*t;
   return [(w-hip*t)*a,top+rise*slope+bend*(.29-.158*t),d*s*(1-t)]
  }
  for(let side of [-1,1]){
   for(let i=0;i<8;i++){
    let a=i*.25-1,b=a+.25;
    for(let j=0;j<4;j++){
     let t=j*.25;
     face([pt(a,side,t),pt(b,side,t),pt(b,side,t+.25),pt(a,side,t+.25)],1,tile,[.85,.85,1,1],[i/8,t,(i+1)/8,t+.25],-1)
    }
    let x=pt(a,side,0),y=pt(b,side,0),drop=r=>[r[0],r[1]-.158,r[2]];
    face([drop(x),drop(y),y,x],1,0x9d7c54,.9,[0,0,.214,.06]);
    face([drop(y),drop(x),[x[0],x[1]-.12,0],[y[0],y[1]-.12,0]],1,0x61412a,.45)
   }
   for(let end of [-1,1]){
    for(let j=0;j<4;j++){
     let a=pt(end,side,j*.25),b=pt(end,side,(j+1)*.25);
     face([[a[0],a[1],0],a,b,[b[0],b[1],0]],1,tile,.91,[.03,j*.25,.47,(j+1)*.25],-1)
    }
   }
  }
  block(0,top+rise-.055,0,w-hip+.17,.221,.135,1,0xd6c4ad,false,1,true);
  for(let side of [-1,1]){
   // Lifted hip edges cast a thin shadow against the pan tile surface.
   for(let end of [-1,1]){
    const point=(u,v,a)=>{
     let p=pt(end,side,u);
     return [p[0]+v*.134,p[1]+a*.131,p[2]]
    };
    for(let j=0;j<5;j++){
     const l=j/5,r=l+.2;
     face([point(l,-1,0),point(l,0,1),point(r,0,1),point(r,-1,0)],1,0xd6c798,.97,[.31,.26,.39,.42]);
     face([point(l,0,1),point(l,1,0),point(r,1,0),point(r,0,1)],1,0xf3d99b,.97,[.31,.26,.39,.42])
    }
    if(side>0){
     block(end*(w-hip+.092),top+rise+.143,0,.084,.19,.116,1,0xdbc698,false,1,true);
     block(end*(w-hip+.195),top+rise+.289,0,.127,.104,.13,1,0xdabe9a,false,1,true)
    }
   }
   for(let i=0;i<13;i++){
    const x=(i-6)/6.5,p=pt(x,side,0),q=pt(x+.034,side,0);
    face([[p[0],p[1]-.183,p[2]+.016*side],[q[0],q[1]-.183,q[2]+.016*side],
      [q[0],q[1]-.048,q[2]+.016*side],[p[0],p[1]-.048,p[2]+.016*side]],1,0xc9a061,1.05,[.4,.1,.43,.15])
   }
  }
 }
 const tall=style===3||style===5,h=tall?2.95:2.51;
 const plaster=[0xfffcf9,0xe5c796,0xe1d8bf,0xffeac7,0xf2d7ab,0xcfcab9][style];
 block(0,-2.88,0,3.54,3.34,2.53,3,0xe1dad1,false,[.46,.46,.83,.86],true);
 block(0,.455,0,3.36,h+.07,2.35,0,plaster,true,[.59,.64,.53,.43]);
 block(0,.12,2.72,.94,.19,.27,3,0xcebcaa,false,.88,true);
 block(0,.31,2.55,.87,.146,.166,3,0xeddbca,false,.93,true);
 for(let x of [-3.22,3.22]){
  block(x,.45,2.6,.087,h,.09,2,0x773c25,false,.78);
  block(x,h-.02,2.57,.204,.195,.269,2,0x7f5034)
 }
 // Small variations in gable screens and vent height retain the alley width.
 for(let end of [-1,1]){
  const x=3.39*end,z=(style%2?-.51:.52),y=1.218+.137*(style%3);
  block(x,y,z,.057,.876,.672,2,0x523e31,false,.63,true);
  for(let n=-3;n<=3;n++)block(3.473*end,y,z+.19*n,.037,.876,.029,1,0xe1ac72,false,.8);
  block(3.479*end,y-.084,z,.108,.089,.746,1,0xbb9d72,false,.92,true);
  block(3.479*end,y+.86,z,.107,.116,.752,1,0xbb9162,false,1,true);
  for(let q of [-1,1]){
   block(x,.43,q*2.313,.056,h-.013,.065,2,0x733725,false,.81);
   block(q*1.125,.45,-2.391,.073,h-.06,.057,2,0x793929,false,.71)
  }
 }
 if(style!==0){
  let fabric=[0xb86445,0x8d6032,0x405967,0xb4774c,0x9e4425,0x4a747b][style];
  const a=style===1||style===3?1:-1,dx=2.31*a;
  // Cloth sign, bronze weights, framed wood door and the shop's side bench.
  for(let j=0;j<7;j++){
   let y=h+.112-j*.163;
   let pt=(t,u)=>[dx+u+.046*sin(t*.83),y-(t-j)*.163,2.757+.053*sin(t*1.19+u)];
   face([pt(j+1,-.266),pt(j+1,.266),pt(j,.266),pt(j,-.266)],1,j===0||j===6?0xe5bf68:fabric,1.93,[.1,.6,.17,.79])
  }
  block(dx,h+.071,2.769,.384,.061,.037,1,0xd8ac5e,false,1,true);
  for(let i=0;i<3;i++){
   block(-dx+a*(i-.86)*.384,.455,2.539,.174,[.47,.391,.51][i],.152,2,0x98623e,false,.89,true)
  }
  block(-dx,.96,2.517,.757,.079,.19,1,0x936039,false,1,true)
 }
 if(tall){
  roof(3.22,4.11,3.21,1.18,1.09);
  block(0,3.85,0,2.78,2.13,1.85,0,plaster,true,[.78,.78,.58,.54]);
  roof(5.86,3.57,2.66,1.44,1.39)
 }else{
  roof(h+.34,4.14,3.23,style===2?1.87:1.49,style===0||style===4?.21:1.5)
 }
 if(style===1||style===4){
  block(2.39,3.12,-1.09,.22,1.73,.245,3,0xffebd1);
  block(2.39,4.85,-1.09,.28,.136,.287,3,0x9f8e7b,false,1,true)
 }
 let g=geom(p,null,uv,colors);
 g.setIndex(index);g.computeVertexNormals();
 // Faces have their own vertices. Tag the paper windows and ceramic roofs.
 g.setAttribute('finish7',new T.Float32BufferAttribute(tags,1));
 return g
}
function outerWards(){
 const rnd=rng(825663),r=(a,b)=>a+(b-a)*rnd();
 const routes=[...counterRoutes,...freightRoads].flatMap(q=>q.legs);
 for(let band of patrols)for(let j=1;j<band.path.length;j++){
  let [x,z]=band.path[j-1],dx=band.path[j][0]-x,dz=band.path[j][1]-z;
  routes.push({x,z,dx,dz,len:hypot(dx,dz)})
 }
 const models=Array.from({length:6},(_,i)=>laneHouse(i)),wood=alleyTextures();
 const wall=new T.MeshStandardMaterial({map:wood,roughness:.869,vertexColors:true,side:T.DoubleSide});
 wall.onBeforeCompile=s=>{
  s.uniforms.late7=lunar;s.uniforms.wet7=cloudWash;
  s.vertexShader='attribute float finish7;varying vec3 mark7;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec2 base=instanceMatrix[3].xz;
   mark7=vec3(finish7,fract(sin(dot(base,vec2(8.026,3.95)))*3353.),position.y);`);
  s.fragmentShader='uniform float late7,wet7;varying vec3 mark7;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float soot=texture2D(map,.505+.48*fract(vMapUv*vec2(4.71,5.1)+mark7.y)).g;
    float glaze=step(mark7.x,-.5);
    diffuseColor.rgb*=mix(.84,1.29,mark7.y)*(.891+soot*.96)*(1.-glaze*.174*wet7);
    diffuseColor.rgb*=.78+.22*smoothstep(.03,.65,mark7.z);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor-=glaze*(.25+.23*wet7);`).replace('#include <opaque_fragment>',`
    if(mark7.x>.5&&vMapUv.y>.672&&vMapUv.y<.875&&abs(vMapUv.x-.25)>.087){
     outgoingLight+=vec3(1.57,.562,.126)*diffuseColor.r*late7*smoothstep(.16,.62,mark7.y)*4.;
    }
    #include <opaque_fragment>`)
 };
 const bins=new Map(),smoke=[];
 function plot(s,x,z,angle,style,annex=false){
  const w=annex?r(.51,.795):r(.832,1.16),d=annex?r(.56,.739):r(.79,1.07),h=annex?r(.74,.89):r(.84,1.15),swap=angle%2;
  let l=swap?2.79*d:3.58*w,m=swap?3.58*w:2.79*d;
  let rad=hypot(l,m);
  if(roadDistance(x,z)<3.68+rad||abs(x-riverX(z))<24||byRails(x,z))return;
  if(allSites.some(q=>max(abs(q.x-x),abs(q.z-z))<q.r+6.6))return;
  if(routes.some(b=>{
   let a=x-b.x,c=z-b.z,u=clamp((a*b.dx+c*b.dz)/(b.len*b.len));
   return (a-u*b.dx)**2+(c-u*b.dz)**2<(rad+4.2)**2
  }))return;
  // Obstacle list also holds tree trunks. Keep every existing trunk
  // and reserve a walking lane between gables.
  for(let b of obstacles)if(b.active&&abs(b.x-x)<b.w+l+1.73&&abs(b.z-z)<b.d+m+1.73)return;
  let bottom=Infinity,top=-Infinity;
  for(let dx of [-l,0,l])for(let dz of [-m,0,m]){
   let y=ground(x+dx,z+dz);top=max(top,y);bottom=min(bottom,y)
  }
  if(top-bottom>(annex?1.52:2.04)||bottom<1.48)return;
  let y=top-.135;
  let b=obstacle(x,z,l*2,m*2,(style===3||style===5?7.43:4.64)*h+y-bottom,bottom);
  b.court=true;
  const a=angle*PI*.5,key=style+':'+s.id;
  ghost.position.set(x,y,z);ghost.rotation.set(0,a,0);ghost.scale.set(w,h,d);ghost.updateMatrix();
  let plan={x,z,y,angle,style,site:s.id,matrix:ghost.matrix.clone(),collider:b};
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push(plan);precincts.push(plan);
  if((style===1||style===4)&&rnd()<.46)smoke.push(V(2.39,4.91,-1.09).applyMatrix4(plan.matrix))
 }
 for(let s of sites.slice(0,6)){
  const city=s.kind==='city',range=city?10:5;
  for(let j=-range;j<=range;j++)for(let i=-range;i<=range;i++){
   let x=i*9.88+r(-.75,.75),z=j*8.64+r(-.58,.58);
   if(city){
    if(z>32&&abs(x)<44||x*x+z*z>108**2||max(abs(x),abs(z))<43)continue;
    if((abs(i)===7||j===-7)&&rnd()<.72)continue;
    if(rnd()<.078+smooth(79,111,hypot(x,z))*.51)continue
   }else if(abs(x)<29&&z>0||hypot(x,z)>54||rnd()<.32)continue;
   let dir=abs(i)===5&&abs(j)<4?(i>0?3:1):rnd()<.11?floor(rnd()*4):j%2?0:2;
   let style=city&&rnd()<.24?(rnd()<.4?5:3):[0,1,2,4][floor(rnd()*4)];
   plot(s,x+s.x,z+s.z,dir,style)
  }
 }
 // Secondary compounds tucked behind the larger timber halls.
 // Keep the approach to each gate open for the siege reinforcements.
 for(let s of sites.slice(0,6)){
  const city=s.kind==='city',reach=city?102:63;
  for(let j=0;j<(city?714:223);j++){
   let x=r(-reach,reach),z=r(-reach,reach);
   if(hypot(x,z)>reach||max(abs(x),abs(z))<s.r+6.72||z>0&&abs(x)<(city?36:25))continue;
   if(noise((s.x+x)*.036,(s.z+z)*.036)<.283)continue;
   plot(s,s.x+x,s.z+z,floor(4*rnd()),[0,2,4,1][j%4],true)
  }
 }
 for(let batch of bins.values()){
  let inst=new T.InstancedMesh(models[batch[0].style],wall,batch.length);
  batch.forEach((q,i)=>{
   inst.setMatrixAt(i,q.matrix);
   inst.setColorAt(i,C([0xfcf6ec,0xece4d8,0xf3f2ef,0xdedcdb,0xf1e2c6,0xe2e4e3][floor(rnd()*6)]))
  });
  inst.castShadow=inst.receiveShadow=true;inst.name='Outer wards';scene.add(inst)
 }
 chimneySmoke(smoke);

 for(let u of P.mounted?[P]:[P,H]){
  if(!precincts.some(p=>abs(p.x-u.x)<p.collider.w+.91&&abs(p.z-u.z)<p.collider.d+.91))continue;
  settleVisitor(u);
  if(P.mounted){H.x=P.x;H.y=P.y;H.z=P.z}
 }
}
// Legacy saves can contain a place now occupied by a house. Find a nearby
// footing with a clear line for the chase rig and room for the horse's head.
function settleVisitor(u){
 const forward=V(-sin(yaw),0,-cos(yaw)),ride=u===H||P.mounted;
 const open=(x,z,w)=>{
  let a=tiles.get(tileID(x,z));
  return !a||!a.some(o=>o.active&&o.h>.2&&abs(o.x-x)<o.w+w&&abs(o.z-z)<o.d+w)
 };
 let best=-Infinity,at;
 for(let ring=1;ring<=15;ring++){
  let length=ring*.87;
  for(let i=0;i<32;i++){
   let a=TAU*i/32+ring*.027,x=u.x+length*cos(a),z=u.z+length*sin(a);
   if(!open(x,z,ride?1.13:.92)||!open(x+forward.x*1.46,z+forward.z*1.46,.69))continue;
   if(!P.mounted&&dist({x,z},u===H?P:H)<2.2)continue;
   let y=ground(x,z),clear=0;
   for(let k=.35;k<6.63;k+=.35){
    let xx=x-forward.x*k,zz=z-forward.z*k;
    if(!open(xx,zz,.91)||ground(xx,zz)>y+.9)break;
    clear=k
   }
   let value=min(6.2,clear)*2.96-length;
   if(value>best){best=value;at={x,y,z}}
  }
  if(best>=18.352-length)break
 }
 if(at)Object.assign(u,at);else collide(u,.57)
}
function chimneySmoke(places){
 const sheet=new T.PlaneGeometry(1,1),mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{tm:propTime,fumes:{value:volume},dark:lunar,wet:cloudWash},
  vertexShader:`uniform float tm;varying vec2 p;varying float life;varying vec3 v;
   void main(){
    float seed=instanceMatrix[0].x;
    life=fract(seed+tm*.084);
    vec3 origin=instanceMatrix[3].xyz;
    v=origin+vec3(life*life*6.+sin(9.*life+origin.z)*life*.77,life*10.,life*life*2.);
    vec4 eye=viewMatrix*vec4(v,1.);
    p=uv-.5;eye.xy+=position.xy*(.68+life*5.63);
    gl_Position=projectionMatrix*eye;
   }`,
  fragmentShader:`precision highp sampler3D;uniform sampler3D fumes;uniform float tm,dark,wet;
   varying float life;varying vec2 p;varying vec3 v;
   void main(){
    float f=texture(fumes,vec3(p*.047+v.xz*.3,tm*.03)).r;
    float a=(1.-smoothstep(.1,.47,length(p)+f*.058))*smoothstep(.0,.115,life)*(1.-life)*(.17+.43*f);
    a*=1.-smoothstep(90.,265.,distance(cameraPosition,v));
    gl_FragColor=vec4(mix(vec3(.413,.393,.362),vec3(.048,.06,.101),dark),a*.53);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 });
 const columns=new T.InstancedMesh(sheet,mat,places.length*12);
 places.forEach((point,i)=>{
  for(let j=0;j<12;j++)columns.setMatrixAt(i*12+j,new T.Matrix4().makeScale(i*.1417+j/12,1,1).setPosition(point))
 });
 columns.frustumCulled=false;scene.add(columns)
}

// The footpaths and the mottled sward are both sampled in world space.
const green8={value:null},courtyard8=[];
function groundCover8(){
 const n=768,data=new Uint8Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let x=(i+.5)*(1200/n)-600,z=(j+.5)*(1200/n)-600;
  data[j*n+i]=255*clamp(.099+.65*noise(x*.094,z*.094)+.34*noise(x*.27,z*.27)-.129*noise(x*.014,z*.014))
 }
 const field=green8.value=new T.DataTexture(data,n,n,T.RedFormat);
 field.magFilter=T.LinearFilter;field.minFilter=T.LinearMipmapLinearFilter;
 field.generateMipmaps=field.needsUpdate=true;
 // Low plaster returns, facing brick, gate lintels, drying racks and firewood
 // stay inside the existing footprint. The lanes are left open to mounted units.
 const bars=[],tiles8=[],timber=[],r=rng(713904);
 for(let h of precincts){
  let {x,z,angle,style,collider:o}=h,small=h.matrix.elements[5]<.86;
  let a=angle*PI*.5,cs=cos(a),sn=sin(a);
  let w=angle%2?o.d:o.w,d=angle%2?o.w:o.d;
  let doorX=x+sn*d,doorZ=z+cs*d;
  courtyard8.push({x:doorX,z:doorZ,sn,cs,w,d});
  if(small)continue;
  function stick(dx,y,dz,l,t,b,c,wood=false){
   let p=V(x+dx*cs+dz*sn,y,z-dx*sn+dz*cs);
   ghost.position.copy(p);ghost.rotation.set(0,a,0);ghost.scale.set(l,t,b);ghost.updateMatrix();
   (wood?timber:t<.165?tiles8:bars).push([ghost.matrix.clone(),C(c).multiplyScalar(.65+.44*r())])
  }
  const groundH=ground(doorX,doorZ);
  const base=min(h.y,groundH)-.49,side=r()<.5?1:-1;
  for(let k of [-1,1]){
   let ledge=h.y+.59+.21*r();
   if(k!==side&&style%2){
    const u=(1.08+w)*.5,y=h.y+.39;
    for(let f of [-1,1])stick(k*u+(w-1.41)*.43*f,y+.42,d-.088,.079,1.29,.08,0x472c21,true);
    for(let j=0;j<4;j++)stick(k*u,y+.12+j*.266,d-.084,w-1.19,.069,.077,0x7b5031,true);
    for(let j=0;j<6;j++)stick(k*u+.216*(j-2.5),y+.649+.03*sin(j),d-.017,.132,.58,.094,0xac6123,true)
   }else{
    stick(k*(w+1.094)*.5,(base+ledge)*.5,d-.104,w-1.11,ledge-base,.163,0x9b876a);
    stick(k*(w+1.094)*.5,ledge+.061,d-.104,w-1.045,.122,.263,0x473e33);
    for(let u of [1.095,w-.105]){
     stick(k*u,(base+ledge)*.5+.063,d-.098,.203,ledge+.156-base,.188,0x644635);
     stick(k*u,ledge+.187,d-.098,.307,.128,.273,0x483936)
    }
   }
  }
  if(style%3===2){
   stick(0,h.y+2.19,d-.099,2.56,.117,.234,0x673c28,true);
   for(let k of [-1,1])stick(k*1.081,h.y+1.268,d-.095,.125,1.78,.125,0x593327,true)
  }
 }
 for(let group of [bars,tiles8,timber]){
   const m=new T.MeshStandardMaterial({roughness:.893});
   const mesh=new T.InstancedMesh(new T.BoxGeometry(1,1,1),m,group.length);
   group.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)});
   mesh.castShadow=mesh.receiveShadow=true;mesh.name='Courtyard returns';scene.add(mesh)
 }
}


// Small holdings break up the valley floor. A compact lookup keeps new
// furrows, stubble, crop colour and hedges consistent at every distance.
const farmMap={value:null},plots7=[],agriculture=[];
function sowFields(){
 const rnd=rng(28447),r=(a,b)=>lerp(a,b,rnd());
 const n=1200,land=new Uint8Array(n*n*4);
 for(let s of sites.slice(0,6)){
  let low=s.kind==='village',stride=low?13:16;
  for(let j=-9;j<9;j++)for(let i=-9;i<9;i++){
   let mx=i*stride+stride*.5,mz=j*stride+stride*.5,limit=max(abs(mx),abs(mz));
   if(limit<s.r+8||hypot(mx,mz)>145||rnd()<.22||!low&&mz>0&&abs(mx)<17||s.id===0&&abs(mx)<30&&mz>43)continue;
   let x=mx+s.x,z=mz+s.z,w=stride*.5-r(.19,1.33),d=stride*.5-r(.26,3.81),seed=rnd(),style=floor(rnd()*4);
   if(abs(x-riverX(z))<31||max(abs(x),abs(z))>489||byRails(x,z)||roadDistance(x,z)<5.6||ground(x,z)>14)continue;
   let height=ground(x,z),good=true;
   for(let u of [x-w,x,x+w])for(let v of [z-d,z,z+d])if(abs(ground(u,v)-height)>2.4)good=false;
   if(!good)continue;
   // Keep plots clipped to nearby roads and out of woodland and house pads.
   let area=0;
   for(let j=floor(z-d);j<z+d;j++)for(let i=floor(x-w);i<x+w;i++){
    let X=i+.5,Z=j+.5,side=min(w-abs(X-x+(seed-.5)*(Z-z)*.26),d-abs(Z-z+(seed-.45)*(X-x)*.14)),a=roadDistance(X,Z);
    if(side<0||a<3.72||inCourt(X,Z)||byRails(X,Z))continue;
    let cover=(tiles.get(tileID(X,Z))||[]).some(b=>b.active&&b.h>1&&abs(b.x-X)<b.w+1.82&&abs(b.z-Z)<b.d+1.82);
    if(cover)continue;
    let k=((j+600)*n+i+600)*4;
    if(land[k])continue;
    land[k]=255;land[k+1]=[28,103,164,232][style];land[k+2]=255*smooth(1.29,.05,min(side,a-3.61));land[k+3]=93+seed*156;area++
   }
   if(area>18)plots7.push({x,z,w,d,seed,style,area})
  }
 }
 const tex=new T.DataTexture(land,n,n,T.RGBAFormat);
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;farmMap.value=tex;
 const fieldMat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 const p=[],colors=[],nrm=[];
 for(let j=0;j<13;j++){
  let a=r(-.36,.36),b=r(-.18,.18),h=r(.25,.74),l=r(.008,.023),k=r(-.13,.14);
  for(let i=0;i<2;i++){
   for(let [xx,yy,zz,q] of [[-l,0,0,.26],[l,0,0,.32],[k,h,.06,1.1],[-l*.7,h*.63,0,.61],[l*.5,h*.69,0,.94],[k*.67,1.21*h,.018,1.43]]){
    p.push(a+(i?zz:xx),yy,b+(i?xx:zz));colors.push(q,q*(1.16-.14*q),q*.86);nrm.push(.22,.9,.26)
   }
  }
 }
 const gg=geom(p,nrm,null,colors);
 fieldMat.onBeforeCompile=s=>{
  s.uniforms.wind=propTime;
  s.vertexShader='uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 center=instanceMatrix[3].xyz;
   float q=1.-smoothstep(34.,59.,distance(center,cameraPosition));
   transformed.y*=q;
   transformed.x+=sin(2.4*wind+center.z+.43*center.x)*.117*transformed.y;`);
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*.136;
   #include <opaque_fragment>`)
 };
 const fieldCrop=batch(gg,fieldMat,8900,false);agriculture.push(fieldCrop);
 const tonal=[0xad8d47,0xccad57,0x807939,0x908841].map(C);
 let lastX=-999,lastZ=-999;
 return ()=>{
  if(abs(lastX-P.x)<6&&abs(lastZ-P.z)<6)return;
  lastX=P.x;lastZ=P.z;fieldCrop.count=0;
  for(let a of plots7){
   if(abs(a.x-lastX)>72||abs(a.z-lastZ)>72)continue;
   let pick=rng(floor(a.seed*2746154));
   for(let x=-a.w+.41;x<a.w;x+=.682)for(let z=-a.d+.31;z<a.d;z+=.596){
    let u=a.x+x+.12*pick(),v=a.z+z+.128*pick(),k=(floor(v+600)*1200+floor(u+600))*4;
    if(!land[k]||land[k+2]>76)continue;
    let h=(a.style===0?.276:a.style===1?.72:a.style===2?.55:.4)*(.79+.46*pick());
    addTreePart(fieldCrop,u,ground(u,v)-.022,v,.97,h,.96,(pick()-.5)*.49,tonal[a.style])
   }
  }
  fieldCrop.instanceMatrix.needsUpdate=true;if(fieldCrop.instanceColor)fieldCrop.instanceColor.needsUpdate=true
 }
}
function cultivated(x,z){
 const a=farmMap.value?.image.data;
 if(!a)return false;
 let k=(floor(z+600)*1200+floor(x+600))*4;
 return a[k]>190&&a[k+2]<91
}

// Broken stands of firs climb the steep ground beyond the broadleaf forest.
// Each tier of a bough has independent branch, needle and tint parameters.
// A separate set of low bushes gathers along the field banks and river edge.
const thickets=[];
function highWood(){
 const seed=rng(118407),r=(a,b)=>a+(b-a)*seed();
 const sheet=canvas(768,512),g=sheet.getContext('2d');
 function stroke(x,y,u,v,w,c){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
 }
 for(let i=0;i<3;i++){
  let l=i*256;
  g.save();g.beginPath();g.rect(l+2,2,252,508);g.clip();g.translate(l+128,0);
  g.lineCap='round';let tilt=r(-7,7);
  const axis=y=>tilt*y/511+1.36*cos(.052*y);
  for(let j=0;j<51;j++)stroke(axis(j*10+5),j*10+5,axis(j*10+15),j*10+15,.82+j*.156,'#655347');
  for(let j=0;j<108;j++){
   let h=r(13,410),shade=1-.42*h/511,root=axis(h);
   let maxSpread=(i===0?.26:i===1?.5:.33)*(h+7);
   let b=(r(.28,1.22)*min(96,maxSpread))*(j%2?1:-1);
   let sag=r(-.41,.31)*(i===2?1.43:1)+.23;
   let pitch=r(.71,1.38);
   for(let a=0;a<9;a++){
    let u=a/8,px=root+b*u,py=h+sag*u*abs(b)-.17*abs(b)*u*u;
    stroke(root,h,px,py,1.7*(1.05-u),'#625c49');
    for(let q=-1;q<2;q++){
     let v=pitch*r(7,21)*(1.13-u*.42)*min(1,h/86+.24);
     let x=px+v*(q+.41)*Math.sign(b),y=py+v*r(-.19,.93);
     let tint=shade*(r(140,194)+u*55);
     stroke(px,py,x,y,.88,'#706657');
     for(let n=0;n<19;n++){
      let u=r(-.26,1.3),m=lerp(px,x,u),k=lerp(py,y,u);
      let c=tint*r(.72,1.19);
      stroke(m,k,m+v*r(-.45,.46),k+v*r(-.41,.69),r(.42,1.5),'rgb('+c+','+c+','+(c*.947)+')')
     }
    }
   }
  }
  g.restore()
 }
 const spindle=texture(sheet);spindle.anisotropy=1;
 function plantSheet(map,pines){
  let geo=new T.PlaneGeometry(1,1),limit=pines?40000:24800;
  let mat=new T.MeshLambertMaterial({map,alphaTest:pines?.316:.268,side:T.DoubleSide});
  let extra=new T.InstancedBufferAttribute(new Float32Array(limit*2),2);geo.setAttribute('swaySeed',extra);
  mat.onBeforeCompile=s=>{
   s.uniforms.ray7=softRay;s.uniforms.phase=propTime;s.uniforms.dusk7=lunar;s.uniforms.cloud7=cloudWash;
   s.vertexShader='attribute vec2 swaySeed;varying vec3 branch;uniform vec3 ray7;uniform float phase;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    vMapUv=vec2(mix(uv.x,1.-uv.x,swaySeed.y),uv.y);
   `+(pines?'vMapUv.x=(vMapUv.x+swaySeed.x)/3.;':'vMapUv=(vMapUv+vec2(mod(swaySeed.x,2.),floor(swaySeed.x*.5)))*.5;')).replace('#include <project_vertex>',`
    vec3 root=instanceMatrix[3].xyz,dir=cameraPosition-root;
    float reach=length(dir);
    vec3 span=normalize(vec3(dir.z,0.,-dir.x)+vec3(.00001));
    float w=instanceMatrix[0].x,h=instanceMatrix[1].y;
    float lean=sin(root.x*.68+.51*root.z+phase*1.43)*.014;
    float fl=uv.y;
   `+(pines?'fl*=smoothstep(.94,4.15,reach);':'fl*=smoothstep(1.57,4.28,reach);')+`
    vec3 v=root+span*w*(position.x+lean*fl*fl);
    v.y+=fl*h;
    float aerial=abs(dir.y)/max(1.,reach);
    v+=normalize(vec3(-dir.x,.001,-dir.z))*.76*aerial*aerial*h*fl;
    v.y-=aerial*aerial*h*fl*.27;
    branch=vec3(dot(span,ray7)*position.x*1.98,fl,dot(normalize(dir),ray7));
    vec4 mvPosition=viewMatrix*vec4(v,1.);
    gl_Position=projectionMatrix*mvPosition;`);
   s.fragmentShader='varying vec3 branch;uniform float dusk7,cloud7;\n'+s.fragmentShader.replace('#include <map_fragment>',`
    vec4 needle=texture2D(map,vMapUv);
    needle.rgb/=max(.334,needle.a);
    diffuseColor*=needle;`).replace('#include <opaque_fragment>',`
    float q=smoothstep(-.41,.81,branch.x+branch.y*.64+branch.z*.47);
    vec3 key=vec3(.99,.812,.654)*q*(1.-.61*cloud7)+vec3(.227,.236,.225);
    outgoingLight=diffuseColor.rgb*key*(.38+branch.y*.97)*(1.-.71*dusk7);
    #include <opaque_fragment>`);
   if(pines)s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.391,.452,.514)*(.781+.145*branch.y+.124*q),smoothstep(105.,338.,vFogDepth)*.921*(1.-.47*cloud7)*(1.-.59*smoothstep(27.,77.,cameraPosition.y)));`)
  };
  mat.customProgramCacheKey=()=>pines?'high-fir':'sapling';
  let o=batch(geo,mat,limit,false);
  o.receiveShadow=false;o.name=pines?'Ridge firs':'Field banks';
  thickets.push(o);
  return (x,z,w,h,c)=>{
   if(o.count>=limit)return;
   extra.setXY(o.count,floor(seed()*(pines?3:4)),seed()<.5?1:0);
   addTreePart(o,x,ground(x,z)-h*(pines?.128:.084),z,w,h,1,0,c)
  }
 }
 let pine=plantSheet(spindle,true),hedge=plantSheet(leaves,false);
 const firTones=[0x303e2f,0x465136,0x565434,0x343e30,0x354133].map(C);
 const tint=C(0x888888);
 for(let k=0;k<1411;k++){
  let x=r(-584,584),z=r(-584,584),outer=max(abs(x),abs(z))>492;
  if(!outer&&(ground(x,z)<9.7||roadDistance(x,z)<21||abs(x-riverX(z))<29||noise(x*.031,z*.031)<.38))continue;
  let u=r(13,49),angle=r(0,TAU);
  let color=firTones[floor(seed()*firTones.length)];
  for(let j=0;j<(outer?68:38);j++){
   let b=r(-u,u),a=r(-u*.44,u*.44);
   let X=x+cos(angle)*b-sin(angle)*a,Z=z+sin(angle)*b+cos(angle)*a;
   if(max(abs(X),abs(Z))>599||abs(X-riverX(Z))<16||roadDistance(X,Z)<11||byRails(X,Z)||cultivated(X,Z)||inCourt(X,Z))continue;
   if(allSites.some(s=>max(abs(s.x-X),abs(s.z-Z))<s.r+21))continue;
   let h=r(3.66,11.34)*(.66+.75*noise(.067*X,.067*Z));
   tint.copy(color).multiplyScalar(r(.51,1.54));
   pine(X,Z,r(.394,.684)*h,h,tint)
  }
 }
 const hue=[0x758043,0xd3a34f,0x755429,0x989247,0x916b34,0xb07e34].map(C);
 function thicket(x,z,scale){
  if(ground(x,z)<.025||roadDistance(x,z)<3.11||byRails(x,z)||inCourt(x,z)||cultivated(x,z))return;
  let color=hue[floor(seed()*hue.length)];
  for(let i=0;i<4;i++){
   let a=r(-.47,.47)*scale,b=r(-.46,.46)*scale,h=r(.49,1.29)*scale;
   hedge(x+a,z+b,r(1.06,1.71)*h,h,tint.copy(color).multiplyScalar(r(.57,1.31)))
  }
 }
 for(let i=0;i<groveData.length;i++){
  let o=groveData[i];if(seed()>.6)continue;
  thicket(o.x+r(-4.5,4.5),o.z+r(-4.5,4.5),r(.6,2.1))
 }
 for(let a of plots7){
  for(let j=0;j<6;j++){
   if(seed()>.46)continue;
   thicket(a.x+(j%2?1:-1)*a.w,a.z+r(-a.d,a.d),r(.62,1.34))
  }
 }
 for(let i=0;i<1155;i++){
  let z=r(-503,503),x=riverX(z)+(i%2?1:-1)*r(10.82,17.1);
  thicket(x,z,r(.4,1.19))
 }
 for(let [x,z] of [[-4.5,98],[4,95.4],[-13,86],[7.48,89.2],[-6,75],[7,75],[-11,78]])thicket(x,z,1.19)
}

// Foliage and stone use independent random sequences. Keep the landscape
// stream aligned so terrain, encounters and obstacle coordinates stay stable.
for(let i=0;i<173320;i++)random();
function spray(){
 const rnd=rng(64376),r=(a,b)=>lerp(a,b,rnd()),sheet=canvas(1024),g=sheet.getContext('2d');
 // A loose assembly of shoots. Each leaf attaches to a branchlet with a
 // slender petiole. The warm and cool halves meet along its raised midrib.
 function tip(x,y,a,b){
   let w=r(3.6,9),l=r(11,21),v=clamp(b*r(.68,1.19),.31,1);
   g.save();g.translate(x,y);g.rotate(a);
   g.beginPath();g.moveTo(-3,0);g.lineTo(7,0);g.strokeStyle='#79654b';g.lineWidth=.86;g.stroke();
   let shade=r(.73,1.11);
   for(let d of [-1,1]){
    let k=v*(d===1?255:211);
    g.fillStyle='rgb('+k+','+k*shade+','+k*r(.57,1)+')';
    g.beginPath();g.moveTo(3,0);g.quadraticCurveTo(l*.4,d*w*1.38,l+3,0);g.fill()
   }
   if(w>5){
    g.strokeStyle='rgba(255,239,175,.37)';g.lineWidth=.73;
    g.beginPath();g.moveTo(3,0);g.lineTo(.92*l,0);g.stroke()
   }
   g.restore()
 }
 function twig(x,y,a,l,d){
  let q=a+r(-.3,.3),u=x+cos(q)*l,v=y+sin(q)*l;
  g.lineWidth=.45+d*.86;g.strokeStyle=d>1?'#685445':'#917052';
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+cos(a)*.56*l,y+sin(a)*.56*l,u,v);g.stroke();
  if(d){
   let s=rnd()>.5?1:-1;
   for(let k=0;k<3;k++){
    let f=k===2?1:r(.42,.87);
    twig(lerp(x,u,f),lerp(y,v,f),q+(k===2?r(-.15,.15):s*(k===1?1:-1)*r(.38,1.16)),l*r(.52,.79),d-1)
   }
  }else{
   let value=r(.69,1.18)*(1.06-v*.00054);
   for(let k=0;k<8;k++){
    let f=.24+.103*k;
    tip(lerp(x,u,f),lerp(y,v,f),q+r(.29,1.59)*(k%2?1:-1),value)
   }
   tip(u,v,q,value)
  }
 }
 for(let cell=0;cell<4;cell++){
  g.save();g.translate((cell&1)*512,(cell>>1)*512);
  g.beginPath();g.rect(3,3,506,506);g.clip();g.lineCap='round';
  // Leave negative space around each cluster and between adjacent twigs.
  for(let i=0;i<8;i++){
   let f=(i-3.5)/3.5;
   let x=256+f*r(6,29),y=462-abs(f)*r(0,47)-r(0,61);
   g.lineWidth=r(2,5);g.strokeStyle='#56443a';
   g.beginPath();g.moveTo(256,475);g.lineTo(x,y);g.stroke();
   twig(x,y,-PI/2+f*(.86+cell*.072)+r(-.17,.17),(1-.29*abs(f))*r(123,161),3)
  }
  g.restore()
 }
 let map=texture(sheet);map.anisotropy=2;return map
}
const leaves=spray(),groveData=[];
// Folded bark and worn granite. Red and green hold the slopes of a seamless
// height field. The other channels hold pigment and mineral deposits.
function wildSurface(wood){
 const N=512,size=N*N,h=new Float32Array(size),c=new Uint8Array(size*4);
 const at=(x,y)=>(x&511)+((y&511)<<9),rnd=rng(wood?284851:63416);
 function layer(u,v,k,l=k){
  u*=k;v*=l;
  let x=floor(u),y=floor(v),a=fade(u-x),b=fade(v-y);
  let r=(i,j)=>randTable[(i&(k-1))+((j&(l-1))<<8)];
  return lerp(lerp(r(x,y),r(x+1,y),a),lerp(r(x,y+1),r(x+1,y+1),a),b)
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const i=at(x,y),u=x/N,v=y/N,large=layer(u,v,8,wood?4:8);
  let a=u+.044*large+.009*layer(u,v,32,wood?8:32);
  let b=v+.062*layer(u,v,4)+.012*layer(u,v,32);
  let s=layer(a,b,16,wood?4:16),mid=layer(a,b,32,wood?8:32),fine=layer(a,b,64,wood?16:64);
  let grit=layer(a,b,128,wood?32:128),sand=.5*layer(a,b,256,wood?64:256)+.5*rnd();
  let cleft=abs(s+(mid-.5)*.29+(fine-.5)*.12+.05*(grit-.5)-.52);
  let split=(1-smooth(.004,.069,cleft))*smooth(.13,.55,large);
  let lichen=smooth(.565,.72,.44*large+.23*mid+.18*fine+.15*sand);
  let p;
  if(wood){
   let fibre=1-smooth(.03,.15,abs(fine+.21*grit-.59));
   p=.38*s+.29*mid+.22*fine+.23*grit+.21*sand-.17*fibre-.39*split;
   h[i]=p; p=.15+.97*p;
  }else{
   let vein=(1-smooth(0,.043,abs(large+.085*mid+.04*fine-.61)))*smooth(.22,.65,s);
   p=.23*large+.28*s+.19*mid+.16*fine+.2*grit+.32*sand;
   h[i]=p-.29*split+.09*vein;
   p=.02+.94*p-.44*split+.32*vein+.65*(rnd()>.96?rnd():0);
  }
  c[4*i+2]=clamp(p)*255;c[4*i+3]=lichen*255;
 }
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  let i=at(x,y)*4;
  c[i]=255*clamp(.5+(h[at(x-1,y)]-h[at(x+1,y)])*.88);
  c[i+1]=255*clamp(.5+(h[at(x,y-1)]-h[at(x,y+1)])*.88)
 }
 function wrap(bytes){
  let t=new T.DataTexture(bytes,N,N,T.RGBAFormat);
  t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;
  t.generateMipmaps=true;t.needsUpdate=true;t.anisotropy=2;
  return t
 }
 if(!wood)return wrap(c);
 let bark=new Uint8Array(size*4);
 for(let i=0;i<size*4;i+=4){
  let value=c[i+2]*.84+26,moss=c[i+3]/255;
  bark[i]=value*.97;bark[i+1]=value+27*moss;bark[i+2]=value*1.06-9*moss;bark[i+3]=255;
  c[i+2]=238;c[i+3]=255
 }
 return {map:wrap(bark),normalMap:wrap(c),normalScale:new T.Vector2(.94,.84)}
}
const barkM=new T.MeshStandardMaterial({color:0x79604a,roughness:.94,vertexColors:true,...wildSurface(true)});
const leafM=new T.MeshLambertMaterial({map:leaves,alphaTest:.295,side:T.DoubleSide,vertexColors:true});
leafM.onBeforeCompile=s=>{
 s.uniforms.lightRay=softRay;s.uniforms.wind=propTime;s.uniforms.dusk=lunar;s.uniforms.clouded=cloudWash;
 s.vertexShader='attribute vec3 sheaf;varying vec3 litLeaf;uniform vec3 lightRay;uniform float wind;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 spot=(instanceMatrix*vec4(position,1.)).xyz;
 vec3 viewing=cameraPosition-spot;
 vec3 normalCanopy=normalize(mat3(instanceMatrix)*normal);
 float bright=pow(max(0.,dot(-normalize(viewing),lightRay)),3.);
 float tip=fract(uv.y*2.);
 float wave=sin(wind*1.63+spot.x*.73+spot.z*.41)+.37*sin(wind*3.16+spot.y*2.85);
 float sway=wave*(.094*tip+.003*position.y);
 transformed.x+=sway;transformed.y+=.25*sway;transformed.z+=.58*sway;
 float grazing=abs(dot(normalize(viewing),normalize(mat3(instanceMatrix)*sheaf)));
 litLeaf=vec3(smoothstep(1.46,3.85,length(viewing)),(.24+.79*bright)*(.48+.52*dot(lightRay,normalCanopy))*(.5+.5*tip),grazing);`);
 s.fragmentShader='varying vec3 litLeaf;uniform float dusk,clouded;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec4 leafSample=texture2D(map,vMapUv);
 leafSample.rgb/=max(.31,leafSample.a);
 diffuseColor*=leafSample;
 `).replace('#include <alphatest_fragment>', `
 diffuseColor.a*=litLeaf.x*smoothstep(.105,.48,litLeaf.z);
 #include <alphatest_fragment>`).replace('#include <opaque_fragment>',`
 float rim=litLeaf.y*(1.-.78*clouded);
 outgoingLight+=diffuseColor.rgb*mix(vec3(.061)+vec3(1.21,1.23,.94)*rim,vec3(.008),dusk);
 #include <opaque_fragment>`)
};
function batch(geo,mat,n,cast=true){
 let o=new T.InstancedMesh(geo,mat,n);scene.add(o);o.castShadow=cast;o.receiveShadow=true;o.count=0;o.frustumCulled=false;
 o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o
}
function geom(pos,nor,uv,col){
 let g=new T.BufferGeometry();for(let [key,arr,stride] of [['position',pos,3],['normal',nor,3],['uv',uv,2],['color',col,3]])if(arr)g.setAttribute(key,new T.Float32BufferAttribute(arr,stride));
 if(!nor)g.computeVertexNormals();return g
}
const species=[];
for(let i=0;i<3597;i++)random();
for(let j=0;j<4;j++){
 const rnd=rng(38215+j*4731),r=(a,b)=>lerp(a,b,rnd());
 const p=[],c=[],buv=[],wood=[],wn=[],q=[],n=[],v=[],f=[],sheet=[];
 const sheaf=[],skeleton=[],silhouette=[],secondary=rng(758323+j),small=(a,b)=>lerp(a,b,secondary());
 const ray=(theta,reach,rise)=>V(sin(theta)*reach,rise,cos(theta)*reach);
 const h=[7.7,8.6,6.4,10][j],spread=[1.05,.94,1.11,.69][j];
 // Parallel-transport a ribbed cross-section along the leader and each limb.
 // Adjacent segments share their vertices and bark grain, even at the roots.
 function woodRun(path,radii,sides,flute=.14){
  skeleton.push([path,radii]);
  let angle=rnd()*TAU,wx=ray(angle,1,0),tile=max(.32,radii[0]*2.8);
  let u0=rnd(),v0=rnd(),length=0;
  for(let m=0;m<path.length;m++){
   let origin=path[m],axis=path[min(m+1,path.length-1)].clone().sub(path[max(m-1,0)]).normalize();
   if(m>0)length+=origin.distanceTo(path[m-1]);
   wx.addScaledVector(axis,-wx.dot(axis)).normalize();
   let wz=wx.clone().cross(axis),base=p.length/3;
   for(let i=0;i<=sides;i++){
    let a=TAU*i/sides,twist=angle+length*.62;
    let k=1+flute*(.61*sin(5*a+twist)+.54*cos(3*a+twist*1.42)+.37*sin(2*a+.33*m));
    let radial=wx.clone().multiplyScalar(cos(a)).addScaledVector(wz,sin(a));
    let xyz=origin.clone().addScaledVector(radial,k*radii[m]);
    let norm=radial.clone().addScaledVector(axis,m===0?.13:.043).normalize();
    let value=(.43+.57*smooth(-.22,.62,xyz.y))*(.89+.14*sin(a*3.+twist))*(k*.91+.19);
    value*=1-.17*smooth(h*.31,h*.7,xyz.y);
    p.push(xyz.x,xyz.y,xyz.z);wn.push(norm.x,norm.y,norm.z);c.push(value,value,value);
    buv.push(u0+(sides>8?2:1)*i/sides,v0+length/(tile+.76));
    if(m&&i){
     let z=base+i,x=z-sides-1;
     wood.push(x-1,z-1,z,x-1,z,x)
    }
   }
  }
 }
 function tuft(origin,theta,pitch,width,reach,hue=1,pick=r){
  let r=pick;
  const cell=floor(r(0,4)),start=q.length/3;
  let side=ray(theta+PI*.5,1,0),out=ray(theta,cos(pitch),sin(pitch));
  let up=ray(theta,-sin(pitch),cos(pitch)),twist=r(-.61,.61);
  silhouette.push([origin,origin.clone().addScaledVector(out,reach),width,cell]);
  let light=r(.84,1.31),fold=r(.19,.54),lift=r(-.19,.26),curl=r(-.23,.17);
  let crownAxis=up.clone().addScaledVector(side,-twist).addScaledVector(out,-curl).normalize();
  for(let y=0;y<=2;y++)for(let x=0;x<=2;x++){
   sheaf.push(crownAxis.x,crownAxis.y,crownAxis.z);
   let X=x*.5-.5,Y=y*.5;
   let point=origin.clone().addScaledVector(side,(X*(.84+Y*.3)+Y*Y*lift)*width)
    .addScaledVector(out,reach*(Y-.074)).addScaledVector(up,width*(twist*X+curl*Y*Y-fold*X*X));
   let t=light*(.48+.66*Y+.18*X)*(.77+.23*smooth(.58,3.13,hypot(point.x,point.z)));
   let norm=V(point.x*.15+.47*side.x*X,.46+Y*.6+X*twist,point.z*.15+.47*side.z*X).normalize();
   q.push(point.x,point.y,point.z);n.push(norm.x,norm.y,norm.z);
   v.push(((cell&1)+.012+.976*(X+.5))*.5,((cell>>1)+.012+.976*Y)*.5);
   f.push(t*1.045,t*hue*(.96+.13*Y),t*hue);
   if(x&&y){
    let z=start+y*3+x;
    sheet.push(z-4,z-3,z,z-4,z,z-1)
   }
  }
 }
 let direction=rnd()*TAU,lean=ray(direction,r(.48,1.23),0);
 function centre(e){
  let u=clamp(e);
  return V(lean.x*u*u+.22*sin(u*10)*smooth(0,.24,u),e*h,lean.z*u*u+.32*(cos(u*9)-1)*smooth(0,.55,u))
 }
 let steps=[-.16,0,.028,.081,.15,.23,.31,.39,.46,.52,.59,.67,.73,.8,.86,.92,1];
 let leader=steps.map(centre);
 woodRun(leader,steps.map(e=>(.034+.267*(1-e)+.267*(1-smooth(0,.06,e)))*[1,.94,1.12,.9][j]),14,.115);
 for(let i=0;i<7;i++){
  let a=i*TAU/7+r(-.23,.23),l=r(.69,1.62),turn=r(-.54,.54);
  woodRun([ray(a,.11,.58),ray(a,.33,.21),ray(a+turn*.53,l*.57,.072),ray(a+turn,l*.92,-.096),ray(a+turn,l,-1.19)],[.139,.162,.12,.062,.011],5,.16)
 }
 for(let i=5;i<leader.length;i++){
  let root=leader[i],e=steps[i],a=i*2.399+r(-.31,.31);
  let reach=(j===3?3.74*(1.22-e):3.6*(1.41-e))*spread*r(.81,1.18);
  let rise=(j===3?r(.26,.98):r(.59,1.87))*(1.3-e*.33),turn=r(-.35,.35);
  let b=root.clone().add(ray(a,reach*.22,rise*.36));
  let m=root.clone().add(ray(a+turn*.46,reach*.53,rise*.53));
  let k=root.clone().add(ray(a+turn*.41,reach*.79,rise*.64));
  let end=root.clone().add(ray(a+turn,reach,rise)),rw=(1.33-e)*.16;
  woodRun([root,b,m,k,end],[rw,rw*.83,rw*.57,rw*.33,.018],6);
  let size=j===3?1.74:2.08,base=r(.78,1.16);
  // Each fork ends in a pair of divergent sprays, the centre is left open.
  for(let l=0;l<4;l++){
   let joint=[b,m,k,end][l],sign=l%2===0?1:-1;
   let d=a+turn+(l===3?r(-.14,.21):sign*r(.72,1.54));
   let gap=r(.45,.91)*spread;
   let tip=joint.clone().add(ray(d,gap,r(.14,.61)));
   let knuckle=joint.clone().add(ray(d+sign*.24,gap*.67,r(.025,.33)));
   woodRun([joint,knuckle,tip],[.062-l*.012,.029-l*.005,.006],4,.09);
   let w=size*r(.87,1.29),pitch=r(-.07,.65)+e*.2;
   let hue=j===1?r(.61,1.52):r(.85,1.21);
   tuft(tip,d-.47,pitch,w,w*r(.76,1.02),hue);
   tuft(knuckle,d+.52,pitch+r(.09,.81),w*1.18,w*r(.78,1.13),base);
   if(l<2)tuft(joint,d+sign*1.11,r(.47,1.33),w*1.16,w*.94,hue);
   tuft(tip,d+1.13,small(.27,1.18),w*.82,w*.68,hue,small);
   if(l>1)tuft(knuckle,d-1.27,small(-.17,.86),w*.81,w*.73,base,small);
  }
 }
 let stem=geom(p,wn,buv,c),crown=geom(q,n,v,f);stem.setIndex(wood);crown.setIndex(sheet);
 crown.setAttribute('sheaf',new T.Float32BufferAttribute(sheaf,3));
 species.push({skeleton,silhouette,trunk:batch(stem,barkM,520),crown:batch(crown,leafM,520)})
}
// Project each grown tree into two distant views. Keeping the real branch
// layout avoids the round solid silhouettes of generic crossed billboards.
function copseCard(){
 const c=canvas(1024,512),g=c.getContext('2d'),k=256/14;
 for(let j=0;j<4;j++)for(let row=0;row<2;row++){
  const project=p=>[128+(row?p.z:p.x)*k,248-p.y*k];
  let tree=species[j];
  g.save();g.translate(j*256,row*256);g.beginPath();g.rect(2,2,252,252);g.clip();
  g.lineCap='round';g.strokeStyle='#594942';
  for(let [path,radii] of tree.skeleton)for(let i=0;i<path.length-1;i++){
   let [x,y]=project(path[i]),[u,v]=project(path[i+1]);if(y>211)continue;
   g.lineWidth=max(.62,(radii[i]+radii[i+1])*k);g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  for(let [root,tip,w,cell] of tree.silhouette){
   let [x,y]=project(root),[u,v]=project(tip),height=hypot(u-x,v-y)*1.1;
   if(height<12)continue;
   g.save();g.translate(x,y);g.rotate(atan2(u-x,y-v));
   g.drawImage(leaves.image,(cell&1)*512,(cell>>1)*512,512,512,-w*k*.48,-height,w*k*.96,height*1.08);
   g.restore()
  }
  g.globalCompositeOperation='source-atop';
  let tint=g.createLinearGradient(128,48,128,215);
  tint.addColorStop(0,'rgba(245,236,204,.18)');tint.addColorStop(1,'rgba(42,37,28,.34)');
  g.fillStyle=tint;g.fillRect(0,0,256,256);g.restore()
 }
 let map=texture(c);map.anisotropy=1;return map
}
const distantCrown=batch(new T.PlaneGeometry(1,1),new T.MeshLambertMaterial({map:copseCard(),alphaTest:.245,side:T.DoubleSide}),6500,false);
for(let tree of species){tree.skeleton=null;tree.silhouette=null}
const farLeaf=new T.InstancedBufferAttribute(new Float32Array(6500*3),3);
distantCrown.geometry.setAttribute('speciesTile',farLeaf);
distantCrown.material.onBeforeCompile=s=>{
 s.uniforms.dusk=lunar;s.uniforms.sun7=softRay;
 s.vertexShader='varying vec3 canopyLight;attribute vec3 speciesTile;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
 vMapUv=(speciesTile.xy+vec2(mix(uv.x,1.-uv.x,speciesTile.z),uv.y))*vec2(.25,.5);`).replace('#include <project_vertex>',`
 vec3 eye=cameraPosition-instanceMatrix[3].xyz;
 vec3 across=normalize(vec3(eye.z,0.,-eye.x));
 vec3 origin=instanceMatrix[3].xyz+instanceMatrix[0].x*transformed.x*across;
 vec3 upAxis=normalize(cross(normalize(eye),across));
 origin+=instanceMatrix[1].y*transformed.y*normalize(mix(vec3(0.,1.,0.),upAxis,.85*smoothstep(.17,.72,abs(eye.y)/max(1.,length(eye)))));
 vec3 dir=normalize(eye);
 vec2 disk=vec2(transformed.x,transformed.y-.095)*2.175;
 canopyLight=across*disk.x+vec3(0.,disk.y+.21,0.)+dir*sqrt(max(.01,1.-dot(disk,disk)));
 vec4 mvPosition=viewMatrix*vec4(origin,1.);
 gl_Position=projectionMatrix*mvPosition;`);
 s.fragmentShader='varying vec3 canopyLight;uniform vec3 sun7;uniform float dusk;\n'+s.fragmentShader.replace('#include <map_fragment>',`
 vec4 sampleLeaf=texture2D(map,vMapUv);
 diffuseColor*=vec4(sampleLeaf.rgb/max(.32,sampleLeaf.a),sampleLeaf.a);`)
 .replace('#include <opaque_fragment>',`float key7=dot(normalize(canopyLight),sun7);
 float edge7=smoothstep(-.32,.71,key7);
 vec3 cardLight=mix(vec3(.14,.185,.214),vec3(1.17,.976,.73),edge7)*(.54+.55*smoothstep(-.18,.97,canopyLight.y));
 outgoingLight=mix(diffuseColor.rgb*cardLight,outgoingLight,dusk*.92+.08);
 #include <opaque_fragment>`)
};
const distantTrunk=batch(new T.CylinderGeometry(.12,.3,1,4),basic(0x453e34),6500,false);
// Round the broad beds but leave sharp fractures in the cap. Shared vertices
// smooth away the triangular faces while preserving the chipped silhouette.
function weatheredRock(){
 const ico=new T.IcosahedronGeometry(1,4),raw=ico.attributes.position;
 const p=[],col=[],idx=[],lookup=new Map();
 for(let i=0;i<raw.count;i++){
  let x=raw.getX(i),y=raw.getY(i),z=raw.getZ(i);
  let id=Math.round(x*100)*1e6+Math.round(y*100)*1000+Math.round(z*100);
  if(lookup.has(id)){idx.push(lookup.get(id));continue}
  lookup.set(id,p.length/3);idx.push(p.length/3);
  let f=pow(pow(abs(x),3.1)+pow(abs(y),3.1)+pow(abs(z),3.1),-.32);
  let m=noise(x*2.15-y*.67+75,z*1.6+y);
  let q=noise(x*6.4+y+12,z*7.3-y*4);
  let r=f*(.853+.127*m+.104*q);
  let seam=abs(x-.19*y+.33*z-.12+.094*(m-.5));
  let cut=(1-smooth(.012,.118,seam));
  let rise=min(y*r+.15*(m-.4),.944+.19*x-.22*z,.94-.36*x+.28*z,1.17-.63*z+.19*x);
  rise+=q*.057-cut*.095;
  let t=.75+.27*m+.13*q-.2*cut;
  p.push(x*r-.11*y,rise,z*r+.064*x);
  col.push(t,t,t)
 }
 let geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
 geo.setIndex(idx);geo.computeVertexNormals();ico.dispose();return geo
}
const rockGeo=weatheredRock(),rockPos=rockGeo.attributes.position;
const screeM=new T.MeshStandardMaterial({color:0x96928b,vertexColors:true,roughness:.89}),granite=wildSurface(false);
screeM.onBeforeCompile=s=>{
 s.uniforms.granite={value:granite};s.uniforms.dampStone=cloudWash;
 s.vertexShader='varying vec3 stoneAt,rockN; varying float above;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 stoneAt=(instanceMatrix*vec4(position,1.)).xyz;
 mat3 m=mat3(instanceMatrix);
 rockN=normalize(m*(normal/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]))));
 above=position.y;`);
 s.fragmentShader='varying vec3 stoneAt,rockN; varying float above; uniform sampler2D granite; uniform float dampStone;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 cliff=normalize(rockN);
 vec3 tri=cliff*cliff;tri*=sqrt(tri);tri/=max(.0001,tri.x+tri.y+tri.z);
 vec3 p=stoneAt*vec3(.79,1.04,.79);
 vec4 yz=texture2D(granite,p.zy);
 vec4 xz=texture2D(granite,p.xz);
 vec4 xy=texture2D(granite,p.xy);
 vec4 sampleRock=yz*tri.x+xz*tri.y+xy*tri.z;
 vec3 d=p*3.8;
 vec4 dust=texture2D(granite,d.zy)*tri.x+texture2D(granite,d.xz)*tri.y+texture2D(granite,d.xy)*tri.z;
 vec3 e=p*.53;
 vec4 veins=texture2D(granite,e.zx)*tri.y+texture2D(granite,e.yx)*tri.z+texture2D(granite,e.yz)*tri.x;
 float stratum=sin(p.y*26.+p.z*11.+2.3*veins.b+4.6*sampleRock.b);
 float seam=smoothstep(.91,1.,stratum)*smoothstep(.4,.8,veins.b);
 float soil=smoothstep(-.2,.36,above+.22*(sampleRock.b-.5));
 float exposure=.39+.61*soil;
 float grit=.58*sampleRock.b+.22*veins.b+.2*dust.b;
 vec3 stone=mix(vec3(.84,.84,.86),vec3(1.21,1.06,.88),smoothstep(.28,.87,veins.b));
 stone*=mix(.41,1.28,grit)*(.38+.93*sampleRock.b)*(.47+.82*dust.b)*(1.-.31*seam);
 float moss=smoothstep(.52,.86,.48*sampleRock.a+.33*veins.a+.29*dust.a+.15*max(0.,cliff.y)+.19*grit);
 stone=mix(stone,vec3(.54,.63,.21)*(.31+grit),moss*.91);
 diffuseColor.rgb*=stone*exposure*(1.-.29*dampStone);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 vec3 ridges=tri.x*vec3(0.,yz.g-.5,yz.r-.5)+tri.y*vec3(xz.r-.5,0.,xz.g-.5)+tri.z*vec3(xy.r-.5,xy.g-.5,0.);
 ridges+=vec3(dust.r-.5,.19*(dust.g-.5),dust.g-.5)*.41;
 ridges-=cliff*dot(cliff,ridges);
 normal=normalize(normal+mat3(viewMatrix)*ridges*.99);
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor-=.27*dampStone;')
};
const stones=batch(rockGeo,screeM,2400);
const chipsGeo=new T.IcosahedronGeometry(1,1);
chipsGeo.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(chipsGeo.attributes.position.count*3).fill(.76),3));
const rockChips=batch(chipsGeo,screeM,840,false);
const autumn=[0xcf903b,0xad4325,0x929449,0x4f603d];
function plant(x,z,j,h){
 let y=ground(x,z),s=roll(.75,1.19);
 groveData.push({x,z,y,j,h,a:roll(0,TAU),col:C(autumn[j]).lerp(C([0xe7bf56,0xb85c20,0x6b813d,0x697248][j]),.47*noise(x*.071,z*.124)).multiplyScalar(s)});
 if(byRails(x,z)){groveData.pop();return}
 obstacle(x,z,h*.54,h*.54,6*h,y)
}
for(let i=0;i<9850;i++){
 let x=roll(-550,550),z=roll(-550,550);
 if(noise(x*.02,z*.02)<.5||abs(x-riverX(z))<14||roadDistance(x,z)<6||allSites.some(a=>max(abs(a.x-x),abs(a.z-z))<a.r+6)||abs(x)<22&&z>-10&&z<115)continue;
 let j=floor(clamp(noise(x*.013+8,z*.013)*3.4+roll(-.87,.88),0,3.95));
 plant(x,z,j,roll(.55,1.45))
}
for(let [x,z,j,h] of [[-7.8,94,1,1.07],[8.2,95,0,1.16],[-10,83,0,1.31],[13,82,2,1],[8.3,76,1,.85],[-9,72,2,.88],[-18,59,1,1],[16,49,0,1.42],[-22,34,0,1.5],[21,20,1,1.13],[-11,4,3,1.08],[14,-3,3,1.19]])plant(x,z,j,h);
let rockData=[];
for(let i=0;i<2900;i++){
 let x=roll(-520,520),z=roll(-520,520),d=roadDistance(x,z);
 if(d<4.1||allSites.some(a=>max(abs(a.x-x),abs(a.z-z))<a.r+1))continue;
 let r=roll(.14,1.12)*smooth(3,14,d);
 rockData.push({x,z,y:ground(x,z),r,a:roll(0,TAU),col:C(0xffffff).multiplyScalar(roll(.44,.96))});
 if(byRails(x,z)){rockData.pop();continue}
 if(r>.68)obstacle(x,z,1.66*r,1.43*r,r*.8)
}
function addTreePart(o,x,y,z,w,h,d,a,c){
 if(o.count>=o.instanceMatrix.count)return;
 ghost.position.set(x,y,z);ghost.rotation.set(0,a,0);ghost.scale.set(w,h,d);ghost.updateMatrix();o.setMatrixAt(o.count,ghost.matrix);if(c)o.setColorAt(o.count,c);o.count++
}
const bushes=[...species.flatMap(s=>[s.trunk,s.crown]),distantCrown,distantTrunk,stones,rockChips];
const treeFrustum=new T.Frustum(),treeMatrix=new T.Matrix4(),treeBounds=new T.Sphere();
let lastForest={x:999,z:999,angle:0,pitch:0,eye:V(),light:V(),all:false};
function trees(all=false,anchor=P){
 cameraPatch.value.set(anchor.x,anchor.z);
 // Include a guard band for steering between updates. Retain trees that
 // can project into the directional shadow atlas, even beyond the eye view.
 let a=yaw+duelAngle,h=pitch+crowdPitch,sunDir=sunlight.value;
 if(lastForest.all===all&&dist(lastForest,P)<4.6&&(all||(
  camera.position.distanceToSquared(lastForest.eye)<18&&abs(angle(a-lastForest.angle))<.118&&
  abs(h-lastForest.pitch)<.098&&sunDir.distanceToSquared(lastForest.light)<.0025&&
  lastForest.aspect===camera.aspect&&abs(camera.fov-lastForest.fov)<2.5)))return;
 lastForest.x=P.x;lastForest.z=P.z;lastForest.angle=a;lastForest.pitch=h;lastForest.all=all;
 lastForest.light.copy(sunDir);lastForest.eye.copy(camera.position);lastForest.aspect=camera.aspect;lastForest.fov=camera.fov;
 treeFrustum.setFromProjectionMatrix(treeMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 for(let mesh of bushes)mesh.count=0;
 for(let o of groveData){
 let {x,z,y,j,h,a,col}=o,r=(x-anchor.x)**2+(z-anchor.z)**2;
 if(r>(anchor===P?330*330:492*492))continue;
 if(!all&&r>34*34){
  treeBounds.center.set(x,y+5*h,z);treeBounds.radius=13*h+6+sqrt(r)*.209;
  let ax=x-P.x,az=z-P.z,u=ax*sunDir.z-az*sunDir.x;
  let withinAtlas=r<(62+5*h)**2&&(ax*sunDir.x+az*sunDir.z>0||r<48*48)&&abs(u)<48+6*h;
  if(!withinAtlas&&!treeFrustum.intersectsSphere(treeBounds))continue
 }
 let scale=h*(.94+.12*noise(x*.43,z*.23));
 if(r<(64+18*h)**2){
 const layer=r<19*19?species[j].screen:species[j];
 addTreePart(layer.trunk,x,y,z,h,scale,h,a);
 addTreePart(layer.crown,x,y,z,h,scale,h,a,col)
 }
 if(r>(64+18*h-29)**2){
 let tall=[7.7,8.6,6.4,10][j]*scale;
 addTreePart(distantTrunk,x,y+tall*.28,z,h,tall*.6,h,a);
 farLeaf.setXYZ(distantCrown.count,j,abs(cos(a))>.707?1:0,sin(a)<0?1:0);
 addTreePart(distantCrown,x,y+6.56*scale,z,14*h,14*scale,1,0,col)
 }
 }
 for(let {x,y,z,r,a,col} of rockData){
  let d=(x-P.x)**2+(z-P.z)**2;
  if(d>145**2)continue;
  addTreePart(stones,x,y,z,r*1.23,r*.75,r,a,col);
  if(d>54**2||r<.52)continue;
  let rnd=rng(floor(x*682377+z*328634));
  for(let i=0;i<13;i++){
   let theta=a+i*2.4,dist=r*(1.03+rnd()*.49);
   let u=x+sin(theta)*dist,v=z+cos(theta)*dist,k=r*(.057+.2*rnd()**2);
   addTreePart(rockChips,u,ground(u,v)-k*.1,v,k*1.37,k*.7,k,theta,col)
  }
 }
 farLeaf.needsUpdate=true;
 for(let mesh of bushes){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}
}
// Instanced meadows. The near field refreshes a single strip as the player moves.
const pressGrass={value:V()};
function meadow(){
 const rnd=rng(89133),r=(a,b)=>lerp(a,b,rnd());
 const p=[],n=[],color=[],indices=[];
 // Two tussocks grow from each root. The longest blades curl above shorter
 // shoots, whose broad bases shade the soil between them.
 for(let i=0;i<16;i++){
  let a=i*2.39+r(-.45,.45),cx=i<10?-.107:.16,cz=i<10?-.082:.107;
  let gap=r(.009,.142),x=cx+cos(a)*gap,z=cz+sin(a)*gap;
  let w=r(.0061,.0162),lean=r(.072,.39),h=r(.15,.506)*(i<10?1:.78)*(1.14-gap*2.2);
  let lum=r(.72,1.21),pitch=r(-.52,.54),levels=i<5?3:2,drift=r(-.13,.19);
  let flip=r(-1,1),dry=r(.6,1.12);
  for(let j=0;j<=levels;j++){
   let e=j/levels,v=e*lean*(.36+.66*e),base=p.length/3;
   let width=w*(1-.72*e)*(j===0?.52:1);
   let mid=a+pitch*e;
   for(let side of (j===levels?[0]:[-1,1])){
    let u=side*width;
    let y=h*e+sin(PI*e)*drift*.51;
    p.push(x+cos(a)*v-sin(mid)*u,y,z+sin(a)*v+cos(mid)*u);
    n.push(.42*cos(mid)+flip*.27,.84,.42*sin(mid)+flip*.27);
    let b=lum*(.338+.739*e)*(1-.13*side);
    color.push(b*(.69+dry*.36),b*(1.15-dry*.18),b*(.73+.41*e))
   }
   if(j===0)continue;
   if(j===levels)indices.push(base-2,base-1,base);
   else indices.push(base-2,base-1,base+1,base-2,base+1,base)
  }
 }
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.uniforms.field8=green8;s.uniforms.wind=propTime;s.uniforms.riderPos=pressGrass;s.uniforms.dusk=lunar;s.uniforms.sunDir=softRay;s.uniforms.clouded=cloudWash;
 s.vertexShader='uniform sampler2D field8;uniform vec3 riderPos,sunDir;uniform float wind; varying float sparkle;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 pos=instanceMatrix[3].xyz;
 float seed8=texture2D(field8,pos.xz/1200.+.5).r;
 float tuft=sin(pos.x*4.721+pos.z*13.7);
 float thick=smoothstep(.218,.774,seed8+tuft*.071);
 transformed.y*=.52+.729*thick;
 transformed.xz*=.88+.22*tuft+.136*thick;
 transformed.z+=position.y*position.y*(.96*tuft-.31);
 float sw=sin(wind*2.21-pos.x*.51+pos.z*.54)+.34*sin(wind*4.2+pos.x*3.);
 transformed.x+=sw*position.y*position.y*.31;
 transformed.z+=.12*position.y*sw;
 vec2 rel=pos.xz-riderPos.xz;float trample=1.-smoothstep(.28,1.32,length(rel));
 transformed.xz+=rel*trample*position.y;
 vec3 ray=pos-cameraPosition;
 float depth=length(ray);
 float visible=smoothstep(1.12,2.6,depth)*(1.-smoothstep(27.+tuft*6.,47.+tuft,depth));
 transformed.y*=(1.-.79*trample)*visible;transformed.y-=.28*(1.-visible);
 float sunAngle=max(0.,dot(sunDir,ray/max(depth,.001)));
 sparkle=sunAngle*sunAngle*position.y*(.77+sw*.13);
 `);
 s.fragmentShader='uniform float dusk,clouded; varying float sparkle;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 silk=vec3(.219,.195,.152)+vec3(.98,.83,.41)*sparkle*(1.-clouded);
 outgoingLight+=diffuseColor.rgb*mix(silk,vec3(.01),dusk);
 outgoingLight=mix(outgoingLight,vec3(.123,.102,.049)*(1.-.91*dusk),.132);
 #include <opaque_fragment>`)
 };
 let geo=geom(p,n,null,color);geo.setIndex(indices);
 return {geo,mat:m}
}
for(let i=0;i<70;i++)random();
const blades=meadow(),patches=[];
for(let i=0;i<100;i++)patches.push(batch(blades.geo,blades.mat,360,false));
let lastPatch='';
// Seed heads share the same clearance as the lower sward. The patch can
// still cast a shadow outside the eye camera.
function fadeNearShoots(){
 if(typeof growth==='undefined')return;
 for(const layer of growth){
  let material=layer.material,before=material.onBeforeCompile;
  material.onBeforeCompile=s=>{
   before(s);
   s.vertexShader=s.vertexShader.replace('transformed.y*=1.-smoothstep(44.,65.,distance(root,cameraPosition));',`
    float atEye=smoothstep(1.21,2.74,distance(root,cameraPosition));
    transformed.y*=atEye*(1.-smoothstep(44.,65.,distance(root,cameraPosition)));
    transformed.y-=.38*(1.-atEye);`)
  }
 }
}
function grass(){
 if(!lastPatch)fadeNearShoots();
 pressGrass.value.set(P.x,P.y,P.z);
 let tx=floor(P.x/10),tz=floor(P.z/10);
 if(tx+'_'+tz===lastPatch)return;lastPatch=tx+'_'+tz;
 for(let ix=tx-5;ix<tx+5;ix++)for(let iz=tz-5;iz<tz+5;iz++){
 let mesh=patches[(ix+100)%10+(iz+100)%10*10];
 if(mesh.userData.ix===ix&&mesh.userData.iz===iz)continue;
 mesh.userData={ix,iz};mesh.count=0;mesh.frustumCulled=true;mesh.boundingSphere=new T.Sphere(V(ix*10+5,ground(ix*10+5,iz*10+5),iz*10+5),13);let rnd=rng(ix*75345+iz*911);
 for(let u=0;u<355;u++){
 let x=(ix+rnd())*10,z=(iz+rnd())*10,y=ground(x,z);
 if(y<.06||atBridge(x,z)||sites.some(a=>max(abs(a.x-x),abs(a.z-z))<a.r))continue;
 let d=byRails(x,z)?min(abs(x-laneX),roadDistance(x,z)):roadDistance(x,z),l=clamp((d-2.16+rnd()*.68)*.52);
 if(l<.035||inCourt(x,z)||cultivated(x,z))continue;
 let m=noise(x*.32,z*.32),h=(.476+1.14*m+rnd()*.51)*l;
 let col=C(0x516730).lerp(C(0xdbb96c),clamp(noise(x*.084,z*.084)*1.26+m*.47-.32));
 if(u%19===0)col.set(0xfad483);
 addTreePart(mesh,x,y-.038,z,h,h,h,rnd()*TAU,col.multiplyScalar(.76+rnd()*.43))
 }
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
}
function groves(){trees();grass();undergrowth()}

// A grass seed head, low flowering shrubs and a broad leaf foreground layer.
// Each geometry grows from a common stem, creating a complete plant per instance.
function freshGrowth(style){
 const rnd=rng(74333+style),p=[],n=[],color=[];
 const between=(a,b)=>a+(b-a)*rnd();
 function strip(path,widths,col,pitch){
 let run=path.length-1;
 for(let j=0;j<run;j++){
 let right=V(cos(pitch),0,sin(pitch)),f=path[j+1].clone().sub(path[j]).normalize(),norm=right.clone().cross(f).normalize();
 norm.y=abs(norm.y)+.23;norm.normalize();
 for(let [offset,side] of [[0,-1],[0,1],[1,1],[1,1],[1,-1],[0,-1]]){
 let i=j+offset,t=i/run;
 let r=path[i].clone().addScaledVector(right,side*widths[i]);
 p.push(r.x,r.y,r.z);n.push(norm.x,norm.y,norm.z);
 let k=(.44+.71*t)*(.75+.31*min(1,r.y*1.87));
 color.push(k*col.r,k*col.g,k*col.b)
 }
 }
 }
 function frond(a,b,w,c,d,lift){
 let center=a.clone().lerp(b,.49);center.y+=lift;
 if(style<2){strip([a,center,b],[w*.15,w,0],c,d);return}
 let root=a.clone().lerp(center,.57),tip=center.clone().lerp(b,.58);
 root.y+=.23*lift;tip.y+=.19*lift;
 strip([a,root,center,tip,b],[w*.087,w*.86,w,w*.61,0],c,d)
 }
 if(style<2){
 for(let j=0;j<(style?4:2);j++){
 let a=j*2.38+rnd()*.78,r=between(.02,.18),x=cos(a)*r,z=sin(a)*r;
 let o=V(x,-.04,z),h=between(.4,.81)*(style?1.16:1),tip=V(x*1.85,h,z*1.85);
 let stem=C(style?0xb7b53f:0xc6b354);
 strip([o,o.clone().lerp(tip,.42),tip],[.009,.006,.004],stem,a);
 for(let i=0;i<4;i++){
 let from=o.clone().lerp(tip,.09+i*.152),theta=a+i*2.2,r=between(.095,.236);
 frond(from,from.clone().add(V(cos(theta)*r,r*.51,sin(theta)*r)),style?.034:.022,C(style?0x739537:0x9d9d3a),theta+1.57,.085)
 }
 if(style===0){
 for(let i=0;i<6;i++){let from=tip.clone().add(V(0,i*.017,0)),theta=i*2.29;
 frond(from,from.clone().add(V(cos(theta)*.042,.069,sin(theta)*.042)),.012,C(0xffe6ad),theta+PI/2,.003)}
 }else{
 for(let i=0;i<5;i++){let theta=i*TAU/5;
 let petal=tip.clone().add(V(cos(theta)*.038,.023,sin(theta)*.038));
 frond(tip,petal,.021,C(j%2?0xfff6d8:0xffc740),theta+1.57,.005)}
 }
 }
 }else{
 for(let i=0;i<13;i++){
 let a=2.43*i+between(-.32,.31),r=between(.16,.57),h=between(.43,.94);
 let start=V(.24*cos(a)*r,-.056,.24*sin(a)*r);
 let stem=V(r*cos(a),h,r*sin(a)),axis=stem.clone().sub(start);
 let base=style===2?0x7e9533:0xb14f19;
 strip([start,stem],[.012,.003],C(0x6b5232),a+PI/2);
 for(let j=0;j<7;j++){
 let q=start.clone().addScaledVector(axis,.23+j*.12),theta=a+2.6*j,l=between(.134,.26);
 let end=q.clone().add(V(l*cos(theta),between(-.033,.105),l*sin(theta)));
 frond(q,end,between(.038,.075),C(base).lerp(C(0xe6bb59),j*.068),theta+PI/2,.046)
 }
 }
 }
 let m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 m.onBeforeCompile=s=>{
 s.uniforms.breeze=propTime;
 s.vertexShader='uniform float breeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec3 root=instanceMatrix[3].xyz;
 float gust=sin(root.z*.82+root.x*.71+breeze*2.62)+.34*sin(root.x*1.72-breeze*3.5);
 transformed.x+=gust*.12*position.y*position.y;
 transformed.y*=1.-smoothstep(44.,65.,distance(root,cameraPosition));
 `)
 };
 return batch(geom(p,n,null,color),m,style<2?7800:450,style>1)
}
const growth=[0,1,2,3].map(freshGrowth);
let lastGrowth={x:-1000,z:0};
function undergrowth(){
 if(dist(lastGrowth,P)<5.5)return;
 lastGrowth={x:P.x,z:P.z};
 for(let layer of growth)layer.count=0;
 function grow(x,z,j,s,theta,d){
 let y=ground(x,z);
 if(y<.16||inCourt(x,z)||cultivated(x,z)||atBridge(x,z)||roadDistance(x,z)<(j<2?2.48:4.45)||sites.some(a=>max(abs(a.x-x),abs(a.z-z))<a.r+.32))return;
 addTreePart(growth[j],x,y-.015,z,s,s,s,theta,C(0xffffff).multiplyScalar(d))
 }
 for(let ix=floor(P.x/10)-6;ix<=floor(P.x/10)+6;ix++)for(let iz=floor(P.z/10)-6;iz<=floor(P.z/10)+6;iz++){
 let rnd=rng(ix*839518+iz*75374+315),x=(ix+rnd())*10,z=(iz+rnd())*10;
 if((x-P.x)**2+(z-P.z)**2>63*63)continue;
 let n=noise(x*.067,z*.067),patch=n>.65?1:0;
 for(let i=0;i<44;i++){
 let r=rnd()*(patch?2.7:6),a=rnd()*TAU;
 grow(x+sin(a)*r,z+cos(a)*r,patch,(.43+rnd()*.52)*(patch?.72:1),a,.82+rnd()*.42)
 }
 }
 for(let tr of groveData){
 if((tr.x-P.x)**2+(tr.z-P.z)**2>59*59)continue;
 const rnd=rng((tr.x*94284+tr.z*314456)|0);
 for(let j=0;j<7;j++){
 let a=rnd()*TAU,r=.47+rnd()*2.47;
 grow(tr.x+cos(a)*r,tr.z+sin(a)*r,rnd()>.74?3:2,.46+rnd()*.94,a,.69+rnd()*.66)
 }
 }
 for(let layer of growth){layer.instanceMatrix.needsUpdate=true;if(layer.instanceColor)layer.instanceColor.needsUpdate=true}
}

// Smallholder fields fit into the low land outside each village courtyard.
;(()=>{
  const randomCrop=rng(0x634a67),rand=(a,b)=>a+(b-a)*randomCrop(),{abs,sin,cos,max,min,ceil,hypot}=Math;
  const tau=Math.PI*2,signs=[-1,1],soil=0x825435,ridge=0x9e7145,post=0x744427,rope=0xa97b48;
  const plots=[],tones=new Map();
  // Four varieties of millet painted from bent stems, arched blades and seed heads.
  const grain=document.createElement('canvas');grain.width=1024;grain.height=256;
  const ctx=grain.getContext('2d');
  function line(x,y,u,v,a,b,w,c){
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(u,v,a,b);
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
  }
  for(let cell=0;cell<4;cell++){
    ctx.save();ctx.translate(256*cell,0);ctx.beginPath();ctx.rect(3,3,250,253);ctx.clip();
    for(let j=0;j<13;j++){
      const x=rand(42,213),u=x+rand(-33,33),y=rand(38,92),s=j%2?1:-1;
      const stem=['#946622','#be9a39','#d9b243','#a48327'][j%4];
      line(x,257,x,138,u,y,3.4,stem);
      for(let n=0;n<5;n++){
        let a=n*.15+.08,d=n%2?1:-1,X=x+(u-x)*a*a,Y=253+(y-254)*a;
        const k=rand(35,71)*d,V=Y-rand(28,68);
        ctx.fillStyle=['#b29632','#988631','#bea348','#dbb74c','#948138'][(j+n)%5];
        ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+k*.34,V-13,X+k,V+rand(10,40));
        ctx.quadraticCurveTo(X+k*.37,V+7,X,Y);ctx.fill();
      }
      const U=u+s*rand(8,22);
      line(u,y,u+3*s,y-24,U,y-12,3.2,'#ce903d');
      for(let n=0;n<56;n++){
        const a=n/56,d=(1-.54*a)*rand(-6,6);
        const X=U+s*(a*13+d),Y=y-12+35*a+rand(-3,3);
        ctx.fillStyle=['#bb7b28','#f2ba44','#ffdc73','#d4993b'][n%4];
        ctx.beginPath();ctx.ellipse(X,Y,2.45,4,s*.44,0,tau);ctx.fill();
      }
    }
    ctx.restore();
  }
  const map=new T.CanvasTexture(grain);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const crop=new T.MeshLambertMaterial({vertexColors:true,map,alphaTest:.46,side:T.DoubleSide});
  crop.onBeforeCompile=shader=>{
    shader.uniforms.harvestWind=propTime;
    shader.vertexShader='uniform float harvestWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float sway=sin(position.x*.71+position.z*.27+harvestWind*2.)+.32*sin(position.z*2.4+harvestWind*2.75);
      transformed.x+=sway*uv.y*uv.y*.125;
      transformed.z+=sway*uv.y*uv.y*.041;
    `);
  };
  const groundCloth=document.createElement('canvas');groundCloth.width=groundCloth.height=256;
  const g=groundCloth.getContext('2d'),pixels=g.createImageData(256,256);
  const speckle=rng(84320);
  for(let i=0;i<pixels.data.length;i+=4){
    const f=140+speckle()*114;
    pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=f;pixels.data[i+3]=255;
  }
  g.putImageData(pixels,0,0);
  for(let i=0;i<6700;i++){
    const x=speckle()*256,y=speckle()*256;
    g.fillStyle=i%3?'#754f2626':'#ffe1a663';g.fillRect(x,y,1+speckle()*7,1+speckle()*2);
  }
  const fiber=new T.CanvasTexture(groundCloth);
  fiber.wrapS=fiber.wrapT=T.RepeatWrapping;fiber.anisotropy=4;
  const solid=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:fiber});
  const fresh=()=>({p:[],idx:[],c:[],uv:[]});
  let model,blades;
  function quad(c,A,B,C,D,w=1,sheet=-1){
    const data=sheet>=0?blades:model,j=data.p.length/3;
    if(!tones.has(c))tones.set(c,new T.Color(c));
    const rgb=tones.get(c);
    for(const v of [A,B,C,D]){
      const k=w*(v[3]??1);
      data.p.push(v[0],v[1],v[2]);data.c.push(k*rgb.r,k*rgb.g,k*rgb.b);
    }
    if(sheet<0)for(const v of [A,B,C,D])data.uv.push(v[0]*.62+v[1]*.12,v[2]*.67+v[1]*.64);
    else{
      const x=sheet*.25+.002,y=x+.246;
      data.uv.push(x,0,y,0,y,1,x,1);
    }
    data.idx.push(j,j+1,j+2,j,j+2,j+3);
  }
  function finish(data,mat,site,range){
    if(!data.p.length)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
    if(data.uv.length)geometry.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
    geometry.setIndex(data.idx);geometry.computeVertexNormals();
    if(mat===crop){
      const n=geometry.attributes.normal;
      for(let i=0;i<n.count;i++)n.setXYZ(i,n.getX(i)*.28,.96,n.getZ(i)*.28);

    }
    geometry.translate(-site.x,-site.y,-site.z);
    const lod=new T.LOD(),mesh=new T.Mesh(geometry,mat);
    mesh.receiveShadow=true;mesh.castShadow=mat===solid;
    lod.position.set(site.x,site.y,site.z);lod.addLevel(mesh,0);lod.addLevel(new T.Group(),range,.1);scene.add(lod);
  }
  function spindle(A,B,r,R,c,n=6,twist=0,straw=false){
    const axis=new T.Vector3(B[0]-A[0],B[1]-A[1],B[2]-A[2]).normalize(),
      u=new T.Vector3(abs(axis.y)>.97?1:0,abs(axis.y)>.97?0:1,0).cross(axis).normalize(),
      v=axis.clone().cross(u).normalize();
    const pt=(p,rad,i,spin)=>{let a=tau*i/n+spin;return [0,1,2].map(k=>p[k]+rad*(u.getComponent(k)*cos(a)+v.getComponent(k)*sin(a)));};
    for(let i=0;i<n;i++){
      const P=pt(A,r,i,0),Q=pt(A,r,i+1,0),U=pt(B,R,i+1,twist),V=pt(B,R,i,twist);
      quad(c,P,Q,U,V,straw?rand(.67,1.22):.92);
      if(!straw&&R>.039)quad(c,V,U,B,B,1.19);
    }
  }
  function stook(x,z,h){
    const y=ground(x,z)-.07;
    const p=(H,d=0)=>[x+d,y+h*H,z];
    spindle(p(0),p(.63,.02),.39,.126,0xc0933b,18,.1,true);
    spindle(p(.62,.02),p(.98,-.04),.127,.196,0xd7a94a,18,-.26,true);
    spindle(p(.975,-.04),p(1.064,-.012),.196,.008,0xdec067,15,.41,true);
    for(let a of [.54,.605,.72])spindle(p(a,.02),p(a+.046,.02),.17,.172,0x74512b,10);
    for(let i=0;i<32;i++){
      const a=tau*i/32+.024*speckle(),X=cos(a),Z=sin(a);
      const tip=h*(1+speckle()*.139);
      quad(0xf9d576,[x+.14*X,y+h*.74,z+.14*Z],[x+.19*X,y+h*.74,z+.19*Z],
           [x+.22*X,y+tip,z+.22*Z],[x+.21*X,y+tip,z+.21*Z]);
      const A=[x+.37*X,y,z+.37*Z],B=[x+.126*X,y+h*.55,z+.126*Z];
      quad(0xefcc7b,A,[A[0]+.034,A[1],A[2]+.025],B,B);
    }
  }
  function fence(x,z,len){
    let old;
    const n=ceil(len/1.7);
    for(let j=0;j<=n;j++){
      const X=x+j*len/n,Z=z+rand(-.075,.075),y=ground(X,Z);
      spindle([X,y-.082,Z],[X+.044,y+rand(.73,.92),Z-.034],.062,.045,post,5);
      if(j)for(let k of [.26,.61]){
        const A=[old[0],old[1]+k,old[2]],B=[X,y+k,Z];
        spindle(A,B,.042,.037,0x835834,5);
        spindle([X,y+k-.049,Z],[X,y+k+.048,Z],.074,.079,rope,6);
      }
      old=[X,y,Z];
    }
  }
  function rack(x,z){
    const y=ground(x,z);
    for(let i of signs)for(let k of signs){
      const X=x+i*1.03,Z=z+k*.37;
      spindle([X,ground(X,Z)-.065,Z],[X,y+1.69,z-k*.085],.042,.034,post);
    }
    spindle([x-1.29,y+1.43,z],[x+1.29,y+1.43,z],.057,.051,post,7);
    for(let i=0;i<9;i++){
      const X=x-.87+.216*i;
      for(let k of signs){
        const h=y+rand(.36,.71),p=[X,h,z+k*.166],q=[X,y+1.48,z+k*.068];
        spindle(p,q,.118,.063,0xc39a45,9,.056,true);
        spindle([X,y+1.1,z+k*.11],[X,y+1.157,z+k*.106],.092,.093,rope,8);
        spindle(q,[X,y+1.52,z],.056,.032,0xc69634,6);
      }
    }
  }
  function sow(x,z,h){
    const y=ground(x,z)-.042,turn=rand(-.55,.55),v=rand(.78,1.1);
    for(let j=0;j<2;j++){
      const a=turn+j*Math.PI/2,dx=.424*cos(a),dz=.424*sin(a);
      quad(0xfff4d7,[x-dx,y,z-dz,.38],[x+dx,y,z+dz,.38],[x+dx,y+h,z+dz,1.09],
        [x-dx,y+h,z-dz,1.09],v,Math.floor(rand(0,4)));
    }
  }
  function field(x,z,w,d,cut,withRack){
    const rows=ceil(d/.568),k=ceil(w/.687),X=x-w/2,Z=z-d/2;
    plots.push({x,z,w,d});
    for(let j=0;j<rows;j++){
      const b=Z+j*d/rows,c=Z+(j+.5)*d/rows,e=Z+(j+1)*d/rows;
      const hm=rand(.84,1.13);
      for(let i=0;i<k;i++){
        const a=X+i*w/k,u=X+(i+1)*w/k,s=i%2?.97:1;
        const pt=(l,r,f)=>[l,ground(l,r)+((l===X||l===X+w||r===Z||r===Z+d)?-.025:(f?.099:.035))+.019*speckle(),r,f?1:.7];
        quad(ridge,pt(a,c,true),pt(u,c,true),pt(u,b),pt(a,b),rand(.74,1.05)*s);
        quad(soil,pt(a,e),pt(u,e),pt(u,c,true),pt(a,c,true),rand(.72,1.15)*s);
        if(cut&&i<k*.42){
          for(let m=0;m<6;m++){
            const x=a+speckle()*(u-a),z=b+speckle()*(e-b),y=ground(x,z)+.021,H=y+.127*speckle()+.091;
            const dx=.17*speckle()-.081,dz=.16*speckle()-.073;
            quad(0xc2a062,[x-.012,y,z],[x+.012,y,z],[x+dx+.01,H,z+dz],[x+dx,H,z+dz],.57+speckle()*.62);
          }
          continue;
        }
        sow((a+u)*.5+rand(-.068,.068),c+rand(-.053,.053),hm*rand(1.14,1.43));
      }
    }
    if(cut){
      stook(X+1,Z+d*.35,1.34);stook(X+1.93,Z+d*.42,1.12);stook(X+1.41,Z+d*.61,1.28);
      if(withRack)rack(X+1.74,Z+d-.71);
    }
    fence(X+.14,Z+.04,w-.28);
  }
  for(const site of sites){
    if(site.kind!=='village')continue;
    model=fresh();blades=fresh();
    const near=groveData.filter(t=>abs(t.x-site.x)<35&&abs(t.z-site.z)<35);
    const viable=(x,z,w,d)=>{
      const a=w*.5,b=d*.5;
      if(typeof rockData!=='undefined'&&rockData.some(t=>t.r>.36&&abs(t.x-x)<a+t.r&&abs(t.z-z)<b+t.r))return false;
      if(near.some(t=>abs(t.x-x)<a+2.2&&abs(t.z-z)<b+2.2))return false;
      let hi=-Infinity,lo=Infinity;
      for(let i=0;i<=ceil(w);i++)for(let j=0;j<=ceil(d);j++){
        let X=x-a+i*w/ceil(w),Z=z-b+j*d/ceil(d),Y=ground(X,Z);
        if(roadDistance(X,Z)<5.12||Y<.86||abs(Y-site.y)>1.26)return false;
        hi=max(hi,Y);lo=min(lo,Y);
        if(hi-lo>.86||abs(Y-ground(X+.43,Z))>.146||abs(Y-ground(X,Z+.43))>.146)return false;
      }
      return true;
    };
    const candidates=[];
    for(let k of signs){
      candidates.push([k*12.27,17.91,11.56,5.91],[k*13.7,-16.53,11,7.45]);
      candidates.push([k*22.76,4.73,9.12,11.8],[k*23.03,-7.66,9.18,9.83]);
      candidates.push([k*12.74,24.69,12.4,6.24],[k*9.47,-24.34,14.92,6.33]);
    }
    let n=0,harvested=0;
    for(let [a,b,w,d] of candidates){
      const x=site.x+a,z=site.z+b;
      if(plots.some(p=>abs(p.x-x)<(p.w+w)*.5+.44&&abs(p.z-z)<(p.d+d)*.5+.44))continue;
      if(!viable(x,z,w,d)){
        w*=.78;d*=.84;
        if(!viable(x,z,w,d))continue;
      }
      const cut=abs(a)+w*.5<21&&abs(b)+d*.5<21;
      field(x,z,w,d,cut,cut&&harvested++%2===0);
      if(++n===6)break;
    }
    finish(model,solid,site,162);finish(blades,crop,site,126);
  }
})();

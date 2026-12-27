// Local water impulse field. XZ positions are captured at contact and
// advect slowly downstream, independent of the mount or the chase camera.
const waterTrail=(()=>{
 const cap=96,r=rng(287733),n=384;
 const centre={value:new T.Vector2(0,0)},active={value:0};
 const plane=new T.WebGLRenderTarget(n,n,{depthBuffer:false});
 const plume=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,2);
 plume.background=C(0x000000);
 const sheet=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(2,2));
 const inlets=new T.InstancedBufferAttribute(new Float32Array(cap*4),4);
 const current=new T.InstancedBufferAttribute(new Float32Array(cap*2),2);
 sheet.setAttribute('impact',inlets);sheet.setAttribute('current',current);
 sheet.instanceCount=0;
 const m=new T.ShaderMaterial({uniforms:{tm:propTime,pivot:centre},transparent:true,
 depthWrite:false,depthTest:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,
 vertexShader:`attribute vec4 impact;attribute vec2 current;uniform float tm;uniform vec2 pivot;
 varying vec2 toSite; varying vec3 q;
 void main(){
 float age=tm-impact.z,energy=impact.w;
 vec2 drift=vec2(.06,-.34)*age+current*(1.-exp(-age*3.));
 toSite=position.xy*(.74+age*1.47);
 q=vec3(age,energy,fract(impact.x*1.32+impact.y*.69));
 vec2 xy=impact.xy-pivot+toSite+drift;
 gl_Position=age>2.48||age<0.?vec4(2.,2.,0.,1.):vec4(xy/9.,0.,1.);
 }`,
 fragmentShader:`varying vec2 toSite;varying vec3 q;
 void main(){
 float age=q.x;
 float d=length(toSite)+.017*sin(11.2*toSite.y+q.z*17.3+age*4.)+.014*sin(8.*toSite.x-9.*age);
 float r=d-.126-age*(1.03+q.z*.39);
 float amp=exp(-age*1.32)*q.y;
 float t=clamp(1.-abs(r)/(.33+age*.32),0.,1.);
 float crest=cos(r*(15.3+q.z*4.-age*2.))*t*t*(3.-2.*t);
 float froth=exp(-d*d/(.079+age*.33))*exp(-age*.82);
 float high=max(0.,crest);
 gl_FragColor=amp*vec4(.54*high,.54*max(0.,-crest),.36*froth+high*.19,.45*froth);
 }`});
 const patch=new T.Mesh(sheet,m);patch.frustumCulled=false;plume.add(patch);
 const drops=2400,geo=new T.BufferGeometry();
 const birth=new T.Float32BufferAttribute(new Float32Array(drops*3),3);
 const launch=new T.Float32BufferAttribute(new Float32Array(drops*4),4);
 geo.setAttribute('position',birth);geo.setAttribute('launch',launch);geo.setDrawRange(0,0);
 const glint={value:1};
 const beads=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tm:propTime,res:glint,lunar,cloudWash,shine},
 vertexShader:`attribute vec4 launch;uniform float tm,res;varying float glow;varying vec2 v;
 void main(){
 float a=tm-position.y;
 vec3 p=vec3(position.x,.041,position.z)+a*launch.xyz;
 p.y-=a*a*4.905;
 vec4 mv=modelViewMatrix*vec4(p,1.);
 vec2 dir=(mat3(viewMatrix)*vec3(launch.x,launch.y-9.81*a,launch.z)).xy;
 v=normalize(dir+vec2(.0001));
 gl_Position=p.y<=0.||a<0.?vec4(2.,2.,0.,1.):projectionMatrix*mv;
 gl_PointSize=clamp(res*launch.w/max(.16,-mv.z),1.,31.);
 glow=smoothstep(0.,.09,p.y)*(.8+.2*sin(135.*launch.y));
 }`,
 fragmentShader:`varying float glow;varying vec2 v;uniform vec3 shine;uniform float lunar,cloudWash;
 void main(){
 vec2 p=gl_PointCoord*2.-1.;
 float r=length(vec2(dot(p,vec2(v.x,-v.y)),2.3*dot(p,v.yx)));
 if(r>=1.)discard;
 vec3 c=vec3(.72,.86,.95)*(.83+.47*glow)+shine*glow*glow*.66;
 gl_FragColor=vec4(c*(1.-.78*lunar)*(1.-.31*cloudWash),glow*(1.-smoothstep(.14,1.,r)));
 }`}));
 beads.frustumCulled=false;beads.renderOrder=1;scene.add(beads);
 let next=0,id=0,last=-100,lastTick=-100,walk=0,previousX=-100,previousZ=-100,total=0;
 function reset(){
  sheet.instanceCount=next=id=0;geo.setDrawRange(0,0);last=-100;walk=0
 }
 function strike(x,z,power,ax,az,count){
  last=t;total++;
  inlets.setXYZW(next,x,z,t,power);current.setXY(next,ax,az);
  next=(next+1)%cap;sheet.instanceCount=min(cap,sheet.instanceCount+1);
  inlets.needsUpdate=current.needsUpdate=true;
  for(let j=0;j<count;j++){
   const a=r()*TAU,b=.36+2.51*r(),speed=(1.04+3.42*r())*sqrt(power);
   birth.setXYZ(id,x+.19*(r()-.5),t,z+.19*(r()-.5));
   launch.setXYZW(id,ax*3.7+b*cos(a),speed,az*3.7+b*sin(a),.009+.052*pow(r(),3.3));
   geo.drawRange.count=min(drops,geo.drawRange.count+1);id=(id+1)%drops
  }
  if(count){birth.needsUpdate=launch.needsUpdate=true}
 }
 function tread(x,z,leg){
  if(abs(x-riverX(z))>23||ground(x,z)>-.005||H.speed<.45||leap.active)return;
  const dx=cos(H.yaw)*(leg%2?1:-1),dz=-sin(H.yaw)*(leg%2?1:-1);
  const scale=clamp(H.speed*.116,.27,1.39);
  strike(x,z,scale,dx*.294+sin(H.yaw)*.33,dz*.294+cos(H.yaw)*.33,floor(194*scale))
 }
 function draw(){
  const step=hypot(P.x-previousX,P.z-previousZ);
  if(step>3.1||t<lastTick||t-lastTick>2)reset();
  previousX=P.x;previousZ=P.z;
  const speed=abs(P.speed),m=P.mounted,wet=abs(P.x-riverX(P.z))<24&&P.y<.027&&!leap.active;
  if(wet&&speed>.37&&step<1.57&&lastTick!==t){
   walk+=step;
   if(walk>(m?.29:.41)){
    const cs=cos(P.yaw),sn=sin(P.yaw),force=clamp(speed*.082,.093,.9)*(m?1:.67)*smooth(.045,-.34,P.y);
    for(let h of [-1,1]){
     const side=h*(m?.265:.123),bow=(m?.69:.11)*Math.sign(P.speed);
     const x=P.x-sn*bow+cs*side,z=P.z-cs*bow-sn*side;
     if(ground(x,z)<.02)strike(x,z,force,cs*side*1.87-sn*.054,-sn*side*1.87-cs*.054,floor(force*(m?97:21)))
    }
    walk=0
   }
  }
  lastTick=t;
  beads.visible=t-last<.948;
  active.value=+(t-last<2.49);
  if(!active.value)return;
  glint.value=4.1*floor(cv.height*.25);centre.value.set(Math.round(P.x*4)/4,Math.round(P.z*4)/4);
  renderer.setRenderTarget(plane);renderer.render(plume,cam);renderer.setRenderTarget(null)
 }
 return {draw,tread,field:{value:plane.texture},centre,active,get strikes(){return total},beads}
})();


// Planar reflection near the river. Reflect the view and clip the submerged
// terrain against an oblique near plane. Save the matrix with its texture so
// rippled reflections remain anchored when the renderer skips a reflection pass.
const mirrorCam=new T.PerspectiveCamera(),mirrored={value:new T.Matrix4()},waterImage={value:null},reflectionFade={value:0};
const riverBed=new T.DataTexture(heights,N+1,N+1,T.RedFormat,T.FloatType);
riverBed.needsUpdate=true;
const mirrorPosition=V(1e4,0,0),mirrorRotation=new T.Quaternion();
const ripplePoint={value:V()},reflectTarget=new T.WebGLRenderTarget(864,512,{type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,depthBuffer:true});
let lastMirror=-100;
function mirrorRiver(survey=false){
 let r=abs(P.x-riverX(P.z));
 let fade=survey?.75:1-smooth(34,97,r);
 ripplePoint.value.set(P.x,max(0,1-P.y*1.45)*min(1,P.speed*.37),P.z);
 if(!fade||quality<.9||camera.position.y<.1){reflectionFade.value=0;return}
 reflectionFade.value=fade;
 if(t>=lastMirror&&t-lastMirror<.033&&waterImage.value&&mirrorPosition.distanceToSquared(camera.position)<.044&&abs(mirrorRotation.dot(camera.quaternion))>.99973&&(r>25||H.speed<.48))return;
 mirrorPosition.copy(camera.position);mirrorRotation.copy(camera.quaternion);
 lastMirror=t;
 const mc=mirrorCam;
 mc.position.copy(camera.position);mc.position.y*=-1;
 let look=camera.getWorldDirection(V());look.y*=-1;
 mc.up.set(0,-1,0);mc.lookAt(look.add(mc.position));mc.updateMatrixWorld();
 mc.near=camera.near;mc.far=camera.far;
 mc.projectionMatrix.copy(camera.projectionMatrix);
 // Overscan both edges to preserve an off-screen band for the perturbed rays.
 mc.projectionMatrix.elements[0]*=.856;mc.projectionMatrix.elements[5]*=.837;
 mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
 const surface=new T.Plane(V(0,1,0),-.012).applyMatrix4(mc.matrixWorldInverse);
 let v=new T.Vector4(surface.normal.x,surface.normal.y,surface.normal.z,surface.constant);
 let q=new T.Vector4(Math.sign(v.x),Math.sign(v.y),1,1).applyMatrix4(mc.projectionMatrixInverse);
 let inv=v.dot(q);if(inv<=.00001){reflectionFade.value=0;return}
 v.multiplyScalar(2/inv);
 let p=mc.projectionMatrix.elements;p[2]=v.x;p[6]=v.y;p[10]=v.z+1;p[14]=v.w;
 mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
 mirrored.value.multiplyMatrices(mc.projectionMatrix,mc.matrixWorldInverse);
 water.visible=false;sky.position.copy(mc.position);
 const spray=waterTrail.beads.visible;
 waterTrail.beads.visible=false;
 let shadows=renderer.shadowMap.autoUpdate;
 renderer.shadowMap.autoUpdate=false;
 renderer.setRenderTarget(reflectTarget);renderer.render(scene,mc);renderer.setRenderTarget(null);
 sky.position.copy(camera.position);water.visible=true;renderer.shadowMap.autoUpdate=shadows;
 waterTrail.beads.visible=spray;waterImage.value=reflectTarget.texture
}
const waterGeo=new T.PlaneGeometry(49,1190,2,300).rotateX(-PI/2),wp=waterGeo.attributes.position;
for(let i=0;i<wp.count;i++)wp.setX(i,wp.getX(i)+riverX(wp.getZ(i)));
const water=put(waterGeo,new T.ShaderMaterial({
 uniforms:{tm:propTime,twilight,lightDir:sunlight,skyTone,horizon,shine,cloudWash,lunar,waterImage,reflectionFade,mirrored,ripplePoint,bed8:{value:riverBed},wake8:waterTrail.field,centre8:waterTrail.centre,marked8:waterTrail.active,swell:{value:volume}},transparent:true,depthWrite:false,
 vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`precision highp sampler3D;
 varying vec3 v;uniform vec3 lightDir,skyTone,horizon,shine,ripplePoint;uniform float tm,cloudWash,lunar,reflectionFade,twilight;
 uniform sampler2D bed8,wake8;
 uniform vec2 centre8;
 uniform float marked8;
 // Same triangular interpolation and riverbed as the foot contact solver.
 float below(vec2 p){
   vec2 a=clamp((p+600.)*.5,vec2(0.),vec2(599.99)),u=fract(a);
   ivec2 k=ivec2(a);
   vec2 edge=vec2(texelFetch(bed8,k+ivec2(1,0),0).r,texelFetch(bed8,k+ivec2(0,1),0).r);
   if(u.x+u.y<=1.)return dot(edge,u)+texelFetch(bed8,k,0).r*(1.-u.x-u.y);
   return dot(edge,1.-u)+texelFetch(bed8,k+ivec2(1,1),0).r*(u.x+u.y-1.);
 }
 uniform mat4 mirrored;uniform sampler2D waterImage;uniform sampler3D swell;
 vec2 waves(vec2 p,float t){
   return vec2(texture(swell,vec3(p,t)).r,texture(swell,vec3(p.yx+.311,t)).r)-.5;
 }
 void main(){
 vec3 d=normalize(cameraPosition-v);vec2 p=v.xz;float dist=length(cameraPosition-v);
 vec2 adv=vec2(tm*.00091,tm*.0042);
 vec2 stream=vec2(p.x-22.*sin(p.y/83.)-12.*sin(p.y/34.),p.y);
 float bed=-below(p);
 float deep=smoothstep(.003,.82,bed);
 float foam=0.,edge=0.;
 vec2 s=waves(p*vec2(.0037,.0091)+adv,tm*.009);
 s+=.51*waves(stream*vec2(.011,.038)+adv*2.,tm*.027);
 s+=.28*waves(p*vec2(.048,.086)-adv*2.6,tm*.041);
 float fine=1.-smoothstep(9.,46.,dist);
 s+=.158*fine*waves(p*vec2(.083,.217)+adv*3.,tm*.048);
 s+=.118*fine*waves(p.yx*vec2(.27,.109)-adv,tm*.063);
 float gustZone=texture(swell,vec3(p*.0041+adv*.37,tm*.007)).r;
 float chop=mix(.42,1.31,smoothstep(.27,.78,gustZone));
 s*=vec2(.086,.147)*chop*(1.+cloudWash*.86);
 float riffle=texture(swell,vec3(stream*vec2(.084,.069)+adv*4.1,tm*.063)).r;
 float crest=texture(swell,vec3(p*.34+adv*3.,tm*.087)).r;
 if(marked8>.5){
   vec2 uv=(p-centre8)/18.+.5;
   if(max(abs(uv.x-.5),abs(uv.y-.5))<.488){
    uv+=s*.031;
    vec4 surge=texture2D(wake8,uv);
    vec2 dx=vec2(.002604167,0.);
    vec2 offX=texture2D(wake8,uv+dx).rg-texture2D(wake8,uv-dx).rg;
    vec2 offZ=texture2D(wake8,uv+dx.yx).rg-texture2D(wake8,uv-dx.yx).rg;
    s-=vec2(offX.x-offX.y,offZ.x-offZ.y)*.243;
    foam=surge.b*(.26+.83*riffle+.78*crest);
    edge=surge.a;
   }
 }
 float shore=1.-smoothstep(.015,.13,bed+.051*riffle);
 foam+=shore*.32*smoothstep(.31,.72,riffle);
 float front=length(p-ripplePoint.xz);
 s+=.019*exp(-2.*front)*sin(14.*front-2.45*tm)*(p-ripplePoint.xz);
 float shade=1.;
 float bridge=min(min(abs(p.y-125.),abs(p.y+166.)),abs(p.y-303.));
 if(bridge<6.8){
   float ford=p.y>225.?303.:p.y>0.?125.:-166.;
   float vx=p.x-136.-22.*sin(ford/83.)-12.*sin(ford/34.);
   float gap=length(vec2(vx-7.*clamp(floor(vx/7.+.5),-2.,2.),bridge-3.29))-.872;
   float strike=(1.-smoothstep(-.27,1.63,gap))*(.5+riffle*.45);
   s+=strike*vec2(.026+.055*sin(gap*22.-4.6*tm+riffle*3.),.057*cos(gap*19.-tm*3.7));
   shade*=.45+.55*smoothstep(.06,.52,gap);
   foam+=.63*strike*smoothstep(.28,.71,riffle);
 }
 shade-=.39*(1.-smoothstep(3.22,5.63,bridge))*(1.-smoothstep(13.,17.,abs(stream.x-136.)));
 vec3 n=normalize(vec3(s.x,1.,s.y));
 vec3 r=reflect(-d,n);
 float f=pow(1.-max(0.,dot(n,d)),4.13);
 vec3 world=mix(horizon,skyTone,clamp(r.y*2.2,0.,1.));
 if(reflectionFade>.001){
  vec4 proj=mirrored*vec4(v,1.);
  vec2 uv=.5+.5*proj.xy/proj.w+s*vec2(.192,.292);
  vec2 rim=smoothstep(vec2(0.),vec2(.025),min(uv,1.-uv));
  vec3 mirror=texture2D(waterImage,clamp(uv,.002,.998)).rgb;
  world=mix(world,mirror,reflectionFade*rim.x*rim.y*.96);
 }
 vec3 silt=mix(vec3(.114,.115,.063),vec3(.013,.053,.049),deep);
 vec3 col=mix(silt*(.21+shine.r)*shade*(1.-lunar*.7),world*vec3(.827,.92,.967),.119+.773*f);
 float spec=max(0.,dot(lightDir,r));
 col+=(pow(spec,111.)*.29+pow(spec,737.)*5.8)*twilight*shine*(1.-.92*cloudWash)*shade;
 float lace=smoothstep(.38,.69,.21*gustZone+.34*riffle+.45*crest+foam*.21);
 float white=clamp(foam*(.09+.57*lace)*(.24+.92*crest),0.,.77);
 col*=1.-.259*edge;
 col=mix(col,vec3(.67,.774,.716)*(.46+.55*shine)*shade*(1.-.83*lunar),white);
 col=mix(col,horizon,(1.-exp(-dist*.0026))*(1.-.73*smoothstep(10.,63.,cameraPosition.y)));
 float alpha=mix(.24+.58*f,.966+.033*f,smoothstep(.0,.66,bed+.15*f));
 gl_FragColor=vec4(col,mix(alpha,1.,white));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`}),0,0,0,false);
water.frustumCulled=false;

// River crossings. Their timber decks meet ground() at 1.14 m above the water.
;(()=>{
 const rand=rng(628377),pick=(a,b)=>a+(b-a)*rand(),rings=[-1,1];
 const lacquer=0x873823,cedar=0x653d29,char=0x322824,jade=0x285052,gilt=0xd2a761,slate=0x767777;
 function relief(stone){
   const c=canvas(512),g=c.getContext('2d'),n=512;
   const band=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
   band(0,0,n,n,stone?'#635f58':'#e5ddcf');
   if(stone){
     for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
       const x=(i+(j%2)*.5)*128,y=j*64;
       band(x+1,y+1,126,62,'hsl('+pick(10,42)+',5%,'+pick(67,93)+'%)');
       band(x+2,y+1,124,2,'#ffffff9b');
       band(x+1,y+58,126,5,'#342b241f');
     }
     for(let i=0;i<1800;i++)band(rand()*n,rand()*n,pick(1,12),pick(1,9),i%2?'#413f2c10':'#f3ece114');
   }else{
     for(let i=0;i<540;i++){
       let x=pick(-96,500),y=rand()*n;
       g.lineWidth=pick(.3,2.5);g.strokeStyle=i%3?'#4c301123':'#fff5da45';
       g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+90,y+pick(-6,6),x+123,y+pick(-6,6),x+pick(162,488),y);
       g.stroke();
     }
     for(let i=0;i<10;i++){
       const x=pick(13,498),y=pick(6,506);
       for(let j=1;j<=7;j++){
         g.strokeStyle='rgba(64,32,22,'+(.33/j)+')';
         g.beginPath();g.ellipse(x,y,j*5,j*1.32,0,0,TAU);g.stroke();
       }
       band(x-5,y-1,10,2,'#44231697');
     }
   }
   const pix=g.getImageData(0,0,n,n);
   for(let i=0;i<pix.data.length;i+=4){
     let v=pick(-18,18);
     pix.data[i]+=v;pix.data[i+1]+=v;pix.data[i+2]+=v;
   }
   g.putImageData(pix,0,0);
   const map=texture(c,true);map.anisotropy=4;
   return new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map,bumpMap:map,bumpScale:stone?.022:.011,roughness:stone?.79:.68});
 }
 const materials=[
   relief(false),relief(true),
   new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,metalness:.54,roughness:.33}),
   new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0xff5c12,emissiveIntensity:.26}),
   new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 ];
 const tones=new Map();
 let buckets=[],far=false;
 function add(m,c,A,B,C0,D,uv,gain=1){
   if(far)m=4;
   let data=buckets[m]||(buckets[m]={v:[],c:[],u:[],i:[]}),j=data.v.length/3;
   if(!tones.has(c))tones.set(c,new T.Color(c));
   const rgb=tones.get(c);
   for(const pt of [A,B,C0,D]){
     const w=(pt[3]??1)*gain;
     data.v.push(pt[0],pt[1],pt[2]);data.c.push(w*rgb.r,w*rgb.g,w*rgb.b);
   }
   if(m<2)data.u.push(...(uv||[0,0,1,0,1,1,0,1]));
   data.i.push(j,j+1,j+2,j,j+2,j+3);
 }
 function bake(parent){
   buckets.forEach(({v,c,u,i},m)=>{
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(v,3));
     g.setAttribute('color',new T.Float32BufferAttribute(c,3));
     if(u.length)g.setAttribute('uv',new T.Float32BufferAttribute(u,2));
     g.setIndex(i);g.computeVertexNormals();g.computeBoundingSphere();
     const obj=new T.Mesh(g,materials[m]);
     obj.castShadow=m<3;obj.receiveShadow=m!==3;
     if(m===3)obj.onBeforeRender=()=>{obj.material.emissiveIntensity=.027+1.17*night;};
     parent.add(obj);
   });
   buckets=[];
 }
 function box(x,y,z,w,h,d,c,m=0,grain=1,shade=1){
   if(!m)shade*=.77+.16*abs(cos(x*23.783+z*4.2+y*2.1));
   const l=x-w*.5,r=x+w*.5,b=z-d*.5,f=z+d*.5,H=y+h;
   const A=[l,y,f,.78],B=[r,y,f,.78],D=[l,y,b,.78],E=[r,y,b,.78],
     F=[l,H,f],G=[r,H,f],J=[l,H,b],K=[r,H,b];
   let U=w/2,V=d/2,W=h/2;
   const front=[0,0,U,0,U,W,0,W],side=[0,0,V,0,V,W,0,W],
      top=grain===0?[0,x/3,0,x/3+U,V,x/3+U,V,x/3]:[0,0,U,0,U,V,0,V];
   add(m,c,A,B,G,F,front,shade);add(m,c,E,D,J,K,front,shade);
   add(m,c,B,E,K,G,side,shade);add(m,c,D,A,F,J,side,shade);
   add(m,c,F,G,K,J,top,shade);
   if(y>.09&&!far)add(m,c,D,E,B,A,top,.47*shade);
 }
 function taper(x,y,z,r,R,h,c,m,n=8){
   const p=(i,w,d)=>[x+w*sin(TAU*i/n),y+d,z+w*cos(TAU*i/n)];
   for(let i=0;i<n;i++)add(m,c,p(i,r,0),p(i+1,r,0),p(i+1,R,h),p(i,R,h));
 }
 function brace(x1,y1,x2,y2,z,w,d,c){
   const L=z-d*.5,H=z+d*.5;
   const A=[x1,y1-w,L],B=[x2,y2-w,L],D=[x1,y1+w,L],E=[x2,y2+w,L],
     F=[x1,y1-w,H],G=[x2,y2-w,H],J=[x1,y1+w,H],K=[x2,y2+w,H];
   add(0,c,B,A,D,E);add(0,c,F,G,K,J);add(0,c,J,K,E,D);add(0,c,F,G,B,A);
 }
 function lamp(x,z,s){
   const Z=z-.51*s;
   box(x,1.64,z,.183,2.94,.183,lacquer);
   box(x,4.31,z-.15*s,.18,.136,1.41,jade);
   box(x,4.45,z-.15*s,.19,.043,1.51,gilt,2);
   box(x,4.02,Z,.032,.35,.032,char);
   box(x,4.48,z,.259,.092,.259,cedar);taper(x,4.57,z,.125,.014,.28,gilt,2);
   // Ribbed paper, a woven cap, and the silk fringe below the bronze foot.
   taper(x,3.942,Z,.193,.12,.083,0x9c6b36,2,16);
   const point=(j,k)=>{
    const a=j*TAU/32,b=k*PI/14;
    const thin=k%2?.005:0;
    const r=.165+.119*pow(max(0,sin(b)),.741)-thin;
    return [x+r*sin(a),3.385+k*.04,Z+r*cos(a),(.33+.72*sin(b))*(j%4===0?.76:1)]
   };
   for(let k=0;k<14;k++)for(let i=0;i<32;i++){
    const red=k===0||k===13?0xa64b1f:k%2?0xad2811:0xbf2913;
    add(3,red,point(i,k),point(i+1,k),point(i+1,k+1),point(i,k+1),null,i%4===0?.72:1.)
   }
   for(let k of [1,3,11,13]){
    const w=point(0,k)[2]-Z+.005;
    taper(x,3.385+k*.04,Z,w,w,.009,0x663821,0,32);
   }
   taper(x,3.318,Z,.125,.186,.073,0x9b642f,2,21);
   taper(x,3.253,Z,.061,.071,.079,0x6b3520,0,16);
   for(let j=0;j<21;j++){
    const a=TAU*j/21,h=.194+.17*(.5+.5*cos(4.57*j));
    taper(x+.051*sin(a),3.254-h,Z+.051*cos(a),.009,.006,h,j%3?0x98281e:0xb23a1c,0,4)
   }
   for(let d of [-1,1]){
     box(x,4.19,z+d*.133,.168,.126,.112,cedar);
     box(x,4.145,z+d*.173,.204,.044,.17,gilt,2);
     box(x,4.255,z+d*.29,.18,.055,.224,lacquer);
   }
   for(let y of [2.739,2.812,4.119,4.459])box(x,y,z,.213,.041,.216,gilt,2);
 }
 function stonemasonry(){
   for(let i=-2;i<=2;i++){
     const x=i*7;
     box(x,-1.35,0,1.24,2.02,7.55,slate,1);
     box(x,.62,0,1.57,.16,7.69,0xbaa894,1);
     if(!far)for(let s of rings){
       const z=3.29*s;
       taper(x,-1.11,z,.96,.86,1.68,slate,1,6);
       taper(x,.51,z,.9,.91,.13,0xa49180,1,6);
       taper(x,.64,z,.91,.001,.038,0xbbab94,1,6);
     }
   }
   for(let s of rings)box(15.63*s,-1.44,0,2.74,2.41,7.38,slate,1);
   for(let i=-2;i<2;i++){
     const x=i*7+3.5,steps=far?6:16;
     for(let j=0;j<steps;j++){
       const a=PI*j/steps,b=PI*(j+1)/steps,p=(q,z)=>[x+3.13*cos(q),-.26+1.006*sin(q),z,.71];
       for(let s of rings){
         const z=3.545*s,A=p(a,z),B=p(b,z);
         add(1,slate,A,B,[B[0],.945,z],[A[0],.945,z],[A[0]*.46,A[1]*.46,B[0]*.46,B[1]*.46,B[0]*.46,.45,A[0]*.46,.45]);
         if(!far){
           const Z=3.585*s,top=q=>[x+3.31*cos(q),-.26+1.195*sin(q),Z];
           add(1,0xab9c88,p(a,Z),p(b,Z),top(b),top(a),[.51,.28,.7,.28,.7,.36,.51,.36],j%2?.88:1);
         }
       }
       if(!far)add(1,0x59514e,p(a,-3.55),p(b,-3.55),p(b,3.55),p(a,3.55));
     }
   }
 }
 function crossing(){
   stonemasonry();
   box(0,.85,0,34,.135,7.16,cedar);
   if(far)box(0,.927,0,34,.213,7.135,0x765638);
   else for(let j=0;j<80;j++){
     let x=(j+.5)*34/80-17;
     box(x,.963,0,.418,.177,7.156,0x906a4f,0,0,pick(.74,1.09));
     if(j%2===0)for(let s of rings)box(x,1.14,s*2.98,.052,.006,.052,char,2);
   }
   for(let s of rings){
     const z=3.44*s;
     box(0,1.12,z,34,.186,.31,cedar);
     box(0,2.101,z,34,.162,.213,lacquer);
     box(0,1.525,z,34,.091,.126,jade);
     if(!far){
       box(0,2.238,z,34,.042,.239,gilt,2);
       box(0,.982,3.597*s,34,.15,.17,lacquer);
       box(0,.962,3.602*s,34,.038,.19,gilt,2);
     }
     const spacing=33.6/14;
     for(let j=0;j<=14;j++){
       const x=(j-7)*spacing;
       box(x,1.139,z,.23,1.264,.236,lacquer);
       if(far)continue;
       box(x,1.131,z,.336,.219,.328,0x9d917c,1);
       box(x,1.339,z,.272,.077,.272,gilt,2);
       box(x,2.287,z,.267,.114,.268,jade);
       box(x,2.391,z,.314,.046,.313,gilt,2);
       if(j===1||j===13||j===7)lamp(x,z,s);
       else{
         taper(x,2.435,z,.114,.148,.096,cedar,0);
         taper(x,2.531,z,.148,.047,.139,gilt,2);
         taper(x,2.67,z,.046,.01,.085,gilt,2);
       }
       if(j===14)continue;
       const X=x+spacing*.5;
       for(let k of [-.84,0,.84]){
         box(X+k,1.3,z,.088,.814,.093,lacquer);
         box(X+k,1.84,z,.107,.044,.107,gilt,2);
       }
       for(let d of rings){
         brace(X+.12*d,1.631,X+.42*d,2.034,z,.039,.087,cedar);
         brace(X+.42*d,2.034,X+.72*d,1.631,z,.039,.087,cedar);
       }
       if(j%2===0)box(X,1.791,z,.164,.155,.129,gilt,2);
     }
   }
 }
 for(const f of fords){
   const x=riverX(f),lod=new T.LOD();
   for(let s of rings){
     obstacle(x,f+s*3.44,34,.32,1.34,1.14);
     obstacle(x,f+s*3.73,31.8,.57,2.16,-1.18)
   }
   for(let i=0;i<2;i++){
     far=i===1;crossing();
     const level=new T.Group();bake(level);lod.addLevel(level,i?109:0,.08);
   }
   lod.addLevel(new T.Group(),378,.08);lod.position.set(x,0,f);scene.add(lod);
 }
 // Follow actual bank contours. Each reach shares a single two-sided batch.
 far=false;
 function stone(x,y,z,w){
   const a=pick(0,TAU),h=w*pick(.56,1.16),top=x+w*pick(-.3,.3),n=6;
   const at=(i,r,H)=>[x+r*cos(i*TAU/n+a),y+H,z+r*sin(i*TAU/n+a)*.73,H<=0?.38:.99];
   const base=[],crown=[];
   for(let j=0;j<n;j++){
     base.push(at(j,w*pick(.78,1.1),-.14));
     crown.push(at(j,w*pick(.37,.84),h*pick(.49,.88)));
   }
   const c=rand()>.4?0x777373:0x988471;
   for(let j=0;j<n;j++){
     let k=(j+1)%n;
     add(4,c,base[j],base[k],crown[k],crown[j]);
     add(4,c,crown[j],crown[k],[top,y+h,z],crown[j]);
   }
 }
 function reeds(x,y,z,h){
   const a=rand()*TAU;
   for(let i=0;i<10;i++){
     let t=a+i*2.4,u=cos(t),v=sin(t),H=h*pick(.5,1.15),lean=pick(.12,.61)*H;
     let c=i%4===0?0xa59d46:i%3===0?0x9a843c:0x697037;
     let bx=x+u*.11,bz=z+v*.11,mid=[bx+lean*u*.34,y+H*.58,bz+lean*v*.34],
         end=[bx+lean*u+.106*H,y+H*(1-lean*.34),bz+lean*v,1.22];
     const A=[bx-v*.019,y-.064,bz+u*.019,.34],B=[bx+v*.019,y-.064,bz-u*.019,.34],
        C0=[mid[0]+v*.013,mid[1],mid[2]-u*.013],D=[mid[0]-v*.013,mid[1],mid[2]+u*.013];
     add(4,c,A,B,C0,D);add(4,c,D,C0,end,end);
   }
   if(rand()>.48)return;
   const H=y+h*1.29,dx=.136+.109*cos(a),dz=.088*sin(a),rise=.113+.072*h;
   const px=x+dx,pz=z+dz;
   // A panicle bows toward the current. Taper the individual spikelets
   // on alternating sides of the stem to keep a broken outline up close.
   const stem=0xb3a468;
   for(let j of [0,1]){
     let u=j?.007:0,v=j?0:.007;
     add(4,stem,[x-u,y,z-v,.46],[x+u,y,z+v,.46],[px+u*.6,H,pz+v*.6],[px-u*.6,H,pz-v*.6]);
   }
   const rachis=u=>[px+.064*u+.059*u*u,H+rise*u,pz+dz*.71*u];
   const top=rachis(1);
   add(4,0xf1d09a,[px-.005,H,pz],[px+.005,H,pz],[top[0]+.002,top[1],top[2]],[top[0]-.002,top[1],top[2]]);
   for(let j=0;j<16;j++){
     const t=j/16,u=t+.27+.058*sin(a+j*18.7),b=rachis(t),end=rachis(u);
     let angle=j*2.399+a,cs=cos(angle),sn=sin(angle),w=.007+.004*sin(angle*9.);
     let d=(.027+.016*cos(j*7.62+a))*(1-t*.79);
     end[0]+=cs*d;end[2]+=sn*d;
     let m=[(end[0]+b[0])*.5,(end[1]+b[1])*.5,(end[2]+b[2])*.5];
     end.push(1.36);b.push(.77);
     add(4,j%3?0xf2d6a1:0xc8a263,b,[m[0]+sn*w,m[1],m[2]-cs*w],end,[m[0]-sn*w,m[1],m[2]+cs*w]);
   }
 }
 for(let seg=-2;seg<=2;seg++){
   const start=seg*212,center=riverX(start);
   for(let j=0;j<126;j++){
     let z=start+pick(-106,106);
     if(fords.some(f=>abs(f-z)<5.2))continue;
     const dir=rand()>.5?1:-1,base=riverX(z);
     let reach=8;
     while(reach<23&&ground(base+dir*reach,z)<-.08)reach+=.35;
     if(reach>=23)continue;
     for(let k=0;k<10;k++){
       const d=z+pick(-3.1,3.1);
       if(fords.some(f=>abs(f-d)<4.1))continue;
       const x=riverX(d)+dir*(reach+pick(-1.04,1.33)),y=ground(x,d);
       if(y<-.38||y>.66||roadDistance(x,d)<4.7)continue;
       if(k===0||rand()>.89)stone(x-center,y-.035,d-start,pick(.117,.63));
       else reeds(x-center,y,d-start,pick(.46,1.67));
     }
   }
   const group=new T.Group(),lod=new T.LOD();
   bake(group);lod.addLevel(group,0);lod.addLevel(new T.Group(),257,.08);lod.position.set(center,0,start);scene.add(lod);
 }
})();

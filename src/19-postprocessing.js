// Render into an HDR buffer for shafts of sunlight, a soft exposure bloom and
// horizon haze. Use the directional shadow atlas to integrate light along each ray.
// Carry a bone identifier in the spare alpha channel of the linear HDR pass.
// Values over 1 are representable in the floating point target. The photo
// plate, display pass and saved images always produce a separate opaque output.
const mountOcclusion={value:0},bones8=[],reproject8=new Float32Array(16*128);
const boneHistory=new T.DataTexture(reproject8,4,128,T.RGBAFormat,T.FloatType);
function registerRig(rig){
 const materials=new Set(),seen=new Set();
 for(let root of [rig.horse,rig.rider])root.traverse(mesh=>{
  if(!mesh.isMesh||mesh.material.transparent||bones8.length>=126||seen.has(mesh.geometry))return;
  seen.add(mesh.geometry);
  const g=mesh.geometry,code=bones8.length+2;
  const data=new Uint8Array(g.attributes.position.count);
  data.fill(root===rig.horse?code+128:code);g.setAttribute('bodyCode',new T.Uint8BufferAttribute(data,1));
  bones8.push({mesh,history:new T.Matrix4()});
  const mat=mesh.material;
  if(materials.has(mat))return;
  materials.add(mat);
  const decorate=mat.onBeforeCompile,tag=mat.customProgramCacheKey();
  mat.onBeforeCompile=function(program,r){
   decorate.call(this,program,r);
   program.vertexShader='attribute float bodyCode; varying float motionCode;\n'+program.vertexShader.replace('void main() {','void main() { motionCode=bodyCode;');
   program.uniforms.mountCut=mountOcclusion;
   program.fragmentShader='uniform float mountCut; varying float motionCode;\n'+program.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a=mod(motionCode,128.);').replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(motionCode>127.&&mountCut>0.){
      float grain8=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      if(grain8<mountCut)discard;
    }`);
  };
  mat.customProgramCacheKey=()=>tag+'-actor-motion'
 })
}
function cinema(){
 let hdr,blurA,blurB,fogTarget,screen=new T.Vector2(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1),full=new T.Scene();
 let quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false;full.add(quad);
 let size={value:new T.Vector2()},view={value:new T.Matrix4()},sunMap={value:null},depth={value:null},raw={value:null},glow={value:null},uStep={value:new T.Vector2()};
 const vert='varying vec2 xy;void main(){xy=uv;gl_Position=vec4(position.xy,0.,1.);}';
 const blur=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{src:{value:null},stride:uStep},vertexShader:vert,
 fragmentShader:`varying vec2 xy; uniform vec2 stride;uniform sampler2D src;
 void main(){
 vec3 col=vec3(0.);
 for(int i=-5;i<=5;i++){
  float a=float(i);
  vec3 pix=texture2D(src,xy+stride*a).rgb;
  if(stride.y==0.)pix=max(pix-.76,vec3(0.));
  col+=min(vec3(5.),pix)*exp(-a*a*.096);
 }
 gl_FragColor=vec4(col*.178,1.);
 }`});
 const finish=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{mistField:{value:null},alleyCenter,lampMap,lampWeight,twilight,planeSample:{value:0},size,raw,depth,glow,sunMap,invProj:view,sunShadow:{value:sun.shadow.matrix},eye:{value:camera.position},solar:sunlight,shine,cloudWash,lunar,tm:propTime,noiseMap:{value:volume}},
 vertexShader:vert,fragmentShader:`
 #include <packing>
 precision highp sampler3D;
 varying vec2 xy; uniform mat4 invProj,sunShadow; uniform vec3 eye,solar,shine;
 uniform sampler2D raw,depth,sunMap,glow,mistField; uniform sampler3D noiseMap;
 uniform float lunar,cloudWash,tm,planeSample,lampWeight,twilight; uniform vec2 size; uniform vec3 alleyCenter; uniform sampler2D lampMap;
 float hash(vec2 q){return fract(52.982*fract(dot(q,vec2(.06711056,.00583715))));}
 vec3 relativeAt(vec2 uv){
  float d=texture2D(depth,uv).r;
  vec4 p=invProj*vec4(2.*uv-1.,d*2.-1.,1.);
  return p.xyz/p.w-eye;
 }
 // Depth-only obscurance. Keep the sample radius in world units; use a
 // spiral with a small rotation per pixel to avoid hard rings on masonry.
 float contactShade(vec3 center, float d, float seed,vec3 norm){
  float radius=clamp(.56+d*.004,.5,.86);
  vec2 axis=vec2(cos(seed*6.28),sin(seed*6.28));
  vec2 footprint=vec2(size.y/size.x,1.)*min(.135,radius/d);
  float total=0.;
  for(int i=0;i<12;i++){
   float k=(float(i)+.86)/12.;
   vec2 uv=xy+footprint*axis*(k*k*.75+k*.25);
   vec3 diff=relativeAt(uv)-center;
   float ds=dot(diff,diff);
   float probe=max(dot(norm,diff)-.003-d*.00028,0.)*inversesqrt(ds+.00003);
   total+=probe*(1.-smoothstep(.035,radius*radius,ds));
   axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
  }
  return 1.-clamp(total*.219,0.,.664)*(1.-smoothstep(28.,61.,d));
 }
 void main(){
 vec3 col=texture2D(raw,xy).rgb;
 float z=texture2D(depth,xy).x;
 vec4 pos=invProj*vec4(xy*2.-1.,z*2.-1.,1.);
 vec3 delta=pos.xyz/pos.w-eye;
 float dist=length(delta);
 vec3 ray=delta/max(.001,dist);
 float looking=max(0.,dot(ray,solar));
 float jitter=hash(gl_FragCoord.xy+planeSample*vec2(11.131,37.77));
 vec3 surfaceN=cross(dFdx(delta),dFdy(delta));
 surfaceN*=inversesqrt(max(dot(surfaceN,surfaceN),.00000000000000001));
 if(dist<61.) col*=contactShade(delta,dist,jitter,surfaceN);
 vec3 world=eye+delta;
 if(lunar>.015){
  vec3 p=world-alleyCenter;
  if(max(abs(p.x),abs(p.z))<55.&&p.y<13.){
   vec4 m=texture2D(lampMap,p.xz/112.+.5);
   vec3 L=vec3((m.y-.5)*22.,m.w*15.-p.y,(m.z-.5)*22.);
   float wrap=clamp(dot(surfaceN,normalize(L+vec3(.00001)))*.76+.46,.1,1.);
   float lamp=m.r*m.r*4.*wrap*(1.-smoothstep(1.,6.4,abs(L.y)));
   lamp*=lampWeight*max(0.,lunar-.015)*1.01523*(.95+.035*sin(tm*4.8+world.z)+.015*sin(tm*15.7))*(1.-smoothstep(48.,114.,dist));
   col+=lamp*vec3(1.51,.44,.083)*(.064+sqrt(max(vec3(0.),col))*.84);
  }
 }else if(dist<310.){
  // Project the solar ray to the moving cloud deck. Subtle warm pools of
  // direct light alternate with cooler, indirect light in the shade.
  float y=max(.13,solar.y);
  vec2 offset=solar.xz*(.055/y);
  vec3 p=vec3(world.x*.000064+offset.x+tm*.00048,.251,world.z*.000064+offset.y+.198-tm*.00016);
  float soft=texture(noiseMap,p).r*.61+texture(noiseMap,p.yzx*2.03+vec3(.711,.187,.419)).r*.39;
  float overlap=smoothstep(.34,.66,soft+.037*cloudWash);
  float nearFade=(1.-smoothstep(174.,310.,dist))*(1.-smoothstep(0.,.015,lunar));
  col*=mix(vec3(1.),mix(vec3(1.138,1.105,1.062),vec3(.739,.824,.952),overlap),nearFade*(1.-cloudWash*.81));
 }
 float farStep=min(51.,dist)*.1;
 vec2 m=texture2D(mistField,xy).rg;
 float light=m.x,mist=m.y;
 float sunlit=(1.-cloudWash*.88)*(1.-lunar*.88);
 float volumeLight=twilight*light*farStep*.00217*sunlit;
 col*=exp(-mist*farStep*(.002+cloudWash*.001));
 col+=mix(vec3(.15,.209,.27),vec3(.04,.07,.13),lunar)*mist*farStep*.0027;
 col+=volumeLight*shine*(.42+2.19*pow(looking,5.)+4.*pow(looking,64.));
 // Thin valley layers scatter the warm key around a cool, shaded base.
 float lowAir=smoothstep(22.,88.,dist)*(1.-smoothstep(147.,351.,dist));
 if(lowAir>.001&&world.y<33.){
  float fold=texture(noiseMap,world*vec3(.00038,.00145,.00038)+vec3(tm*.000283,.0,.19)).r;
  float mask=1.-smoothstep(7.,17.,world.y+fold*8.-4.5);
  float soot=lowAir*mask*(1.-.73*lunar)*(.21+.79*fold)*(1.-smoothstep(19.,91.,eye.y));
  vec3 haze=mix(vec3(.195,.223,.249),shine,clamp(.11+.56*looking*looking,0.,1.));
  col=mix(col,haze,soot*.129);
 }
 col+=texture2D(glow,xy).rgb*.185;
 // A cooler toe for shade and restrained warmth in the highlights.
 float lum=dot(col,vec3(.22,.68,.1));
 col+=vec3(.0018,.004,.0068)*exp(-lum*4.);
 col*=mix(vec3(.92,.99,1.063),vec3(1.032,1.012,.974),smoothstep(.04,.8,lum));
 col*=1.+.34*lunar;
 col=mix(vec3(dot(col,vec3(.235,.686,.079))),col,.862);
 col*=1.018-.175*dot(xy-.5,xy-.5);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>

 }`});
 // The scattered light field is smooth across adjacent rays. Integrate it
 // once per 2x2 pixel footprint, then reconstruct the optical path using
 // full-resolution depth to preserve fine outlines like plumes and grass.
 const fog=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:finish.uniforms,vertexShader:vert,fragmentShader:`
 #include <packing>
 precision highp sampler3D;
 varying vec2 xy;uniform mat4 invProj,sunShadow;uniform vec3 eye;
 uniform sampler2D depth,sunMap;uniform sampler3D noiseMap;
 uniform float tm,planeSample;
 void main(){
  float z=texture2D(depth,xy).x;
  vec4 pos=invProj*vec4(xy*2.-1.,z*2.-1.,1.);
  vec3 delta=pos.xyz/pos.w-eye;
  float dist=length(delta);
  vec3 ray=delta/max(.001,dist);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy+planeSample*vec2(11.131,37.77),vec2(.06711056,.00583715))));
 float light=0.,mist=0.;
 float farStep=min(51.,dist)*.1;
 vec3 origin=(sunShadow*vec4(eye,1.)).xyz;
 vec3 dir=(sunShadow*vec4(ray*farStep,0.)).xyz;
 for(int i=0;i<10;i++){
  float k=float(i)+jitter;
  vec3 shadow=origin+dir*k;
  float direct=1.;
  if(min(min(shadow.x,1.-shadow.x),min(shadow.y,1.-shadow.y))>.002){
   float sd=unpackRGBAToDepth(texture2D(sunMap,shadow.xy));
   direct=smoothstep(-.001,.001,sd-shadow.z);
  }
  vec3 p=eye+ray*farStep*k;
  float m=exp(-max(p.y-3.,0.)*.068)*(.44+.96*texture(noiseMap,p*.0018+vec3(tm*.00069,0.,0.)).r);
  light+=direct*m;mist+=m;
 }

  gl_FragColor=vec4(light,mist,0.,1.);
 }`});
// Resolve subpixel coverage across frames. Store luminance-compressed
// colour and linear camera depth, never the overlay or photographic plate.
const exposed={value:null},history={value:null},previous={value:new T.Matrix4()},trust={value:0},subpixel={value:new T.Vector2()};
let nowImage,ledger,lastImage,known=false,stepIndex=0,lastT=-100;
const saved=new T.Vector2(),poses=new T.Matrix4(),prevEye=V(),prevAim=new T.Quaternion();
const halton=(n,b)=>{let v=0;for(let f=1/b;n;n=floor(n/b),f/=b)v+=(n%b)*f;return v};
const jitterTable=Array.from({length:12},(_,i)=>[halton(i+1,2)-.5,halton(i+1,3)-.5]);
const accumulate=new T.ShaderMaterial({uniforms:{exposed,history,depth,size,subpixel,trust,previous,bodyField:{value:boneHistory},raw},vertexShader:vert,depthTest:false,depthWrite:false,fragmentShader:`
 varying vec2 xy;
 uniform sampler2D exposed,history,depth,bodyField,raw;
 uniform mat4 previous;
 uniform float trust;
 uniform vec2 size,subpixel;
 vec3 opponent(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),c.r-c.b,c.g-(c.r+c.b)*.5);}
 vec3 primary(vec3 v){return vec3(v.x+.5*(v.y-v.z),v.x+.5*v.z,v.x-.5*(v.z+v.y));}
 vec3 sampleLight(vec2 p){return opponent(sqrt(max(texture2D(exposed,p).rgb,vec3(0.))));}
 void main(){
  vec2 px=1./size;
  float z=texture2D(depth,xy).r;
  vec4 point=vec4(xy*2.-1.,z*2.-1.,1.);
  vec4 projected=previous*point;
  float tag=texture2D(raw,xy).a;
  int slot=int(tag+.5)-2;
  bool actor=slot>=0&&slot<126&&abs(tag-float(slot+2))<.016;
  if(actor){
   mat4 m=mat4(texelFetch(bodyField,ivec2(0,slot),0),texelFetch(bodyField,ivec2(1,slot),0),
               texelFetch(bodyField,ivec2(2,slot),0),texelFetch(bodyField,ivec2(3,slot),0));
   projected=m*point;
  }
  vec2 from=.5+.5*projected.xy/max(.00001,projected.w);
  from-=subpixel;
  vec2 motion=(from-xy)*size;
  float speed=length(motion);
  vec2 reach=clamp(from,vec2(0.),vec2(1.));
  vec4 old=texture2D(history,reach);
  vec3 c=sampleLight(xy),a=sampleLight(xy+vec2(px.x,0.)),b=sampleLight(xy-vec2(px.x,0.));
  vec3 d=sampleLight(xy+vec2(0.,px.y)),e=sampleLight(xy-vec2(0.,px.y));
  vec3 mn=min(c,min(min(a,b),min(d,e))),mx=max(c,max(max(a,b),max(d,e)));
  vec3 f=sampleLight(xy+px),g=sampleLight(xy-px),h=sampleLight(xy+vec2(px.x,-px.y)),i=sampleLight(xy+vec2(-px.x,px.y));
  mn=min(mn,min(min(f,g),min(h,i)));mx=max(mx,max(max(f,g),max(h,i)));
  vec3 crossMean=(a+b+d+e+c)*.2;
  vec3 mean=(crossMean*5.+f+g+h+i)/9.;
  vec3 sigma=sqrt(max(vec3(.0000001),(c*c+a*a+b*b+d*d+e*e+f*f+g*g+h*h+i*i)/9.-mean*mean));
  // Clip stale colour in a box fitted to the current neighbourhood.
  vec3 expand=vec3(.005,.006,.006);
  float k=mix(2.22,1.52,smoothstep(.6,12.,speed));
  vec3 lo=max(mn,mean-k*sigma)-expand,hi=min(mx,mean+k*sigma)+expand;
  vec3 halfBox=(hi-lo)*.5,centre=.5*(hi+lo);
  vec3 diff=opponent(old.rgb)-centre;
  vec3 v=abs(diff)/halfBox;
  float excess=max(max(v.x,v.y),v.z);
  vec3 clipped=centre+diff/max(1.,excess);
  float w=trust;
  float expected=projected.w/max(.00032,11.764706-11.764383*z);
  float depthMismatch=abs(expected-old.w)/(max(expected,.01)+.6);
  float reset=smoothstep(.019,.18,depthMismatch);
  w*=1.-reset*mix(.06,.62,smoothstep(.4,8.,speed));
  w*=1.-.42*smoothstep(2.,6.,excess);
  if(actor)w*=1.-.53*smoothstep(.011,.11,depthMismatch);
  else w*=1.-.38*smoothstep(.029,.22,depthMismatch)*smoothstep(1.,10.,speed);
  w*=1.-.36*smoothstep(12.,50.,speed);
  w*=1.-.234*smoothstep(1.,8.,speed);
  if(any(notEqual(reach,from))||projected.w<=0.)w=0.;
  // A small current-frame reconstruction reduces crawl without losing chain mail.
  vec3 frame=mix(c,crossMean,.059+(.187*(1.-w)));
  vec3 outColor=mix(frame,clipped,w);
  float linearZ=1./max(.00032,11.764706-11.764383*z);
  gl_FragColor=vec4(max(primary(outColor),vec3(0.)),linearZ);
 }`});
const display=new T.ShaderMaterial({uniforms:{history,size},depthWrite:false,depthTest:false,vertexShader:vert,
 fragmentShader:`
 varying vec2 xy;uniform sampler2D history;uniform vec2 size;
 void main(){
  vec2 px=1./size;
  vec3 c=texture2D(history,xy).rgb;
  vec3 e=texture2D(history,xy+vec2(px.x,0.)).rgb,w=texture2D(history,xy-vec2(px.x,0.)).rgb;
  vec3 n=texture2D(history,xy+vec2(0.,px.y)).rgb,s=texture2D(history,xy-vec2(0.,px.y)).rgb;
  vec3 detail=c-(n+s+w+e)*.25;
  float strength=.403/(1.+1.17*dot(abs(detail),vec3(1.)));
  c=max(c+clamp(detail*strength,vec3(-.032),vec3(.042)),vec3(0.));
  gl_FragColor=vec4(c*c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)*.004;
 }`});
function openFrame(w,h){
 if(!nowImage||nowImage.width!==w||nowImage.height!==h){
  nowImage?.dispose();lastImage?.dispose();ledger?.dispose();
  nowImage=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthBuffer:false});
  exposed.value=nowImage.texture;lastImage=nowImage.clone();ledger=nowImage.clone();known=false
 }
 // A new view has no history to average a subpixel offset against.
 const continuous=known&&t-lastT<.118&&prevEye.distanceToSquared(camera.position)<5&&abs(prevAim.dot(camera.quaternion))>.997;
 const q=continuous?jitterTable[stepIndex++%jitterTable.length]:[0,0];
 const p=camera.projectionMatrix;
 saved.set(p.elements[8],p.elements[9]);
 subpixel.value.set(q[0]*.92/w,q[1]*.92/h);
 p.elements[8]+=q[0]*1.84/w;p.elements[9]+=q[1]*1.84/h;
 camera.projectionMatrixInverse.copy(p).invert()
}
const invPose=new T.Matrix4(),rebuilt=new T.Matrix4();
function completeFrame(){
 let offset=0;
 for(const {mesh,history} of bones8){
  invPose.copy(mesh.matrixWorld).invert().multiply(view.value);
  rebuilt.multiplyMatrices(poses,history).multiply(invPose).toArray(reproject8,offset);
  offset+=16;history.copy(mesh.matrixWorld)
 }
 boneHistory.needsUpdate=true;
 previous.value.multiplyMatrices(poses,view.value);
 trust.value=known&&t-lastT<.118&&prevEye.distanceToSquared(camera.position)<5&&abs(prevAim.dot(camera.quaternion))>.997?.887:0;
 prevAim.copy(camera.quaternion);
 prevEye.copy(camera.position);known=true;lastT=t;
 let p=camera.projectionMatrix;
 p.elements[8]=saved.x;p.elements[9]=saved.y;
 camera.projectionMatrixInverse.copy(p).invert();
 poses.multiplyMatrices(p,camera.matrixWorldInverse);
 history.value=lastImage.texture;quad.material=accumulate;
 renderer.setRenderTarget(ledger);renderer.render(full,ortho);
 let transfer=lastImage;lastImage=ledger;ledger=transfer;
 history.value=lastImage.texture;quad.material=display;
 renderer.setRenderTarget(null);renderer.render(full,ortho)
}

 const available=renderer.extensions.has('EXT_color_buffer_float')&&renderer.extensions.has('OES_texture_float_linear');
 return function paint(plate=null,sample=0,live=false){
 const temporal=live&&quality>=.9&&available&&!plate&&!paused;
 if(!temporal)known=false;
 finish.uniforms.planeSample.value=sample;
 skySample.value=(temporal||plate)?sample:0;

 if(!available||quality<.9){renderer.render(scene,camera);return}
 renderer.getDrawingBufferSize(screen);size.value.copy(screen);
 if(!hdr||hdr.width!==screen.x||hdr.height!==screen.y){
 hdr?.dispose();fogTarget?.dispose();blurA?.dispose();blurB?.dispose();
 let w=screen.x,h=screen.y;
 hdr=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:0,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});
 blurA=new T.WebGLRenderTarget(max(1,w>>2),max(1,h>>2),{type:T.HalfFloatType,depthBuffer:false});blurB=blurA.clone();
 fogTarget=new T.WebGLRenderTarget(max(1,w>>1),max(1,h>>1),{type:T.HalfFloatType,depthBuffer:false});
 finish.uniforms.mistField.value=fogTarget.texture;
 depth.value=hdr.depthTexture;raw.value=hdr.texture;glow.value=blurB.texture
 }
 if(temporal)openFrame(screen.x,screen.y);
 renderer.setRenderTarget(hdr);renderer.render(scene,camera);
 quad.material=blur;blur.uniforms.src.value=hdr.texture;uStep.value.set(1.4/blurA.width,0);
 renderer.setRenderTarget(blurA);renderer.render(full,ortho);
 blur.uniforms.src.value=blurA.texture;uStep.value.set(0,1.4/blurB.height);
 renderer.setRenderTarget(blurB);renderer.render(full,ortho);
 view.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
 sunMap.value=sun.shadow.map?.texture;
 quad.material=fog;renderer.setRenderTarget(fogTarget);renderer.render(full,ortho);
 quad.material=finish;
 if(temporal){
  renderer.setRenderTarget(nowImage);renderer.render(full,ortho);completeFrame()
 }else if(plate){
  // Each sample contributes radiance before tone mapping and output encoding.
  const clear=renderer.autoClear;
  renderer.autoClear=!sample;renderer.setRenderTarget(plate);
  finish.transparent=true;finish.blending=T.AdditiveBlending;
  renderer.render(full,ortho);
  finish.transparent=false;finish.blending=T.NormalBlending;
  renderer.setRenderTarget(null);renderer.autoClear=clear
 }else{
  renderer.setRenderTarget(null);renderer.render(full,ortho)
 }
 }
}
const paint=cinema();

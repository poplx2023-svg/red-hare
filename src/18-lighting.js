// Estimate an angular horizon at every 2 m terrain vertex. A WebGPU compute
// pass traces 24 azimuths across the relief, trees and structures, then hands
// two packed sets of four directions to the Three.js terrain vertex shader.
// The result is static. Sun angle, cloud cover and local shadows stay dynamic.
const skylight={mode:'Preparing',fade:{value:0},readyAt:Infinity,elapsed:0};
function bakeShelter(){
 const n=N+1,points=n*n,axis=8,taps=13,paths=axis*3;
 const surface=new Float32Array(points),dx=new Float32Array(paths*taps*4);
 surface.set(heights);
 function occluder(x,z,w,d,top,soft){
  const left=max(0,Math.ceil((x+extent-w)/step)),right=min(N,floor((x+extent+w)/step));
  const north=max(0,Math.ceil((z+extent-d)/step)),south=min(N,floor((z+extent+d)/step));
  for(let j=north;j<=south;j++)for(let i=left;i<=right;i++){
   let ix=i+j*n,v=top;
   if(soft){
    let a=(i*step-extent-x)/w,b=(j*step-extent-z)/d;
    v=heights[ix]+max(0,top-heights[ix])*sqrt(max(0,1-a*a-b*b))
   }
   surface[ix]=max(surface[ix],v)
  }
 }
 for(let ob of obstacles){
  if(!ob.active||ob.h<1.15||ob.w<.47&&ob.d<.47)continue;
  occluder(ob.x,ob.z,max(1,ob.w),max(1,ob.d),ob.base+ob.h*.92,false)
 }
 for(let o of groveData)occluder(o.x,o.z,o.h*2.63,o.h*2.63,o.y+o.h*4.35,true);
 const spans=[1,2,3,4,5,6,8,11,15,20,27,37,51];
 for(let k=0;k<paths;k++){
  let a=(k-1)*TAU/paths;
  for(let i=0;i<taps;i++){
   let x=Math.round(cos(a)*spans[i]),z=Math.round(sin(a)*spans[i]);
   dx.set([x,z,1/(step*hypot(x,z)),0],(k*taps+i)*4)
  }
 }
 let a=new T.Uint8BufferAttribute(new Uint8Array(points*4),4,true);
 let b=new T.Uint8BufferAttribute(new Uint8Array(points*4),4,true);
 terrain.setAttribute('skyEast',a);terrain.setAttribute('skyWest',b);
 const base=floorMat.onBeforeCompile;
 floorMat.onBeforeCompile=shader=>{
  base(shader);
  shader.uniforms.hSun=sunlight;shader.uniforms.hTwilight=twilight;shader.uniforms.hAmount=skylight.fade;
  shader.vertexShader='attribute vec4 skyEast,skyWest;uniform vec3 hSun;varying vec2 shelterLight;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vec4 w=vec4(hSun.x,(hSun.x+hSun.z)*.70710678,hSun.z,(hSun.z-hSun.x)*.70710678);
  w*=inversesqrt(max(.00001,dot(hSun.xz,hSun.xz)));
  vec4 mask=step(vec4(0.),w),s=mix(skyWest,skyEast,mask);
  vec4 k=max(vec4(0.),abs(w)-.68);
  float cut=dot(k,s)/max(.00001,dot(k,vec4(1.)));
  float direct=smoothstep(cut-.096,cut+.094,hSun.y);
  float canopy=dot(skyEast,skyEast)+dot(skyWest,skyWest);
  shelterLight=vec2(direct,clamp(canopy*.125,0.,1.));`);
  shader.fragmentShader='varying vec2 shelterLight;uniform float hAmount,hTwilight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
  float ambient=1.-.62*shelterLight.y;
  float distant=smoothstep(16.,37.,length(vViewPosition));
  float veil=hTwilight*(1.-shelterLight.x)*distant*(1.-.69*moisture);
  outgoingLight*=mix(vec3(1.),ambient*mix(vec3(1.),vec3(.32,.415,.56),veil),hAmount);
  #include <opaque_fragment>`)
 };
 let begin=performance.now();
 function install(data,mode){
  for(let i=0;i<points;i++){
   let h=i*8,k=i*4;
   for(let j=0;j<4;j++){
    a.array[k+j]=data[h+j];b.array[k+j]=data[h+j+4]
   }
  }
  a.needsUpdate=b.needsUpdate=true;
  skylight.mode=mode;skylight.elapsed=performance.now()-begin;skylight.readyAt=t
 }
 // A lower-cost fallback uses the eight central rays. It also covers
 // environments where WebGPU exists but the adapter is unavailable.
 function simple(){
  let out=new Uint8Array(points*8);
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   let index=j*n+i,h=heights[index]+.21;
   for(let s=0;s<8;s++){
    let top=0;
    for(let l=0;l<taps;l+=2){
     let p=((s*3+1)*taps+l)*4,x=i+dx[p],z=j+dx[p+1];
     if(x>=0&&x<n&&z>=0&&z<n)top=max(top,(surface[x+z*n]-h)*dx[p+2])
    }
    out[index*8+s]=Math.round(top/sqrt(1+top*top)*255)
   }
  }
  install(out,'CPU')
 }
 async function measure(){
  if(!navigator.gpu)return simple();
  let adapter=await navigator.gpu.requestAdapter();
  if(!adapter||adapter.info?.isFallbackAdapter)return simple();
  let device=await adapter.requestDevice();
  const storage=GPUBufferUsage.STORAGE,copy=GPUBufferUsage.COPY_DST;
  try{
   const input=values=>{
    let buf=device.createBuffer({size:values.byteLength,usage:storage|copy});
    device.queue.writeBuffer(buf,0,values);return buf
   };
   const bytes=points*8;
   let result=device.createBuffer({size:bytes,usage:storage|GPUBufferUsage.COPY_SRC});
   let staging=device.createBuffer({size:bytes,usage:copy|GPUBufferUsage.MAP_READ});
   const module=device.createShaderModule({code:`
    @group(0) @binding(0) var<storage,read> terrain:array<f32>;
    @group(0) @binding(1) var<storage,read> skyline:array<f32>;
    @group(0) @binding(2) var<storage,read> path:array<vec4f>;
    @group(0) @binding(3) var<storage,read_write> outputHorizon:array<vec2u>;
    @compute @workgroup_size(8,8)
    fn measure(@builtin(global_invocation_id) loc:vec3u){
     let size=${n}u;
     if(loc.x>=size||loc.y>=size){return;}
     let idx=loc.x+loc.y*size;
     let h=terrain[idx]+0.21;
     var level:array<f32,8>;
     for(var k=0u;k<8u;k++){
      var value=0.0;
      for(var r=0u;r<3u;r++){
       var highest=0.0;
       for(var m=0u;m<${taps}u;m++){
        let ray=path[(3u*k+r)*${taps}u+m];
        let px=vec2i(loc.xy)+vec2i(ray.xy);
        if(all(px>=vec2i(0))&&all(px<vec2i(i32(size)))){
         let y=skyline[u32(px.x)+u32(px.y)*size];
         highest=max(highest,(y-h)*ray.z);
        }
       }
       value+=highest*inverseSqrt(1.0+highest*highest);
      }
      level[k]=value/3.0;
     }
     let a=pack4x8unorm(vec4f(level[0],level[1],level[2],level[3]));
     let b=pack4x8unorm(vec4f(level[4],level[5],level[6],level[7]));
     outputHorizon[idx]=vec2u(a,b);
    }`});
   const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'measure'}});
   const entries=[input(heights),input(surface),input(dx),result].map((buffer,binding)=>({binding,resource:{buffer}}));
   const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries});
   const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass();
   pass.setPipeline(pipeline);pass.setBindGroup(0,group);
   pass.dispatchWorkgroups(Math.ceil(n/8),Math.ceil(n/8));pass.end();
   encoder.copyBufferToBuffer(result,0,staging,0,bytes);
   device.queue.submit([encoder.finish()]);
   await staging.mapAsync(GPUMapMode.READ);
   const out=new Uint8Array(staging.getMappedRange());
   if(!out.some(v=>v>64))throw Error('Empty horizon map');
   install(out,'WebGPU');staging.unmap()
  }finally{device.destroy()}
 }
 measure().catch(()=>simple())
}

// Draw only the terrain in the view frustum. Share the original height, UV,
// soil and shading data. Every perimeter vertex is present at both resolutions,
// so that adjoining patches cannot open a crack along their shared edge.
function groundTiles(){
 const tiles=[],stride=N+1,cells=60;
 function geometry(near,ix,iz,sphere){
  let g=new T.BufferGeometry(),idx=[];
  for(const [key,attr] of Object.entries(terrain.attributes))g.setAttribute(key,attr);
  const step=near?1:4;
  function square(k){idx.push(k,k+stride,k+1,k+stride,k+stride+1,k+1)}
  for(let z=0;z<cells;z+=step)for(let x=0;x<cells;x+=step){
   let k=(iz+z)*stride+ix+x;
   if(near){square(k);continue}
   const mid=k+(stride+1)*2;
   // Keep fords, roads and shorelines at their original resolution.
   if(roadBand[mid]<7.9||heights[mid]<1.61){
    for(let j=0;j<4;j++)for(let i=0;i<4;i++)square(k+i+j*stride);continue
   }
   // A four-sided fan gives exactly the same 2 m edge samples as the full mesh.
   for(let i=0;i<4;i++){
    let l=k+stride*i,r=l+4,u=k+i,d=u+stride*4;
    idx.push(l,l+stride,mid, r+stride,r,mid, u+1,u,mid, d,d+1,mid)
   }
  }
  g.setIndex(idx);
  g.boundingSphere=sphere;
  return g
 }
 for(let x=0;x<N;x+=cells)for(let z=0;z<N;z+=cells){
  let lo=Infinity,hi=-Infinity;
  for(let j=0;j<=cells;j++)for(let i=0;i<=cells;i++){
   const h=heights[(z+j)*stride+x+i];lo=min(lo,h);hi=max(hi,h)
  }
  const center=V((x+cells*.5)*step-extent,(lo+hi)*.5,(z+cells*.5)*step-extent);
  const sphere=new T.Sphere(center,sqrt(2*(cells*.5*step)**2+((hi-lo)*.5)**2)+.01);
  let near=geometry(true,x,z,sphere),coarse=geometry(false,x,z,sphere),mesh=put(near,floorMat,0,0,0,false);
  tiles.push({near,coarse,mesh,center})
 }
 scene.remove(land);
 return ()=>{
  for(let tile of tiles){
   let dx=max(0,abs(P.x-tile.center.x)-60),dz=max(0,abs(P.z-tile.center.z)-60);
   tile.mesh.geometry=dx*dx+dz*dz<181**2?tile.near:tile.coarse
  }
 }
}

// Shrink one crown inside the other as the detailed boughs take over.
// No screen-space stipple remains on the silhouette, even in fast mode.
const screenSight={value:0};
const cameraPatch={value:new T.Vector2()};
function blendWoods(mat,impostor,card=false){
 const decorate=mat.onBeforeCompile,tag=mat.customProgramCacheKey();
 mat.onBeforeCompile=function(s,r){
  decorate.call(this,s,r);s.uniforms.walker=cameraPatch;s.uniforms.playerDepth=screenSight;
  s.vertexShader='uniform vec2 walker;varying float toCard;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float hTree=length(instanceMatrix[0].xyz)${card?'/14.':''};
   float cut=64.+18.*hTree;
   float morph=smoothstep(cut-23.,cut-6.,length(walker-instanceMatrix[3].xz));
   toCard=${impostor?'morph':'1.-morph'};
   float width=smoothstep(.018,.65,toCard);
   transformed.xz*=width;
   ${card?'transformed.y*=width;':impostor?'':'transformed.y=mix(5.38,transformed.y,width);'}
  `);
  s.fragmentShader='uniform float playerDepth;varying float toCard;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    if(toCard<.017)discard;
    if(playerDepth>0.&&vViewPosition.z<playerDepth-.34){
     vec2 range=vViewPosition.xy/max(.01,vViewPosition.z);
     float clear=min(1.,length(range*vec2(4.4,2.9)));
     if(vViewPosition.z<mix(playerDepth-.34,1.44,clear*clear))discard;
    }`)
  if(impostor){
   s.uniforms.wash8=cloudWash;
   s.fragmentShader='uniform float wash8;\n'+s.fragmentShader.replace('#include <fog_fragment>',`#include <fog_fragment>
     float ridge8=smoothstep(139.,388.,vFogDepth)*(1.-.59*smoothstep(27.,77.,cameraPosition.y));
     gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*vec3(.316,.359,.409),.846*ridge8*(1.-.55*wash8));`);
  }
 };
 mat.customProgramCacheKey=()=>tag+'-canopy-'+impostor+'-'+card
}
// Draw the trees within reach of the chase rig as a separate layer.
// Fade the whole tree as the camera slips inside its crown. Resolve a
// limb crossing the player with a soft mask, retaining its ground shadow.
function screenTree(material){
 const mat=material.clone();
 mat.transparent=true;mat.forceSinglePass=true;mat.depthWrite=true;
 const prepare=material.onBeforeCompile;
 mat.onBeforeCompile=function(s,r){
  prepare.call(this,s,r);
  s.uniforms.playerDepth=screenSight;
  s.vertexShader='varying float treeWeight;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 toStem=cameraPosition-instanceMatrix[3].xyz;
    float tall=length(instanceMatrix[0].xyz);
    float eyeRange=length(vec3(toStem.x,max(0.,abs(toStem.y)-6.1*tall),toStem.z));
    treeWeight=smoothstep(2.08+.46*tall,3.13+.64*tall,eyeRange);
  `);
  s.fragmentShader='varying float treeWeight; uniform float playerDepth;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
    float treeAlpha=treeWeight;
    if(playerDepth>0.&&vViewPosition.z<playerDepth+.02){
     vec2 windowPos=vViewPosition.xy/max(.01,vViewPosition.z);
     float outside=smoothstep(.12,1.,length(windowPos*vec2(3.01,2.68)));
     float edge=mix(playerDepth+.02,min(2.73,playerDepth),outside);
     treeAlpha*=smoothstep(max(.08,edge-1.16),max(.09,edge),vViewPosition.z);
    }
    if(treeAlpha<.014)discard;
  `).replace('#include <opaque_fragment>','#include <opaque_fragment>\ngl_FragColor.a=treeAlpha;')
 };
 mat.customProgramCacheKey=()=>material.type+'-occlusion8';
 return mat
}
const screenLeaves=screenTree(leafM),screenBark=screenTree(barkM);
for(let s of species){
 const trunk=batch(s.trunk.geometry,screenBark,144),crown=batch(s.crown.geometry,screenLeaves,144);
 trunk.renderOrder=.52;crown.renderOrder=.54;
 s.screen={trunk,crown};bushes.push(trunk,crown)
}
blendWoods(leafM,false);blendWoods(barkM,false);
blendWoods(distantCrown.material,true,true);blendWoods(distantTrunk.material,true);
// Project the lanterns' illumination on the streets. A cached irradiance map
// stores brightness, average horizontal light vector, and lamp height. The
// final pass combines these values with world position and surface normal.
const alleyCenter={value:V()},lampMap={value:null};
let litSite=null;
function streetLight(s){
 if(s===litSite)return;
 const n=256,size=112,stride=n/size;
 if(!s.illumination){
  const texels=new Uint8Array(n*n*4),field=new Float32Array(n*n*4);
  for(let [x,y,z,k] of s.obj.glow){
   let cx=(x+size*.5)*stride,cz=(z+size*.5)*stride;
   let r=6.2*k+1.3,u=r*stride;
   for(let j=max(0,floor(cz-u));j<min(n,cz+u);j++)for(let i=max(0,floor(cx-u));i<min(n,cx+u);i++){
    let dx=(cx-i-.5)/stride,dz=(cz-j-.5)/stride,q=dx*dx+dz*dz;
    if(q>=r*r)continue;
    let b=4.6*k*k*(1-q/(r*r))**2/(1.6+q);
    let p=(i+j*n)*4;
    field[p]+=b;field[p+1]+=b*dx;field[p+2]+=b*dz;field[p+3]+=b*y
   }
  }
  for(let i=0;i<field.length;i+=4){
   let v=max(1e-6,field[i]);
   texels[i]=clamp(sqrt(v*.25))*255;
   texels[i+1]=clamp(.5+field[i+1]/(v*22))*255;
   texels[i+2]=clamp(.5+field[i+2]/(v*22))*255;
   texels[i+3]=clamp(field[i+3]/(v*15))*255
  }
  let map=new T.DataTexture(texels,n,n,T.RGBAFormat);
  map.minFilter=map.magFilter=T.LinearFilter;map.needsUpdate=true;
  s.illumination=map
 }
 litSite=s;lampMap.value=s.illumination;alleyCenter.value.set(s.x,s.y,s.z)
}

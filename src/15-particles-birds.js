// A single instanced, camera-facing atlas for debris, breath, rain and airborne particles.
function makeEffects(T,scene){
  const canvas=document.createElement('canvas'),s=128, r=Math.random, TAU=2*Math.PI,
        sin=Math.sin,cos=Math.cos,min=Math.min,max=Math.max,clamp01=v=>max(0,min(1,v));
  canvas.width=4*s;canvas.height=2*s;
  const g=canvas.getContext('2d');
  function cell(i,draw){
    g.save();g.translate((i%4+.5)*s,((i>>2)+.5)*s);
    g.beginPath();g.rect(-62,-62,124,124);g.clip();g.fillStyle=g.strokeStyle='#fff';draw();g.restore();
  }
  function haze(x,y,radius,peak,stop=.38){
    const grad=g.createRadialGradient(x,y,0,x,y,radius);
    grad.addColorStop(0,'rgba(255,255,255,'+peak+')');
    grad.addColorStop(stop,'rgba(255,255,255,'+peak*.53+')');
    grad.addColorStop(1,'rgba(255,255,255,0)');
    g.fillStyle=grad;g.fillRect(x-radius,y-radius,2*radius,2*radius);
  }
  function poly(points,c='#fff'){
    g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=c;g.fill();
  }
  cell(0,()=>{
    haze(0,0,61,.34);
    for(let i=0;i<140;i++){
      const d=r()**.45*51,u=r()*TAU;
      haze(cos(u)*d,sin(u)*d,(.21+r()*.48)*(61-d),.04+.17*r());
    }
  });
  cell(1,()=>{g.scale(.55,1);haze(0,-6,55,.87);poly([[0,-56],[13,-21],[0,58],[-13,-19]]);});
  cell(2,()=>{haze(0,8,44,.46);poly([[2,-54],[-22,9],[-17,28],[0,36],[24,20]],'#ffffffe0');});
  cell(3,()=>{
    poly([[-9,-57],[6,-36],[14,-54],[40,13],[24,57],[8,42],[-9,56],[-29,23],[-33,-13]],'#d6b68b');
    poly([[-9,-57],[0,43],[-9,56],[-29,23],[-33,-13]],'#855a39');
    poly([[6,-36],[14,-54],[40,13],[24,57]],'#efd0a3');
  });
  cell(4,()=>{
    poly([[-1,-59],[10,-33],[21,-35],[32,-7],[43,-9],[30,15],[29,24],[1,43],[-25,25],[-37,5],[-26,0],[-33,-26],[-19,-23]],'#ffe29b');
    poly([[-1,-59],[10,-33],[21,-35],[32,-7],[43,-9],[30,15],[29,24],[1,43],[3,-10]],'#d5a65e');
    poly([[-1,-55],[-3,56],[1,56],[3,0]],'#a0673a');
  });
  cell(5,()=>{haze(0,0,59,.57,.2);haze(0,0,22,1);haze(0,0,14,1);});
  cell(6,()=>{
    const grad=g.createLinearGradient(0,-60,0,60);
    grad.addColorStop(0,'#ffffff00');grad.addColorStop(.54,'#ffffffd8');grad.addColorStop(1,'#ffffff00');
    g.fillStyle=grad;g.fillRect(-38,-60,76,120);
  });
  const atlas=new T.CanvasTexture(canvas);atlas.colorSpace=T.SRGBColorSpace;
  const count=1984,geom=new T.InstancedBufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));
  geom.setIndex([0,1,2,0,2,3]);
  geom.instanceCount=0;
  const attrs=['puff','form','tint'].map(k=>{
    const a=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage);
    geom.setAttribute(k,a);return a;
  });
  const mat=new T.ShaderMaterial({
    uniforms:{atlas:{value:atlas}},transparent:true,depthWrite:false,
    vertexShader:`
      attribute vec4 puff, form, tint;
      varying vec2 st;
      varying vec4 shade;
      void main(){
        vec4 m=viewMatrix*vec4(puff.xyz,1.);
        vec2 axis=vec2(sin(form.z),cos(form.z));
        if(form.w>.5)axis=normalize((viewMatrix*vec4(-3.,19.,-.82,0.)).xy+vec2(.0001));
        vec2 d=position.xy*form.xy;
        m.xy+=axis*d.y+vec2(axis.y,-axis.x)*d.x;
        gl_Position=projectionMatrix*m;
        vec2 tile=vec2(mod(puff.w,4.),1.-floor(puff.w*.25));
        st=(tile+position.xy*.486+.5)*vec2(.25,.5);
        shade=vec4(tint.rgb,tint.a*smoothstep(.7,2.8,-m.z));
      }`,
    fragmentShader:`
      uniform sampler2D atlas;
      varying vec2 st;
      varying vec4 shade;
      void main(){
        gl_FragColor=texture2D(atlas,st)*shade;
        if(gl_FragColor.a<.003)discard;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const sprites=new T.Mesh(geom,mat);sprites.frustumCulled=false;sprites.renderOrder=2;scene.add(sprites);
  let used=0,slot=0;
  function emit(i,x,y,z,w,h,angle,R,G,B,a,rain=0){
    if(used>=count||a<.004)return;
    attrs[0].setXYZW(used,x,y,z,i);attrs[1].setXYZW(used,w,h,angle,rain);
    attrs[2].setXYZW(used++,R,G,B,a);
  }
  const pool=Array.from({length:404},()=>({life:0}));
  const speeds=[.61,5.7,2.54,4.6],lift=[.81,5.42,3.19,5.37],ages=[1.75,.39,.68,.97],sizes=[.44,.09,.034,.074];
  function burst(x,y,z,n,k=0){
    for(let i=0;i<n;i++){
      const p=pool[slot],a=r()*TAU,mag=speeds[k]*(.19+.81*r());
      slot=(slot+1)%pool.length;
      p.k=k;p.x=x+.19*(r()-.5);p.y=y+(k===0?.038+r()*.039:.05);p.z=z+.19*(r()-.5);
      p.vx=cos(a)*mag;p.vy=lift[k]*(.22+.78*r());p.vz=sin(a)*mag;
      p.life=p.max=ages[k]*(.56+.44*r());
      p.size=sizes[k]*(.55+.77*r());p.rot=a;
      if(!k){
        const force=clamp01((H.speed-1.1)*.072);
        p.vx=p.vx*1.12+sin(H.yaw)*(.24+force*.72);
        p.vz=p.vz*1.12+cos(H.yaw)*(.24+force*.72);
        p.vy*=.56+.57*force;p.size*=.69+.34*force
      }
    }
  }
  const leaves=Array.from({length:38},()=>({u:r()*30,v:r()*30,h:r()*11,a:r()*TAU}));
  const rain=Array.from({length:960},()=>({u:r()*26,v:r()*26,h:r()*15,a:r()}));
  const motes=Array.from({length:136},()=>({u:r()*22,v:r()*22,h:r()*8,a:r()*TAU}));
  const wrap=(x,b)=>x-b*Math.floor(x/b), around=(x,p,b)=>p+wrap(x-p+b*.5,b)-b*.5;
  function update(el){
    used=0;
    const illum=(1-night*.79)*(1-wet*.41),air=(1-wet*.92),x0=P.x,z0=P.z,y0=P.y,
      lens=camera.position,xx=camera.matrixWorld.elements,
      swirl=sin(t*.23),u=t*.62+1.41*swirl,v=t*.2+.56*cos(t*.37);
    for(const p of pool){
      if(p.life<=0||(p.life-=el)<=0)continue;
      const k=p.k,f=p.life/p.max,a=1-f;
      p.vy-=el*(k?10.7:.28);
      p.x+=(p.vx+(k?0:.42))*el;p.y+=p.vy*el;p.z+=p.vz*el;
      if(k===0){
        let w=p.size*(.3+2.81*Math.sqrt(a));
        emit(0,p.x,p.y,p.z,w*1.34,w*(.38+.47*a),.23*sin(p.rot)+a*.56,
         illum*.46,illum*.31,illum*.184,.254*f*f*air*(.45+.55*min(1,a*21)));
      }else if(k===1){
        const vx=p.vx*xx[0]+p.vy*xx[1]+p.vz*xx[2],vy=p.vx*xx[4]+p.vy*xx[5]+p.vz*xx[6];
        emit(1,p.x,p.y,p.z,.036,p.size*(1+f),Math.atan2(-vx,-vy),5.6,1.62*f,.11*f,min(1,3*f));
      }else if(k===2){
        emit(2,p.x,p.y,p.z,p.size,p.size*1.63,p.rot+a,illum*.84,illum*.93,illum*1.1,.87*min(1,f*4));
      }else emit(3,p.x,p.y,p.z,p.size*.62,p.size*1.71,p.rot+10*a,illum*.71,illum*.52,illum*.38,min(1,f*4));
    }
    for(const b of sites){
      if(b.kind!=='camp'&&b.kind!=='village')continue;
      const tent=b.kind==='camp',x=b.x+(tent?5.63:-11.04),y=b.y+(tent?1.74:5.14),z=b.z+(tent?-1.12:-6.27);
      const d=Math.hypot(x0-x,z0-z),fade=clamp01((175-d)/56);
      if(!fade)continue;
      for(let i=0;i<19;i++){
        const f=wrap(t*.095+i/19+x*.046,1),q=TAU*f+t*.65,
          w=.32+f*2.27,x1=x+(5+wet*4+swirl)*f*f+.61*f*sin(q),y1=y+f*9.6,z1=z+f*(1.48+.61*cos(q)),
          alpha=(1-f)**1.37*.21*fade;
        emit(0,x1,y1,z1,w*1.17,w,q,illum*.61,illum*.59,illum*.54,alpha);
      }
      if(tent){
        emit(5,x,y-.15,z,2.21,1.93,0,3.7,1.12,.058,.39+.06*sin(t*17));
        for(let i=0;i<9;i++){
          const a=wrap(i*.371+t*.65,1);
          emit(1,x+.29*sin(i*4+t*2)+a*a,y+.29+a*1.45,z+.24*cos(i+t*2),.027,.064,-.42,3.6,.71,.034,1-a);
        }
      }
    }
    for(const b of leaves){
      const x=around(b.u+u+.56*sin(t+b.a),x0,30),z=around(b.v+v+.67*cos(t*.91+b.a),z0,30),
        f=wrap(b.h-t*(.55+.032*b.a),11),d=Math.hypot(x-x0,z-z0),alpha=clamp01((14.7-d)*.32)*clamp01((11-f)*.71)*clamp01(f*2);
      if(alpha<.01)continue;
      const a=t*1.75+b.a,shade=illum*(.87+.23*cos(a*2.7));
      emit(4,x,ground(x,z)+f,z,.067*(.26+.78*Math.abs(cos(a))),.107,a+.52*sin(a*1.31),shade,shade*(.18+b.a*.055),shade*.093,alpha*.92);
    }
    for(const b of motes){
      const x=around(b.u+u*.53,x0,22),z=around(b.v+v*.68,z0,22),y=y0+b.h-.7+.47*sin(t*.91+b.a),
        d=Math.hypot(x-x0,z-z0),a=.5+.5*sin(t*1.42+b.a*5);
      emit(5,x,y,z,.036,.036,0,2.4,1.66,.75,.68*air*a*a*clamp01((10.88-d)*.39));
    }
    if(wet>.4){
      const q=(wet-.4)/.6;
      for(let j=0;j<rain.length*q;j++){
        const b=rain[j],x=around(b.u+t*3,lens.x,26),z=around(b.v+t*.82,lens.z,26),y=lens.y+wrap(b.h-t*19,15)-7;
        emit(6,x,y,z,.012+b.a*.013,.16+b.a*.14,0,.55*illum,.72*illum,.85*illum,.16+b.a*.13,1);
      }
    }
    geom.instanceCount=used;
    for(const attr of attrs){attr.clearUpdateRanges();attr.addUpdateRange(0,used*4);attr.needsUpdate=true;}
  }
  return {burst,update};
}

// Local wetland and migration behaviour. Shapes are stored once per species.
function createWildlife(T,scene){
  const randomBird=rng(895407),between=(a,b)=>a+(b-a)*randomBird(),{sin,cos,abs,hypot,min,max,atan2}=Math;
  const tau=2*Math.PI,clamp01=v=>min(1,max(v,0)),ease=v=>v*v*(3-2*v),curve=v=>ease(clamp01(v));
  const mix=(a,b,v)=>a+(b-a)*v;
  const matrix=new T.Matrix4(),upright=new T.Vector3(0,1,0),rotation=new T.Quaternion(),scale=new T.Vector3(),xyz=new T.Vector3();

  // Local z follows the bill. The arm, wrist and fingers travel in separate arcs.
  const skin=`
    attribute vec2 anatomy;
    attribute vec4 gait;
    vec3 neck(float u){
      #ifdef MIGRANT
        return vec3(0.,.053+u*.102,.131+u*.367);
      #else
        float f=gait.y,h=gait.z;
        vec2 a=vec2(.036,.123);
        vec2 b=mix(vec2(.156,.344),vec2(.033,.341),f);
        vec2 c=mix(vec2(.382,-.067),vec2(.177,.037),f);
        vec2 d=mix(vec2(.546,.219),vec2(.119,.331),f);
        b=mix(b,vec2(.171,.337),h);
        c=mix(c,vec2(.086,.581),h);
        d=mix(d,vec2(-.241,.567),h);
        float v=1.-u;
        return vec3(0.,v*v*v*a+3.*v*v*u*b+3.*v*u*u*c+u*u*u*d);
      #endif
    }
    vec3 place(vec3 p){
      float bone=anatomy.x,phase=gait.x,f=gait.y;
      if(bone<.5)return p;
      if(bone<1.5){
        float s=sign(p.x),r=abs(p.x);
        float a=.15+.92*gait.w*sin(phase);
        float b=.036+1.06*gait.w*sin(phase-.65);
        float c=-.072+1.04*gait.w*sin(phase-1.);
        vec3 panel=vec3(min(.318,r),clamp(r-.318,0.,.276),max(0.,r-.594));
        float span=dot(panel,cos(vec3(a,b,c)));
        float height=dot(panel,sin(vec3(a,b,c)));
        vec3 open=vec3(s*(.049+span),.062+p.y+height,p.z-r*r*(.041+.057*gait.w*cos(phase)));
        vec3 tucked=vec3(s*(.081+p.y+.055*sin(2.73*r+.45)-.048*r),.031+p.z*.51,.186-r*.593);
        return mix(tucked,open,f);
      }
      if(bone<2.5){
        float u=anatomy.y;
        vec2 t=normalize(neck(u+.014).yz-neck(u-.014).yz);
        return neck(u)+vec3(p.x,p.y*t.x-p.z*t.y,p.y*t.y+p.z*t.x);
      }
      if(bone<3.5){
        float dip=.047+.98*gait.z;
        mat2 R=mat2(cos(dip),sin(dip),-sin(dip),cos(dip));
        p.yz=R*p.yz;
        return p+neck(1.);
      }
      float a=1.49*f;
      p.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*p.yz;
      return vec3(0.,-.053,-.102)+p;
    }
  `;
  function species(goose,maxCount){
    const pos=[],col=[],ix=[],bones=[],tone=new T.Color();
    const point=(x,y,z,k,u,c,brightness=1)=>{
      pos.push(x,y,z);bones.push(k,u);
      tone.set(c);col.push(tone.r*brightness,tone.g*brightness,tone.b*brightness);
      return pos.length/3-1;
    };
    function strip(a,b,n){
      for(let j=0;j<n;j++){
        const i=(j+1)%n;
        ix.push(a+j,a+i,b+i,a+j,b+i,b+j);
      }
    }
    function oval(x,y,z,rx,ry,rz,c,part,n=8,l=5){
      let prev;
      for(let i=0;i<=l;i++){
        const a=(i/l-.5)*Math.PI,base=pos.length/3;
        for(let j=0;j<n;j++){
          const b=j/n*tau;
          point(x+rx*sin(b)*cos(a),y+ry*sin(a),z+rz*cos(b)*cos(a),part,0,c,.897+.103*sin(a));
        }
        if(i)strip(prev,base,n);prev=base;
      }
    }
    function taper(A,B,r,R,c,k,n=6){
      let d=new T.Vector3(...B).sub(new T.Vector3(...A)).normalize(),
          u=new T.Vector3(0,abs(d.y)<.8?1:0,abs(d.y)<.8?0:1).cross(d).normalize(),
          v=d.clone().cross(u),start=pos.length/3;
      for(let j=0;j<2;j++){
        const P=j?B:A,w=j?R:r;
        for(let i=0;i<n;i++){
          const a=tau*i/n,X=cos(a)*w,Y=sin(a)*w;
          point(P[0]+X*u.x+Y*v.x,P[1]+X*u.y+Y*v.y,P[2]+X*u.z+Y*v.z,k,0,c);
        }
      }
      strip(start,start+n,n);
    }
    const white=goose?0x87765f:0xfaf9ee,shade=goose?0x504a43:0xc7d4d6,bill=goose?0x7c4920:0xf0a935;
    oval(0,.012,-.019,.136,.149,.266,white,0,goose?7:13,goose?4:8);
    oval(0,-.019,-.096,.111,.102,.218,shade,0,goose?6:10,4);
    taper([0,.039,-.159],[0,.034,-.384],.076,.023,white,0);
    const sections=goose?4:16,sides=goose?5:8;
    let last;
    for(let i=0;i<=sections;i++){
      const t=i/sections,n=pos.length/3,r=goose?.049-.019*t:.062-.028*t+.006*cos(t*tau);
      for(let j=0;j<sides;j++)point(r*sin(j/sides*tau),0,r*cos(j/sides*tau),2,t,goose?0x5f5548:white);
      if(i)strip(last,n,sides);last=n;
    }
    oval(0,.013,.01,.056,.056,.092,white,3,goose?6:12,goose?4:7);
    taper([0,.006,.071],[0,-.013,goose?.163:.298],.022,.001,bill,3);
    if(!goose){
      taper([0,.036,-.032],[0,.014,-.198],.016,.001,0xe9e9dd,3);
      taper([0,-.01,.079],[0,-.016,.288],.008,.001,0xba8134,3);
    }
    for(let s of [-1,1]){
      if(!goose){
        oval(s*.049,.022,.045,.009,.012,.014,0xd29f37,3,7,4);
        oval(s*.056,.023,.045,.006,.008,.008,0x201c17,3,6,4);
        const hip=[s*.059,0,.035],knee=[s*.052,-.21,-.066],foot=[s*.062,-.488,s*.044];
        taper(hip,knee,.016,.009,0x493f30,4);taper(knee,foot,.01,.007,0x453e34,4);
        oval(...knee,.013,.013,.014,0x443a32,4,5,3);
        for(let q of [-1,0,1])taper(foot,[foot[0]+q*.053,-.504,foot[2]+.111-.021*abs(q)],.006,.002,0x534735,4,4);
      }
      const profile=[[.014,-.179,.161,.046],[.202,-.204,.179,.038],[.366,-.207,.145,.033],
        [.571,-.172,.146,.027],[.728,-.101,.098,.017],[.891,-.062,.051,.007],[.975,-.011,.006,.001]];
      let previous;
      for(let i=0;i<profile.length;i++){
        const [x,back,tip,depth]=profile[i],base=pos.length/3;
        for(let j=0;j<6;j++){
          const a=j*tau/6;
          point(s*x,depth*sin(a),mix(back,tip,cos(a)*.5+.5),1,0,i>4?shade:white,.89+.11*sin(a));
        }
        if(i)strip(previous,base,6);
        previous=base;
      }
      // Individual primaries sweep backwards from the wrist.
      const count=goose?6:13;
      for(let j=0;j<count;j++){
        const t=j/(count-1),x=.282+.48*t,b=.074+sin(t*2.5)*.25,c=goose?0x3d3b3a:j%2?0xe5e7e3:0xd4dbda,
          z=-.193-.051*sin(t*3.3),u=.029+(goose?.031:0);
        let id=point(s*(x-u),-.006,.016,1,0,c);
        point(s*(x+u),-.006,.016,1,0,c);
        point(s*(x+b*.72+u*.66),-.001,z+.021,1,0,c);
        point(s*(x+b*.72),-.003,z-.01,1,0,c);
        point(s*(x+b*.72-u*.36),-.006,z+.019,1,0,c);
        ix.push(id,id+1,id+2,id,id+2,id+3,id,id+3,id+4);
      }
      for(let j=0;j<3;j++){
        const i=point(s*.02,0,-.207,0,0,shade);
        point(s*.121,.021,-.152,0,0,white);point(s*(j+1)*.041,.054-j*.008,-.39+j*.019,0,0,white);
        ix.push(i,i+1,i+2);
      }
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));
    geometry.setAttribute('anatomy',new T.Float32BufferAttribute(bones,2));
    geometry.setIndex(ix);geometry.computeVertexNormals();
    // Neck rings start coplanar before deformation, so their outward normals must be explicit.
    const normals=geometry.attributes.normal;
    for(let i=0;i<normals.count;i++)if(bones[i*2]===2){
      const x=pos[i*3],z=pos[i*3+2],r=hypot(x,z);
      normals.setXYZ(i,x/r,0,z/r);
    }
    const gait=new T.InstancedBufferAttribute(new Float32Array(4*maxCount),4).setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('gait',gait);
    const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,fog:true});
    if(goose)mat.defines={MIGRANT:1};
    mat.onBeforeCompile=shader=>{
      shader.vertexShader=skin+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          vec3 placed=place(position);
          vec3 changed=place(position+.005*normal)-placed;
          vec3 objectNormal=normalize(changed+vec3(.000001));
        `)
        .replace('#include <begin_vertex>','vec3 transformed=placed;');
    };
    const mesh=new T.InstancedMesh(geometry,mat,maxCount);
    mesh.frustumCulled=false;mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
    return {
      start(){mesh.count=0;},
      draw(x,y,z,yaw,k,phase,fly,dip,flap){
        xyz.set(x,y,z);scale.setScalar(k);rotation.setFromAxisAngle(upright,yaw);
        matrix.compose(xyz,rotation,scale);
        const index=mesh.count++;
        mesh.setMatrixAt(index,matrix);gait.setXYZW(index,phase,fly,dip,flap);
      },
      finish(){mesh.visible=!!mesh.count;gait.needsUpdate=mesh.instanceMatrix.needsUpdate=true;}
    };
  }
  const migrants=species(true,34),egrets=species(false,28);
  const formations=[
    [-51,64,317,234,1.01,7,1],
    [111,-116,291,265,3.59,9,-1],
    [101,122,188,238,-1.08,5,1],
    [-176,77,210,367,4.21,7,-1]
  ].map(([x,z,a,b,start,n,turn])=>({
    x,z,a,b,start,turn,rate:between(.037,.049),height:between(41,69),
    birds:Array.from({length:n},(_,i)=>({lateral:(i%2?-1:1)*Math.ceil(i*.5)*between(3.1,3.8),lag:i===0?0:Math.ceil(i*.5)*between(3.2,4.1),phase:between(0,tau),size:between(.86,1.11)}))
  }));
  const children=[],shoals=[-427,-392,-308,-239,-211,-128,-67,-21,29,82,176,216,266,344,382,423];
  function shore(z,side){
    // Land in shallow water just inside the first gravel shallows.
    let center=riverX(z),low=5,high=20.4;
    for(let i=0;i<10;i++){
      let m=(low+high)*.5;
      if(ground(center+side*m,z)<-.112)low=m;else high=m;
    }
    return (low+high)*.5*side;
  }
  function wader(z,side){
    const offset=shore(z,side);
    children.push({z,x:riverX(z)+offset,offset,side,heading:-side*1.571+between(-.61,.61),
      phase:between(0,tau),k:between(.85,1.07),flying:false,rest:0,alarm:between(8.6,10.45)});
  }
  for(let z of shoals)wader(z,randomBird()<.5?-1:1);
  for(let f of fords){
    wader(f+8.4,-1);wader(f-10.7,1);wader(f+17.2,1);
  }
  function flee(b,t){
    b.start=t;b.flying=true;b.oldZ=b.z;b.oldX=b.offset;
    const direction=abs(b.z)>349?-Math.sign(b.z):b.z>P.z?1:-1;
    let landing=b.z+direction*between(42,78);
    for(let f of fords)if(abs(f-landing)<12)landing=f+16*direction;
    b.dz=landing-b.z;b.endOffset=shore(landing,-b.side);
    b.duration=hypot(b.dz,b.endOffset-b.oldX)*.117+1.08;
    b.climb=between(3.1,6.3);
    for(let f of fords)if((f-b.z)*(f-landing)<=0)b.climb=12;
  }
  // Gentle wakes sit only on the water surface, independent of the mirror pass.
  const rings=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{clock:{value:0},brightness:{value:0}},
      vertexShader:`
        varying vec2 st;
        varying float offset;
        void main(){
          st=uv*2.-1.;
          offset=instanceMatrix[3].x*.13;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 st;
        varying float offset;
        uniform float clock,brightness;
        void main(){
          float r=length(st),phase=fract(offset+clock*.51);
          float a=smoothstep(.93,1.,cos((r-phase)*12.5664));
          float fade=smoothstep(.02,.19,r)*(1.-smoothstep(.27,.92,r));
          gl_FragColor=vec4(.77,.86,.83,.32*a*fade*brightness);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    }),children.length);
  rings.renderOrder=1;rings.frustumCulled=false;rings.count=0;scene.add(rings);
  function update(t,dt=1/60){
    migrants.start();egrets.start();rings.count=0;
    const reach=274-132*wet-71*night;
    for(let flock of formations){
      const a=flock.start+t*flock.turn*flock.rate,c=cos(a),s=sin(a);
      const x=flock.x+flock.a*c,z=flock.z+flock.b*s;
      const r=hypot(x-P.x,z-P.z);if(r>reach)continue;
      const yaw=atan2(-s*flock.a*flock.turn,c*flock.b*flock.turn),S=sin(yaw),C=cos(yaw);
      const h=flock.height+sin(a*3.21)*5,fade=curve((reach-r)/42);
      for(let b of flock.birds){
        const clock=t+b.phase,flapAmt=.16+.84*curve(.66+sin(.892*clock));
        migrants.draw(x+b.lateral*C-b.lag*S,h+.79*sin(clock*.913)+.051*b.lag,z-b.lateral*S-b.lag*C,
          yaw,b.size*fade,t*12.3+b.phase,1,0,flapAmt);
      }
    }
    for(let b of children){
      let dist=hypot(P.x-b.x,P.z-b.z);
      if(!b.flying){
        if(dist>160)continue;
        if(t>b.rest&&(dist<b.alarm+min(3,P.speed*.21)||hypot(H.x-b.x,H.z-b.z)<b.alarm))flee(b,t);
      }
      const phase=b.phase;
      let fly=0,alt=0,flap=1,stroke=0,dip=0;
      if(b.flying){
        const age=t-b.start,u=clamp01(age/b.duration);
        const along=.57*u+.43*ease(u),across=curve(along*.97+.015);
        b.z=b.oldZ+along*b.dz;
        let edge=mix(b.oldX,b.endOffset,across);
        const center=riverX(b.z);
        const rad=mix(b.oldX,b.endOffset,curve((along+.014)*.97+.015));
        const heading=atan2(riverX(b.z+.014*b.dz)-center+rad-edge,.014*b.dz);
        const easeIn=curve((u-.82)*6.3),face=b.side*1.571;
        const turn=heading+easeIn*atan2(sin(face-heading),cos(face-heading))-b.heading;
        b.heading+=atan2(sin(turn),cos(turn))*(1-Math.exp(-min(dt,.1)*7));
        b.x=center+edge;
        stroke=age*12.74+.91*sin(age*2.54)+.42;
        fly=curve(age*3.48)*curve((1-u)*18);
        flap=.54+.46*max(curve((.28-u)*8),curve((u-.7)*7),.5+.5*sin(age*2.87));
        alt=b.climb*sin(Math.PI*u)**.82*curve(age/.32)*curve((1-u)*b.duration/.54)+.083*fly*cos(stroke);
        if(u>=1){
          b.offset=b.endOffset;b.side=-b.side;b.flying=false;b.rest=t+1.08;
          b.x=riverX(b.z)+b.offset;b.heading=-b.side*Math.PI*.5;
          alt=fly=0;
        }
      }else{
        // A slow watch, then a quick, downward strike.
        const pulse=(t*.114+phase)%1;
        dip=.053+.049*sin(.92*t+phase)+.94*curve((pulse-.74)*25)*(1-curve((pulse-.78)*6));
        b.heading+=sin(phase+t*.77)*min(dt,.1)*.084;
      }
      if(dist>160)continue;
      let k=b.k*curve((160-dist)/36);
      const y=.518*b.k-.113+alt+.007*sin(t*2.86+phase);
      egrets.draw(b.x,y,b.z,b.heading,k,stroke,fly,dip,flap);
      if(alt<.101&&dist<46){
        matrix.makeScale(1.49+.6*dip,1,1.49+.45*dip).setPosition(b.x,.016,b.z);
        rings.setMatrixAt(rings.count++,matrix);
      }
    }
    migrants.finish();egrets.finish();
    rings.material.uniforms.clock.value=t;rings.material.uniforms.brightness.value=(1-.77*night)*(1-.79*wet);
    rings.instanceMatrix.needsUpdate=true;rings.visible=!!rings.count;
  }
  return update;
}

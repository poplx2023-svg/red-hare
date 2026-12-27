// Red Hare and Fengxian. Right-handed metres. One indexed mesh per rigid bone.
function createChampion(T,rankHorse=false) {
  const {sin:S,cos:C,PI:P,pow,sqrt,atan2,acos,abs,min,max}=Math, tau=P*2;
  const sat=x=>min(1,max(0,x)), mix=(a,b,t)=>a+(b-a)*t, v=(...a)=>new T.Vector3(...a);
  const gold=0xe4b566, brass=0x986033, steel=0xacc3ce, iron=0x384659, black=0x191721, ink=0x251824, leather=0x4a1b14,red=0xba1122, wine=0x620a15, flesh=0xd68d5d,hair=0x190f14;
  const metal=new Set([gold,brass,steel,iron,black,0x202934,0x184043,0x235654]), palette=new Map();
  // Tileable follicles, longer guard hairs and fine horizontal weft. This map
  // lives in each component's local space so the nap follows the movement.
  const nap=(()=>{
    const n=256,d=new Uint8Array(n*n*4);
    let state=55;
    const noise=()=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)/16777216;
    const roan=Float32Array.from({length:16*16},noise);
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const ox=x/16,oy=y/16,X=ox|0,Y=oy|0;
      const scan=j=>mix(roan[(X&15)+((j&15)<<4)],roan[((X+1)&15)+((j&15)<<4)],ox-X);
      const i=(x+y*n)*4;
      d[i]=74+noise()*94; d[i+1]=255*mix(scan(Y),scan(Y+1),oy-Y);
      d[i+2]=120+55*C(x*P)+38*C(.5*P*y+P*(x%2)) +noise()*40;
      d[i+3]=83+noise()*67;
    }
    for(let j=0;j<9000;j++){
      const x=noise()*n,y=noise()*n,shade=33+noise()*210,size=4+noise()*12,skew=noise()*.21-.14;
      for(let i=0;i<size;i++){
        const k=((x+skew*i)&255)+256*((y+i)&255);
        d[4*k+3]=mix(d[4*k+3],shade,.72*S(P*i/size));
      }
    }
    const map=new T.DataTexture(d,n,n,T.RGBAFormat);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;
    map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.needsUpdate=true;return map;
  })();
  // Pigment and microstructure for a 192 mm patch across the face. Painted
  // from measured contours, with independent follicle, scar and pore scales.
  function complexion(){
    if(typeof document==='undefined')return nap;
    const canvas=document.createElement('canvas');
    canvas.width=canvas.height=768;
    const g=canvas.getContext('2d');
    let seed=401;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
    g.fillStyle='#c48e6d';g.fillRect(0,0,768,768);
    g.setTransform(4,0,0,-4,384,720);
    const wash=(x,y,w,h,rgb,alpha,a=0)=>{
      g.save();g.translate(x,y);g.rotate(a);g.scale(w,h);
      const c=g.createRadialGradient(0,0,0,0,0,1);
      c.addColorStop(0,'rgba('+rgb+','+alpha+')');c.addColorStop(1,'rgba('+rgb+',0)');
      g.fillStyle=c;g.fillRect(-1,-1,2,2);g.restore();
    };
    const line=(c,w,x,y,X,Y,U,V)=>{
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(X,Y,U,V);
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    };
    wash(0,161,114,44,'96,50,28',.56);
    wash(0,15,91,43,'59,47,43',.62);
    wash(0,55,33,15,'118,61,48',.26);
    wash(0,90,12,13,'220,119,94',.29);
    wash(0,76,11,9,'149,72,55',.38);
    wash(0,42,25,13,'109,64,46',.37);
    wash(-2,119,9,18,'224,161,117',.19);
    // Dermal variation, with cooler reflected colour along the jaw.
    for(let j=0;j<430;j++){
      const x=rand()*143-71,y=rand()*147;
      const flush=rand()<.59;
      const c=flush?(y>45?'179,62,46':'41,32,29'):'234,196,138';
      wash(x,y,1+rand()*8,1+rand()*7,c,.014+rand()*.084,rand()*P);
    }
    wash(0,35,20,7,'52,24,16',.57);
    wash(0,53,37,11,'135,53,40',.46);
    wash(0,64,29,13,'38,19,15',.72);
    wash(0,80,20,10,'187,69,47',.38);
    wash(0,97,8,22,'243,176,130',.26);
    for(const h of [-1,1]){
      g.save();g.scale(h,1);
      const fall=rand()*1.23;
      wash(68,104,23,94,'60,34,27',.34,-.078);
      wash(47,84+fall,33,24,'158,55,34',.205);
      wash(41,99,18,7,'84,43,42',.32,.08);
      wash(34,104,16,4,'223,140,106',.238,.14);
      wash(20,113,13,12,'84,25,16',.23,.78);
      wash(21,95,12,11,'119,64,45',.18,.33);
      wash(17,30,26,16,'43,35,36',.32,.21);
      wash(34,59,5,6,'149,64,42',.09,.29);
      wash(29,49,4,5,'84,36,26',.44,.29);
      wash(13,80,6.1,3.7,'237,160,118',.26,.3);
      wash(32,112,17,2,'69,23,18',.38,.156);
      wash(42,116,16,5,'84,32,23',.21,.27);
      wash(14,74,7.3,3.2,'37,14,7',.73,.16);
      wash(57,41,34,12,'41,35,34',.26,.64);
      wash(40,94,26,11,'234,150,106',.24,.22);
      wash(59,50,29,18,'81,41,28',.42,.63);
      wash(53,34,34,21,'68,54,50',.44,.66);
      wash(39,107,32,15,'76,37,27',.38,.12);
      wash(33,116,29,14,'60,19,16',.49,.09);
      wash(30,113,21,7,'61,20,14',.48,.06);
      wash(37,128,32,7,'50,28,22',.58,.13);
      wash(20,126,16,5,'57,28,19',.44,.26);
      wash(50,127,11,4,'64,31,24',.39,-.32);
      wash(32,128,17,4,'46,29,23',.56,.08);
      wash(27,27,23,14,'73,54,48',.37,.51);
      wash(10,104,7,21,'70,38,23',.33,.14);
      wash(14,75,8,4,'44,24,11',.81,.29);
      wash(18,70,6,9,'103,50,28',.31,-.31);
      wash(26,62,5,15,'88,42,32',.29,.56);
      wash(30,50,5,4,'77,24,15',.34);
      wash(18,24,26,26,'72,58,49',.39);
      for(let j=0;j<2;j++){
        const y=109-j*1.79;
        line('rgba(80,41,28,.249)',.43,19,y,28,96-j,49+j*3,106-j*.62);
        line('rgba(244,175,137,.18)',.74,20,y-.4,28,95-j,47+j*3,105-j*.62);
      }
      line('rgba(61,27,16,.28)',.59,18,68,27,63,32,48);
      line('rgba(248,186,126,.19)',.59,19,68,29,62,33,48);
      line('rgba(90,32,20,.31)',.51,8,123,5,129,10,141);
      line('rgba(255,212,151,.21)',.69,8.4,123,5.83,129,10.6,141);
      line('rgba(90,32,20,.24)',.43,11,124,8,130,15,143);
      line('rgba(99,38,25,.24)',.33,6,142,24,147,47,141);
      line('rgba(87,30,19,.28)',.47,16,106,28,100,52,110);
      line('rgba(255,184,136,.23)',.37,18,105,28,99,51,109);
      line('rgba(82,22,12,.38)',.42,20,72,27,61,32,48);
      line('rgba(81,36,19,.16)',.57,18,73,23,77,14,83);
      line('rgba(218,165,109,.14)',.58,18,74,22,77,13,82);
      for(let j=0;j<4;j++)line('rgba(64,19,16,.28)',.35,48+j*1.5,112+j*.71,57,111+j,62+j,108+j*2.5);
      // Stubble stays in the skin map at ranges where a strand is sub-pixel.
      for(let j=0;j<3200;j++){
        let x=rand()*76,y=rand()*(27+.398*x+26*(x/75)**6+13*rand()+3*C(x*.18));
        if(y<.257*x||x>53+.47*y)continue;
        const size=.13+.26*rand(),a=.16+.421*rand();
        line('rgba(31,22,22,'+a+')',size,x,y,x-.26,y-.46,x-.96*rand(),y-.39-rand()*1.42);
      }
      for(let j=0;j<320;j++){
        const t=rand(),x=2+27*t,y=62-11*t*t+rand()*3.7;
        line('rgba(37,21,17,.73)',.19+rand()*.49,x,y,x+3,y-3,x+4.9-t,y-6.8-5*t*t);
      }
      for(let j=0;j<208;j++){
        const t=rand(),x=8+t*47,y=120+9*Math.sin(t*2.24)+rand()*(6-1.8*t);
        line('rgba(26,15,12,.48)',.24+rand()*.39,x,y,x+4,y+3,x+6.7,y+3-7*t*t);
      }
      g.restore();
    }
    // An old pale slash interrupts the left brow.
    line('rgba(109,47,35,.54)',1.26,41,145,46,129,50,119);
    line('rgba(236,168,123,.77)',.67,40,144,45,129,49,118);
    // Healed diagonal cheek scar and two fine suture marks.
    for(const [c,w,d] of [['rgba(82,35,24,.32)',1.2,.51],['rgba(236,169,127,.61)',.66,0],['rgba(251,197,142,.41)',.27,-.19]]){
      line(c,w,-56+d,102,-48+d,88,-35+d,78);
      line(c,w*.84,-35+d,78,-32+d,74,-30+d,71);
    }
    for(let i=0;i<4;i++){
      const x=-50+i*4,y=92-4.1*i;
      line('rgba(96,39,25,.28)',.41,x+1.7,y+1.6,x-.27,y+.28,x-1.7,y-1.7);
    }
    for(let i=0;i<5900;i++){
      const x=(rand()-.5)*141,y=rand()*162;
      const w=.106+rand()**8*.715;
      g.globalAlpha=.039+rand()*.183;
      g.fillStyle=rand()>.34?'#592919':'#f5bf8b';
      g.beginPath();g.ellipse(x,y,w,w*(.58+rand()*.57),rand()*P,0,tau);g.fill();
    }
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex;
  }
  const facialTint=complexion();
  // Inlaid bronze. Generate a shallow relief of file marks and scored metal
  // in local surface space, with separate oxide and exposed-edge channels.
  function chasing(){
   if(typeof document==='undefined')return nap;
   const g=document.createElement('canvas');g.width=g.height=512;
   let c=g.getContext('2d'),state=4079;
   const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)>>>8)/16777216;
   c.fillStyle='#7e7e7e';c.fillRect(0,0,512,512);
   for(let j=0;j<4111;j++){
    const x=r()*512,y=r()*512,t=r()**4,dx=r()-.5,dy=r()-.5;
    const a=8+52*t,L=(j%6===0?dy:.227*dx-.413);
    for(let s of [-1,1]){
     c.strokeStyle=s===1?'rgba(251,195,101,.69)':'rgba(13,91,75,.74)';
     c.lineWidth=.37+.67*r();
     c.beginPath();c.moveTo(x+s*.52,y);c.quadraticCurveTo(x+s*.52+.53*a*dx,y+.62*L*a,x+s*.52+dx*a,y+L*a);c.stroke()
    }
   }
   for(let i=0;i<17094;i++){
    let x=r()*512,y=r()*512,b=.33+r()**7*2.1;c.globalAlpha=.16+r()*.59;
    c.fillStyle=r()<.62?'#483f38':'#aca994';c.fillRect(x,y,b,r()*b*1.27)
   }
   const tx=new T.CanvasTexture(g);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.anisotropy=4;return tx
  }
  const chased=chasing();
  const gaze={value:new T.Vector2()},horseBlink={value:0};
  const surface=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,metalness:.1,side:T.DoubleSide});
  surface.onBeforeCompile=q=>{
    q.vertexShader='attribute vec2 patina;varying vec2 sheen;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nsheen=patina;');
    q.fragmentShader='varying vec2 sheen;\n'+q.fragmentShader.replace('#include <roughnessmap_fragment>','float roughnessFactor=sheen.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=sheen.y;');
  };
  const polish=surface.onBeforeCompile;
  surface.onBeforeCompile=q=>{
    polish(q);
    q.uniforms.horseNap={value:nap};q.uniforms.chasing={value:chased};q.uniforms.complexion={value:facialTint};
    q.uniforms.horseBlink=horseBlink;q.uniforms.glance=gaze;
    q.vertexShader='attribute float coatKind; varying vec4 furCoord;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurCoord=vec4(position,coatKind);');
    q.fragmentShader='uniform sampler2D chasing;uniform sampler2D horseNap,complexion;uniform float horseBlink;uniform vec2 glance;varying vec4 furCoord;\n'+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 localP=furCoord.xyz;
      vec2 uvF=vec2(localP.z-.62*localP.x,localP.y+.54*localP.x+.44*localP.z);
      vec4 strand=texture2D(horseNap,uvF*vec2(2.47,1.08));
      float pelt=max(0.,1.-abs(furCoord.w-1.));
      float lock=max(0.,1.-abs(furCoord.w-2.));
      float cloth=max(0.,1.-abs(furCoord.w-3.));
      float brass=step(.5,sheen.y);vec3 relief=vec3(0.);
      float warmth=(strand.g-.5)*.127+(strand.r-.5)*.196;
      diffuseColor.rgb*=1.+warmth*pelt+(strand.a-.48)*(.289*pelt+.914*lock)+.22*cloth*(strand.b-.5);
      if(brass>.5){
        vec2 uvM=vec2(localP.x*.72+localP.z,localP.y+.451*localP.z);
        vec4 ox=texture2D(horseNap,uvM*vec2(4.13,6.76));
        vec2 uvB=vec2(localP.x-.237*localP.y+.581*localP.z,localP.y-.657*localP.z);
        vec3 scars=texture2D(chasing,uvB*4.61).rgb-.49;
        float pit=smoothstep(.083,.31,-scars.g);
        diffuseColor.rgb*=clamp(1.+1.43*scars.r-.16*pit,.29,1.68);
        relief=vec3(.49*scars.r,.18*scars.g,.41*scars.r+.31*ox.r-.15);
        float scores=smoothstep(.76,.87,ox.a)*smoothstep(.21,.72,strand.g);
        float tarnish=smoothstep(.48,.91,strand.g)*smoothstep(.49,.87,ox.g);
        diffuseColor.rgb*=1.+.34*(ox.r-.5)+.49*(ox.g-.52)+.48*scores;
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.21,.42,.52),.93*tarnish);
      }
      diffuseColor.g+=pelt*.004*(strand.g+.22);
      diffuseColor.rgb*=1.+pelt*(.062*sin(5.*localP.y+3.1*localP.z)+(strand.g-.46)*.15);
      if(pelt>.5){
        // A short directional nap follows the length of the body. Two scales
        // break the repeating pattern and map highlights across the muscles.
        vec2 hairUV=vec2(localP.y+.274*localP.x+.236*localP.z,localP.z+.47*localP.x-.18*localP.y);
        vec4 dapple=texture2D(horseNap,hairUV*vec2(.721,.817));
        float curl=.04*(dapple.g-.519);
        vec4 down=texture2D(horseNap,(hairUV+vec2(curl,.34*curl))*vec2(6.81,1.717));
        float guard=1.+.478*(down.a-.479)+.128*(down.r-.469);
        float bloom=smoothstep(.44,.93,dapple.g)*(.31+.69*strand.g);
        diffuseColor.rgb*=guard*(.76+.39*dapple.g);
        diffuseColor.rgb*=vec3(1.+.233*bloom,1.+.459*bloom,1.+.37*bloom);
        diffuseColor.rgb*=1.-.089*smoothstep(.63,.9,down.g);
      }
      // A negative patina coordinate is a strand's lateral UV, shared
      // across paired ribbon vertices and ignored by the cavalry material.
      if(sheen.y<-.01){
        float card=-sheen.y-.11;
        float fibre=card*37.69911+.74*strand.g;
        float line=1.-smoothstep(.15,1.27,fwidth(fibre));
        float bundle=.31*sin(fibre)+.19*cos(fibre*2.317);
        float luster=.797+.413*sin(3.1415926*card);
        diffuseColor.rgb*=luster*(1.+line*bundle);
      }
      diffuseColor.rgb*=1.+lock*.182*(strand.g-.51);
      diffuseColor.b+=pelt*.004*strand.g;
      // Cheek warmth, beard shadow and pores in millimetres. The iris is
      // shaded across the cornea rather than sampled at mesh vertices.
      float roughSkin=-1.;
      float skinZone=1.-step(.27,abs(furCoord.w-4.));
      vec2 poreSlope=vec2(0.);
      if(skinZone>.5){
        vec2 xy=vec2(abs(localP.x),localP.y);
        vec2 uv=(localP.xy+vec2(.096,.012))/.192;
        vec4 pore=texture2D(horseNap,(localP.xy+vec2(.29,.16)*localP.z)*vec2(6.3,6.6));
        float ridge=smoothstep(.009,.048,xy.x);
        vec3 skinTint=texture2D(complexion,uv).rgb;
        vec4 dermis=texture2D(horseNap,(localP.xy+vec2(.12,.34)*localP.z)*vec2(1.53,1.88));
        float pigment=1.+(pore.g-.5)*.155+(pore.r-.49)*.432+(dermis.g-.52)*.134;
        float warm=(dermis.r-.5)*.16;
        skinTint*=vec3(1.+warm*.27,1.-warm*.31,1.-warm*.52);
        float zone=1.-smoothstep(-.074,-.012,localP.z);
        diffuseColor.rgb=mix(diffuseColor.rgb,skinTint*(vColor.r/.527)*pigment,zone);
        roughSkin=.369+.174*ridge+.114*(pore.g-.5)+.074*(dermis.g-.5);
        poreSlope=(vec2(pore.r,pore.a)-vec2(.47,.464))*.166+(dermis.rg-vec2(.48,.49))*.056;
        float scar=1.-smoothstep(.00012,.00088,abs(localP.x+.035+.82*(localP.y-.078)));
        poreSlope+=vec2(.099,.084)*scar*smoothstep(.07,.079,localP.y)*(1.-smoothstep(.09,.1,localP.y));
        // A trace of perspiration under the helm and over the bridge.
        float drops=smoothstep(.76,.835,dermis.g)*smoothstep(.57,.73,dermis.r);
        roughSkin-=.121*drops;
        float fatigue=length((xy-vec2(.034,.103))*vec2(.5,1.));
        float bag=(1.-smoothstep(.004,.012,fatigue))*(1.-smoothstep(.102,.109,xy.y));
        diffuseColor.rgb*=1.-bag*vec3(.117,.215,.197);
        float crease=abs(xy.y-.098-.052*(xy.x-.026));
        diffuseColor.rgb*=1.-.112*(1.-smoothstep(.00003,.00122,crease))*bag;
        float rub=smoothstep(.037,.057,xy.x)*smoothstep(.044,.088,xy.y)*(1.-smoothstep(.09,.109,xy.y));
        diffuseColor.rgb*=mix(vec3(1.),vec3(1.12,.97,.968),rub);
        roughSkin+=.073*bag;
        poreSlope+=drops*vec2(.21,-.119);
      }
      if(sheen.y>.026&&sheen.y<.064){
        // A horse has an elongated pupil and a warm amber outer iris.
        vec2 pt=vec2(localP.z+.815,localP.y-.627);
        float radius=length(pt*vec2(.82,1.));
        float m=clamp((pt.x+.039)/.078,0.,1.);
        float pupil=length(pt*vec2(.28,1.));
        float spoke=.62+.31*sin(47.*atan(pt.y,pt.x))+strand.r*.26;
        vec3 iris=mix(vec3(.013,.006,.002),vec3(.116,.039,.012)*spoke,smoothstep(.003,.018,radius));
        vec3 brown=iris*(1.-smoothstep(.017,.023,radius)*.949);
        brown=mix(vec3(.002,.001,.001),brown,smoothstep(.005,.006,pupil));
        brown+=vec3(.89,.84,.78)*(1.-smoothstep(.0008,.0036,length((pt-vec2(-.007,.007))*vec2(.63,1.))));
        brown+=vec3(.055,.076,.114)*smoothstep(-.003,.011,pt.y)*(1.-smoothstep(.01,.018,pt.y));
        brown+=vec3(.055,.068,.091)*(1.-smoothstep(.002,.013,length((pt-vec2(.01,.013))*vec2(.67,1.))));
        float shut=smoothstep(-.001,.001,pt.y+.009-.019*m-mix(.022,-.017,horseBlink)*pow(sin(m*3.1415926),.673));
        diffuseColor.rgb=mix(brown,vec3(.071,.023,.014),shut);
        roughSkin=mix(.169,.613,shut);
      }
      if(abs(furCoord.w-5.)<.24){
        float side=sign(localP.x);
        float across=clamp((abs(localP.x)-.0157)/.0348,0.,1.);
        float l=pow(max(0.,sin(across*3.14159265)),.77);
        float mid=.10944+.00349*across+.00039*side;
        vec2 q=vec2(localP.x-side*.03211,localP.y-.11184-.00039*side)-glance;
        float r=length(q);
        float a=atan(q.y,q.x);
        float spoke=.71+.16*sin(36.*a+strand.g)+.14*sin(91.*a+strand.r*5.)+.19*strand.g;
        float corona=smoothstep(.00268,.00352,r)*(1.-smoothstep(.00331,.00556,r));
        vec3 amber=mix(vec3(.017,.005,.001),vec3(.094,.035,.014),smoothstep(.002,.0044,r))*spoke;
        amber+=vec3(.043,.019,.006)*corona;
        amber*=1.-smoothstep(.00485,.00635,r)*.85;
        vec3 pupil=mix(vec3(.0015,.001,.001),amber,smoothstep(.00237,.00296,r));
        float limb=smoothstep(.00583,.00689,r);
        vec3 eye=mix(pupil,mix(vec3(.16,.044,.025),vec3(.473,.334,.243),smoothstep(.018,.72,l)),limb);
        float lidDist=mid+(.00491+.00038*across)*l-localP.y;
        eye*=.36+.749*smoothstep(0.,.00574,lidDist);
        eye*=.47+.53*smoothstep(.004,.007,lidDist+.0026);
        // Blue skylight and one bright pin-point on the convex tear film.
        eye+=vec3(.096,.109,.127)*(1.-limb)*smoothstep(-.0001,.003,q.y)*(1.-smoothstep(.002,.004,q.y));
        eye+=vec3(1.52,1.49,1.35)*(1.-smoothstep(.00018,.00089,length((q-vec2(-.00187,.00132))*vec2(.91,1.21))));
        eye+=vec3(.54,.55,.64)*(1.-smoothstep(.00013,.00054,length(q-vec2(-.00295,.00149))));
        eye+=vec3(.16,.118,.095)*(1.-smoothstep(.00014,.00081,length(q-vec2(.00165,-.00227))));
        diffuseColor.rgb=eye;
        roughSkin=.261;
      }
    `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      if(brass>.5)normal=normalize(normal+relief);
      if(skinZone>.5)normal=normalize(normal+vec3(poreSlope,0.));
      if(pelt>.5)normal=normalize(normal+vec3((strand.ra-vec2(.48,.47))*.154,0.));
    `).replace('float metalnessFactor=sheen.y;','roughnessFactor=clamp(roughnessFactor-.067*pelt+.085*lock+relief.z*.78-relief.x*.28,.126,.979);if(roughSkin>=0.)roughnessFactor=roughSkin;float metalnessFactor=max(0.,sheen.y);').replace('#include <opaque_fragment>',`
      float grazing=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
      outgoingLight+=totalDiffuse*vec3(.93,.76,.65)*grazing*grazing*(.97*pelt+.76*lock+.35*cloth);
      // Broad warm reflection from the soil and a narrower sheen along the coat.
      vec3 gaze8=normalize(vViewPosition);
      float nap8=pow(max(dot(reflect(-gaze8,normal),normalize(vec3(-.427,.68,.597))),0.),17.);
      outgoingLight+=pelt*vec3(.079,.037,.022)*nap8*(.386+.79*strand.a);
      outgoingLight+=pelt*vec3(.095,.063,.04)*pow(.18+.82*max(0.,normal.y),3.)*(.42+strand.g*.42);
      outgoingLight+=cloth*vec3(.057,.041,.032)*max(0.,normal.y)*strand.g;
      vec3 softBounce=vec3(.278,.197,.147)*smoothstep(-.58,.96,dot(normal,normalize(vec3(.77,.29,.49))));
      outgoingLight+=skinZone*softBounce*diffuseColor.rgb;
      outgoingLight+=skinZone*vec3(.132,.051,.021)*(.376+.624*grazing)*sqrt(max(.001,dot(totalDiffuse,vec3(.83,.54,.29))));
      #include <opaque_fragment>`);
  };
  const bones=[];
  function bone(parent,x=0,y=0,z=0) {
    const b=new T.Group(); b.position.set(x,y,z); parent?.add(b);
    b.batch={p:[],c:[],m:[],k:[],i:[]}; bones.push(b); return b;
  }
  function put(d,x,y,z,c,ao=1) {
    if(!palette.has(c)) palette.set(c,new T.Color(c));
    const a=palette.get(c); d.p.push(x,y,z); d.c.push(ao*a.r,ao*a.g,ao*a.b);
    d.k.push(c===0xc0825c||c===0xb87a58?4:c===coat?1:darkHair.has(c)?2:c===wine||c===red?3:0);
    if(metal.has(c))d.m.push(c===steel?.223:.343,c===gold?.784:.652);
    else d.m.push(c===leather?.49:c===coat?.626:darkHair.has(c)?.495:c===0x160f13?.178:.721,0);
  }
  function grid(d,base,n,m,rev=false) {
    for(let j=0;j<m;j++) for(let i=0;i<n;i++) {
      const a=base+i+j*n,b=base+(i+1)%n+j*n;
      if(rev)d.i.push(a,a+n,b,b,a+n,b+n); else d.i.push(a,b,a+n,b,b+n,a+n);
    }
  }
  // Loft a sequence of fitted elliptical sections. Optional callback sculpts the surface.
  function form(b,c,rows,n=16,sub=1,shape=null,fore=false){
    const d=b.batch,m=(rows.length-1)*sub;
    grid(d,d.p.length/3,n,m,fore);
    for(let j=0;j<=m;j++) {
      const k=j/sub|0, f=j/sub-k, a=rows[max(0,k-1)], r=rows[k], h=rows[k+1]||r, l=rows[k+2]||h;
      const [x,y,z,w,t]=r.map((q,i)=>q+.5*f*(h[i]-a[i]+f*(2*a[i]-5*q+4*h[i]-l[i]+f*(3*(q-h[i])-a[i]+l[i]))));
      for(let i=0;i<n;i++){
        const u=i*tau/n, side=S(u), face=C(u);
        const p=[x+side*w,fore?y+face*t:y,fore?z:z+face*t,c,.96+.04*face];
        if(shape) shape(p,side,face,j/m,u,k);
        put(d,...p);
        if(p[5]){
          const j=d.c.length-3;
          d.c[j]=mix(d.c[j],.731*p[4],p[5]);d.c[j+1]=mix(d.c[j+1],.582*p[4],p[5]);d.c[j+2]=mix(d.c[j+2],.395*p[4],p[5]);
          if(p[5]>.52)d.k[d.k.length-1]=0;
        }
      }
    }
  }
  function ball(b,c,x,y,z,w,h,t,rx=0,rz=0,n=10){
    const m=max(4,n*.62|0),d=b.batch;
    grid(d,d.p.length/3,n,m);
    for(let j=0;j<=m;j++) {
      const a=(j/m-.5)*P;
      for(let i=0;i<n;i++){
        const l=i*tau/n, X=w*S(l)*C(a),Y=h*S(a),Z=t*C(l)*C(a),yy=Y*C(rx)-Z*S(rx);
        put(d,x+X*C(rz)-yy*S(rz),y+X*S(rz)+yy*C(rz),z+Y*S(rx)+Z*C(rx),c,.87+.13*S(a));
      }
    }
  }
  function cord(b,c,r,line,n=6){
    const d=b.batch,m=line.length-1;
    grid(d,d.p.length/3,n,m);
    let a=null;
    for(let j=0;j<=m;j++){
      const dir=v(...line[min(m,j+1)]).sub(v(...line[max(j-1,0)])).normalize();
      if(!a)a=abs(dir.x)<.9?v(1,0,0):v(0,1,0);
      const h=v().crossVectors(dir,a).normalize();
      a=v().crossVectors(h,dir);
      const p=v(...line[j]),s=Array.isArray(r)?r[j]:r;
      for(let i=0;i<n;i++){
        const q=p.clone().addScaledVector(a,s*C(i*tau/n)).addScaledVector(h,s*S(i*tau/n));
        put(d,q.x,q.y,q.z,c);
      }
    }
  }
  function hoop(b,c,r,x,y,z,w,h,tilt=0,n=20){
    cord(b,c,r,Array.from({length:n+1},(_,i)=>[x+w*S(tau*i/n),y+tilt*C(tau*i/n),z+h*C(tau*i/n)]));
  }
  // Silhouette hairs use tapered, curved ribbons around the solid undercoat.
  function filament(o,color,n,width,angle,sample){
    const d=o.batch,base=d.p.length/3;
    for(let i=0;i<=n;i++){
      const u=i/n,w=width*pow(.001+1-u,.74),[x,y,z]=sample(u);
      const a=angle+.41*S(3*u+angle),phase=1-.49*u+.16*S(4*u+angle);
      for(const k of [-1,1]){
        put(d,x+w*C(a)*k,y-.17*w*k,z+w*S(a)*k,color,phase*(k===1?.79:1.113));
        if(darkHair.has(color))d.m[d.m.length-1]=k>0?-1.11:-.11;
      }
      if(i){
        const a=base+i*2;d.i.push(a-2,a-1,a+1,a-2,a+1,a);
      }
    }
  }
  function token(b,x,y,z,r,side=0){
    // Fluted bronze boss with eight chased petals and an inset cabochon.
    const d=b.batch,N=r>.044?32:16;
    const rings=[[0,.37,0x235654],[.16,.341,0x184043],[.214,.302,gold],[.29,.262,brass],
      [.37,.231,iron],[.588,.192,brass],[.696,.184,gold],[.718,.137,iron],[.885,.118,black],
      [.902,.152,gold],[.98,.107,brass],[1,-.044,brass],[.944,-.156,black]];
    grid(d,d.p.length/3,N,rings.length-1,true);
    for(let j=0;j<rings.length;j++){
      const [rad,height,c]=rings[j];
      for(let i=0;i<N;i++){
        const a=i*tau/N,lobe=.5+.5*C(a*8);
        const bloom=j>=4&&j<=7;
        const f=r*rad*(bloom?.804+.28*lobe:1),dep=r*(height+(bloom?.13*lobe:0));
        const u=f*S(a);
        put(d,x+(side?dep*side:u),y+C(a)*f,z+(side?u*side:-dep),c,bloom?.37+.63*lobe:.93);
      }
    }
  }
  const rider=bone(),horse=bone(),barrel=bone(horse),neck=bone(barrel,0,1.4,-.62),tail=bone(barrel,0,1.52,1.005);
  const coat=0x77301d,mane=0x341b18,mane2=0x54231b;
  const darkHair=new Set([mane,mane2,0x491817,0x712619,0x251311,0x48221b,0x6d3224,0x281517,0x522215,0x794035]);
  // Breastbone to croup. Narrow keel, rounded flanks and paired gluteals.
  form(barrel,coat,[
    [0,1.203,-1.035,.015,.05],[0,1.211,-.98,.143,.194],[0,1.23,-.866,.264,.309],
    [0,1.258,-.72,.318,.372],[0,1.244,-.549,.328,.416],[0,1.202,-.34,.323,.393],
    [0,1.17,-.124,.344,.382],[0,1.18,.091,.348,.394],[0,1.209,.279,.306,.36],
    [0,1.265,.449,.278,.351],[0,1.26,.612,.327,.39],[0,1.25,.78,.34,.395],
    [0,1.239,.93,.291,.34],[0,1.208,1.046,.168,.223],[0,1.193,1.098,.004,.012]
  ],56,4,(p,a,f,t,u)=>{
    const z=p[2],y=p[1];
    const lumbar=sat((z-.38)*2.15),upright=bump((z+.651-.61*(y-1.24))/.174);
    const blade=bump((z+.544-.46*(y-1.206))/.077);
    const breast=bump((z+.844-.31*(y-1.232))/.153);
    const haunch=bump((z-.774+.38*(y-1.229))/.183);
    const pec=bump((z+.852+.36*(y-1.207))/.102)*bump((y-1.209)/.177);
    const flank=bump((z-.526+.24*(y-1.28))/.114)*bump((y-1.126)/.22);
    const gluteal=bump((z-.84-.27*(y-1.22))/.138)*bump((y-1.25)/.229);
    p[0]*=1-.09*max(0,-f)+.061*upright+.056*breast-.057*blade+.031*lumbar*C(4*u)+.048*haunch+.049*pec-.063*flank+.074*gluteal;
    p[2]+=(-.034*pec+.021*gluteal)*abs(a);
    // Paired semitendinosus muscles take over the underside of the rump.
    // The belly tucks up behind the last rib rather than forming a sphere.
    const belly=max(0,-f),groin=sat((z-.208)/.426),pin=sat((z-.434)/.421);
    const caudal=groin*groin*(3-2*groin);
    const center=bump(abs(a)/.483);
    p[1]+=(.147*caudal+.066*pin)*belly**1.43;
    p[0]*=1-.174*caudal*belly**1.19-.063*caudal*sat((1.4-y)*4.2);
    p[2]-=.059*pin*belly**1.43;
    const triceps=bump((z+.563-.561*(y-1.12))/.115)*bump((y-1.244)/.233);
    const shoulder=bump((z+.666-.473*(y-1.196))/.071)*bump((y-1.276)/.283);
    const pectoral=bump((z+.795+.22*(y-1.04))/.121)*bump((y-1.138)/.193);
    p[0]*=1+.073*triceps-.052*shoulder+.051*pectoral;
    p[1]-=.054*max(0,belly-.29)*pectoral;
    p[2]+=.031*center*pectoral;
    p[1]-=.018*center*max(f,0)*bump((z-.821)/.221);
    p[1]+=.039*bump((z+.435)/.15)-.024*bump((z-.09)/.47)*f;
    p[1]-=.047*pow(abs(f),13)*lumbar+.039*pow(abs(f),8)*breast;
    p[4]=(.855+.286*f+.063*C(5*u+2*t)+.036*upright-.072*blade+.045*haunch+.047*gluteal-.091*flank+.064*pec)*(1-.352*sat(1-abs(z)*2));
    p[4]*=1-.217*caudal*belly-.217*center*pectoral+.061*triceps-.092*shoulder+.143*pectoral;
  },true);
  const ribEnd=barrel.batch.p.length;
  // The dark cut along the crest forms one continuous parting.
  const maneBands=[],ears=[];
  form(neck,coat,[
    [0,-.327,-.084,.101,.199],[0,-.149,-.08,.222,.308],[0,.019,-.103,.264,.332],
    [0,.181,-.159,.237,.349],[0,.323,-.235,.202,.329],[0,.461,-.321,.17,.298],
    [0,.584,-.399,.135,.272],[0,.694,-.505,.111,.237],[0,.755,-.601,.094,.178],
    [0,.786,-.649,.073,.111],[0,.813,-.681,.003,.003]
  ],56,4,(p,a,f,t,u)=>{
    const y=p[1],ridge=bump((f-.311-.44*y)/.195),tendon=bump((f+.622-.656*y)/.181);
    const groove=bump((f+.361-.412*y)/.126),broad=bump((y-.31)/.32);
    p[0]*=1+(.139*ridge+.126*tendon-.082*groove)*broad;
    p[0]*=1-.087*max(f,0)**2;
    const splenius=bump((f-.51+.067*S(y*9))/.27)*bump((y-.51)/.37);
    const jugular=bump((f+.71-.37*y)/.117)*bump((y-.344)/.227);
    p[0]*=1+.082*splenius-.074*jugular;
    p[2]-=.021*bump((y-.31)/.21)*max(-f,0);
    p[2]-=.028*bump((y-.43)/.227)*bump((f+.83)/.336);
    const cut=bump((f-.14-.28*y)/.221);
    p[4]=.737+.088*f+.069*ridge+.093*tendon-.115*groove+.041*abs(a)-.066*cut-.329*bump((y-.563)/.226)*max(0,-f);
    const channel=bump((f+.42-.477*y+.086*S(9*y))/.127);
    const tendonA=bump((f+.249-.582*y+.094*S(8*y))/.099);
    const tendonB=bump((f-.41-.231*y)/.152);
    p[0]*=1-.042*cut+.043*broad*tendonA-.021*broad*channel+.031*broad*tendonB;
    const arch=bump((y-.45-.29*f)/.156)*bump((f+.329)/.609);
    const cord=bump((f+.575-.379*y+.172*S(7*y))/.055)*bump((y-.246)/.267);
    const low=bump((y-.053)/.167)*bump((f+.399)/.399);
    const rhombus=bump((y-.335-.43*f)/.183)*bump((f-.489)/.466);
    p[0]*=1+.167*arch+.053*cord+.102*low+.089*rhombus;
    const band=bump((f+.19-.77*y)/.19)*bump((y-.298)/.299);
    const valley=bump((f+.38-.77*y)/.111)*bump((y-.285)/.268);
    p[0]*=1+.062*band-.049*valley;p[4]*=1+.139*band-.145*valley;
    p[4]*=1+.153*arch+.117*cord-.133*low+.126*rhombus-.191*max(0,f)**2;
    p[4]+=.043*tendonA-.042*channel+.045*tendonB+.041*splenius-.1*jugular;
    p[1]+=.026*bump((y-.42)/.231)*f;
  });
  const napeEnd=neck.batch.p.length;
  // Section envelopes in the moving neck's local coordinates. Leave room
  // for the coat and the leather's thickness as the poll nods in stride.
  const bridleHull=[];
  for(let i=0;i<napeEnd;i+=168){
    const pos=neck.batch.p;
    let low=1e3,high=-1e3,w=0,y=0;
    for(let j=i;j<i+168;j+=3){
      w=max(w,abs(pos[j]));y+=pos[j+1]/56;
      low=min(low,pos[j+2]);high=max(high,pos[j+2])
    }
    bridleHull.push({y,mid:.5*(low+high),rx:w*1.048+.019,rz:.5*(high-low)+.046})
  }
  function guideRein(p,h){
    if(p.y>.823||p.y<-.1)return;
    let j=1;
    while(j<bridleHull.length-1&&bridleHull[j].y<p.y)j++;
    let a=bridleHull[j-1],b=bridleHull[j],s=sat((p.y-a.y)/(b.y-a.y));
    const z=mix(a.mid,b.mid,s),w=mix(a.rx,b.rx,s),r=mix(a.rz,b.rz,s);
    if(p.z<z)p.x=h*max(h*p.x,.055);
    const dx=p.x/w,dz=(p.z-z)/r,len=sqrt(dx*dx+dz*dz);
    if(len<1&&len>1e-5){
      p.x/=len;p.z=z+dz*r/len
    }
  }
  // Through the poll and withers a solid undercoat closes every gap
  // beneath independently tapered locks and fine silhouette hairs.
  const crest=[[.811,-.659],[.808,-.579],[.78,-.45],[.735,-.324],
    [.681,-.222],[.614,-.126],[.529,-.047],[.425,.041],[.336,.109],[.214,.176],[.134,.204]];
  const ridgeLine=k=>{
    const t=9.999*sat(k),i=t|0,u=t-i;
    return [mix(crest[i][0],crest[i+1][0],u),mix(crest[i][1],crest[i+1][1],u)]
  };
  form(neck,0x251311,crest.map(([y,z],j)=>[0,y-.025,z,.028+.016*S(j*P*.1),.026+.014*S(j*P*.1)]),15,2,
      (p,a,f,k,u)=>{p[0]*=1+.089*S(k*73+u*5);p[4]=.64+.19*C(u*3-k*24)},true);
  // Bony nasal bridge tapers into the muzzle. A crooked, narrow blaze follows
  // the midline from the upper lip to the star between the eyes.
  const skull=bone(neck),poll=v(0,.796,-.656);
  skull.scale.set(.936,.855,.932);
  const skullRows=[
    [0,.031,-1.081,.002,.002],[0,.042,-1.076,.059,.066],[0,.073,-1.052,.088,.107],
    [0,.121,-1.031,.111,.146],[0,.172,-1.018,.11,.147],[0,.231,-.989,.088,.139],
    [0,.296,-.941,.082,.134],[0,.368,-.87,.09,.154],[0,.437,-.791,.123,.206],
    [0,.516,-.731,.154,.228],[0,.596,-.711,.157,.201],[0,.672,-.73,.141,.147],
    [0,.762,-.692,.112,.12],[0,.814,-.669,.078,.069],[0,.839,-.67,.005,.004]
  ];
  function cutFace(p,a,f,t,u,k){
    const y=p[1],eye=bump((y-.636)/.046),socket=bump((f+.552)/.336)*eye;
    const brow=bump((y-.667)/.035)*bump((f+.478)/.248);
    const cheek=bump((y-.473)/.075)*bump((f-.07)/.368),ridge=bump((f+.671)/.186)*bump((y-.491)/.13);
    p[0]*=1-.091*socket+.083*brow+.074*cheek+.109*ridge-.051*bump((f+.374)/.219)*bump((y-.481)/.13);
    if(f<-.6)p[2]-=.009*bump(a/.22);
    const frontal=bump((y-.578)/.205)*bump((f+.846)/.143);
    const masseter=bump((y-.541)/.134)*bump((f-.29)/.291);
    const groove=bump((y-.51)/.127)*bump((f+.244)/.119);
    p[0]*=1-.049*groove+.042*masseter+.049*frontal;
    const hollow=bump((y-.472-.127*f)/.13)*bump((f+.468)/.177);
    const flare=bump((y-.178)/.051)*bump((f+.548)/.226);
    const jaw=bump((y-.411)/.093)*bump((f-.64)/.221);
    const nostril=bump((y-.167)/.033)*bump((f+.69)/.174);
    p[0]*=1-.054*hollow+.052*flare+.079*jaw-.13*nostril;
    p[2]+=.014*jaw-.0081*flare+.019*nostril;
    p[4]=.694-.211*groove+.121*frontal+.064*masseter-.592*socket-.213*hollow-.123*jaw+.137*brow-.067*C(u*4)+.084*t+.092*ridge-.082*cheek;
    const muzzle=y+.029*abs(a)+.012*S(7*u+.5)+.009*C(y*50+u*9);
    if(muzzle<.223)p[3]=0x742d21;
    if(muzzle<.19)p[3]=0x482221;
    if(muzzle<.159)p[3]=0x332024;
    p[4]*=1-.24*bump((y-.091)/.013);
    const white=.077+.063*bump((y-.429)/.117)+.215*bump((y-.602)/.048)+.044*bump((y-.217)/.031);
    if(f<-.51)p[5]=sat((white-abs(a+.031*S(26*y)+.013*C(68*y)))*16+.43)*sat((y-.139)*49)*sat((.669-y)*54);
  }
  form(skull,coat,skullRows,79,5,cutFace);
  // Project the eyelids onto the sculpted outer skull. The corneal dome
  // sits flush inside the sill and the pupil follows the horizontal plane.
  function orbit(y,z){
    let k=y<.596?9:10;
    while(k>1&&skullRows[k][1]>y)k--;
    const rows=skullRows,A=rows[k-1],B=rows[k],D=rows[k+1],E=rows[k+2];
    let u=sat((y-B[1])/(D[1]-B[1]));
    const val=i=>B[i]+.5*u*(D[i]-A[i]+u*(2*A[i]-5*B[i]+4*D[i]-E[i]+u*(3*(B[i]-D[i])-A[i]+E[i])));
    u=sat(u+(y-val(1))/(D[1]-B[1]));
    const f=min(1,max(-1,(z-val(2))/val(4))),a=sqrt(max(0,1-f*f));
    const p=[a*val(3),y,z,coat];cutFace(p,a,f,.66,0,k);return p[0];
  }
  const noseMotion=[],horseLids=[];
  for(const h of [-1,1]){
    // Nostrils, lips, cheekbones and expressive almond-shaped eyes.
    const snout=skull.batch;
    const rims=[[.001,.004,0x100d0e],[.61,.006,0x150e0f],[.802,.008,0x221112],
      [.866,.012,0x412221],[1,.015,0x603023],[1.086,.018,0x753723],
      [1.19,.013,0x602f23],[1.34,.004,0x622a1d],[1.51,-.004,0x58231b]];
    grid(snout,snout.p.length/3,28,rims.length-1,h>0);
    for(const [rad,alt,tint] of rims)for(let j=0;j<28;j++){
      const a=tau*j/28,t=S(a),n=C(a),e=.0272*t*rad*(1+.139*n);
      const d=.039*n*rad;
      const height=alt*(.91+.17*t+.18*n);
      const x=.077+.688*e+.71*height-.146*d;
      const y=.166+.871*d+.013*t*rad,z=-1.124+.73*e-.57*height+.368*d;
      const weight=sat((rad-.97)*1.89);
      noseMotion.push([snout.p.length,h*(e*.193+d*.034+.0034)*(1-weight),d*.113*(1-weight),(e*.175-.0039)*(1-weight)]);
      put(snout,h*mix(x,orbit(y,z)-.004,weight),y,z,tint,.82+.19*n);
    }
    const lip=[],line=[],jaw=[];
    for(let j=0;j<=19;j++){
      const u=j/19,a=u*1.559;
      const pt=[.106*h*S(a),.091+.026*u**3+.006*S(a),-1.033-.149*C(a)];
      lip.push(pt);line.push([pt[0]*.981,pt[1]-.008,pt[2]+.003]);jaw.push([pt[0]*.938,pt[1]-.017,pt[2]+.011]);
    }
    cord(skull,0x190d10,.0032,lip,6);
    cord(skull,0x693529,.0043,line,5);
    cord(skull,0x402328,.0047,jaw,5);
    for(let i=0;i<26;i++){
      const a=(i*.618%1)*1.43,y=.102+.017*S(16*i)**2;
      const x=.104*h*S(a),z=-1.042-.133*C(a);
      cord(skull,0x704f3e,[.00093,0],[[x,y,z],[x+h*.011*S(a),y-.012-.0091*C(i),z-.017-.004*C(3*i)]],3);
    }
    const lash=[],lid=[],ridge=[],under=[],d=skull.batch,start=d.p.length/3;
    for(let i=0;i<=18;i++){
      const k=i/18,z=-.854+k*.078,mid=.618+.019*k,arc=pow(max(0,S(P*k)),.674);
      const bottom=mid-.017*arc,top=mid+.020*arc;
      const at=(y,r)=>[h*(orbit(y,z)+r),y,z];
      lash.push(at(top,.002));lid.push(at(bottom,.0016));
      ridge.push(at(top+.008,-.0036));under.push(at(bottom-.007,-.0032));
      for(let j=0;j<=10;j++){
        const t=j/10,y=mix(bottom,top,t);
        const inside=abs((y-.627)/.0059)**2+abs((z+.813)/.022)**2;
        put(d,...at(y,.0023+.009*arc*S(t*P)),inside<=1?0x110d11:0x38221c,.75+.32*arc);
        d.m[d.m.length-2]=.214;d.m[d.m.length-1]=.047;
        if(i&&j){
          const a=start+i*11+j,b=a-11;
          if(h>0)d.i.push(a,b,b-1,a,b-1,a-1);else d.i.push(a,b-1,b,a,a-1,b-1);
        }
      }
    }
    // Each upper eyelid glides over the curved orbit as the horse blinks.
    const lidStart=skull.batch.p.length/3;
    for(let i=0;i<=18;i++){
      const k=i/18,z=-.854+k*.078,mid=.618+.019*k,arc=pow(max(0,S(P*k)),.674);
      for(let j=0;j<=4;j++){
        const t=j/4,y0=mid+.02*arc+.026*t;
        const y1=y0-.037*arc*(1-t);
        const r0=.0036*(1-t)+.0024*S(t*P)-.001*t;
        const r1=r0+arc*.0098*S(1.32*P*t);
        const x0=h*(orbit(y0,z)+r0),x1=h*(orbit(y1,z)+r1);
        horseLids.push([d.p.length,x1-x0,y1-y0,h*.011*arc*(1-t)]);
        put(d,x0,y0,z,coat,.426+.223*t+.062*S(t*P));
        if(i&&j){
          const a=lidStart+i*5+j,b=a-5;
          if(h>0)d.i.push(a,b,b-1,a,b-1,a-1);else d.i.push(a,b-1,b,a,a-1,b-1);
        }
      }
    }
    cord(skull,0x71321d,.0071,ridge,5);
    cord(skull,0x642a1a,.0053,under,5);
    let moving=skull.batch.p.length;
    const wink=()=>{
      for(let j=moving;j<d.p.length;j+=3){
        const [x,y,z]=[d.p[j],d.p[j+1],d.p[j+2]];
        const arc=pow(max(0,S(P*sat((z+.854)/.078))),.674),dy=-.037*arc;
        horseLids.push([j,h*(orbit(y+dy,z)-orbit(y,z)),dy,h*.011*arc]);
      }
    };
    cord(skull,hair,.0036,lash,5);wink();
    cord(skull,0x2a1716,.0028,lid,5);
    for(let j=0;j<3;j++){
      const path=under.slice(1+j,17-j).map(([x,y,z])=>[x-.001*h,y-.004-j*.0041,z-.002*j]);
      cord(skull,j===0?0x603325:0x802d19,.0029-j*.00074,path,4);
    }
    moving=skull.batch.p.length;
    for(let j=0;j<13;j++){
      const [x,y,z]=lash[4+j];
      cord(skull,hair,[.00078,0],[[x,y,z],[x+.011*h,y+.005+.004*S(j),z+.003]],4);
    }
    wink();
    const earStart=skull.batch.p.length;
    form(skull,mane,[[h*.062,.742,-.62,.045,.055],[h*.075,.819,-.6,.041,.059],[h*.093,.891,-.612,.032,.042],[h*.107,.964+.008*h,-.65,.004,.005]],20,4,(p,a,f,t)=>{
      p[0]+=h*t*t*(h===1?.017:.002);p[2]+=h*.043*t*t;
      if(f<-.47&&t>.24&&abs(a)<.85){p[3]=0x603124;p[2]+=.058*(1-abs(a))*S(P*t)}
      if(f<-.28&&f>-.6)p[3]=0x80321e;
    });
    for(let j=0;j<23;j++){
      const k=j/23,x=.056+.048*k,y=.819+.043*k;
      const side=h*(x+.011*S(j*2.41));
      filament(skull,j%3?mane2:0x794035,3,.0027,.24+.31*C(4.52*j),u=>[
        side+.012*h*u,y+.037*u,-.638-.019*S(u*P)+.004*S(j+u*3.5)]);
    }
    ears.push({start:earStart,end:skull.batch.p.length,h});
    cord(skull,leather,.02,[[h*.075,.781,-.566],[h*.155,.588,-.734],[h*.133,.465,-.82],[h*.108,.31,-.931],[h*.1,.129,-1.032]]);
    for(let k of [-1,1])cord(skull,k===1?brass:gold,.004,[[h*.091,.769,-.565+k*.012],[h*.172,.59,-.734+k*.012],[h*.15,.465,-.82+k*.012],[h*.125,.31,-.931+k*.012],[h*.114,.129,-1.032+k*.012]]);
    token(skull,h*.164,.565,-.731,.055,h);token(skull,h*.117,.212,-.993,.034,h);
    for(let i=0;i<8;i++){
      const k=i/8;
      ball(skull,brass,h*(.169-.044*k),.521-.242*k,-.785-.176*k,.006,.009,.007,0,0,6);
    }
    for(let i=0;i<9;i++){
      const x=h*(.171+.013*S(3*i)),z=-.712+.014*C(3*i);
      cord(skull,i%4?red:gold,[.005,.011,.001],[[h*.172,.523,-.726],[x,.47,z],[x,.393+.018*S(i),z+.023]],5);
    }
    const ring=Array.from({length:19},(_,j)=>[h*.124,.134+.031*S(j*tau/18),-1.016+.029*C(j*tau/18)]);
    cord(skull,brass,.0061,ring,5);
    ball(skull,gold,h*.133,.131,-1.029,.009,.012,.013,0,0,8);
    // A heavy fall to the left, finer short hairs to the right. Adjacent
    // locks share a wave field while the free ends react to each footfall.
    const n=rankHorse?(h<0?129:96):(h<0?398:308);
    for(let i=0;i<n;i++){
      const k=(i+.27*C(i*2.37))/n,[top,z]=ridgeLine(k);
      const length=(h<0?.292:.205)*(.696+.381*S(2.97*k))+.037*S(k*54)+.036*C(i*8.59)+.028*S(i*5.137);
      const drift=.114+.054*S(18*k)+.041*S(k*15.78)+.023*C(i*8.88);
      const root=.014*S(i*2.736)-h*.018,wave=.017*S(k*28.147)+.014*C(i*16.941);
      const reach=(.154+.11*k)*(h===1?.934:1)+wave+.027;
      const shape=u=>{
        const flex=S(P*u),tilt=1-(1-u)**3;
        const part=reach*(.54*tilt+.46*u)+.031*flex;
        const arc=.02+.014*S(k*24)+.018*C(i*2.53);
        const x=h*part+root+.011*S(12*u+5*i)*u+.011*flex*C(6*k+11*u+i*2.89);
        const y=top-.013+arc*(1-(1-u)**8)-length*u*u-.026*u+.0117*C(14*i)+.014*S(u*7.31+k*39)+.0091*C(8*u+i);
        return [x,y,z+drift*u+.017*flex+.0041*S(6*u+63*k)+.0081*C(i*2.341+8*u)];
      };
      const tint=[0x251311,mane,0x281517,0x48221b,0x251311,0x491817,0x6d3224,0x341b18][i%8];
      const j=neck.batch.p.length;
      filament(neck,tint,9,i%6===0?.00191:i%3?.00692:.0139,1.22+.76*S(i*18),shape);
      maneBands.push([j,k,h]);
    }
    // Forelock sweeps diagonally over the brow band.
    for(let i=0;i<79;i++){
      const k=i/79,skew=.016*S(10.246*i),reach=.12+.059*S(k*P)+.033*C(9.21*i);
      filament(skull,i%3?0x251311:0x48221b,9,.0021+.0037*S(i)**2,.34+.49*C(i),u=>[
        h*(-.006+.046*k+.009*S(7*u+i)+.019*u)-.058*u*u+.012*C(i*9.552),
        .806+.044*S(3.39*u)-reach*u*u+.018*C(5*k+.82)*u,
        -.649-.244*u**.82+skew+.0071*C(5*u+i)]);
    }
  }
  cord(skull,iron,.008,[[-.136,.131,-1.029],[.136,.131,-1.029]]);
  token(skull,0,.668,-.881,.045);
  for(let h of [-1,1])cord(skull,brass,[.008,.011,.01,.004],[[0,.683,-.878],[h*.059,.687,-.841],[h*.114,.702,-.786],[h*.134,.714,-.717]]);
  // Fitted noseband. Its front follows the slope of the nasal bone.
  for(let k=-1;k<=1;k++){
    const edge=[];
    for(let i=0;i<=26;i++){
      const a=i*tau/26,s=S(a),c=C(a);
      const x=.099*s,y=.246-.047*c+k*.011,z=-.99+.119*c+.005*k;
      edge.push([x,y,z]);
      if(i%2===0&&!k&&i!==26)ball(skull,brass,1.092*x,y,z+.012*c,.0045,.0051,.0062,0,0,5);
    }
    cord(skull,k===0?wine:k===1?gold:brass,k===0?.015:.0043,edge,7);
  }
  hoop(skull,leather,.017,0,.697,-.717,.13,.128,-.018);
  hoop(skull,gold,.005,0,.704,-.719,.137,.137,-.018);
  ball(tail,mane,0,-.032,.004,.077,.091,.117,0,0,14);
  // Curled locks share a root but not the same taper, wave or tip.
  // Several finer hairs follow each guide, separating as they leave the core.
  const paletteTail=[0x251311,0x281517,mane,0x48221b,0x341b18,0x251311,0x491817,0x522215,0x281517];
  const locks=rankHorse?19:53;
  for(let i=0;i<locks;i++){
    const a=i*2.399963,r=sqrt((i+.42)/locks),h=S(a),z=C(a);
    const length=1.305-.338*pow(r,3)+.107*S(3.819*i)+.049*C(i*2.113);
    const guide=(u,j=0)=>{
      const w=u*.77+.23,phase=8.61*u+i*1.226,parts=j*1.73+i*.81;
      const spread=(.033+.072*(1-(1-u)**10)+.043*u+.024*S(phase*.65))*r;
      const edge=.015*w*S(phase*2.35)+.0063*w*C(4.37*phase+i);
      const curl=.032*w*S(phase)+edge,split=j?(.009+.017*u+.034*u*u)*S(1.63*parts):0;
      const x=h*spread+curl+split*S(parts+.62*phase)+.028*S(7*u)*u;
      const y=-(length+(j?.061*S(parts*2.121):0))*u+.012*w*S(phase);
      const dz=.162*(1-(1-u)**10)+.075*u+.059*S(4.8*u)*u;
      return [x,y,dz+z*spread+.025*w*C(phase-.769)+.012*w*S(2.7*phase)+split*C(parts+.49*phase)]
    };
    if(i<(rankHorse?9:31)){
      const sections=rankHorse?9:19;
      cord(tail,paletteTail[i%7],Array.from({length:sections},(_,k)=>.035*pow(1-k/(sections-1),.51)+.0005),
        Array.from({length:sections},(_,k)=>guide(k/(sections-1))),5);
    }
    for(let j=0;j<(rankHorse?3:8);j++){
      const tint=paletteTail[(i+7*j)%9];
      filament(tail,tint,rankHorse?9:21,j<2?.012:j<4?.0064:.0023,a+j*1.63,u=>guide(u,j))
    }
  }
  // Hind stifle, hock and fetlock. Front and hind chains solve independently.
  const legs=[],tendons=[],sections=28;
  for(const front of [true,false]) for(const h of [-1,1]){
    const thigh=bone(horse,h*(front?.188:.186),1.295,front?-.62:.733);
    const shin=front?thigh:bone(thigh,0,-.443);
    const a=front?.632:.49,b=front?.536:.423,heel=bone(shin,0,-a),foot=bone(heel,0,-b);
    legs.push({front,h,thigh,shin,heel,foot,a,b});
    form(thigh,coat,front?[
      [0,-a-.036,0,.029,.032],[0,-a,.003,.056,.062],[0,-.53,.004,.047,.062],
      [0,-.401,.036,.076,.098],[0,-.313,.059,.091,.124],[0,-.249,.068,.086,.154],
      [0,-.158,.062,.101,.161],[0,-.072,.018,.128,.197],[0,.052,-.014,.134,.232],
      [0,.124,.012,.118,.168],[0,.197,.036,.074,.123],[0,.252,.078,.009,.011]
    ]:[
      [0,-.506,-.026,.031,.053],[0,-.462,-.006,.071,.104],[0,-.427,.005,.089,.122],
      [0,-.361,.031,.108,.151],[0,-.287,.064,.137,.181],[0,-.181,.076,.166,.238],
      [0,-.063,.047,.17,.245],[0,.014,.006,.168,.235],[0,.093,-.029,.144,.194],
      [0,.151,-.021,.091,.151],[0,.192,-.038,.033,.068],[0,.218,-.061,.002,.004]
    ],sections,3,(p,x,f,t)=>{
      const y=p[1],deltoid=bump((f+.48-.58*t)/.301),vein=bump((f-.139-.422*y)/.116),fold=bump((f-.361)/.109);
      const knee=bump((y+(front?.41:.35))/.175);
      const rump=bump((f-.58+.11*S(y*4))/.256);
      const head=bump((f-.27-.116*S(7*t))/.182)*bump((y+.237)/.171);
      p[0]*=1+.083*deltoid-.046*fold-.039*vein+.043*rump+.035*knee+.058*head;
      if(!front){p[2]+=.036*head;p[0]+=.013*h*bump((y+.164)/.198)}
      else p[0]+=.015*h*bump((y+.18)/.226);
      p[4]=.786+.126*min(0,y)+.103*abs(x)+.061*deltoid-.09*fold-.061*vein-.167*knee*max(0,-x*h);
      const tendon=bump((f+.257-.18*S(9*t))/.198);
      const biceps=bump((f+.396-.187*S(7*t))/.273);
      const head2=bump((f-.19+.14*S(11*t))/.487);
      const limb=bump((t-.53)/.314);
      p[4]*=1+limb*(.18*biceps-.179*tendon+.112*head2)-.191*sat((.39-t)/.34);
      if(front){
        const triceps=bump((y+.191)/.151)*bump((f-.18)/.419);
        const extensor=bump((y+.312)/.169)*bump((f+.521)/.271);
        p[0]*=1+.114*triceps+.161*extensor;
        p[4]*=1+.093*triceps+.073*extensor;
      }
      if(!front){
        if(t<.111+.019*f)p[3]=0x54231b;
        const flex=bump((f-.191-.096*S(t*9))/.117)*bump((t-.481)/.237);
        p[4]*=1-.241*flex-.164*sat((.317-t)/.191)+.125*bump((t-.53)/.31)*bump((f+.211)/.21);
      }
      if(front&&y<-.51-.023*f-.029*S(11*t))p[3]=0x54231b;
    });
    if(!front)form(shin,coat,[[0,-a-.048,0,.016,.036],[0,-a,.021,.052,.076],[0,-.419,.021,.052,.069],
      [0,-.306,-.007,.065,.084],[0,-.214,-.004,.087,.111],[0,-.123,.004,.097,.117],[0,-.06,.002,.103,.126],
      [0,.019,.003,.09,.108],[0,.07,.009,.044,.062],[0,.081,0,.008,.011]],22,3,(p,x,f,t)=>{
        p[0]*=1-.041*bump((f-.42)/.18)+.062*bump((f-.16)/.14);
        p[4]=.537+.284*t+.049*abs(x);
        // The skinned gaskin wraps the upper shin on the hero.
        p[0]*=1-.119*sat((p[1]+.37)/.28);
        p[2]*=1-.099*sat((p[1]+.363)/.28);
        if(p[1]<-.35+.023*S(7*f))p[3]=0x54231b;
      });
    form(heel,mane,[[0,-b-.051,0,.025,.038],[0,-b+.002,.009,.051,.067],[0,-b+.069,.002,.038,.052],
      [0,-b+.158,-.004,.032,.046],[0,-.122,.002,.039,.054],[0,-.038,.007,.044,.064],
      [0,.005,.006,.058,.079],[0,.034,0,.036,.032]],16,2,(p,x,f,t,u)=>{
        if(t<.39+.037*S(u*6)&&(h>0||!front))p[3]=0xb68e71;
        p[4]=.68+.23*t;
      });
    form(foot,0x241d21,[[0,-.181,-.048,.001,.001],[0,-.181,-.048,.069,.086],[0,-.168,-.046,.073,.093],
      [0,-.126,-.033,.066,.081],[0,-.101,-.025,.062,.074],[0,-.091,-.021,.053,.065],
      [0,-.044,-.011,.041,.052],[0,.012,.002,.042,.054]],18,1,(p,x,f,t,u)=>{
        if(t<.222)p[3]=iron;
        if(t>.604)p[3]=h===1||!front?0xb68e71:mane;
        if(t<.57)p[4]=.824+.069*C(u*8);
      });

    for(const j of [0,1,2])hoop(heel,j===1?red:brass,.012,0,-.13-j*.022,.008,.046,.059,0,12);
    for(let j=0;j<25;j++){
      const a=tau*(j*.618%1),y=-b+.055+.011*S(j*2.913);
      filament(heel,h===1||!front?j%3?0xb68e71:0x99694b:mane,2,.004,a+P*.5,u=>[
        (.031+.021*u)*S(a),y-u*(.083+.021*C(3.892*j)),.014+(.043+.023*u)*C(a)]);
    }
  }
  // Quilted saddle cloth, leather skirts, breastplate and crupper.
  const tassels=[];
  form(barrel,wine,[[0,1.036,-.025,.302,.443],[0,1.077,-.025,.38,.47],[0,1.157,-.025,.384,.5],[0,1.354,-.02,.356,.52],[0,1.542,0,.283,.504],[0,1.611,.06,.136,.432],[0,1.63,.073,.004,.373]],32,2,(p,x,f,t)=>{p[1]+=.291*f*f*(1-t);p[2]=.04+(p[2]-.04)*1.11; if(t<.14)p[3]=brass});
  ball(barrel,leather,0,1.59,.052,.265,.116,.445,0,0,18);
  // Curved wooden cantle with a padded and stitched oxhide cover.
  const pommel=barrel.batch,at=pommel.p.length/3;
  const cantle=(t,j)=>{
    const x=.264*(2*t-1),q=x/.264;
    const y=1.724-.079*q*q,z=.391-.168*q*q;
    return [x,y+[-.143,-.053,.041,.055,.063,.056,.048,-.047,-.134][j]-.004*abs(q),
      z+[-.081,-.037,.002,.027,.049,.071,.086,.071,.032][j]];
  };
  for(let i=0;i<=27;i++)for(let j=0;j<=8;j++){
    const p=at+i*9+j;
    put(pommel,...cantle(i/27,j),j===5?brass:j===3?0x883419:leather,.683+.256*S(2.169*i));
    if(i&&j)pommel.i.push(p-10,p-1,p,p-10,p,p-9);
  }
  for(const s of [-1,1]){
    const anchor=pommel.p.length/3,side=s<0?0:1;
    const hub=[s*.264,1.635,.232];
    put(pommel,...hub,0x472013,.86);
    for(let j=0;j<=8;j++){
      put(pommel,...cantle(side,j),leather,.93);
      if(j)pommel.i.push(anchor,anchor+j,anchor+j+1);
    }
    token(barrel,...hub,.039,s);
    cord(barrel,leather,[.029,.045,.032],
      [[s*.24,1.57,.172],[s*.255,1.611,.23],[s*.251,1.646,.269]],9);
  }
  for(const j of [2,6])cord(barrel,j===2?brass:gold,.007,Array.from({length:27},(_,i)=>cantle(i/26,j)));
  for(let k=0;k<29;k++)cord(barrel,0xbb844c,.00161,[cantle(k/29,4),cantle((k+.661)/29,4)],4);
  ball(barrel,brass,0,1.694,-.251,.199,.106,.092,.43);
  for(const h of [-1,1]){
    // Wrinkled leather seat, stitched saddle skirts and underbelly cinch.
    // Embroidered quilt panels and saddle binding.
    for(let j=0;j<6;j++){
      const f=.379+.062*j;
      const side=sqrt(1-f*f),path=[];
      const rows=[[1.077,-.025,.38,.47],[1.157,-.025,.384,.5],[1.354,-.02,.356,.52],[1.542,0,.283,.504]];
      for(let k=0;k<4;k++){
        const [y,z,w,r]=rows[k];
        path.push([h*(w*side+.007),y+.291*f*f*(1-(k+1)/6),.04+(z+f*r-.04)*1.11]);
      }
      cord(barrel,j===5?gold:j===4?brass:0x951826,.0054,path,5);
    }
    const belt=[[h*.242,1.511,.176],[h*.366,1.334,.137],[h*.376,1.134,.083],[h*.308,.973,.033],[h*.18,.848,-.004],[0,.789,-.04]];
    cord(barrel,leather,.041,belt,10);
    cord(barrel,brass,.008,belt.map(([x,y,z])=>[x+h*.032,y-.015,z]),5);
    // A padded breast collar joins the two shoulders under the neck.
    const collar=[[h*.268,1.501,-.37],[h*.331,1.444,-.59],[h*.323,1.392,-.773],[h*.247,1.346,-.918],[h*.142,1.304,-1.004],[0,1.297,-1.037]];
    cord(barrel,leather,.044,collar,10);
    for(let k of [-1,1]){
      const edge=collar.map(([x,y,z],i)=>[x+.033*h*C(i*.305),y+k*.026,z-.033*S(i*.305)]);
      cord(barrel,k===1?brass:gold,.005,edge,5);
    }
    for(let i=0;i<12;i++){
      const k=i/12*4.94,j=k|0,pt=collar[j].map((q,l)=>mix(q,collar[j+1][l],k-j));
      ball(barrel,i%3?brass:gold,pt[0]+.042*h*C(k*.305),pt[1],pt[2]-.042*S(k*.305),.011,.011,.011,0,0,6);
    }
    const strap=[[h*.223,1.575,.415],[h*.322,1.469,.623],[h*.382,1.304,.812],[h*.339,1.166,.944],[h*.207,1.114,1.058],[0,1.111,1.072]];
    const girth=[[h*.292,1.469,-.349],[h*.324,1.311,-.672],[h*.282,1.19,-.86],[h*.15,1.104,-.986],[0,1.088,-1]];
    for(const path of [strap,girth]){
      const rear=path===strap;
      const move=(x,y,z,k,offset=0)=>{
        const a=(rear?.151:.179)*max(0,k-1.12)**1.789;
        return [x+h*offset*C(a),y,z+(rear?1:-1)*offset*S(a)];
      };
      cord(barrel,leather,.038,path,10);
      for(const step of [-1,1]){
        cord(barrel,step===1?gold:brass,.00493,path.map(([x,y,z],i)=>move(x,y+step*.019,z,i,.0321)),6);
      }
      for(let j=0;j<20;j++){
        const k=j/20*(path.length-1),i=k|0;
        const [x,y,z]=path[i].map((q,l)=>mix(q,path[i+1][l],k-i));
        ball(barrel,j%3?brass:gold,...move(x,y,z,k,.039),.005,.006,.006,0,0,5);
      }
      path.slice(1,-1).forEach(([x,y,z],i)=>{
        token(barrel,...move(x,y,z,i+1,.036),i===1?.067:.046,h);
        if(i!==1){
          const [u,v,w]=move(x,y-.043,z,i+1,.051);
          const a=tassels.length*.7442,begin=barrel.batch.p.length;
          cord(barrel,red,[.008,.019,.012,.023,.019],[[u,v,w],[u+h*.005,v-.016,w],[u+h*.008,v-.044,w],[u+h*.013,v-.115,w],[u+h*.013,v-.139,w]],7);
          cord(barrel,gold,[.014,.016,.015],[[u+h*.005,v-.03,w],[u+h*.006,v-.034,w],[u+h*.006,v-.038,w]],7);
          for(let j=0;j<17;j++){
            const angle=tau*j/17,r=.023+.004*S(j*1.632);
            const dx=r*C(angle),dz=r*S(angle);
            filament(barrel,j%4===0?0x83101a:j%7===1?0xf05329:red,4,.0042,angle+1.56,t=>[
              u+h*.007+t*(h*.011+dx)+.45*dx*(1-t),v-.037-t*(.109+.019*S(j*7.32)),w+dz*(.483+.517*t)+.002*C(t*7+j)]);
          }
          tassels.push({begin,end:barrel.batch.p.length,h,a,v});
        }
      });
    }
    token(barrel,h*.392,1.213,-.01,.099,h);
    for(let j=0;j<8;j++){
      const x=.033*j;
      ball(barrel,brass,h*x,1.088+.36*x,-1.039+.636*x,.008,.011,.011,0,0,6);
    }
  }
  token(barrel,0,1.094,-1.042,.091);
  token(barrel,0,1.303,-1.077,.056);
  cord(barrel,leather,.027,[[0,1.319,-1.051],[0,1.222,-1.062],[0,1.104,-1.018]]);
  for(let j=-4;j<=4;j++){
    cord(barrel,j%3?red:brass,[.009,.014,.007,.001],[[.008*j,1.043,-1.023],[.012*j,.982,-1.011],[.013*j,.899,-.996],[.014*j,.857+.02*S(j),-.989]],5);
  }
  const hips=bone(rider),chest=bone(hips),head=bone(chest,0,.564,-.023);
  const arms=[],boots=[],plumes=[],insignia=[];
  // Each scale is cupped and scalloped along its lower edge. Dark iron and
  // bronzed lips catch different angles of light across the arm and tassets.
  function plates(b,x,y,z,w,r,h,count,n=16,flare=0){
    const d=b.batch;
    for(let j=0;j<count;j++){
      const o=y+j*h,W=w-j*flare;
      for(let i=0;i<n;i++){
        const theta=(i+.5+.14*(j%2))*tau/n,start=d.p.length/3;
        const point=(u,v,q)=>{
          const a=theta+u*P/n,cv=v+h*.093*u*u;
          return [x+S(a)*(W+q-cv*flare/h),o+cv,z+C(a)*(r+q)];
        };
        for(let k=0;k<=5;k++)for(let m=0;m<=4;m++){
          const u=(m-2)*.5;
          const g=[-.012,-.009,-.006,-.001,h*.58,h+.003][k];
          const inset=[-.001,.009,.011,.011,.007,-.003][k]-.0048*abs(u)**3-.0017*S(i*9.67+j*3.7)*u;
          const color=k===0?black:k<3?(j===0?gold:brass):k===3?black:(i+j)%5?iron:0x202934;
          put(d,...point(u,g,inset),color,(1-.43*u*u)*(k===0?.15:k===5?.28:.87+.11*C(i*13.4+j*7.5)));
          if(k&&m){const a=start+k*5+m;d.i.push(a-6,a-5,a,a-6,a,a-1)}
        }
        // Flattened brass fastening, two holes and looped red cord.

        // Six facets suffice for these 7 mm peened pins.
        const pin=d.p.length/3;
        put(d,...point(0,h*.356,.0126),gold,1.22);
        for(let a=0;a<7;a++){
          put(d,...point(.139*S(tau*a/6),h*.356+.0039*C(tau*a/6),.0098),a%2?brass:gold,.86);
          if(a)d.i.push(pin,pin+a,pin+a+1)
        }
        for(let k of [-1,1]) {
          const a=d.p.length/3;
          const y=h*(.251+.036*S(i*7.2+k+j));
          put(d,...point(.418*k,y,.0088),wine,.63);
          put(d,...point(.648*k,y,.0088),red,.58);
          put(d,...point(.723*k,h*.471,.0112),0xce4325,.89);
          put(d,...point(.912*k,h*.441,.0107),wine,.82);
          put(d,...point(k*.849,h*.721,.0049),0x9c251a,.79);
          put(d,...point(k*.986,h*.708,.004),wine,.64);
          d.i.push(a,a+1,a+3,a,a+3,a+2,a+2,a+3,a+5,a+2,a+5,a+4);
        }
      }
    }
  }
  // A repoussé taotie on a curved bronze backing. Paths are in local
  // coordinates of the plate, following its curvature as they turn outward.
  function beast(b,y,z,size,slope=0){
    const d=b.batch,base=d.p.length/3;
    const face=(x,v,q)=>[x*size,y+v*size,z+(x*x*.198+v*v*.132-q+slope*v)*size];
    const N=44;
    const bands=[[.002,.11,brass],[.51,.081,brass],[.601,.052,0x184043],[.73,.038,black],
      [.826,.068,brass],[.854,.078,gold],[.924,.068,black],[.949,.083,gold],[.996,.054,brass],[1.04,-.054,black]];
    grid(d,base,N,bands.length-1,true);
    for(const [r,q,c] of bands)for(let j=0;j<N;j++){
      const a=tau*j/N,l=S(a),h=C(a),u=r*(1+.058*C(4*a)+.028*C(12*a));
      put(d,...face(u*l,u*h,q),c,.88+.096*C(j))
    }
    for(let h of [-1,1]){
      const strip=(c,r,p)=>cord(b,c,Array.isArray(r)?r.map(v=>v*size):r*size,p.map(([x,y,z])=>face(x*h,y,z)),6);
      const dot=(c,x,y,z,w,t,k,r=0)=>ball(b,c,...face(h*x,y,z),size*w,size*t,size*k,0,r*h,10);
      // Heavy incised brows curl over recessed jade eyes.
      dot(black,.363,.031,.137,.284,.171,.087,.257);
      dot(0x184043,.368,.05,.23,.136,.127,.076,.216);
      dot(0x235654,.368,.052,.277,.091,.096,.063,.216);
      dot(brass,.345,.043,.341,.032,.058,.024);
      strip(gold,[.033,.079,.101,.081,.047,.024,.008],[
        [.014,.149,.247],[.164,.29,.231],[.371,.333,.199],[.6,.291,.166],[.745,.391,.147],[.729,.537,.117],[.611,.521,.096]]);
      strip(brass,[.034,.052,.069,.04,.011],[[.071,.033,.153],[.201,.179,.19],[.487,.222,.153],[.68,.248,.126],[.741,.342,.123]]);
      strip(gold,[.051,.056,.047,.038,.012],[[.213,-.044,.209],[.342,-.118,.19],[.531,-.083,.158],[.672,.039,.107],[.756,.274,.109]]);
      strip(brass,[.031,.054,.052,.039,.015],[[.113,-.146,.172],[.389,-.262,.183],[.687,-.158,.147],[.816,.067,.071],[.913,.094,.027]]);
      // Rearward horns, cheek scrolls and curled upper lip.
      strip(gold,[.051,.094,.087,.061,.023,.004],[
        [.183,.396,.167],[.356,.569,.166],[.577,.622,.104],[.783,.719,.09],[.892,.917,.071],[.912,1.047,.047]]);
      strip(brass,[.05,.093,.073,.041,.012],[[.128,.426,.141],[.267,.709,.156],[.478,.783,.079],[.584,.874,.028],[.571,.953,.019]]);
      strip(gold,[.021,.055,.051,.036,.019],[[.068,.399,.239],[.108,.612,.211],[.228,.748,.174],[.281,.831,.112],[.331,.96,.058]]);
      strip(brass,[.102,.12,.11,.073,.036],[[.114,-.362,.208],[.334,-.476,.176],[.561,-.436,.118],[.631,-.342,.059],[.578,-.22,.016]]);
      strip(gold,[.034,.061,.053,.034,.01],[[.062,-.38,.323],[.209,-.481,.304],[.401,-.482,.225],[.52,-.416,.175],[.564,-.376,.161]]);
      strip(gold,[.057,.042,.004],[[.391,-.498,.154],[.334,-.632,.169],[.27,-.681,.191]]);
      strip(gold,[.023,.043,.056,.038,.011],[[.009,-.787,.1],[.13,-.731,.093],[.23,-.718,.094],[.381,-.632,.081],[.444,-.542,.056]]);
      dot(black,.144,-.309,.302,.094,.063,.041,-.297);
    }
    cord(b,brass,[.068,.118,.094,.152,.186,.064].map(q=>q*size),[[0,.486,.221],[0,.289,.272],[0,-.059,.284],[0,-.193,.28],[0,-.281,.248],[0,-.353,.173]].map(p=>face(...p)),8);
    cord(b,gold,[.024,.041,.019].map(q=>q*size),[[0,.421,.324],[0,.064,.382],[0,-.157,.382]].map(p=>face(...p)),6);
    ball(b,0x184043,...face(0,.682,.171),.073*size,.129*size,.069*size,0,0,12);
  }
  ball(hips,wine,0,0,0,.194,.116,.144);
  form(chest,iron,[[0,-.065,0,.149,.123],[0,.127,0,.15,.112],[0,.331,0,.217,.145],[0,.439,-.005,.24,.144],[0,.512,0,.184,.111],[0,.538,0,.094,.086]],28,2);
  plates(chest,0,.137,0,.179,.138,.042,7,22,-.01);
  // Lacquered yoke and folded scarf. The collar meets the neck under the jaw.
  form(chest,0x994f31,[[0,.501,-.004,.09,.087],[0,.555,-.011,.081,.083],[0,.584,-.012,.079,.081],[0,.613,-.016,.069,.069]],26,2,
    (p,a,f,t)=>{p[4]=.537+.114*f+.119*C(a*7);p[0]*=1+.054*bump((a-.332)/.168)});
  form(chest,black,[[0,.378,-.002,.229,.156],[0,.441,-.004,.239,.169],
    [0,.483,-.003,.215,.136],[0,.509,0,.162,.109],[0,.515,0,.097,.078]],38,2);
  form(chest,wine,[[0,.459,-.019,.14,.131],[0,.479,-.023,.168,.151],
    [0,.501,-.022,.168,.154],[0,.528,-.018,.152,.144],[0,.551,-.014,.144,.13],
    [0,.571,-.008,.119,.118],[0,.565,.004,.074,.081]],62,3,(p,a,f,t,u,k)=>{
      const fold=S(23*t+3.81*a+.78*S(5*u))+.55*S(37*t+.73*C(3*u))+.221*S(49*t+2.29*a);
      p[1]+=.012*f-.011*a-.012*S(P*t)*f*f;
      p[2]+=.0068*fold*f;p[0]+=.0068*fold*a;
      p[4]=.647+.278*fold+.099*C(4*u);
      if(k===3||t>.81)p[3]=0x981327;
    });
  for(let j=0;j<3;j++){
    const path=[];
    for(let i=0;i<=44;i++){
      const a=i*tau/44,r=.0037*S(3*a)+.003*j;
      path.push([(.154+r)*S(a),.538+.015*C(a)-.011*S(a)-.006*j,-.019+(.148+r)*C(a)]);
    }
    cord(chest,j===0?brass:j===1?red:wine,j===0?.00183:.0033,path,5);
  }
  beast(chest,.382,-.186,.091,.028);
  for(const [y,c,w,r] of [[.028,leather,.178,.137],[.043,gold,.177,.136],[.072,red,.178,.135],[.094,red,.177,.138],[.116,gold,.178,.136]]){
    hoop(chest,c,c===gold?.008:.022,0,y,0,w,r,.006);
  }
  token(chest,0,.08,-.151,.064);
  ball(chest,0x956448,0,.565,.002,.075,.104,.081,0,0,17);
  for(const h of [-1,1]){
    // The leather shoulder suspension has two rolled seams and inset studs.
    const strap=[[.063,.357,-.145],[.083,.389,-.159],[.112,.429,-.148],
      [.139,.464,-.13],[.163,.483,-.085],[.174,.497,-.03],[.175,.496,.024],[.164,.478,.081],[.121,.422,.137]].map(([x,y,z])=>[h*x,y,z]);
    cord(chest,leather,.027,strap,10);
    for(const side of [-1,1]){
      const edge=strap.map(([x,y,z],j)=>[x+h*side*.019,y+.022*S(j*P/8),z-.021*C(j*P/8)]);
      cord(chest,side>0?brass:gold,.0041,edge,5);
    }
    for(let j=1;j<7;j++){
      const [x,y,z]=strap[j];
      ball(chest,j%2?brass:gold,x,y+.027*S(j*P/8),z-.027*C(j*P/8),.005,.005,.005,0,0,6);
    }
    for(let j=0;j<2;j++){
      const path=[[.058,.34,-.178],[.083,.351,-.155],[.127,.37,-.14],[.169,.391,-.123],[.194,.423,-.088]];
      cord(chest,j===0?brass:gold,j?.004:.006,path.map(([x,y,z])=>[x*h,y+j*.012,z]),6);
    }
    const badge=bone(chest,h*.185,.489,-.129);
    insignia.push(badge);
    for(let i=0;i<4;i++)cord(badge,gold,[.017,.013,.001],[[0,0,.02],[h*.024,.04+i*.009,.06+i*.02],[h*.096,.069+i*.015,.105+i*.029]]);
    token(chest,h*.139,.453,-.165,.028);
    // Articulated thigh tassets and greaves.
    const thigh=bone(hips,h*.108), shin=bone(thigh,0,-.469), shoe=bone(shin,0,-.451);
    const stirrup=bone(shoe);
    boots.push({thigh,shin,shoe,h,stirrup,aim:v(),tilt:new T.Quaternion()});
    cord(stirrup,brass,.014,[[-.081,.055,-.076],[-.091,-.086,-.075],[0,-.106,-.074],[.091,-.086,-.074],[.081,.055,-.076],[0,.107,-.074],[-.081,.055,-.076]],8);
    cord(stirrup,leather,.016,[[0,.091,-.075],[-.072*h,.248,-.117],[-.142*h,.461,-.009],[-.192*h,.666,.102]]);
    form(thigh,wine,[[0,-.487,0,.063,.083],[0,-.449,0,.087,.093],[0,-.403,0,.09,.11],
      [0,-.327,0,.104,.125],[0,-.151,0,.113,.129],[0,-.061,0,.111,.123],[0,.033,0,.091,.113],[0,.071,0,.067,.076]],18,2,
      (p,a,f,t,u)=>{const wrinkle=S(7*u+9*t)+.39*C(3*u-54*t);p[0]*=1+.066*wrinkle;p[2]*=1+.079*wrinkle;p[4]=.68+.17*wrinkle});
    // Folded edge of the silk coat beneath the flaring thigh guard.
    form(thigh,wine,[[0,-.398,0,.126,.13],[0,-.393,0,.132,.143],[0,-.387,0,.136,.147],
      [0,-.358,0,.133,.144],[0,-.308,0,.124,.142],[0,-.273,0,.111,.12]],32,1,
      (p,a,f,t,u,k)=>{
        const pinch=S(9*u+1.7*t)+.28*S(18*u-4*t);
        p[0]*=1+.046*pinch;p[2]*=1+.067*pinch;p[1]+=.033*max(0,-f)-.027*max(0,f)+.007*pinch;
        p[4]=.71+.152*pinch;if(k===1)p[3]=brass;if(k===2)p[3]=red
      });
    plates(thigh,0,-.325,0,.128,.142,.062,5,12,.002);
    ball(shin,leather,0,-.202,0,.075,.274,.087,.05,0,14);
    plates(shin,0,-.292,0,.071,.085,.063,4,10,-.004);
    ball(shin,iron,0,-.012,-.061,.093,.121,.052);
    ball(shin,brass,0,-.012,-.081,.079,.103,.04);
    token(shin,0,-.007,-.121,.05);
    hoop(shin,gold,.009,0,-.36,0,.064,.083);
    form(shoe,leather,[[0,-.103,-.068,.072,.146],[0,-.088,-.068,.079,.152],[0,-.074,-.068,.078,.149],
      [0,-.058,-.068,.078,.146],[0,-.023,-.063,.079,.142],[0,-.004,-.052,.076,.119],
      [0,.021,-.023,.068,.088],[0,.052,-.002,.066,.076],[0,.102,.005,.066,.07]],26,1,
      (p,a,f,t,u,k)=>{
        const raise=(max(0,-f))**7;
        p[1]+=.034*raise;
        if(k<2)p[3]=black;else if(k===2)p[3]=brass;else if(f<-.6&&k<6)p[3]=0x83471b;
        p[4]=.77+.13*t+.074*a
      });
    ball(shoe,black,0,-.092,-.038,.068,.012,.122);
    for(let i=0;i<3;i++)hoop(shoe,i===0?brass:leather,.006,0,.028+i*.023,.004,.068,.08,0,16);
    cord(shoe,brass,.006,[[0,.051,-.082],[0,.021,-.132],[0,.018,-.203],[0,-.03,-.216]],6);
    const upper=bone(chest,h*.237,.441), lower=bone(upper,0,-.322), hand=bone(lower,0,-.314);
    arms.push({upper,lower,hand,h});
    form(upper,wine,[[0,-.351,0,.052,.059],[0,-.309,0,.077,.081],[0,-.29,0,.074,.073],[0,-.26,0,.09,.091],[0,-.218,0,.092,.098],[0,-.153,0,.099,.096],[0,.023,0,.083,.09]],22,2,
       (p,a,f,t,u)=>{const wrinkle=S(7*u+6*t)+.62*C(4*u-27*t);p[0]*=1+.078*wrinkle;p[2]*=1+.077*wrinkle;p[4]=.69+.162*wrinkle});
    hoop(upper,brass,.0058,0,-.29,0,.076,.078,.006);
    plates(upper,0,-.172,0,.124,.146,.047,4,14,.003);
    ball(upper,brass,0,.004,0,.127,.105,.141);
    ball(upper,iron,0,.018,0,.12,.099,.133);
    // Lion-head pauldron with swept gilt fins.
    const lionBase=upper.batch.p.length;
    ball(upper,brass,h*.067,.014,0,.083,.093,.105,0,0,16);
    for(let j=0;j<2;j++){
      const line=[];
      for(let i=0;i<=30;i++){
        const a=tau*i/30;
        line.push([h*(.072+.006*j),.012+.089*C(a)+.004*j,.115*S(a)])
      }
      cord(upper,j===0?black:gold,.0057,line,5);
    }
    for(let i=0;i<11;i++){
      const a=2*P*i/11,k=S(a),l=C(a);
      cord(upper,i%2?gold:brass,[.022,.016,0],[[h*.093,.014+.058*k,.083*l],[h*.096,.015+.094*k,.111*l],[h*.056,.013+.097*k,.152*l]],5);
    }
    for(const k of [-1,1]){
      ball(upper,black,h*.141,.022,k*.043,.009,.013,.027,-k*.53);
      ball(upper,0x184043,h*.148,.022,k*.043,.006,.008,.009,-k*.53);
      cord(upper,brass,[.004,.006,.006,.002],[[h*.151,.019,k*.017],[h*.152,.008,k*.037],[h*.143,.01,k*.064],[h*.117,.026,k*.081]]);
      cord(upper,brass,[.005,.008,.008,.007,.004],[[h*.124,.052,k*.027],[h*.102,.071,k*.057],[h*.087,.085,k*.056],[h*.085,.083,k*.041],[h*.092,.07,k*.032]]);
      cord(upper,gold,[.007,.012,.008,.003],[[h*.149,.019,k*.014],[h*.146,.044,k*.044],[h*.129,.061,k*.066],[h*.117,.059,k*.087]]);
      cord(upper,gold,[.009,.012,.003],[[h*.151,-.013,k*.036],[h*.144,-.033,k*.055],[h*.112,-.033,k*.084]]);
      cord(upper,steel,[.01,.003],[[h*.141,-.025,k*.024],[h*.143,-.06,k*.015]]);
      cord(upper,gold,[.025,.018,.002],[[h*.063,.051,k*.044],[h*.12,.091,k*.082],[h*.182,.14,k*.115]]);
    }
    ball(upper,brass,h*.14,-.009,0,.035,.036,.051);
    ball(upper,black,h*.169,.002,0,.013,.012,.022);
    for(const k of [-1,1]){
      cord(upper,gold,[.005,.004,.002],[[h*.175,-.013,k*.003],[h*.159,-.026,k*.028],[h*.141,-.022,k*.042]],5);
      cord(upper,0x184043,[.004,.003,.003],[[h*.133,.05,k*.052],[h*.121,.069,k*.067],[h*.094,.084,k*.074]],5);
    }
    ball(upper,iron,h*.139,-.048,0,.018,.015,.038);
    ball(upper,brass,h*.137,-.062,0,.023,.01,.038);
    // Turn the two guardian heads toward the direction of the charge.
    for(let i=lionBase;i<upper.batch.p.length;i+=3){
      const p=upper.batch.p,x=p[i],z=p[i+2];
      p[i]=x*C(.404)+h*z*S(.404);p[i+2]=z*C(.404)-x*h*S(.404)
    }
    ball(lower,ink,0,-.137,0,.072,.199,.075);
    plates(lower,0,-.252,0,.056,.064,.054,4,10,-.007);
    hoop(lower,gold,.008,0,-.267,0,.059,.06);
    ball(hand,leather,h*.008,0,.005,.056,.068,.052);
    for(let j=0;j<4;j++){
      const y=.034-j*.022;
      cord(hand,j%2?brass:leather,[.013,.015,.012,.011,.008],[[h*.044,y,.026],[h*.052,y,-.013],[h*.021,y,-.047],[-h*.016,y,-.045],[-h*.032,y,-.022]],7);
    }
    cord(hand,leather,[.02,.021,.013],[[-h*.017,.025,.038],[-h*.046,.037,.006],[-h*.047,.012,-.023]],8);
  }
  // Continuous brow, orbit, malar plane, cheeks and chin. Eye and lip edges
  // use the very same surface as the skull so that they stay inset in profile.
  function bump(q){return Math.exp(-q*q)}
  // Cartilage, cheekbone, infraorbital rim, upper lip and chin share one
  // continuous skin surface. Local units below are millimetres.
  function visage(X,Y){
    const side=X<0?-1:1,x=abs(X)*1000,y=Y*1000;
    const oval=(u,v,w,h)=>bump((x-u)/w)*bump((y-v)/h);
    const lip=51.2-.059*x+.49*S(x*.31)+.27*side*sat(x*.21);
    const tip=oval(0,80.23,10.6,8.9),wing=oval(13.6,76.34,6.53,6.45);
    const bridgeEdge=oval(7.79,100,4.56,17),bulb=oval(5.4,81,4.55,5.64);
    const angle=oval(9.9,76.5,2.59,4.97),pit=oval(11.73,73.64,4.74,1.99);
    const bridge=oval(.41*side,98,12.99,31.2),keel=oval(0,82,9.1,12.3);
    const flare=oval(10.7,73,4.4,2.5),furrow=oval(19,77,2.7,6.7);
    const philtrum=oval(4.37,63,2.53,6.8);
    const muscle=oval(17+.57*(73-y),61,3.3,11.7);
    const cheek=oval(46,88+side,26,17.9),hollow=oval(48,57,19,17);
    const jaw=oval(61,39,16,16),mentum=oval(0,18,32,16);
    const brow=oval(29,122+.141*x,33,11.3);
    const arch=oval(31,119+.121*x,23,4.8);
    const glabella=oval(0,127,15,14);
    const corrugator=oval(7.8+.123*(y-128),130,1.29,11.3);
    const socket=oval(19.3,104.4,9.1,5.9);
    const bag=oval(36,101+.092*(x-34)**2/6,17.63,4.35);
    const fold=oval(32,98+.104*(x-34)**2/6,18,1.72);
    const orbit=oval(31.7,112+side*.5,24.8,15.7);
    const crease=oval(37,98+.174*x,24,3.2);
    const shelf=oval(34,100+.18*x,17.4,3.51);
    const chinDimple=oval(0,38,21,4.3);
    return (-103.5+26.2*(x/74)**2+7.7*(x/76)**4+
      12.81*orbit-9.26*brow-2.87*arch-3.53*glabella+1.05*crease-1.82*shelf+
      .66*corrugator+1.38*socket-1.69*bag+.78*fold-
      10.43*cheek+4.31*hollow-3.81*jaw+.92*side*cheek-
      18.97*bridge-6.75*keel-9.91*tip-10.48*wing+1.86*furrow+1.67*flare-
      1.28*bulb+1.04*angle+1.19*pit-.51*bridgeEdge-
      4.92*oval(0,72,5.21,5.91)-1.44*philtrum+2.11*muscle-
      10.18*oval(0,51,33,16.3)-9.01*mentum+2.12*chinDimple+
      17.3*bump((y+7)/10.1)+1.56*oval(28,lip,.9,3.2)-
      2.91*oval(8,lip+3.4,16.2,3.2)-3.63*oval(0,lip-3.3,17.3,3.28))*.001;
  }
  const skin=0xc0825c;
  const skullFirst=head.batch.p.length;
  const folds=[],expressive=[];
  const markFace=(offset,kind)=>expressive.push([offset,head.batch.p.length,kind]);
  // Allocate the denser part of the loft along the visible facial arc.
  form(head,skin,[
    [0,-.012,-.046,.012,.017],[0,-.003,-.036,.041,.058],[0,.018,-.027,.061,.071],
    [0,.035,-.014,.073,.082],[0,.048,-.008,.078,.088],[0,.059,-.004,.079,.094],
    [0,.071,-.006,.08,.101],[0,.084,-.004,.082,.103],[0,.097,-.004,.084,.105],
    [0,.111,-.002,.085,.107],[0,.124,.001,.086,.107],[0,.141,.002,.087,.11],
    [0,.166,.005,.088,.113],[0,.2,.01,.089,.1],[0,.243,.01,.061,.074],[0,.267,.02,.003,.004]
  ],120,7,(p,s,f,t,u)=>{
    const a=u+.614*S(u),side=S(a),face=C(a);
    if(abs(s)>.00001)p[0]*=side/s;
    p[2]+=(face-f)*.098;
    const x=abs(p[0]),y=p[1],front=sat((-face-.166)*2.95);
    p[2]=mix(p[2],visage(p[0],y),front*sat((y+.006)/.011)*sat((.198-y)/.033));
    const eye=bump((x-.034)/.026)*bump((y-.115)/.015);
    const nose=bump((x-.015)/.006)*bump((y-.087)/.019);
    const cheek=bump((x-.047)/.023)*bump((y-.082)/.022);
    p[4]=.896-.051*face-.334*eye-.404*sat((y-.12)/.044)-.267*bump((y-.068)/.006)*bump(x/.02);
    // The underside rounds back from the chin into the jaw and neck.
    const lower=bump((y-.019)/.021);
    p[2]+=.0062*lower*bump((x-.055)/.021);
    p[1]+=.0054*lower*sat((x-.028)/.034);
    p[4]*=1-.127*nose+.095*cheek-.218*sat((x-.049)/.023);
    p[4]*=1-.289*lower*(1-.76*front);
    if((face>-.21+.046*bump((y-.084)/.024)&&y>.06)||t>.81)p[3]=hair;
  });
  markFace(skullFirst,0);
  for(const h of [-1,1]){
    const d=head.batch;
    const face=(x,y,r=0)=>[h*x,y,visage(x*h,y)-r];
    const stroke=(color,width,paths)=>cord(head,color,width,paths.map(([x,y,z])=>face(x,y,z)),5);
    // Curved, tapered individual hairs. Follow the skin near the root, then
    // lift off in the terminal third; longer beard strands hang under the jaw.
    function hairline(x,y,X,Y,width,color,depth,curl=0,fly=0,n=3){
      const q=atan2(Y-y,X-x)+P/2,dx=C(q)*width,dy=S(q)*width;
      for(let j=0;j<=n;j++){
        const f=j/n,s=S(f*P),w=(.38+.734*s)*(1-.96*f);
        const xx=mix(x,X,f)+curl*s,yy=mix(y,Y,f);
        const base=d.p.length/3;
        const zz=visage(xx*h,max(.003,yy))-depth-.00034*s+fly*f*f+min(.0,.003-yy)*.08;
        put(d,h*(xx-dx*w),yy-dy*w,zz,color,.67+.241*s);
        put(d,h*(xx+dx*w),yy+dy*w,zz-.00018*s,color,1.16+.51*s);
        if(j)d.i.push(base-2,base-1,base,base,base-1,base+1);
      }
    }
    // The globe remains still as two curved, articulated eyelids close over it.
    // Each lid carries its own waterline, eyelashes and crease, with control
    // points for the open edge, the fully closed edge and the arch between.
    const base=d.p.length/3,N=31,M=7;
    const lids=x=>{
      const t=sat((abs(x)-.0154)/.03452),s=pow(max(0,S(t*P)),.771);
      const mid=.10944+.00349*t+.00039*h-.00078*S(2*P*t);
      const top=mid+.00446*s+.00019*h*s+.00057*S(t*2*P);
      const low=mid-.00331*s+.00047*C(2*P*t)*s+.00039*S(t*2*P);
      const shut=mix(top,low,.839-.051*t);
      return {s,t,mid,low,top,shut};
    };
    const edge=[],wet=[],lash=[],lining=[],tear=[],lb=[],margin=[],radiusWet=[],radiusCrease=[],radiusLash=[];
    for(let i=0;i<=N;i++){
      const x=.0154+.03452*i/N;
      const {s,t,mid,low,top}=lids(x);
      edge.push([x,top+.00371*s+.00111*t,.00099+.00017*s]);
      wet.push([x,low-.00039,.00157]);
      margin.push([x,low+.000047,.00184]);
      lash.push([x,top-.00008,.00172]);
      lining.push([x,top+.00047,.00172]);
      tear.push([x,low-.00386*s-.00114*t,.00027]);
      lb.push(.00011+.00021*s);
      radiusWet.push(.00017+.00051*s);
      radiusCrease.push(.00016+.00015*s);
      radiusLash.push(.00019+.00057*s*(.83+t*.61));
      for(let j=0;j<=M;j++){
        const q=j/M,y=mix(low,top,q),depth=.00121+.00197*s*S(P*q);
        put(d,...face(x,y,depth),0xb58f76,.825);
        d.m[d.m.length-2]=.214;d.k[d.k.length-1]=5;
        if(i&&j){
          const a=base+i*(M+1)+j,b=a-M-1;
          if(h>0)d.i.push(a,b-1,b,a,a-1,b-1);else d.i.push(a,b,b-1,a,b-1,a-1);
        }
      }
    }
    for(const upper of [false,true]){
      const start=d.p.length/3;
      for(let i=0;i<=N;i++){
        const x=.0154+.03452*i/N;
        const {s,t,mid,low,top,shut}=lids(x);
        const y0=upper?top:low,dist=(upper?1:-1)*(.0026+.00693*s);
        for(let j=0;j<=M;j++){
          const u=j/M,w=S(P*u),y=y0+u*dist;
          const h0=.00174*(1-u)**1.18+.00057*w-.00029*u;
          const y1=mix(shut,y0+dist,u);
          const h1=h0+s*((upper?.00328:.00127)*w+.00117*(1-u));
          const [X,Y,Z]=face(x,y,h0);
          const [X1,Y1,Z1]=face(x,y1,h1);
          folds.push([d.p.length,Y1-Y,Z1-Z,-s*(1-u)*(upper?.0022:.0008)]);
          const shadow=upper?.49+.161*w-.068*bump((u-.58)/.133):.639+.093*w-.071*bump((u-.63)/.12);
          put(d,X,Y,Z,skin,shadow+.079*u);
          if(i&&j){
            const a=start+i*(M+1)+j,b=a-M-1;
            if((h>0)===upper)d.i.push(a,b-1,b,a,a-1,b-1);else d.i.push(a,b,b-1,a,b-1,a-1);
          }
        }
      }
      function shift(first,w=1){
        for(let i=first;i<d.p.length;i+=3){
          const x=d.p[i],y=d.p[i+1],{s,low,top,shut}=lids(x);
          const dy=(shut-(upper?top:low))*w;
          const dz=visage(x,y+dy)-visage(x,y)-s*w*.00132;
          folds.push([i,dy,dz,-s*w*(upper?.0023:.0008)]);
        }
      }
      if(upper){
        let first=d.p.length;
        stroke(0x452319,radiusLash,lining);
        stroke(0x291714,radiusLash,lash);
        for(let i=5;i<N;i++){
          const [x,y]=lash[i];
          hairline(x,y,x+.00069+.00177*i/N,y+.00046+.00057*S(i),.00024,hair,.00224,-.00049,-.00067);
        }
        shift(first);
        first=d.p.length;
        stroke(0x66351f,radiusCrease,edge);shift(first,.43);
      }else{
        const first=d.p.length;
        stroke(0xa36049,radiusWet,wet);
        stroke(0xd09274,lb,margin);
        shift(first);
      }
    }
    // The fleshy inner and outer corners hide the poles of the eyeball.
    ball(head,0x84452f,...face(.01617,.10952+h*.00039,.00141),.00172,.00088,.00049,0,0,8);
    const browStart=d.p.length;
    // Interleaved brow hairs grow up by the nose, sweep over the brow
    // ridge and come down at the temple. Interrupt both layers at the scar.
    let seed=h<0?2901:7813;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
    const hairDye=[0x211814,0x553827,0x261e1c,0x422c23,0x65452d];
    for(let j=0;j<177;j++){
      const f=(j+random())/177,x=.007+.049*f+.0028*(random()-.5),a=.5*(random()+random());
      const y=.1209+.0079*S(f*2.51)+.0097*(a-.17)*(1-.39*f)+.0011*(random()-.5)+.00049*h;
      if(h===1&&x>.0412&&x<.0461)continue;
      const X=x+.004+.0047*f+.0041*random(),Y=y+.0066-.0094*f*f-.0039*a+.00031*h+.0021*(random()-.42);
      if(h===1&&x<.042&&X>.0447)continue;
      hairline(x,y,X,Y,.00032+.00022*random()-.00012*f,hairDye[j%5],.00053+.00071*a,-.0016*(1-f),-.00037);
    }
    markFace(browStart,1);
    const jawStart=d.p.length;
    // The inset nares follow an oblique teardrop on the lower alar plane.
    const nares=d.p.length/3;
    for(let i=0;i<=20;i++){
      const u=i/20,n=pow(max(0,S(P*u)),.711),x=.00541+.00947*u;
      const y=.07172+.00125*S(P*u)+.00041*u+.00026*h-.00061*S(P*u*2);
      for(let j=0;j<=8;j++){
        const v=j/8;
        const Y=y+.0031*n*(v-.54)*1.21;
        const depth=.00051-.00011*n+.00041*u+.00061*v;
        const col=[0x60301f,0x3c2017,0x271614,0x261412,0x341916,0x371a16,0x472318,0x733825,0x935138][j];
        put(d,...face(x,Y,depth),col,.89);
        if(i&&j){
          const a=nares+9*i+j;
          if(h>0)d.i.push(a,a-1,a-10,a,a-10,a-9);
          else d.i.push(a,a-10,a-1,a,a-9,a-10);
        }
      }
    }
    // A closed lip mesh with a subtle Cupid's bow and a textured lower lip.
    const seam=[],thick=[];
    const first=d.p.length/3;
    for(let j=0;j<=28;j++){
      const t=j/28,x=.0275*t,n=pow(max(0,C(.5*P*t)),.71);
      const arc=.0512-.059*x+.00049*S(x*310)+.00027*h*sat(t*5);
      const rise=.00287*n+.00132*bump((x-.0076)/.0052);
      seam.push([x,arc,.00161*n+.00041]);thick.push(.00011+.00049*n);
      for(let k=0;k<7;k++){
        const q=(k-3)/3,y=arc+q*(k>3?rise*1.17:.00584*n);
        const color=[0xaa6e51,0xb06c52,0x975340,0x472016,0x784030,0x844332,0x995940][k];
        put(d,...face(x,y,.00029+.00134*n*(1-abs(q))),color,.811+.107*S(j*4.86));
        if(j&&k){
          const a=first+7*j+k;
          d.i.push(a-8,a-7,a,a-8,a,a-1);
        }
      }
    }
    stroke(0x3a1c14,thick,seam);
    // Uneven moustache, underlip tuft and chin guard hairs. The beard
    // emerges from a residual shadow embedded in the cheek pigment map.
    for(let j=0;j<221;j++){
      const t=(j+random())/221,x=.00017+.0268*t+.00184*(random()-.5);
      const u=random(),y=.0625-.0091*t*t+.00574*random()-.00175*t;
      const length=.00461+.00487*u+.0189*t**4*(.67+.57*random());
      const dx=.0028+.0044*S(3*t)+.0034*(random()-.55)+.00354*t;
      hairline(x,y,x+dx+.00103*S(7.88*j),y-length*(.94+.131*C(j*4.1)),.00021+.000326*u,hairDye[j%5],
        .00032+.0023*u,.00046+.00171*t,-.0037*t*u,4);
    }
    for(let j=0;j<414;j++){
      const f=random(),x=.00026+.0351*f,y=.0411-.0139*f-.0321*random()+.0034*S(11*f+h);
      if(y<.002+.0049*f)continue;
      const spread=sat(1.27-f*1.61),curl=random();
      const length=(.0031+.0072*random())*(.52+.61*spread)+(.015+.021*random())*sat((.033-y)/.021)*spread;
      const tip=x*(1-(.27+.197*random())*spread)+.0062*(curl-.57);
      hairline(x,y,tip,y-length,.00022+.00047*random(),hairDye[j%5],
        .00023+.0037*random(),.00222*(random()-.5),-.0083*random()+.00121*curl,4);
    }
    // Sparse stragglers interrupt the sweeping outline of the moustache.
    for(let j=0;j<51;j++){
      const run=.5+.48*S(j*47.391+2.94*h);
      const x=.0042+.0221*run,y=.066+.002*S(7.1*j)-.009*run*run;
      hairline(x,y,x+.011+.0061*S(j*6.712),y-.0078-.023*run**3,
        .000189+.000073*run,hairDye[j%5],.00274,-.0007,-.0047,5);
    }
    // Fine transitional growth from the cheek down to the jaw.
    for(let j=0;j<274;j++){
      const x=.021+.0452*random(),y=.023+.0111*random()+(.0132+.0257*(x/.065)**3)*random();
      if(y>.044&&x<.036||y<.004+.34*x)continue;
      const length=.00121+.0034*random();
      hairline(x,y,x-.00127*random(),y-length,.00015+.00017*random(),hairDye[j%5],.00032+.00046*random(),.00018,-.00075,2);
    }
    for(let j=0;j<112;j++){
      const f=random(),x=.00029+.0111*f,y=.0416-.0044*f-.0063*random();
      hairline(x,y,x-.00126+.0025*random(),y-.0031-.0121*random(),.00029+.00028*random(),hairDye[j%5],.00059,.00074,-.0019,3);
    }
    // Damp flyaways escape the fitted lining, of mixed lengths and roughness.
    for(let j=0;j<109;j++){
      const f=j/109,x=.056+.0181*f+.0027*(random()-.5),y=.151+.0131*random();
      const length=.022+.051*f+.024*random();
      hairline(x,y,x-.004+.0141*random(),y-length,.00031+.00092*random(),hairDye[j%5],.00092+.0036*random(),-.0052+.0081*random(),-.0031,6);
    }
    for(let j=0;j<26;j++){
      const x=.046+.0171*random(),y=.149+.0091*random();
      hairline(x,y,x+.0039+.0053*random(),y-.013-.032*random(),.00021+.00048*random(),hairDye[j%5],.0031+.0021*random(),-.0054+.0063*random(),-.0023,6);
    }
    markFace(jawStart,2);
    // Padded leather backing sits within a fanned stack of cheek lames.
    form(head,hair,[[h*.073,.014,.009,.005,.044],[h*.076,.036,.003,.013,.066],
      [h*.079,.119,.007,.011,.069],[h*.076,.179,.002,.011,.077]],16,2);
    const panel=(a,y,w=0)=>{
      const drop=(.18-y),u=-.849+.363*(drop/.18)+a*1.811;
      return [h*((.121-.004*S(y*13.3)+w)*C(u)+drop*.012+.012*S(u)**2),
        y+.021*(a-.38)+.016*C(a*P)*drop/.18,.012+.141*S(u)+drop*.071];
    };
    // The padded liner is continuous, including behind the overlap of the
    // guard scales. From the front it also hides their unfinished backs.
    const liner=d.p.length/3;
    for(let row=0;row<=9;row++)for(let i=0;i<=23;i++){
      const a=i/23,y=.002+.0197*row;
      const pt=panel(a,y,-.0136+.0039*bump((a-.031)/.043));
      put(d,...pt,row===0||i===0?0x45231d:0x21151c,.513+.116*C(i*2.5));
      if(row&&i){
        const k=liner+row*24+i;
        d.i.push(k-25,k-24,k,k-25,k,k-1);
      }
    }
    for(let row=0;row<5;row++){
      const start=d.p.length/3,base=.002+.034*row,N=27;
      for(let j=0;j<6;j++)for(let i=0;i<=N;i++){
        const a=i/N;
        const y=base+[-.006,-.0045,-.002,.001,.022,.038][j]-.0046*bump((a-.24)/.21);
        const point=panel(a,y,[-.011,.003,.005,.0048,.003,-.003][j]);
        put(d,...point,[black,brass,row?brass:gold,black,iron,0x202934][j],(.81+.13*C(17*a))*(j===5?.32:1));
        if(i&&j){
          const b=start+j*(N+1)+i;
          if(h<0)d.i.push(b-N-2,b-N-1,b,b-N-2,b,b-1);
          else d.i.push(b-N-1,b-N-2,b,b-1,b,b-N-2);
        }
      }
      for(let i=0;i<8;i++){
        const a=.076+.12*i;
        ball(head,i%2?brass:gold,...panel(a,base+.011,.0056),.0032,.0032,.0032,0,0,5);
        if(i%2===0)cord(head,wine,.00144,
          [panel(a,base+.013,.0046),panel(a+.031,base+.023,.005),panel(a+.089,base+.02,.003)],4);
      }
    }
    for(let k=0;k<3;k++){
      const u=k===2?1:k*.046;
      const edge=Array.from({length:12},(_,i)=>panel(u,.18-.185*i/11,.0051));
      cord(head,k===1?brass:gold,k===1?.002:.00467,edge,7);
    }
    token(head,.122*h,.116,.008,.0385,h);
    // Swept brow blades have an indented central rib and a thinner inner pair.
    for(let j=0;j<3;j++){
      const profile=[
        [.104,.197,-.073],[.13,.202,-.021],[.142,.218,.027],[.151,.244,.07],[.158,.285,.106],[.162,.326,.127]];
      const path=profile.map(([x,y,z],i)=>[h*(x+j*.005*S(i*.6)),y-j*.0127*S(i*.49)-j*i*.00376,z+.035*j]);
      const rib=[.008,.013,.014,.011,.004,.0004].map(n=>n*(1-j*.215));
      cord(head,j===1?brass:gold,rib,path,6);
      cord(head,j===2?gold:brass,rib.map(q=>q*.28),path.map(([x,y,z],i)=>[x+h*.89*rib[i],y+.46*rib[i],z]),4);
    }
    // A continuous bending rachis supports individually barred vanes. Each
    // barb has a dark base, copper face, ragged end and pale outer edge.
    const root=bone(head,h*.068,.261,.003),length=1.328;
    cord(head,brass,[.021,.023,.017,.008],[[h*.066,.253,.003],[h*.074,.293,.007],[h*.087,.339,.012],[h*.101,.369,.022]],9);
    cord(head,gold,.0034,[[h*.055,.26,-.004],[h*.065,.296,-.01],[h*.082,.336,-.004],[h*.097,.36,.011]],6);
    const d2=root.batch;
    const n=38;
    cord(root,gold,Array.from({length:n+1},(_,i)=>.0125*(1-i/n)+.0018),
      Array.from({length:n+1},(_,i)=>[0,length*i/n,0]),7);
    for(let k=0;k<144;k++){
      const f=k/144,y=.107+(length-.152)*f;
      const down=sat(f*4+.09),tip=1-.81*f**9,inner=.0012+.003*f;
      const width=down*tip*(.037+.014*S(P*f)+.006*C(k*2.291))*(k%19===3?.69:1);
      for(const side of [-1,1]){
        const gap=k%17===3?.0031:.00053;
        const l=(.079+.011*C(k*12.847+h))*tip;
        const w=width*(1+.067*side);
        const start=d2.p.length/3;
        for(let j=0;j<=3;j++){
          const q=j/3,x=inner+w*q,z=-w*q*(.12+.24*q)+.00072*S(k*7.71);
          const yy=y+l*(.36*q+.64*q*q);
          const stripe=(k+148+Math.floor(3.3*q))%17;
          const tint=stripe===2?0xebb776:stripe<=1?0x41252a:stripe<5?0x6f1d15:
             [0x69150e,0xb52d13,0xe05a25,0xb03117,k%4?0xb33419:0xde8339][j===3?4:j];
          for(let i=0;i<2;i++)put(d2,side*x,yy+i*(.0096-(gap+.0012)*q),z,tint,.88+.136*C(k*8.41)+.056*i);
          if(j){
            const a=start+j*2;
            d2.i.push(a-2,a,a+1,a-2,a+1,a-1);
          }
        }
      }
    }
    plumes.push({h,root,length});
  }
  // Gathered hair emerges under the nape protection and splits into wisps.
  form(head,hair,[[0,-.014,.109,.051,.035],[0,.028,.094,.091,.048],
    [0,.082,.069,.092,.053],[0,.145,.055,.098,.061],[0,.196,.038,.084,.061]],23,2);
  for(let i=0;i<113;i++){
    const a=(i/112-.5)*2.853,x=S(a)*.097,z=C(a)*.093;
    const length=.17+.021*S(i*3.92)+.032*C(a);
    filament(head,[hair,0x35201a,0x21161c,0x3b2926][i%4],7,.0056+.0022*S(7*i),a+1.39,u=>[
      x*(1-.31*u*u)+.0068*S(i*1.86+4*u),.153-length*u,z*(1-.39*u)+.061+.068*u*u]);
  }
  ball(head,black,0,.197,.008,.124,.111,.141,0,0,36);
  // A padded silk strip lies beneath the brow of the helmet, turned
  // over at the edge and caught with saffron running stitches.
  const wrap=(i,u)=>{
    const a=(i-.5)*2.42,b=.1371+.0063*abs(S(a))+.00181*S(6*a);
    const r=.008*S(P*u)+.0037*S(2*P*u+.61*a);
    return [(.115+r)*S(a),b+.032*u,-(.126+r)*C(a)];
  };
  const band=head.batch,baseBand=band.p.length/3;
  for(let i=0;i<=37;i++)for(let j=0;j<=8;j++){
    put(band,...wrap(i/37,j/8),j===1?0x762615:wine,.486+.286*S(.734*j));
    const k=baseBand+i*9+j;
    if(i&&j)band.i.push(k,k-1,k-10,k,k-10,k-9);
  }
  cord(head,0x6e2e19,.00186,Array.from({length:43},(_,i)=>wrap(i/42,0)),5);
  for(let i=0;i<35;i++)cord(head,0xb17438,.00048,[wrap((i+.1)/35,.081),wrap((i+.67)/35,.109)],4);
  // Lacquered hat band studded with alternating gilded studs and cabochons.
  hoop(head,iron,.009,0,.186,0,.135,.168,.013,56);
  for(let i=0;i<40;i++){
    const a=i*tau/40;
    ball(head,i%2?gold:0x184043,.143*S(a),.186+.013*C(a),.176*C(a),.0048,.0059,.0048,0,0,6);
  }
  hoop(head,brass,.019,0,.185,0,.119,.15,.013,56);
  hoop(head,gold,.008,0,.171,0,.129,.153,.013,56);
  for(let i=0;i<10;i++){
    const a=i*tau/10;
    function shell(k,dx=0,bump=0){
      return [(.125+bump)*S(a+dx)*C(k),.197+(.113+bump)*S(k),.008+(.143+bump)*C(a+dx)*C(k)]
    }
    cord(head,i%2?brass:gold,.00471,Array.from({length:11},(_,j)=>shell(j*.125)),6);
    // Interlocking bronze cloud scrolls, inset between the sweatband and crown.
    for(let h of [-1,1]){
      const path=[[0,.189],[.114,.247],[.192,.348],[.153,.439],[.086,.422],[.061,.366],[.114,.331]];
      cord(head,i%2?brass:gold,.00164,path.map(([u,v])=>shell(v,h*u,.0013)),5);
      cord(head,brass,[.002,.0027,.0031,.0021,.001],
        [[.044,.519],[.143,.61],[.221,.743],[.163,.831],[.026,.911]].map(([u,v])=>shell(v,h*u,.001)),5);
    }
    for(let j=0;j<6;j++)ball(head,brass,...shell(.201+j*.164,0,.004),.0036,.0036,.0036,0,0,5);
  }
  // Flared bronze crest with a central nephrite lozenge.
  for(let h of [-1,1]){
    const arc=[[.003,.182,-.162],[.021,.204,-.151],[.043,.221,-.131],[.054,.237,-.116],[.058,.263,-.093],[.052,.28,-.071]];
    for(let i=0;i<3;i++){
      const cr=arc.map(([x,y,z],j)=>[h*(x+.011*i*S(j*.48)),y-.007*i+.022*i*(j/5)**2,z+.008*i]);
      cord(head,[gold,brass,gold][i],[.004,.006,.009,.008,.005,.0001],cr,7);
    }
    cord(head,gold,[.006,.009,.007,.004,.002],[[0,.192,-.161],[h*.027,.221,-.146],[h*.019,.257,-.128],[h*.012,.281,-.11],[0,.311,-.079]]);
  }
  ball(head,brass,0,.224,-.143,.029,.042,.014,.37,0,14);
  ball(head,0x184043,0,.224,-.155,.019,.028,.008,.37,0,16);
  ball(head,0x235654,0,.224,-.161,.013,.021,.006,.37,0,13);
  for(const y of [.287,.298,.308])hoop(head,y===.298?brass:gold,.005,0,y,.007,.055,.061,0,24);
  ball(head,brass,0,.31,.006,.055,.047,.054,0,0,20);
  ball(head,wine,0,.351,.043,.042,.041,.049,.41,0,16);
  for(let i=0;i<256;i++){
    const a=i*2.39996,w=i<102?.0043+.0014*C(i):.0019+.0013*C(3*i);
    filament(head,[red,wine,0xd2331c,red][i%4],8,w,a,u=>[
      S(a)*(.029+.041*S(P*u))+.004*S(i+5*u),
      .326+(.079+.021*S(9.17*i))*S((3.28+.29*C(i))*u)+u*.036*S(3.74*i),.006+C(a)*.061*S(P*u*.89)+(.147+.026*C(2.52*i))*u*u]);
  }
  // Fangtian huaji. Twin crescents flank the diamond-section spearhead.
  const weapon=bone(chest),streamer=bone(weapon,0,1.128);
  cord(weapon,leather,.027,[[0,-1.045,0],[0,1.25,0]],14);
  cord(weapon,iron,.028,[[0,-.322,0],[0,.447,0]],12);
  cord(weapon,brass,[.001,.044,.037,.03],[[0,-1.19,0],[0,-1.047,0],[0,-.983,0],[0,-.94,0]],12);
  for(let j=-5;j<=10;j++)hoop(weapon,j%3?brass:gold,.005,0,.13*j,0,.027,.027,0,10);
  for(const y of [-.875,-.43,.48,1.16,1.24,1.49])hoop(weapon,gold,.014,0,y,0,.033,.033);
  form(weapon,steel,[[0,1.133,0,.031,.031],[0,1.47,0,.034,.034],[0,1.565,0,.077,.029],[0,1.704,0,.051,.024],[0,1.972,0,.0001,.0001]],8,1,(p,s,f,t)=>{if(abs(s)<.5)p[3]=t>.6?iron:gold});
  for(const h of [-1,1]){
    for(const y of [1.245,1.483])cord(weapon,gold,[.027,.016,.024],[[0,y,0],[h*.081,y+.018,0],[h*.153,y,0]],8);
    form(weapon,steel,[[h*.077,1.043,0,.001,.001],[h*.137,1.164,0,.028,.014],[h*.174,1.354,0,.046,.027],[h*.148,1.507,0,.037,.019],[h*.069,1.673,0,.001,.001]],8,4,
      (p,s,f,t)=>{if(s*h<-.25)p[3]=gold;else if(s*h<.58)p[3]=iron});
    token(weapon,h*.159,1.362,-.018,.034);
  }
  for(let i=0;i<18;i++){
    const a=tau*i/18,x=S(a),z=C(a);
    cord(streamer,i%5?red:gold,[.009,.018,.013,.001],[[x*.031,0,z*.031],[x*.055,-.067,z*.053],[x*.053,-.17,z*.057],[x*.079,-.318+.061*C(7*a),z*.062]]);
  }
  // Horn-and-sinew bow. Each recurve has three sections and two nocks.
  // The arrow pass (bowNock) points along -Z even with a canted wrist.
  const bowNock=bone(hips), arrow=bone(bowNock), quiver=bone(hips), limbs=[];
  const horn=0x4c2017,bamboo=0xbf864a;
  const stringM=new T.MeshStandardMaterial({color:0xe2c491,roughness:.7});
  const stringG=new T.CylinderGeometry(.0026,.0026,1,5);
  cord(bowNock,leather,[.016,.024,.024,.014],[[-.022,-.144,0],[-.022,-.104,0],[-.022,-.044,0],[-.022,.056,0]],10);
  for(let j=-6;j<=2;j++)hoop(bowNock,j===-6||j===2?gold:j%2?brass:ink,.004,-.022,.02*j,0,.023,.022,0,12);
  for(const sign of [-1,1]){
    const baseY=sign>0?.046:-.118;
    const root=bone(bowNock,-.022,baseY,0),mid=bone(root,0,sign*.219,.069),ear=bone(mid,0,sign*.216,.065);
    const tip=new T.Group();ear.add(tip);tip.position.set(0,sign*.159,-.069);
    const string=new T.Mesh(stringG,stringM);bowNock.add(string);
    limbs.push({sign,root,mid,ear,tip,string});
    for(const [part,dy,dz,width] of [[root,.219,.069,.024],[mid,.216,.065,.02],[ear,.159,-.069,.011]]){
      const shape=[];
      for(let i=0;i<=8;i++){
        const u=i/8,r=width*(1-.27*u);
        shape.push([0,u*dy*sign,dz*u+S(P*u)*(part===mid?.017:part===root?-.009:.021),r,part===ear?.009:.013]);
      }
      if(sign<0)shape.reverse();
      form(part,horn,shape,10,1,(p,x,f,u,k,j)=>{
        if(f<-.6)p[3]=ink;
        if(abs(x)>.89)p[3]=brass;
        if((j===2||j===7)&&part!==ear)p[3]=wine;
      });
      const half=shape[4];
      hoop(part,gold,.002,0,half[1],half[2],half[3],half[4],0,10);
      ball(part,brass,0,sign*dy,dz,width*.89,.016,.014,0,0,8);
    }
  }
  function fletch(b,x,y,z,a){
    cord(b,bamboo,.0065,[[x,y,z],[x,y,z-(b===arrow?.748:.62)]],7);
    for(let i=0;i<3;i++){
      const theta=a+tau*i/3,dx=C(theta),dy=S(theta),d=b.batch,base=d.p.length/3;
      for(let [u,w] of [[.02,.005],[.039,.021],[.134,.014],[.162,.005]]){
        put(d,x+w*dx,y+w*dy,z-u,i?0xd8cdb2:0xaa1a12);
      }
      d.i.push(base,base+1,base+2,base+2,base+3,base);
    }
    cord(b,wine,.0075,[[x,y,z-.157],[x,y,z-.187]],6);
  }
  fletch(arrow,0,0,0,.44);
  cord(arrow,steel,[.007,.018,.0001],[[0,0,-.736],[0,0,-.761],[0,0,-.829]],6);
  form(quiver,leather,[[0,0,0,.069,.059],[0,.241,0,.072,.081],[0,.511,0,.087,.093]],16,2,(p,x,f,t,u)=>{
    if(C(u*5)>.68)p[3]=wine;
  });
  for(let y of [.02,.063,.399,.482,.511])hoop(quiver,y===.399||y===.063?brass:gold,.009,0,y,0,.072+.028*y,.065+.057*y);
  token(quiver,.08,.347,0,.041,1);
  for(let j=0;j<11;j++){
    const peg={batch:{p:[],m:[],c:[],k:[],i:[]},position:v(.052*S(2.39*j),.751+.049*C(j*7),.045*C(j*2.39))};
    fletch(peg,0,0,0,2.39*j);
    // Bake the upright shafts into the quiver mesh.
    const dst=quiver.batch,src=peg.batch,base=dst.p.length/3;
    for(let i=0;i<src.p.length;i+=3)dst.p.push(src.p[i]+peg.position.x,peg.position.y+src.p[i+2],peg.position.z-src.p[i+1]);
    dst.c.push(...src.c);dst.m.push(...src.m);dst.k.push(...src.k);dst.i.push(...src.i.map(x=>base+x));
  }
  for(const b of bones){
    const {p,c,m,k,i}=b.batch; delete b.batch;
    if(!i.length)continue;
    const g=new T.BufferGeometry();
    for(const [key,d,n] of [['position',p,3],['color',c,3],['patina',m,2],['coatKind',k,1]])g.setAttribute(key,new T.Float32BufferAttribute(d,n));
    g.setIndex(i); g.computeVertexNormals();
    const mesh=new T.Mesh(g,surface);mesh.castShadow=mesh.receiveShadow=true;b.add(mesh);
  }
  // Pack only vertices with appreciable motion. The two eyelids move
  // independently of the eyeball. Jaw, nostrils, brow and facial hair have
  // continuous weights through the skull so there are no open seams.
  const faceMesh=head.children.find(o=>o.isMesh).geometry;
  const facial=faceMesh.attributes.position;
  facial.setUsage(T.DynamicDrawUsage);
  const restFace=facial.array.slice(),movements=[];
  for(const [a,b,k] of expressive){
    for(let i=a;i<b;i+=3){
      const x=restFace[i],ax=abs(x),y=restFace[i+1],z=restFace[i+2];
      if(k===0&&z>-.049)continue;
      const jaw=sat((.058-y)/.027)*sat((-z-.041)/.043);
      const frown=bump((y-.128)/.0096)*bump((ax-.017)/.029);
      const alar=bump((y-.076)/.0071)*bump((ax-.0157)/.0064);
      const hairFall=k===2?sat((.019-y)/.048):0;
      const corner=bump((y-.05)/.0091)*bump((ax-.024)/.0122);
      if(frown+jaw+alar+hairFall+corner<.012)continue;
      movements.push(i,Math.sign(x),jaw,frown,alar,hairFall*hairFall,corner);
    }
  }
  const motions=new Float32Array(movements),lidRig=new Float32Array(folds.flat());
  const facialEnd=expressive[expressive.length-1][1];
  // Reuse subpixel expression changes while polling all controls every frame.
  // The eyelids have their own threshold so even very short blinks are smooth.
  let lastSet=-1,lastJaw=-1,lastBreathe=-1,lastWind=-1,lastFall=-1,lastClosed=-1;
  movements.length=folds.length=0;
  function breathe(t,close,gallop,turn,shock,attack,defend,phase){
    const pos=facial.array,r=restFace;
    const exhale=.5+.5*S(2.17*t-.471+.19*S(.8*t));
    const set=sat(.171+.106*C(t*.971)+defend*.376+.57*attack+shock*.4);
    const breaths=.34*exhale+.32*gallop+.57*shock+attack*.9;
    const jaw=.00056*exhale+breaths*.00129+.00037*gallop*C(phase);
    const wind=.00176*S(3.49*t)+.0048*turn+.00289*attack;
    const fall=.00076*C(2.61*t)+gallop*(.0044+.0027*S(phase+.19));
    const closeL=sat(close+.119*set+.131*shock),closeR=sat(close*1.028+.109*set+.137*shock);
    const lidsDue=abs(closeL-lastClosed)>.002;
    const faceDue=abs(set-lastSet)>.019||abs(breaths-lastBreathe)>.059||abs(jaw-lastJaw)>.000047||
      abs(wind-lastWind)>.00024||abs(fall-lastFall)>.00029;
    if(!faceDue&&!lidsDue)return;
    if(faceDue){
      lastSet=set;lastBreathe=breaths;lastJaw=jaw;lastWind=wind;lastFall=fall;
    }
    if(faceDue)for(let j=0;j<motions.length;j+=7){
      const i=motions[j],side=motions[j+1],chin=motions[j+2],brow=motions[j+3],nose=motions[j+4],fringe=motions[j+5],mouth=motions[j+6];
      pos[i]=r[i]+side*(.0012*breaths*nose-.0011*set*brow+.00063*mouth*set)+fringe*wind;
      pos[i+1]=r[i+1]-.00194*set*brow-jaw*chin+.00071*nose*breaths-.00134*mouth*set;
      pos[i+2]=r[i+2]+jaw*.31*chin-.00091*set*brow+fringe*fall-.00077*nose*breaths;
    }
    if(lidsDue)lastClosed=closeL;
    if(lidsDue)for(let j=0;j<lidRig.length;j+=4){
      const i=lidRig[j],k=r[i]>0?closeL:closeR;
      pos[i+1]=r[i+1]+lidRig[j+1]*k;
      pos[i+2]=r[i+2]+lidRig[j+2]*k+lidRig[j+3]*4*k*(1-k);
    }
    facial.clearUpdateRanges();
    facial.addUpdateRange(skullFirst,facialEnd-skullFirst);
    facial.needsUpdate=true;
  }
  // Dynamic indexed meshes already own packed normal arrays. Accumulate raw
  // area vectors once and leave the final normalisation to the vertex shader.
  function bendNormals(g){
    const p=g.attributes.position.array,a=g.attributes.normal,n=a.array,idx=g.index.array;
    n.fill(0);
    for(let i=0;i<idx.length;i+=3){
      const j=3*idx[i],k=3*idx[i+1],l=3*idx[i+2];
      const x=p[k]-p[j],y=p[k+1]-p[j+1],z=p[k+2]-p[j+2];
      const u=p[l]-p[j],v=p[l+1]-p[j+1],w=p[l+2]-p[j+2];
      const a=y*w-z*v,b=z*u-x*w,c=x*v-y*u;
      n[j]+=a;n[j+1]+=b;n[j+2]+=c;
      n[k]+=a;n[k+1]+=b;n[k+2]+=c;
      n[l]+=a;n[l+1]+=b;n[l+2]+=c;
    }
    a.needsUpdate=true;
  }
  // Hold the roots of the shoulders and haunches to their rest positions on
  // the barrel while the distal ends follow the hoof IK. Cavalry instances
  // keep the rigid version of this mesh and use only the bone transforms.
  for(const {thigh,front,shin,h} of legs){
    const geo=thigh.children.find(o=>o.isMesh).geometry;
    const {position}=geo.attributes;
    position.setUsage(T.DynamicDrawUsage);
    const source=position.array.slice(),weights=new Float32Array(position.count);
    for(let i=0;i<position.count;i++){
      const a=sat((source[i*3+1]+(front?.445:.462))/(front?.475:.443));
      weights[i]=a*a*(3-2*a);
    }
    const anchor=v(thigh.position.x,front?1.34:1.311,front?-.609:.722);
    const rest=new T.Quaternion().setFromAxisAngle(v(1,0,0),front?.111:.697);
    const center=new Float32Array(position.count);
    for(let i=0;i<center.length;i++){
      const y=source[i*3+1];
      center[i]=front?bump((y+.286)/.138):bump((y+.232)/.161);
    }
    const lift=new Float32Array(position.count);
    for(let i=0;i<position.count;i++){
      const t=(i/sections|0)/3,face=C(tau*(i%sections)/sections);
      const side=S(tau*(i%sections)/sections);
      const broad=bump((t-(front?5.71:4.86))/2.401)*bump((face+.273)/.463);
      const second=bump((t-(front?4.094:5.633))/2.13)*bump((face-.366)/.294);
      lift[i]=side*(.0191*broad-.012*second);
    }
    let spans=null;
    if(!front){
      // Front and back contours of each section have independent attachments.
      // Through flexion the front follows the stifle, while the broad rear
      // muscle sweeps down from the croup to the tendon behind the knee.
      const rings=[
       // fixed Y,Z      pin  shin             fixed Y,Z     pin  shin     width
        [1.01,.43,0,.457,  1.01,.91,0,.457,.029],
        [1.01,.43,0,.352,  1.01,.91,.012,.349,.053],
        [1.01,.43,0,.242,  1.01,.94,.112,.228,.079],
        [1.01,.43,0,.117,  1.05,.98,.507,.135,.101],
        [1.01,.43,0,.041,  1.038,.989,.702,.105,.146],
        [1.05,.39,.211,-.018,1.067,1.024,.852,.055,.165],
        [1.14,.361,.478,-.031,1.123,1.053,.928,.009,.17],
        [1.223,.401,.709,-.019,1.197,1.064,.959,0,.178],
        [1.32,.446,.882,0,1.311,1.033,.985,0,.177],
        [1.42,.503,.984,0,1.426,.954,1,0,.147],
        [1.511,.588,1,0,1.528,.866,1,0,.091],
        [1.548,.697,1,0,1.556,.711,1,0,.002]
      ];
      // Fixed world anchor, tibia weights, cross-section radius and bulge.
      spans=new Float32Array(position.count*7);
      for(let i=0;i<position.count;i++){
        const t=(i/sections|0)/3,k=t|0,f=t-k;
        const r=rings[k],a=rings[max(0,k-1)],b=rings[min(11,k+1)],c=rings[min(11,k+2)];
        const q=r.map((v,j)=>v+.5*f*(b[j]-a[j]+f*(2*a[j]-5*v+4*b[j]-c[j]+f*(3*(v-b[j])-a[j]+c[j]))));
        const u=(i%sections)*tau/sections,face=C(u),v=(face+1)*.5;
        const fixed=mix(q[2],q[6],v),dist=mix(q[3],q[7],v);
        const vastus=bump((face+.51-.11*C(t))/.281)*bump((t-5.24)/2.386);
        const semit=bump((face-.394-.146*C(.83*t))/.248)*bump((t-5.992)/2.544);
        const groove=bump((face+.074-.207*C(.76*t))/.141)*bump((t-5.521)/2.811);
        const width=q[8]*(1+.084*vastus+.079*semit-.045*groove);
        const knee=(.071+.051*bump((t-3.83)/1.893))*(1-sat((t-3.98)/4.21))*(.349+.651*sat(t));
        const j=i*7;
        spans[j]=mix(q[0]*q[2],q[4]*q[6],v);
        spans[j+1]=mix(q[1]*q[2],q[5]*q[6],v);
        spans[j+2]=fixed;spans[j+3]=dist;spans[j+4]=knee*face;
        spans[j+5]=width*S(u)+.013*h*bump((t-6.28)/1.96);
        spans[j+6]=bump((t-4.89)/2.19)*max(0,face);
      }
    }
    tendons.push({geo,thigh,front,source,weights,center,anchor,rest,shin,spans,lift});
  }
  // Transport an orthonormal frame along the curved quill. Longitudinal
  // distance remains constant, so flutter can bend without stretching the vane.
  for(const feather of plumes){
    const g=feather.root.children[0].geometry;
    feather.g=g;feather.src=g.attributes.position.array.slice();
    feather.frame=new Float32Array(49*9);
    g.attributes.position.setUsage(T.DynamicDrawUsage);
    g.boundingSphere=new T.Sphere(v(0,.31,.417),1.33);
  }
  let featherLead=0,lashBack=0;
  function combFeathers(t,speed,roll,dt,phase,shock,twist){
    featherLead+=(roll-featherLead)*(1-Math.exp(-dt*5.3));
    lashBack+=(twist-lashBack)*(1-Math.exp(-dt*8));
    for(const {g,src,frame,h,length} of plumes){
      let x=0,y=0,z=0;
      for(let i=0;i<=48;i++){
        const u=i/48,p=i*9;
        const flutter=S(4.73*t-5.8*u+h*.81),bounce=S(phase-5.68*u);
        const pitch=.092+(3.05-.68*speed)*u+.22*speed+.17*S(P*u)+
           (.144*flutter+.149*speed*bounce-.21*shock)*u;
        const spread=h*(.282+.254*S(P*u)-.149*u)+
           (.166*featherLead-.31*(twist-lashBack)+.114*S(3.42*t-4.34*u+h))*u;
        const cp=C(pitch),sp=S(pitch),cs=C(spread),ss=S(spread);
        const angle=h*(.141+.27*flutter+.44*S(u*P)),c=C(angle),s=S(angle);
        if(i){x+=ss*length/48;y+=cs*cp*length/48;z+=cs*sp*length/48}
        frame[p]=x;frame[p+1]=y;frame[p+2]=z;
        frame[p+3]=cs*c;frame[p+4]=-ss*cp*c-sp*s;frame[p+5]=-ss*sp*c+cp*s;
        frame[p+6]=-cs*s;frame[p+7]=ss*cp*s-sp*c;frame[p+8]=ss*sp*s+cp*c;
      }
      const pos=g.attributes.position,out=pos.array;
      for(let i=0;i<src.length;i+=3){
        const x=src[i],z=src[i+2],k=sat(src[i+1]/length)*47.999;
        const hi=k|0,j=hi*9,u=k-hi;
        for(let a=j;a<j+3;a++){
          const c=frame[a]+frame[a+3]*x+frame[a+6]*z;
          const b=frame[a+9]+frame[a+12]*x+frame[a+15]*z;
          out[i+a-j]=mix(c,b,u);
        }
      }
      pos.needsUpdate=true;bendNormals(g);
    }
  }
  const tailG=tail.children.find(o=>o.isMesh).geometry;
  const restHairs=tailG.attributes.position.array.slice(),swish=new Float32Array(33*3);
  tailG.attributes.position.setUsage(T.DynamicDrawUsage);
  const crestGeo=neck.children.find(o=>o.isMesh).geometry;
  const crestPosition=crestGeo.attributes.position;
  const skullPosition=skull.children.find(o=>o.isMesh).geometry.attributes.position;
  const restSkull=skullPosition.array.slice();
  const noseRig=new Float32Array(noseMotion.flat()),horseLidRig=new Float32Array(horseLids.flat());
  let wasBlinking=false;
  const firstDetail=noseMotion[0][0],lastDetail=horseLids[horseLids.length-1][0]+3;
  skullPosition.setUsage(T.DynamicDrawUsage);
  // Rib motion follows a deeper exhalation at rest and the footfall at speed.
  // The trapezius on either side yields to the alternating shoulder blades.
  const ribs=barrel.children.find(o=>o.isMesh).geometry.attributes.position;
  ribs.setUsage(T.DynamicDrawUsage);
  const quiet=ribs.array.slice(0,ribEnd),breathing=new Float32Array(ribEnd);
  for(let i=0;i<ribEnd;i+=3){
    const x=quiet[i],y=quiet[i+1],z=quiet[i+2];
    const chest=bump((z+.113)/.474)*bump((y-1.019)/.27);
    breathing[i]=x*.036*chest;
    breathing[i+1]=-.011*chest*sat((1.21-y)/.294);
    breathing[i+2]=bump((z+.682-.47*(y-1.217))/.168)*bump((y-1.194)/.204)*x*.038;
  }
  for(const tassel of tassels)tassel.rest=ribs.array.slice(tassel.begin,tassel.end);
  const napeFlex=new Float32Array(napeEnd/3);
  for(let i=0;i<napeFlex.length;i++){
    const x=crestPosition.array[3*i],y=crestPosition.array[3*i+1],z=crestPosition.array[3*i+2];
    napeFlex[i]=x*(.053*bump((y-.273)/.253)*bump((z+.337)/.168)-
      .061*bump((y-.391)/.198)*bump((z+.133)/.157));
  }
  const dryMane=crestPosition.array.slice();
  crestPosition.setUsage(T.DynamicDrawUsage);
  function comb(t,gait,roll,f){
    const inhale=.78*S(1.914*t+.391*S(.579*t))*(1-gait)+.92*gait*C(f-.24);
    const left=S(legs[0].thigh.rotation.x-.137),right=S(legs[1].thigh.rotation.x-.137);
    const rib=ribs.array;
    for(let i=0;i<ribEnd;i+=3){
      rib[i]=quiet[i]+inhale*breathing[i]+breathing[i+2]*(quiet[i]<0?left:right);
      rib[i+1]=quiet[i+1]+inhale*breathing[i+1];
    }
    ribs.clearUpdateRanges();
    ribs.addUpdateRange(0,ribEnd);
    for(const {begin,end,h,a,v,rest} of tassels){
      const angle=.093*S(3.37*t+a)+.062*S(2.41*t)+gait*(.51+.27*S(f-.26*a));
      const lean=h*(.054+.051*C(2.72*t+a))+.29*roll;
      const y=C(angle)*C(lean)-1,z=S(angle),x=S(lean);
      for(let j=begin,i=0;j<end;j+=3,i+=3){
        const q=rest[i+1]-v;
        rib[j]=rest[i]-x*q;rib[j+1]=rest[i+1]+q*y;rib[j+2]=rest[i+2]-z*q;
      }
      ribs.addUpdateRange(begin,end-begin);
    }
    ribs.needsUpdate=true;
    skullPosition.clearUpdateRanges();
    const skullOut=skullPosition.array;
    const breath=.17+inhale*.32+.47*gait;
    const blink=horseBlink.value;
    for(let j=0;j<noseRig.length;j+=4){
      const i=noseRig[j];
      skullOut[i]=restSkull[i]+breath*noseRig[j+1];
      skullOut[i+1]=restSkull[i+1]+breath*noseRig[j+2];
      skullOut[i+2]=restSkull[i+2]+breath*noseRig[j+3];
    }
    if(blink>1e-5||wasBlinking)for(let j=0;j<horseLidRig.length;j+=4){
      const i=horseLidRig[j];
      skullOut[i]=restSkull[i]+blink*(horseLidRig[j+1]+4*horseLidRig[j+3]*(1-blink));
      skullOut[i+1]=restSkull[i+1]+blink*horseLidRig[j+2];
    }
    wasBlinking=blink>1e-5;
    skullPosition.addUpdateRange(firstDetail,lastDetail-firstDetail);
    for(const {start,end,h} of ears){
      const flick=bump(7*S(t*1.041+h*.86));
      const tilt=flick*(.024+.011*gait)+.021*roll*h+.014*C(1.58*t+h*2);
      const back=.087*flick+.036*gait+.016*C(t*1.97+h);
      for(let j=start;j<end;j+=3){
        const q=sat((restSkull[j+1]-.769)/.201),w=q*q;
        skullOut[j]=restSkull[j]+h*tilt*w;
        skullOut[j+1]=restSkull[j+1]-w*(back*back+tilt*tilt)*2.43;
        skullOut[j+2]=restSkull[j+2]+back*w;
      }
      if(start>=lastDetail)skullPosition.addUpdateRange(start,end-start);
    }
    skullPosition.needsUpdate=true;
    const lengths=crestPosition.array;
    const upper=.43*inhale+.221*C(t*1.747)+.47*gait*C(f-.12);
    for(let i=0;i<napeFlex.length;i++){
      const x=dryMane[3*i];
      lengths[3*i]=x+napeFlex[i]*(upper+(x<0?left:right)*.499+roll*(x<0?-.34:.34));
    }
    for(const [base,k,h] of maneBands){
      const cross=.024*S(3.81*t-7.71*k)+.018*C(8.06*t-19*k)+.043*roll;
      const air=.017*S(14.5*t-19*k+h)+gait*(.026*C(10.2*t-11*k)+.041);
      const flow=gait*(.091+.063*S(9.47*t-19*k));
      for(let a=0,j=base;a<=9;a++,j+=6){
        const u=a/9,w=u*u;
        lengths[j]=dryMane[j]+w*cross;lengths[j+3]=dryMane[j+3]+w*cross;
        lengths[j+1]=dryMane[j+1]+w*air;lengths[j+4]=dryMane[j+4]+w*air;
        lengths[j+2]=dryMane[j+2]+w*flow;lengths[j+5]=dryMane[j+5]+w*flow;
      }
    }
    crestPosition.needsUpdate=true;
    // Integrate a chain of tangents along the centre line. A pressure
    // wave travels from dock to tip. The outside locks have more inertia.
    const lash=bump(((t+.24*S(t*.47))%5.693-3.3)/.541);
    let x=0,y=0,z=0;
    for(let i=1;i<=32;i++){
      const u=(i-.5)/32,beat=f-6.2*u;
      const b=.112*S(4.4*t-4.8*u)+.042*C(7.2*t-6*u)-.33*roll+
         (.47*lash+.049*gait)*S(8*t-4.61*u)+.137*gait*S(beat+1.21);
      const a=.07*S(t*3.42-4*u)+gait*(.248+.235*S(beat)-.21*S(u*5.74+.11));
      x+=S(b)*.044;y+=(1-C(b)*C(a))*.044;z+=S(a)*C(b)*.044;
      const j=3*i;swish[j]=x;swish[j+1]=y;swish[j+2]=z
    }
    const attr=tailG.attributes.position,out=attr.array;
    for(let j=0;j<out.length;j+=3){
      const q=sat(-restHairs[j+1]/1.408)*31.999,idx=q|0,k=idx*3,frac=q-idx;
      const gust=gait*q*.0054;
      out[j]=restHairs[j]*(1+gust)+mix(swish[k],swish[k+3],frac);
      out[j+1]=restHairs[j+1]+mix(swish[k+1],swish[k+4],frac);
      out[j+2]=restHairs[j+2]*(1+gust)+mix(swish[k+2],swish[k+5],frac);
    }
    attr.needsUpdate=true;
  }
  const localM=new T.Matrix4(),scale1=v(1,1,1);
  function flexMuscles(){
    for(const {thigh,geo,front,source,weights,center,anchor,rest,spans,shin,lift} of tendons){
      if(!front){
        const a=thigh.rotation.x,b=a+shin.rotation.x,sa=S(a),ca=C(a),sb=S(b),cb=C(b);
        const yk=-.443*ca,zk=-.443*sa,tense=S(a-b-.443);
        const py=barrel.position.y-thigh.position.y-.768*S(barrel.rotation.x);
        const pz=1.193*S(barrel.rotation.x)-thigh.position.z;
        const dx=.77*barrel.rotation.y-1.249*barrel.rotation.z;
        const dst=geo.attributes.position.array;
        for(let j=0,i=0;j<dst.length;j+=3,i+=7){
          const fixed=spans[i+2],d=spans[i+3],k=spans[i+4];
          const y=spans[i]+py*fixed+yk*(1-fixed)-d*cb-k*sb;
          const z=spans[i+1]+pz*fixed+zk*(1-fixed)-d*sb+k*cb+.0123*spans[i+6];
          dst[j]=spans[i+5]+dx*fixed+tense*lift[j/3];dst[j+1]=y*ca+z*sa;dst[j+2]=z*ca-y*sa;
        }
        geo.attributes.position.needsUpdate=true;bendNormals(geo);continue;
      }
      const inv=thigh.quaternion.clone().invert();
      const diff=anchor.clone().applyQuaternion(barrel.quaternion).add(barrel.position).sub(thigh.position).applyQuaternion(inv);
      const m=localM.compose(diff,inv.multiply(barrel.quaternion).multiply(rest),scale1).elements;
      const dst=geo.attributes.position.array;
      const tense=S(thigh.rotation.x-.111),elbow=.04+.039*tense;
      for(let i=0;i<weights.length;i++){
        const w=weights[i];if(w<=0)continue;
        const j=i*3,x=source[j],y=source[j+1],z=source[j+2];
        dst[j]=mix(x,m[0]*x+m[4]*y+m[8]*z+m[12],w)+lift[i]*tense;
        dst[j+1]=mix(y,m[1]*x+m[5]*y+m[9]*z+m[13],w);
        dst[j+2]=mix(z,m[2]*x+m[6]*y+m[10]*z+m[14],w)+center[i]*elbow;
      }
      geo.attributes.position.needsUpdate=true;bendNormals(geo);
    }
  }
  // Brocade on a wind-deformed cloth. Hand-drawn symmetric cloud scrolls.
  let brocade=null;
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=512;canvas.height=768;
    const ctx=canvas.getContext('2d');
    const fire=ctx.createLinearGradient(0,0,0,768);
    for(const [a,c] of [[0,'#720b11'],[.23,'#cf1824'],[.69,'#b61017'],[1,'#61081b']])fire.addColorStop(a,c);
    ctx.fillStyle=fire;ctx.fillRect(0,0,512,768);
    ctx.strokeStyle='#e8a142';ctx.lineWidth=5;ctx.strokeRect(18,19,476,730);ctx.lineWidth=2;ctx.strokeRect(27,27,458,712);
    for(const side of [-1,1]){
      ctx.setTransform(side,0,0,1,256,298);
      ctx.fillStyle='#ebae56';
      for(const p of [
        'M 0 -115 L 13 -82 L 27 -80 L 17 -63 L 37 -30 L 12 -54 L 6 -38 L 0 -50 Z',
        'M 1 58 Q 76 3 29 -45 Q 98 4 0 84 L 0 58',
        'M 21 96 Q 102 10 74 -44 Q 126 2 21 96',
        'M 51 89 Q 98 45 118 -48 Q 140 1 80 72 L 101 64 L 37 112 L 0 154 L 0 115 L 32 81 L 25 102 Z',
        'M 115 -73 Q 124 -45 146 -36 Q 122 -28 111 -3 Q 108 -33 85 -39 Q 112 -45 115 -73',
        'M 45 -90 Q 129 -83 168 28 Q 147 -125 45 -90',
        'M 4 -19 Q 38 0 5 32 Q 55 3 4 -19'
      ])ctx.fill(new Path2D(p));
      ctx.lineWidth=4;ctx.stroke(new Path2D('M0 183 Q157 36 156 -39 Q159 -133 58 -113 C-4 -100 20 -34 59 -67 C81 -86 42 -92 48 -73 M32 164 Q190 15 169 -83'));
      for(let j=0;j<7;j++){ctx.save();ctx.translate(200,-210+j*91);ctx.stroke(new Path2D('M28 33 Q-52 27 -8 -12 C17 -29 28 6 7 7 Q-4 5 6 -3 M27 22 Q-8 20 -8 1'));ctx.restore()}
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.lineWidth=1.6;ctx.strokeStyle='#f4c36d';
    ctx.strokeRect(9,9,494,750);
    for(let j=0;j<11;j++){
      ctx.setTransform(1,0,0,1,41+43*j,686);
      ctx.stroke(new Path2D('M -22 26 L 0 4 L 22 26 M-22 4 L0 -18 L22 4 M-10 3 L0 -7 L10 3 L0 13Z'));
    }
    ctx.setTransform(1,0,0,1,0,0);
    ctx.strokeStyle='rgba(255,196,94,.5)';ctx.lineWidth=1;
    for(let side of [-1,1])for(let j=0;j<4;j++){
      ctx.setTransform(side,0,0,1,256,298);
      ctx.stroke(new Path2D('M 0 '+(186+7*j)+' Q '+(213+3*j)+' '+(-18+j)+' '+(162+2*j)+' '+(-104-j*5)));
      ctx.stroke(new Path2D('M 0 '+(186+6*j)+' Q 82 '+(202+4*j)+' 127 '+(169+j*5)+' Q 148 157 168 '+(172+j*4)));
    }
    ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='rgba(45,2,10,.17)';
    ctx.strokeStyle='rgba(236,162,87,.24)';
    const cloud=new Path2D('M -12 3 Q -5 -6 1 -4 Q 10 -5 9 1 Q 5 9 1 3 Q -1 1 3 0 M -12 7 Q -7 1 -2 3');
    for(let row=0;row<36;row++)for(let col=0;col<12;col++){
      ctx.setTransform(1,0,0,1,73+32*col+(row%2)*16,66+16*row);ctx.stroke(cloud);
    }
    ctx.setTransform(1,0,0,1,0,0);
    for(let i=0;i<768;i+=3)ctx.fillRect(0,i,512,1);
    // Fine paired double stitches and repeating water ripples along the hem.
    ctx.lineWidth=1;ctx.strokeStyle='rgba(247,181,94,.83)';
    for(let side of [-1,1]){
      ctx.setTransform(side,0,0,1,256,0);
      for(let i=0;i<134;i++){
        const y=i*5.2+34;
        ctx.beginPath();ctx.moveTo(242,y);ctx.lineTo(245,y+3);ctx.stroke();
      }
    }
    ctx.setTransform(1,0,0,1,0,0);
    for(let j=0;j<15;j++){
      ctx.save();ctx.translate(46+30*j,735);
      for(let k=0;k<3;k++){
        ctx.beginPath();ctx.arc(0,0,8+3*k,P,2*P);ctx.stroke();
      }
      ctx.restore();
    }
    brocade=new T.CanvasTexture(canvas);brocade.colorSpace=T.SRGBColorSpace;brocade.anisotropy=4;
  }
  const capeG=new T.PlaneGeometry(1,1,48,35),cape=new T.Mesh(capeG,new T.MeshStandardMaterial({map:brocade,color:brocade?0xffffff:red,side:T.DoubleSide,roughness:.76,vertexColors:true}));
  cape.material.onBeforeCompile=shader=>{
    shader.uniforms.brocadeNap={value:nap};
    shader.fragmentShader='uniform sampler2D brocadeNap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      #ifdef USE_MAP
      vec4 silk=texture2D(brocadeNap,vMapUv*vec2(2.,3.));
      vec4 worn=texture2D(brocadeNap,vMapUv*.93);
      vec4 slub=texture2D(brocadeNap,vMapUv*vec2(5.7,9.1)+worn.g*.014);
      float napT=.57+.375*silk.b+.231*slub.r+.266*(worn.g-.42);
      diffuseColor.rgb*=napT*vec3(.863,.855,.78);
      float hem=1.-smoothstep(.015,.24,vMapUv.y+.147*(worn.r-.54)+.071*(slub.g-.5));
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.107,.063,.032)*(.29+slub.g),hem*clamp(worn.g*silk.g*2.45,0.,.9));
      #endif`).replace('#include <metalnessmap_fragment>','float metalnessFactor=.49*smoothstep(.07,.32,diffuseColor.g);')
      .replace('#include <roughnessmap_fragment>','float roughnessFactor=.632-.26*smoothstep(.07,.32,diffuseColor.g);')
      .replace('#include <opaque_fragment>',`
       float angleSilk=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
       outgoingLight+=totalDiffuse*vec3(.46,.63,.81)*angleSilk*angleSilk;
       #include <opaque_fragment>`);
  };
  const dye=new T.BufferAttribute(new Float32Array(49*36*3),3);
  capeG.setAttribute('color',dye);
  cape.castShadow=cape.receiveShadow=true;cape.frustumCulled=false;hips.add(cape);
  // Loose folds hang from the shoulder clasps, pass the raised saddle, then
  // fall around the flanks. The free hem catches the air at a gallop.
  const clothPath=[[.507,.122],[.28,.212],[.141,.359],[.021,.6],[-.036,.856],[-.082,1.118],[-.246,1.285]];
  const cut=Array.from({length:36},(_,j)=>{
    const n=j/35*6,i=Math.floor(n),f=n-i;
    return clothPath[i].map((q,k)=>{
      const a=clothPath[max(0,i-1)][k],b=clothPath[min(6,i+1)][k],c=clothPath[min(6,i+2)][k];
      return q+.5*f*(b-a+f*(2*a-5*q+4*b-c+f*(3*(q-b)-a+c)));
    });
  });
  const clothWind=new Float32Array(49*36);
  const pinToMount=new T.Matrix4(),mountToPin=new T.Matrix4(),clothPoint=v();
  // Padded volumes for the cantle, saddle, croup, rear harness and tail dock.
  // Frame changes include horse pitch and bank, independently of torso twist.
  const hull=[
    [0,1.672,.37,.269,.166,.163],[0,1.484,.313,.359,.177,.302],
    [0,1.277,.538,.356,.402,.366],[0,1.252,.764,.392,.419,.407],
    [0,1.488,1.063,.141,.169,.175],[0,1.304,1.145,.159,.315,.165],
    [-.391,1.307,.817,.089,.117,.141],[.391,1.307,.817,.089,.117,.141],
    [-.354,1.482,.619,.098,.107,.135],[.354,1.482,.619,.098,.107,.135],
    [-.348,1.19,.947,.081,.133,.124],[.348,1.19,.947,.081,.133,.124]
  ];
  function solveCape(point){
    for(let k=0,n=abs(point.x)<.241?6:hull.length;k<n;k++){
      const hit=hull[k],z=point.z-hit[2];
      if(abs(z)>hit[5])continue;
      const y=point.y-hit[1],x=point.x-hit[0];
      if(abs(y)>hit[4]||abs(x)>hit[3])continue;
      const d=(x/hit[3])**2+(y/hit[4])**2+(z/hit[5])**2;
      if(d>=1)continue;
      if(k>=6){
        // The outer mantle passes over the clasps. A purely radial push
        // could put adjacent vertices on opposite sides of the same clasp.
        const h=Math.sign(hit[0]),q=x*h/hit[3],r=y/hit[4],u=z/hit[5];
        const tangent=.642*q-.767*r;
        const lift=sqrt(max(0,1.14-u*u-tangent*tangent))-.767*q-.642*r;
        point.x+=h*.767*lift*hit[3];point.y+=.642*lift*hit[4];
        continue;
      }
      const f=1.009/sqrt(max(.001,d))-1;
      point.x+=x*f;point.y+=y*f;point.z+=z*f;
    }
  }
  // Inertia propagates along the warp, leaving the hem momentarily behind
  // when the rider turns or accelerates. Damping is independent of frame rate.
  const bowing=new Float32Array(36),rate=new Float32Array(36),billow=new Float32Array(36),pulse=new Float32Array(36);
  let pull=0,wasMounted=null;
  function clothStep(mounted,speed,roll,dt,t){
    const torso=S(chest.rotation.y);
    if(wasMounted!==mounted||dt>.22){
      wasMounted=mounted;bowing.fill(0);rate.fill(0);billow.fill(0);pulse.fill(0);pull=speed;
    }
    const n=min(6,max(1,Math.ceil(dt*75))),step=min(.0125,dt/n);
    for(let k=0;k<n;k++){
      pull+=(speed-pull)*(1-Math.exp(-step*4));
      const force=(-.243*roll*pull+.139*torso);
      for(let j=1;j<=35;j++){
        const l=j/35;
        const tension=bowing[j-1]+bowing[min(35,j+1)]-2*bowing[j];
        const lift=billow[j-1]+billow[min(35,j+1)]-2*billow[j];
        const target=force*l*l+(.018+.063*pull)*l*S(t*3.38-l*3.73);
        const gust=l*l*(.021+.073*pull)*(S(l*7.18-t*6.95)+.39*S(l*13.7-t*9.32))+.147*(speed-pull)*l;
        rate[j]+=step*((target-bowing[j])*(194-113*l)+401*tension-14*rate[j]);
        pulse[j]+=step*((gust-billow[j])*(284-131*l)+537*lift-13*pulse[j]);
        bowing[j]+=step*rate[j];billow[j]+=step*pulse[j];
      }
    }
    if(!mounted)return;
    const inverse=horse.quaternion.clone().multiply(barrel.quaternion).invert();
    const shift=hips.position.clone().applyQuaternion(rider.quaternion).add(rider.position).sub(horse.position)
      .sub(barrel.position.clone().applyQuaternion(horse.quaternion)).applyQuaternion(inverse);
    pinToMount.compose(shift,inverse.multiply(rider.quaternion),scale1);
    mountToPin.copy(pinToMount).invert();
    hull[5][0]=.236*S(tail.rotation.z);
    hull[5][2]=1.143-.219*S(tail.rotation.x);
  }
  const reins=[-1,1].map(h=>{
    const line=new T.PlaneGeometry(1,1,7,26);
    const tint=new Float32Array(line.attributes.position.count*3);
    const colors=[0x301411,0x865131,0xc28b53,0x4e2016,0x421918,0xb37942,0x643720,0x251113].map(n=>new T.Color(n));
    for(let i=0;i<tint.length;i+=3)colors[(i/3)%8].toArray(tint,i);
    line.setAttribute('color',new T.BufferAttribute(tint,3));
    const mesh=new T.Mesh(line,new T.MeshStandardMaterial({roughness:.52,vertexColors:true,side:T.DoubleSide}));
    mesh.frustumCulled=false;horse.add(mesh);
    return {line,mesh,h,nodes:Array.from({length:27},()=>v(0,0,0)),cross:[0,.09,.127,.168,.852,.886,.931,1]};
  });
  const down=v(0,-1,0),up=v(0,1,0);
  function reach(arm,target,elbowPole){
    const {upper,lower,h}=arm, delta=target.clone().sub(upper.position), len=min(.635,max(.05,delta.length())),u=delta.normalize(), dist=(len*len+.322**2-.314**2)/(2*len);
    const pole=elbowPole||v(h*.52,-1,.69);pole.addScaledVector(u,-pole.dot(u)).normalize();
    const elbow=pole.multiplyScalar(sqrt(max(0,.322**2-dist**2))).addScaledVector(u,dist);
    upper.quaternion.setFromUnitVectors(down,elbow.clone().normalize());
    lower.quaternion.setFromUnitVectors(down,u.multiplyScalar(len).sub(elbow).normalize().applyQuaternion(upper.quaternion.clone().invert()));
  }
  // The grasping hand and the string hand solve the same draw length. Limit
  // translation at the shoulders without changing the arrow's aim vector.
  function shoot(s,pull,raised,bearing,elevation){
    const inChest=chest.quaternion.clone().invert();
    const unbank=new T.Quaternion().setFromEuler(new T.Euler(rider.rotation.x,0,rider.rotation.z,'YXZ')).invert();
    const orient=new T.Quaternion().setFromEuler(new T.Euler(elevation,bearing,(s.mounted?mix(-.91,.661,raised):mix(-.76,.266,raised)),'YXZ'));
    bowNock.quaternion.copy(unbank).multiply(orient);
    const local=q=>q.applyQuaternion(bowNock.quaternion);
    const setBack=.116+.569*pull;
    const anchor=v(mix(-.192,.132,raised),mix(.336,s.mounted?.644:.601,raised),-.021).applyAxisAngle(up,bearing).applyQuaternion(unbank);
    const grip=local(v(-.022,-.071,0)),release=local(v(0,0,setBack));
    const center=bowNock.position.copy(anchor).add(local(v(0,0,-mix(.43,.763,raised))));
    const left=arms[0].upper.position.clone().applyQuaternion(chest.quaternion).sub(grip);
    const right=arms[1].upper.position.clone().applyQuaternion(chest.quaternion).sub(release);
    for(let i=0;i<3;i++)for(let shoulder of [left,right])center.sub(shoulder).clampLength(0,.627).add(shoulder);
    const grasp=grip.add(center).applyQuaternion(inChest);
    const stringHand=release.add(center).applyQuaternion(inChest);
    const loose=s.mounted?v(-.053,.245,-.403):v(.311,.107,-.162);
    stringHand.lerp(loose,1-raised);
    reach(arms[0],grasp);
    reach(arms[1],stringHand,v(.938,mix(-.516,-.141,pull),-.604));
    for(const {upper,lower,hand,h} of arms){
      hand.quaternion.copy(upper.quaternion).multiply(lower.quaternion).invert().multiply(inChest).multiply(bowNock.quaternion);
      if(h===1)hand.rotateX(-.25);
    }
    arrow.position.z=setBack;arrow.visible=pull>.001;
    quiver.position.set(s.mounted?.347:.234,-.171,.025);
    quiver.rotation.set(s.mounted?.882:.612,.04,-.279);
    for(const {root,mid,ear,sign,tip,string} of limbs){
      root.rotation.x=.133*pull*sign;
      mid.rotation.x=.226*pull*sign;
      ear.rotation.x=.077*pull*sign;
      const p=tip.position.clone().applyQuaternion(ear.quaternion).add(ear.position).applyQuaternion(mid.quaternion).add(mid.position).applyQuaternion(root.quaternion).add(root.position);
      string.position.copy(p).lerp(arrow.position,.5);
      p.sub(arrow.position);
      string.scale.y=p.length();
      string.quaternion.setFromUnitVectors(up,p.normalize());
    }
    return stringHand;
  }
  let guard=0,bowLift=0,weight=0,lead=0,sway=0,brake=0;
  const sole=v(),guideKnee=v(),backJoint=v(),frameTurn=new T.Quaternion(),soleAngle=new T.Euler();
  function placeBoots(s,duck,engage){
    // Integrate stance in metres of travelled distance, including backpedal
    // and a cross-step when circling a locked target. Separated lanes prevent
    // the boots meeting at the apex of a lateral step.
    const p=s.phase||0,velocity=s.speed||0,rush=sat((velocity-2.71)/3.87),yaw=s.yaw||0;
    const vx=s.vx||0,vz=s.vz||0,speed=Math.hypot(vx,vz),evade=(s.evade||0)-yaw;
    const ux=mix(speed>.06?(vx*C(yaw)-vz*S(yaw))/speed:0,-S(evade),duck);
    const uz=mix(speed>.06?(vx*S(yaw)+vz*C(yaw))/speed:-1,-C(evade),duck);
    const move=sat(velocity/1.32),cross=abs(ux),stride=tau/3.27;
    const contact=.392-.112*rush-.024*cross;
    const impulse=move*(1-.36*duck);
    hips.position.x=.027*impulse*S(p+.21)+.017*engage-.024*guard;
    hips.position.z=.011*impulse*S(2*p-.32)+.034*duck;
    let floorLimit=2,terrain=0;
    for(const leg of boots){
      const {h,aim,tilt}=leg;
      const phase=p/tau+(h>0?.23:.73),a=phase-Math.floor(phase);
      const q=sat((a-contact)/(1-contact)),bend=S(P*q),rock=S(tau*q);
      const curve=q*q*(3-2*q),float=q*(1-q)*(1-2*q);
      let dist=stride*impulse*(a<=contact?(.5*contact-a):contact*(curve-.5)-(1-contact)*float);
      const lift=(.169+.135*rush)*impulse*bend*bend*(1+.32*rock);
      // Roll off the toe, then let the heel lead a new contact.
      const x=ux*dist+h*(.155+.069*duck+.038*guard+.057*cross+.023*engage);
      const z=uz*dist+h*(.055+.124*cross+.071*guard+.034*engage)*(1-.43*impulse)-.037;
      const y=s.footGroundAt?max(-.23,min(.23,s.footGroundAt(x,z))):0;
      const slope=s.footGroundAt?max(-.37,min(.37,(s.footGroundAt(x,z-.145)-y)/.145)):0;
      const bank=s.footGroundAt?max(-.32,min(.32,(s.footGroundAt(x+.092,z)-y)/.092)):0;
      const heading=-h*(.145+.12*guard)-ux*.36;
      const toe=impulse*(.143*rock-.73*bend-.26*bend*rock)*(-uz*.71+.29);
      const pitch=atan2(slope*C(heading)-bank*S(heading),1);
      const roll=atan2((bank*C(heading)+slope*S(heading))*C(pitch),1);
      const gap=.104*C(toe)+max(-.125*S(toe),-.186*S(toe)-.019,.079*S(toe));
      const soleY=y+lift+gap*sqrt(1+slope*slope+bank*bank);
      aim.set(x-hips.position.x-h*.108,soleY,z-hips.position.z);
      tilt.setFromEuler(soleAngle.set(pitch+toe,heading,roll,'YXZ'));
      floorLimit=min(floorLimit,soleY+sqrt(max(.18,.917**2-aim.x**2-aim.z**2)));
      terrain+=y*.5;
    }
    const wave=C(2*p+.32);
    const travelY=.941-.024*wave+.007*rush;
    hips.position.y=min(floorLimit,terrain+mix(1.001,travelY,move)-.217*duck-.046*guard-.027*engage);
    for(const {thigh,shin,shoe,h,aim,tilt} of boots){
      sole.copy(aim);sole.y-=hips.position.y;
      const len=max(.21,min(.9195,sole.length())),dir=sole.normalize();
      const d=(len*len+.469**2-.451**2)/(2*len);
      guideKnee.set(.31*h+.28*ux,.1,-1);
      guideKnee.addScaledVector(dir,-guideKnee.dot(dir)).normalize().multiplyScalar(sqrt(max(0,.469**2-d*d))).addScaledVector(dir,d);
      backJoint.copy(dir).multiplyScalar(len).sub(guideKnee);
      thigh.quaternion.setFromUnitVectors(down,guideKnee.normalize());
      frameTurn.copy(thigh.quaternion).invert();
      shin.quaternion.setFromUnitVectors(down,backJoint.normalize().applyQuaternion(frameTurn));
      shoe.quaternion.copy(shin.quaternion).invert().multiply(frameTurn).multiply(tilt);
    }
  }
  const holds=Array.from({length:4},()=>({t:-100,x:0,z:0,lift:0}));
  function pose(s){
    const {t=0,dt=.016,mounted=false,phase:p=0,horsePhase:f=0,attack:a=0,combo=0,dir=0}=s;
    const walk=sat(abs(s.speed||0)/3),gait=sat((s.horseSpeed||0)/3),run=sat(((s.horseSpeed||0)-4)*.136),turn=s.turn||0;
    const drive=abs(s.horseSpeed||0),pace=sat((drive-1.6)/3),roll=mounted?turn:0;
    // The parent integrates phase from the speed of the ground passing beneath Red Hare.
    // In stance the hoof moves rearwards by the same distance. During flight a Hermite
    // arc carries it round, with an early flexion then extension before contact.
    const period=tau/max(.01,min(max(6.36,drive*2.12),5.4+max(drive,1.58)*.61));
    const contact=mix(.4,.187,run),stride=min(1.33,drive*period*contact);
    const walkBlend=sat((drive-.74)/2.53);
    const bound=s.flight||0,climb=s.ascend||0,press=s.landing||0;
    const bob=(.031*C(2*f-.72)+.033*run*S(f-.84))*gait*(1-bound)-.077*press,air=.005*S(t*2);
    const sp=S(s.slope||0),cp=C(s.slope||0),sb=S(s.bank||0),cb=C(s.bank||0);
    function relief(x,z){
      if(!s.groundAt)return 0;
      const height=s.groundAt(x*cb,z*cp+x*sb*sp);
      if(bound>.01)return (height+z*sp-x*sb*cp)*cp*cb*(1-bound);
      return max(-.28,min(.28,(height+z*sp-x*sb*cp)*cp*cb));
    }
    barrel.position.y=bob+air;
    barrel.rotation.set(.036*run*S(f)+.007*gait*C(2*f),.008*gait*S(f-.42),-roll*.043+.013*gait*S(f+.34));
    const glanceAside=(1-gait)*.084*S(.96*t)*bump(C(t*.693)*2.65);
    const lowering=(1-gait)*.051*bump(S(.62*t)*3.1);
    neck.rotation.set(-.102*run+.074*gait*S(f-.57)+.022*C(t*1.7)-lowering,
      -.142*roll+.032*S(t)+glanceAside+.027*gait*S(f+.71),.019*gait*S(f-.4));
    neck.rotation.x-=.14*bound-.09*press;
    barrel.rotation.x+=climb*.084;
    skull.rotation.set(-.021+.033*S(t*1.72)+.049*gait*C(f-.21)+.113*run,
      .032*S(t*.863)-.061*roll+glanceAside,.021*S(t*1.25)+.21*glanceAside);
    skull.position.copy(poll).multiply(skull.scale).applyQuaternion(skull.quaternion).negate().add(poll);
    tail.rotation.set(-.078-.534*run-.039*S(t*2.8)-.066*gait*C(f),0,.058*S(2*t)+.021*C(t*3)-.13*roll);
    let index=0;
    for(const {front,h,thigh,shin,heel,foot,a:L,b:R} of legs){
      const time=(s.reverse&&mounted?-f:f)/tau+(h>0?0:mix(.5,.137,run))+(front?0:mix(.748,.489,walkBlend)+.021*run);
      const k=time-Math.floor(time),fly=sat((k-contact)/(1-contact)),fold=mix(S(P*fly),front?.95:.72,bound);
      const leave=fly*fly*(3-2*fly),sweep=fold*fold*S(tau*fly);
      const excursion=k<=contact?k/contact-.5:.5-leave+min(4.39,(1-contact)/contact)*fly*(1-fly)*(1-2*fly);
      const reach=mix(stride*excursion,front?.17+.18*climb-.484*(s.descent||0):.26+.31*climb+.223*(s.descent||0),bound);
      let lift=mix(gait*fold*fold*(.22+.196*run)*(1+.28*S(tau*fly)),front?.57+.09*climb-.32*(s.descent||0):.42-.14*climb,bound);
      // Keep the hind pair folded until the shoulder has taken the load.
      // The leading forehoof takes the first impact, then its partner lands.
      const leavingAir=s.recover?sat((s.recover-.171)/.159):s.descent||0;
      if(leavingAir>0){
       if(!front)lift=max(lift,.218*leavingAir*leavingAir);
       else if(h>0)lift=max(lift,.083*sat((leavingAir-.395)/.605))
      }
      const x=thigh.position.x,zero=(front?-.728:.764)+(front?-.014:.023)*h;
      let z=zero+reach;
      if(!rankHorse){
        // Preserve the latest world-space contact while weight is on this
        // leg. A sudden stop must not drag the planted sole along the path.
        const h0=holds[index++],elapsed=t-h0.t,root=horse.position;
        const cs=C(horse.rotation.y),sn=S(horse.rotation.y);
        const planted=(h0.x-root.x)*sn+(h0.z-root.z)*cs;
        const err=planted-z;
        if(elapsed>=0&&elapsed<.105&&abs(err)<1.24&&bound<.004){
          const load=1-sat((max(h0.lift,lift)-.004)/.031);
          const lim=.012+elapsed*(.55+2.24*run);
          if(h0.lift<.028&&lift<.028&&drive>.15){
            z+=err*load
          }else if(drive>.15&&abs(err)<.88){
            z+=Math.sign(err)*max(0,abs(err)-lim-.465*drive*elapsed)*load
          }
          if(drive<.42&&abs(err)>.021&&h0.lift<.123){
            const slide=min(abs(err),elapsed*1.64);
            z=planted-Math.sign(err)*slide;
            lift=max(lift,.064*sat(abs(err)*7))
          }
          lift+=.106*sat((abs(z-zero)-.721)/.31)**2;
          z=max(zero-1.036,min(zero+1.015,z));
        }
        h0.x=root.x+cs*x+sn*z;h0.z=root.z-sn*x+cs*z;h0.lift=lift;h0.t=t
      }
      const ground=relief(x,z),tilt=max(-.35,min(.35,(ground-relief(x,z+.12))/.12));
      const bank=max(-.34,min(.34,(relief(x+.12,z)-ground)/.12));
      const pitch=tilt-.67*fold*fold*gait-.34*sweep*gait;
      const aimZ=z+.048*C(pitch)+.182*S(pitch)*C(bank);
      const aimY=ground+.182*C(pitch)*C(bank)-.048*S(pitch)+lift+.078*max(0,-S(pitch))*fold;
      const bend=max(.225,min(.972,.636-.66*reach+.189*gait*fold));
      if(!front)thigh.rotation.x=bend;
      let thighZ=(front?-.609:.722)+(front?.322:.134)*reach;
      const stifle=front?0:.443*S(bend),drop=front?0:.443*C(bend);
      // Let the shoulder blade slide against the rib cage near full extension.
      // Limit its travel so the animated limb never drifts free of the trunk.
      const reachLimit=sqrt(max(.002,(L+R-.003)**2-max(0,1.235-drop-aimY)**2));
      const delta=thighZ-stifle-aimZ;
      if(abs(delta)>reachLimit)thighZ-=Math.sign(delta)*(abs(delta)-reachLimit);
      thighZ=max((front?-.851:.469),min(front?-.378:.966,thighZ));
      const dz=thighZ-stifle-aimZ;
      const maxY=aimY+drop+sqrt(max(0,(L+R-.001)**2-dz*dz));
      thigh.position.set(x,min((front?1.344:1.311)+bob+air,maxY),thighZ);
      const dy=thigh.position.y-aimY-drop;
      const len=max(abs(L-R)+.001,sqrt(dy*dy+dz*dz));
      const q=atan2(dz,dy)+(front?1:-1)*acos(min(1,max(-1,(len*len+L*L-R*R)/(2*L*len))));
      shin.rotation.x=q-(front?0:bend);
      const absolute=atan2(dz-L*S(q),dy-L*C(q));
      heel.rotation.x=absolute-q;
      foot.rotation.set(pitch-absolute,0,bank);
    }
    if(s.horseOnly)return {seat:1.703+bob+air+.019*run*C(f)};
    horseBlink.value=sat(1.113*bump(((t+.118*S(t))%6.49-3.08)/.103));
    flexMuscles();comb(t,run,roll,f);
    const blinkTime=t+.18*S(t*.916);
    const timeBlink=blinkTime%4.9-2.19;
    const closed=sat(1.22*bump(timeBlink/(timeBlink<0?.059:.104))+.93*bump((blinkTime%8.1-4.17)/.071));

    const scan=Math.tanh(7.8*C(1.71*t+.16*S(.62*t)));
    gaze.value.set(.00086*S(.78*t)+.00069*scan-.0021*turn-.00077*(s.aim||0),
      -.00021+.00039*C(.81*t)+.00022*Math.tanh(9*S(1.479*t))+.00129*(s.elevation||0));
    const strike=S(a*P), duck=S((s.dodge||0)*P), recoil=S((s.hit||0)*P);
    guard+=((s.block?1:0)-guard)*(1-Math.exp(-dt*24));
    breathe(t,closed,run,turn,recoil,strike,guard,f);
    const high=combo===2||dir===0,side=dir||((combo&1)?-1:1),speed=mounted?run:.38*walk;
    hips.position.set(mounted?.063*roll:.025*walk*S(p),mounted?1.703+bob+air+.019*run*C(f):.973+.033*walk*(C(p*2)-1)-duck*.22,mounted?.012:0);
    const wind=sat(a/.27), release=sat((a-.23)/.46), settle=sat((a-.68)/.32), arc=release*release*(3-2*release);
    const amount=wind*wind*(3-2*wind)*(1-settle*settle*(3-2*settle));
    const coil=amount*(arc*2-1);
    // Pressure through the stirrups, bracing in a deceleration, a small
    // delay before the head follows the torso. Suppress ambient motion in a cut.
    const settleBody=1-Math.exp(-dt*9.41);
    weight+=(gait-weight)*settleBody;
    lead+=(roll-lead)*settleBody;
    sway+=(walk-sway)*settleBody;
    brake+=((gait-weight)*.271-brake)*(1-Math.exp(-dt*12.1));
    const neutral=(1-amount)*(1-guard),stridePitch=mounted?(.044*gait*C(2*f-.17)+.043*run*S(f+.66)+brake):.024*walk*C(2*p)-.086*sway;
    const twist=mounted?-.105+(side<0?.59*amount:0)+.21*side*coil:.167+.62*side*coil;
    chest.rotation.set(-.085-.22*speed-.37*duck+.118*recoil-.117*strike+.014*S(t*2.1),twist-.102*walk*S(p)*(1-amount)+(s.aim||0),-.142*roll+.031*walk*S(p)-.128*recoil);
    chest.rotation.x+=neutral*stridePitch-.38*bound-.16*press;
    chest.rotation.z+=neutral*(mounted?.043*(roll-lead)+.026*gait*S(f-.21):.028*walk*C(p));
    head.rotation.set(.067+.15*speed-.58*neutral*stridePitch-.05*strike,
      .128-.51*chest.rotation.y+.036*S(1.27*t)+.163*lead+.021*C(t*2),
      -.51*chest.rotation.z+.013*S(t*.94));
    const bow=!!s.bow,pullback=sat(s.draw||0),bearing=atan2(S(s.bowYaw||0),C(s.bowYaw||0)),elevation=s.elevation||0;
    weapon.visible=!bow;bowNock.visible=quiver.visible=bow;
    if(bow){
      bowLift=max(sat(pullback*7),bowLift*Math.exp(-dt*12));
      chest.rotation.set(-.064+elevation*.31,bearing-.338-.475*bowLift+.02*S(t*2),-.071*roll,'YXZ');
      head.rotation.set(.066+.45*elevation,.314+.417*bowLift,-.046);
    }else{
      chest.rotation.order='XYZ';bowLift=0
    }
    for(const badge of insignia){badge.visible=s.armor>0;badge.scale.setScalar(.7+.18*(s.armor||0))}
    for(const leg of boots)leg.stirrup.visible=mounted;
    if(mounted){
      // The ankle remains in the stirrup while the hips absorb the trot.
      for(const {thigh,shin,shoe,h} of boots){
        const stirrup=.046*run*S(f)+.031*gait*S(2*f-.73)+.034*roll*h;
        thigh.rotation.set(.951+stirrup,0,h*(.736+.027*roll*h));
        shin.rotation.set(-1.174-1.6*stirrup,0,-h*.77);
        shoe.rotation.set(.303+.33*stirrup,-h*.148,h*.024);
      }
    }else placeBoots(s,duck,strike);
    let reinHand;
    if(bow)reinHand=shoot(s,pullback,bowLift,bearing,elevation);
    else{
    // Both palms slide along a common shaft. The forward hand jams the raised
    // guard across the face or braces the lower end on a sweeping foot strike.
    const grip=mounted?v(.392,.224+.026*gait*C(f),-.28):v(.226,.136+.028*walk*C(p),-.252);
    const axis=mounted?v(.165,.975,-.158).normalize():v(-.68,.654,-.337).normalize();
    if(mounted){
      grip.lerp(v(side>0?.418:-.089,(high?.436:.31)-.13*arc,-.384-.081*S(P*arc)),amount);
      // Align in the saddle frame. A cut travels down and out past the neck
      // even when the rider is leaning well forward at full gallop.
      const impact=sat((a-.235)/.217),cut=impact*impact*(3-2*impact),tail=sat((a-.47)/.23);
      const pitch=mix(high?1.29:.691,-.296+.051*run,cut)-.126*tail;
      const yaw=side*mix(high?.591:1.44,.335,cut)+side*tail*.854;
      const raw=v(S(yaw)*C(pitch),S(pitch),-C(yaw)*C(pitch));
      // Keep the caller's aim adjustment independent of attack elevation.
      const frame=new T.Quaternion().setFromEuler(new T.Euler(chest.rotation.x,chest.rotation.y-(s.aim||0),chest.rotation.z));
      axis.lerp(raw.applyQuaternion(frame.invert()),amount).normalize();
    }else{
      const pitch=high?1.19-arc*1.86:.362-arc*.523;
      const yaw=high?.166:side*(1.29-arc*2.34)+.139;
      const attackDir=v(S(yaw)*C(pitch),S(pitch),-C(yaw)*C(pitch));
      grip.lerp(v(.114-.118*side*(arc-.5),.285+.139*(high?1-arc:0),-.194-.133*S(P*arc)),amount);
      axis.lerp(attackDir,amount).normalize();
    }
    grip.lerp(v(.246,dir===0?.592:.405-dir*.156,-.362),guard);
    axis.lerp(v(-.888,dir*.625+.064,-.121).normalize(),guard).normalize();
    const shoulder=arms[1].upper.position;
    grip.sub(shoulder).clampLength(0,.633).add(shoulder);
    const incline=axis.clone().applyQuaternion(chest.quaternion);
    const yGrip=hips.position.y+grip.clone().applyQuaternion(chest.quaternion).y;
    const safe=max((.05-yGrip)/1.972,min((yGrip-.022)/1.19,incline.y));
    if(safe!==incline.y){
      incline.y=0; incline.normalize().multiplyScalar(sqrt(1-safe*safe));incline.y=safe;
      axis.copy(incline).applyQuaternion(chest.quaternion.clone().invert());
    }
    weapon.position.copy(grip);weapon.quaternion.setFromUnitVectors(up,axis);
    weapon.scale.set(1+(s.weapon||0)*.068,1,1+(s.weapon||0)*.068);
    streamer.rotation.set(.54*speed+.2*S(t*7),0,.38*strike*side+.13*S(11*t));
    reach(arms[1],grip);
    const gap=grip.clone().sub(arms[0].upper.position),along=gap.dot(axis);
    const available=-along+sqrt(max(0,.632**2-gap.lengthSq()+along*along));
    const span=max(.155,min(available,.436+.054*guard-.128*amount));
    const guide=grip.clone().addScaledVector(axis,span);
    const other=mounted?v(-.192,.259,-.435).lerp(guide,guard):guide;
    reach(arms[0],other);
    for(const {upper,lower,hand,h} of arms){
      const basis=upper.quaternion.clone().multiply(lower.quaternion).invert();
      hand.quaternion.copy(basis).multiply(new T.Quaternion().setFromUnitVectors(up,axis));
      if(h<0&&mounted)hand.quaternion.slerp(basis,1-guard);
    }
    reinHand=other;
    }
    combFeathers(t,speed,roll,dt,mounted?f:2*p,duck+.5*recoil,chest.rotation.y);
    const attr=capeG.attributes.position;
    clothStep(mounted,speed,roll,dt,t);
    const sweep=mounted?pull:min(.5,pull);
    const left=v(-.202,.499,.122).applyQuaternion(chest.quaternion),right=v(.202,.499,.122).applyQuaternion(chest.quaternion);
    const middle=v(0,.526,.157).applyQuaternion(chest.quaternion);
    const wave=1-Math.exp(-dt*19);
    for(let j=0;j<=35;j++){
      const l=j/35, l2=l*l,flow=1-(1-l)**3;
      const damp=(1-l)**4,lag=1-damp;
      const [rideY,rideZ]=cut[j];
      const breeze=S(6*l-t*(3.74+1.22*sweep));
      const drift=bowing[j],flutter=billow[j];
      const targetY=mounted?mix(rideY,.508-.58*l+.081*S(l*P),sweep):.518-1.242*l+.28*sweep*l;
      const targetZ=mounted?mix(rideZ,.122+1.256*l,sweep):.144+.108*S(P*l)+l*(.051+sweep*1.14);
      for(let i=0;i<=48;i++){
        const idx=i+49*j,x=i/24-1,ax=abs(x),seam=x<0?left:right;
        const pleat=S(16.7*x+1.83*l+.47*S(4*t-l*4+x)+.56*drift)+.43*C(33*x-l*3)+.306*S(47*x+l*4);
        clothWind[idx]+=(pleat-clothWind[idx])*wave;
        const wrinkle=clothWind[idx];
        const x0=mix(middle.x,seam.x,ax),y0=mix(middle.y,seam.y,ax),z0=mix(middle.z,seam.z,ax);
        let side=mounted?.199+.186*flow+.042*l+.111*sweep*l:.196+.255*l;
        const edgeWave=S(x*4.8+t*5.11-l*8.52);
        const furl=(.011+.044*sweep)*l2*edgeWave;
        const X=x0*damp+lag*x*side+drift+ax*furl-.016*l2*x*wrinkle;
        const Y=targetY+damp*(y0-.507)-flow*(mounted?.242-.148*sweep:.07)*x*x
             +lag*wrinkle*(mounted?.026:.012)+l2*(.013*C(17*x)+.009*breeze)+flutter*(mounted?1:.41)
             +furl*(mounted?1.26:.37)+l2*x*.025*S(7*t-9*l);
        const Z=targetZ+damp*(z0-.122)-lag*x*x*(mounted?.185:.121)+lag*wrinkle*(mounted?.02:.041)
             +l2*(.029-.012*sweep)*S(l*9-t*5.5+x*3)+.031*flow+(mounted?.07*l2*(1-sweep)*(1-x*x):0)+.026*S(l*P)*damp;
        if(mounted&&j>3){
          const joint=clothPoint.set(X,Y,Z).applyMatrix4(pinToMount);
          solveCape(joint);
          joint.applyMatrix4(mountToPin);
          attr.setXYZ(idx,joint.x,joint.y,joint.z);
        }else attr.setXYZ(idx,X,Y,Z+flutter);
        const shade=.803+.166*wrinkle+.108*lag-.156*(1-l)+.032*edgeWave;
        dye.setXYZ(idx,shade+.083,shade,shade*.948);
      }
    }
    dye.needsUpdate=attr.needsUpdate=true;bendNormals(capeG);
    for(const {line,mesh,h,nodes,cross} of reins){
      mesh.visible=mounted;
      if(!mounted)continue;
      const bit=v(h*.131,.131,-1.029).multiply(skull.scale).applyQuaternion(skull.quaternion).add(skull.position).applyQuaternion(neck.quaternion).add(neck.position).applyQuaternion(barrel.quaternion).add(barrel.position);
      const hand=reinHand.clone().applyQuaternion(chest.quaternion).applyMatrix4(pinToMount)
        .applyQuaternion(barrel.quaternion).add(barrel.position),att=line.attributes.position;
      if(bow)hand.lerp(v(h*.036,1.776,-.316),bowLift);
      const back=barrel.quaternion.clone().invert(),local=neck.quaternion.clone().invert();
      const shape=b=>b.sub(barrel.position).applyQuaternion(back).sub(neck.position).applyQuaternion(local);
      shape(bit);shape(hand);
      const outward=h*max(.082,.258-h*hand.x*.66);
      for(let i=0;i<=26;i++){
        const k=i/26;
        const q=nodes[i].lerpVectors(bit,hand,k);
        q.x+=outward*S(k*P)*(.515+.66*k);
        q.y-=(.099+.019*run+.011*S(2*f))*S(k*P);
        if(i>0&&i<26)guideRein(q,h)
      }
      for(let pass=0;pass<5;pass++){
        for(let i=1;i<26;i++){
          const a=nodes[i-1],p=nodes[i],b=nodes[i+1];
          p.x+=.409*(a.x+b.x-2*p.x);
          p.z+=.409*(a.z+b.z-2*p.z);
          guideRein(p,h)
        }
      }
      for(let i=0;i<=26;i++){
        const k=i/26,{x,y,z}=nodes[i].applyQuaternion(neck.quaternion).add(neck.position)
          .applyQuaternion(barrel.quaternion).add(barrel.position);
        const tilt=.19+.24*S(k*P)+.073*h*C(k*7.1+t*3.4);
        for(let n=0;n<8;n++){
          const l=cross[n],q=.0114*tilt*(1-2*l)+.0034*S(l*P);
          att.setXYZ(i*8+n,x+h*q,y+.023*l+.0042*S(k*P)*C(k*3+f),z);
        }
      }
      att.needsUpdate=true;bendNormals(line);
    }
  }
  pose({mounted:true});
  return {rider,horse,pose,weapon,bowNock,head,hooves:legs.map(l=>l.foot)};
}

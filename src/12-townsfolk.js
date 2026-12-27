// Residents of the Central Plains. All dimensions are metres, facing local -Z.
function createVillagers(T,scene,capacity=48){
  const {PI,sin,cos,abs,sqrt,min,max,atan2}=Math,tau=PI*2;
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),M=()=>new T.Matrix4();
  const sat=x=>min(1,max(0,x)),smooth=x=>(x=sat(x),x*x*(3-2*x));
  const flax=0xecd5ac,brass=0xbe8740,hair=0x291e1b,ash=0x786b5d,cord=0x704629,
    reed=0xbc8b4a,skin=0xc3865e,log=0x87502f,ink=0x292327,silk=0xffffff;
  const dyes=[
    [0x786344,0x876348,0x465c62,0x818073],
    [0xa0453b,0x943f52,0xb46049,0x466968],
    [0x777444,0x586545,0x706158,0x805438],
    [0x47647b,0x605375,0x33716a,0x78514e],
    [0x415952,0x34384d,0x406456,0x335755],
    [0x645758,0x655f45,0x736d62,0x6c5646]
  ];
  let seed=7919;
  const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  function makeAtlas(){
    const c=document.createElement('canvas');c.width=c.height=1024;
    const g=c.getContext('2d');
    const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
    const path=(points,c,w=0)=>{
      g.beginPath();
      for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
      if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else{g.fillStyle=c;g.fill()}
    };
    const dot=(x,y,r,c)=>{g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=c;g.fill()};
    const tint=(x,y,w,h,c)=>{
      g.save();g.translate(x,y);g.scale(w,h);
      const a=g.createRadialGradient(0,0,0,0,0,1);a.addColorStop(0,c);a.addColorStop(1,'rgba(0,0,0,0)');
      rect(-1,-1,2,2,a);g.restore();
    };
    rect(0,0,1024,1024,'white');
    // Facial features share millimetre coordinates with the sculpted mesh.
    g.save();g.translate(256,244);g.scale(2.4,-1.25);
    rect(-104,-7,208,204,'#d59e76');
    tint(0,166,115,47,'rgba(78,39,22,.4)');
    tint(0,133,58,30,'rgba(255,201,151,.36)');
    tint(0,33,38,19,'rgba(116,46,37,.26)');
    for(let s of [-1,1]){
      g.save();g.scale(s,1);
      for(let spot of [[63,66,26,76,'rgba(66,27,20,.58)'],[43,68,29,21,'rgba(187,62,43,.33)'],
          [37,78,24,9,'rgba(255,223,181,.49)'],[33,99,30,19,'rgba(69,33,22,.67)'],
          [32,89,21,7,'rgba(69,37,29,.53)'],[12,70,8,18,'rgba(103,50,34,.59)']])tint(...spot);
      path([14,96,23,101,35,102,46,100,51,99,38,94,26,93,20,94],'#ccb5a1');
      dot(31,98,5.4,'#42291e');dot(31,98,3.4,'#161311');dot(32,99,1.1,'#ffefd9');
      path([14,96,23,100,32,101,43,100,51,99,54,100],'#392319',1.74);
      path([15,102,24,105,42,104,53,102],'#814d37',.91);
      path([17,94,27,92,43,94],'#905538',.81);
      path([9,112,22,115,41,116,56,112,48,118,30,122,14,119],'#412a1f');
      for(let i=0;i<36;i++){
        let x=9+rnd()*39,y=113+2.7*sin(x*.067)+rnd()*5;
        path([x,y,x+6,y+1.3-rnd()*3],'rgba(37,22,16,.69)',.77);
      }
      path([6,58,10,60,15,57,12,61,8,61],'#532f21');
      path([6,56,10,54,15,57],'#945138',1.2);
      path([17,58,27,43,28,36],'rgba(103,51,35,.31)',1.15);
      path([0,37,8,40,24,36,11,32,0,31],'#914331');
      path([0,31,24,36,11,27,0,26],'#bd6d54');
      path([0,33,11,33,24,36],'#6e3927',1.35);
      g.restore();
    }
    tint(0,81,5,24,'rgba(255,214,174,.67)');
    tint(0,63,7,5,'rgba(255,222,178,.6)');
    tint(0,17,15,7,'rgba(242,198,151,.4)');g.restore();
    // Linen, sun-bleached straw, lacquered woven borders, hair and basket weave.
    rect(512,0,512,256,'#eee9db');
    for(let i=0;i<512;i++){
      rect(512+i,0,.7,256,'rgba(49,35,30,'+rnd()*.16+')');
      rect(512,i*.5,512,.32,'rgba(55,30,33,.12)');
    }
    rect(0,256,512,256,'#8a5928');rect(512,336,512,159,'#ebddcc');
    for(let i=0;i<158;i++){
      let x=3.25*i;
      path([x,258,x+2,376,x-2,511],['#cb9e5d','#e6bd7a','#996a34','#bf924e'][i%4],2+rnd());
      path([512+x,337,518+x,394,512+x,492],i%3?'#ac9c8f':'#7b6a5f',.6+rnd()*.7);
    }
    for(let i=0;i<13;i++){
      rect(0,265+i*20,512,2,'#83562c');
      rect(0,267+i*20,512,1,'#e3bd76');
    }
    rect(512,256,512,70,'#755036');rect(512,264,512,53,'#56352c');
    for(let i=0;i<16;i++){
      let x=513+i*32;
      path([x,290,x+15,270,x+31,290,x+15,311,x,290],'#dab16b',2.7);
      path([x,313,x+32,313],'#f5db99',1.9);dot(x+15,290,5,'#f4d389');
    }
    rect(0,512,512,256,'#725131');
    for(let j=0;j<24;j++)for(let i=-1;i<16;i++){
      let x=i*32+(j%2)*16,y=j*10.65+512;
      rect(x,y,31,9,j%3?'#be8949':'#bf9356');rect(x+2,y,25,2,'#e7bc77');
      rect(x+29,y,2,9,'#94692e');rect(x+2,y+6,24,2,'#986532');
    }
    rect(512,512,512,256,'#728879');
    for(let y of [528,560,717,748]){
      rect(512,y,512,4,'#2c4a46');rect(512,y+5,512,2,'#d2cb98');
    }
    for(let i=0;i<16;i++){
      let x=513+i*32;
      path([x,633,x+16,596,x+32,633,x+16,673,x,633],'#bfbf8e',2.7);
      dot(x+16,633,4,'#e9dfae');
    }
    rect(0,768,512,256,'#512e18');
    for(let i=0;i<17;i++){
      let x=i*30;
      rect(x+1,771,27,249,i%2?'#c79051':'#d5a464');rect(x+2,772,3,247,'#e2b271');
      for(let j=0;j<7;j++){
        let y=799+j*26;
        path([x+7,y+6,x+21,y+8,x+11,y+13,x+19,y+17],'#724525',2);
        path([x+14,y+3,x+15,y+19],'#6c4121',2);
      }
    }
    for(let y of [786,997])rect(1,y,511,7,'#713b22');
    const img=g.getImageData(0,0,1024,1024),d=img.data;
    for(let k=0;k<d.length;k+=4){
      const x=(k>>2)%1024,y=k>>12;
      if(x>=512&&y>768)continue;
      let v=(rnd()+rnd()-1)*(x<512&&y<256?13:26);
      d[k]+=v;d[k+1]+=v;d[k+2]+=v;
    }
    g.putImageData(img,0,0);
    const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;return tx;
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:typeof document==='undefined'?null:makeAtlas(),roughness:.84});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float clothTint;\n'+shader.vertexShader.replace(
      '#include <color_vertex>','vColor = color * mix(vec3(1.),instanceColor,clothTint);');
  };
  // Each part is shared by all residents, including both sides of the body.
  const batches=[],faces=[],props=[];
  const palette=[[807,880,0,0],[515,4,505,247],[4,260,504,248],[3,515,506,248],[515,260,506,62],
    [516,339,500,150],[517,516,502,247],[4,773,504,245]];
  let xyz=[],rgb=[],uv=[],tint=[],idx=[];
  const color=new T.Color();
  function point(x,y,z,col,shade=1,mix=0,u=800,v=880){
    xyz.push(x,y,z);color.setHex(col).multiplyScalar(shade);rgb.push(color.r,color.g,color.b);
    tint.push(mix);uv.push(u/1024,1-v/1024);
  }
  const quad=(a,b,c,d)=>idx.push(a,b,c,a,c,d);
  // Elliptical cross sections form the body, sleeves, ceramics and baskets.
  function rings(rows,col,material=0,mix=0,n=12,folds=0,square=false){
    const [tx,ty,w,h]=palette[material],start=xyz.length/3,l=rows.length-1;
    for(let j=0;j<=l;j++){
      const [y,rx,rz,x=0,z=0,light=1]=rows[j];
      for(let k=0;k<=n;k++){
        const a=k*tau/n,wave=cos(a*8+j*.28);
        const axis=q=>square?Math.sign(q)*Math.pow(abs(q),.28):q;
        const r=1+wave*folds;
        point(x+rx*r*axis(sin(a)),y,z+rz*r*axis(cos(a)),col,light*(1+wave*folds*2),mix,tx+w*k/n,ty+h*(1-j/l));
        if(j&&k){const i=xyz.length/3-1;quad(i-n-2,i-n-1,i,i-1)}
      }
    }
    const end=start+l*(n+1);
    for(let i=1;i<n-1;i++)idx.push(start,start+i+1,start+i,end,end+i,end+i+1);
  }
  function rod(a,b,w,col,mix=0,d=w,n=5){
    let p=V(...a),q=V(...b),v=q.clone().sub(p).normalize(),x=V().crossVectors(v,abs(v.z)<.96?V(0,0,1):V(0,1,0)).normalize();
    const z=V().crossVectors(x,v),start=xyz.length/3;
    for(let r of [p,q])for(let i=0;i<n;i++){
      const ang=tau*(i+.5)/n;
      const f=r.clone().addScaledVector(x,w*sin(ang)).addScaledVector(z,d*cos(ang));
      point(f.x,f.y,f.z,col,1,mix);
    }
    for(let i=0;i<n;i++){
      let a=start+i,b=start+(i+1)%n;
      quad(a,b,b+n,a+n);
    }
    for(let i=1;i<n-1;i++)idx.push(start,start+i+1,start+i,start+n,start+n+i,start+n+i+1);
  }
  function collect(multiplicity=1){
    let geo=new T.BufferGeometry();
    for(const [k,v,n] of [['position',xyz,3],['color',rgb,3],['clothTint',tint,1],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n));
    geo.setIndex(idx);geo.computeVertexNormals();
    let inst=new T.InstancedMesh(geo,mat,capacity*multiplicity);
    inst.setColorAt(0,color);inst.count=0;inst.castShadow=inst.receiveShadow=true;inst.frustumCulled=false;
    inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.instanceColor.setUsage(T.DynamicDrawUsage);
    scene.add(inst);batches.push(inst);
    xyz=[];rgb=[];uv=[];tint=[];idx=[];
    return inst;
  }
  const belt=(bottom,top,r,d,col,tex=0,mix=0,z=0,n=14)=>rings([[bottom,r,d,0,z],[top,r,d,0,z]],col,tex,mix,n);
  rings([[-.025,.151,.103,0,0,.68],[.063,.149,.109],[.142,.157,.122],[.286,.181,.135],[.403,.188,.126],[.464,.169,.105],[.516,.077,.075]],silk,1,1,24,.037);
  function band(points,shade,r){
    for(let i=1;i<points.length;i++)rod(points[i-1],points[i],r,shade,0,.009,6);
  }
  band([[.06,.516,-.048],[.05,.463,-.104],[.009,.395,-.136]],0xc49a6e,.018);
  band([[-.06,.517,-.057],[-.034,.466,-.117],[.011,.399,-.145],[.071,.311,-.134],[.122,.223,-.094],[.134,.134,-.076]],0x5b3c2c,.024);
  band([[-.048,.513,-.068],[-.022,.463,-.126],[.024,.397,-.154],[.079,.31,-.139],[.13,.224,-.102],[.144,.136,-.082]],0xf1c889,.008);
  belt(.047,.153,.171,.132,0x663f30,1);belt(.113,.144,.175,.135,silk,4);
  rod([-.024,.119,-.122],[.014,.119,-.144],.029,cord);
  for(let s of [-1,1])rod([.018*s,.103,-.13],[.036*s,-.111,-.147],.013,0x6a4029,0,.005);
  belt(.458,.591,.062,.064,0xad6d4a);
  const shirt=collect();
  rings([[-.65,.238,.217,0,0,.7],[-.567,.223,.201,0,0,.94],[-.312,.207,.159],[-.129,.201,.145],[.019,.183,.134],[.089,.15,.122]],silk,1,1,30,.072);
  rings([[-.65,.239,.22],[-.614,.247,.222]],silk,4,0,30,.067);
  const robe=collect();
  // Keep the waist fixed to the belt and let the pleats open over each moving
  // knee. The shadow pass uses the identical deformation.
  const flow=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4);
  robe.geometry.setAttribute('clothStep',flow);
  robe.material=mat.clone();
  robe.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});
  function fold(sh){
    sh.vertexShader='attribute vec4 clothStep;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float low=clamp((.073-position.y)/.718,0.,1.);
      float side=clamp(position.x*8.,-1.,1.);
      float leg=side*clothStep.x;
      float lift=max(side*clothStep.y,0.);
      float swing=clothStep.z*low;
      float front=clamp(-position.z*6.,0.,1.);
      transformed.z *= 1.+abs(clothStep.x)*swing*.74;
      transformed.z -= swing*(.146*leg+.096*lift+.018*sin(position.x*21.+clothStep.w));
      transformed.y += low*low*front*lift*.126;
    `);
  }
  robe.material.onBeforeCompile=sh=>{mat.onBeforeCompile(sh);fold(sh)};
  robe.customDepthMaterial.onBeforeCompile=fold;
  rings([[-.441,.07,.076],[-.394,.087,.09],[-.351,.078,.073],[-.303,.096,.099],[-.125,.106,.105],[.02,.089,.095]],0x655853,1,.18,8);
  const thigh=collect(2);
  rings([[-.381,.047,.048],[-.24,.065,.071],[-.163,.065,.066],[-.136,.074,.079],[.03,.07,.073]],0x877465,1,.09,8);
  belt(-.288,-.264,.063,.068,0x5b3b2c,0,0,0,8);
  belt(-.179,-.158,.069,.073,0x593b2a,0,0,0,8);
  const calf=collect(2);
  rings([[-.092,.065,.128,0,-.062],[-.049,.069,.126,0,-.06],[-.015,.062,.078,0,-.012],[.05,.052,.059]],ink,1,0,10);
  belt(-.094,-.078,.067,.13,0x75603e,0,0,-.062,10);
  for(let s of [-1,1])rod([.043*s,.001,-.02],[-.041*s,-.051,-.133],.006,flax);
  const shoe=collect(2);
  rings([[-.346,.079,.088],[-.246,.084,.096],[-.213,.079,.081],[-.13,.092,.102],[.009,.096,.1],[.066,.057,.066]],silk,1,1,12,.047);
  const upper=collect(2);
  rings([[-.26,.092,.099],[-.193,.085,.09],[-.134,.077,.078],[-.103,.091,.099],[.01,.082,.089]],silk,1,1,12,.056);
  belt(-.248,-.211,.097,.099,silk,4,0,0,12);
  rings([[-.341,.029,.03],[-.321,.042,.043],[-.275,.045,.045],[-.217,.039,.036]],skin,0,0,8);
  rod([.031,-.269,-.012],[.008,-.319,-.038],.012,0xc78459);
  for(let i=0;i<4;i++){
    const y=-.328+.015*i;
    rod([-.034,y,-.017],[-.001,y,-.044],.0092,0xcc8e5e,0,.012,6);
  }
  const fore=collect(2);
  // Six portraits. Narrow curved eye sockets, cheek planes, lips and nose ridge
  // share one projection; each role has a distinct jaw and head covering.
  for(let role=0;role<6;role++){
    const woman=role===1||role===3,elder=role===5,beard=role===4||role===5;
    const profile=[[0,21,52,-26,0],[9,39,67,-21,0],[27,51,78,-17,0],[34,55,82,-17,0],[48,59,84,-14,0],[54,63,84,-12,4],[61,66,86,-11,20],[68,68,86,-11,17],[82,71,87,-11,13],[93,72,87,-10,7],[101,73,88,-10,6],[114,75,92,-9,3],[123,76,93,-8,0],[145,78,93,-6,0],[164,78,90,-6,0]];
    const cols=[1,.88,.69,.5,.36,.23,.135,0,-.135,-.23,-.36,-.5,-.69,-.88,-1];
    const hue=woman?0xffefe4:elder?0xe3c0a3:role===4?0xfae3cd:0xf0ceba;
    for(let j=0;j<profile.length;j++){
      const [y,rx,rz,z,nose]=profile[j];
      for(let i=0;i<cols.length;i++){
        const k=cols[i],x=rx*k,r=abs(x),w=(woman?.94:role===0?1.07:1);
        let f=z-rz*sqrt(1-k*k)-nose*Math.exp(-((x/10)**2));
        f-=6*Math.exp(-((r-39)**2/351+(y-75)**2/199));
        f+=4*Math.exp(-((r-29)**2/202+(y-95)**2/58));
        f-=4*Math.exp(-((r-13)**2/39+(y-59)**2/28));
        point(x*.001*w,y*.001,f*.001,hue,1,0,256+x*2.4,244-y*1.25);
        if(i&&j){let o=xyz.length/3-1;quad(o-cols.length-1,o-cols.length,o,o-1)}
      }
    }
    const hc=elder?ash:hair;
    rings([[.02,.056,.051,0,.027],[.084,.08,.076,0,.027],[.164,.084,.091,0,.01],[.196,.068,.083],[.216,.039,.04]],hc,5,0,12);
    rings([[.139,.08,.101,0,-.008],[.171,.088,.097],[.205,.066,.081],[.23,.034,.045,0,.011]],hc,5,0,14);
    for(let s of [-1,1]){
      rings([[.055,.005,.009,s*.071,.002],[.079,.013,.017,s*.076,.006],[.112,.009,.015,s*.076,.008]],skin,0,0,6);
      rings([[.046,.005,.009,s*.067,-.02],[.096,.011,.03,s*.073,-.019],[.154,.016,.043,s*.072,-.015]],hc,5,0,6);
      if(woman)rod([s*.078,.065,0],[s*.081,.033,.003],.005,0xc8a94a);
    }
    if(beard||role===2)for(let s of [-1,1]){
      rod([s*.004,.049,-.099],[s*.032,.043,-.09],.006,hc);
      rod([s*.032,.043,-.09],[s*.044,.022,-.08],.004,hc);
    }
    if(beard){
      for(let j=-2;j<=2;j++){
        let x=j*.013;
        rings([[elder?-.159+.009*j*j:-.068+.006*j*j,.002,.004,x*1.2,elder?-.143:-.118],
          [-.031,.011,.018,x*1.16,-.105],[.017,.012,.01,x,-.09]],hc,5,0,5);
      }
    }
    if(role===0||role===2){
      const r=role===0?.298:.262;
      rings([[.129,r,r],[.136,r+.001,r+.001],[.186,.164,.164],[.254,.06,.06],[.266,.018,.018]],silk,2,0,24);
      belt(.127,.139,r+.003,r+.003,reed,0,0,0,24);
      belt(.244,.252,.075,.075,cord);
      for(let s of [-1,1])rod([s*.141,.172,.002],[s*.026,-.006,-.061],.003,cord);
    }else if(role===4){
      rings([[.149,.094,.112],[.19,.101,.113],[.241,.086,.088],[.27,.06,.073,0,.018]],ink,1,0,14);
      belt(.152,.172,.095,.113,0x594030);
      rod([0,.164,-.104],[0,.164,-.119],.012,0x508674);
      for(let s of [-1,1])rod([.079*s,.169,.04],[.153*s,.122,.122],.012,ink);
    }else{
      let height=role===1?.283:elder?.303:.201,z=role===3?.083:.033;
      rings([[height-.091,.043,.06,0,z],[height-.051,.059,.071,0,z],[height-.011,.043,.054,0,z],[height,.026,.034,0,z]],hc,5,0,12);
      belt(height-.09,height-.074,.055,.06,elder?cord:brass,0,0,z);
      rod([-.09,height-.082,z],[.103,height-.057,z],.005,brass);
      if(woman){
        rod([.085,height-.059,z],[.099,height-.044,z],.014,0x5fa984);
        rings([[-.076,.035,.029,0,.089],[.023,.061,.047,0,.079],[.166,.059,.032,0,.08]],hair,5,0,8);
      }
      if(role===3)belt(.135,.165,.091,.111,0x972f2a,1);
      if(elder)belt(.126,.161,.091,.109,0x746254,1);
    }
    faces.push(collect());
  }
  // Shoulder yoke and suspended wicker baskets. Basket pivots are separate so
  // their ropes can swing independently of the carrier's shoulders.
  for(let s of [-1,1]){
    rod([0,0,0],[0,-.016,s*.358],.022,reed,0,.015,7);
    rod([0,-.016,s*.358],[0,-.065,s*.727],.018,reed,0,.014,7);
    rod([0,-.051,s*.635],[0,-.06,s*.693],.022,cord);
  }
  props.push(collect());
  for(let k=0;k<4;k++){
    const a=k*tau/4;
    rod([0,0,0],[.181*sin(a),-.48,.181*cos(a)],.005,cord);
  }
  rings([[-.702,.137,.133],[-.65,.158,.155],[-.476,.19,.19]],silk,3,0,14);
  belt(-.492,-.469,.194,.194,cord);
  belt(-.705,-.685,.145,.145,reed);
  for(let i=0;i<9;i++){
    let a=tau*i/8,r=i===8?0:.115,x=r*sin(a),z=r*cos(a),y=i===8?-.43:-.464;
    rings([[y-.042,.031,.032,x,z],[y,.047,.047,x,z],[y+.034,.024,.027,x,z]],
      [0xbb4826,0xd5a640,0x897f3d,0xb16c2a,0xb54222][i%5],0,0,6);
  }
  const basket=collect(2);
  // Folded bolts of silk with a contrasting selvage and cotton tie.
  for(let j=0;j<3;j++){
    let y=.061*j-.076,z=(j-1)*.012;
    rings([[y,.166,.09,0,z],[y+.015,.181,.109,0,z],[y+.049,.178,.106,0,z],[y+.062,.167,.099,0,z]],
      [0x5e7977,0xe6c693,0x8b4737][j],1,0,16,.009,true);
    rings([[y+.009,.181,.111,0,z],[y+.028,.181,.111,0,z]],silk,4,0,16,0,true);
  }
  for(let x of [-.067,.069]){
    rod([x,-.078,-.126],[x,.114,-.101],.009,flax);
    rod([x,.114,-.101],[x,.121,.121],.009,flax);
  }
  props.push(collect());
  // Iron field hoe, socketed onto an ash handle.
  rod([0,-.151,-.62],[0,.178,.734],.02,log,0,.02,8);
  rod([0,.186,.736],[0,.139,.601],.033,0x675852,0,.031,7);
  rings([[-.052,.118,.014,0,.725],[.043,.108,.021,0,.726],[.106,.059,.017,0,.711],[.178,.038,.019,0,.688]],
    0x4b5256,0,0,10,0,true);
  rod([-.112,-.05,.724],[.112,-.05,.724],.007,0x9fa7a7);
  props.push(collect());
  // Water jar with a glazed band and a pair of loop handles.
  rings([[-.177,.081,.081],[-.104,.135,.135],[.019,.165,.165],[.069,.143,.143],[.119,.077,.077],[.151,.07,.07]],silk,6,0,20);
  belt(.138,.158,.082,.082,0x37534c);
  belt(.158,.159,.065,.065,0x212a23);
  for(let s of [-1,1]){
    rod([.093*s,.109,0],[.177*s,.093,0],.018,0x495c50);
    rod([.177*s,.093,0],[.174*s,.019,0],.018,0x365244);
    rod([.174*s,.019,0],[.126*s,-.036,0],.016,0x4a6552);
  }
  props.push(collect());
  // Bamboo slips joined with two cords, held between rolled ends.
  for(let sign of [-1,1]){
    let start=xyz.length/3;
    for(let i=0;i<18;i++){
      let u=i/17,x=.362*(u-.5),z=-.039*sin(u*PI);
      for(let j=0;j<2;j++)point(x,.204*(j-.5),z,silk,1,0,5+u*498,776+j*239);
      let o=start+2*i;
      if(i)(sign===1?quad(o-2,o,o+1,o-1):quad(o-1,o+1,o,o-2));
    }
    rod([.182*sign,-.112,0],[.182*sign,.113,0],.025,reed,0,.026,8);
    for(let y of [-.076,.076])rod([.182*sign,y-.005,0],[.182*sign,y+.005,0],.027,cord);
  }
  props.push(collect());
  rod([0,-1,0],[0,.089,0],.017,log,0,.017,7);
  rod([0,.072,.028],[0,.084,-.033],.029,cord);
  props.push(collect());
  rings([[-.089,.144,.106,0,.239],[.1,.169,.126,0,.257],[.406,.195,.149,0,.261]],silk,3,0,14);
  belt(.393,.421,.201,.152,cord,0,0,.26);
  for(let j=0;j<11;j++){
    const x=rnd()*.197-.107,z=rnd()*.159+.18;
    rod([x,.362,z],[x*1.34,.498+rnd()*.192,z+.058],.022,log,0,.017,6);
  }
  for(let s of [-1,1]){
    rod([s*.137,.422,.205],[s*.126,.477,-.03],.021,cord);
    rod([s*.126,.477,-.03],[s*.107,.285,-.127],.018,cord);
    rod([s*.107,.285,-.127],[s*.15,.079,-.057],.018,cord);
  }
  const pack=collect();
  const root=M(),body=M(),load=M(),local=M(),tmp=M(),aux=M(),pv=M();
  const euler=new T.Euler(),q=new T.Quaternion();
  const A=V(),B=V(),D=V(),R=V(),L=V(),axis=V(),normal=V(),joint=V(),scale=V(),down=V(0,-1,0);
  const view=new T.Frustum(),sphere=new T.Sphere(V(),2.6);
  const pose=(out,parent,x,y,z,rx=0,ry=0,rz=0)=>{
    out.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
    if(parent)out.premultiply(parent);
    return out;
  };
  function put(obj,m){
    obj.setMatrixAt(obj.count,m);obj.setColorAt(obj.count++,color);
  }
  function segment(obj,base,a,b,rest){
    D.subVectors(b,a);
    const s=D.length()/rest;
    q.setFromUnitVectors(down,D.normalize());
    local.makeRotationFromQuaternion(q).scale(scale.set(1,s,1)).setPosition(a);
    put(obj,tmp.multiplyMatrices(base,local));
  }
  function limb(top,bottom,base,a,b,length){
    axis.subVectors(b,a);
    let r=axis.lengthSq();axis.normalize();
    normal.addScaledVector(axis,-axis.dot(normal)).normalize();
    joint.lerpVectors(a,b,.5).addScaledVector(normal,sqrt(max(0,length*length-r*.25)));
    segment(top,base,a,joint,length);segment(bottom,base,joint,b,length);
  }
  return function sync(people,t,camera){
    for(let item of batches)item.count=0;
    if(camera?.isCamera)view.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    let rendered=0;
    for(let i=0;i<people.length&&rendered<capacity;i++){
      const {x,y,z,yaw=0,id=i,variant=0,phase=0,speed=0}=people[i],role=variant%6;
      sphere.center.set(x,y+.95,z);
      if(camera?.isCamera&&!view.intersectsSphere(sphere))continue;
      rendered++;
      const woman=role===1||role===3,elder=role===5,scholar=role===4,carrier=role===0||role===2;
      const key=(id*13.17+role*3.84),size=(woman ? .96 : elder ? .97 : 1)+.032*sin(key*93);
      const width=woman?.898:1+.048*cos(key*43);
      const walk=sat(abs(speed)*.83),s=sin(phase),stride=s*walk,air=sin(2.26*t+key);
      const look=sin(.82*t+key),nod=sin(.457*t+key*2.38);
      const pause=1-walk,gesture=pause*(people[i].trading?.48+.48*sin(t*3.86+key):smooth((sin(t*.81+key)-.39)*2.12));
      const hip=.866+.005*air-(.026+.065*s*s)*walk-(elder?.026:0);
      color.setHex(dyes[role][Math.floor((sin(key*139)*.499+.5)*4)]).multiplyScalar(1+.11*cos(key*17));
      pose(root,null,x,y+hip*size,z,0,yaw,0).scale(scale.set(size*width,size,size));
      const tilt=(elder?-.226:carrier?-.078:-.021)-.034*walk+.011*air;
      const twist=-.111*stride+.053*look*pause;
      pose(body,root,.018*stride,0,0,tilt,twist,.035*stride+(role===0?-.049:0));
      put(shirt,body);
      const long=woman||scholar||elder;
      const skirtLength=woman?1.064:scholar?.955:elder?.788:.508;
      pose(tmp,root,.012*stride,.009,-.005,-.046*walk,.083*stride,.019*stride);
      tmp.scale(scale.set(1,skirtLength,1.055));
      flow.setXYZW(robe.count,stride,cos(phase)*walk,skirtLength,t*1.37+key);
      put(robe,tmp);
      const gaze=scholar?-.295+.274*gesture:woman?-.069+.105*nod:elder?.048:.043*nod;
      put(faces[role],pose(tmp,body,0,.517,-.017,gaze-tilt*.62-.028*walk,
        -.67*twist+(.085+.37*pause)*look+.197*gesture,.039*nod-.033*stride));
      for(let sign of [-1,1]){
        const swing=max(0,cos(phase)*sign)*walk,sw=sign*stride;
        const swingZ=-(.333+.086*s*s)*sw/size+sign*.061*(1-walk);
        const footX=sign*(.104+(carrier?.018:0));
        let height=.094-hip+swing*.158,footPitch=-.4*swing;
        if(typeof ground==='function'){
          const wx=x+size*(width*footX*cos(yaw)+swingZ*sin(yaw)),wz=z+size*(swingZ*cos(yaw)-width*footX*sin(yaw));
          const front=ground(wx-.182*size*sin(yaw),wz-.182*size*cos(yaw));
          const back=ground(wx+.063*size*sin(yaw),wz+.063*size*cos(yaw));
          height+=max(-.22,min(.25,(.257*front+.743*back-y)/size));
          footPitch+=atan2(front-back,.245*size);
        }
        A.set(sign*.091,0,0);B.set(footX,height,swingZ);
        // Stop each leg inside the opaque hem. The visible part bends from a
        // point beneath the draped knee, without cutting through its folds.
        const overlap=-.65*skirtLength+.104;
        if(long){
          A.set(sign*.094,max(B.y+.11,overlap),B.z*.47-.021*swing);
          segment(calf,root,A,B,.412);
        }else{
          A.set(sign*.091,overlap,B.z*.235-.048*swing);
          joint.set(sign*.103,max(B.y+.106,-.401+.153*swing),B.z*.56-.092-.132*swing);
          segment(thigh,root,A,joint,.42);
          segment(calf,root,joint,B,.412);
        }
        put(shoe,pose(tmp,root,B.x,B.y,B.z,footPitch,-sign*.136,0));
      }
      // Object-local handholds are shared with the load pose. A passing glance,
      // rebalancing a shoulder yoke or adjusting the load breaks up idle loops.
      L.set(-.247,.006-.036*stride,-.113+.277*stride);
      if(carrier){
        const hoe=role===2;
        pose(load,null,.211,.516,-.014,.053*stride+.039*nod*pause,.061*look,.019*air);
        R.set(0,hoe?-.076:-.014,hoe?-.305:-.319).applyMatrix4(load);
        L.lerp(B.set(-.178,.631,-.188),gesture);
      }else if(role===1){
        pose(load,null,.015*look,.176+.031*air+.059*gesture,-.281,-.052+.042*nod,.048*look,.063*stride);
        R.set(.158,-.048,.005).applyMatrix4(load);
        L.set(-.158,-.048,.005).applyMatrix4(load);
      }else if(role===3){
        pose(load,null,.015*look,.178+.019*air+.035*gesture,-.328,.019*air,.07*look,.039*stride);
        R.set(.178,.058,0).applyMatrix4(load);L.set(-.178,.058,0).applyMatrix4(load);
      }else if(scholar){
        pose(load,null,.023*look,.295+.029*air-.133*gesture,-.335,.619-.272*gesture,.067*look,.021*stride);
        R.set(.177,-.019,.002).applyMatrix4(load);L.set(-.177,-.019,.002).applyMatrix4(load);
      }else{
        put(pack,body);
        L.set(-.154,.327+.016*air,-.148);
        R.set(.304,.154+.034*stride,-.205-.174*stride);
        B.set(.335,-hip,-.217-.297*stride);
        if(typeof ground==='function'){
          const wx=x+size*(width*B.x*cos(yaw)+B.z*sin(yaw)),wz=z+size*(B.z*cos(yaw)-width*B.x*sin(yaw));
          B.y+=(ground(wx,wz)-y)/size;
        }
        aux.copy(root).invert().multiply(body);
        A.copy(R).applyMatrix4(aux);
        segment(props[role],root,A,B,1);
      }
      if(!elder){
        load.premultiply(body);put(props[role],load);
        if(role===0)for(let k of [-1,1]){
          B.set(0,-.056,k*.667).applyMatrix4(load);
          pose(tmp,null,B.x,B.y,B.z,.098*stride+.031*sin(t*2.14+k+key),yaw,.066*cos(phase)*walk);
          tmp.scale(scale.setScalar(size));put(basket,tmp);
        }
      }
      for(let sign of [-1,1]){
        A.set(sign*.181,.415,0);
        normal.set(sign*.91,-1,.73);
        limb(upper,fore,body,A,sign>0?R:L,.298);
      }
    }
    flow.needsUpdate=true;
    for(let item of batches){
      item.visible=!!item.count;
      if(item.visible)item.instanceMatrix.needsUpdate=item.instanceColor.needsUpdate=true;
    }
  };
}

// Ordinary life follows a handful of short local routes. The same proximity
// rules support both ground-level conversation and approaching on horseback.
const pedestrians=[],locale=[];
let audience=null,contactPerson=null;
function townRoutes(){
 for(let s of sites){
  if(s.kind==='camp')continue;
  const city=s.kind==='city',seed=rng(89701+s.id);
  let rings=city?[
   [[-5.85,7],[-5.95,21.5],[4.7,22.7],[5.8,11],[4.6,2.8],[-5,3.1]],
   [[2.45,25],[2.64,9],[-1.3,6.4],[-5.46,12],[-3.26,23]],
   [[3.5,29],[1.8,36.48],[.2,41.38],[-1.45,38],[-1.74,29.04],[-5.67,18.63],[4.22,19.84]],
   [[-4.64,8],[-5.8,-3],[5.54,-2.7],[5.93,11.3],[3.3,9.24]]
  ]:[
   [[-4.13,-5.2],[-3.78,2.87],[-2.44,11.77],[2.45,10.49],[3.52,2.4],[3.61,-5.54]],
   [[1.28,19.2],[2.03,13],[3.1,8],[-2.85,6.84],[-2,13],[-2.39,18.6]],
   [[-4.61,-1.66],[-3.1,-8.3],[4.2,-7.31],[3.9,-1.3],[-2,-.66]]
  ];
  if(city){
   // Buyers pause by individual stalls, porters shuttle between the
   // awnings and the edge of the main square, yielding to the player.
   for(let side of [-1,1]){
    const p=(x,z)=>({x:s.x+x*side,z:s.z+z});
    for(let k=0;k<4;k++){
     const points=k%2?[p(6.62,9.53),p(5.1,11.7),p(6.7,15.24),p(4.17,18.76),p(3.86,13.76)]:
       [p(5.71,20.07),p(3.89,15.51),p(6.47,9.97),p(4.2,6.7),p(2.95,12.16),p(6.43,15.29)];
     let j=k===3?2:k===1?0:k===2?3:0,from=points[j];
     let q={...from,home:s.id,y:ground(from.x,from.z),yaw:-side*PI*.5,id:2000+s.id*16+(side>0?8:0)+k,
       market:side,points,next:(j+1)%points.length,variant:[0,1,2,4][k],speed:0,phase:k*1.831,wait:2+k*.51,gait:k%2?.861:1.05};
     collide(q,.39);pedestrians.push(q)
    }
   }
  }
  for(let i=0;i<(city?16:10);i++){
   let points=rings[i%rings.length].map(([x,z])=>({x:x+s.x,z:z+s.z}));
   if(seed()<.47)points.reverse();
   let j=(floor(i/rings.length)+i)%points.length,from=points[j],next=(j+1)%points.length,to=points[next],u=seed()*.8;
   let x=lerp(from.x,to.x,u),z=lerp(from.z,to.z,u);
   let a={home:s.id,x,z,y:ground(x,z),points,next,yaw:atan2(x-to.x,z-to.z),id:660+i+s.id*33,variant:(i*5+s.id)%6,speed:0,phase:seed()*TAU,wait:seed()*1.13,gait:.83+seed()*.57};
   collide(a,.35);pedestrians.push(a)
  }
 }
}
function stepVillage(){
 locale.length=0;
 for(let q of pedestrians){
  const l=dist(q,P);
  if(l>89||night>.92&&q.id%4)continue;
  locale.push(q);
  let goal=q.points[q.next],d=dist(q,goal);
  let pause=t<q.wait;
  if(d<.34||q.impatient>6.2){
   q.next=(q.next+1)%q.points.length;
   q.wait=t+.27+2.7*abs(sin(q.id+q.next*67));
   q.impatient=0;pause=true
  }
  let angleTo=atan2(q.x-goal.x,q.z-goal.z);
  let speed=pause?0:q.gait;
  if(l<3.13&&abs(P.speed)<1.83){speed=0;angleTo=atan2(q.x-P.x,q.z-P.z)}
  else if(l<2.42&&P.mounted){
   angleTo=atan2(P.x-q.x,P.z-q.z);speed=2.82
  }
  q.trading=q.market&&pause&&abs(q.x-sites[q.home].x)>5.6&&l>3.13;
  if(q.trading)angleTo=-q.market*PI*.5;
  if(!pause||l<3.12||q.trading)q.yaw+=angle(angleTo-q.yaw)*min(1,6.6*dt);
  q.speed=damp(q.speed,speed,8.5,dt);q.phase+=dt*q.speed*3.82;
  q.x-=sin(q.yaw)*q.speed*dt;q.z-=cos(q.yaw)*q.speed*dt;
  for(let v of locale)if(v!==q&&abs(v.x-q.x)<1.4&&abs(v.z-q.z)<1.4)keepApart(q,v,.715);
  for(let v of people)if(q.home===v.home&&abs(v.x-q.x)<1.3&&abs(v.z-q.z)<1.3)keepApart(q,v,.82);
  for(let v of escort)if(abs(v.x-q.x)<1.3&&abs(v.z-q.z)<1.3)keepApart(q,v,.73);
  if(!P.mounted)keepApart(q,P,.86);
  equineSpace(q,.41);wagonSpace(q,.44);collide(q,.39);
  q.impatient=d>dist(q,goal)+dt*.093?0:(q.impatient||0)+dt
 }
 for(let u of people){
  if(u.home<0||dist(P,u)>63)continue;
  let s=sites[u.home];
  if(u.walk){
   let l=u.walk;
   if(dist(u,l)<.48){l.z=s.z+(l.z-s.z>14?4:23.5);l.wait=t+2.72}
   if(t>l.wait)marching(u,l.x,l.z,1.28);else u.speed=0
  }
  let d=dist(P,u);
  if(!u.walk&&d<6)u.yaw+=angle(atan2(u.x-P.x,u.z-P.z)-u.yaw)*min(1,5*dt);
  if(d<3.55){
   if(!P.mounted)keepApart(u,P,.87);equineSpace(u,.41);collide(u,.38)
  }
 }
 // Resolve dense crossings after everyone has taken their step, so that
 // no one is moved into an earlier neighbour by a guard or the gate jamb.
 for(let pass=0;pass<3;pass++)for(let i=0;i<locale.length;i++){
  const q=locale[i];
  for(let j=0;j<i;j++){
   let v=locale[j],dx=q.x-v.x,dz=q.z-v.z,m=dx*dx+dz*dz;
   if(m>=.74*.74)continue;
   if(m<.000001){dx=.001;dz=0;m=.000001}
   let r=(.74/sqrt(m)-1)*.5;
   q.x+=dx*r;q.z+=dz*r;v.x-=dx*r;v.z-=dz*r;collide(v,.39)
  }
  for(let v of people)if(q.home===v.home)keepApart(q,v,.81);
  if(!P.mounted)keepApart(q,P,.86);
  equineSpace(q,.41);collide(q,.39)
 }
}
const roles=['Produce merchant','Silk weaver','Field hand','Water carrier','Court scholar','Village elder'];
function neighbor(){
 if(battle||!place||abs(P.speed)>3.7||place.side===4)return null;
 let score=5.1,best=null;
 for(let q of [...locale,...people]){
  if(q.home!==place.id||q.variant===undefined&&q.kind!==4)continue;
  let d=dist(q,P);if(d>4.15)continue;
  let turn=abs(angle(atan2(P.x-q.x,P.z-q.z)-yaw));
  let merit=d+turn*1.54-(q.kind===4?1.04:0);
  if(merit<score&&turn<1.31&&!coverBetween(P,q)){score=merit;best=q}
 }
 return best
}
function speaker(q){
 let s=sites[q.home];
 return q.kind===4?s.kind==='city'&&s.side?teams[s.side].lord:s.kind==='city'?'Castellan':'Steward':roles[q.variant]
}
function greet(){
 const q=neighbor();if(!q)return;
 freeCampaign();audience=q;openSite=sites[q.home];
 q.yaw=atan2(q.x-P.x,q.z-P.z);q.wait=t+1.54;
 if(q.kind===4)menu(openSite.kind==='city'&&openSite.side?'court':'settlement');
 else menu('talk')
}
function conversation(){
 const q=audience,s=openSite,road=freightRoads[s.id-3];
 let towns=[...sites].filter(x=>x.kind==='city'&&x.id!==s.id);
 let local=towns.find(x=>x.original===s.original)||towns.sort((a,b)=>dist(a,s)-dist(b,s))[0];
 let camp=[sites[6],sites[8]].sort((a,b)=>dist(a,s)-dist(b,s))[0];
 let village=sites.slice(3,6).sort((a,b)=>dist(a,s)-dist(b,s))[0];
 let friend=heroes.find(h=>!ally(h.name));
 let route=q.variant===4?local:q.variant===5&&friend?sites[friend.site]:q.variant===3?camp:road?sites[road.to]:village;
 let words=[
  P.rations<3?'That little grain will barely get you to the next ford. I can spare four measures.':'Look for the gold pennant on the ox carts. They leave the villages with grain and come back with silver.',
  'I keep my best silk for the banners. Your soldiers might have something worth trading.',
  'We fill their granaries. The work is getting the grain there through Black Wind country.',
  'I saw dark pennants on the far ridge. The riders came from '+camp.name+'.',
  local.side?'The court at '+local.name+' rewards skill with steel. A friendly bout could earn you a pact with '+teams[local.side].name+'.':'Your men have begun collecting grain in '+local.name+'. Every victory keeps that garrison paid.',
  friend?friend.name+' is at '+route.name+'. '+friend.ability+'.':'Four fine companions ride with you. The road to '+route.name+' should be quiet enough.'
 ][q.variant];
 let body='<p>“'+words+'”</p>';
 if(q.variant===0)body+=btn('Buy 4 grain',()=>{P.gold-=22;P.rations+=4;save();closePanel();note('Bought 4 grain');sfx('coin')},'22 coin',P.gold>=22);
 if(q.variant===1)body+=btn('Trade spoils',()=>{let amount=P.loot*19;P.gold+=amount;P.loot=0;save();closePanel();note('Received '+amount+' coin');sfx('coin')},'+'+P.loot*19+' coin',P.loot>0);
 if(q.variant===2&&road&&!quest)body+=btn('Escort the grain cart',()=>hireCart(road),sites[road.to].name);
 return headingBox(s.name+' · '+teams[s.side].name,speaker(q))+body+
 (hasCargo()?desc('Your compass is following the grain cart.'):btn('Mark '+route.name,()=>{frontier.track=false;waypoint=route;save();closePanel();note('Tracking · '+route.name)},Math.round(dist(P,route))+' m',true,'primary'))+
 btn('Leave conversation',closePanel,'T')
}

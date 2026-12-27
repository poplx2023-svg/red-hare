// Grain for the garrison. Dimensions and travel are expressed in metres.
function createWagon(T,scene,teamColor){
  const {sin,cos,PI,pow,max,min,abs,sqrt,acos,atan2}=Math,tau=2*PI;
  const V=(...a)=>new T.Vector3(...a),sat=x=>min(1,max(0,x));
  const team=new T.Color(teamColor??0xa53122).getHex();
  const oak=0x94603b, heart=0x572e1a, larch=0xb07745, plum=0x381d17, bronze=0xcd8d42, iron=0x353133;
  const straw=0xe6b661,cordage=0xc2945b, linen=0xdac198, leather=0x4a2118, ink=0x21181a;
  const coat=0x6f4029,pale=0xcaab82,hide=0x432a24;
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.745});
  const bones=[],colors=new Map();
  function part(parent,x=0,y=0,z=0){
    const o=new T.Group();o.position.set(x,y,z);
    if(parent)parent.add(o);
    o.data={p:[],c:[],i:[]};bones.push(o);return o;
  }
  function add(d,p,c,q=1){
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const color=colors.get(c);d.p.push(...p);d.c.push(color.r*q,color.g*q,color.b*q);
  }
  function bands(d,base,n,m){
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const a=base+j*n+i,b=base+j*n+(i+1)%n;
      d.i.push(a,b,b+n,a,b+n,a+n);
    }
  }
  // Fair elliptical sections with a small amount of fluting where needed.
  function loft(o,c,rows,n=12,sub=1,long=false,shape=null){
    const d=o.data,m=(rows.length-1)*sub;
    bands(d,d.p.length/3,n,m);
    for(let j=0;j<=m;j++){
      const k=j/sub|0,f=j/sub-k,a=rows[max(0,k-1)],b=rows[k],e=rows[k+1]||b,r=rows[k+2]||e;
      const [x,y,z,w,h]=b.map((q,i)=>q+.5*f*(e[i]-a[i]+f*(2*a[i]-5*q+4*e[i]-r[i]+f*(3*(q-e[i])-a[i]+r[i]))));
      for(let i=0;i<n;i++){
        const t=i*tau/n,s=sin(t),l=cos(t);
        const p=[x+s*w,long?y-l*h:y,long?z:z+l*h,c,.95-.045*l];
        if(shape)shape(p,s,l,t,j/m);
        add(d,[p[0],p[1],p[2]],p[3],p[4]);
      }
    }
  }
  function oval(o,c,x,y,z,w,h,r,n=10){
    const rows=[],m=max(4,n*.63|0);
    for(let j=0;j<=m;j++){const a=PI*(j/m-.5);rows.push([x,y+sin(a)*h,z,w*cos(a),r*cos(a)])}
    loft(o,c,rows,n);
  }
  function rope(o,c,r,path,n=6){
    const d=o.data,m=path.length-1;
    bands(d,d.p.length/3,n,m);
    let a;
    for(let j=0;j<=m;j++){
      const u=V(...path[min(m,j+1)]).sub(V(...path[max(0,j-1)])).normalize();
      a=a||(abs(u.x)<.85?V(1,0,0):V(0,1,0));
      const k=V().crossVectors(u,a).normalize();a=V().crossVectors(k,u);
      const p=V(...path[j]),w=Array.isArray(r)?r[j]:r;
      for(let i=0;i<n;i++){
        const t=tau*i/n;
        add(d,p.clone().addScaledVector(a,w*cos(t)).addScaledVector(k,w*sin(t)).toArray(),c,.96+.04*cos(t));
      }
    }
  }
  function band(o,c,r,x,y,z,w,h,axis='y',n=18){
    rope(o,c,r,Array.from({length:n+1},(_,i)=>{
      const s=w*sin(tau*i/n),l=h*cos(tau*i/n);
      return axis==='x'?[x,y+l,z+s]:axis==='z'?[x+s,y+l,z]:[x+s,y,z+l]
    }),6);
  }
  function plank(o,c,a,b,w,h){
    const d=o.data,direction=V(...b).sub(V(...a)).normalize();
    const A=V().crossVectors(direction,abs(direction.y)>.935?V(0,0,1):V(0,1,0)).normalize();
    const B=V().crossVectors(direction,A);
    const points=[a,b].flatMap(p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>V(...p).addScaledVector(A,w*s*.5).addScaledVector(B,h*t*.5).toArray()));
    for(const face of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[3,2,1,0],[4,5,6,7]]){
      const i=d.p.length/3;
      face.forEach((k,j)=>add(d,points[k],c,.84+.14*sin(k*1.82+j)));
      d.i.push(i,i+1,i+2,i,i+2,i+3);
    }
  }
  const group=part(scene),cart=part(group),wheels=[];
  // Raised timber bed, pinned side boards and a bronze-capped through axle.
  const wheelR=.726;
  rope(cart,heart,.077,[[-.991,wheelR,1.032],[.991,wheelR,1.032]],12);
  for(let i=0;i<9;i++){
    const x=(i-4)*.159;
    plank(cart,i%3?oak:larch,[x,.819,-.024],[x,.819,2.264],.156,.079);
  }
  for(let side of [-1,1]){
    const x=.709*side;
    plank(cart,heart,[side*.472,.746,2.275],[side*.472,.746,-.052],.116,.117);
    plank(cart,oak,[side*.472,.749,-.038],[side*.567,1.479,-2.282],.084,.099);
    for(let k=0;k<3;k++){
      const y=.927+k*.129;
      plank(cart,k%2?oak:heart,[x,y,-.026],[x,y,2.266],.048,.105);
    }
    for(let k=0;k<5;k++){
      const z=.05+k*.531;
      plank(cart,plum,[side*.749,.744,z],[side*.749,1.322,z],.064,.069);
      plank(cart,bronze,[side*.749,1.282,z],[side*.749,1.331,z],.068,.074);
      for(let j=0;j<3;j++)oval(cart,bronze,side*.785,.924+.13*j,z,.011,.016,.016,6);
    }
    plank(cart,larch,[x,1.284,-.036],[x,1.284,2.269],.074,.062);
    const wheel=part(group,side*.889,wheelR,1.032);wheels.push(wheel);
    // Felloes made of short lengths of wood, bound by an iron tyre.
    for(let i=0;i<16;i++){
      const a=i*PI/8,b=(i+1)*PI/8;
      const point=(r,t,x=0)=>[x,r*cos(t),r*sin(t)];
      plank(wheel,i%2?oak:larch,point(.659,a),point(.659,b),.084,.09);
      rope(wheel,i%4?oak:heart,[.034,.023,.021,.029],[point(.104,a),point(.196,a),point(.543,a),point(.635,a)],7);
      oval(wheel,bronze,side*.045,.66*cos(a),.66*sin(a),.012,.017,.017,6);
    }
    for(let j of [-1,0,1])band(wheel,iron,.019,j*.028,0,0,.707,.707,'x',40);
    rope(wheel,heart,[.081,.13,.126,.093,.002],[[-side*.088,0,0],[-side*.049,0,0],[side*.052,0,0],[side*.123,0,0],[side*.128,0,0]],14);
    band(wheel,bronze,.014,side*.081,0,0,.112,.112,'x');
    oval(wheel,bronze,side*.116,0,0,.021,.069,.069);
  }
  for(let i=0;i<3;i++)plank(cart,i%2?larch:oak,[-.709,.925+i*.13,2.233],[.709,.925+i*.13,2.233],.068,.11);
  for(let [z,y] of [[-.021,.924],[.323,.963],[-.343,.531]])plank(cart,oak,[-.69,y,z],[.69,y,z],.121,.061);
  for(let h of [-1,1])plank(cart,heart,[h*.465,.796,-.023],[h*.465,.522,-.339],.053,.057);
  // Irregular hemp grain sacks, gathered mouths and binding ropes.
  function sack(x,y,z,seed){
    const w=.226+.012*sin(seed),r=.376+.023*cos(seed),k=.061*sin(seed*4);
    x+=.008*sin(seed*1.31);z+=.024*cos(seed*7.13);y+=.008*sin(seed*.721);
    loft(cart,seed%3?linen:cordage,[
      [x,y-.173,z,.075,.197],[x,y-.142,z,w*.86,r*.92],[x,y-.017,z,w,r],
      [x,y+.089,z,w*.949,r*.958],[x,y+.152,z,w*.631,r*.717],[x+k,y+.188,z,.041,.045],[x+1.47*k,y+.252,z,.067,.064],[x+1.48*k,y+.258,z,.018,.021]
    ],16,2,false,(p,s,f,t,u)=>{
      const fold=.028*sin(t*9+u*6+seed)+.151*pow(u,3)*sin(t*5+seed);
      p[0]+=(p[0]-x)*fold;p[2]+=(p[2]-z)*fold;
      p[1]+=.011*sin(t*4+seed)*(.34+u);
      p[4]=.68+.24*sin(PI*u)+1.79*fold-.191*(u<.26?1:0);
      if(u>.56&&u<.77)p[4]*=.78;
    });
    band(cart,heart,.014,x+k,y+.19,z,.049,.059,'y',10);
    for(let h of [-1,1])rope(cart,oak,.005,[[x+h*.18,y-.126,z],[x+h*w,y-.02,z+.002],[x+h*w*.97,y+.088,z],[x+h*w*.74,y+.144,z],[x+k+h*.036,y+.182,z]],4);
    band(cart,cordage,.009,x,y+.056,z,w*.989,r*.978,'y',14);
    rope(cart,cordage,.006,[[x+k,y+.205,z],[x+k,y+.164,z+.16],[x+k+.016,y+.102,z+.289]]);
  }
  let stamp=0;
  for(let row=0;row<3;row++)for(let i=0;i<(row===2?2:3);i++)for(let j=0;j<2;j++){
    const x=(i-(row===2?.5:1))*.44,z=.925+.762*j+.077*(row%2);
    sack(x,1.025+.32*row,z,++stamp);
  }
  for(let z of [.799,1.832])for(let d of [0,.032]){
    rope(cart,d?oak:cordage,.017,[[-.721,.826,z+d],[-.743,1.303,z+d],[-.614,1.566,z+d],[-.392,1.782,z+d],[-.222,1.858,z+d],[.226,1.862,z+d],[.392,1.776,z+d],[.611,1.569,z+d],[.743,1.298,z+d],[.722,.826,z+d]],6);
  }
  for(let sign of [-1,1])rope(cart,cordage,.016,[[sign*.7,.802,2.265],[sign*.673,1.316,2.28],[sign*.328,1.603,2.037],[0,1.872,1.604],[-sign*.35,1.827,.86],[-sign*.682,1.331,.513]]);
  // Two lengths of spare tow rope looped against the tailboard.
  for(let j=0;j<5;j++)band(cart,j%2?cordage:straw,.012,-.429+.014*j,1.034,2.273+.009*j,.121,.237,'z',18);
  rope(cart,leather,.018,[[-.427,1.301,2.235],[-.427,1.266,2.319],[-.413,1.212,2.319],[-.412,1.193,2.236]],7);
  for(let h of [-1,1]){
    plank(cart,plum,[h*.649,.756,2.28],[h*.649,1.287,2.28],.07,.053);
    for(let j=0;j<3;j++)oval(cart,bronze,h*.649,.921+.133*j,2.314,.012,.012,.009,6);
  }
  // Seat, cloth wrap, straw travelling hat and hands holding the lines.
  const driver=part(group,-.236,1.054,.159);
  const robe=0x4d605d,skin=0xba7651;
  loft(driver,robe,[[0,-.081,0,.154,.132],[0,.128,0,.136,.101],[0,.313,-.026,.193,.128],[0,.404,-.057,.173,.107],[0,.462,-.086,.074,.068]],18,2);
  band(driver,plum,.027,0,.124,0,.141,.106);
  band(driver,team,.026,0,.427,-.065,.107,.091);
  oval(driver,skin,0,.555,-.087,.092,.129,.096,14);
  oval(driver,ink,0,.579,-.041,.097,.114,.079,14);
  oval(driver,skin,0,.547,-.179,.018,.029,.016);
  oval(driver,ink,0,.504,-.171,.039,.009,.011);
  for(let h of [-1,1]){
    oval(driver,ink,h*.036,.572,-.175,.018,.004,.006);
    rope(driver,cordage,.004,[[h*.163,.621,-.067],[h*.065,.451,-.133],[0,.449,-.158]]);
    rope(driver,robe,[.084,.091,.071,.048],[[h*.158,.359,-.044],[h*.244,.191,-.113],[h*.146,.178,-.222],[h*.093,.221,-.349]],10);
    oval(driver,skin,h*.089,.222,-.349,.049,.043,.052);
    rope(driver,0x383238,[.096,.102,.081,.054],[[h*.092,0,0],[h*.123,-.046,-.297],[h*.131,-.091,-.391],[h*.137,-.433,-.424]],10);
    oval(driver,ink,h*.136,-.445,-.452,.063,.046,.123);
    for(let i=0;i<4;i++)band(driver,cordage,.009,h*.134,-.193-.045*i,-.404,.071-.004*i,.075-.004*i,'y',10);
  }
  loft(driver,straw,[[0,.603,-.072,.017,.02],[0,.591,-.072,.281,.284],[0,.614,-.072,.276,.278],[0,.731,-.072,.07,.067],[0,.748,-.072,.012,.011]],32,1,false,(p,s,f,t,u)=>{p[4]=.83+.097*cos(16*t)-.15*(u<.3?1:0)});
  for(let i=0;i<5;i++)band(driver,cordage,.005,0,.618+i*.024,-.072,.272-i*.043,.272-i*.043,'y',26);
  oval(driver,heart,0,.748,-.072,.036,.022,.038);
  // Team pennant, cut in two tails and woven around a grain-ear motif.
  const pole=part(group,.65,1.234,1.287);
  rope(pole,heart,.023,[[0,-.414,0],[0,1.751,0]],8);
  oval(pole,bronze,0,1.74,0,.039,.05,.039);
  rope(pole,bronze,[.036,.008],[[0,1.75,0],[0,1.895,0]]);
  const flagG=new T.PlaneGeometry(1,1,22,16),dye=[];
  for(let j=0;j<=16;j++)for(let i=0;i<=22;i++){
    const border=i<2||i>20||j===0||j===16;
    const stalk=i===9&&j>2&&j<14,grain=abs(i-9)<=4&&j>1&&j<12&&((j+abs(i-9))%4<2);
    const color=new T.Color(border?bronze:stalk||grain?straw:team);
    dye.push(color.r,color.g,color.b);
  }
  flagG.setAttribute('color',new T.Float32BufferAttribute(dye,3));
  const pennant=new T.Mesh(flagG,material);pennant.frustumCulled=false;pennant.castShadow=true;pole.add(pennant);
  // The ox's brisket, withers and loin change profile independently. The
  // dewlap hangs below the yoke, leaving the front legs space to extend.
  const ox=part(group),head=part(ox,0,1.279,-2.162),tail=part(ox,0,1.342,-.686),legs=[];
  loft(ox,coat,[
    [0,1.211,-2.597,.061,.112],[0,1.252,-2.429,.197,.223],[0,1.209,-2.226,.245,.334],
    [0,1.155,-2.081,.323,.412],[0,1.139,-1.911,.357,.443],[0,1.094,-1.717,.38,.427],
    [0,1.038,-1.467,.417,.432],[0,1.053,-1.224,.391,.402],[0,1.093,-1.027,.338,.387],
    [0,1.117,-.866,.361,.359],[0,1.121,-.711,.263,.252],[0,1.101,-.638,.004,.012]
  ],32,3,true,(p,s,f,t,u)=>{
    const belly=sat(f*1.93-1),croup=sat((u-.56)*2.9);
    p[0]*=1+.032*cos(4*t+.7)+.021*sin(t*5+u*8);
    p[1]-=.034*croup*pow(abs(f),14);
    p[4]=(.92-.25*f+.098*sin(t*5+u*4))*(.68+.33*sin(PI*u));
    if(belly>.63+.18*sin(11*u))p[3]=0x90603c;
  });
  loft(ox,hide,[[0,.653,-2.164,.014,.03],[0,.729,-2.099,.072,.166],[0,.843,-2.139,.137,.222],[0,1.022,-2.211,.153,.249],[0,1.194,-2.247,.163,.29]],18,3,false,
    (p,a,f,t,u)=>{p[0]*=.89+.105*cos(t*8+u*4);p[4]=.81+.19*sin(t*7)});
  loft(head,hide,[
    [0,-.39,-.693,.013,.018],[0,-.365,-.69,.102,.11],[0,-.291,-.65,.139,.172],
    [0,-.179,-.568,.132,.186],[0,-.071,-.442,.147,.236],[0,.045,-.38,.199,.254],
    [0,.173,-.367,.22,.199],[0,.256,-.356,.199,.183],[0,.307,-.332,.126,.128],[0,.334,-.329,.005,.011]
  ],30,4,false,(p,a,f,t,u)=>{
    if(f<-.21&&abs(a+.074*sin(u*22))<.13+.21*sin(u*3.4)**2&&u>.286)p[3]=pale;
    if(u<.281)p[3]=0x59443b;
    p[4]=.87+.102*sin(t*4)+.12*u;
  });
  oval(head,0x372627,0,-.258,-.761,.156,.101,.094,16);
  for(let h of [-1,1]){
    oval(head,ink,h*.083,-.241,-.833,.032,.021,.022);
    rope(head,ink,[.002,.004,.004,.001],[[0,-.337,-.82],[h*.081,-.334,-.801],[h*.122,-.321,-.738],[h*.134,-.268,-.619]]);
    oval(head,0x29171a,h*.182,.124,-.468,.044,.036,.058,12);
    oval(head,0x100e10,h*.208,.118,-.486,.022,.022,.042);
    oval(head,linen,h*.225,.128,-.494,.004,.005,.006,6);
    rope(head,coat,[.005,.019,.016,.001],[[h*.158,.133,-.551],[h*.191,.159,-.511],[h*.216,.158,-.46],[h*.213,.148,-.431]]);
    rope(head,hide,[.048,.083,.066,.005],[[h*.171,.171,-.266],[h*.291,.184,-.191],[h*.385,.144,-.159],[h*.468,.091,-.152]],9);
    rope(head,0x976259,[.009,.042,.016,.004],[[h*.218,.179,-.243],[h*.303,.161,-.257],[h*.374,.134,-.218],[h*.431,.103,-.19]],8);
    // Crescent horns with dark polished tips.
    const horn=[[h*.138,.19,-.337],[h*.238,.232,-.328],[h*.344,.254,-.336],[h*.431,.303,-.369],[h*.503,.381,-.437],[h*.532,.464,-.489]];
    rope(head,pale,[.068,.066,.056,.046,.029,.013],horn,12);
    rope(head,ink,[.029,.021,.002],[horn[4],horn[5],[h*.556,.553,-.55]],10);
    for(let i=0;i<5;i++)band(head,0xa58059,.004,h*(.224+i*.018),.233+.003*i,-.331,.067-.0015*i,.068-.0015*i,'x',12);
    rope(head,leather,.017,[[h*.173,.251,-.293],[h*.214,.088,-.378],[h*.165,-.047,-.508],[h*.137,-.153,-.623]]);
    oval(head,bronze,h*.207,.072,-.411,.022,.036,.039);
    oval(head,bronze,h*.146,-.161,-.638,.017,.028,.029);
  }
  band(head,leather,.018,0,-.146,-.549,.148,.185);
  band(head,bronze,.009,0,-.127,-.536,.149,.191);
  band(head,bronze,.008,0,-.308,-.859,.044,.048,'z');
  rope(tail,hide,[.048,.028,.018,.018],[[0,0,0],[0,-.241,.081],[0,-.517,.065],[0,-.793,.069]],9);
  for(let k=0;k<11;k++){
    const a=k*tau/11;
    rope(tail,ink,[.017,.017,.002],[[.006*sin(a),-.668,.072],[.023*sin(a),-.804,.078+.025*cos(a)],[.044*sin(a),-1.084+.08*cos(4*a),.126+.044*cos(a)]],5);
  }
  // Crossbar sits just ahead of the hump. Bent leather breeching takes the load.
  plank(cart,heart,[-.646,1.509,-2.249],[.646,1.509,-2.249],.134,.131);
  plank(cart,oak,[-.604,1.581,-2.249],[.604,1.581,-2.249],.103,.038);
  for(let h of [-1,1]){
    for(let j=0;j<6;j++){
      const x=h*(.514+.018*j);
      rope(cart,j%2?cordage:straw,.011,[[x,1.399,-2.305],[x,1.598,-2.306],[x,1.604,-2.197],[x,1.395,-2.183],[x,1.399,-2.305]],5);
    }
    band(cart,bronze,.007,h*.421,1.631,-2.24,.03,.042,'z',14);
    rope(cart,leather,.034,[[h*.244,1.532,-2.25],[h*.289,1.259,-2.297],[h*.262,1.023,-2.32],[h*.124,.911,-2.32],[0,.884,-2.309]],9);
    rope(cart,cordage,.018,[[h*.211,1.481,-2.29],[h*.254,1.242,-2.338],[h*.221,1.036,-2.36],[h*.088,.946,-2.357],[0,.923,-2.35]]);
    rope(cart,leather,.031,[[h*.446,1.128,-.839],[h*.301,1.237,-.714],[h*.132,1.231,-.626],[0,1.213,-.601]],8);
    oval(cart,bronze,h*.427,1.128,-.861,.015,.036,.036,8);
    for(let j=0;j<3;j++)oval(cart,bronze,h*.288,1.27-.103*j,-2.326,.016,.021,.019,7);
    rope(cart,leather,.018,[[h*.499,.882,-.446],[h*.439,1.137,-.84],[h*.379,1.174,-1.23],[h*.525,1.366,-1.901]]);
  }
  oval(cart,bronze,0,.853,-2.329,.053,.061,.049);
  band(cart,heart,.007,0,.824,-2.329,.053,.053);
  const lines=[-1,1].map(h=>{
    const g=new T.PlaneGeometry(1,1,1,18);
    const line=new T.Mesh(g,new T.MeshStandardMaterial({color:0x49281b,side:T.DoubleSide}));
    line.frustumCulled=false;group.add(line);return {g,h};
  });
  for(const front of [true,false])for(const h of [-1,1]){
    const upper=part(group,h*.212,1.065,front?-1.951:-.997);
    const a=front?.498:.525,b=front?.455:.447;
    const shin=part(upper,0,-a),foot=part(shin,0,-b);
    legs.push({front,h,upper,shin,foot,a,b});
    const rows=front?[
      [0,-a-.048,0,.039,.037],[0,-a,.004,.069,.079],[0,-.409,.022,.061,.082],
      [0,-.244,.058,.099,.124],[0,-.083,.039,.108,.151],[0,.069,.006,.145,.194],
      [0,.243,-.012,.103,.138],[0,.327,-.014,.017,.027]
    ]:[
      [0,-a-.037,0,.036,.04],[0,-a,.016,.068,.088],[0,-.366,-.038,.086,.12],
      [0,-.248,-.119,.124,.166],[0,-.077,-.093,.155,.221],[0,.068,-.059,.158,.214],
      [0,.236,-.017,.106,.187],[0,.293,0,.015,.039]
    ];
    loft(upper,coat,rows,16,2,false,(p,s,f,t,u)=>{p[4]=.48+.35*u+.11*abs(s);p[0]*=1+.065*cos(5*t+u*2)});
    loft(shin,hide,[[0,-b-.018,-.008,.036,.046],[0,-b+.027,.002,.05,.063],[0,-b+.126,0,.034,.044],[0,-.119,.009,.046,.07],[0,-.013,0,.062,.078],[0,.038,0,.053,.058]],14,2,false,
      (p,s,f,t,u)=>{if(u<.47+.041*cos(4*t))p[3]=pale});
    oval(foot,pale,0,-.028,-.024,.06,.063,.074);
    for(let k of [-1,1])loft(foot,ink,[[k*.033,-.12,-.049,.031,.086],[k*.032,-.098,-.049,.032,.087],[k*.028,-.042,-.028,.029,.064]],9,1);
  }
  for(const b of bones){
    const {p,i,c}=b.data;delete b.data;
    if(!i.length)continue;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(i);g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);mesh.castShadow=mesh.receiveShadow=true;b.add(mesh);
  }
  function pose(t=0,travel=0,speed=0,slope=0,bank=0){
    const gait=sat(abs(speed)/.87),turns=travel/1.956,phase=turns*tau,bob=.015*sin(phase*2)*gait;
    for(const wheel of wheels)wheel.rotation.x=-travel/wheelR;
    ox.position.y=bob+.006*sin(1.91*t);
    head.rotation.set(-.011+.054*sin(phase*2-.48)*gait+.024*cos(2.08*t)-.13*slope,.066*sin(t*1.45),.036*sin(t*1.379)-.12*bank);
    tail.rotation.set(-.083+.059*cos(2.5*t),0,.139*sin(3*t)+.054*cos(5*t));
    for(const {front,h,upper,shin,foot,a,b} of legs){
      const raw=turns+(h>0?.5:0)+(front?0:.735);
      const u=raw-Math.floor(raw),q=sat((u-.47)/.53),arch=sin(PI*q);
      const step=(u<.47?u/.47-.5:.5-q*q*(3-2*q)+q*(1-q)*(1-2*q))*.918*gait;
      const ground=.12+.153*gait*arch*arch,bend=-.43*arch*arch*gait;
      const z0=front?-1.949:-.946,heelZ=z0+step+(front?-.078:.052)+.12*sin(bend)+.016*h;
      const rise=ground+.12*(cos(bend)-1)-.049*sin(bend);
      let hipZ=z0+.36*step;
      const span=sqrt(max(.001,(a+b-.002)**2-max(0,1.014-rise)**2));
      hipZ=heelZ+max(-span,min(span,hipZ-heelZ));
      const dz=hipZ-heelZ,dy=min((front?1.064:1.052)+bob-rise,sqrt((a+b-.002)**2-dz*dz));
      upper.position.set(h*.212,dy+rise,hipZ);
      const len=sqrt(dz*dz+dy*dy);
      const angle=atan2(dz,dy)+(front?1:-1)*acos(max(-1,min(1,(len*len+a*a-b*b)/(2*a*len))));
      upper.rotation.x=angle;
      const absolute=atan2(dz-a*sin(angle),dy-a*cos(angle));
      shin.rotation.x=absolute-angle;foot.rotation.x=bend-absolute;
    }
    driver.rotation.set(.012*sin(2*t)+.026*gait*sin(travel*6)-.43*slope,0,.017*sin(phase)*gait-.42*bank);
    for(const {g,h} of lines){
      const start=V(.146*h,-.165,-.64).applyQuaternion(head.quaternion).add(head.position).add(ox.position);
      const end=V(.089*h,.222,-.349).applyQuaternion(driver.quaternion).add(driver.position);
      const pos=g.attributes.position;
      for(let i=0;i<=18;i++){
        // Lead the leather lines through two brass guides over the yoke.
        let x,y,z;
        if(i<=5){
          const k=i/5;
          x=start.x*(1-k)+.421*h*k+h*.061*sin(PI*k);
          y=start.y*(1-k)+1.631*k-.083*sin(PI*k);z=start.z*(1-k)-2.24*k;
        }else{
          const k=(i-5)/13;
          x=.421*h*(1-k)+end.x*k+h*(.301+h*.164)*sin(PI*k);
          y=1.631*(1-k)+end.y*k-.127*sin(PI*k);
          z=-2.24*(1-k)+end.z*k;
        }
        pos.setXYZ(2*i,x,y,z);pos.setXYZ(2*i+1,x,y+.017,z);
      }
      pos.needsUpdate=true;g.computeVertexNormals();
    }
    const attr=flagG.attributes.position;
    for(let j=0;j<=16;j++)for(let i=0;i<=22;i++){
      const x=i/22,y=j/16;
      const cloth=x*(.798-.18*pow(x,3)*(1-abs(2*y-1)));
      attr.setXYZ(i+23*j,-.598*cloth+(.081+.03*gait)*x*sin(x*9-t*5+y*.74),1.633-y*.622-.127*x*x+.034*x*sin(x*7-t*3),cloth*.814);
    }
    attr.needsUpdate=true;flagG.computeVertexNormals();
  }
  pose();
  return {group,pose};
}

const freightRoads=[
 {from:3,to:1,stops:[[-174,83],[-223,120],[-242,272],[-298,278],[-298,265]],name:'Rice for Xinye'},
 {from:4,to:0,stops:[[239,-188],[210,-166],[64,-166],[68,-42],[52,-18],[36,-4],[21,3],[0,1]],name:'The eastern granary'},
 {from:5,to:0,stops:[[-229,-229],[-177,-194],[-142,-103],[-113,-8],[-51,3],[-22,10],[0,11]],name:'Millet for the court'}
];
// Freight crosses the world even when Lü Bu has no commission. One wagon
// becomes the player's charge when he accepts a village's escort job.
let followCart=false;
const hasCargo=()=>quest?.type==='escort';
const convoy=()=>hasCargo()?freightRoads[quest.from-3]:null;
function cargoPoint(route,s){
 for(let b of route.legs)if(s<=b.end){
 let k=clamp((s-b.at)/b.len);
 return {x:b.x+k*b.dx,z:b.z+k*b.dz,yaw:b.yaw}
 }
 let b=route.legs.at(-1);return {x:b.x+b.dx,z:b.z+b.dz,yaw:b.yaw}
}
function setFreight(route,pos,sign,snap=false){
 let at=cargoPoint(route,pos),tail=cargoPoint(route,max(0,pos-2.6)),front=cargoPoint(route,pos+2.6);
 let yaw=atan2(tail.x-front.x,tail.z-front.z)+(sign<0?PI:0);
 if(!snap&&route.yaw!=null)yaw=route.yaw+angle(yaw-route.yaw)*min(1,dt*8);
 route.x=at.x;route.z=at.z;route.y=ground(at.x,at.z);route.yaw=yaw;route.pos=pos
}
function prepareFreight(){
 for(let r of freightRoads){
 r.legs=[];r.length=0;r.travel=0;r.speed=0;
 for(let i=1;i<r.stops.length;i++){
 let [x,z]=r.stops[i-1],[a,b]=r.stops[i],dx=a-x,dz=b-z,len=hypot(dx,dz);
 r.legs.push({x,z,dx,dz,len,at:r.length,end:r.length+len,yaw:atan2(-dx,-dz)});r.length+=len
 }
 r.cart=createWagon(T,scene,teams[sites[r.from].side].color);
 r.clock=r.length*(.51+.06*(r.from-3));r.hold=0;
 setFreight(r,r===convoy()?quest.progress:r.clock,1,true)
 }
}
function drawCarts(){
 for(let r of freightRoads){
 const g=r.cart.group;
 g.visible=dist(P,r)<143;
 if(!g.visible)continue;
 let sn=sin(r.yaw),cs=cos(r.yaw),h=(x,z)=>ground(r.x+cs*x+sn*z,r.z-sn*x+cs*z);
 let slope=atan2(h(0,-1.9)-h(0,1.1),3),bank=atan2(h(.84,.8)-h(-.84,.8),1.68);
 g.position.set(r.x,h(0,1.1)+sin(slope)*1.1+.025,r.z);g.rotation.set(slope,r.yaw,bank,'YXZ');
 r.cart.pose(t,r.travel,r.speed,slope,bank)
 }
}
function wagonSpace(o,radius){
 for(let r of freightRoads){
 if(abs(o.x-r.x)>6||abs(o.z-r.z)>6)continue;
 let sn=sin(r.yaw),cs=cos(r.yaw),axial=clamp((o.x-r.x)*sn+(o.z-r.z)*cs,-2.44,1.53);
 keepApart(o,{x:r.x+axial*sn,z:r.z+axial*cs},radius+(axial<-.6?.62:1.03))
 }
}
function hireCart(r){
 if(quest||battle)return;
 freeCampaign();quest={type:'escort',from:r.from,to:r.to,title:r.name,progress:0,cleared:false,pay:330};
 setFreight(r,0,1,true);r.speed=0;waypoint=sites[r.to];followCart=false;
 closePanel();save();note('Join the gold marker  ·  C to match pace',3)
}
function escortKey(){
 let r=convoy();
 if(!r||battle)return;
 if(dist(P,r)>18)return note('Ride within 18 m of the cart');
 followCart=!followCart;if(followCart)quest.engaged=true;note(followCart?'Matching pace  ·  Move to take the reins':'Free movement')
}
function cartGuide(){
 let r=convoy();if(!followCart)return null;
 if(!r||battle||P.dodge||P.attack||P.bow||lockTarget||dist(P,r)>24||keys.KeyW||keys.KeyA||keys.KeyS||keys.KeyD||keys.ShiftLeft||keys.ShiftRight){
 followCart=false;return null
 }
 let target=cargoPoint(r,r.pos-5.2);
 if(r.pos<5.2){target.x+=sin(r.yaw)*(5.2-r.pos);target.z+=cos(r.yaw)*(5.2-r.pos)}
 let l=dist(P,target),heading=l>.52?atan2(P.x-target.x,P.z-target.z):r.yaw;
 let yawDiff=angle(heading-P.yaw);
 return {speed:min(P.mounted?7.8:4.25,max(0,l*2.9))*max(0,cos(yawDiff)),heading}
}
function freight(){
 let active=convoy();
 for(let r of freightRoads){
 if(active!==r){
 r.speed=r.hold>t?0:1.75;
 let sign=r.clock>r.length?-1:1,step=r.speed*dt;
 r.clock=(r.clock+step)%(r.length*2);r.travel+=step;
 if((r.clock>r.length?-1:1)!==sign)r.hold=t+4;
 setFreight(r,r.clock>r.length?2*r.length-r.clock:r.clock,sign);continue
 }
 let d=dist(P,r);
 if(d<13)quest.engaged=true;
 r.speed=d<24&&quest.engaged?3.25:0;
 let advance=min(r.speed*dt,r.length-quest.progress);
 quest.progress+=advance;r.travel+=advance;setFreight(r,quest.progress,1);
 if(!quest.cleared&&r.pos>=r.length*.46){
 followCart=false;save();r.speed=0;
 startFight('Escort',{x:r.x,z:r.z,yaw:r.yaw,name:r.name,cart:true});return
 }
 if(r.pos>=r.length&&d<19){
 let amount=Math.round(quest.pay*(ally('Diao Chan')?1.25:1));
 P.gold+=amount;P.renown+=38;P.rations+=4;P.xp+=82;
 if(!visited.includes(r.to))visited.push(r.to);
 r.clock=r.length+.01;r.hold=t+18;r.speed=0;
 done[r.from]=(done[r.from]||0)+1;
 quest=null;followCart=false;waypoint=sites[r.to];checkLevel();save();sfx('coin');
 note('Delivered  ·  +'+amount+' coin  ·  +4 grain  ·  +38 renown',4)
 }
 }
}
function drawFreight(g,w,h){
 let r=convoy();if(!r||battle&&battle.type!=='Escort')return;
 let point=V(r.x,r.y+3.55,r.z).project(camera);
 if(point.z>1||point.z<0||abs(point.x)>1||abs(point.y)>1)return;
 let x=(point.x+1)*w*.5,y=(1-point.y)*h*.5;
 if(y<.165*h)return;
 mark(g,x,y,7,'#ffe19a');g.font='bold 14px Georgia';g.shadowBlur=5;g.shadowColor='#160b02';g.fillStyle='#ffe9ab';
 g.fillText(Math.round(dist(P,r))+' m',x,y-17);g.shadowBlur=0
}
function freightHUD(){
 let r=convoy(),d=dist(P,r);
 let status=!quest.engaged&&d>18?'Approach the cart · '+Math.ceil(d)+' m':d>=24?'Cart waiting · '+Math.ceil(d)+' m':followCart?'Matching pace':d<=18?'C to match pace':'Stay within 24 m';
 return [r.name,'Guard the cart to '+sites[r.to].name,Math.ceil(r.length-r.pos)+' m left &nbsp; · &nbsp; '+status]
}

// The strategic clock pauses during battles and active caravan duty. Each
// decision (ride out, hold the gate, trust the watch) stays available after reload.
const frontier={
 clock:0,posts:[null,null,null],march:null,track:false,journal:[]
};
const counterRoutes=[
 [[222,125],[55,125],[0,104],[0,18]],
 [[-191,96],[-223,120],[-242,272],[-282,277],[-298,286]],
 [[42,314],[80,303],[226,303],[345,257]]
].map(path=>{
 let r={legs:[],length:0};
 for(let i=1;i<path.length;i++){
  let [x,z]=path[i-1],[a,b]=path[i],dx=a-x,dz=b-z,len=hypot(dx,dz);
  r.legs.push({x,z,dx,dz,len,at:r.length,end:r.length+len,yaw:atan2(-dx,-dz)});
  r.length+=len
 }
 return r
});
let front=[],expedition=null;
function watchAt(s){
 if(!s||s.kind!=='city'||s.side)return null;
 return frontier.posts[s.id]??={guards:4,rampart:0,ready:frontier.clock+3.5+s.id*.48}
}
const beset=s=>frontier.march?.id===s?.id&&!!s&&!!frontier.march;
const hasRealm=()=>sites.slice(0,3).some(s=>!s.side);
function dispatch(msg,roar=true,ago=0){
 frontier.journal.unshift({day:day+1+floor((hour-ago)/24),text:msg});
 frontier.journal.length=min(5,frontier.journal.length);
 note(msg,5);if(roar)sfx('horn')
}
function distanceToGate(){
 let m=frontier.march;if(!m)return '';
 return max(0,(m.fall||m.arrival)-frontier.clock).toFixed(1)+' h '+(m.fall?'to defend':'until arrival')
}
function outnumbered(g){return g.guards+(g.rampart?4:0)<12}
function prepareCounter(){
 const m=frontier.march;front=[];expedition=null;
 if(!m||!sites[m.id]||sites[m.id].side){frontier.march=null;frontier.track=false;return}
 let s=sites[m.id];
 expedition={...cargoPoint(counterRoutes[m.id],0),name:teams[s.original].name+' column',patrol:true,counter:m.id};
 for(let j=0;j<15;j++){
  const p=unit(expedition.x,expedition.z,1,j===1?3:j%3?1:0,teams[s.original].color);
  p.advancing=true;front.push(p)
 }
 moveColumn(true)
}
function moveColumn(snap=false){
 let m=frontier.march;
 if(!m||!expedition)return;
 const r=counterRoutes[m.id],a=clamp((frontier.clock-m.depart)/(m.arrival-m.depart));
 Object.assign(expedition,cargoPoint(r,r.length*a));expedition.y=ground(expedition.x,expedition.z);
 if(!snap&&dist(P,expedition)>140)return;
 let j=0;
 for(let u of front){
  let row=floor(j/3),offset=(j%3-1)*1.48,tail=row*1.83;
  let p=cargoPoint(r,max(0,r.length*a-tail));
  let extra=max(0,tail-r.length*a);
  let x=p.x+offset*cos(p.yaw)+sin(p.yaw)*extra,z=p.z-offset*sin(p.yaw)+cos(p.yaw)*extra;
  if(snap||dist(u,p)>22){u.x=x;u.z=z;u.yaw=p.yaw;collide(u,.39)}
  else marching(u,x,z,2.68);
  if(m.fall)u.yaw+=angle(atan2(u.x-sites[m.id].x,u.z-sites[m.id].z)-u.yaw)*min(1,dt*3.7);
  equineSpace(u,.42);wagonSpace(u,.4);collide(u,.4);j++
 }
}
function settleFront(s,held){
 let g=frontier.posts[s.id];
 if(held&&g)g.ready=frontier.clock+19.5;
 if(!held)frontier.posts[s.id]=null;
 if(beset(s)){frontier.march=null;frontier.track=false;front=[];expedition=null}
}
function advanceFront(hours){
 if(battle||hasCargo())return;
 const end=frontier.clock+hours;
 let changed=false,last='';
 function report(text){changed=true;last=text;dispatch(text,false,end-frontier.clock)}
 // Resolve each event at its original deadline. A single long rest must give
 // the same result as riding continuously for the same number of hours.
 for(;;){
  let m=frontier.march;
  if(!m){
   let next=null;
   for(let s of sites.slice(0,3)){
    let g=watchAt(s);
    if(g&&g.ready<=end&&(!next||g.ready<watchAt(next).ready))next=s
   }
   if(!next)break;
   let depart=max(frontier.clock,watchAt(next).ready);
   frontier.clock=depart;
   frontier.march={id:next.id,depart,arrival:depart+counterRoutes[next.id].length*.011,fall:0};
   prepareCounter();
   report(teams[next.original].lord+' marches on '+next.name+'  ·  N for orders');
   continue
  }
  let s=sites[m.id],g=watchAt(s);
  if(!g){settleFront(s,false);continue}
  if((m.fall||m.arrival)>end)break;
  if(!m.fall){
   frontier.clock=m.arrival;m.fall=m.arrival+5.5;moveColumn(true);
   report(s.name+' is under siege  ·  N for orders');continue
  }
  frontier.clock=m.fall;
  let held=!outnumbered(g);
  if(held){g.guards-=4;P.renown+=8;report(s.name+' held  ·  Four guards fell')}
  else{setLord(s,s.original);report(teams[s.original].lord+' retook '+s.name)}
  settleFront(s,held)
 }
 frontier.clock=end;
 if(frontier.march)moveColumn(hours>.01);
 if(changed){sfx('horn');save()}
 return last
}
function travelLabel(s){
 let cost=travelCost(s),duration=cost*.7;
 return cost+' grain · '+duration.toFixed(1)+' h'
}
function travelWarning(s){
 if(!beset(s)||hasCargo())return '';
 let m=frontier.march,h=(m.fall||m.arrival+5.5)-frontier.clock;
 return travelCost(s)*.7>=h&&outnumbered(watchAt(s))?desc('Your watch will fall before you arrive.'):''
}
function restWarning(){
 if(!hasRealm()||hasCargo())return '';
 let m=frontier.march;
 if(m){
  let s=sites[m.id],g=watchAt(s),left=(m.fall||m.arrival+5.5)-frontier.clock;
  if(g&&outnumbered(g))return desc(s.name+' will fall in '+left.toFixed(1)+' h without you. Resting advances the siege.')
 }
 return desc('Rivals march while you rest. A city with too few guards can fall overnight.')
}
function battleOnFront(){
 const m=frontier.march;
 if(!m||!expedition||battle||hasCargo()||m.fall||dist(P,expedition)>19)return false;
 save();startFight('Intercept',expedition,sites[m.id].original);
 return true
}
function completeFront(b,win){
 let s=b.site,m=frontier.march;
 if(b.siege&&win){
  let g=watchAt(s);
  g.ready=frontier.clock+3.5;
  dispatch('Raise a garrison at '+s.name,false);
  return ' Press N to inspect your garrison. Former rulers can send a column to reclaim a city.'
 }
 if(b.type==='Intercept'&&m){
  let town=sites[m.id];
  if(win){
   settleFront(town,true);dispatch(town.name+' relieved in the field',false);
   P.gold+=65;b.bounty=65;
   return ' The column scattered before reaching '+town.name+'. The city paid an extra 65 coin.'
  }
  m.arrival=frontier.clock;m.fall=frontier.clock+5.5;moveColumn(true);
  return ' The column reached '+town.name+'. You can still hold the gate.'
 }
 if(b.defend&&b.homeGuard){
  if(!win){settleFront(s,false);return ''}
  const g=watchAt(s);
  if(!g)return '';
  let losses=min(g.guards,Math.ceil((b.guardLost||0)*.42));g.guards-=losses;
  if(beset(s)){settleFront(s,true);dispatch('Siege lifted at '+s.name,false)}
  return ' '+s.name+' stands. '+losses+' of the watch fell. '+g.guards+' remain on duty.'
 }
 return ''
}
const frontTarget=()=>frontier.track&&!hasCargo()&&frontier.march?(frontier.march.fall?sites[frontier.march.id]:expedition):null;
function manageGuards(s){
 let g=watchAt(s),tough=g.rampart;
 return desc(g.guards+' sentries · '+(tough?'Reinforced gate':'Timber gate')+' · '+(outnumbered(g)?'Needs support':'Can hold alone'))+
 pay('Hire 4 guards',64,()=>g.guards+=4,g.guards<16)+
 (tough?'':pay('Reinforce gate',120,()=>g.rampart=1))+
 desc('Guards join your defense. To hold without you, post '+(tough?8:12)+' or more. Four will be lost if they fight alone.')
}
function dispatchText(j){
 let el=document.createElement('span');el.textContent='Day '+Number(j.day)+' · '+String(j.text);
 return el.innerHTML
}
function showRealm(){
 let m=frontier.march,s=m&&sites[m.id],active=s&&!hasCargo(),local=place?.kind==='city'&&!place.side;
 let list=sites.slice(0,3).map(o=>{
  let g=watchAt(o);if(!g)return head(o.name)+desc(teams[o.side].lord+' · '+teams[o.side].name);
  return head(o.name+(beset(o)?' · Threatened':''))+desc(g.guards+' guards · '+(outnumbered(g)?'Needs support':'Can hold alone'))+
   btn('Manage '+o.name,()=>{openSite=o;menu('settlement')},'Garrison',local&&place===o)+
   btn('Ride to '+o.name,()=>travel(o),travelLabel(o),!hasCargo()&&place!==o&&P.rations>=travelCost(o)&&visited.includes(o.id))+travelWarning(o)
 }).join('');
 let warnings=(hasCargo()?desc('Finish or abandon your escort before responding to a siege.'):'')+head(m?teams[s.original].lord+' · '+s.name:'The frontier');
 warnings+=m?desc((m.fall?'Siege at the south gate. ': 'A column of 32 is marching on '+s.name+'. ')+distanceToGate()+'.')+
 btn(frontier.track?'Stop tracking':'Track the column',()=>{frontier.track=!frontier.track;save();closePanel()},'Compass',active,'primary')+
 (beset(place)?btn('Defend '+s.name,()=>{openSite=s;sortie('Defense')},'At the gate',active):''):
 desc(hasRealm()?'Scouts are watching the roads. You will hear a horn when a rival army approaches.':'Take a city to build a garrison. Former rulers may try to take it back.');
 warnings+=desc('Use E within 19 m of a marching column to intercept. You can also ride to the city and defend the gate. A reinforced gate counts as four extra guards. The campaign clock pauses during battle and escort duty.')+
 head('Dispatches')+desc(frontier.journal.length?frontier.journal.map(dispatchText).join('<br>'):'No reports yet.');
 return headingBox(titles[rank()]+' · Day '+(day+1),'Council of war')+purse()+cols(list,warnings)+btn('Return to the field',closePanel,'N')
}
function warChart(g){
 let m=frontier.march;if(!m||!expedition)return;
 let s=sites[m.id],r=counterRoutes[m.id];
 g.save();g.setLineDash([9,6]);
 for(let q of r.legs)line(g,q.x,q.z,q.x+q.dx,q.z+q.dz,'#9b3018',4.5);
 g.restore();
 circle(g,s.x,s.z,36,null,'#9b3018',5);
 mark(g,expedition.x,expedition.z,12,'#ff4b34')
}

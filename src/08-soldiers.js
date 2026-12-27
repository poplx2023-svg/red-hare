// Soldiers share articulated components and a lacquer, silk and lamellar texture atlas.
function createArmy(T, scene, capacity = 128) {
  const { PI, sin, cos, hypot, min, max, sqrt } = Math, tau = PI * 2;
  const V = (x=0,y=0,z=0)=>new T.Vector3(x,y,z), M = ()=>new T.Matrix4();
  const clamp = v=>min(1,max(0,v)), smooth = v=>(v=clamp(v),v*v*(3-2*v));
  const iron=0x48515a, steel=0x83909c, ink=0x241f21, jade=0x294949, gold=0xe0ac59, brass=0xae7240,
    edge=0xffda84, leather=0x563327, lining=0x47211d, wood=0x7d4330, silk=0xffffff, skin=0xbf805e;
  const glyphs = ['呂','魏','蜀','吳','賊'];
  const faction = c=>c===0x315486?1:c===0x227568?2:c===0xcd782d?3:c===0x733d74?4:0;
  let atlas,relief;
  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width=canvas.height=1024;
    const c=canvas.getContext('2d');
    const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h)};
    const line=(p,f,w=2,fill=false)=>{
      c.beginPath();
      for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      if(fill){c.fillStyle=f;c.fill()}
      else{c.strokeStyle=f;c.lineWidth=w;c.stroke()}
    };
    const dot=(x,y,r,f)=>{c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=f;c.fill()};
    const gilt='#ffe69f';
    let seed=718;
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const stain=(x,y,rx,ry,clr)=>{
      c.save();c.translate(x,y);c.scale(rx,ry);
      let field=c.createRadialGradient(0,0,0,0,0,1);
      field.addColorStop(0,clr);field.addColorStop(1,'rgba(0,0,0,0)');
      box(-1,-1,2,2,field);c.restore();
    };
    box(0,0,1024,1024,'white');
    // Lamellae, tied horizontally and vertically with leather cord.
    box(0,0,512,256,'#35302e');
    for (let j=0;j<8;j++)for(let i=0;i<24;i++){
      let x=i*512/24,y=j*32;
      const g=c.createLinearGradient(x,y,x+20,y+3);
      for(const [l,f] of [[0,'#716b66'],[.09,'#fffbeb'],[.18,'#c8cac7'],[.55,'#fbfbff'],[.95,'#8e8f91']])g.addColorStop(l,f);
      box(x+1,y,20.4,31,g);box(x,y,20,2,'#fff9e5');box(x,y+28,20,3,'#433e3b');
      box(x+1,y+2,19,26,'rgba(47,26,14,'+rnd()*.33+')');
      for(const dx of [5,15]){dot(x+dx,y+6,2,'#3c2a25');dot(x+dx,y+5,1.2,gilt)}
      line([x+6,y+20,x+13,y+30],'#503421',3);
      line([x+13,y+20,x+6,y+30],'#dc9857',2);
      line([x+3,y+26,x+16,y+26],'#f3dfab',.9);
    }
    // The facial patch is projected onto a contoured jaw, brow and nose, not a flat card.
    // Local units here are millimetres, with zero at the tip of the chin.
    c.save();c.translate(196,506);c.scale(1.85,-1.35);
    box(-103,-3,206,187,'#e8b48e');
    stain(0,150,110,34,'rgba(43,18,13,.81)');
    stain(0,32,47,20,'rgba(116,40,28,.45)');
    for(let s of [-1,1]){
      c.save();c.scale(s,1);
      stain(69,66,27,79,'rgba(56,25,21,.66)');
      stain(40,68,32,26,'rgba(171,49,22,.26)');
      stain(39,77,28,11,'rgba(255,219,176,.42)');
      stain(31,102,34,21,'rgba(92,39,21,.61)');
      stain(33,90,24,7,'rgba(93,46,34,.46)');
      stain(15,93,9,21,'rgba(95,48,30,.32)');
      stain(22,31,28,17,'rgba(52,32,23,.41)');
      stain(11,71,8,17,'rgba(77,32,23,.59)');
      const sclera=c.createLinearGradient(0,92,0,102);
      sclera.addColorStop(0,'#a5755d');sclera.addColorStop(.31,'#ecceaf');sclera.addColorStop(1,'#8d6554');
      line([15,96,21,99,29,101,39,101,49,99,42,96,32,93,24,93,20,94],sclera,1,true);
      dot(31,98,5.35,'#281b14');dot(31,97,4.36,'#604131');dot(31,98,3.7,'#171419');
      dot(31+s*1.75,99.2,1.08,'#fff6e5');dot(29,95,.53,'#d3b091');
      line([14,95,20,99,30,101.6,39,101.7,48,100,53,101],'#412419',1.64);
      line([14,101,24,105,39,106,50,104],'#8d553b',.97);
      line([15,95,22,93,32,92,41,95,49,99],'#995744',.84);
      line([16,92,24,90,34,90,43,94],'#e4b398',.84);
      line([20,88,32,85,47,89],'rgba(108,55,44,.54)',.92);
      for(let j=0;j<3;j++)line([47,97-j*2,55+j*2,98-j*4,58+j*2,98-j*4.5],'rgba(122,69,45,.51)',.74);
      line([9,112,6,117,7,122],'rgba(120,58,30,.64)',.68);
      line([9,68,14,65,17,61,16,57],'rgba(133,65,49,.55)',.86);
      line([8,109,29,115,45,117,57,113,46,121,35,123,12,117],'#3f2d21',1,true);
      for(let i=0;i<45;i++) {
        let x=9+rnd()*42,y=109+6*Math.sin((x-10)*.046)+rnd()*6;
        line([x,y,x+4+rnd()*4,y+rnd()*4-1],'rgba(31,21,18,.62)',.8);
      }
      line([11,124,19,127,39,128],'rgba(89,51,31,.43)',.85);
      line([7,58,11,59,15,57,12,61,8,61],'#503221',1,true);
      line([4,57,8,53,14,57],'#8c4731',1.23);
      line([16,59,27,44,29,36],'rgba(99,45,25,.41)',1.42);
      line([0,36,7,39,25,36,15,32,0,31],'#934630',1,true);
      line([0,31,24,35,11,27,0,26],'#bb7358',1,true);
      line([0,33,9,33,24,36],'#522c24',2.12);
      stain(24,35,4,6,'rgba(73,29,22,.63)');
      stain(14,76,5,17,'rgba(86,50,31,.23)');
      stain(46,65,21,14,'rgba(177,59,39,.27)');
      line([10,71,16,64,18,59,17,57],'rgba(129,70,35,.68)',1.42);
      line([19,62,25,51,31,40,31,35],'rgba(238,189,147,.46)',1.82);
      line([5,57,8,58,12,59,13,58,9,56],'#542618',1.1,true);
      line([25,79,32,80,42,84],'rgba(255,207,158,.48)',1.06);
      line([3,100,5,110,4,117],'rgba(173,96,66,.46)',1.23);
      line([8,108,5,121,10,131],'rgba(119,63,42,.47)',1.25);
      line([2,123,17,125,32,126,44,125],'rgba(119,67,48,.32)',.92);
      line([4,123,14,124,31,125,46,124],'rgba(255,237,189,.33)',.84);
      stain(15,31,21,3,'rgba(94,47,34,.31)');
      stain(12,40,20,5,'rgba(119,45,28,.36)');
      for(let j=0;j<230;j++){
        let x=rnd()*61,y=rnd()*44+x*.43;
        if(x<30&&y>26||x<47&&y>41)continue;
        line([x,y,x+.5,y+1.1],'rgba(69,49,36,.35)',.75);
      }
      // Freckles, stubble and the small folds beside the mouth.
      for(let i=0;i<130;i++){
        const x=rnd()*61,y=50+rnd()*35;
        dot(x,y,rnd()*.58+.18,i%5?'rgba(85,43,26,.23)':'rgba(245,193,160,.68)');
      }
      line([27,36,25,32,26,28],'#975e45',.81);
      line([2,29,8,29,14,30],'rgba(227,158,119,.79)',1.1);
      line([2,24,11,23,15,24],'rgba(104,57,44,.46)',.86);
      line([5,54,6,49,6,41],'rgba(158,94,67,.55)',1.1);
      c.restore();
    }
    stain(0,81,5.1,24,'rgba(252,202,165,.66)');
    stain(0,63,8.3,5.2,'rgba(252,202,165,.69)');
    stain(0,18,16,5,'rgba(255,223,186,.3)');
    c.restore();
    // A woven border cut from the same atlas is used on the collar and mantle.
    box(392,266,96,226,'#9b6944');
    for(let i=0;i<1;i++){
      let y=i*31+269;
      box(395,y+2,90,25,'#553732');
      for(let x=406;x<478;x+=23){
        line([x-10,y+14,x,y+4,x+10,y+14,x,y+24,x-10,y+14],'#f1bf6d',2);
        dot(x,y+14,3,'#a17640');
      }
    }
    // Woven cloth and scuffed leather/bronze occupy two small, non-overlapping
    // patches. Flat-color fittings are projected across these at model build time.
    box(389,309,122,100,'#eadfd2');box(389,410,122,96,'#dfd8ce');
    for(let i=0;i<390;i++){
      const x=393+rnd()*103,y=314+rnd()*90;
      line([x,y,x+rnd()*13,y-rnd()*4],'rgba(83,57,42,.23)',.63);
      line([x,y+1,x+rnd()*14,y+1-rnd()*4],'rgba(255,253,245,.36)',.52);
    }
    for(let i=0;i<80;i++){
      let x=391+i*1.45;
      line([x,410,x+1,506],i%2?'#ebe7e0':'#d7cdc2',.78);
      line([390,411+i*1.17,506,413+i*1.17],'rgba(120,100,90,.16)',.57);
    }
    // Embossed tiger and cloud curls on dark vermilion lacquer.
    c.save();c.translate(768,256);
    const bronze=c.createLinearGradient(44,-199,-44,186);
    for(const [t,f] of [[0,'#a26532'],[.27,'#dfaa62'],[.56,'#ae7239'],[.78,'#d99e53'],[1,'#774331']])bronze.addColorStop(t,f);
    const rim=c.createRadialGradient(-45,-84,2,0,0,252);
    rim.addColorStop(0,'#924631');rim.addColorStop(.6,'#612516');rim.addColorStop(1,'#281415');
    const enamel='#361d15',cream='#e5bf82';
    dot(0,0,256,bronze);dot(0,0,242,enamel);dot(0,0,236,bronze);dot(0,0,231,rim);
    const curl=(d,fill,stroke=cream,w=1.5)=>{
      const path=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(path)}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(path)}
    };
    for(let i=0;i<28;i++){
      c.rotate(tau/28);
      dot(0,218,7,'#3b251e');dot(0,216,5.5,bronze);dot(0,214,3,cream);
      curl('M8 216 Q16 211 24 214 L37 212 L29 220 L20 217 L15 221 Z','#aa6b3b','#c68f58',1);
    }
    for(let side of [1,-1]){
      c.save();c.scale(side,1);
      curl('M0 -193 Q55 -187 65 -148 T120 -129 Q130 -168 106 -143 C98 -131 123 -134 112 -141 M19 -171 Q39 -169 58 -142 T108 -114',null,bronze,5);
      curl('M1 -156 Q59 -148 65 -118 Q10 -141 28 -109 Q39 -91 84 -97 Q114 -105 124 -85 Q106 -91 77 -75 Q24 -70 17 -86 L10 -4 L0 -2 Z',bronze);
      curl('M23 -18 C22 -66 95 -70 125 -95 Q144 -120 149 -88 Q151 -76 130 -73 Q121 -71 124 -82 C137 -56 170 -90 125 -110 C176 -112 176 -56 145 -49 Q79 -46 38 -21 Z',bronze);
      curl('M41 -32 Q67 -52 111 -60 Q150 -60 148 -84',null,enamel,4);
      curl('M32 4 C38 -11 59 -33 90 -39 Q141 -42 182 -55 Q159 -3 123 -1 Q79 20 40 10 Z',bronze);
      curl('M40 6 Q75 -27 124 -25 Q102 7 40 6 Z',enamel);
      dot(83,-10,12,bronze);dot(83,-10,6,enamel);dot(79,-14,2.6,cream);
      curl('M53 17 C117 12 161 9 168 43 Q145 12 116 30 Q141 38 146 77 L98 43 Q99 71 135 89 Q110 133 65 119 Q51 161 0 160 L0 133 Q35 135 54 95 L72 51 Q71 28 53 17 Z',bronze);
      curl('M18 18 Q43 15 66 33 Q38 26 26 41 L0 41 L0 23 Z M3 67 Q42 64 56 42 Q57 78 31 101 L26 77 L3 81 Z',bronze);
      curl('M24 56 C69 43 99 3 181 7 M61 54 Q100 36 158 82 M63 70 Q106 59 113 104',null,cream,2);
      curl('M0 190 Q60 178 78 140 Q120 154 128 111 Q140 92 145 114 C167 63 195 29 182 2 M175 -11 C207 -1 192 49 164 47 Q161 28 173 32 Q187 34 171 42',null,bronze,4);
      c.restore();
    }
    dot(0,0,40,enamel);dot(0,0,36,bronze);dot(0,0,30,'#391b11');
    for(let i=0;i<125;i++){
      const a=i*41,r=210+24*cos(i*72);
      line([r*sin(a),r*cos(a),r*sin(a)+21*cos(i*3)-2,r*cos(a)+13],i%3?'rgba(236,184,126,.39)':'rgba(33,18,15,.7)',.6+i%3*.35);
    }
    c.restore();
    // Banners run vertically beside their pole.
    for(let i=0;i<glyphs.length;i++){
      c.save();c.translate(i*200,512);
      box(0,0,200,512,'#ffffff');
      for(let j=0;j<15;j++) {
        const h=j*36;
        line([6,h,26,h+18,6,h+36],'#7c5744',5);
        line([194,h,174,h+18,194,h+36],'#7c5744',5);
      }
      box(29,18,142,466,'#936841');box(33,22,134,458,'#eee8d6');
      for(let j=0;j<5;j++){
        const y=60+85*j;
        line([89,y-25,111,y-25,127,y,111,y+25,89,y+25,73,y,89,y-25],'#d1ab71',4);
      }
      line([100,99,183,200,100,318,17,200],'#553725',1,true);
      line([100,106,177,200,100,311,23,200],'#fcdf98',2);
      c.font='bold 126px "Songti SC","Noto Serif CJK SC",serif';c.fillStyle='#fff4ca';
      c.textAlign='center';c.textBaseline='middle';c.fillText(glyphs[i],100,201,127);
      c.restore();
    }
    // Worn pigment, textile fibers and fine scratches. Do this only once at creation.
    const painted=c.getImageData(0,0,1024,1024),px=painted.data;
    for(let i=0;i<px.length;i+=4){
      let x=(i>>2)%1024,y=i>>12;

      const face=x<390&&y>=256&&y<512;
      const fuzz=(rnd()+rnd()-1)*(face?14:28)+(y>510?(y%2?3:-4):0);
      for(let k=i;k<i+3;k++)px[k]+=fuzz;
    }
    c.putImageData(painted,0,0);
    for(let i=0;i<1600;i++){
      let x=550+440*rnd(),y=24+465*rnd();
      if((x-768)**2+(y-256)**2<237*237)line([x,y,x+4+rnd()*9,y-1-rnd()*4],'rgba(237,186,94,.19)',rnd()*2+.4);
    }
    // Recover a shallow tangent field from the painted lamellae, silk weave,
    // lacing, hide and brass. The portrait patch retains its sculpted normals.
    // Half-resolution mip levels keep the specular response stable in motion.
    const n=512,field=new Uint8Array(4*n*n);
    for(let j=0;j<n;j++)for(let i=0;i<n;i++){
      const x=i*2+1,y=j*2+1,at=4*(y*1024+x),out=4*((n-j-1)*n+i);
      const force=x<511&&y<256?.0031:x<391&&y<511?0:x>511&&y<511?.00245:.002;
      const dx=i>0&&i<n-1?force*(px[at-7]-px[at+9]):0;
      const dy=j>0&&j<n-1?force*(px[at+8193]-px[at-8191]):0;
      const inv=127/sqrt(1+dx*dx+dy*dy);
      field[out]=128+dx*inv;field[out+1]=128+dy*inv;field[out+2]=128+inv;field[out+3]=255;
    }
    relief=new T.DataTexture(field,n,n,T.RGBAFormat);
    relief.generateMipmaps=true;relief.minFilter=T.LinearMipmapLinearFilter;
    relief.magFilter=T.LinearFilter;relief.needsUpdate=true;
    atlas=new T.CanvasTexture(canvas);
    atlas.colorSpace=T.SRGBColorSpace;
    atlas.anisotropy=4;
  }
  const mat=new T.MeshStandardMaterial({map:atlas||null,normalMap:relief||null,vertexColors:true,roughness:.879,metalness:.875});
  mat.onBeforeCompile = sh=>{
    sh.vertexShader='attribute vec2 finish; attribute vec2 condition; varying float vConceal; varying vec2 vFinish;\n'+sh.vertexShader.replace(
      '#include <color_vertex>',
      `
      vConceal=condition.x;
      vFinish=finish;
      vColor = color * mix(vec3(1.), instanceColor.rgb, finish.x);
      // Dust and uneven tarnish collect on the edges after a hard fight.
      float dust=condition.y*(.6+.4*sin(position.x*43.0+position.y*14.6+position.z*30.));
      vColor*=1.-dust*vec3(.14,.28,.33);
      vFinish.y*=1.-.38*dust;
      `
    );
    // One threshold at the same screen pixel for all layers of a warrior.
    // A cheek behind a helmet won't stack opacity over the helmet itself.
    sh.fragmentShader='varying float vConceal; varying vec2 vFinish;\n'+sh.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      `
      #include <clipping_planes_fragment>
      if(vConceal>0.0 && fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))<vConceal) discard;
      `
    ).replace(
      '#include <roughnessmap_fragment>',
      '#include <roughnessmap_fragment>\nroughnessFactor*=1.0-0.58*vFinish.y;'
    ).replace(
      '#include <metalnessmap_fragment>',
      '#include <metalnessmap_fragment>\nmetalnessFactor*=vFinish.y;'
    );
  };
  const all=[];
  function build(low) {
    let pos=[],idx=[],uv=[],rgb=[],finish=[],seams=[];
    const zero=new T.Color(), a=low?6:14, b=low?5:8;
    function vertex(x,y,z,col,metal,tint,u=502,v=382){
      pos.push(x,y,z);zero.setHex(col);
      if(u===502&&v===382){
        const grain=sin(x*31+y*19+z*44);
        const brightness=(metal>.14?1.16:1.29)+grain*.095;
        zero.multiplyScalar(brightness);
        u=450+47*Math.sin(6*x+3*z+1.7*y);
        v=(metal>.14?359:459)+38*Math.sin(7*y+2*x-3*z);
      }
      rgb.push(zero.r,zero.g,zero.b);
      finish.push(tint,metal);uv.push(u/1024,1-v/1024);
    }
    // Turn a sequence of elliptical cross sections, bottom first.
    function form(rows,col,m=0,tint=0,n=a,scale=0) {
      const start=pos.length/3, last=rows.length-1;
      for(let j=0;j<=last;j++) {
        const [y,rx,rz,x=0,z=0]=rows[j];
        seams.push(pos.length/3,pos.length/3+n);
        for(let k=0;k<=n;k++){
          const angle=k*tau/n;
          vertex(x+sin(angle)*rx,y,z+cos(angle)*rz,col,m,tint,
            scale<0?394+91*k/n:scale?2+508*k/n:502,scale<0?269+29*(1-j/last):scale?2+250*(1-j/last)*scale:382);
          if(j&&k){
            let i=pos.length/3-1;
            idx.push(i-n-2,i-n-1,i, i-n-2,i,i-1);
          }
        }
      }
      // Small inlaid bands sit on a solid underlayer. Their internal caps
      // would make the normals of the visible surface point into the cloth.
      if(last===1&&rows[0][1]>.05&&rows[1][0]-rows[0][0]<.033&&m>.11)return;
      // Lapped rows are padded by an opaque tunic. Hidden caps here would
      // pull the normals into the joints and add triangles on every limb.
      if(rows[0][1]>.068&&rows[0][0]<0&&rows[last][0]<.062&&scale>0&&m>.18)return;
      let end=start+last*(n+1);
      for(let k=1;k<n-1;k++)idx.push(start,start+k+1,start+k,end,end+k,end+k+1);
    }
    const tier=(y0,y1,r0,d0,r1,d1,c,m,t,n=a,s=0,z=0)=>
      form([[y0,r0,d0,0,z],[y1,r1,d1,0,z]],c,m,t,n,s);
    function beam(x,y,z,X,Y,Z,w,col,m=0,tint=0,d=w,n=4) {
      let p=V(x,y,z),q=V(X,Y,Z),dir=q.clone().sub(p).normalize();
      const right=V().crossVectors(dir,Math.abs(dir.z)<.99?V(0,0,1):V(0,1,0)).normalize();
      const out=V().crossVectors(right,dir), start=pos.length/3;
      for(let v of [p,q])for(let k=0;k<n;k++){
        let angle=tau*(k+.5)/n;
        let r=v.clone().addScaledVector(right,w*sin(angle)).addScaledVector(out,d*cos(angle));
        vertex(r.x,r.y,r.z,col,m,tint);
      }
      for(let k=0;k<n;k++){
        const i=start+k,j=start+(k+1)%n;
        idx.push(i,j,j+n,i,j+n,i+n);
      }
      for(let k=1;k<n-1;k++)idx.push(start,start+k+1,start+k,start+n,start+k+n,start+k+n+1);
    }
    function take(count=1){
      const geo=new T.BufferGeometry();
      for(let [name,data,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2],['finish',finish,2]])
        geo.setAttribute(name,new T.Float32BufferAttribute(data,n));
      geo.setIndex(idx);geo.computeVertexNormals();
      const n=geo.attributes.normal,l=V(),r=V();
      for(let i=0;i<seams.length;i+=2){
        const a=seams[i],b=seams[i+1];
        l.fromBufferAttribute(n,a).add(r.fromBufferAttribute(n,b)).normalize();
        n.setXYZ(a,l.x,l.y,l.z);n.setXYZ(b,l.x,l.y,l.z);
      }
      seams.length=0;
      const inst=new T.InstancedMesh(geo,mat,count*capacity);
      inst.setColorAt(0,zero);inst.count=0;inst.castShadow=inst.receiveShadow=true;
      // An inexpensive local support hull for falling bodies. The final rest
      // pass uses every vertex and is cached with the articulated pose.
      const selected=new Set();
      for(let j=0;j<46;j++){
        const h=1-2*j/45,r=sqrt(max(0,1-h*h)),x=r*sin(j*2.399963),z=r*cos(j*2.399963);
        let depth=-Infinity,at=0;
        for(let k=0;k<pos.length;k+=3){
          const d=x*pos[k]+h*pos[k+1]+z*pos[k+2];
          if(d>depth){at=k;depth=d}
        }
        selected.add(at);
      }
      inst.support=new Float32Array(selected.size*3);
      let offset=0;
      for(let k of selected){
        inst.support[offset++]=pos[k];inst.support[offset++]=pos[k+1];inst.support[offset++]=pos[k+2];
      }
      inst.condition=new T.InstancedBufferAttribute(new Float32Array(count*capacity*2),2).setUsage(T.DynamicDrawUsage);
      geo.setAttribute('condition',inst.condition);
      inst.instanceMatrix.setUsage(T.DynamicDrawUsage);
      inst.instanceColor.setUsage(T.DynamicDrawUsage);
      inst.frustumCulled=false;scene.add(inst);all.push(inst);
      pos=[];idx=[];uv=[];rgb=[];finish=[];
      return inst;
    }
    // Padded crossover collar, split surcoat, harness and belt fittings.
    form([[.015,.175,.121],[.23,.181,.137],[.38,.216,.154],[.478,.19,.121],[.55,.08,.072]],iron,.6,.035,a,1);
    // Narrow centre apron between articulated thigh lames.
    form([[-.197,.091,.186],[-.074,.132,.161],[.05,.174,.124]],0xcbbdb0,.065,.96);
    tier(.035,.108,.197,.15,.19,.145,leather,.14,0);
    tier(.103,.12,.19,.15,.19,.147,brass,.69,0);
    form([[.435,.195,.145],[.473,.19,.137],[.52,.131,.11],[.546,.095,.09]],0xd2bba3,.073,.98);
    tier(.501,.636,.073,.077,.068,.073,0x8d573e,0,0,b);
    if(!low) {
      for(let s of [-1,1]){
        beam(s*.137,.499,-.092,s*.106,.369,-.14,.016,leather,.15);
        beam(s*.108,.384,-.138,0,.286,-.155,.009,gold,.73);
        beam(s*.137,.46,.108,-s*.07,.108,.151,.016,leather,.19);
        beam(s*.135,.11,-.109,s*.133,.056,-.114,.019,brass,.76);
        for(let j=0;j<3;j++){
          let angle=.31+j*.44;
          const x=.189*s*sin(angle),z=-.148*cos(angle);
          beam(x,.093,z,x,.054,z,.011,gold,.75);
        }
        for(let j=0;j<2;j++){
          let y=.182+.056*j;
          beam(s*.105,y,-.12,s*.058,y-.011,-.141,.006,brass,.72);
        }
      }
      tier(.513,.529,.139,.111,.119,.105,0xfff3d4,.2,0,a,-1);
      beam(0,.306,-.14,0,.306,-.171,.054,brass,.6,0,.054,12);
      beam(0,.306,-.165,0,.306,-.177,.044,jade,.48,0,.044,12);
      beam(0,.306,-.176,0,.306,-.18,.026,gold,.68,0,.026,7);
      beam(0,.306,-.18,0,.306,-.185,.014,0x75633c,.83,0,.014,6);
      beam(0,.072,-.139,0,.072,-.166,.053,gold,.72,0,.043);
      beam(0,.072,-.156,0,.072,-.168,.036,0x482720,.33,0,.028);
      beam(0,.072,-.16,0,.072,-.17,.016,brass,.76,0,.013);
      tier(-.198,-.168,.092,.188,.104,.182,silk,.18,0,a,-1);
      // Back harness latch and gilt fastening studs.
      beam(0,.206,.141,0,.206,.165,.041,leather,.12,0,.038);
      beam(0,.206,.163,0,.206,.169,.027,brass,.74,0,.027);
      beam(0,.206,.168,0,.206,.174,.013,gold,.76,0,.013,6);
      for(let s of [-1,1]){
        beam(s*.127,.434,.122,s*.089,.348,.148,.018,leather,.1);
        beam(s*.099,.365,.139,s*.099,.37,.152,.014,brass,.71);
        beam(s*.09,.073,.124,s*.09,.073,.15,.013,gold,.73);
        beam(s*.083,.5,.093,s*.025,.477,.141,.007,0xd8bc77,.39);
      }
      // A leather dispatch pouch, with brass clasp on the flap.
      form([[-.056,.032,.064,.192,.022],[.045,.039,.068,.194,.022],[.091,.025,.055,.19,.022]],leather,.157,0,6);
      beam(.216,.06,-.018,.223,.016,-.018,.008,brass,.64);
      // The silk edges meet at a diagonal brocade beneath the harness.
      // Folded right-over-left collar. Conform the strips to the silhouette
      // so the brocade lies flat against the chest throughout the strike.
      for(let s of [1,-1]){
        const cols=7,segments=s<0?8:5;
        for(let j=0;j<=segments;j++){
          const d=j/segments*(s<0?1:.455),x=s*(.097-.225*d),y=.549-.152*d;
          for(let k=0;k<cols;k++){
            const kx=[-.029,-.025,-.017,-.014,.017,.019,.025][k];
            const px=x-s*kx*.56,py=y+kx*.828,fall=smooth((py-.409)/.158);
            const radius=.207-.1*fall;
            const pz=-(.154-fall*.064)*sqrt(max(.09,1-px*px/(radius*radius)))-.0115+.004*s
              -[.002,.005,.008,.005,.006,.009,.005][k];
            if(k<3)vertex(px,py,pz,k===0?0xce9c7b:0xf6e5c8,.075,0);
            else if(k===6)vertex(px,py,pz,0x654125,.07,.62);
            else vertex(px,py,pz,0xfff7de,.19,.46,395+j*11.3,269+13.8*(k-3));
            if(j&&k){
              const i=pos.length/3-1;
              if(s>0)idx.push(i-cols-1,i,i-cols,i-cols-1,i-1,i);
              else idx.push(i-cols-1,i-cols,i,i-cols-1,i,i-1);
            }
          }
        }
      }
      // Hanging belt tabs.
      for(let s of [-1,1]){
        beam(s*.057,.018,-.15,s*.09,-.17,-.166,.013,leather,.19);
        beam(s*.09,-.166,-.166,s*.088,-.18,-.168,.015,brass,.69);
      }
    }
    const chest=take();
    // The face projects the atlas onto a profile in millimetres. Sculpt the nasal
    // bridge, eye sockets and cheekbones independently of the profile of the skull.
    function sculptFace(style=0){
    if(!low){
      const profile=[
        [-1,23,61,-25,0],[7,38,72,-24,0],[18,48,78,-20,0],[27,56,80,-18,0],
        [33,60,81,-17,0],[39,62,83,-16,0],[48,65,82,-16,1],[54,68,84,-14,3],
        [59,69,86,-13,14],[64,70,86,-13,21],[70,72,87,-12,19],
        [80,74,87,-12,14],[89,75,88,-11,10],[94,76,87,-11,8],[98,76.5,87,-11,8],[102,77,89,-10,7],
        [108,77,90,-10,5],[115,78,94,-9,3],[121,79,93,-9,1],[134,80,94,-7,0],[158,80,92,-6,0]
      ];
      const columns=style===0||style===2?
        [1,.8,.67,.53,.41,.31,.224,.151,.09,0,-.09,-.151,-.224,-.31,-.41,-.53,-.67,-.8,-1]:
        [1,.93,.8,.67,.53,.41,.31,.224,.151,.09,0,-.09,-.151,-.224,-.31,-.41,-.53,-.67,-.8,-.93,-1];
      for(let j=0;j<profile.length;j++){
        const [h,width,depth,off,nose]=profile[j];
        for(let k=0;k<columns.length;k++){
          let u=columns[k],x=width*u,r=Math.abs(x),z=off-depth*sqrt(1-u*u);
          z-=nose*Math.exp(-((x/(h<72?11:8))**2));
          z-=7.5*Math.exp(-((r-45)**2/477+(h-78)**2/243));
          z+=4.8*Math.exp(-((r-32)**2/247+(h-99)**2/127));
          z-=1.65*Math.exp(-((r-32)**2/188+(h-102)**2/7));
          z-=1.5*Math.exp(-((r-30)**2/201+(h-93)**2/11));
          z+=1.94*Math.exp(-((r-32)**2/64+(h-46)**2/227));
          z-=3.5*Math.exp(-((r-13)**2/264+(h-34)**2/40));
          z-=2.7*Math.exp(-((r-8)**2/209+(h-26)**2/16));
          z+=2.2*Math.exp(-((r-2)**2/72+(h-49)**2/37));
          z-=3.2*Math.exp(-((r-7)**2/401+(h-14)**2/47));
          z-=6.7*Math.exp(-((r-12)**2/26+(h-60)**2/29));
          z+=1.2*Math.exp(-((r-5)**2/24+(h-37)**2/13));
          const jaw=1-smooth((h-36)/49),brow=Math.exp(-((h-114)**2/92));
          const scaleX=style===1?1+.04*jaw:style===2?1+.18*jaw:style===3?1-.1*jaw:1;
          const eye=Math.exp(-((r-31)**2/144+(h-98)**2/17));
          z-=(style===2?5:style===1?3.4:1.2)*brow+eye*3.7;
          z-=style===1?3*jaw:style===2?6*jaw:style===3?-2*jaw:0;
          const arch=style===1?brow*(r-21)*.17:style===2?-brow*3:0;
          vertex(x*.001*scaleX,h*.001,z*.001,0xffffff,.025,1,196+x*1.85,506-(h-arch)*1.35);
          if(j&&k){
            let i=pos.length/3-1,n=columns.length;
            idx.push(i-n-1,i-n,i,i-n-1,i,i-1);
          }
        }
      }
    }else form([[0,.042,.06,0,-.027],[.065,.073,.09,0,-.012],[.15,.081,.096,0,-.008]],skin,0,1,b);
    form([[.013,.067,.047,0,.026],[.061,.081,.073,0,.027],[.16,.086,.084,0,.017]],0x2a1d18,0,0,b);
    if(style===1||style===3){
      // Exposed ears, side hair and temples outside the court helmet.
      form([[.133,.081,.102,0,-.008],[.183,.083,.096],[.219,.063,.075],[.226,.026,.041]],ink,0,0,a);
      for(let s of [-1,1]){
        form([[.057,.006,.009,s*.078,.001],[.083,.012,.018,s*.079,.009],[.115,.007,.015,s*.078,.016]],0xb06e49,.02,0,b);
        form([[.048,.004,.008,s*.066,-.027],[.102,.01,.034,s*.074,-.025],[.154,.016,.044,s*.072,-.014]],ink,0,0,b);
      }
    }
    }
    sculptFace();
    // Domed helmet with riveted brow plate, cheek flaps, back lames and brass edge.
    tier(.141,.166,.113,.137,.103,.118,0xb98450,.71,0);
    form([[.154,.107,.12],[.186,.103,.11],[.223,.078,.086],[.245,.041,.049],[.25,.022,.03]],0x505662,.61,.035);
    tier(.239,.277,.042,.046,.023,.026,gold,.74,0,b);
    for(let s of [-1,1]){
      beam(s*.086,.156,.022,s*.085,.021,.038,.026,iron,.44,0,.122);
      if(!low){

        form([[.007,.009,.016,.063*s,-.038],[.041,.016,.032,.078*s,-.052],
          [.117,.015,.037,.081*s,-.06],[.15,.018,.037,.083*s,-.056]],0x56535a,.49,0,6,.32);
        beam(s*.086,.148,-.092,s*.084,.043,-.081,.0045,brass,.68);
        beam(s*.084,.043,-.081,s*.066,.006,-.05,.0045,gold,.57);
        beam(s*.069,.062,-.075,s*.072,.122,-.092,.006,0x342628,.06);
        beam(s*.085,.112,-.095,s*.085,.112,-.103,.008,gold,.75,0,.007,5);
        beam(s*.09,.06,-.051,s*.038,-.002,-.071,.007,leather,.22);
        for(let j=0;j<3;j++){
          const a=(j+1)*.41;
          let x=sin(a)*.109,z=-cos(a)*.134;
          beam(x*s,.154,z,x*s,.154,z-.004,.0058,edge,.68,0,.0058,5);
        }
        beam(s*.026,.24,-.028,s*.083,.17,-.077,.007,brass,.65);
        beam(.102*s,.051,-.035,.102*s,.13,.069,.005,brass,.53);
        beam(.102*s,.042,-.039,.102*s,.048,.083,.005,brass,.59);
        beam(.101*s,.085,.019,.108*s,.085,.019,.011,gold,.63,0,.011,5);
      }
    }
    if(!low){
      beam(0,.25,-.038,0,.218,-.089,.007,gold,.73);
      beam(0,.219,-.089,0,.157,-.124,.009,gold,.78);
      beam(0,.16,-.116,0,.16,-.139,.021,brass,.62);
      beam(0,.16,-.134,0,.16,-.142,.012,0xab2917,.36);
      tier(.13,.136,.114,.141,.114,.138,0x412324,.16,0);
      tier(.136,.142,.115,.14,.113,.138,gold,.74,0);
      tier(.066,.15,.104,.077,.106,.082,iron,.5,0,a,.34,.055);
      tier(-.017,.07,.117,.088,.104,.079,iron,.5,0,a,.37,.058);
      tier(-.019,-.01,.12,.09,.119,.088,brass,.64,0,a,0,.058);
      for(let s of [-1,1]){
        beam(s*.046,.146,.109,s*.046,-.014,.143,.006,brass,.74);
        beam(s*.05,.081,.124,s*.05,.082,.142,.007,edge,.68);
        beam(s*.046,.16,.104,s*.02,.236,.048,.006,brass,.67);
      }
    }
    const head=take();
    // Guan Yu wears a tied green cap and long locks; the beard follows his jaw
    // in front of the collar rather than being scaled through the breastplate.
    sculptFace(1);
    form([[.13,.094,.115,0,-.003],[.155,.102,.117],[.165,.098,.107],[.18,.101,.112],[.218,.086,.098],[.247,.054,.07],[.25,.032,.06]],0x165148,.06);
    form([[.161,.104,.118],[.171,.103,.115],[.173,.1,.112]],0x327157,.04,0);
    tier(.13,.139,.097,.119,.099,.119,brass,.43,0);
    form([[.209,.059,.079],[.242,.075,.087],[.28,.049,.058,0,.026],[.31,.02,.027,0,.043]],0x1a5749,.07);
    beam(0,.14,-.117,0,.141,-.13,.017,gold,.61,0,.018,5);
    for(let s of [-1,1]){
      beam(s*.006,.053,-.109,s*.037,.04,-.094,.007,ink,.08,0,.006);
      beam(s*.036,.04,-.095,s*.061,-.06,-.147,.009,ink,.06);
      form([[-.295,.014,.021,s*.072,.154],[-.16,.027,.013,s*.042,.148],[.061,.025,.029,s*.022,.105],[.202,.031,.023,s*.018,.085]],0x204a37,.05,0,6);
    }
    for(let i=-6;i<=6;i++){
      const f=i/6,x=.045*f,y=-.346+.13*f*f+.028*cos(i*9);
      form([[y,.002,.002,x*1.6,-.203+.029*sin(i)],[-.162,.011,.019,x*1.3,-.193+.009*cos(i*3)],[-.072,.011,.019,x*1.13,-.153],[.001,.011,.013,x,-.101+.021*f*f],[.018,.01,.009,x,-.094+.01*f*f]],i%3?0x281f1c:0x3b2e26,.08,0,5);
    }
    const guanHead=take();
    // Dian Wei's heavy helmet has broad sweeping cheek plates, a dark brow
    // guard and two curved ridges rising from the temples.
    sculptFace(2);
    form([[.136,.11,.123],[.176,.119,.128],[.21,.102,.113],[.235,.079,.078],[.249,.034,.041]],0x3b4046,.76);
    tier(.129,.148,.117,.141,.118,.13,brass,.68,0);
    tier(.147,.165,.121,.133,.119,.13,0x847867,.72,0);
    tier(.24,.262,.052,.06,.033,.042,brass,.75,0);
    form([[.237,.04,.054],[.293,.04,.045,0,.049],[.32,.026,.031,0,.11],[.31,.004,.008,0,.184]],0x582625,.11);
    beam(0,.255,-.044,0,.146,-.14,.014,brass,.83);
    beam(0,.162,-.119,0,.159,-.146,.025,gold,.78,0,.019,6);
    for(let s of [-1,1]){
      form([[.136,.023,.026,s*.108,-.049],[.192,.021,.043,s*.142,-.016],[.247,.017,.031,s*.164,.031],[.315,.002,.006,s*.171,.038]],0xb28950,.75,0,b);
      form([[-.016,.011,.035,s*.09,.011],[.039,.023,.074,s*.09,.012],[.139,.027,.085,s*.093,.016]],0x43454c,.7,0,b,.47);
      beam(s*.081,-.004,-.031,s*.108,.14,-.073,.009,brass,.72);
      beam(s*.009,.055,-.109,s*.035,.039,-.099,.009,ink,.09);
    }
    for(let i=-5;i<=5;i++){
      let x=i*.011;
      form([[-.055+.014*sin(i),.006,.012,x,-.117+x*x*11],[.008,.012,.017,x,-.092+x*x*11],[.029,.01,.011,x,-.096+x*x*11]],i%2?ink:0x3b2e22,.08,0,5);
    }
    const dianHead=take();
    // Zhou Tai has a swept knot, copper clasp and weathered red headband.
    sculptFace(3);
    tier(.132,.173,.097,.119,.099,.112,0x9c3525,.03,0);
    tier(.161,.174,.102,.119,.1,.112,0xcd6033,.04,0);
    beam(0,.152,-.118,0,.152,-.125,.018,brass,.72);
    form([[.181,.069,.088],[.23,.059,.076,0,.017],[.248,.028,.037,0,.034],[.278,.046,.055,0,.035],[.306,.028,.036,0,.042]],0x2b211e,.03);
    tier(.236,.256,.044,.053,.043,.051,brass,.54,0,b,0,.036);
    beam(-.073,.269,.041,.069,.269,.046,.006,brass,.72);
    for(let s of [-1,1]){
      form([[-.175,.013,.009,.047*s,.169],[-.08,.018,.017,.07*s,.125],[.168,.019,.013,.036*s,.105]],0x803423,.14,0,b);
      beam(s*.007,.049,-.101,s*.04,.04,-.087,.004,0x402c21);
    }
    // Thin healed lines across the left cheek.
    beam(-.057,.114,-.080,-.032,.073,-.095,.002,0x8d4a31);
    beam(-.033,.074,-.095,-.027,.057,-.095,.0017,0xb16948);
    const zhouHead=take();
    function feather(long){
      const steps=low?4:9,sides=low?5:7,L=long?.313:.19;
      for(let j=0;j<=steps;j++){
        const u=j/steps,angle=Math.atan2(1.56*u+.16,.53*.74*PI*cos(PI*u*.74)+.048);
        let y=.261+L*(sin(PI*u*.74)*.53+.048*u),z=L*(u*u*.78+.16*u);
        for(let k=0;k<sides;k++){
          const f=tau*k/sides, r=L*(.058+.119*sin(PI*u))*(1-.91*u*u);
          const light=.72+.21*cos(f*3-.4);
          vertex(sin(f)*r,y-sin(angle)*cos(f)*r*.56,z+cos(angle)*cos(f)*r*.56,
            light<.7?0xb6988a:0xf2e1cf,.03,.97);
          if(j){
            let end=pos.length/3-1,adj=k===sides-1?end-k:end+1;
            idx.push(end-sides,adj-sides,adj,end-sides,adj,end);
          }
        }
      }
    }
    feather(false);
    const tuft=take();
    // Scale the beard and headdress per individual.
    for(let s of [-1,1]){
      beam(0,.05,-.101,s*.026,.044,-.096,.0065,silk,0,1,.004);
      beam(s*.026,.044,-.096,s*.036,.021,-.085,.0054,silk,0,1,.003);
    }
    form([[-.104,.007,.009,0,-.124],[-.057,.021,.018,0,-.116],[-.009,.036,.022,0,-.09],[.021,.032,.014,0,-.09]],0xb29e94,.034,1,b);
    if(!low)for(let i=-3;i<=3;i++){
      let x=i*.0101;
      form([[-.112+Math.abs(i)*.018+.006*cos(i*4),.002,.004,x*.45,-.131],
        [-.042,.008,.009,x*.74,-.129+x*x*7],[.008,.009,.012,x,-.108+x*x*11],
        [.022-.003*Math.abs(i),.006,.006,x,-.105+x*x*9]],i%2?0xe3ccc2:0xc1b0a6,.019,1,4);
    }
    if(!low)for(let s of [-1,1]){
      // The moustache follows the cheek and terminates in tapered whiskers.
      form([[.012,.002,.003,s*.042,-.09],[.032,.009,.008,s*.031,-.096],
        [.047,.016,.01,s*.019,-.101],[.051,.009,.006,s*.014,-.101]],0xddcbbc,.027,.99,5);
    }
    const beard=take();
    for(let s of [-1,1]){
      form([[.157,.017,.023,.067*s,-.072],[.219,.021,.034,.109*s,-.027],[.311,.002,.004,.138*s,.051]],gold,.73,0,5);
      beam(s*.077,.175,-.077,s*.136,.236,.004,.015,brass,.66);
      if(!low){
        beam(s*.112,.212,-.04,s*.132,.242,.034,.012,0x55b3ab,.4);
        beam(s*.086,.178,-.072,s*.124,.263,.019,.005,edge,.8);
      }
    }
    feather(true);
    const crest=take();
    // A fitted court crown with pendant jade beads, used over the helmet by
    // settlement lords and the envoy. The jeweled crest sits in front of the brow plate.
    tier(.142,.177,.115,.14,.113,.125,silk,.34,0,a,-1);
    for(let side of [-1,1]){
      const x=side*.106;
      beam(x,.19,.012,x,.005,.004,.006,gold,.59);
      beam(x,.18,-.013,x*1.27,.224,.072,.013,gold,.67);
      if(!low){
        for(let j=0;j<4;j++){
          const y=.144-j*.037;
          beam(x,y,-.003,x,y-.019,-.003,.011,j%2?0x5bb68f:0xffdda2,.41,0,.011,5);
        }
        form([[-.028,.005,.006,x,.003],[.004,.016,.015,x,.003],[.024,.008,.006,x,.003]],0x59967c,.46,0,6);
      }
    }
    beam(0,.162,-.127,0,.162,-.147,.019,0x48886f,.59);
    const court=take();
    // An embroidered over-mantle and paired gold guards distinguish commanders.
    tier(.391,.414,.246,.17,.244,.165,silk,.41,0,a,-1);
    tier(.41,.492,.244,.166,.197,.139,brass,.66,0);
    tier(.423,.493,.242,.169,.155,.121,0xffebe1,.18,1);
    if(!low){
      // Lined shoulder wrap and short ceremonial drape.
      form([[-.15,.218,.036,0,.176],[.05,.191,.034,0,.151],[.31,.207,.039,0,.128],[.463,.219,.042,0,.094]],0xd4bfaa,.033,.98);
      form([[-.165,.218,.034,0,.176],[-.136,.218,.036,0,.176]],silk,.31,0,a,-1);
      for(let s of [-1,1]){
        beam(.09*s,.455,-.138,.079*s,.147,-.16,.016,brass,.61);
        beam(.079*s,.147,-.16,.075*s,.113,-.151,.024,gold,.74);
      }
    }
    for(let s of [-1,1]){
      beam(s*.177,.469,-.115,s*.19,.436,-.152,.051,gold,.63,0,.041,7);
      beam(s*.185,.444,-.15,s*.198,.425,-.167,.028,jade,.5,0,.026,7);
    }
    const mantle=take();
    // Both sides share limb geometry.
    form([[-.32,.068,.069],[-.287,.081,.089],[-.246,.092,.087],[-.231,.084,.079],[-.187,.085,.087],[.02,.098,.103]],0xc4bdb1,.035,.96,b);
    const n=low?b:9;
    if(low)tier(-.105,.031,.112,.111,.107,.117,steel,.7,.16,b,.52);
    else form([[-.109,.106,.11],[-.044,.112,.12],[-.043,.117,.124],[.026,.108,.117],[.055,.089,.1],[.069,.064,.063]],
      steel,.63,.22,n,.48);
    tier(low?.025:.054,.081,low?.111:.091,low?.119:.103,.022,.03,iron,.62,.11,n,.16);
    tier(-.125,-.106,.11,.108,.112,.114,brass,.62,0,n);
    if(!low){
      tier(-.179,-.12,.093,.098,.108,.107,iron,.55,.06,n,.26);
      tier(-.054,-.043,.118,.123,.12,.126,0xd9a767,.57,.09,n);
      tier(-.191,-.178,.098,.101,.1,.104,brass,.62,0,n);
      tier(-.253,-.236,.094,.089,.094,.09,silk,.15,0,b,-1);
    }
    const shoulder=take(2);
    tier(-.29,.03,.053,.054,.076,.081,leather,.04,0,b);
    tier(-.244,-.037,.061,.058,.089,.089,iron,.72,.14,b,.75);
    tier(-.26,-.23,.063,.062,.063,.064,brass,.68,0,b);
    if(low)tier(-.356,-.264,.045,.05,.055,.055,0x724833,.13,0,6);
    else tier(-.296,-.241,.044,.047,.054,.055,0x492e24,.13,0,8);
    if(!low)tier(-.064,-.044,.089,.09,.089,.091,gold,.66,0,b);
    const arm=take(2);
    form([[-.462,.074,.082],[-.407,.081,.086],[-.382,.076,.079],[-.35,.083,.087],[.022,.093,.097]],0x51433f,.054,.33,b);
    tier(-.287,.026,.126,.154,.101,.144,iron,.51,.138,b,.85);
    if(!low){
      tier(-.241,-.226,.13,.159,.13,.157,brass,.61,0,b);
      tier(-.301,-.238,.131,.165,.13,.16,0x47474a,.49,.075,b,.23);
    }
    tier(-.308,-.284,.132,.166,.131,.163,0xffedd8,.36,0,b,-1);
    if(!low){
      tier(-.345,-.305,.122,.153,.127,.158,0xf9e4c4,.05,.948,b);
      tier(-.351,-.341,.123,.155,.123,.155,0xd7ae75,.21,.27,b);
    }
    const thigh=take(2);
    form([[-.386,.057,.052],[-.18,.074,.069],[.018,.084,.084]],leather,.11,0,b);
    tier(-.315,-.059,.076,.074,.093,.092,iron,.58,.105,b,.84);
    if(!low){
      tier(-.121,-.1,.092,.091,.092,.091,gold,.69,0,b);
      tier(-.301,-.281,.079,.078,.08,.079,brass,.58,0,b);
      tier(-.352,-.331,.068,.066,.073,.067,0xbaa58e,.05,.66,6);
    }
    if(!low){
      // The articulated knee plate rides over the bound edge of the greave.
      form([[-.092,.08,.076,0,-.014],[-.056,.094,.09,0,-.017],
        [.002,.088,.088,0,-.015],[.046,.068,.061,0,-.018]],0x575e61,.59,.11,b,.29);
      tier(-.059,-.047,.096,.094,.096,.094,brass,.73,0,b,0,-.017);
      beam(0,-.011,-.091,0,-.008,-.112,.017,brass,.7,0,.017,6);
    }
    const shin=take(2);
    form([[-.099,.07,.144,0,-.059],[-.044,.07,.14,0,-.061],[-.019,.068,.104,0,-.034],[.05,.057,.063]],0x392727,.086,0,b);
    if(!low){
      tier(-.1,-.083,.073,.148,.074,.148,ink,.06,0,b,0,-.059);
      tier(-.079,-.071,.074,.147,.073,.147,0xa37148,.15,0,b,0,-.059);
      for(let s of [-1,1])beam(-.063*s,.004,-.038,.052*s,-.044,-.128,.007,0x684129,.09);
    }
    const shoe=take(2);
    // Tiger shield faces forward.
    tier(-.22,.22,.021,.023,.021,.026,leather,0,0,b);
    for(let s of [-1,1])beam(0,s*.161,0,0,s*.161,-.093,.022,brass,.65);
    const sides=low?12:24;
    for(let [r,z,col] of [[.364,-.094,brass],[.33,-.112,silk],[0,-.177,silk]]){
      for(let i=0;i<sides;i++){
        let dx=sin(tau*i/sides),dy=cos(tau*i/sides);
        vertex(dx*r,dy*r,z,col,.27,0,768+dx*r*680,256-dy*r*680);
        if(r<.36){
          let o=pos.length/3-1-i,j=o+i,k=o+(i+1)%sides;
          idx.push(j-sides,k-sides,j,j,k-sides,k);
        }
      }
    }
    beam(0,0,-.097,0,0,-.073,.352,wood,.08,0,.352,sides);
    beam(0,0,-.165,0,0,-.19,.055,brass,.74,0,.055,b);
    beam(0,0,-.184,0,0,-.204,.037,gold,.62,0,.037,b);
    if(!low)for(let s of [-1,1]){
      beam(-.212,s*.213,-.073,.212,-s*.213,-.073,.019,0x4c3329,.09,0,.013);
      for(let k of [-1,1])beam(.209*k,.209*s,-.074,.209*k,.209*s,-.052,.019,brass,.68,0,.019,6);
    }
    const shield=take();
    tier(-.196,.13,.019,.02,.019,.02,leather,0,0,b);
    tier(.102,.137,.073,.053,.073,.053,gold,.72,0,b);
    if(!low){
      tier(-.18,-.147,.025,.026,.021,.02,brass,.68,0,6);
      tier(.061,.103,.024,.025,.028,.028,brass,.73,0,6);
      tier(.13,.192,.039,.024,.037,.021,brass,.69,0,6);
    }
    const start=pos.length/3;
    form([[.13,.036,.014],[.7,.046,.01,0,-.023],[.891,.032,.009,0,-.061],[.978,.001,.001,0,-.104]],0xe0e7ef,.74,0,4);
    for(let k=start;k<pos.length/3;k++){
      const side=(k-start)%5;
      if(side===2)for(let j=0;j<3;j++)rgb[k*3+j]*=1.43;
      else if(side!==1&&side!==3)for(let j=0;j<3;j++)rgb[k*3+j]*=.62;
    }
    const dao=take();
    const polearm=elite=>{
      tier(-.71,1.439,.022,.022,.019,.019,wood,.14,0,b);
      tier(-.82,-.667,.006,.005,.028,.028,brass,.7,0,b);
      tier(1.21,1.47,.025,.027,.028,.028,gold,.76,0,b);
      tier(1.077,1.351,.055,.058,.03,.029,0xffded7,.08,1,b);
      if(!low){
        tier(1.327,1.363,.036,.036,.032,.032,gold,.76,0,7);
        for(let j=0;j<6;j++){
          const v=j*PI/3;
          beam(.03*cos(v),1.304,.03*sin(v),.061*cos(v),1.029+.026*sin(j*4),.064*sin(v),.013,j%2?0xdec3a9:0xefe1d6,.062,1,.007,3);
        }
      }
      if(elite){
        form([[1.407,.054,.024],[1.583,.106,.015,.051],[1.838,.082,.014,.024],[1.984,.002,.002,-.067]],0xd2e0ea,.78,0,4);
        tier(1.396,1.448,.097,.061,.082,.057,brass,.74,0,b);
      } else form([[1.45,.028,.027],[1.548,.054,.026],[1.817,.001,.001]],0xe1ecfa,.79,0,4);
      return take();
    };
    const spear=polearm(false),glaive=polearm(true);
    tier(-.94,2.103,.023,.023,.02,.02,wood,.08,0,b);
    tier(2.065,2.286,.048,.051,.002,.002,gold,.75,0,b);
    beam(0,2,0,0,2,.679,.02,brass,.7);
    const pole=take();
    for(let s of [1,-1]){
      const nx=low?3:8, ny=low?4:12;
      for(let j=0;j<=ny;j++)for(let k=0;k<=nx;k++){
        const u=k/nx,v=j/ny,dx=u*.064*sin(8*u+v*4);
        vertex(dx,1.99-1.43*v+.045*u*sin(v*5+u*8)+(j===ny&&k%2?.098:0),.614*u,
          0xffffff,.08,v>.2&&v<.626&&Math.abs(u-.5)<.36*(1-Math.abs(v-.409)*4.7)?0:1,
          3+194*(s===1?u:1-u),515+506*v);
        if(k&&j){
          let i=pos.length/3-1;
          if(s===1)idx.push(i-nx-2,i-nx-1,i, i-nx-2,i,i-1);
          else idx.push(i-nx-2,i,i-nx-1, i-nx-2,i-1,i);
        }
      }
    }
    const flag=take();
    // Wood-and-horn reflex bow with sinew bindings and recurved tips.
    for(const side of [-1,1]){
      let limb=[[.055,.017,.021,0,0],[.173,.013,.017,0,.009],[.317,.012,.014,0,.051],
        [.452,.01,.013,0,.139],[.537,.011,.013,0,.176],[.616,.009,.012,0,.17],[.69,.005,.007,0,.135]];
      if(side<0){limb.reverse();for(const ring of limb)ring[0]*=-1}
      form(limb,0x753723,.13,0,low?4:7);
      for(const [h,z,r] of [[.096,.003,.025],[.523,.169,.016],[.676,.142,.011]]){
        beam(0,h*side-.012,z,0,h*side+.012,z,r,gold,.65,0,r*1.22,6);
      }
      if(!low){
        for(let i=1;i<limb.length;i++){
          const [a,,ra,,z]=limb[i-1],[b,,rb,,Z]=limb[i];
          beam(0,a,z-ra,0,b,Z-rb,.004,0xdca15c,.32,0,.002,4);
        }
      }
    }
    tier(-.094,.094,.019,.018,.019,.018,0x291c16,.08,0,6);
    const bow=take();
    tier(-1,0,.0022,.0022,.0022,.0022,0xeee1c2,.05,0,4);
    const cord=take(2);
    beam(.011,0,.016,.011,0,-.803,.0054,0xd6a561,.08,0,.0054,5);
    beam(.011,0,-.789,.011,0,-.847,.011,steel,.72);
    for(let k of [-1,1])beam(.011,.009*k,-.032,.011,.011*k,-.151,.006,0xefdfd1,.063,.23,.01,4);
    const nocked=take();
    form([[-.138,.053,.061,.032,.166],[.169,.056,.063,.10,.168],[.416,.081,.069,.16,.159]],leather,.15,0,b);
    form([[.357,.083,.072,.151,.161],[.409,.085,.075,.161,.16]],silk,.14,0,b,-1);
    for(let i=0;i<(low?3:6);i++){
      const x=.115+.013*i,y=.592+.063*sin(i*3.41),z=.134+.039*(i%2);
      beam(x,.38,z,x+.061,y,z,.005,wood,.096);
      beam(x+.042,y-.091,z,x+.061,y,z,.014,0xf3eac7,.04,.26,.009,4);
    }
    const quiver=take();

    let glove=null;
    if(!low){
      // Four gloved fingers wrap the actual shaft. Orient the knuckles with
      // the elbow-to-hand axis so wrists can turn under a thrust.
      form([[-.04,.03,.023,0,.016],[-.025,.046,.035,0,.019],[.033,.048,.036,0,.018],[.05,.029,.024,0,.022]],leather,.1,0,7);
      for(let i=0;i<4;i++){
        const y=(i-1.5)*.022,r=.042-(i===0?.005:0);
        form([[y-.011,r-.007,.028,0,-.009],[y-.004,r,.037,0,-.009],[y+.007,r,.036,0,-.009],[y+.01,r-.005,.028,0,-.009]],0x804e39,.065,0,6);
      }
      beam(-.043,.036,.017,-.043,.033,-.031,.015,0x794934,.08,0,.016,6);
      beam(-.043,.033,-.031,-.012,.015,-.047,.014,0x8c5841,.09,0,.016,6);
      glove=take(2);
    }
    // Custom harnesses retain the silhouettes of the three court champions.
    for(let s of [-1,1]){
      form([[-.17,.036,.023,.156*s,-.097],[.04,.047,.026,.144*s,-.107],[.173,.033,.023,.141*s,-.122],[.35,.042,.022,.15*s,-.116],[.494,.054,.034,.153*s,-.119]],0x115044,.065,0,b);
      beam(s*.113,.447,-.149,s*.096,.137,-.145,.008,gold,.55);
      beam(.105*s,.41,-.159,.149*s,.456,-.138,.008,gold,.53);
    }
    tier(.114,.159,.204,.157,.193,.148,0x39695a,.06);
    tier(.138,.157,.204,.159,.198,.154,0xffedd6,.24,0,a,-1);
    const jadeRobe=take();
    beam(0,.304,-.145,0,.304,-.187,.104,brass,.69,0,.104,14);
    beam(0,.304,-.187,0,.304,-.194,.088,0x3e3327,.48,0,.088,14);
    for(let s of [-1,1]){
      beam(.018*s,.363,-.192,.058*s,.321,-.2,.012,gold,.62);
      beam(.013*s,.332,-.197,.051*s,.305,-.202,.009,brass,.72);
      beam(.071*s,.321,-.194,.029*s,.259,-.201,.009,gold,.73);
      beam(.012*s,.271,-.201,.022*s,.244,-.204,.007,edge,.65);
      beam(s*.175,.429,-.134,s*.136,.136,-.132,.02,leather,.21);
      for(let i=0;i<3;i++)beam(s*.157,.339-i*.046,-.128,s*.157,.339-i*.046,-.16,.017,brass,.71,0,.017,6);
    }
    const beastPlate=take();
    beam(-.172,.472,-.122,.13,.137,-.145,.042,0x8e301f,.05);
    beam(-.151,.477,-.134,.152,.143,-.151,.006,brass,.48);
    beam(-.174,.44,-.134,.112,.128,-.15,.006,brass,.48);
    tier(.117,.152,.202,.155,.197,.151,0x7a2d24,.06);
    form([[-.251,.015,.015,.106,-.15],[-.118,.039,.015,.087,-.18],[.088,.019,.012,.071,-.153]],0xae3b1d,.06);
    const redSash=take();
    let ties;
    if(!low){
      // Split, brocaded belt tails attached to the rear waist knot. Animated
      // locally so neither the front plate nor weapon is displaced.
      for(let s of [-1,1]){
        let x=s*.057,y=-.313+.032*s;
        form([[y,.036,.009,x,.069],[y+.071,.042,.013,x,.066],[-.111,.038,.016,s*.041,.031],
          [-.008,.025,.009,s*.018,.002]],0xede1d1,.063,.99,6);
        form([[y,.036,.011,x,.069],[y+.031,.041,.015,x,.068]],silk,.21,0,6,-1);
        beam(.018*s,.002,0,.079*s,.048,-.011,.015,silk,.09,.96);
      }
      beam(0,0,-.01,0,0,.028,.043,leather,.091,0,.043);
      beam(0,0,.025,0,0,.034,.034,brass,.73,0,.034);
      beam(0,0,.032,0,0,.042,.022,jade,.54,0,.022,7);
      ties=take();
    }
    return {ties,chest,head,guanHead,dianHead,zhouHead,glove,jadeRobe,beastPlate,redSash,tuft,beard,crest,court,mantle,shoulder,arm,thigh,shin,shoe,shield,dao,spear,glaive,pole,flag,bow,cord,nocked,quiver};
  }
  const close=build(false), far=build(true);
  // The close heads use a single instanced shader for individual facial
  // proportions, expression and eyelids. Keep the distance batch inexpensive.
  const portrait=mat.clone();
  portrait.onBeforeCompile=sh=>{
    mat.onBeforeCompile(sh);
    sh.vertexShader='attribute vec4 life; varying vec4 vLife;\n'+sh.vertexShader.replace(
      '#include <begin_vertex>',`
      #include <begin_vertex>
      vLife=life;
      if(uv.x<.38 && uv.y>.5 && uv.y<.75){
        float jaw=1.-smoothstep(.028,.078,position.y);
        float cheek=1.-smoothstep(.0,.032,abs(position.y-.073));
        float nose=1.-smoothstep(.0,.021,abs(position.x));
        float chin=1.-smoothstep(.017,.037,position.y);
        float jawOpen=life.w*life.w;
        float brow=1.-smoothstep(0.,.021,abs(position.y-.114));
        float eyes=1.-smoothstep(0.,.017,abs(position.y-.097));
        float centre=1.-smoothstep(.012,.047,abs(position.x));
        float bridge=1.-smoothstep(.0,.03,abs(position.y-.062));
        transformed.x*=1.+.16*life.x*jaw+.074*life.y*cheek+.124*life.x*centre*bridge+.096*life.y*eyes;
        transformed.z-=.004*life.y*jaw+.007*life.x*nose*cheek+.003*life.w*brow;
        transformed.y-=.009*jawOpen*chin+.0038*(life.y+.6*life.x)*chin;
        transformed.y-=brow*(.006*life.w+.0027*life.x)*(.6+centre);
        transformed.y+=.0015*life.x*sign(position.x)*eyes;
        transformed.y+=(position.y-.097)*eyes*(.19*life.x-.3*life.w);
        transformed.z+=.001*life.x*sign(position.x)*cheek;
      }`);
    sh.fragmentShader='varying vec4 vLife;\n'+sh.fragmentShader.replace(
      '#include <map_fragment>',`
      #include <map_fragment>
      #ifdef USE_MAP
        if(vMapUv.x<.38 && vMapUv.y>.5 && vMapUv.y<.75){
          vec2 mm=(vMapUv*1024.-vec2(196.,518.))/vec2(1.85,1.35);
          float r=abs(mm.x),h=mm.y;
          float eye=1.-smoothstep(13.,22.,abs(r-31.));
          float eyeHeight=h-97.-.1*(r-31.);
          float lid=1.-smoothstep(4.,9.,abs(eyeHeight));
          float brow=1.-smoothstep(2.,14.,abs(h-115.));
          float lower=1.-smoothstep(21.,57.,h);
          float blend=eye*lid*vLife.z;
          float lash=1.-smoothstep(.2,1.6,abs(eyeHeight+2.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,vColor.rgb*mix(vec3(.43,.211,.122),vec3(.071,.031,.019),lash),blend);
          // The lip seam parts in a sharp breath, with a small glimpse
          // of teeth during the strongest recoil. Stubble varies by face.
          float curve=h-32.-.0048*r*r+vLife.w*.014*r*r;
          float breath=vLife.w*vLife.w;
          float mouth=(1.-smoothstep(17.,25.,r))*(1.-smoothstep(.64,1.86,abs(curve)-breath*(4.55-.134*r)));
          float tooth=smoothstep(.3,1.83,curve)*breath;
          diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.072,.021,.015),vec3(.5,.34,.23),tooth),mouth);
          float lip=(1.-smoothstep(17.,30.,r))*(1.-smoothstep(2.,6.,abs(h-48.+.16*r)));
          float jawline=1.-smoothstep(5.,22.,h-r*.68);
          float bristle=fract(sin(40.*floor(r)+floor(h)*12.67)*93.13);
          diffuseColor.rgb*=1.-(.56+.44*bristle)*(.59*lip+.49*jawline)*smoothstep(-.4,.78,vLife.y);
          diffuseColor.rgb*=1.-lower*(.118+.119*vLife.y)-.16*eye*brow*vLife.x;
          diffuseColor.rgb*=1.-vLife.w*vec3(.03,.21,.23);
          diffuseColor.rgb*=1.-.18*smoothstep(96.,125.,h);
          diffuseColor.rgb*=1.-.18*smoothstep(47.,71.,r);
        }
      #endif`);
  };
  const faces=[close.head,close.guanHead,close.dianHead,close.zhouHead];
  for(const h of faces){
    h.material=portrait;
    h.life=new T.InstancedBufferAttribute(new Float32Array(capacity*4),4).setUsage(T.DynamicDrawUsage);
    h.geometry.setAttribute('life',h.life);
  }
  const flagMat=mat.clone(), clock={value:0};
  flagMat.onBeforeCompile=sh=>{
    mat.onBeforeCompile(sh);sh.uniforms.flagTime=clock;
    sh.vertexShader='attribute float crestOffset; uniform float flagTime;\n'+sh.vertexShader
      .replace('#include <uv_vertex>','#include <uv_vertex>\n#ifdef USE_MAP\n vMapUv.x+=fract(crestOffset);\n#endif')
      .replace('#include <begin_vertex>','#include <begin_vertex>\nfloat flagRise=1.-floor(crestOffset)/32.; transformed.x+=flagRise*position.z*.13*sin(flagTime*5.0-10.0*position.z+position.y*3.+instanceMatrix[3].x);');
  };
  for(const lod of [close,far]){
    lod.flag.material=flagMat;
    lod.offset=new T.InstancedBufferAttribute(new Float32Array(capacity),1);
    lod.flag.geometry.setAttribute('crestOffset',lod.offset);
  }
  const root=M(),body=M(),weapon=M(),temp=M(),local=M(),toBody=M(),shaft=M();
  const euler=new T.Euler(),quat=new T.Quaternion(),shade=new T.Color();
  const rightGrip=V(),leftGrip=V(),palm=V(),handX=V(),handZ=V();
  const from=V(),grip=V(),other=V(),knee=V(),pole=V(),axis=V(),guide=V(),delta=V(),down=V(0,-1,0),up=V(0,1,0);
  const pose=(out,parent,x,y,z,rx=0,ry=0,rz=0)=>{
    out.makeRotationFromEuler(euler.set(rx,ry,rz,'YXZ')).setPosition(x,y,z);
    if(parent)out.premultiply(parent);
    return out;
  };
  // During collapse the armature still owns the joints. After the first
  // ground contact, solve the torso and each released rigid assembly against
  // the actual ground under its mesh. A settled pose is immutable in the game.
  const settled=new WeakMap();
  const parts=[],slots=[],group=[],gaps=[],supportAxis=V(),spin=M(),shiftM=M(),pivot=V();
  const offsets=[],clearance=[];
  let collect=false,used=0;
  function restorePose(u,batch){
    const a=settled.get(u);
    if(!a||a.batch!==batch||a.x!==u.x||a.y!==u.y||a.z!==u.z||a.yaw!==u.yaw||
      a.kind!==u.kind||a.id!==u.id||a.color!==u.color)return false;
    const hide=clamp(u.obscure||0),data=a.data;
    for(let i=0;i<a.parts.length;i++){
      const p=a.parts[i],n=p.count++,k=24*i;
      const matrix=p.instanceMatrix.array;
      for(let j=0;j<16;j++)matrix[16*n+j]=data[k+j];
      p.instanceColor.setXYZ(n,data[k+16],data[k+17],data[k+18]);
      p.condition.setXY(n,hide,data[k+19]);
      if(p.life)p.life.setXYZW(n,data[k+20],data[k+21],data[k+22],data[k+23]);
      else if(p===batch.flag)batch.offset.setX(n,data[k+20]);
    }
    return true;
  }
  function savePose(u,batch){
    const data=new Float32Array(used*24);
    for(let i=0;i<used;i++){
      const p=parts[i],n=slots[i],k=i*24,c=p.instanceColor.array;
      const matrix=p.instanceMatrix.array;
      for(let j=0;j<16;j++)data[k+j]=matrix[n*16+j];
      data[k+16]=c[n*3];data[k+17]=c[n*3+1];data[k+18]=c[n*3+2];data[k+19]=p.condition.getY(n);
      if(p.life)for(let j=0;j<4;j++)data[k+20+j]=p.life.array[4*n+j];
      else if(p===batch.flag)data[k+20]=batch.offset.getX(n);
    }
    settled.set(u,{batch,x:u.x,y:u.y,z:u.z,yaw:u.yaw,id:u.id,kind:u.kind,color:u.color,
      parts:parts.slice(0,used),data});
  }
  function terrainGap(u,p,index,depths=false){
    const e=p.instanceMatrix.array,b=index*16,xyz=p.geometry.attributes.position.array;
    const full=depths||u.death===1,pts=full?xyz:p.support;
    const terrain=!u.tower&&typeof ground==='function';
    const x0=e[b+12],y0=e[b+13],z0=e[b+14];
    let low=100;
    for(let i=0;i<pts.length;i+=3){
      const rx=pts[i],ry=pts[i+1],rz=pts[i+2];
      const y=y0+e[b+1]*rx+e[b+5]*ry+e[b+9]*rz;
      if(!depths&&y>u.y+.65)continue;
      const x=x0+e[b]*rx+e[b+4]*ry+e[b+8]*rz;
      const z=z0+e[b+2]*rx+e[b+6]*ry+e[b+10]*rz;
      const space=y-(terrain?ground(x,z):u.y);
      if(depths===true){
        offsets.push((x-pivot.x)*supportAxis.z-(z-pivot.z)*supportAxis.x);
        clearance.push(space);
      }
      if(space<low)low=space;
    }
    return low;
  }
  function balanceProp(u,batch,key,partIndex,land){
    const p=parts[partIndex],m=p.instanceMatrix.array,j=slots[partIndex]*16;
    let origin=p===batch.shield||p===batch.bow?0:p===batch.dao?.31:.46;
    pivot.set(m[j+12]+m[j+4]*origin,m[j+13]+m[j+5]*origin,m[j+14]+m[j+6]*origin);
    supportAxis.set(-m[j+6],0,m[j+4]).normalize();
    offsets.length=clearance.length=0;
    let low=100;
    for(let i=0;i<used;i++)if(group[i]===key)
      low=min(low,terrainGap(u,parts[i],slots[i],true));
    // Tilt about the grip until a contact point supports each end. Keep a
    // broad shield flat. Determine lift again after the rigid rotation.
    let angle=0;
    if(p!==batch.shield&&land>.02){
      for(let tick=0;tick<4;tick++){
        let lo=99,hi=99,a=-1,b=1;
        for(let j=0;j<offsets.length;j++){
          const d=offsets[j],gap=clearance[j]+d*angle;
          if(d<=0&&gap<lo){lo=gap;a=d}
          if(d>=0&&gap<hi){hi=gap;b=d}
        }
        if(b-a<.01||Math.abs(lo-hi)<.00025)break;
        angle=max(-.21,min(.21,angle+(lo-hi)/(b-a)));
      }
    }
    if(Math.abs(angle)>.0001){
      spin.makeRotationAxis(supportAxis,angle*land);
      spin.setPosition(delta.copy(pivot).sub(guide.copy(pivot).applyMatrix4(spin)));
      low=100;
      for(let i=0;i<used;i++)if(group[i]===key){
        const p=parts[i],n=slots[i];p.getMatrixAt(n,shiftM);
        p.setMatrixAt(n,shiftM.premultiply(spin));
        low=min(low,terrainGap(u,p,n,2));
      }
    }
    const lift=max(-.24,min(.46,.001-low));
    for(let i=0;i<used;i++)if(group[i]===key)
      parts[i].instanceMatrix.array[slots[i]*16+13]+=lift>0?lift:lift*land;
  }
  function settle(u,batch){
    let torso=100,main=-1,off=-1;
    for(let i=0;i<used;i++){
      const p=parts[i];
      if(p===batch.dao||p===batch.spear||p===batch.glaive){main=i;group[i]=1}
      else if(p===batch.pole||p===batch.shield||p===batch.bow){off=i;group[i]=2}
      else if(p===batch.flag||p===batch.cord||p===batch.nocked)group[i]=2;
      else{
        group[i]=0;
        gaps[i]=terrainGap(u,p,slots[i]);
        if(p!==batch.shoe&&p!==batch.glove)torso=min(torso,gaps[i]);
      }
    }
    const land=smooth((u.death-.604)/.226);
    if(main>=0)balanceProp(u,batch,1,main,land);
    if(off>=0)balanceProp(u,batch,2,off,land);
    // Absorb the last few centimetres through the elbow and ankle instead
    // of translating hands and boots up with the chest plate.
    const lift=max(-.095,min(.31,.001-torso))*(torso>0?land:1);
    let head=100;
    for(let i=0;i<used;i++){
      const p=parts[i];
      if(p.life||p===batch.head||p===batch.guanHead||p===batch.zhouHead||p===batch.dianHead||
         p===batch.tuft||p===batch.beard||p===batch.crest||p===batch.court)head=min(head,gaps[i]);
    }
    const headSag=min(0,max(-.079,.006-head-lift))*land;
    let arm=-1,shin=-1,shoulder=-1;
    for(let i=0;i<used;i++)if(!group[i]){
      const p=parts[i],e=p.instanceMatrix.array,j=16*slots[i];
      if(p===batch.shoulder)shoulder=i;
      if(p===batch.arm){
        arm=i;
        const sag=min(0,max(-.068,.004-min(gaps[i],gaps[shoulder])-lift))*land;
        e[j+13]+=sag;e[j+5]+=sag/.31;
        const sleeve=parts[shoulder],k=16*slots[shoulder];
        sleeve.instanceMatrix.array[k+5]-=sag/.31;
      }
      if(p.life||p===batch.head||p===batch.guanHead||p===batch.zhouHead||p===batch.dianHead||
         p===batch.tuft||p===batch.beard||p===batch.crest||p===batch.court)e[j+13]+=headSag;
      if(p===batch.shin)shin=i;
      if(p===batch.shoe||p===batch.glove){
        const upper=p===batch.shoe?shin:arm;
        const down=max(-.099,min(.21,.001-gaps[i]-lift));
        const d=down>0?down:down*land;
        e[j+13]+=lift+d;
        if(upper!==-1){
          const parent=parts[upper],k=16*slots[upper];
          parent.instanceMatrix.array[k+5]-=d/(p===batch.shoe?.422:.31);
        }
      }else e[j+13]+=lift;
    }
    if(u.death===1)savePose(u,batch);
  }
  let conceal=0,wear=0;
  function place(part,matrix) {
    if(collect){parts[used]=part;slots[used++]=part.count}
    part.condition.setXY(part.count,conceal,wear);
    part.setMatrixAt(part.count,matrix);part.setColorAt(part.count++,shade);
  }
  function section(part,parent,p,q,len){
    delta.subVectors(q,p);
    let scale=delta.length()/len;
    quat.setFromUnitVectors(down,delta.normalize());
    local.makeRotationFromQuaternion(quat).scale(delta.set(1,scale,1)).setPosition(p);
    place(part,temp.multiplyMatrices(parent,local));
  }
  // Solve two rigid segments towards a grip or planted foot using a bend pole.
  function limb(upper,lower,parent,p,q,len) {
    axis.subVectors(q,p);
    const d=axis.length();axis.normalize();
    pole.addScaledVector(axis,-axis.dot(pole)).normalize();
    knee.lerpVectors(p,q,.5).addScaledVector(pole,sqrt(max(0,len*len-.25*d*d)));
    section(upper,parent,p,knee,len);section(lower,parent,knee,q,len);
  }
  // The query and draw paths both evaluate the same time-based guard.
  // Only drawing records new keyframes, so a contact test cannot move a hand.
  const drops=new WeakMap();
  const groundQ=new T.Quaternion(),sourceQ=new T.Quaternion(),destQ=new T.Quaternion();
  const sourceP=V(),sourceS=V(),endP=V(),slopeNormal=V(),sideways=V(),along=V(),vertical=V(),groundPlane=M();
  // A released weapon has its own rigid transform, independent of the arms.
  // Place the butt and tip on the local grade and check the centre for a ridge.
  // Signed height of a local support point. During the fall, catch toes,
  // heels and shaft tips as they pivot down, including on a hillside.
  function support(e,u,x,y,z){
    const floor=u.tower||typeof ground!=='function'?u.y:
      ground(e[12]+x*e[0]+y*e[4]+z*e[8],e[14]+x*e[2]+y*e[6]+z*e[10]);
    return e[13]+x*e[1]+y*e[5]+z*e[9]-floor;
  }
  function release(m,u,w,heading,side,back,turn,a,b,r,roll,size,rim=false){
    if(!w)return;
    const fx=sin(heading),fz=cos(heading);
    const x=u.x+(fz*side+fx*back)*size,z=u.z+(fz*back-fx*side)*size;
    const sy=sin(heading+turn),cy=cos(heading+turn);
    const land=!u.tower&&typeof ground==='function';
    const A=land?ground(x+sy*a*size,z+cy*a*size):u.y;
    const B=land?ground(x+sy*b*size,z+cy*b*size):u.y;
    const centre=land?ground(x,z):u.y;
    const slope=(B-A)/((b-a)*size);
    const bank=land?(ground(x+cy*.35,z-sy*.35)-ground(x-cy*.35,z+sy*.35))/.7:0;
    along.set(sy,slope,cy).normalize();
    sideways.set(cy,bank,-sy);
    vertical.crossVectors(sideways,along).normalize();
    sideways.crossVectors(along,vertical);
    groundPlane.makeBasis(sideways,along,vertical).multiply(local.makeRotationY(roll));
    destQ.setFromRotationMatrix(groundPlane);
    // A single diminishing bounce as the fittings hit the earth.
    const jump=sin(w*PI*1.34)*sin(w*PI)*.073;
    endP.set(x,max(centre,A-slope*a*size)+(r+.018*Math.abs(bank)+Math.abs(jump))*size,z);
    if(w===1){
      m.compose(endP,destQ,delta.setScalar(size));
    }else{
      // Once released the weapon no longer follows its owner's tumbling
      // shoulder. Preserve the launch rotation for a single continuous arc.
      const hand=Math.sign(side);
      let pair=drops.get(u);
      if(!pair){pair={};drops.set(u,pair)}
      let start=pair[hand];
      if(!start||w<start.progress||start.kind!==u.kind){
        start=pair[hand]={point:V(),angle:new T.Quaternion(),scale:V(),kind:u.kind};
        m.decompose(start.point,start.angle,start.scale);
      }
      start.progress=w;
      sourceP.lerpVectors(start.point,endP,w);
      sourceP.y+=.47*w*(1-w);
      sourceQ.slerpQuaternions(start.angle,destQ,w);
      sourceS.lerpVectors(start.scale,delta.setScalar(size),w);
      m.compose(sourceP,sourceQ,sourceS);
      const e=m.elements;
      let rise;
      if(rim)rise=.021*size-min(support(e,u,0,a,-.104),support(e,u,0,b,-.104),
        support(e,u,a,0,-.104),support(e,u,b,0,-.104),support(e,u,0,0,-.205));
      else rise=r*size-min(support(e,u,0,a,0),support(e,u,0,b,0));
      e[13]+=max(0,rise);
    }
  }
  // Stride length follows actual travel. A short lateral step has a quicker
  // cadence than a full run, and separation pushes can move a stationary unit.
  // Only drawn legs use these anchors; the weapon solver remains stateless.
  const walking=new WeakMap(),cuts=new WeakMap();
  function steps(u,t,phase,speed,side,forward,cy,sy,size,breadth){
    let w=walking.get(u);
    const dt=w?t-w.t:1;
    if(dt===0&&w.x===u.x&&w.z===u.z&&w.input===phase)return w;
    const dx=w?u.x-w.x:0,dz=w?u.z-w.z:0;
    const distance=hypot(dx,dz);
    const reset=dt<=0||dt>.17||distance>1;
    if(reset){
      w={p:phase,a:side,f:forward,s:speed,left:{},right:{}};
      walking.set(u,w);
    }else{
      const raw=distance/dt;
      const blend=1-Math.exp(-dt*24);
      // Hard impacts push the entire body. Avoid a running cycle while stunned.
      const goal=min(raw,speed+((u.stun||0)>0?.28:1.14));
      w.s+=(goal-w.s)*blend;
      if(distance>.0003){
        side=(dx*cy-dz*sy)/distance;forward=-(dx*sy+dz*cy)/distance;
        w.a+=(side-w.a)*blend;w.f+=(forward-w.f)*blend;
      }
    }
    const lateral=Math.abs(w.a),pace=smooth((w.s-1.66)/1.4);
    w.run=pace;w.weight=smooth(w.s/.93);
    w.half=1.692-.443*pace-lateral*(.276-.087*pace);
    // At a gallop, retain the phase scale used by the AI. At walking speed
    // the step shortens, without dragging a half-stride behind the heel.
    const normal=.111+.18055*smooth((w.s-.37)/2.13);
    w.radius=min(normal,.182*size*breadth/max(.01,lateral*w.half));
    if(!reset)w.p+=min(distance,dt*(w.s+1.4))/w.radius;
    w.x=u.x;w.z=u.z;w.t=t;w.input=phase;
    return w;
  }
  function plant(boot,grip,swing,u,s,sy,cy,size,breadth,weight){
    const wx=u.x+size*(grip.x*breadth*cy+grip.z*sy);
    const wz=u.z+size*(grip.z*cy-grip.x*breadth*sy);
    if(swing>.48||weight<.11)boot.active=false;
    if(!boot.active){
      boot.x=wx;boot.z=wz;boot.active=swing===0&&weight>=.11;
      return;
    }
    const dx=boot.x-wx,dz=boot.z-wz;
    // Release the heel at toe-off. A sudden turn, hit or bump can break a
    // plant early, preventing a twisted ankle or an overstretched knee.
    const scale=(1-smooth(swing/.47))*weight*min(1,.124/max(.0001,hypot(dx,dz)))/size;
    const lateral=(dx*cy-dz*sy)*scale/breadth;
    grip.x=s*max(.072,(grip.x+lateral)*s);
    grip.z+=(dx*sy+dz*cy)*scale;
  }
  // Shields and standards tuck in when a neighbour occupies the left file.
  // The attacking hand stays on the exact same path used in weaponLine().
  function leftFile(u,list,cy,sy){
    let close=0;
    for(let i=0;i<list.length;i++){
      const v=list[i];
      if(v===u||v.death||v.tower)continue;
      const x=v.x-u.x,z=v.z-u.z;
      if(x*x+z*z>2.2)continue;
      let across=-x*cy+z*sy,fore=Math.abs(x*sy+z*cy+.12);
      if(across<.36||fore>.98)continue;
      close=max(close,smooth((1.37-across)/.56)*(1-smooth((fore-.19)/.79)));
      if(close>.99)break;
    }
    return close;
  }
  const frustum=new T.Frustum(),pv=M(),bound=new T.Sphere(V(),3.4);
  // Both simulation and drawing pass through this pose function. A query only
  // touches scratch matrices; it never advances time or edits units or batches.
  function articulate(u,t,batch,base,tip,list){
      const {x,y,z,yaw=0,kind=0,phase=0,speed=0,block=false,hit=0,death=0,id=0}=u;
      let attack=u.attack||0,action=1;
      let last=cuts.get(u);
      if(last&&(last.kind!==kind||t<last.t||t-last.t>.35||last.id!==id))last=null;
      const targetGuard=block?1:0;
      const changed=last&&last.target!==targetGuard;
      const initial=last?(changed?last.hold:last.initial):targetGuard;
      const began=last?(changed?last.t:last.began):t;
      const hold=initial+(targetGuard-initial)*smooth((t-began)/(targetGuard?.142:.171));
      // An interrupted swing dissipates at the wrists before the shaft returns
      // to guard. Don't replay a normal end-of-combo recovery.
      if(!attack&&last&&last.a&&t>=last.cutAt){
        const age=t-last.cutAt,falling=death>0&&death<.52;
        if(falling&&age<=death*.625+.095){
          action=1-smooth(death/.52);attack=last.a;
        }else if(!death&&last.a<.94&&age<.274){
          action=1-smooth(age/.274);attack=last.a;
        }
      }
      if(batch){
        if(!last){last={kind,id,a:0};cuts.set(u,last)}
        if(u.attack&&!death){last.a=u.attack;last.cutAt=t}
        last.target=targetGuard;last.hold=hold;last.initial=initial;last.began=began;last.t=t;
      }
      const riding=!!u.riding;
      const {chest,head,guanHead,dianHead,zhouHead,glove,jadeRobe,beastPlate,redSash,tuft,beard,crest,court,mantle,shoulder,arm,thigh,shin,shoe,shield,dao,spear,glaive,pole:staff,flag,bow,cord,nocked,quiver}=batch||close;
      const color=u.color??(u.side===0?0xb72421:u.side===1?0x315486:0x227568);
      shade.setHex(color);
      const archer=kind===5,dir=archer?0:u.dir===1?-1:u.dir===-1?1:0;
      const die=smooth(death),live=1-die,gait=riding?0:clamp(Math.abs(speed)*.49)*live;
      // We only add weapon motion outside the solver's active contact window.
      const free=(1-action*(smooth((attack-.056)/.235)-smooth((attack-.703)/.28)))*live;
      const wave=sin(phase),beat=cos(phase),bounce=sin(t*(2.13+.23*cos(id))+id*9.1)*live;
      const stride=wave*gait,impact=sin(PI*hit)*live;
      const guard=targetGuard*live+(hold-targetGuard)*free;
      const aiming=archer?smooth(attack/.31)*(1-smooth((attack-.72)/.28))*live*action:0;
      const prep=archer?0:smooth(attack/.26)*(1-smooth((attack-.31)/.19))*live*action;
      const thrust=archer?0:smooth((attack-.285)/.218)*(1-smooth((attack-.52)/.414))*live*action;
      const follow=archer?0:smooth((attack-.52)/.175)*(1-smooth((attack-.695)/.305))*live*action;
      const tall=kind===2||kind===4,long=tall||kind===1;
      const name=u.champion?.name||u.ally,guan=name==='Guan Yu',dian=name==='Dian Wei',zhou=name==='Zhou Tai';
      const envoy=u.ally==='Diao Chan',healer=u.ally==='Hua Tuo',lord=kind===4,team=faction(color);
      const variant=sin(id*822+.71);
      const size=riding?1:guan?1.087:dian?1.084:zhou?1.039:(envoy ? .964 : healer ? .986 : tall ? 1.058 : 1)+.034*variant;
      const stress=death?smooth(death/.236):hit>0?1-(u.attack?free:1)*(1-smooth(hit/.289)):1;
      const pain=live*clamp(1-(u.hp??1)/(u.full||1))*stress;
      const stagger=live*clamp((u.stun||0)*2.3)*stress;
      const slip=sin(PI*die),side=sin(id*157+.68);
      const sy=sin(yaw),cy=cos(yaw);
      const impulseX=(u.impX||0)*cy-(u.impZ||0)*sy;
      const impulseZ=(u.impZ||0)*cy+(u.impX||0)*sy;
      const snap=smooth(hit/.245)*(1-smooth((hit-.245)/.755))*live;
      const recoilX=max(-1,min(1,impulseX*.76))*snap;
      const recoilZ=max(-1,min(1,impulseZ*.76))*snap;
      // A rear strike pitches the soldier forward. The impulse decays over the
      // fall, so preserve its direction instead of scaling the turn by speed.
      const sprawl=impulseZ<0?-1:1;
      const offAxis=death?Math.atan2(impulseX,Math.abs(impulseZ)):0;
      const landing=.766+.042*variant;
      const sink=smooth((death-.042)/(landing-.042));
      const rebound=smooth((death-landing)/.067)*(1-smooth((death-landing-.067)/.119));
      const releaseAt=smooth((death-.137)/(.613+.052*side));
      const heading=yaw+sink*(sprawl*offAxis*.72+.221*side);
      const dropped=yaw+(sprawl*offAxis*.72+.221*side)+(sprawl<0?PI:0);
      let forward=1,across=0;
      if(gait&&(u.vx||u.vz)){
        const vx=u.vx||0,vz=u.vz||0,inv=1/max(.001,hypot(vx,vz));
        forward=-(vx*sy+vz*cy)*inv;
        across=(vx*cy-vz*sy)*inv;
      }
      const run=smooth((Math.abs(speed)-1.66)/1.4);
      const rest=sin(t*(.77+.14*side)+id*2.76),breath=cos(t*(2.13+.23*cos(id))+id*9.1);
      const watch=(1-gait)*(1-aiming)*(1-guard)*(1-stagger)*free;
      const footMix=gait*(1-.32*stagger),shift=-.039*beat*footMix+.014*rest*watch;
      let hip=.906+.006*bounce-(.026+.051*wave*wave)*gait-.064*guard-.042*thrust
        -.024*prep-.034*pain-.122*stagger-.056*impact-.063*slip;
      // Compressed knee under the centre of mass when running. A walk has
      // double support instead, with highest hips at mid stance.
      hip+=free*(gait*(-.034+.017*run+(.02-.062*run)*(beat*beat-wave*wave))
        -.024*snap-.014*(1+side)*watch);
      const fall=sprawl*(sink*PI*.5-.054*rebound);
      const lean=(.147*side-offAxis*.27)*slip+.073*side*die;
      const breadth=riding?1:dian?1.153:guan?1.043:zhou?.95:1+.047*sin(id*4.6);
      if(riding)pose(root,null,x,y+(u.seat??1.63),z,u.pitch||0,yaw,u.bank||0);
      else if(!death)pose(root,null,x,y+size*hip,z,0,yaw,0);
      else{
        const low=sprawl>0?.16:.172;
        const pelvis=low+(hip-low+.046*die)*cos(fall);
        pose(root,null,0,0,0,fall,heading,lean);
        let high=pelvis;
        if(!u.tower&&typeof ground==='function'){
          const dx=(ground(x+.52,z)-ground(x-.52,z))/1.04;
          const dz=(ground(x,z+.52)-ground(x,z-.52))/1.04;
          slopeNormal.set(-dx*sink,1,-dz*sink).normalize();
          groundQ.setFromUnitVectors(up,slopeNormal);
          root.premultiply(groundPlane.makeRotationFromQuaternion(groundQ));
          high/=max(.69,slopeNormal.y);
        }
        root.setPosition(x,y+size*high,z);
      }
      root.scale(guide.set(size*breadth,size,size));
      let bend=(-.094*gait-.118*thrust-.17*follow+impact*.32+.009*bounce-.28*stagger-.063*pain)*live;
      let twist=(-.135*stride-.999*aiming+(long?-.195:.173)*thrust+.034*bounce
        +dir*((long?-.33:-.65)*prep+.41*follow)+impact*side*.325)*live;
      if(riding)bend-=(u.lean||0)+.038*thrust;
      const moving=footMix*free;
      bend+=moving*(.094-(.147+.047*run+.021*variant)*forward-.035*sin(2*phase))
        +free*(.113*recoilZ+.107*(snap-impact)-.092*guard+.025*variant*(1-aiming));
      // The shoulders oppose the hips. A blow carries through the chest and
      // neck before catching up with the pelvis.
      twist+=free*((.135-.208*forward)*stride+.056*beat*footMix+.16*recoilX+.071*variant*watch);
      if(hit>0&&free&&(impulseX||impulseZ)){
        // Turn through the line of the blow, then check the motion on the
        // opposite shoulder. A strike from behind now pitches the chest down.
        const inv=1/max(.001,hypot(impulseX,impulseZ));
        const check=sin(PI*clamp((hit-.43)/.57));
        bend+=free*((.32*impact-.096*check)*impulseZ*inv-.32*impact);
        twist+=free*(.213*impact-.17*check)*impulseX*inv;
      }
      if(death){
        // Knees fold before the back, then the shoulders rebound and settle.
        const slam=smooth(death/.164)*(1-smooth((death-.177)/.315));
        bend+=sprawl*(.181*slip*(1-sink)-.122*rebound+.012*die+.153*slam);
        twist+=.215*offAxis*slam+.261*side*slip*(1-sink)+.053*variant*die;
      }
      const sway=.023*stride+free*(shift-.023*stride+.026*recoilX);
      pose(body,root,sway,.005*slip,free*(.028*recoilZ-.019*guard),bend,twist,
        .047*stride+impact*.18*side+.147*slip*side+free*(-.105*across*footMix-.24*recoilX-.07*beat*footMix-.036*rest*watch));
      if(batch){
      conceal=clamp(u.obscure||0);
      wear=clamp(.057*(1-side)+pain*.75+die*.67);
      const dye=.976+.192*variant+.097*side;
      shade.multiplyScalar(dye);
      place(chest,body);
      if(guan||dian||zhou)place(guan?jadeRobe:dian?beastPlate:redSash,body);
      if(batch.ties&&!riding&&(tall||kind===3||id%4!==1)){
        const length=tall?1.28:.96+.17*variant;
        shade.setHex(tall?0xe5ba79:id%5===3?0x95653f:color).multiplyScalar(1.24);
        pose(temp,body,0,.074,.16-(sprawl>0?.058:.004)*sink,-.092-.45*footMix-.115*stride-.046*rest*live+.22*sink,.21*side,
          .126*stride+.064*side*live+.106*recoilX);
        temp.scale(guide.set(1,length,1));
        place(batch.ties,temp);
      }
      if(lord||u.ally||u.champion) {
        shade.setHex(guan?0x137053:dian?0x584239:zhou?0x974027:healer?0xd8dac9:envoy?0xda828e:u.ally==='Gao Shun'?0x48382c:u.ally==='Zhang Liao'?0x954521:color);
        place(mantle,pose(temp,body,0,0,-.023*sprawl*die).scale(guide.set(1,1,1-.29*sink)));shade.setHex(color);
      }
      // Short glances, different for each soldier, interrupted by combat.
      const glance=sin((.63+.17*variant)*t+id*7.113);
      let scan=.33*watch*(smooth((glance-.61)*4)-smooth((-glance-.57)*4));
      let gaze=0;
      if(!archer&&u.target&&!u.target.death&&live&&attack){
        // Stay focused on a passing rider as the torso rotates into a strike.
        const dx=u.target.x-x,dz=u.target.z-z,d=hypot(dx,dz);
        const watch=smooth(attack/.177)*(1-smooth((attack-.748)/.252))*action*(1-stagger)*live;
        if(d>.29&&d<5){
          const right=dz*sy-dx*cy;
          const targetHeight=(u.target.y??y)+(u.target.riding||u.target.mounted?.655:-.075);
          gaze=watch*max(-.334,min(.344,(targetHeight-y-(riding?.69:0))/d));
          scan=scan*(1-watch)+watch*max(-.49,min(.49,right/d));
        }
      }
      const whip=hit>0?sin(PI*clamp((hit-.143)/.792))*live:0;
      pose(temp,body,0,.557+.004*bounce,-.014-.021*stagger,
        -.027-.64*bend-.093*die*sprawl-.23*stagger+.65*aiming*(u.elevation||0)+.16*snap-.11*impact
          +.033*breath*watch-.024*moving*cos(phase*2)+gaze+.069*recoilZ-.067*whip,
        -(.86+.14*aiming)*twist+.091*sin(t*.68+id)*live*(1-aiming)+(side<0?-.921:.921)*die+side*.303*die+scan+.184*recoilX
          +.135*dir*(prep-follow)-.106*side*whip,
        .09*impact+.116*die*side-.21*recoilX+.035*side*watch-.078*side*whip-.053*dir*prep);
      const width=envoy ? .92 : dian ? 1.04 : guan ? .992 : zhou ? .986 : 1+.058*sin(id*96.5);
      temp.scale(guide.set(width,1+.035*cos(id*11),width));
      if(batch===close){
        const h=guan?guanHead:dian?dianHead:zhou?zhouHead:head;
        const cycle=3.6+1.18*side,at=(t+id*1.597+.86)%cycle;
        const blink=1-smooth(Math.abs(at-.116)/.092);
        h.life.setXYZW(h.count,variant,side,max(blink,snap,die,.18*thrust),max(smooth((impact-.12)/.79),.75*thrust,.51*stagger));
      }
      if(guan||dian||zhou){
        shade.setHex(guan?0xffb7a2:dian?0xcfb395:0xefdbc6);
        place(guan?guanHead:dian?dianHead:zhouHead,temp);
      }else{
      shade.setHex(envoy?0xfff0e2:healer?0xe3cbaf:side>.39?0xffe9d8:side<-.51?0xe9d4c8:0xfff3ea).multiplyScalar(.931+.119*variant);
      place(head,temp);if(envoy||lord)place(court,temp);
      const plume=envoy?0xfee0c3:healer?0xe3d092:u.ally==='Gao Shun'?0x362d25:u.ally==='Zhang Liao'?0xffb748:
        !tall&&id%9===1?0xd8ba8a:!tall&&id%8===2?0x563429:color;
      shade.setHex(plume);
      if(tall){
        const length=healer ? .94 : lord ? [1,1.12,.95,1.055,.92][team] : envoy ? .94 : 1;
        local.copy(temp).multiply(pose(weapon,null,0,.258*(1-length),0)).scale(guide.set(envoy ? .9 : lord ? [1,1.06,1.12,.96,1.21][team] : 1,length,(team===3 ? 1.23 : 1)*(sprawl>0?1-.71*sink:1)));
        place(crest,local);
      }else{
        const length=.86+.17*variant;
        // Keep the feather pinned at the socket as it lags the footfall.
        const flick=live*(.22*gait*sin(2*phase-.7)+.09*rest+.32*snap);
        local.copy(temp).multiply(pose(weapon,null,0,.262,0,flick,.25*sin(id*45),.14*stride))
          .scale(guide.set(.9+.22*side,length,length)).multiply(weapon.makeTranslation(0,-.262,0));
        place(tuft,local);
      }
      if(!envoy&&(tall||(batch===close&&id%3))){
        let h=healer?1.53:lord?[.8,1.17,.76,.92,.56][team]:u.ally==='Zhang Liao'?1.24:tall?.68:.36+.17*variant;
        local.copy(temp).multiply(pose(weapon,null,0,.043*(1-h),-.004,-.025*bounce,0,.044*stride)).scale(guide.set(.924+.166*side,h,1));
        shade.setHex(healer?0xe4dad1:team===3?0x4e2d21:id%11===1?0x5a4741:0x302320);
        place(beard,local);
      }
      }
      shade.setHex(color).multiplyScalar(dye);
      const lowerDye=id%7;
      if(!tall){
        if(lowerDye===0)shade.setHex(0x977862);
        else if(lowerDye===1)shade.setHex(0x5f4a3f);
        else if(lowerDye===2)shade.multiplyScalar(.58);
      }
      const hasEarth=!u.tower&&!riding&&die<.9&&typeof ground==='function';
      const step=batch===close&&!riding&&!u.tower&&!death?
        steps(u,t,phase,Math.abs(speed),across,forward,cy,sy,size,breadth):null;
      const legPhase=step?step.p:phase;
      const jogging=step?step.run:run;
      const weight=step?step.weight*(1-.29*stagger):footMix;
      const lateral=step?step.a:across,advance=step?step.f:forward;
      for(let s of [-1,1]){
        if(riding){
          from.set(.139*s,.002,0);
          knee.set(.408*s,-.356,-.312);
          grip.set(.416*s,-.807,-.098);
          section(thigh,root,from,knee,.422);
          section(shin,root,knee,grip,.422);
          place(shoe,pose(temp,root,grip.x,grip.y,grip.z,.107,-s*.17,-s*.085));
          continue;
        }
        // Use measured travel up close, simulation cadence farther away.
        // Return the swinging foot with matching end velocities. Running
        // includes a short flight and walking includes double support.
        const half=step?step.half:1.71-.456*run;
        let d=(legPhase+(s>0?PI:0)+half)%tau;
        if(d<0)d+=tau;
        d-=half;
        const swing=clamp((d-half)/(tau-2*half)),arc=sin(PI*swing);
        const travel=(d-tau*smooth(swing))*weight*(step?step.radius:1/3.43)/size;
        const recoilStep=s*(impulseX||side)>0?.073*snap:0;
        const lift=max(recoilStep,(.114+.127*jogging)*arc*arc*(1+.53*cos(swing*PI))*weight*(1-.31*Math.abs(lateral)));
        from.set(s*.104+shift,0,.047*stride*s*advance);
        const brace=s*((.108+.036*side)*(1-weight)+.062*guard+.105*thrust+.036*stagger)*live;
        const slide=-travel*lateral/breadth;
        const spread=step?min(.177,Math.abs(lateral)*weight*(.042+step.radius*half/(size*breadth))):.071*Math.abs(across)*footMix;
        // Lateral shuffles pass in front and behind, never through one another.
        const widen=(.032+.023*variant+.035*prep+.021*guard+.019*thrust)*(1-weight)*live;
        grip.set(s*(.116+widen+.023*guard+.069*die+.043*slip+spread
            +max(-.044-spread,s*slide*(step?1:.59))),(.1+lift-hip+.256*die+.016*slip)*live-.803*die-.198*lean*s,
          travel*advance+brace+.064*s*Math.abs(lateral)*weight-.056*thrust-.22*die*max(0,s*side));
        if(step)plant(s>0?step.right:step.left,grip,swing,u,s,sy,cy,size,breadth,
          weight*(1-.58*stagger)*(1-.69*thrust));
        const folded=death?clamp(.24+.44*s*side+.34*sin(3.817*id+s*.92)):0;
        if(death){
          // One leg usually straightens as the other yields to the fall.
          // Use the projected ankle radius to preserve both shin lengths.
          const sweep=.083*variant+offAxis*.076;
          const reach=.834-.177*folded*folded;
          const dx=s*(.075+.113*folded+.048*sin(id*37.42)) + sweep;
          const end=-sqrt(max(.312,reach*reach-dx*dx-.0036));
          grip.x+=sink*(dx-s*.081);
          grip.y+=sink*(.803+end+.198*lean*s);
          grip.z+=(.22*max(0,s*side)+(sprawl>0?.057:-.004))*die;
        }
        const toe=-s*(.123-.071*weight+(.27+.7*folded-.18*variant)*die)-.208*lateral*weight;
        let ankle=arc*arc*(-.177-.83*cos(PI*swing))*advance*weight*(.814+.186*jogging)+(sprawl>0?.23+.25*side:-.89-.23*side)*die,bank=.21*die*side;
        if(hasEarth){
          const theta=yaw+toe,fx=sin(theta),fz=cos(theta);
          const wx=x+size*(grip.x*breadth*cy+grip.z*sy),wz=z+size*(grip.z*cy-grip.x*breadth*sy);
          const weight=live*live;
          if(batch===close){
            // Project heel, toe and both side edges onto the same terrain triangles
            // rendered by the world. Let the planted sole take the local incline.
            const midX=wx-fx*.059*size,midZ=wz-fz*.059*size,L=.148*size,W=.072*size;
            const front=ground(midX-fx*L,midZ-fz*L),back=ground(midX+fx*L,midZ+fz*L);
            const left=ground(midX-fz*W,midZ+fx*W),right=ground(midX+fz*W,midZ-fx*W);
            const dx=(right-left)/(2*W),dz=(back-front)/(2*L);
            const y0=max(front+back,left+right)*.5+dz*.059*size;
            let drop=(y0-y)/size+.1*(sqrt(1+dx*dx+dz*dz)-1);
            grip.y+=weight*max(-.28,min(.32,drop));
            ankle-=weight*Math.atan(dz);
            bank=weight*Math.atan(dx/sqrt(1+dz*dz));
          }else grip.y+=weight*max(-.26,min(.27,(ground(wx,wz)-y)/size));
        }
        if(death){
          const e=pose(temp,root,grip.x,grip.y,grip.z,ankle,toe,bank).elements;
          let raise=-min(support(e,u,0,-.1,-.207),support(e,u,0,-.1,.089),
            support(e,u,-.073,-.1,-.059),support(e,u,.073,-.1,-.059),
            support(e,u,0,.05,-.063),support(e,u,0,.05,.063),support(e,u,0,-.038,-.199));
          if(raise<0)raise*=smooth((death-.61)/.28);
          const k=raise/(size*size),r=root.elements;
          grip.x+=r[1]*k/(breadth*breadth);grip.y+=r[5]*k;grip.z+=r[9]*k;
        }
        pole.set(.142*s+.305*lateral*weight+die*s*(sprawl<0?1.31:.4+.78*folded),0,-1+(sprawl<0?1.062:0)*die);
        limb(thigh,shin,root,from,grip,.422);
        place(shoe,pose(temp,root,grip.x,grip.y,grip.z,ankle,toe,bank));
      }
      shade.setHex(color).multiplyScalar(dye);
      }
      if(archer){
        place(quiver,pose(temp,body,0,0,-.068*die));
        const elevation=min(1.24,max(-1.24,u.elevation||0));
        const tension=smooth((attack-.185)/.392)*(1-smooth((attack-.62)/.052))*live*action;
        const recoil=smooth((attack-.62)/.115)*(1-smooth((attack-.765)/.235))*live*action;
        const draw=.135+.531*tension;
        const resting=1-aiming;
        const pitch=elevation*aiming-.256*resting*live-.073*recoil;
        const bowY=.58-.042*cos(elevation)+.666*sin(elevation);
        const bowZ=-.07-.042*sin(elevation)-.666*cos(elevation);
        pose(weapon,root,-.105*aiming-(.326+.164*die)*resting,bowY*aiming+(.143-.045*stride)*resting,
          bowZ*aiming-.245*resting,pitch,.22*resting*live,.276*resting*live-.057*recoil);
        if(death)release(weapon,u,releaseAt,dropped,-.62*sprawl,.12,-.37*sprawl,-.697,.697,.038,-PI*.5*sprawl,size);
        place(bow,weapon);
        leftGrip.setFromMatrixColumn(weapon,1).normalize();
        rightGrip.copy(leftGrip);
        // Draw both string segments directly to the moving arrow nock.
        other.set(0,.042,draw);
        for(let s of [-1,1]){
          from.set(0,s*.69,.135);
          section(cord,weapon,from,other,1);
        }
        if(attack>.166&&attack<.62&&death<.061)place(nocked,pose(shaft,weapon,0,.042,draw));
        toBody.copy(body).invert().multiply(weapon);
        grip.set(0,.042,draw).applyMatrix4(toBody);
        other.setFromMatrixPosition(toBody);
        const touch=smooth((attack-.042)/.144)*(1-smooth((attack-.62)/.062))*live*action;
        axis.set(.298+.142*die,.176+.049*stride,-.164);
        axis.lerp(guide.set(.19,.539,-.056),recoil);
        grip.lerp(axis,1-touch);
      }else if(long){
        if(riding){
          // A couched lance follows the saddle. Only the striking hand drives
          // the shaft; the other remains free for the reins.
          grip.set(.344+.032*thrust,.202+.041*prep-.023*impact,-.113-.438*thrust+.105*prep);
          guide.set(.13+.045*prep,.54-.728*thrust+.34*prep-.096*follow,-.89-.11*thrust).normalize();
          quat.setFromUnitVectors(up,guide);
          weapon.makeRotationFromQuaternion(quat).scale(delta.set(1,tall?1.15:1.25,1)).setPosition(grip).premultiply(root);
          if(batch){
            toBody.copy(body).invert().multiply(root);
            grip.applyMatrix4(toBody);
            other.set(-.134,.191,-.384).applyMatrix4(toBody);
          }
        }else{
          // Both hands are derived from a single shaft, even mid-thrust.
          // Tuck the butt under the rear elbow and lift the point when
          // stepping through a packed rank. Both hands follow that shaft.
          const retreat=smooth((u.backstep||0)*6);
          let arc=.44+.37*gait*(1-thrust)+.97*thrust+(.44*Math.abs(dir)-.31)*prep+.24*guard+.18*follow
            +free*(-.14-.253*gait-.202*retreat+.083*variant+.043*rest+.073*stride+.24*snap-.36*stagger);
          let sweep=.115+.193*thrust+.43*guard+(.197-dir*.285)*prep+.195*dir*follow
            +free*(.017+.071*side+.031*bounce-.039*stride-.191*guard-.141*snap);
          const liftPole=clamp(u.raisePole||0)*free;
          arc+=(.093-arc)*liftPole;
          sweep+=(-.084-sweep)*liftPole;
          guide.set(-sin(sweep),cos(arc)*cos(sweep),-sin(arc)*cos(sweep));
          guide.lerp(axis.set(.16+.18*side,.99,-.065),die).normalize();
          grip.set(.284-.093*thrust+.063*prep+.207*die,.14+.18*thrust+.05*guard+.045*stride+.052*prep-.048*impact,
            -.104-.156*thrust+.086*prep-.076*guard-.088*die);
          grip.x+=free*(-.059+.016*side-.018*guard);
          grip.y+=free*(.018*variant+.013*breath+.043*guard-.024*stride-.066*stagger);
          grip.z+=free*(-.046+.054*stride-.02*guard+.057*impact)-.051*liftPole;
          other.copy(grip).addScaledVector(guide,.492-.159*thrust-.164*die-.046*free);
          quat.setFromUnitVectors(up,guide);
          weapon.makeRotationFromQuaternion(quat).setPosition(grip).premultiply(body);
        }
        if(!batch){
          base.set(0,tall?1.407:1.45,0).applyMatrix4(weapon);
          tip.set(tall?-.067:0,tall?1.984:1.817,0).applyMatrix4(weapon);
          return true;
        }
        if(death)release(weapon,u,releaseAt,dropped,sprawl*(.655+.077*side),.21,.24*sprawl+.123*variant,-.819,tall?1.98:1.82,.049,.189*variant,size);
        place(tall?glaive:spear,weapon);
        rightGrip.setFromMatrixColumn(weapon,1).normalize();
        if(riding)leftGrip.setFromMatrixColumn(root,1).normalize();
        else leftGrip.copy(rightGrip);
      }else{
        const sidecut=Math.abs(dir);
        grip.set(.339+.12*dir*prep-.192*thrust-.222*dir*follow+.145*die,
          .155+.043*stride+(.551-.258*sidecut)*prep+.306*thrust+.216*guard-.107*die,
          -.207-.164*thrust-.078*guard-.044*prep-.083*die);
        grip.x+=free*(-.038+.034*side-.023*guard);
        grip.y+=free*(.016*breath+.036*variant-.126*guard-.023*stride-.051*stagger+.064*snap);
        grip.z+=free*(.124*stride+.018*rest+.038*snap);
        const pitch=(-.73-.092*stride+(.98-1.242*sidecut)*prep-.784*thrust-1.04*follow+.52*guard)*live
          +free*(.219+.186*variant-.45*guard+.067*rest+.128*stride+.176*snap-.54*stagger);
        const sweep=(-.26+.28*thrust)+dir*(-.72*prep+.79*follow)+free*(.179+.165*side+.157*stride+.24*guard);
        const roll=-.175+.165*thrust-.33*dir*prep+.328*dir*follow+.37*guard+.24*side*die
          +free*(-.115*side-.551*guard+.049*bounce);
        pose(weapon,body,grip.x,grip.y,grip.z,pitch,sweep,roll);
        if(!batch){
          base.set(0,.13,0).applyMatrix4(weapon);
          tip.set(0,.978,-.104).applyMatrix4(weapon);
          return true;
        }
        if(death)release(weapon,u,releaseAt,dropped,sprawl*(.587+.07*side),.21,.67*sprawl+.31*variant,-.19,.97,.047,.156*side,size);
        place(dao,weapon);
        rightGrip.setFromMatrixColumn(weapon,1).normalize();
        const tight=batch===close&&!death?leftFile(u,list,cy,sy):0;
        if(kind===3){
          other.set(-.334+.068*tight,.25-.042*stride,-.281-.052*tight);
          pose(weapon,body,other.x,other.y,other.z,(.06*gait+.038*bounce)*live-.20*die,-.76+.12*bounce*live,.082);
          if(death)release(weapon,u,releaseAt,dropped,-.614*sprawl,.07,-.196*sprawl+.092*variant,-.939,2.28,.047,-PI*.5*sprawl,size);
          place(staff,weapon);
          if(death)weapon.scale(guide.set(1-.94*releaseAt,1,1));
          batch.offset.setX(flag.count,Math.round(32*releaseAt)+faction(color)*200/1024);
          place(flag,weapon);
        }else{
          const cover=guard,brace=tight*(1-cover);
          other.set(-.298+.18*cover-.071*thrust-.176*die-.021*stride+.137*brace,
            .167+.241*cover+.072*thrust-.051*die+.018*bounce+.049*side-.079*snap-.051*stagger,
            -.248-.137*cover-.079*stride+.127*follow+.064*impact-.099*brace);
          pose(weapon,body,other.x,other.y,other.z,.097*live-.136*cover+.215*snap,
            (.55+.178*variant)*(1-cover)-.14*stride+.21*prep+.51*follow+.18*recoilX-.43*brace,
            .102*side+.14*stride-.18*cover);
          if(death)release(weapon,u,releaseAt,dropped,-sprawl*(.756+.08*variant),.218+.23*side,.73*variant,-.355,.355,.032,.046*side,size,true);
          place(shield,weapon);
        }
        leftGrip.setFromMatrixColumn(weapon,1).normalize();
      }
      if(!tall&&id%7===3)shade.setHex(0xd4b283);
      for(let s of [-1,1]){
        from.set(s*.225,.456,0);
        if(archer&&s>0)pole.set(.61,-1+1.19*aiming,.6+.68*aiming-.76*die);
        else if(long&&!riding&&s<0)pole.set(-.56,-.84+.43*guard,-1.02+.32*thrust);
        else pole.set(s*(.56+.21*thrust+.37*prep+.19*guard),-1+.57*prep+.41*guard,.83+.16*stride);
        const target=s===1?grip:other;
        if(death){
          const curl=clamp(.51+.35*sin(54.11*id+s*1.77)+.29*variant);
          const fan=sin(sink*PI);
          const releaseHand=smooth((death-.098)/.659);
          const reach=.585-.143*curl;
          const angle=-.569+.654*s*side+.499*variant+.253*fan;
          target.lerp(guide.set(s*(.225+reach*cos(angle)),.456+reach*sin(angle),
            (.109-.213*fan)*sprawl),releaseHand);
          if(sink>.24){
            const gap=support(body.elements,u,target.x,target.y,target.z);
            if(gap<.061*size){
              const e=body.elements,d=(.061*size-gap)/(size*size);
              target.x+=e[1]*d/(breadth*breadth);target.y+=e[5]*d;target.z+=e[9]*d;
            }
          }
          pole.lerp(guide.set(s*(.39-.97*sin(angle)),-.43-.61*cos(angle),-.198*sprawl),sink);
        }
        limb(shoulder,arm,body,from,target,.31);
        if(glove){
          const shaftY=s===1?rightGrip:leftGrip;
          palm.copy(target).applyMatrix4(body);
          handZ.copy(knee).applyMatrix4(body).sub(palm);
          handX.crossVectors(shaftY,handZ);
          if(handX.lengthSq()<1e-8)handX.crossVectors(shaftY,Math.abs(shaftY.y)<.94?up:axis.set(1,0,0));
          handX.normalize();handZ.crossVectors(handX,shaftY);
          temp.makeBasis(handX,shaftY,handZ).setPosition(palm);
          temp.scale(guide.set(size,size,size));
          place(glove,temp);
        }
      }
  }
  function sync(units,t,camera) {
    for(const m of all)m.count=0;
    clock.value=t;
    if(camera?.isCamera)frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const eye=camera?.position||up;
    for(let i=0;i<min(units.length,capacity);i++){
      const u=units[i],d2=bound.center.set(u.x,u.y+1,u.z).distanceToSquared(eye);
      if(d2>441&&camera?.isCamera&&!frustum.intersectsSphere(bound))continue;
      const batch=d2<156.25?close:far;
      if(u.death===1&&restorePose(u,batch))continue;
      collect=u.death>.37;used=0;
      articulate(u,t,batch,null,null,units);
      if(collect){settle(u,batch);collect=false}
    }
    for(const m of all){
      m.visible=m.count!==0;
      if(m.visible){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.condition.needsUpdate=true}
    }
    close.offset.needsUpdate=far.offset.needsUpdate=true;
    for(const h of faces)if(h.count)h.life.needsUpdate=true;
  }
  sync.weaponLine=(u,t,base,tip)=>{
    if(!u||u.death||u.kind===5)return false;
    return articulate(u,t,null,base,tip);
  };
  return sync;
}

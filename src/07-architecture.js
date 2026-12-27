// Central Plains settlements. All wood, brick, glaze, silk and lattice patterns are drawn here.
function makeSite(T,kind,color,glyph,seed){
  let state=seed|0;
  const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296),
        tau=Math.PI*2, sin=Math.sin,cos=Math.cos,abs=Math.abs,ceil=Math.ceil,max=Math.max;
  const group=new T.Group(), main=new T.LOD(),gate=kind==='city'?new T.Group():null,colliders=[];
  group.add(main);
  if(gate){group.add(gate);gate.visible=false;}
  const culture={
    魏:[0x454f60,0x284161,0xd8b571,0x793629],
    蜀:[0x3e6356,0x326556,0xeabc66,0x774929],
    吳:[0x645453,0x85371e,0xe5b160,0x99311e],
    賊:[0x4f4952,0x45374a,0xaa8752,0x6a3227]
  }[glyph]||[0x495262,0x255053,0xd5a457,0x9a301d];
  const [slate,teal,brass,red]=culture,dark=0x382620,wood=0x70432c,oak=0x986444,
    ash=0x827f79,cap=0xa8a091,plaster=0xd7c49d,black=0x222329;
  // Roof proportions and local trades survive a change in the garrison.
  const region=((seed|0)-134+999)%3,city=kind==='city',villageSite=kind==='village';
  const limewash=[0xcabda2,0xd4bd93,0xe2d6ba][region],lintel=[0x453630,0x65452a,0x46332d][region],
    portico=[0x442b20,0x483333,0x813e28][region],houseTile=[0x505559,0x615f4f,0x545559][region],
    shopCloth=[0x8b4437,0x355f5b,0x866234,0x33495a],flues=[],fires=[];
  const title=kind==='arch'?'虎牢關':(['許昌','新野','建業','桃谷','白葦','官渡'][seed-134]||glyph);
  const materials=makeSite.atlas||(makeSite.atlas=new Map()),lights=[],glow=[],wind=makeSite.wind||(makeSite.wind={value:0});
  // A fixed grain field lets moss and run-off cross masonry courses and
  // painted surfaces, without tiling in step with the modular buildings.
  function patina(){
    if(makeSite.grime)return makeSite.grime;
    const n=256,bytes=new Uint8Array(n*n*4),seeds=new Float32Array(n*n);
    let key=53419;
    for(let i=0;i<seeds.length;i++)seeds[i]=(key=Math.imul(key,1664525)+1013904223>>>0)/4294967296;
    const layer=(u,v,w,h=w)=>{
      let x=u*w,y=v*h,i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
      a=a*a*(3-2*a);b=b*b*(3-2*b);
      let sample=(l,k)=>seeds[(l&(w-1))+(k&(h-1))*256];
      return (1-b)*((1-a)*sample(i,j)+a*sample(i+1,j))+b*((1-a)*sample(i,j+1)+a*sample(i+1,j+1))
    };
    const cap=k=>Math.min(255,max(0,255*k));
    for(let i=0;i<n*n;i++){
      let u=(i%256)/256,v=(i>>8)/256;
      let body=layer(u,v,4),worn=layer(u,v,16),tiny=layer(u,v,64),pepper=seeds[i];
      let drift=u+.026*body+.01*worn;
      let drops=.64*layer(drift,v,64,4)+.36*layer(drift,v,128,8);
      bytes[i*4]=cap(.64*body+.27*worn+.09*tiny);
      bytes[i*4+1]=cap(.25*layer(u,v,8)+.29*layer(u,v,32)+.24*tiny+.22*pepper);
      bytes[i*4+2]=cap(drops);
      bytes[i*4+3]=cap(.44*tiny+.2*layer(u,v,128)+.36*pepper);
    }
    const m=new T.DataTexture(bytes,n,n,T.RGBAFormat);
    m.wrapS=m.wrapT=T.RepeatWrapping;m.magFilter=T.LinearFilter;
    m.minFilter=T.LinearMipmapLinearFilter;m.generateMipmaps=true;m.needsUpdate=true;
    return makeSite.grime=m;
  }
  const damp=makeSite.damp||(makeSite.damp={value:0});
  const castLight=makeSite.castLight||(makeSite.castLight={value:0});
  function ageMaterial(m,name){
    const face=name==='brick'||name==='pavement',painted=name==='grain',rooftop=name==='tile';
    m.onBeforeCompile=shader=>{
      shader.uniforms.mottling={value:patina()};
      shader.uniforms.soaked=damp;shader.uniforms.flameLight=castLight;
      shader.uniforms.surface={value:new T.Vector3(face?1:0,painted?1:0,rooftop?1:0)};
      shader.vertexShader='varying vec3 fabric; varying vec2 stoneUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      fabric=position;
      vec2 upright=vec2(position.x+position.z,position.y);
      stoneUV=mix(upright,position.xz,step(.68,abs(normal.y)));
      `);
      shader.fragmentShader='uniform sampler2D mottling;uniform vec3 surface;uniform float soaked,flameLight; varying vec3 fabric;varying vec2 stoneUV;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
       vec4 wash=texture2D(mottling,stoneUV*.113);
       vec4 fleck=texture2D(mottling,stoneUV*vec2(.71,.63));
       float patina=.43*wash.r+.24*wash.g+.19*fleck.g+.14*fleck.a;
       float runoff=smoothstep(.48,.9,wash.b+.28*(wash.g-.55)+.15*(fleck.b-.5));
       float groundFilm=1.-smoothstep(.0,1.84,fabric.y+1.14*(wash.r-.5));
       float under=1.-smoothstep(.21,1.23,abs(fabric.y-5.04));
       float mortar=1.-smoothstep(.47,.83,patina+wash.b*.18);
       float pale=smoothstep(.61,.82,patina+.18*(fleck.r-.5));
       float drips=runoff*(.25+.55*under)*surface.x;
       float mildew=smoothstep(.56,.81,.28*wash.g+.33*fleck.g+.31*wash.r+.14*fleck.a+.12*wash.b);
       vec3 albedo=diffuseColor.rgb;
       albedo*=.54+.88*patina+.11*(fleck.a-.5);
       albedo*=1.-.31*groundFilm-.52*drips-.19*soaked-.15*mortar;
       vec3 moss=vec3(.062,.066,.029)*(.48+fleck.a);
       float growth=groundFilm*surface.x+surface.z*.41+.26*surface.x;
       albedo=mix(albedo,moss,min(.84,growth*(mildew+.61*runoff)));
       albedo+=vec3(.135,.12,.09)*pale*(.45+.54*surface.x);
       float chipped=smoothstep(.68,.79,patina+.21*(fleck.b-.48));
       albedo=mix(albedo,vec3(.19,.109,.063),.49*chipped*surface.y);
       diffuseColor.rgb=albedo;
      `)
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+.19*(wash.g-.44)-soaked*(.14+.31*fleck.g),.23,.98);
      `).replace('#include <opaque_fragment>',`
        vec3 gate=vec3(abs(fabric.x)-8.39,fabric.y-4.06,abs(fabric.z-32.)-3.94);
        float torchCast=max(0.,1.-dot(gate,gate)*.156);
        outgoingLight+=flameLight*torchCast*torchCast*diffuseColor.rgb*vec3(1.74,.448,.064);
        #include <opaque_fragment>
      `)
    }
  }
  function material(name){
    const key=name==='silk'?name+color+glyph:name==='plaque'?name+title+teal:name==='edict'?name+region:name;
    if(materials.has(key))return materials.get(key);
    let map=null;
    if(typeof document!=='undefined' && name!=='solid' && name!=='metal' && name!=='light' && name!=='folk'){
      const canvas=document.createElement('canvas'),n=name==='brick'||name==='tile'||name==='plaque'||name==='shop'||name==='clay'||name==='pavement'||name==='grain'||name==='silk'||name==='panel'||name==='garden'||name==='reed'||name==='edict'?512:256;
      canvas.height=n;canvas.width=name==='silk'?n*2:n;
      const g=canvas.getContext('2d'), rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
      let a=87; const r=()=>((a=Math.imul(a,1103515245)+12345>>>0)/4294967296);
      const line=(x,y,xx,yy,c,w=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(xx,yy);g.lineWidth=w;g.strokeStyle=c;g.stroke();};
      const fade=(x,y,w,h,vertical,stops)=>{
        let f=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
        for(let i=0;i<stops.length;i++)f.addColorStop(i/(stops.length-1),stops[i]);
        rect(x,y,w,h,f);
      };
      rect(0,0,n,n,'#f9f6f2');
      if(name==='brick'||name==='pavement'){
        const paving=name==='pavement',rows=paving?6:13,cols=paving?4:6;
        const dh=n/rows;
        rect(0,0,n,n,paving?'#4e463d':'#716b61');
        for(let j=0;j<rows;j++){
          let offset=(j%2)*.51*n/cols;
          let edges=[offset];
          for(let i=1;i<cols;i++)edges.push(offset+(i+r()*.39-.2)*n/cols);
          edges.push(n+offset);
          for(let i=0;i<cols;i++){
            const w=edges[i+1]-edges[i],l=72+r()*23,age=r();
            let y=j*dh,h=dh-1.9;
            let shade='hsl('+(r()<.61?31:208)+','+(3+r()*9)+'%,'+l+'%)';
            for(let p=0;p<=(i===cols-1?1:0);p++){
              let x=edges[i]+.91-n*p;
              rect(x,y+.91,w-1.78,h,shade);
              line(x+2,y+1.67,x+w-3,y+1.67,'#fff9',1.54);
              line(x+.9,y+1.2,x+.9,y+h,'#f1e5d29a',1.48);
              fade(x,y+1,w-2,h,true,['#ffffff09','#0000','#0001','#2c211341']);
              for(let k=0;k<34;k++){
                let X=x+r()*(w-3),Y=y+(r()<.5?0:h);
                rect(X,Y-r()*2,1+r()*3,.42+3*r(),r()<.43?'#61564161':'#f6efdf99');
              }
              if(age<.58){
                let a=x+r()*(w-4),b=y+1;
                for(let k=0;k<6;k++){
                  let A=a+7*r()-3.7,B=b+r()*h*.16;
                  line(a,b,A,B,'#54453466',.68+r());line(a+1,b,A+1,B,'#f1efe550',.9);a=A;b=B;
                }
              }
            }
          }
        }
        for(let i=0;i<1300;i++){
          let x=r()*n,y=r()*n,d=5+r()*29;
          for(let t=0;t<9;t++){
            let a=x+(r()-.5)*d,b=y+(r()-.5)*d;
            rect(a,b,.9+r()*3,1+r()*5,r()<.52?'#30362231':'#fffdda37');
          }
        }
        for(let i=0;i<34;i++){
          let x=n*r(),y=n*r(),w=r()*26+5,h=r()*71+9;
          fade(x,y,w,h,true,['#24180829','#48312617','#24190901']);
          for(let l=0;l<7;l++)fade(x+w*r(),y,r()*4,h*(1+r()*.7),true,['#1819201c','#28251e00']);
        }
      }else if(name==='tile'){
        for(let i=0;i<8;i++){
          const x=i*64;
          fade(x,0,64,n,false,['#868282','#bbbcc1','#e8e9ec','#dddde3','#a09da1','#565355','#8e8c8d','#f7f9fa','#464343']);
          for(let j=0;j<8;j++){
            let y=j*64;
            fade(x,y,46,64,true,['#07090c93','#0002','#0001','#0000']);
            rect(x,y+62,45,2,'#ffffff88');
            fade(x+46,y+25,18,64,true,['#0008','#0002','#0000','#0000']);
            rect(x+46,y+24,17,2,'#ffffffe0');
          }
        }
      }else if(name==='garden'){
        g.clearRect(0,0,n,n);
        // The two halves hold hand-built hanging vines and a spray of leaves.
        const leaf=(x,y,angle,length,w,tone)=>{
          g.save();g.translate(x,y);g.rotate(angle);
          let f=g.createLinearGradient(0,0,0,length);
          f.addColorStop(0,'#544b3a');f.addColorStop(.7,tone);f.addColorStop(1,'#f9db95');
          g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-w,length*.13,-w,length*.69,0,length);
          g.bezierCurveTo(w,length*.68,w*.94,length*.07,0,0);g.fillStyle=f;g.fill();
          line(0,0,-.9,length*.73,'#decb918d',.67);
          g.restore();
        };
        const tones=['#e5dfbd','#c0bd9b','#908863','#edecc7','#dac688','#877553','#eeeccd','#dedea8'];
        for(let k=0;k<2;k++){
          g.save();g.translate(0,k*256);g.beginPath();g.rect(0,1,512,254);g.clip();
          if(k===0){
            for(let i=0;i<42;i++){
              let x=20+i*11.7+12*r(),y=2,s=.4+(i%3===0?.19:r())*.67,l=13+11*r();
              for(let j=0;j<l;j++){
                let t=j/l,a=x+(r()-.5)*17+cos(j*.53+i)*5,b=y+7.2*s;
                line(x,y,a,b,'#665239',1.7-t);
                let d=1.14*(j%2?-1:1)*(1-.68*t);
                let size=(.64+r()*.67)*(1-.52*t);
                leaf(a,b,d+(r()-.5)*1.1,18*size,9*size,tones[(r()*8)|0]);
                x=a;y=b;
              }
            }
          }else{
            for(let a=0;a<21;a++){
              let x=256,y=164,theta=4.78+4.67*(r()-.5),l=10+r()*13;
              let scale=.52+.58*r();
              for(let j=0;j<l;j++){
                let u=x+cos(theta)*9.6*scale,v=y+sin(theta)*4.95*scale;
                line(x,y,u,v,'#5d4732',2.5-j/l*1.7);
                theta+=(r()-.5)*.72;
                if(j>l*.36)for(let k of [-1,1]){
                  let b=theta+k*(.42+.73*r()),px=u+cos(b)*12,py=v+sin(b)*8;
                  for(let i=0;i<4;i++){
                    let angle=(r()-.5)*4.56,w=16*r();
                    const xx=px-w*sin(angle),yy=py+w*cos(angle);
                    line(u,v,xx,yy,'#5b4a34',.87);
                    const s=.52+r()*.73;
                    leaf(xx,yy,angle,16*s,7*s,tones[(r()*8)|0]);
                  }
                }
                x=u;y=v;
              }
            }
          }
          g.restore();
        }
        g.save();g.beginPath();g.rect(0,256,512,256);g.clip();g.globalCompositeOperation='destination-in';
        let halo=g.createRadialGradient(256,388,79,256,388,248);
        halo.addColorStop(.2,'rgba(255,255,255,1)');halo.addColorStop(1,'rgba(255,255,255,0)');
        g.fillStyle=halo;g.fillRect(0,256,512,256);g.restore();
      }else if(name==='reed'){
        rect(0,0,n,n,'#59422b');
        for(let j=4;j>=-1;j--){
          for(let i=0;i<616;i++){
            let x=r()*512,y=j*128+r()*18,f=x+r()*32-14;
            let b=y+118+42*r();
            let c=g.createLinearGradient(0,y,0,b);
            c.addColorStop(.01,'#20170e');
            c.addColorStop(.61,['#c28d56','#9c7949','#e2b97c','#856237','#bd9563'][i%5]);
            c.addColorStop(.96,'#633d20');
            line(x,y,f,b,c,2+r()*5);
          }
          line(0,j*128+46,n,j*128+46,'#332519',6);
          line(0,j*128+44,n,j*128+44,'#b79667',2);
        }
      }else if(name==='grain'){
        rect(0,0,n,n,'#eee4da');
        let knots=Array.from({length:14},()=>[n*r(),n*r(),r()*9+3]);
        for(let i=0;i<816;i++){
          const Y=n*r(),a=r()*3;
          const f=g.createLinearGradient(0,Y,n,Y);
          f.addColorStop(0,'#4d2d0a06');f.addColorStop(r(),'rgba(74,45,10,'+(r()*.28)+')');f.addColorStop(1,'#4d2d0a06');
          g.beginPath();
          for(let x=0;x<n+5;x+=5){
            let y=Y+.8*sin(x*.061+Y*.13)+a*sin(x*.0123);
            for(let [u,v,d] of knots){
              if(abs(y-v)<d*3&&abs(x-u)<d*5)y+=Math.sign(y-v)*d*.73*Math.exp(-((x-u)**2*.125+(y-v)**2)/(d*d));
            }
            g.lineTo(x,y)
          }
          g.strokeStyle=f;g.lineWidth=.28+r()*2;g.stroke()
        }
        for(let i=0;i<1194;i++){
          let x=n*r(),y=n*r();
          line(x,y,x+1+r()*37,y+r()-.5,i%3?'#f9efd642':'#140e0655',r()*1.6);
        }
        for(let [x,y,d] of knots)for(let j=1;j<7;j++){
          g.beginPath();g.ellipse(x,y,d*(.42+j*.31),d*j*.153,0,0,tau);
          g.strokeStyle=j%2?'#3b260f51':'#fff5d555';g.lineWidth=1.4;g.stroke()
        }
      }else if(name==='clay'){
        rect(0,0,n,n,'#f6f4ef');
        for(let j=0;j<4000;j++){
          let x=n*r(),y=n*r(),w=3+27*r();
          rect(x,y,w,1+r()*6,j%2?'#6548230b':'#a5835909');
        }
        for(let i=0;i<23;i++){
          let x=n*r(),y=n*r();
          for(let j=0;j<6;j++){
            const a=x+(r()-.45)*13,b=y+r()*11;
            line(x,y,a,b,'#61472e3b',.69);
            if(r()>.54)line(x,y,x+10*r(),y+13*r(),'#6a573734',.62);
            x=a;y=b;
          }
        }
        for(let i=0;i<140;i++){
          const x=r()*n,y=r()*n;
          for(let j=0;j<14;j++)rect(x+r()*16,y+r()*10,1+5*r(),2+r()*7,'#543c1c12');
        }
      }else if(name==='shop'){
        for(let i=0;i<8;i++){
          const x=i*64;
          rect(x,0,64,n,['#813f22','#3d4d3a','#5e3024','#32434d'][i%4]);
          for(let j=0;j<62;j++){
            const y=n*r();rect(x+2,y,60,2+r()*6,'#311e1521');
          }
          g.strokeStyle='#ebc371';g.lineWidth=1.7;g.strokeRect(x+3,14,58,484);
          g.strokeStyle='#ad7840';g.lineWidth=1.2;g.strokeRect(x+6,24,52,464);
          g.save();g.translate(x+32,256);g.scale(1,2.56);
          g.font='bold 42px STKaiti,KaiTi,"Songti SC",serif';g.textAlign='center';g.textBaseline='middle';
          let label=['酒肆','藥鋪','陶器','布帛','鐵器','穀米','魚市','食肆'][i];
          for(let k=0;k<2;k++){
            g.fillStyle='#1f1208';g.fillText(label[k],.8,1+(k-.5)*56);
            g.fillStyle='#f6da91';g.fillText(label[k],0,(k-.5)*56);
          }
          for(let k of [-1,1]){
            g.save();g.translate(0,k*71);g.rotate(Math.PI*.25);g.strokeRect(-6,-6,12,12);g.restore();
          }
          g.restore();
        }
      }else if(name==='edict'){
        rect(0,0,n,n,'#2b1a11');
        const notices=[
          ['募士','令郡縣募材官騎士','能射善騎者詣軍府','將吏以時給糧','守城有功者賞'],
          ['安民','令吏士護民田廬','不得擅取芻粟','流民願耕者給種','有功於民者賞'],
          ['津令','津吏驗符而渡','晝通商旅夜息舟楫','舟師聽鼓而發','不得妄取漁貨']
        ];
        const titles=[notices[region],['市令','日中為市','百工各陳其器','平斗斛正權衡','軍吏毋擾商旅']];
        for(let i=0;i<2;i++){
          const y=i*n/2;
          g.save();g.translate(0,y);
          for(let j=0;j<20;j++){
            const x=j*25.6;
            fade(x,0,24.7,256,false,['#af8a58','#e0c492','#e6c694','#b59563']);
            for(let k=0;k<17;k++)rect(x+r()*23,r()*230,1+r(),14+r()*17,'#3720060c');
          }
          for(let j of [13,244]){
            rect(0,j,512,3,'#713924');
            rect(0,j+2,512,2,'#c58753')
          }
          const title=titles[i];
          g.textAlign='center';g.textBaseline='middle';
          g.font='bold 68px STKaiti,KaiTi,"Songti SC",serif';g.fillStyle='#411e10';
          [...title[0]].forEach((ch,j)=>g.fillText(ch,439,89+j*79));
          g.font='bold 26px STKaiti,KaiTi,"Songti SC",serif';
          for(let j=1;j<5;j++){
            let x=417-j*72;
            [...title[j]].forEach((ch,k)=>{
              g.fillStyle=r()>.36?'#372317':'#613b27';
              g.fillText(ch,x+r()*1.47,31+k*26);
            })
          }
          g.fillStyle='#983120';g.fillRect(34,147,55,59);
          g.strokeStyle='#edca83';g.lineWidth=2;g.strokeRect(38,151,47,51);
          g.font='bold 19px STKaiti,KaiTi,"Songti SC",serif';g.fillStyle='#efd696';
          [...title[0]].forEach((ch,k)=>g.fillText(ch,71,167+k*19));
          g.fillText('之',51,167);g.fillText('印',51,186);
          fade(0,0,512,256,true,['#321c0c69','#ffeda900','#311a0a34']);
          g.restore()
        }
      }else if(name==='plaque'){
        g.fillStyle='#'+teal.toString(16).padStart(6,'0');g.fillRect(0,0,n,n);
        fade(0,0,n,n,true,['#120d09a8','#1d1b13ad','#0f0a0699']);
        g.strokeStyle='#e4bd70';g.lineWidth=6;g.strokeRect(8,14,n-16,n-28);
        g.lineWidth=2;g.strokeRect(15,29,n-30,n-58);
        g.save();g.scale(1,3.35);
        for(let side of [0,1]){
          g.save();g.translate(side?n-24:24,77);g.scale(side?-1:1,1);
          for(let j of [-1,1]){
            g.save();g.scale(1,j);g.strokeStyle='#c79b5f';g.lineWidth=2;
            g.beginPath();g.moveTo(30,0);g.bezierCurveTo(2,3,8,42,41,33);
            g.bezierCurveTo(58,27,38,8,29,21);g.bezierCurveTo(23,30,40,29,37,22);g.stroke();
            g.beginPath();g.moveTo(78,12);g.bezierCurveTo(49,15,81,51,18,51);
            g.bezierCurveTo(78,62,64,24,78,22);g.stroke();g.restore();
          }
          g.restore();
        }
        g.shadowColor='#160d02';g.shadowOffsetX=2;g.shadowOffsetY=5;g.shadowBlur=3;
        g.fillStyle='#ffe3a0';g.textAlign='center';g.textBaseline='middle';g.font='bold 105px STKaiti,KaiTi,"Songti SC",serif';
        [...title].forEach((c,i)=>g.fillText(c,256+((title.length-1)*.5-i)*108,78));
        g.restore();
      }else if(name==='frieze'){
        rect(0,0,n,n,'#233932');
        for(let i=0;i<6;i++)rect(0,[0,7,16,233,242,250][i],n,6,i%2?'#aa4532':'#e8be77');
        g.strokeStyle='#d9ba77';g.lineWidth=8;
        for(let i=0;i<4;i++){
          g.save();g.translate(128,128);g.rotate(i*tau*.25);
          g.beginPath();g.moveTo(-64,-48);g.lineTo(-64,-77);g.lineTo(-26,-77);g.lineTo(-26,-50);g.lineTo(-9,-50);
          g.lineTo(-9,-93);g.lineTo(-81,-93);g.lineTo(-81,-38);g.lineTo(-54,-38);g.stroke();
          g.restore();
        }
        for(let i=0;i<2;i++){
          g.save();g.translate(128,128);g.rotate(Math.PI*.25);
          let w=i?32:55;g.strokeRect(-w,-w,2*w,2*w);g.restore();
        }
      }else if(name==='panel'){
        rect(0,0,n,n,'#d7bc91');
        for(let i=0;i<3000;i++)rect(n*r(),n*r(),1+r()*5,3+r()*21,r()<.5?'#6027060a':'#fff7da1d');
        const ink='#3b2119',bronze='#976942';
        for(let i=0;i<512;i+=64){
          rect(i,0,7,n,ink);rect(i+7,0,2,n,bronze);
          for(let j=0;j<512;j+=128){
            const x=i+35,y=j+64;
            line(x-28,y,x+29,y,ink,4);
            for(let d of [-1,1]){
              line(x,y+16*d,x+29,y+51*d,ink,5);
              line(x,y+16*d,x-29,y+51*d,ink,5);
              line(x,y+16*d,x,y+64*d,ink,4);
            }
            g.save();g.translate(x,y);g.rotate(Math.PI/4);
            rect(-10,-10,20,20,ink);rect(-4,-4,8,8,bronze);g.restore();
          }
        }
        for(let y=0;y<=n;y+=128){rect(0,y-3,n,8,ink);rect(0,y+5,n,2,bronze)}
        g.strokeStyle=ink;g.lineWidth=19;g.strokeRect(0,0,n,n);
        fade(0,0,n,n,true,['#24110aa0','#0002','#0001','#26100453']);
      }else if(name==='silk'){
        g.save();g.scale(2,2);
        rect(0,0,n,n,'#'+(color>>>0).toString(16).padStart(6,'0'));
        g.strokeStyle='#fbd587';
        for(const b of [8,15]){g.lineWidth=b===8?5:1;g.strokeRect(b,b,256-2*b,256-2*b);}
        g.beginPath();g.ellipse(128,124,101,76,0,0,tau);g.lineWidth=2;g.stroke();
        g.save();g.translate(128,124);g.scale(1,.77);g.textAlign='center';g.textBaseline='middle';
        g.font='bold 153px STKaiti, KaiTi, "Songti SC", serif';g.fillStyle='#ffdf94';g.fillText(glyph,0,6);g.restore();
        for(let x of [28,228])for(let y of [29,227]){
          g.save();g.translate(x,y);g.rotate(Math.PI/4);
          g.lineWidth=2;g.strokeRect(-7,-7,14,14);g.restore();
        }
        for(let sign of [-1,1]){
          g.save();g.translate(128,sign>0?25:230);g.scale(1,sign);
          for(let d of [-1,1]){
            g.save();g.scale(d,1);g.lineWidth=2;g.beginPath();g.moveTo(0,15);
            g.bezierCurveTo(21,-2,56,-4,79,2);g.bezierCurveTo(56,7,37,25,79,21);
            g.bezierCurveTo(92,19,91,6,78,9);g.bezierCurveTo(70,11,79,18,84,15);
            g.stroke();g.restore()
          }
          g.restore()
        }
        g.restore();
        for(let i=0;i<6;i++)fade(i*n/6,0,n/6,n,false,['#0002','#fff1','#0003']);
        for(let i=0;i<720;i++)rect(n*r(),0,1.42,n,r()>.41?'#331e090b':'#fff9cc0e');
        for(let i=0;i<1300;i++)rect(r()*n,n*(1-.13*r()),r()*6,6+r()*28,'#54391720');
        // The second half of this atlas receives a horizontal cloud-scroll battle standard.
        g.save();g.translate(n,0);g.scale(1,3.2);
        rect(0,0,n,160,'#'+(color>>>0).toString(16).padStart(6,'0'));
        fade(0,0,n,160,true,['#210f14a9','#0000','#0001','#15070a6d']);
        g.strokeStyle='#e3b468';g.lineWidth=3.7;
        g.beginPath();g.moveTo(38,118);
        g.bezierCurveTo(111,140,133,42,219,49);
        g.bezierCurveTo(277,54,284,109,244,105);
        g.bezierCurveTo(210,101,218,70,241,76);g.bezierCurveTo(260,77,248,95,239,92);
        g.moveTo(101,65);g.bezierCurveTo(228,-4,224,88,337,76);
        g.bezierCurveTo(399,64,408,26,449,36);g.stroke();
        for(let j=0;j<2;j++){
          g.save();g.translate(0,j*160);g.scale(1,j?-1:1);
          rect(0,.2,n,2.7,'#e3b96f');rect(0,9,n,1.8,'#d7a65d');
          for(let i=0;i<11;i++){
            g.save();g.translate(7+i*45,16);g.strokeStyle='#d6a256';g.lineWidth=1.7;
            g.beginPath();g.moveTo(0,-2);g.lineTo(21,6);g.lineTo(42,-2);g.stroke();
            g.beginPath();g.arc(21,.25,1.96,0,tau);g.fillStyle='#efc875';g.fill();g.restore();
          }
          g.beginPath();g.moveTo(67,81);
          g.bezierCurveTo(135,83,110,26,57,45);
          g.bezierCurveTo(29,53,37,68,64,66);
          g.moveTo(285,108);g.bezierCurveTo(386,143,375,71,472,80);g.lineWidth=3;g.stroke();
          g.restore()
        }
        for(let p=0;p<5;p++)fade(110*p,0,110,160,false,['#0002','#fff2','#0003']);
        for(let j=0;j<820;j++)rect(n*r(),160*r(),8+35*r(),.42+r(),'#f4dac813');
        g.restore();
      }else if(name==='beads'){
        rect(0,0,n,n,'#25211b');
        g.save();g.translate(128,128);
        for(let j=0;j<3;j++){
          let r=[118,101,32][j];g.beginPath();g.arc(0,0,r,0,tau);
          g.strokeStyle=['#ddcfaa','#7c735d','#d7b36a'][j];g.lineWidth=j===0?13:7;g.stroke();
        }
        g.fillStyle='#ad9667';
        for(let j=0;j<9;j++){
          g.rotate(tau/9);
          g.beginPath();g.moveTo(0,-37);g.quadraticCurveTo(33,-58,0,-93);
          g.quadraticCurveTo(-31,-58,0,-37);g.fill()
        }
        g.restore();
      }else if(name==='lamp'){
        fade(0,0,n,n,true,['#350e05','#ca510c','#f9a033','#ffd992','#f9b25a','#e8731f','#a7310e','#3d1407']);
        for(let j=0;j<n;j+=14){rect(0,j,n,1.74,'#55220e9b');rect(0,j+2,n,1.43,'#ffe58f9b')}
        for(let j=0;j<n;j+=32)fade(j,0,32,n,false,['#44140453','#ffca6d19','#3f190e4f']);
      }else if(name==='basket'){
        rect(0,0,n,n,'#6e441f');
        for(let i=0;i<32;i++)for(let j=0;j<32;j++){
          let x=i*8,y=j*8;
          if((i+j)%2){
            fade(x-4,y,16,7,false,['#693f19','#fcd990','#86512d']);
            rect(x-4,y+2,16,.62,'#64481d77');
          }
          else{
            fade(x,y-5,7,18,true,['#5c3b13','#dfb873','#784421']);
            rect(x+3,y-3,1,14,'#d6994051');
          }
        }
      }else if(name==='linen'){
        rect(0,0,n,n,'#dacbb4');
        for(let i=0;i<21;i++){
          g.save();g.translate(r()*n,r()*n);g.rotate(2*r()-.85);
          fade(-7,-95,14,196,false,['#33241800','#47372b31','#ffeac933','#ffeadf00']);
          g.restore()
        }
        for(let j=0;j<n;j++)rect(0,j,n,1,r()>.54?'#6c603c1d':'#fff8d54c');
        for(let i=0;i<n;i+=32){
          fade(i,0,32,n,false,['#0005','#0001','#fff0','#0000','#0001']);
          rect(i+1,0,1,n,'#fff9');
        }
      }
      const tex=g.getImageData(0,0,canvas.width,n),data=tex.data;
      for(let i=0;i<data.length;i+=4){const v=(r()-.5)*(name==='brick'||name==='pavement'?51:name==='grain'?32:21);data[i]+=v;data[i+1]+=v;data[i+2]+=v;}
      g.putImageData(tex,0,0);
      map=new T.CanvasTexture(canvas);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    }
    const m=new T.MeshStandardMaterial({vertexColors:true,map,side:T.DoubleSide,
      roughness:name==='metal'?.36:name==='tile'?.55:.88,metalness:name==='metal'?.47:.015});
    if(name==='tile'||name==='brick'||name==='pavement'){m.bumpMap=map;m.bumpScale=name==='tile'?.033:.029;}
    if(name==='grain'){m.bumpMap=map;m.bumpScale=.014;}
    if(['brick','pavement','tile','clay','grain'].includes(name))ageMaterial(m,name);
    if(name==='clay'){m.bumpMap=map;m.bumpScale=.013;}
    if(name==='garden'){
      m.alphaTest=.465;
      m.onBeforeCompile=shader=>{
        shader.uniforms.gardenWind=wind;
        shader.vertexShader='uniform float gardenWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float f=gardenWind*1.63+position.z*.65+position.x*.326;
          transformed.x+=.043*sin(f)*smoothstep(2.,6.,position.y);
          transformed.y+=.021*sin(f*1.81)*uv.x;
        `);
        shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          diffuseColor.rgb+=.57*diffuseColor.rgb*(1.-smoothstep(35.,69.,length(vViewPosition)));
        `)
      }
    }
    if(name==='reed'){m.bumpMap=map;m.bumpScale=.028}
    if(name==='silk'){
      m.onBeforeCompile=shader=>{
        shader.uniforms.bannerWind=wind;
        shader.vertexShader='uniform float bannerWind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float q=position.z*.32+position.y*.2;
          if(uv.x>.5){
            float longwise=(uv.x-.504)*2.;
            float wave=bannerWind*3.17+q-position.x*2.7;
            float gust=.78+.23*sin(bannerWind*1.42+q);
            transformed.z+=longwise*gust*(.283*sin(wave)+.076*sin(wave*1.67+uv.y));
            transformed.y+=longwise*gust*(.13*sin(wave*.637)+.055*cos(wave+uv.y*1.71));
            transformed.x-=longwise*.09*(.55+.45*cos(wave*.78));
          }else{
            float gust=(1.-uv.y)*(.68+.32*sin(bannerWind*.91+q));
            transformed.x+=.114*gust*sin(bannerWind*1.57+uv.x*4.9+position.z*.32);
            transformed.z+=.098*gust*sin(bannerWind*2.45+uv.x*12.4+position.x);
            transformed.y+=.061*gust*cos(bannerWind*2.31+uv.x*10.+q);
          }
        `);
      };
    }
    if(name==='panel'){
      // A low lamp, local light variation and the soft shadow of a robed
      // occupant are projected onto each paper screen in room coordinates.
      m.onBeforeCompile=s=>{
        s.uniforms.courtyardClock=wind;
        s.vertexShader='attribute vec4 chamber; varying vec4 windowPoint;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          windowPoint=chamber;
        `);
        s.fragmentShader='uniform float courtyardClock; varying vec4 windowPoint;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
          #include <emissivemap_fragment>
          float room=windowPoint.w;
          float hour=courtyardClock+room*153.8;
          float w=windowPoint.z;
          float light=.49+.47*room;
          vec2 paper=windowPoint.xy;
          vec2 dl=paper-vec2((room-.5)*w*.65,.27+.12*sin(hour*.34));
          float fluct=.93+.046*cos(hour*4.85)+.023*sin(hour*8.2);
          float intensity=light*fluct*(.72+.69*exp(-1.41*dot(dl,dl)));
          float figure=0.;
          if(room>.38){
            float path=sin(hour*(.136+.05*room));
            vec2 P=paper-vec2((w*.61+.54)*path,.005+.013*sin(hour*4.1));
            float shoulder=.67+.025*cos(hour*1.03);
            float head=length((P-vec2(.025,shoulder+.16))*vec2(1.,.83));
            float bun=length((P-vec2(-.039,shoulder+.307))*vec2(.86,1.));
            float shoulders=length(vec2(P.x,(P.y-shoulder+.19)*1.79));
            float back=abs(P.x-.019*sin(P.y*7.+hour*1.78))+.106*P.y;
            float robe=min(max(back-.307,P.y-.481),shoulders-.28);
            figure=1.-smoothstep(-.025,.079,min(robe,min(head-.123,bun-.058)));
          }
          totalEmissiveRadiance*=intensity*(1.-figure*.867);
          diffuseColor.rgb*=.73+.35*room-figure*.27;
        `)
      }
    }
    if(name==='folk'){
      m.onBeforeCompile=s=>{
        s.uniforms.traderTime=wind;
        s.vertexShader='uniform float traderTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
          #include <begin_vertex>
          float phase=traderTime*1.9+floor(position.x*.2)+floor(position.z*.3);
          float lift=smoothstep(.81,1.45,position.y);
          transformed.y+=lift*.012*sin(phase);
          transformed.x+=lift*.028*sin(phase*.46);
          transformed.z+=lift*.039*cos(phase*.64);
        `);
      }
    }
    if(name==='panel'||name==='lamp'){m.emissiveMap=map;m.emissive.set(name==='lamp'?0xffc957:0xff9635);}
    if(name==='light')m.emissive.set(0xff4a0d);
    materials.set(key,m);
    return m;
  }
  // Geometry is batched per material per detail level. Only the door moves independently.
  let batches={},far=false,cx=0,cz=0,sn=0,cs=1;
  const paint=Object.create(null);
  // Keep the same masonry, enamel, lattice, lettering and lantern light at a
  // distance. Small fittings collapse into the timber and stone batches.
  const keepDistant=new Set(['brick','silk','garden','tile','panel','lamp','plaque','edict']);
  function quad(m,c,A,B,C,D,u=1,v=1,uv=null){
    if(m==='silk'||m==='standard'){
      if(!uv)uv=[0,0,1,0,1,1,0,1];
      const base=m==='silk'?.004:.504;
      for(let i=0;i<8;i+=2)uv[i]=uv[i]*.492+base;
      m='silk'
    }
    const bare=far&&m==='grain';
    if(far&&!keepDistant.has(m))m=m==='pavement'?'brick':'solid';
    const b=batches[m]||(batches[m]={pos:[],col:[],uv:[],idx:[]});
    const base=b.pos.length/3,rgb=paint[c]||(paint[c]=new T.Color(c));
    for(const p of [A,B,C,D]){
      b.pos.push(cx+cs*p[0]+sn*p[2],p[1],cz+cs*p[2]-sn*p[0]);
      let shade=bare?.734:1;
      if(m==='brick'){
        const X=p[0],Y=p[1],Z=p[2];
        shade=(Y<.01?.56:Y<.4?.81:1)*(.91+.057*sin(X*1.65+Z*.51)+.032*cos(Y*3.7+X));
      }else if((m==='grain'||bare)&&p[1]<.19)shade*=.68;
      b.col.push(rgb.r*shade,rgb.g*shade,rgb.b*shade);
    }
    if(m==='panel'){
      const w=Math.hypot(A[0]-B[0],A[2]-B[2]),h=D[1]-A[1];
      const key=sin((A[0]+cx)*4.23+(A[2]+cz)*1.73+A[1]*4.15)*125.08;
      const seed=key-Math.floor(key);
      if(!b.rooms)b.rooms=[];
      for(let i=0;i<4;i++)b.rooms.push((i===0||i===3)?-w*.5:w*.5,i<2?0:h,w,seed)
    }
    if(uv)b.uv.push(...uv);
    else if(m==='grain'&&v>u*1.16)b.uv.push(0,0,0,u,v,u,v,0);
    else b.uv.push(0,0,u,0,u,v,0,v);
    b.idx.push(base,base+1,base+2,base,base+2,base+3);
  }
  function bake(target){
    for(const [name,b] of Object.entries(batches)){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(b.pos,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(b.col,3));
      if(b.rooms)geo.setAttribute('chamber',new T.Float32BufferAttribute(b.rooms,4));
      geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));geo.setIndex(b.idx);geo.computeVertexNormals();geo.computeBoundingSphere();
      const mat=material(name);
      const mesh=new T.Mesh(geo,mat);
      if((name==='panel'||name==='light'||name==='lamp')&&!lights.includes(mat))lights.push(mat);
      mesh.castShadow=!far&&name!=='lamp'&&name!=='light'&&name!=='metal'&&name!=='panel';
      mesh.receiveShadow=true;target.add(mesh);
    }
    batches={};
  }
  function at(x,z,a=0){cx=x;cz=z;cs=Math.round(cos(a*Math.PI/2));sn=Math.round(sin(a*Math.PI/2));}
  function solid(x,z,w,d,h){
    if(!far)colliders.push({x:cx+cs*x+sn*z,z:cz+cs*z-sn*x,w:abs(cs)*w+abs(sn)*d,d:abs(cs)*d+abs(sn)*w,h});
  }
  // Box dimensions measured from the lower face. Taper controls the batter of the defenses.
  function box(x,y,z,w,h,d,c,m='grain',taper=0){
    const lo=x-w/2,hi=x+w/2,f=z+d/2,b=z-d/2,Y=y+h;
    const A=[lo,y,f],B=[hi,y,f],C=[hi,y,b],D=[lo,y,b],
      E=[lo+taper,Y,f-taper],F=[hi-taper,Y,f-taper],G=[hi-taper,Y,b+taper],H=[lo+taper,Y,b+taper];
    let k=m==='brick'?3.7:m==='linen'?1.65:m==='pavement'?4:2,uk=w/k,v=h/k;
    quad(m,c,A,B,F,E,uk,v);quad(m,c,B,C,G,F,d/k,v);quad(m,c,C,D,H,G,uk,v);quad(m,c,D,A,E,H,d/k,v);
    quad(m,c,E,F,G,H,uk,d/k);
    if(y>.01&&(!far||w*d>2.3))quad(m,c,D,C,B,A,uk,d/k);
  }
  function shaft(x,y,z,r,h,c,m='grain',r2=r,n=8){
    if(far){box(x,y,z,r*1.8,h,r*1.8,c);return;}
    for(let i=0;i<n;i++){
      let a=i*tau/n,b=(i+1)*tau/n;
      quad(m,c,[x+r*sin(a),y,z+r*cos(a)],[x+r*sin(b),y,z+r*cos(b)],
        [x+r2*sin(b),y+h,z+r2*cos(b)],[x+r2*sin(a),y+h,z+r2*cos(a)],.2,h/2);
    }
  }
  function beam(a,b,r,c,m='grain'){
    const u=new T.Vector3(...b).sub(new T.Vector3(...a)),len=u.length();if(len<.001)return;
    u.normalize();
    const v=new T.Vector3().crossVectors(u,abs(u.y)<.94?new T.Vector3(0,1,0):new T.Vector3(0,0,1)).normalize(),
      w=new T.Vector3().crossVectors(u,v);
    function p(o,i){return [0,1,2].map(k=>o[k]+r*((i===0||i===3?1:-1)*v.getComponent(k)+(i<2?1:-1)*w.getComponent(k)));}
    const tip=[0,1,2,3].map(i=>p(b,i)),base=[0,1,2,3].map(i=>p(a,i));
    for(let i=0;i<4;i++){let j=(i+1)%4;quad(m,c,base[i],tip[i],tip[j],base[j],len/2,.1);}
    if(!far)quad(m,c,tip[0],tip[1],tip[2],tip[3]);
  }
  function plaque(y,z,w,h){
    box(0,y,0,w,h,abs(z)*2,dark);
    for(let t of [-1,1]){
      const f=(abs(z)+.014)*t,X=w*.5*t;
      quad('plaque',0xffffff,[-X,y,f],[X,y,f],[X,y+h,f],[-X,y+h,f]);
      for(let i of [0,1])box(0,y+i*h-.03,f,w+.12,.061,.077,brass,'metal');
      for(let i of [-1,1])box(i*w*.499,y,f,.062,h,.081,brass,'metal');
    }
  }
  function lantern(x,y,z,k=1){
    if(far){
      // Two intersecting paper shades preserve the warm core on silhouettes.
      for(let i=0;i<2;i++){
        const pt=(u,v)=>[x+(i?u*k:0),y+v*k,z+(i?0:u*k)];
        const w=.273;
        quad('lamp',0xffaf64,pt(-w,-.96),pt(w,-.96),pt(w,-.336),pt(-w,-.336));
        quad('solid',brass,pt(-.091,-1.12),pt(.091,-1.12),pt(.099,-.938),pt(-.099,-.938));
        quad('solid',dark,pt(-.022,-.338),pt(.022,-.338),pt(.022,0),pt(-.022,0))
      }
      return;
    }
    glow.push([cx+cs*x+sn*z,y-.64*k,cz+cs*z-sn*x,k]);
    shaft(x,y-.3*k,z,.021,.31*k,black,'solid',.021,4);
    shaft(x,y-.37*k,z,.21*k,.09*k,brass,'metal',.16*k);
    const rings=[[-.94,.166],[-.838,.251],[-.655,.297],[-.51,.281],[-.367,.178]];
    const contour=(j,u)=>[x+sin(u*tau)*rings[j][1]*k,y+rings[j][0]*k,z+cos(u*tau)*rings[j][1]*k];
    for(let i=0;i<10;i++)for(let j=0;j<4;j++){
      let a=i/10,b=(i+1)/10,l=j/4,h=(j+1)/4;
      quad('lamp',0xffb570,contour(j,a),contour(j,b),contour(j+1,b),contour(j+1,a),1,1,[a,l,b,l,b,h,a,h]);
    }
    shaft(x,y-1.01*k,z,.13*k,.075*k,brass,'metal',.2*k);
    shaft(x,y-1.31*k,z,.06*k,.32*k,red,'grain',.018*k,6);
    if(k>=1){
      for(let i of [1,3])shaft(x,y+rings[i][0]*k,z,(rings[i][1]+.003)*k,.014*k,brass,'metal',(rings[i][1]+.004)*k,10);
      for(let i of [-1,1]){
        beam([x+.12*k*i,y-.97*k,z],[x+.157*k*i,y-1.31*k,z],.013,brass,'metal');
        shaft(x+.157*k*i,y-1.52*k,z,.031*k,.223*k,red,'grain',.012*k,5)
      }
    }
    shaft(x,y-1.15*k,z,.059*k,.076*k,brass,'metal',.05*k,6);
  }
  function halos(target){
    if(!glow.length)return;
    const a=[],q=[],i=[];
    for(const [x,y,z,k] of glow){
      const b=a.length/3;
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        a.push(x,y,z);q.push(u,v,k);
      }
      i.push(b,b+1,b+2,b,b+2,b+3);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(a,3));
    geo.setAttribute('offsetLamp',new T.Float32BufferAttribute(q,3));geo.setIndex(i);
    if(!makeSite.halo)makeSite.halo=new T.ShaderMaterial({
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,
      uniforms:{power:{value:0}},
      vertexShader:`
        attribute vec3 offsetLamp;
        varying vec2 spot;
        varying float brightness;
        void main(){
          spot=offsetLamp.xy;
          vec4 p=modelViewMatrix*vec4(position,1.);
          brightness=smoothstep(1.,4.,-p.z)*(1.-smoothstep(95.,169.,-p.z));
          p.xy+=spot*1.46*offsetLamp.z;p.z+=.29*offsetLamp.z;
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        uniform float power;
        varying vec2 spot;
        varying float brightness;
        void main(){
          float r2=dot(spot,spot);
          gl_FragColor=vec4(1.,.34,.052,brightness*power*(exp(-r2*33.)+.31*exp(-r2*5.8)));
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const mesh=new T.Mesh(geo,makeSite.halo);mesh.renderOrder=1;target.add(mesh);
  }
  function banner(x,y,z,h,w,k=1,pole=true,raised=false){
    const bottom=y+h-w*1.54;
    if(pole){box(x,y,z,.084,h+.27,.084,dark);if(!far)shaft(x,y+h+.2,z,.097,.38,brass,'metal',.004);}
    box(x,y+h,z,w*1.22,.067,.075,oak);
    const point=(u,v)=>[x+(u-.5)*w+.075*(1-v)*w,bottom+v*w*1.54,z+.075+(raised?.057+.346*(1-v):0)+k*(.13*sin(7*u+v*2.5)+.05*sin(16*u-v))*w*(1-v)];
    let n=far?4:8;
    for(let i=0;i<n;i++){
      let a=i/n,b=(i+1)/n;
      quad('silk',0xffffff,point(a,0),point(b,0),point(b,1),point(a,1),1,1,[a,0,b,0,b,1,a,1]);
      {
        const A=point(a,0),B=point(b,0);quad('silk',0xd5ae95,A,B,[B[0]-.04,bottom-w*.18,B[2]],[A[0]+.04,bottom-w*.21,A[2]],1,1,[a,.016,b,.016,b,.005,a,.005]);
      }
    }
  }
  // Hipped, bowed tile courses. The four seams rise into the horned eave corners.
  // When a second storey sits above, end the slope at its sill. The
  // eaves remain curved, but no ridge enters the upper room.
  function roof(x,y,z,w,d,h,grand=true,tile=slate,sill=null){
    const topX=sill?sill[1]*.5-.07:0,topZ=sill?sill[2]*.5-.07:0;
    if(sill)h=max(.56,sill[0]-y+.073);
    const X=w/2,Z=d/2, ridge=max(.18,(w-d*.74)*.5),
      lift=Math.min(sill?Math.min(h*.95,.9):h*.44,(w+d)*.049)*(grand?[.88,1.09,1.28][region]:[.59,.71,.94][region]), fascia=grand?.24:.16;
    const straw=villageSite&&!grand&&y>3.2&&y<3.85&&w>7&&(region===1||region===2&&cx<0);
    const rib=(a,b,r,c)=>beam(a,b,r,c,'solid');
    for(let side=0;side<4;side++){
      const long=side%2===0,s=side<2?1:-1,W=long?X:Z,
        n=far?(grand?8:4):grand?10:6,l=far?(grand?3:2):grand?5:3;
      function pt(u,q,dy=0){
        const Xq=X+((sill?topX:ridge)-X)*q,Zq=Z+(topZ-Z)*q;
        return [x+(long?u:1)*s*Xq,y+h*(q*.54+q*q*.46)+lift*(u**4)*(1-q)**3+dy,z+(long?1:-u)*s*Zq];
      }
      const uv=(u,q)=>[(W+u*(long?X+((sill?topX:ridge)-X)*q:Z+(topZ-Z)*q))/1.9,q*Math.hypot(long?Z-topZ:X-(sill?topX:ridge),h)/1.96];
      for(let i=0;i<n;i++){
        const a=i*2/n-1,b=(i+1)*2/n-1;
        for(let j=0;j<l;j++){
          const q=j/l,r=(j+1)/l;
          quad(straw?'reed':'tile',straw?0xeac398:tile,pt(a,q),pt(b,q),pt(b,r),pt(a,r),1,1,[...uv(a,q),...uv(b,q),...uv(b,r),...uv(a,r)]);
        }
        quad('grain',grand?red:wood,pt(a,0,-fascia),pt(b,0,-fascia),pt(b,0),pt(a,0));
        quad('grain',dark,pt(a,.42,-fascia-.29),pt(b,.42,-fascia-.29),pt(b,0,-fascia),pt(a,0,-fascia));
        if(far){
          const A=pt(a,0,-.146),B=pt(b,0,-.146),C=pt(b,0,.039),D=pt(a,0,.039);
          for(let p of [A,B,C,D])p[long?2:0]+=.046*s;
          quad('solid',grand?0x928268:0x6f716e,A,B,C,D);
          if(grand&&w>8){
            for(let j=0;j<2;j++){
              const u=a+(b-a)*(.27+.48*j),r=.068/W;
              quad('grain',red,pt(u-r,.027,-.49),pt(u+r,.027,-.49),pt(u+r,.301,-.537),pt(u-r,.301,-.537))
            }
          }
          if(grand){
            const E=pt(a,0,-.269),F=pt(b,0,-.269);
            E[long?2:0]+=.015*s;F[long?2:0]+=.015*s;
            quad('solid',brass,E,F,B,A)
          }
        }else{
          if(straw){
            const low=.34+.074*sin(i*3),high=.37+.086*cos(i*7);
            quad('reed',0xc09a64,pt(a,0,-low),pt(b,0,-high),pt(b,0),pt(a,0),.78,.157);
            rib(pt(a,0,-.154),pt(b,0,-.154),.039,wood);continue;
          }
          const drop=grand?.14:.096;
          const A=pt(a,0,-drop),B=pt(b,0,-drop),C=pt(b,0,drop*.51),D=pt(a,0,drop*.51);
          for(let p of [A,B,C,D])p[long?2:0]+=.05*s;
          const width=ceil(W*2/(drop*1.54)),u=i*width/n,v=(i+1)*width/n;
          quad('beads',grand?0xe8d9bf:0xb5afa2,A,B,C,D,1,1,[u,0,v,0,v,1,u,1]);
          quad('solid',0x616063,D,C,pt(b,0),pt(a,0));
          if(grand&&w>8)for(let j=0;j<2;j++){
            const P=a+(b-a)*(.26+.5*j);
            rib(pt(P,.029,-.284),pt(P,.291,-.416),.061,red);
          }
          if(grand)rib(pt(a,0,-fascia),pt(b,0,-fascia),.034,brass);
        }
      }
      if(far&&grand){
        const P=pt(1,0),A=pt(1,.079);
        rib(P,[P[0]+(P[0]-A[0])*.49,P[1]+.481,P[2]+(P[2]-A[2])*.49],.09,0xad956c);
      }
      if(!far){
        for(let j=0;j<l;j++)rib(pt(1,j/l,.045),pt(1,(j+1)/l,.045),grand?.12:.083,0x717776);
        if(grand){
          const A=pt(1,0),B=pt(1,.085),C=[A[0]+(A[0]-B[0])*.6,A[1]+.26,A[2]+(A[2]-B[2])*.6];
          rib(A,C,.086,0x727570);rib(C,[C[0],C[1]+.25,C[2]],.047,brass);
          if(w>=11){
            for(let j=1;j<4;j++){
              const p=pt(1,j*.08,.12),q=pt(1,j*.08+.012,.23);
              rib(p,q,.079,0x877059);rib(q,[q[0],q[1]+.12,q[2]],.044,brass);
            }
            if(kind==='arch'||w>15){
              const [x,y,z]=A;
              shaft(x,y-.62,z,.028,.54,black,'solid',.028,5);
              shaft(x,y-.88,z,.17,.33,brass,'metal',.056);
              shaft(x,y-1.13,z,.041,.28,dark,'grain',.03,5);
            }
          }
        }
      }
    }
    if(sill)return;
    box(x,y+h-.055,z,ridge*2+.34,grand?.33:.21,.29,0x686c6c,'solid');
    if(far&&grand)for(let s of [-1,1]){
      let p=x+ridge*s;
      rib([p-.36*s,y+h+.21,z],[p+.21*s,y+h+.51,z],.147,0x77746f);
      rib([p+.13*s,y+h+.43,z],[p+.32*s,y+h+1.02,z],.116,0x9b8459);
    }
    if(!far&&grand)for(let s of [-1,1]){
      const a=x+ridge*s;
      rib([a-.42*s,y+h+.15,z],[a+.21*s,y+h+.47,z],.165,0x656967);
      rib([a+.21*s,y+h+.47,z],[a+.13*s,y+h+.84,z],.128,0x656967);
      rib([a+.13*s,y+h+.84,z],[a-.12*s,y+h+.96,z],.076,brass);
      if(w>9){
        const p=(v,q,b=0)=>[a+s*v,y+h+q,z+b];
        for(let t of [1,-1]){
          const q=.13*t;
          quad('metal',0x988460,p(-.53,.21,q),p(.23,.21,q),p(.21,.59,q),p(-.16,.48,q));
          quad('metal',0xb39868,p(-.14,.47,q),p(.23,.52,q),p(.54,1.17,q),p(.27,.93,q));
          rib(p(-.34,.28,q),p(.19,.61,q),.056,brass);
          rib(p(.21,.57,q),p(.5,1.17,q),.045,brass);
        }
        rib(p(.33,.51),p(.51,1.17),.116,0x7d7059);
        rib(p(-.14,.92),p(-.36,.92),.069,brass);
        rib(p(-.49,.22),p(-.71,.44),.066,0x7d7059);
      }
    }
  }
  // Bronze ring pulls set over a cast floral escutcheon.
  function knocker(x,y,z,r,full=false){
    const p=(i,d,o)=>[x+sin(i*tau/10)*r*d,y+cos(i*tau/10)*r*d,z+o*r];
    const v=(i,d)=>[x+sin(i*tau/12)*r*d,y+r*(cos(i*tau/12)*d-.93),z+.63*r];
    for(let j=0;j<10;j++){
      quad('metal',j%2?0x896637:0xb79257,p(j,1,.08),p(j+1,1,.08),p(j+1,.62,.37),p(j,.62,.37));
      quad('metal',0x634023,p(j,.62,.37),p(j+1,.62,.37),p(j+1,0,.43),p(j,0,.43));
    }
    for(let j=0;j<12;j++){
      quad('metal',0xdeae60,v(j,.83),v(j+1,.83),v(j+1,.61),v(j,.61));
      if(full){
        let A=v(j,.83),B=v(j+1,.83);
        quad('metal',0x9e773a,A,B,[B[0],B[1],z+.41*r],[A[0],A[1],z+.41*r])
      }
    }
    box(x,y-.29*r,z+r*.51,r*.375,r*.47,r*.56,brass,'metal');
    if(full)for(let side of [-1,1]){
      beam([x+.14*r*side,y+.2*r,z+.41*r],[x+side*r*.68,y+.53*r,z+.28*r],r*.123,brass,'metal');
      beam([x+.46*r*side,y+.095*r,z+.29*r],[x+side*r*.61,y-.27*r,z+.51*r],r*.076,brass,'metal');
    }
  }
  function column(x,y,z,h,r,royal){
    shaft(x,y,z,r,h,royal?red:wood,'grain',r*.9,royal?10:6);
    if(far){
      if(royal){
        box(x,y+h-.593,z,.814,.27,.562,red);
        if(city&&cz>25){
          box(x,y,z,r*2.9,.27,r*2.7,cap,'brick');
          const f=z+Math.sign(z)*.214,H=y+h;
          quad('solid',brass,[x-.19,H-.744,f],[x+.19,H-.744,f],[x+.19,H-.624,f],[x-.19,H-.624,f]);
        }
        box(x,y+h-.327,z,1.21,.157,.968,brass,'metal');
      }
      return;
    }
    box(x,y,z,r*2.83,.24,r*2.83,cap,'brick',.045);
    if(royal){
      shaft(x,y+.23,z,r*1.14,.12,brass,'metal');
      shaft(x,y+h-.72,z,r,.092,brass,'metal');
    }
    box(x,y+h-.64,z,r*2.67,.19,r*2.64,royal?teal:dark);
    box(x,y+h-.49,z,r*5.12,.19,r*2,royal?red:wood);
    box(x,y+h-.31,z,r*2,.2,r*5.78,royal?teal:wood);
    if(royal)for(let s of [-1,1]){
      box(x+s*2.13*r,y+h-.32,z,r*.92,.15,r*2.6,brass);
      const a=z<0?-1:1,H=y+h;
      beam([x+s*.31,H-.38,z+a*.16],[x+s*.47,H+.025,z+a*1.16],.086,red);
      beam([x+s*.47,H-.026,z+a*.82],[x+s*.67,H+.07,z+a*1.37],.084,teal);
      box(x+s*.59,H-.038,z+a*1.29,.18,.115,.19,brass,'metal');
    }
  }
  function hall(y,w,d,h,n,royal,balcony=true,sill=null){
    const r=royal?.205:.143,c=royal?red:wood,m=royal?teal:dark;
    box(0,y,0,w+.92,.32,d+.92,royal&&y>.2?dark:ash,'brick');
    box(0,y+.31,0,w-.5,h-.47,d-.62,royal?0xe3c8a0:limewash,'clay');
    box(0,y+.24,0,w-.39,.6,d-.51,c);
    box(0,y+h-.33,0,w+1.1,.39,d+1.1,m);
    box(0,y+h+.04,0,w+.61,.7,d+.61,dark);
    if(royal&&far){
      for(let side of [-1,1]){
        const e=side*(d*.5+.557),X=w*.5+.55,Y=y+h-.265;
        quad('solid',0x9e7742,[-X,Y,e],[X,Y,e],[X,Y+.189,e],[-X,Y+.189,e]);
        if(w>8)for(let j=0;j<n;j++){
          const a=w*((j+.5)/n-.5),l=w/n*.427;
          quad('solid',0x484538,[a-l,Y-.383,e],[a+l,Y-.383,e],[a+l,Y-.078,e],[a-l,Y-.078,e]);
          for(let q=0;q<3;q++){
            const p=a+q*l*.63-l*.63;
            quad('solid',0xb9944e,[p-.073,Y-.228,e+.014*side],[p,Y-.308,e+.014*side],[p+.073,Y-.228,e+.014*side],[p,Y-.15,e+.014*side]);
          }
        }
        for(let i=0;i<=n;i++){
          const x=w*(i/n-.5);
          for(let sign of [-1,1]){
            const p=x+sign*.534;
            quad('solid',brass,[p-.101,Y-.123,e+.084*side],[p+.101,Y-.123,e+.084*side],[p+.101,Y+.064,e+.084*side],[p-.101,Y+.064,e+.084*side]);
          }
        }
      }
    }
    if(royal&&!far){
      box(0,y+h-.14,0,w+1.14,.075,d+1.14,brass,'metal');
      if(w>8){
        const e=d*.5+.517;
        for(let i=0;i<n;i++){
          let X=(i+.5-n*.5)*w/n,L=w/n*.431,Y=y+h-.69,F=e+.021;
          quad('frieze',[0xe1c482,0xaff9b7,0xf4c278][region],[X-L,Y,F],[X+L,Y,F],[X+L,Y+.228,F],[X-L,Y+.228,F],4,1);
          box(X,Y-.062,e-.04,L*2+.13,.085,.112,teal);
          box(X,Y+.223,e-.04,L*2+.13,.119,.127,red)
        }
      }
      for(let s of [-1,1]){
        const Y=y+h-.33,F=s*(d*.5+.56),X=w*.5+.55;
        quad('frieze',0xf1cf91,[-X,Y,F],[X,Y,F],[X,Y+.37,F],[-X,Y+.37,F],ceil(w*1.83),1);
        for(let i=0;i<=n;i++){
          const x=(i/n-.5)*w;
          for(let j of [-1,1]){
            beam([x+j*.2,Y-.26,F-s*.38],[x+j*.57,Y,F],.079,red);
            box(x+j*.57,Y-.091,F,.17,.19,.148,brass,'metal');
          }
        }
      }
    }
    for(let s of [1,-1]){
      let z=s*d/2;
      for(let i=0;i<=n;i++){
        let x=(i/n-.5)*w,bay=w/n;
        column(x,y+.26,z,h-.26,r,royal);
        if(i===n)continue;
        if(i===(n-1)/2){
          box(x+bay*.5,y+.31,z,bay-.27,h-.83,.17,dark);
          if(far){
            let X=x+bay*.5,F=z+s*.103,Q=bay*.412;
            quad('grain',royal?red:wood,[X-Q,y+.33,F],[X+Q,y+.33,F],[X+Q,y+h-.56,F],[X-Q,y+h-.56,F]);
            if(royal){
              const f=F+.027*s;
              for(let j of [1.14,h-.81])quad('grain',dark,[X-Q,y+j,f],[X+Q,y+j,f],[X+Q,y+j+.13,f],[X-Q,y+j+.13,f]);
              for(let i of [-1,1])box(X+i*.195,y+1.513,f,.14,.137,.107,brass,'metal')
            }
          }
          if(!far){
            for(let l of [-1,1]){
              box(x+bay*(.5+.222*l),y+.35,z+.106*s,bay*.407,h-.92,.085,c);
              if(s===1){
                let X=x+bay*(.5+.222*l),t=z+.153;
                for(let j of [.54,1.21,h-.8])box(X,y+j,t,bay*.405,.087,.072,dark);
                for(let j of [-1,1])box(X+.182*j*bay,y+.35,t,.068,h-.94,.077,dark);
                knocker(x+bay*(.5+.074*l),y+1.57,z+.161,royal?.159:.102);
                if(royal)quad('frieze',0xcdb280,[X-bay*.167,y+2.04,t],[X+bay*.167,y+2.04,t],[X+bay*.167,y+2.28,t],[X-bay*.167,y+2.28,t],4,1);
              }
            }
          }
        }else{
          const a=x+.16,b=x+bay-.16,f=z-.24*s,Y=y+h-.62;
          quad('panel',0xf1cb95,[a,y+.85,f],[b,y+.85,f],[b,Y,f],[a,Y,f],max(1,Math.round(bay/1.9)),1);
          if(far){
            const F=z+.083*s;
            quad('grain',c,[x,Y,F],[x+bay,Y,F],[x+bay,Y+.202,F],[x,Y+.202,F]);continue;
          }
          box(x+bay*.5,y+h-.64,z,bay,.19,.24,c);
          if(s===1){
            box(x+bay*.5,y+.748,z,bay-.11,.136,.34,dark);
            for(let j of [.333,.667])box(x+j*bay,y+.861,f+.036,.054,h-1.473,.06,lintel);
            box(x+bay*.5,y+1.32,f+.03,bay-.33,.056,.059,lintel);
          }
        }
      }
      if(royal){
        column(s*w/2,y+.26,0,h-.26,r,true);
        {
          let f=s*(w/2-.23);
          quad('panel',0xe6be92,[f,y+.85,-d/2],[f,y+.85,d/2],[f,y+h-.54,d/2],[f,y+h-.54,-d/2],ceil(d/2.7),1);
          if(balcony){
            box(0,y+.19,z+s*.73,w+1.75,.18,1.56,dark);
            for(let j=0;j<=n*2;j++){
              const X=(j/(n*2)-.5)*(w+1.35),F=z+s*1.22;
              if(far)quad('grain',c,[X-.058,y+.37,F],[X+.058,y+.37,F],[X+.058,y+1.27,F],[X-.058,y+1.27,F]);
              else box(X,y+.37,F,.104,.9,.104,c);
            }
            for(let j=0;j<2;j++)box(0,y+.62+j*.49,z+s*1.22,w+1.67,.092,.104,c);
          }
        }
      }
      if(!royal&&far){
        const X=s*(w*.5-.194);
        quad('panel',0xdbc199,[X,y+1.61,-d*.31],[X,y+1.61,d*.31],[X,y+h-.54,d*.31],[X,y+h-.54,-d*.31],2,1);
      }
      if(!royal&&!far){
        const X=s*(w*.5-.225);
        for(let v of [-.32,0,.32]){
          box(X,y+.27,v*d,.116,h-.49,.117,lintel);
        }
        const top=y+h-.46;
        box(X,y+.78,0,.138,.09,d-.39,lintel);
        box(X,top,0,.138,.13,d-.39,lintel);
        for(let v of [-1,1]){
          const f=X+.061*s,L=v*d*.16;
          quad('panel',0xccab7c,[f,top-1.08,L-.6],[f,top-1.08,L+.6],[f,top-.13,L+.6],[f,top-.13,L-.6]);
          box(X,top-1.135,L,.21,.09,1.33,lintel);
          box(X,top-.176,L,.21,.083,1.33,lintel);
          for(let q of [-1,1])box(X,top-1.16,L+q*.63,.21,.98,.073,lintel);
        }
      }
      if(royal||s===1)lantern(s*w*.39,y+h-.25,d*.5+.62,royal?1.14:.78);
    }
    roof(0,y+h+.23,0,w+(royal?4.2:2.86),d+(royal?4:2.5),royal?d*.34+1:1.79,royal,royal?slate:houseTile,sill);
  }
  function shopSign(x,y,z,i,k){
    if(far)return;
    const w=.57*k,h=1.55*k,left=x-w*.5,right=x+w*.5,u=i/8+.002,v=(i+1)/8-.002;
    box(x,y-h,z,w,h,.112,dark);
    for(const s of [-1,1]){
      const f=z+s*.057,a=s===1?left:right,b=s===1?right:left;
      quad('shop',0xffffff,[a,y-h,f],[b,y-h,f],[b,y,f],[a,y,f],1,1,[u,0,v,0,v,1,u,1]);
    }
    box(x,y,z-.35,.076,.079,.94,wood);
    for(let d of [-1,1]){
      shaft(x+w*.36*d,y-h-.2*k,z,.032*k,.224*k,red,'grain',.016,5);
      box(x+d*.26*k,y+.068,z,.055,.122,.056,brass,'metal');
    }
  }
  function railing(x,y,z,w,n,frame){
    box(x,y+.24,z,w,.082,.089,frame);
    box(x,y+.831,z,w+.13,.092,.125,frame);
    for(let j=0;j<=n;j++){
      const X=x+(j/n-.5)*w;
      box(X,y,z,.088,.927,.088,frame);
      if(!far)box(X,y+.907,z,.112,.138,.112,brass,'metal',.027)
    }
  }
  // Curtains hang from a rail on the inside of the upper verandas. Open
  // corners leave views through the structure rather than solid infill.
  function gallery(y,w,d,h){
    const Z=d*.5-.15,F=y+h-.271,bay=w/3;
    const tint=region===2?0xa1381b:0x326955;
    for(let X of [-1,1]){
      let x=X*bay;
      if(w>=7){
        const f=-d*.21,l=x-bay*.446,u=x+bay*.446;
        quad('panel',0xbd9168,[l,y+.29,f],[u,y+.29,f],[u,F,f],[l,F,f],2,1);
        for(let q of [l,u])box(q,y+.24,f,.086,h-.49,.127,wood);
      }
      for(let s of [-1,1]){
        const l=x-s*bay*.48,N=far?2:9;
        const p=(q,t)=>[l+s*bay*q*(.186+.198*t*t+.121*(1.-t)**5),
          y+.38+t*(F-y-.38)+.046*sin(q*11),
          Z+.083*sin(q*13.7+t*.39)+.047*t];
        for(let j=0;j<N;j++)for(let q=0;q<4;q++){
          const a=j/N,b=(j+1)/N,u=q/4,v=u+.25;
          quad('linen',tint,p(a,u),p(b,u),p(b,v),p(a,v),1,1,[a,u,b,u,b,v,a,v])
        }
        if(!far){
          const A=p(.01,.25),B=p(1,.25);
          beam([A[0],A[1],Z+.122],[B[0],B[1],Z+.122],.036,brass,'metal')
        }
      }
    }
    if(w>=7){
      const q=Z+.14;
      for(let j of [-1,1]){
        box(j*(bay*.5-.02),y+.198,q,.193,h-.33,.191,red);
        box(j*(bay*.5-.02),F-.404,q,.453,.192,.37,teal)
      }
      box(0,F-.185,q,w,.245,.273,teal);
      if(!far)quad('frieze',0xffdc97,[-w*.5,F-.17,q+.145],[w*.5,F-.17,q+.145],[w*.5,F+.041,q+.145],[-w*.5,F+.041,q+.145],ceil(w*3),1);
    }
  }
  // Open timber galleries and granaries use the same frame with or without infill.
  function watch(y,w,d,h,open=false,tile=houseTile,sill=null){
    box(0,y,0,w+.79,.26,d+.78,lintel);
    if(y>3.5)box(0,y-1.34,0,w-.34,1.48,d-.24,portico);
    if(open&&city)gallery(y,w,d,h);
    if(!open){
      box(0,y+.26,0,w-.36,h-.4,d-.38,limewash,'clay');
      box(0,y+.27,0,w-.29,.39,d-.27,portico);
    }
    box(0,y+h-.22,0,w+.72,.35,d+.71,teal);
    box(0,y+h+.11,0,w+.45,.48,d+.42,lintel);
    for(let q of [-1,1]){
      const Z=q*d*.5;
      for(let i=0;i<=3;i++){
        const X=(i/3-.5)*w;
        box(X,y+.26,Z,.177,h-.47,.177,portico);
        if(!far){
          box(X,y+h-.43,Z,.52,.19,.45,wood);
          box(X,y+h-.26,Z,.2,.13,.93,dark);
        }
      }
      if(far){
        if(!open){
          const f=Z-.141*q;let X=w*.5;
          quad('panel',0xdac699,[-X,y+.72,f],[X,y+.72,f],[X,y+h-.34,f],[-X,y+h-.34,f],3,1)
        }
        box(0,y+1.04,Z+q*.31,w+.68,.108,.112,red);
      }
      if(!far){
        if(!open){
          quad('panel',0xdac699,[-w*.5,y+.72,Z-q*.141],[w*.5,y+.72,Z-q*.141],
            [w*.5,y+h-.34,Z-q*.141],[-w*.5,y+h-.34,Z-q*.141],3,1);
          const X=q*(w*.5-.133),Y=y+h-.34;
          quad('panel',0xdac699,[X,y+.94,-d*.304],[X,y+.94,d*.304],[X,Y,d*.304],[X,Y,-d*.304],2,1);
          box(X,y+.79,0,.145,.15,d*.64,lintel);
          box(X,y+.88,0,.145,h-1.12,.088,lintel);
        }
        for(let j=0;j<=8;j++)box((j/8-.5)*(w+.46),y+.26,Z+q*.31,.072,.84,.074,wood);
        for(let k of [.49,1.04])box(0,y+k,Z+q*.31,w+.68,.084,.112,red);
        for(let k of [.49,1.04])box(q*(w*.5+.23),y+k,0,.112,.084,d+.63,red);
        box(0,y+h-.13,Z+q*.36,w+.77,.055,.08,brass,'metal');
      }
    }
    for(let s of [-1,1])lantern(s*.335*w,y+h-.23,d*.5+.46,.64);
    roof(0,y+h+.23,0,w+2.32,d+2.16,1.18+d*.16,city&&y>10,tile,sill);
  }
  function pennant(x,y,z,h,w){
    const Y=y+h;
    box(x,y,z,.088,h,.097,lintel);
    if(!far)shaft(x,Y-.16,z,.116,.47,brass,'metal',.019);
    const p=(u,v)=>[x+w*u,Y-.19-w*.348*v+w*.041*sin(6*u),z+.107*sin(8.27*u)];
    const N=far?5:11;
    for(let i=0;i<N;i++){
      const a=i/N,b=(i+1)/N,k=.77;
      quad('standard',0xffffff,p(a,1),p(b,1),p(b,0),p(a,0),1,1,[a*k,0,b*k,0,b*k,1,a*k,1])
    }
    for(let t of [0,.728]){
      for(let i=0;i<3;i++){
        const a=1+i*.147,b=a+.147;
        let A=p(a,t),B=p(b,t),C=p(b,t+.273),D=p(a,t+.273);
        for(let Q of [A,B,C,D])Q[1]-=.082*(Q[0]-x-w);
        let u=.77+.076*i;
        quad('standard',0xffffff,D,C,B,A,1,1,[u,.727-t,u+.076,.727-t,u+.076,1-t,u,1-t])
      }
    }
  }
  function rearHall(side){
    at(side*14.4,-25.1);
    const tower=region===0||region===2&&side===1;
    solid(0,0,6.5,5.6,tower?10.9:7.1);
    box(0,-.08,0,6.5,1.05,5.6,ash,'brick',.1);
    box(0,.91,0,6.5,.19,5.6,cap,'brick');
    watch(1.07,5.62,4.67,3.22,false,slate,tower?[5.59,4.71,3.82]:null);
    if(tower){
      watch(5.59,4.71,3.82,3.04,region===2,slate);
      if(region===2)pennant(.33,10.1,0,3.2,2.19);
    }else if(region===1){
      banner(0,.96,2.62,3.15,1.21,.66);
    }
    if(!far){
      for(let side of [-1,1]){
        for(let i=0;i<3;i++)box(side*1.76,.03+i*.273,2.83,.98,.256,.44,cap,'brick');
        box(side*1.76,1.38,2.38,1.48,2.32,.091,wood);
        box(side*1.76,1.51,2.44,1.27,2.13,.076,lintel);
        for(let j of [1.74,3.21])box(side*1.76,j,2.49,1.27,.067,.095,oak);
      }
    }
  }
  // The painted order board at the rampart and a market charter on the
  // inner face sit on timber rails, flush with the existing masonry.
  function edict(x,y,z,side=0){
    const w=3.018,h=1.507;
    box(x,y-.099,z,w+.23,h+.204,.148,lintel);
    const l=x-w*.5,r=x+w*.5,F=z+.098;
    const b=.504-.5*side,a=b+.491;
    quad('edict',0xffe4c4,[l,y,F],[r,y,F],[r,y+h,F],[l,y+h,F],1,1,[.003,b,.997,b,.997,a,.003,a]);
    if(far)return;
    for(let q of [-1,1]){
      const X=x+q*(w*.5+.022);
      box(X,y-.183,F,.094,h+.35,.151,dark);
      box(X,y-.207,F,.16,.196,.21,oak);
      box(X,y+h+.097,F,.172,.138,.22,teal);
      box(X,y+h+.217,F,.192,.055,.233,brass,'metal');
      for(let k of [-.037,h+.062])box(X,y+k,F+.081,.047,.058,.07,brass,'metal')
    }
    for(let Y of [y-.064,y+h+.017])box(x,Y,F,w+.41,.073,.099,wood);
    box(x,y+h+.14,z+.06,w+.373,.083,.397,wood);
    for(let j=0;j<9;j++){
      const X=l+.044+j*.365;
      box(X,y+h+.214,z+.11,.363,.109,.481,slate,'tile');
      box(X,y+h+.27,z+.12,.065,.067,.495,0x727371,'solid');
    }
  }
  // Barrel drums on raised trestles, with stretched skin, rims and bosses.
  function signalDrum(x,y,z,r){
    const n=far?10:18;
    const p=(j,size,depth)=>[x+size*r*cos(j*tau/n),y+size*r*sin(j*tau/n),z+r*depth];
    for(let t of [-1,1]){
      for(let j=0;j<n;j++){
        const a=p(j,.893,t*.637),b=p(j+1,.893,t*.637);
        quad('grain',red,p(j,1.073,0),p(j+1,1.073,0),b,a);
        quad('metal',0x997044,a,b,p(j+1,.816,t*.674),p(j,.816,t*.674));
        quad('linen',0xd1a66e,p(j,.816,t*.674),p(j+1,.816,t*.674),p(j+1,.038,t*.692),p(j,.038,t*.692));
        if(!far&&t===1){
          const [a,b,c]=p(j,.855,.674);
          box(a,b,c,.067,.064,.043,brass,'metal')
        }
      }
      const X=x+t*r*.99;
      beam([X,y-1.57*r,z],[x+t*.596*r,y-.58*r,z],.083,wood);
      box(X,y-r*1.68,z,r*.43,.143,.784,dark)
    }
    box(x,y-.933*r,z,2.117*r,.117,.469,red);
    if(!far){
      const uv=(j,d)=>[.5+cos(j*tau/n)*d,.5+sin(j*tau/n)*d];
      for(let j=0;j<n;j++){
        quad('beads',0xdaa97a,p(j,.422,.697),p(j+1,.422,.697),p(j+1,0,.698),p(j,0,.698),1,1,
          [...uv(j,.48),...uv(j+1,.48),.5,.5,.5,.5]);
      }
      for(let j of [-1,1]){
        const X=x+j*1.014*r;
        box(X,y-.944*r,z,.128,.983*r,.194,dark);
        box(X,y-.028*r,z,.164,.128,.196,brass,'metal');
        beam([X,y-.817*r,z+.247],[x+j*.91*r,y+.166*r,z+.389],.021,oak)
      }
    }
  }
  // A graded rank of small bronze chimes suspended on a mortised frame.
  function bells(x,y,z,k){
    for(let q of [-1,1]){
      box(x+q*1.09*k,y,z,.139*k,2.21*k,.149*k,red);
      box(x+q*1.09*k,y,z,.37*k,.24*k,.41*k,dark);
      box(x+q*1.09*k,y+2.13*k,z,.249*k,.246*k,.28*k,teal);
      if(!far)beam([x+q*1.09*k,y+1.761*k,z],[x+q*.64*k,y+2.196*k,z],.061*k,wood);
    }
    box(x,y+2.2*k,z,2.927*k,.14*k,.22*k,red);
    box(x,y+2.331*k,z,3.13*k,.079*k,.224*k,brass,'metal');
    for(let j=-2;j<=2;j++){
      const X=x+j*.391*k,Y=y+k*(1.051+.063*j),h=k*(.822-.061*j),r=k*(.181-.014*j);
      box(X,Y+h,z,.061*k,.373*k,.072*k,brass,'metal');
      shaft(X,Y,z,r,h,0x9c7943,'metal',r*.586,7);
      if(!far){
        shaft(X,Y,z,r*1.037,.098*k,brass,'metal',r,7);
        shaft(X,Y+h*.74,z,r*.72,.061*k,brass,'metal',r*.72,7);
        shaft(X,Y-.042*k,z,r*.226,.09*k,dark,'metal',r*.216,5)
      }
    }
  }
  function insignia(x,y,z){
    // Each principal terrace has its own ceremonial furnishings.
    if(region===2){bells(x,y,z,.91);return}
    if(region===0){signalDrum(x,y+1.349,z,.792);return}
    for(let q of [-1,1]){
      box(x+q*.681,y,z,.106,2.747,.119,wood);
      box(x+q*.681,y,z,.234,.172,.245,dark);
      shaft(x+q*.681,y+2.69,z,.118,.445,brass,'metal',.006);
    }
    box(x,y+2.51,z,1.981,.114,.143,teal);
    banner(x,y+.37,z,2.119,1.112,.299,false)
  }
  function manor(){
    hall(2.4,16,10,4.26,5,true,false,[[8.96,12.9,7.45],[8.65,14.23,7.63],[8.8,12.37,7.98]][region]);
    if(region===0){
      hall(8.96,12.9,7.45,4.03,5,true,true,[14.48,9.73,5.35]);
      hall(14.48,9.73,5.35,3.64,3,true);
      for(let s of [-1,1])pennant(s*2,20.16,0,3.35,2.18);
    }else if(region===1){
      hall(8.65,14.23,7.63,3.97,5,true,true,[14.78,14.05,3.43]);
      box(0,14.71,0,7.11,.28,3.49,teal);
      for(let side of [-1,1])railing(0,14.96,side*1.66,6.57,6,dark);
      for(let s of [-1,1]){
        at(5.15*s,-15);
        watch(14.78,3.74,3.43,2.78,true,slate);
      }
      at(0,-15);
      for(let side of [-1,1])box(side*1.92,14.96,0,.138,1.98,.12,red);
      roof(0,16.88,0,6.57,4.21,1.41,false,slate);
    }else{
      watch(8.8,12.37,7.98,3.81,true,slate,[14.2,8.16,5.59]);
      box(0,12.69,0,7.89,1.66,5.32,red);
      hall(14.2,8.16,5.59,3.79,3,true,true,[19.27,4.85,3.16]);
      watch(19.27,4.85,3.16,2.88,true,slate);
      pennant(-.09,23.5,0,3.1,2.28);
    }
    at(0,-15);
    for(let side of [-1,1])insignia(side*5.39,2.44,5.799);
    if(far)for(let side of [-1,1])farFire((region===1?4.201:3.974)*side,3.431,5.785,1.04);
    if(!far){
      for(let s of [-1,1]){
        for(let j=0;j<=5;j++){
          const z=9-j*.499,y=.32+j*.473;
          box(s*3.43,y-.18,z,.19,.83,.17,cap,'brick');
          box(s*3.43,y+.61,z,.23,.11,.23,cap,'brick');
          if(j)beam([s*3.43,y+.36,z],[s*3.43,y-.113,z+.499],.073,cap,'brick');
        }
        for(let j=0;j<6;j++)box(s*(3.51+j*1.03),2.44,6.18,.128,.92,.128,red);
        for(let h of [2.71,3.15])box(s*6.18,h,6.18,5.22,.088,.12,oak);
      }
      // Cast bronze fire pans on the raised terrace.
      for(let s of [-1,1]){
        let x=(region===1?4.201:3.974)*s;
        for(let q of [-1,1])box(x+.27*q,2.42,5.77,.095,.41,.095,teal);
        shaft(x,2.79,5.77,.32,.55,0x635039,'metal',.58,10);
        shaft(x,3.31,5.77,.64,.078,brass,'metal',.64,10);
        shaft(x,3.393,5.77,.59,.045,black,'solid',.002,10);
        for(let j of [-1,1]){
          const X=x+j*.571;
          beam([X,3.327,5.75],[X+.084*j,3.514,5.75],.043,brass,'metal');
          beam([X+.084*j,3.514,5.75],[X+.071*j,3.516,5.998],.033,brass,'metal')
        }
        flame(x,3.431,5.785,1.04);
        smokeSource(x,3.832,5.77,.823);
      }
    }
  }
  function gateHouse(){
    hall(7.52,14.3,5.14,3.7,5,true,false,[[12.11,9.56,4.03],[12.58,14.76,3.61],[12.76,11.27,4.24]][region]);
    if(region===0){
      hall(12.11,9.56,4.03,3.21,3,true);
      for(let s of [-1,1])pennant(s*3.03,17.02,0,2.98,2.16);
    }else if(region===1){
      box(0,12.48,0,6.06,.37,3.75,teal);
      for(let side of [-1,1]){
        railing(0,12.81,side*1.62,5.52,6,oak);
        for(let j of [-1,1]){
          beam([2.61*j,14.03,1.61*side],[1.95*j,14.83,1.61*side],.082,wood);
          box(j*2.56,12.82,1.61*side,.167,2.03,.164,red);
        }
        box(0,14.82,1.61*side,5.74,.22,.331,dark);
      }
      roof(0,15.069,0,5.793,4.62,.91,false,slate);
      for(let s of [-1,1]){
        at(5.07*s,32);watch(12.58,4.61,3.61,3.36,false,slate);
      }
    }else{
      watch(12.76,11.27,4.24,3.24,true,slate,[17.08,6.84,3.34]);
      box(0,16.81,0,6.95,.46,3.6,red);
      roof(0,17.08,0,8.28,5.57,1.66,false,slate);
      pennant(-1.16,18.61,0,3.01,2.82);
    }
    at(0,32);
  }
  function cottage(x,z,a=0,w=7,d=5,trade=-1,upper=false){
    at(x,z,a);
    solid(0,0,w+.94,d+.95,3.2);
    hall(.025,w,d,3.16,3,false,false,upper?[4.08,w*.76,d*.79]:(villageSite&&region===0&&!x?[4.44,5.13,3.28]:null));
    {
      const s=x>0?1:-1;
      creeper(s*.417*w,3.659,d*.5+1.27,1.28+leafRand()*.97,1.32+leafRand()*1.79,[0x7a892d,0x9b571b,0x5b702f][region]);
      creeper(s*.462*w,3.693,d*.5+1.34,1.22,.96+leafRand()*.64,0x728038);
    }
    if(upper){
      watch(4.08,w*.76,d*.79,2.76,region===2);
    }
    if(trade>=0&&!far){
      const edge=d*.5;
      shopSign(-w*.41,2.87,edge+.58,trade,.81);
      const c=shopCloth[trade%4];
      for(let i=0;i<5;i++){
        const l=-1.47+i*.588,r=l+.58;
        const Y=1.994+.054*cos(i*9),f=edge+.841;
        quad('linen',c,[l,2.29,f],[r,2.29,f],[r,2.87,edge+.07],[l,2.87,edge+.07]);
        quad('linen',c,[l,Y,f+.037],[r,Y+.021,f+.051],[r,2.29,f],[l,2.29,f]);
        quad('frieze',0xdfc891,[l,Y-.083,f+.037],[r,Y-.059,f+.051],[r,Y+.021,f+.051],[l,Y,f+.037],4,1);
        if(i%2)shaft(r,Y-.191,f+.053,.019,.136,brass,'metal',.011,5);
      }
      box(0,2.25,edge+.79,3.15,.077,.08,wood);
      for(let k of [-1,1]){
        beam([1.43*k,2.66,edge],[1.43*k,2.25,edge+.83],.041,oak);
        const X=k*(w*.34);
        box(X,.31,edge+.17,.83,.52,.52,oak);
        box(X,.79,edge+.17,.9,.095,.59,dark);
        for(let n of [-1,1])box(X+n*.273,.322,edge+.182,.081,.549,.534,dark);
        if(k===1&&(trade===1||trade===5||trade===6))basket(X,.871,edge+.21,.338,.32,trade===1?0x7d9240:trade===5?0xf8bc44:0x9b9162);
        else for(let n of [-1,1])urn(X+n*.225,.88,edge+.14,.49+.07*n,n>0?teal:0x914521,.286);
        if(k===1||villageSite){
          const a=k*w*.245;
          beam([a,2.71,edge],[a,2.734,edge+.464],.036,wood);
          if(trade===3)beam([a-.36,2.72,edge+.46],[a+.36,2.72,edge+.46],.034,oak);
          display(a,2.72,edge+.442,trade)
        }
      }
    }
  }
  function urn(x,y,z,h,c,r=.26){
    if(far)return;
    let b=h*r;
    shaft(x,y,z,b*.71,h*.59,c,'solid',b,9);
    shaft(x,y+.59*h,z,b,h*.24,c,'solid',b*.56,9);
    shaft(x,y+.83*h,z,b*.56,h*.13,c,'solid',b*.58,9);
    shaft(x,y+.94*h,z,b*.69,h*.06,brass,'metal',b*.69,9);
    shaft(x,y+.97*h,z,b*.67,h*.024,dark,'solid',.001,9);
    shaft(x,y+.42*h,z,b*.98,h*.033,oak,'grain',b*.99,9);
  }
  function ropeOfLights(x1,z1,x2,z2,h,n){
    const point=a=>[x1+(x2-x1)*a,h-.92*4*a*(1-a),z1+(z2-z1)*a];
    for(let x of [0,1]){
      const p=point(x);
      box(p[0],3.13,p[2],.084,h-3.11,.084,dark);
      shaft(p[0],h-.04,p[2],.091,.21,brass,'metal',.015,6);
    }
    for(let i=1;i<=n;i++){
      const p=point(i/n);beam(point((i-1)/n),p,.018,wood);
      if(i!==n)lantern(...p,i%3?.619:.787);
    }
  }
  function warRack(x,z){
    if(far)return;
    for(let s of [-1,1]){
      beam([x+s*.63,0,z],[x-s*.29,2.8,z-.06],.044,oak);
      beam([x-s*.29,2.8,z-.06],[x-s*.39,3.12,z-.07],.061,0x9aa4a9,'metal');
      shaft(x-s*.39,3.11,z-.07,.076,.33,0xbdc6c7,'metal',.001,5);
    }
    const point=(i,r,f)=>[x+r*cos(i*tau/14),.81+r*sin(i*tau/14),z+f];
    for(let j=0;j<14;j++){
      quad('grain',j%2?wood:oak,point(j,.61,.1),point(j+1,.61,.1),point(j+1,.17,.21),point(j,.17,.21));
      quad('metal',black,point(j,.66,.11),point(j+1,.66,.11),point(j+1,.59,.12),point(j,.59,.12));
      quad('metal',brass,point(j,.22,.21),point(j+1,.22,.21),point(j+1,.001,.31),point(j,.001,.31));
    }
  }
  function farFire(x,y,z,k){
    const r=k*.273;
    box(x,y-.224,z,r*2.21,.212,.43,0x514234);
    quad('lamp',0xffc360,[x-r,y,z],[x+r,y,z],[x+r*.61,y+.66*k,z],[x-r*.18,y+.66*k,z]);
  }
  function flame(x,y,z,k){
    const X=cx+cs*x+sn*z,Z=cz+cs*z-sn*x;
    fires.push([X,y,Z,k]);
    for(let j=0;j<9;j++){
      const a=j*tau/9;
      shaft(x+k*.207*sin(a),y-.037,z+k*.207*cos(a),.085,.091,j%3===1?0xbb4e1d:0x9e2f11,'light',.024,5)
    }
  }
  function smokeSource(x,y,z,k){
    if(!far)flues.push([cx+cs*x+sn*z,y,cz+cs*z-sn*x,k]);
  }
  // The smoke, steam, torch flames and sparks share one transparent draw.
  // Negative scale identifies the fire sprite at the base of each plume.
  function vapour(target){
    if(!flues.length)return;
    if(!makeSite.smoke){
      makeSite.smoke=new T.ShaderMaterial({
        transparent:true,depthWrite:false,
        uniforms:{clock:{value:0},darkness:{value:0},rain:damp},
        vertexShader:`
          uniform float clock;
          attribute vec4 steam;
          varying vec2 spot;
          varying float alpha;
          varying vec2 fireInfo;
          void main(){
            spot=steam.xy;
            fireInfo=vec2(0.);
            if(steam.w<0.){
              float scale=-steam.w;
              vec4 p=modelViewMatrix*vec4(position,1.);
              fireInfo=vec2(1.,steam.z);
              alpha=smoothstep(.28,1.77,-p.z)*(1.-smoothstep(61.,84.,-p.z));
              p.xy+=scale*vec2(spot.x*1.61,spot.y*1.659+.508);
              gl_Position=projectionMatrix*p;return;
            }
            float u=fract(steam.z+clock*.22);
            float k=steam.w;
            float swirl=clock*1.17+position.z+u*5.;
            vec3 v=position;
            v.y+=u*(4.+.16*sin(swirl))*k;
            v.x+=k*(.29*u*sin(swirl)+1.65*u*u);
            v.z+=k*(.17*u*cos(swirl)+.34*u*u);
            vec4 p=modelViewMatrix*vec4(v,1.);
            p.xy+=spot*vec2(1.,1.31)*(.19+u)*k;
            alpha=smoothstep(0.,.17,u)*(1.-u)*(1.-u*.8)*(.9+.1*sin(swirl));
            alpha*=smoothstep(.75,2.7,-p.z)*(1.-smoothstep(48.,89.,-p.z));
            gl_Position=projectionMatrix*p;
          }`,
        fragmentShader:`
          uniform float darkness,rain,clock;
          varying vec2 spot;
          varying float alpha;
          varying vec2 fireInfo;
          void main(){
            if(fireInfo.x>.5){
              float time=clock*3.29+fireInfo.y;
              vec2 p=spot*vec2(1.61,1.659)+vec2(0.,.508);
              float y=max(0.,p.y)*(1.+.44*rain);
              float sway=.44*sin(.69*time+3.8*y)+.22*cos(1.8*time+1.9*y);
              float x=p.x-y*(.22*sway+.105);
              float heat=.036*cos(28.8*x-1.9*time+3.5*y)+.059*sin(18.7*y-4.85*time-9.6*x);
              heat+=.035*cos(43.3*x+4.9*y+time*2.94)+.034*cos(8.*y-time*5.31);
              float distanceToCore=abs(x+.037*sin(y*13.-time*3.))+.343*y;
              float rise=distanceToCore-heat;
              float sheet=(1.-smoothstep(.289,.343,rise))*smoothstep(-.111,.02,p.y);
              float hot=(1.-smoothstep(.038,.292,rise));
              vec3 flame=mix(vec3(1.47,.143,.004),vec3(6.41,3.1,.23),hot);
              float haze=exp(-2.96*length(vec2(p.x,p.y-.31)))*(1.-smoothstep(.69,1.43,length(p)));
              float embers=0.;
              for(int j=0;j<5;j++){
                float k=float(j),r=fract(time*(.214+.038*k)+k*.532+fireInfo.y);
                vec2 q=vec2(.22*sin(time*1.20+k*2.9)+r*(.36+.127*sway),.42+1.217*r);
                embers+=max(0.,1.-length((p-q)*vec2(104.,57.)))*(1.-r);
              }
              float body=sheet+embers;
              vec3 tint=mix(vec3(1.31,.372,.045),flame,clamp(body,0.,1.));
              gl_FragColor=vec4(tint,alpha*min(1.,body+haze*(.19+.21*darkness)));
            }else{
              float d=dot(spot,spot);
              float edge=1.-smoothstep(.01,.89,d);
              gl_FragColor=vec4(mix(vec3(.62,.55,.45),vec3(.17,.22,.28),darkness),.132*alpha*edge*edge);
            }
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }`
      });
    }
    const pos=[],data=[],ix=[];
    for(let [x,y,z,k] of flues)for(let j=0;j<13;j++){
      const id=pos.length/3;
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        pos.push(x,y,z);data.push(u,v,j/13+x*.37,k);
      }
      ix.push(id,id+1,id+2,id,id+2,id+3);
    }
    for(let [x,y,z,k] of fires){
      const id=pos.length/3;
      for(let [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
        pos.push(x,y,z);data.push(u,v,x*8.73+z*3.118,-k);
      }
      ix.push(id,id+1,id+2,id,id+2,id+3);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('steam',new T.Float32BufferAttribute(data,4));geo.setIndex(ix);
    geo.computeBoundingSphere();geo.boundingSphere.radius+=6;
    const mesh=new T.Mesh(geo,makeSite.smoke);mesh.renderOrder=1;target.add(mesh);
  }
  function vendor(x,z,job){
    const jacket=[0x663c34,0x335759,0x45384b,0x7a4935,0x424450,0x80523d,0x686c50,0x435670][job];
    const hair=0x251914,skin=[0xb37950,0xc38b5e,0x956445][job%3],lining=0xc9b28f;
    const tube=(color,rows,n=9)=>{
      let prev;
      for(const [h,rx,rz,d=0] of rows){
        const ring=[];
        for(let i=0;i<n;i++)ring.push([x+rx*sin(i*tau/n),h,z+d+rz*cos(i*tau/n)]);
        if(prev)for(let i=0;i<n;i++){
          const j=(i+1)%n;quad('folk',color,prev[i],prev[j],ring[j],ring[i]);
        }
        prev=ring;
      }
    };
    tube(jacket,[[.07,.296,.181],[.63,.247,.157],[1.06,.191,.131],[1.36,.261,.142],[1.448,.219,.113],[1.488,.075,.086]]);
    tube(hair,[[.976,.203,.158],[1.064,.205,.141]]);
    tube(skin,[[1.422,.077,.068],[1.55,.072,.065],[1.568,.057,.083,.039],[1.591,.084,.104,.028],[1.64,.114,.123,.026],[1.692,.115,.124,.024],[1.756,.109,.114,.019],[1.807,.058,.074]],14);
    tube(hair,[[1.697,.128,.112,-.004],[1.767,.124,.139],[1.836,.082,.105],[1.856,.001,.001]]);
    if(job%3!==2){
      tube(job%2?jacket:hair,[[1.764,.125,.142],[1.806,.126,.141],[1.871,.035,.052]]);
      tube(hair,[[1.814,.056,.046,-.056],[1.897,.063,.056,-.058],[1.924,.01,.02,-.071]]);
    }else tube(0xae7738,[[1.736,.24,.221],[1.749,.25,.226],[1.912,.012,.01]]);
    for(let s of [-1,1]){
      beam([x+s*.086,1.485,z+.075],[x-s*.064,1.241+.04*s,z+.151],.021,lining,'folk');
      beam([x+s*.215,1.405,z],[x+s*.289,1.176,z+.112],.091,jacket,'folk');
      const X=s*(job%2?.235:.151),Y=1.299+s*.041,Z=z+.39;
      beam([x+s*.289,1.19,z+.11],[x+X,Y,Z],.076,jacket,'folk');
      beam([x+X,Y,Z],[x+X*.81,Y+.015,Z+.078],.041,skin,'folk');
      box(x+s*.05,1.682,z+.141,.04,.01,.008,hair,'folk');
      box(x+s*.057,1.704,z+.136,.061,.008,.009,hair,'folk');
      box(x+s*.109,1.631,z+.021,.029,.062,.039,skin,'folk');
    }
    box(x,1.612,z+.139,.053,.006,.014,0x734431,'folk');
    beam([x,1.641,z+.148],[x,1.687,z+.144],.011,skin,'folk');
    box(x,1.641,z+.148,.027,.012,.023,skin,'folk');
    if(job%2)tube(hair,[[1.583,.051,.035,.093],[1.494,.018,.014,.152]]);
  }
  function kitchen(x,z){
    shaft(x,1.15,z,.27,.127,0x463129,'grain',.27,9);
    shaft(x,1.27,z,.213,.059,0xba4016,'light',.225,9);
    shaft(x,1.301,z,.189,.181,0x534638,'metal',.329,11);
    shaft(x,1.482,z,.342,.07,brass,'metal',.335,11);
    shaft(x,1.542,z,.313,.014,0xca903b,'solid',.002,11);
    for(let i of [-1,1])box(x+.347*i,1.46,z,.133,.056,.147,black,'metal');
    smokeSource(x,1.56,z,.63);
  }
  // Rope-bound baskets, dyed fabrics and displays for each trade.
  function basket(x,y,z,r,h,c){
    shaft(x,y,z,r*.69,h,0xddb98b,'basket',r,11);
    shaft(x,y+h*.93,z,r*1.05,h*.084,oak,'grain',r*1.06,11);
    shaft(x,y+h*.86,z,r*1.027,h*.07,0x704025,'grain',r*1.027,11);
    if(c){
      shaft(x,y+h,z,r*.98,r*.278,c,'clay',r*.37,11);
      shaft(x,y+h+r*.278,z,r*.37,r*.021,c,'clay',r*.004,11);
    }
  }
  function display(x,y,z,job){
    if(far)return;
    const X=x+.016*sin(job*2.81);
    if(job===3){
      const c=shopCloth[Math.round(abs(x*7.74))%4],d=.88+sin(x*11)*.16;
      const P=(u,v)=>[X+u*.247+.07*v,y-d*v,z+.041*sin(u*5+.65)+v*.057];
      for(let i=0;i<7;i++){
        const a=i*2/7-1,b=a+2/7;
        quad('linen',c,P(a,1),P(b,1),P(b,0),P(a,0));
        quad('frieze',0xbb9967,P(a,1.074),P(b,1.074),P(b,1),P(a,1));
        quad('linen',brass,P(a,1.098),P(b,1.088),P(b,1.074),P(a,1.074));
      }
      return;
    }
    if(job===4){
      for(let j of [-1,1]){
        let x=X+j*.11,Y=y-.216;
        beam([x,y,z],[x,Y,z],.023,oak);
        box(x,Y-.051,z,.173,.034,.041,brass,'metal');
        const tip=[x-.04,Y-.751,z+.021],p=[x-.031,Y-.607,z+.022];
        for(let d of [-1,1])quad('metal',d>0?0xded7ca:0xa6a798,[x,Y-.051,z+.036],[x+d*.039,Y-.045,z],[p[0]+d*.027,p[1],z],tip);
        beam([x,Y-.024,z+.027],tip,.008,0x707482,'metal');
      }
      return;
    }
    beam([X,y,z],[x,y-.237,z],.007,0xb48142);
    if(job===6){
      for(let j of [-1,1]){
        const q=x+j*.101,b=y-.27;
        beam([X,y-.146,z],[q,b,z+.041],.006,oak);
        const p=(u,v,d)=>[q+u,b-v,z+d];
        quad('solid',0xa79588,p(-.069,-.034,0),p(.069,-.034,0),p(.022,.128,.02),p(-.022,.128,.02));
        for(let t of [-1,1]){
          quad('solid',t>0?0xe4d9b1:0x698293,p(0,.083,.07),p(t*.08,.327,0),p(t*.066,.426,0),p(0,.49,.057));
          box(q+.023*t,b-.411,z+.057,.022,.019,.019,black,'metal');
        }
      }
      return;
    }
    for(let i=0;i<5;i++){
      const X=x+.046*sin(i*2.62),Y=y-.267-i*.093,Z=z+.02*cos(i*2.06);
      const col=[0x973820,0x55722d,0xbe6c39,0x957d39,0x744b2b,0xe0b344,0x807c6c,0xba5528][job];
      shaft(X,Y-.036,Z,.013,.067,col,'solid',.076,6);
      shaft(X,Y+.027,Z,.076,.08,col,'solid',.023,6);
      if(job===1||job===5)for(let k of [-1,1]){
        quad('linen',job===1?0x6d8244:0xe8bc54,[X,Y+.054,Z+.014],[X+.184*k,Y-.034,Z],[X+.252*k,Y-.118,Z+.013],[X+.126*k,Y-.082,Z+.026]);
      }
    }
  }
  function canopy(job){
    const c=[0xaa683e,0x678561,0xbc7447,0x526b84,0x37597b,0xb37832,0x367473,0x963d21][job];
    const top=(job===3||job===6||job===0)?0xd7be86:c;
    const point=(u,v,t=1)=>[2.25*u,3.17-.49*v-.12*sin(v*3.14)+.039*cos(4.6*u+job)*v-.073*(1-u*u)*v,t*1.46*v];
    if(!far){
      for(let j of [-1,1]){
        beam([-2.23,2.568,1.392*j],[2.23,2.568,1.392*j],.043,dark);
        for(let i of [-1,1]){
          beam([i*1.863,3.029,.04*j],[i*1.87,2.546,1.42*j],.047,wood);
          beam([i*1.86,1.886,.036*j],[i*1.89,2.561,1.402*j],.017,oak);
        }
      }
    }
    const n=far?6:24;
    for(let j=0;j<n;j++){
      const a=j*2/n-1,b=(j+1)*2/n-1;
      for(let side of [-1,1]){
        let l=far?1:3;
        for(let k=0;k<l;k++){
          const f=k/l,g=(k+1)/l;
          quad('linen',top,point(a,g,side),point(b,g,side),point(b,f,side),point(a,f,side),1,1,[a,g,b,g,b,f,a,f]);
        }
        const k=Math.floor(j/4),drop=.241+.04*sin(k*15.2+job);
        function valance(u,h){
          const p=point(u,1,side);
          let d=h*(drop+.055*abs(sin(3*Math.PI*u)));
          p[1]-=d;p[2]+=.043*side*h*sin(18*u+job);
          p[0]+=d*.091;return p;
        }
        quad('linen',c,valance(a,1),valance(b,1),valance(b,0),valance(a,0),.27,.38);
        if(!far){
          if(side===1){
            quad('frieze',0xfed38b,valance(a,1.38),valance(b,1.38),valance(b,1),valance(a,1),1,1);
            quad('linen',brass,valance(a,1.45),valance(b,1.45),valance(b,1.38),valance(a,1.38));
          }
          if(!(j%4)){
            const p=valance(a,1.45);
            shaft(p[0],p[1]-.162,p[2],.027,.184,c,'linen',.011,5)
          }
        }
      }
    }
  }
  function stall(x,z,a,tint,job){
    at(x,z,a);solid(0,0,3.99,2.44,2.82);
    box(0,.04,.4,3.88,1.03,.87,wood);
    box(0,1.03,.4,4.13,.14,1.14,oak);
    for(const s of [-1,1]){
      box(1.84*s,0,0,.12,3.14,.12,dark);
      beam([1.84*s,2.321,0],[1.84*s,2.631,1.05],.04,dark);
    }
    box(0,3.08,0,4.65,.104,.12,dark);
    if(!far){
      const start=batches.folk?.pos.length||0;
      vendor(.064,-.497,job);
      for(let i=start+1;i<batches.folk.pos.length;i+=3)batches.folk.pos[i]+=.135;
      box(.062,.009,-.468,.93,.211,.733,wood);
      shopSign(1.816,2.61,1.267,job,.86);
    }
    canopy(job);
    for(let i=0;i<6;i++){
      const l=-2.25+.75*i;
      if(!far){
        if(i===1||i===4)display(l+.33,2.593,1.39,job);
        if(i===1&&(job===0||job===7)){
          kitchen(l+.375,.46);continue;
        }
        box(l+.375,1.16,.4,.684,.12,.67,oak);
        const goods=[0xcc552c,0xe0b457,0x819037,0x8b372a,0xc5793c,0x96ab62][i];
        for(let s of [-1,1])box(l+.375,1.26,.4+s*.314,.681,.086,.045,wood);
        if(job===3){
          for(let j=0;j<4;j++){
            box(l+.374,1.296+j*.087,.41,.593,.086,.54,shopCloth[(i+j)%4],'linen');
            box(l+.224,1.297+j*.087,.413,.083,.088,.55,brass,'linen');
          }
        }else if(i===2||i===5||job===0||job===2){
          urn(l+.25,1.29,.39,i===2?.329:.554,teal);urn(l+.51,1.29,.6,i===2?.291:.39,red);
        }else if(job===5){
          basket(l+.36,1.288,.406,.241,.19,i===0?0xdbc591:0xf6c54f)
        }else if(job===6){
          for(let j=0;j<3;j++){
            const X=l+.154+j*.169;
            const p=(a,b)=>[X+a,1.293+b*.088,.162+b];
            quad('metal',0xb2ae92,p(-.085,0),p(.085,0),p(.017,.144),p(-.017,.144));
            for(let s of [-1,1])quad('solid',s>0?0x92a0a1:0xcebf94,p(.004,.134),p(.065*s,.33),p(.057*s,.49),p(0,.562));
          }
        }else if(job===4){
          for(let j=0;j<3;j++){
            const A=l+.183+j*.177;
            beam([A,1.319,.18],[A+.069,1.342,.72],.028,0x919297,'metal');
            box(A,1.33,.261,.134,.034,.038,black,'metal');
          }
        }else for(let j=0;j<10;j++){
          const X=l+.183+(j%3)*.184,Z=.217+Math.floor((j%9)/3)*.18,Y=j===9?1.436:1.279;
          shaft(X,Y,Z,.059,.104,goods,'solid',.095,5);
          shaft(X,Y+.104,Z,.095,.082,goods,'solid',.026,5);
        }
      }
    }
    lantern(-1.93,2.69,1.537,.78);
    if(!far){
      for(let s of [-1,1]){
        box(s*1.52,.07,-.67,.84,.54,.63,oak);
        for(let j of [-1,1])box(s*1.52+j*.24,.06,-.67,.064,.586,.669,dark);
        urn(s*1.48,.64,-.65,.8,s>0?0x92736a:teal);
      }
      for(let i=0;i<13;i++){
        const X=-1.794+i*.299;
        box(X,.192,.842,.283,.733,.058,i%2?wood:0x5d3925);
      }
      for(let i of [-1,1]){
        const x=i*1.569;
        if(job===4){
          for(let j=0;j<2;j++){
            const X=x+j*.232*i;
            beam([X,.027,1.017],[X-.19*i,1.277,.996],.036,red);
            beam([X-.001*i,.027,1.017],[X-.016*i,.133,1.014],.042,brass,'metal');
            beam([X-.166*i,1.11,1.003],[X-.188*i,1.268,.996],.041,brass,'metal');
            beam([X-.114*i,.79,1.007],[X-.127*i,.865,1.006],.041,dark,'metal');
            box(X-.187*i,1.27,.996,.208,.04,.07,0xb48353,'metal');
            beam([X-.19*i,1.29,.996],[X-.225*i,1.561,.993],.032,dark);
            beam([X-.224*i,1.541,.993],[X-.228*i,1.59,.992],.044,brass,'metal');
          }
        }else{
          basket(x,.013,1.115,.327,.49,i>0?0xe7b84c:0xcb8f5c);
          if(job===6||job===7)for(let j=0;j<7;j++){
            const X=x+.163*cos(j*2.093),Z=1.133+.14*sin(j*2.093),Y=.542+.023*j;
            shaft(X,Y,Z,.109,.082,j%2?0xa43a17:0x858e33,'solid',.031,6);
          }
        }
      }
      for(let z of [.046,.881]){
        for(let x of [-1.8,0,1.8])box(x,.09,z,.16,.936,.093,dark);
        for(let y of [.23,.88])box(0,y,z,3.89,.12,.05,oak);
        if(z>.5){
          for(let j of [-1,1]){
            const a=j*.116,b=j*.82;
            quad('linen',tint,[a,.338,.932],[b,.338,.932],[b,1.097,.923],[a,1.097,.923]);
            quad('frieze',0xfbcd78,[a,.197,.939],[b,.197,.939],[b,.338,.932],[a,.338,.932],4,1);
            box(j*.47,1.058,.941,.834,.043,.056,oak);
          }
        }
      }
    }
  }
  // Local planting density never consumes the game or collision random stream.
  let leaves;
  const leafRand=()=>((leaves=Math.imul(leaves,1664525)+1013904223>>>0)/4294967296);
  function creeper(x,y,z,w,h,c,dz=0){
    const L=x-w*.5,R=x+w*.5,b=y-h,k=.053+.08*leafRand(),u=leafRand()>.5?0:1,v=1-u;
    quad('garden',c,[L,b,z+dz],[R,b,z+dz+.014],[R,y,z],[L,y,z],1,1,[u,.501,v,.501,v,.997,u,.997]);
    quad('garden',c,[L+w*.11,b+h*.19,z+dz+k*1.19],[R,b+h*.11,z+dz+k],[R+w*.074,y+.063,z+.057],[L+w*.017,y+.037,z+.087],1,1,[v,.501,u,.501,u,.995,v,.995])
  }
  function orchardTree(X,Y,Z,direction,scale){
    const r=leafRand;
    const tone=region===0?[0xa14b23,0xa34218,0xad5a21,0xd57022,0xec8029,0xff9d38]:
      region===1?[0x927628,0x998515,0xb98812,0xe79917,0xf3b52c,0xffc841]:
      [0x445a28,0x44632a,0x506c2b,0x798336,0xa69841,0xb3aa36];
    function limb(p,q,a,b){
      let V=new T.Vector3(...q).sub(new T.Vector3(...p)),L=V.length();V.divideScalar(L);
      const u=new T.Vector3(V.y,-V.x,0).normalize(),v=u.clone().cross(V).normalize();
      let A,B;
      for(let k=0;k<=6;k++){
        const D=u.clone().multiplyScalar(sin(k*tau/6)).addScaledVector(v,cos(k*tau/6));
        let C=D.clone().multiplyScalar(a).add(new T.Vector3(...p)).toArray(),
          E=D.multiplyScalar(b).add(new T.Vector3(...q)).toArray();
        if(k)quad('grain',k%3===2?0x73563a:0x604831,A,B,E,C,L*.62,.132);
        A=C;B=E;
      }
    }
    const point=(x,y,z)=>[X+direction*x*scale,Y+y*scale,Z+z*scale];
    if(far){
      const high=point(city?1.25:1.76,5.58,0);
      beam(point(0,0,0),high,.147*scale,0x604831);
      for(let i=0;i<9;i++){
        const a=i*2.401,s=cos(a),c=sin(a),x=high[0]+1.15*scale*c,
          y=high[1]+scale*(.71*sin(i*3.81)+.2),z=high[2]+.79*scale*s;
        const A=(u,v)=>[x+scale*3.227*s*u,y+scale*(2.036*v+.407*u),z+scale*3.227*c*u];
        quad('garden',tone[city?2:i%4],A(-1,-1),A(1,-1),A(1,1),A(-1,1),1,1,[0,.005,1,.005,1,.497,0,.497]);
      }
      return;
    }
    const spray=(p,d,shade)=>{
      for(let j=0;j<5;j++){
        const a=r()*tau,theta=r()*tau,v=.7+.51*r(),size=d*scale*v;
        const dx=size*sin(a),dz=size*cos(a),tilt=(r()-.47)*.63;
        let X=p[0]+cos(theta)*size*.42,Y=p[1]+(r()-.57)*size*.87,Z=p[2]+sin(theta)*size*.42;
        const A=(k,u)=>[X+k*dx+u*dz*.41,Y+size*(k*tilt+u*.66),Z+k*dz-u*dx*.41];
        const l=shade+(j%3),col=tone[Math.min(5,l)];
        quad('garden',col,A(1,-1),A(-1,-1),A(-1,1),A(1,1),1,1,[1,.006,0,.006,0,.498,1,.498]);
        if(j%2===0){
          const B=(k,u)=>[X+k*dz+u*dx*.54,Y+size*(k*.19+u*.45),Z-k*dx+u*dz*.54];
          quad('garden',tone[Math.min(5,l+1)],B(-1,-1),B(1,-1),B(1,1),B(-1,1),1,1,[0,.004,1,.004,1,.498,0,.498]);
        }
      }
    };
    const trunk=[point(0,-.12,0),point(.05,1.31,-.07),point(city?.36:.77,2.42,.02),point(city?1.12:1.681,3.52,-.17),point(1.37,4.36,-.09),point(1.73,5.16,.13)];
    for(let j=1;j<trunk.length;j++)limb(trunk[j-1],trunk[j],scale*(.302-.04*j),scale*(.263-.04*j));
    for(let i=0;i<11;i++){
      const alpha=2.401*i+r()*.9,stem=2+Math.floor(i*.354);
      const D=.93+2.18*r(),dx=D*cos(alpha),dz=D*sin(alpha);
      let x=(city?1.1:1.89)+dx*.74,y=3.69+i*.239+.67*r(),z=dz*.53;
      let elbow=point(x,y-.069,z);
      limb(trunk[stem],elbow,.125*scale,.08*scale);
      const up=point(x+.185,y+.53,z);
      limb(elbow,up,.097*scale,.062*scale);
      for(let k=0;k<3;k++){
        const b=alpha+(k-1)*1.221,tx=x+.32+cos(b)*(r()+.25),ty=y+.66+.76*r(),tz=z+sin(b)*.86;
        const first=point(tx,ty,tz);
        limb(up,first,.06*scale,.011*scale);
        const l=1.04+.35*r(),c=ty>6.6?3:ty>5.9?2:0;
        spray(first,l,c);
        if(k===1)spray(point(tx+.12,ty+.53,tz),l*.82,c+1);
      }
    }
    spray(trunk[5],1.39,1)
  }
  // Worn flagstone aprons and scattered orchard leaves lie flat below foot height.
  function paving(){
    if(far)return;
    at(0,0);
    const r=leafRand,tints=[0xcbbb9a,0xc0b4a2,0xcbbca2,0xd6be9c,0xdfcba8,0xb99f7a];
    function slab(x,z,w,d,h=.012){
      const l=x-w*.5,b=z-d*.5,off=.058;
      const p=(u,v)=>[l+u*w+(r()-.5)*off,h+r()*.005,b+v*d+(r()-.5)*off];
      const a=p(0,1),e=p(1,1),f=p(1,0),g=p(0,0),col=tints[(r()*6)|0];
      let u=r(),v=r();
      quad('pavement',col,a,e,f,g,1,1,[u,v,u+w*.154,v,u+w*.154,v+d*.169,u,v+d*.169]);
    }
    function leafPile(x,z,w,d,n){
      const hues=region===0?[0xaf4b18,0xc56027,0x845224,0xda8d39]:region===1?[0xf8b741,0xc88831,0xe7a626,0x987132]:[0xdca556,0x997135,0x787030,0xad933d];
      for(let j=0;j<n;j++){
        const a=x+w*(r()+r()-1),b=z+d*(r()+r()-1);
        const A=tau*r(),c=cos(A),s=sin(A),size=.043+r()*.083;
        const h=city&&abs(a)<4.36?.073:.018;
        const P=(u,v,y)=>[a+size*(c*u+s*v),h+y,b+size*(s*u-c*v)];
        quad('grain',hues[(r()*4)|0],P(-1,0,.013),P(.23,.59,.018),P(1,0,0),P(.29,-.46,.003),.16,.08);
      }
    }
    if(city){
      for(let d of [-1,1]){
        for(let j=0;j<35;j++){
          const z=19.692-j*.879;
          for(let i=0;i<3;i++){
            if(i===0&&r()>.78)continue;
            slab(d*(7.011+i*.755),z,.726,.849);
          }
        }
        for(let j=0;j<42;j++){
          if(r()>.46)slab(d*18.43,21-j*1.077,1.137,1.024);
          slab(d*19.6,21-j*1.077,1.133,1.02);
        }
        for(let j=0;j<7;j++){
          let z=24-j*5.437;
          leafPile(d*(5+r()*6.42),z,2.68,2.22,13);
        }
        leafPile(d*10.09,-5.572,5.963,5.12,82);
        leafPile(d*4.65,29.44,2.56,3,49)
      }
    }else{
      for(let d of [-1,1]){
        for(let j=0;j<5;j++){
          const z=-.719-j*.99;
          if(r()>.38)slab(5.04*d+r()*.17,z,.936,.928);
        }
        for(let j=0;j<9;j++){
          let x=d*(.509+j*1.018);
          for(let i=0;i<(j>6?1:2);i++)if(j<3||r()>.27)slab(x,-10.76+i*.87,.973,.829);
        }
        for(let j=0;j<7;j++)for(let i=0;i<3;i++){
          if(i===0&&r()>.41)continue;
          slab(d*(3.635+i*.919),(d===1?9.637:5.37)-j*.837,.879,.793);
        }
        leafPile(d*5.829,11.381,4.597,5.187,86);
        leafPile(d*5.27,-8.26,6.215,5.951,85);
        leafPile(d*4.26,2.22,4.86,1.557,22);
      }
      for(let i=0;i<14;i++){
        const v=(j,r)=>[6.87+r*cos(j*tau/14),.023,-2.1+r*sin(j*tau/14)];
        quad('pavement',0x9e8e76,v(i,1.26),v(i+.971,1.26),v(i+.952,1.928),v(i,1.928),.21,.16)
      }
    }
  }
  function boundary(x,z,a,w){
    at(x,z,a);solid(0,0,w,3.2,6.46);
    box(0,-.12,0,w,5.34,3.2,ash,'brick',.21);
    box(0,5.17,0,w,.26,3.36,cap,'brick');
    box(0,5.4,1.13,w,.58,.54,0x88837d,'brick');
    {
      const green=[0x696c31,0x70763a,0x425c32,0x5f752d],autumn=[0x914321,0xa97622,0x74863e][region];
      if(a===0){
        const sign=Math.sign(x);
        creeper(-sign*7.588,5.463,1.717,2.771,2.646,green[(region+1)%4]);
        creeper(-sign*7.381,5.428,1.751,1.259,4.864,region===1?green[2]:autumn);
      }
      for(let j=0;j<w/10;j++){
        const width=2.19+leafRand()*2.2,offset=(leafRand()-.5)*2.77;
        const l=((j+.5)/ceil(w/10)-.5)*w+offset;
        const c=leafRand()>.51?green[j%4]:autumn;
        const h=1.48+3.18*leafRand();
        creeper(l,5.571,1.725,width,h,c);
        creeper(l-width*.44,5.541,1.717,width*.62,h*.58,green[j%4]);
        creeper(l-width*.62,5.432,-1.736,width*1.38,h,green[j%4]);
        creeper(l+width*.34,5.412,-1.759,width*.67,h*.42,c);
      }
      box(0,-.072,0,w-.018,1.211,3.36,0x958c76,'pavement',.083);
      box(0,1.11,0,w-.016,.146,3.26,0x817865,'pavement',.036);
      box(0,4.92,0,w,.26,3.03,0x716b60,'brick',-.046);
      if(!far)for(let side of [-1,1]){
        const f=side*1.46;
        for(let j=0;j<w/6.3;j++){
          const l=((j+.5)/ceil(w/6.3)-.5)*w;
          box(l,4.784,f,.74,.28,.41,0x635f55,'pavement',-.08);
          box(l,4.832,1.722*side,.32,.14,.072,black,'solid');
          box(l,4.664,f,.45,.148,.28,cap,'pavement',-.092);
        }
      }
    }
    const n=ceil(w/1.8);
    for(let j=0;j<n;j++){
      const X=((j+.5)/n-.5)*w;
      box(X,5.98,1.13,1.02,.57,.53,ash,'brick');
      if(far){
        quad('brick',cap,[X-.55,6.52,1.452],[X+.55,6.52,1.452],[X+.55,6.61,1.452],[X-.55,6.61,1.452],.26,.021);
      }else{
        box(X,6.52,1.13,1.1,.093,.63,cap,'pavement');
        if(j%2){
          box(X,5.873,1.403,.113,.431,.024,black,'solid');
          box(X,5.82,1.42,.231,.051,.111,0x756d5b,'pavement');
        }
      }
    }
    // Roofed sentry platform between the exposed wall archers.
    if(!a){
      const q=Math.sign(x);
      edict(-q*5.71,1.508,1.615,q<0?0:1);
      if(!far){
        for(let i of [-1,1]){
          box(-q*5.71+i*1.63,.04,1.641,.167,3.36,.178,dark);
          box(-q*5.71+i*1.63,.33,1.661,.207,.274,.231,0xa38f6a,'pavement');
        }
      }
      let X=Math.sign(x)*(-1.62),span=[6.04,4.99,6.37][region],h=[2.68,2.84,3.07][region];
      box(X,5.4,0,span-.9,.12,2.63,dark);
      for(let i of [-1,1])for(let k of [-1,1]){
        const u=X+(span*.5-.8)*i;
        box(u,5.49,k*.91,.17,h,.17,red);
        if(!far){
          box(u,5.24+h,k*.91,.63,.21,.33,teal);
          box(u,5.38+h,k*.91,.27,.14,1.25,red);
          beam([u-i*.018,4.74+h,k*.91],[u-i*.61,5.42+h,k*.91],.079,oak);
        }
        if(k===1)lantern(u,5.27+h,k*1.42,.67);
      }
      box(X,5.42+h,0,span-.77,.38,2.47,teal);
      roof(X,5.76+h,0,span,3.71,region===2?1.38:1.21,region!==0);
      if(region===0)signalDrum(X,6.824,.11,.779);
      if(region===2)bells(X,5.54,.048,1.018);
      if(region===0)for(let v of [-1,1])pennant(X+v*.98,6.71+h,0,2.03,1.32);
      if(region===1)banner(X,5.98,1.54,2.29,1.18,.52,false);
      if(region===2)pennant(X,6.83+h,0,2.26,1.48);
    }
    for(let j=0;j<w/15;j++){
      let X=((j+.5)/ceil(w/15)-.5)*w;
      if(a!==0||abs(x+X)>14)banner(X,5.4,.64,4.24,1.46);
    }
  }
  function fort(){
    // Courtyard, processional avenue and elevated audience hall
    box(0,-.09,8,8,.111,52,0xbdb4a0,'pavement');
    if(!far){
      for(let s of [-1,1]){
        box(s*3.78,-.015,8,.33,.05,52,0x756952,'pavement');
        for(let j of [-1,1])box(s*(3.78+j*.146),.032,8,.043,.008,52,0xc4aa78,'pavement');
      }
      for(let s of [-1,1])box(4.18*s,-.065,8,.36,.127,52,cap,'brick');
    }
    at(0,-15);
    solid(0,1.12,18.7,15.36,21.65);
    box(0,-.08,0,18.7,2.28,13,ash,'brick',.14);
    box(0,2.14,0,18.9,.3,13.14,cap,'brick');
    for(let i=0;i<10;i++)box(0,i*.24,8.88-i*.256,6.9,.254,.285,cap,'pavement');
    if(!far){
      for(let t of [-1,1]){
        beam([t*.97,.146,9.09],[t*.97,2.495,6.532],.084,ash,'pavement');
        beam([t*1.13,.169,9.09],[t*1.13,2.53,6.532],.064,cap,'pavement');
      }
      quad('frieze',0xcfbb90,[-.915,.214,9.05],[.915,.214,9.05],[.915,2.58,6.486],[-.915,2.58,6.486],3,6);
    }
    manor();
    for(let side of [-1,1]){
      orchardTree(side*9.19,2.33,5.92,side,side<0?.97:.86);
      if(!far){
        box(side*9.124,2.29,5.944,.98,.378,1.18,0x9f9376,'pavement');
        box(side*9.124,2.638,5.944,1.112,.116,1.317,cap,'pavement');
        creeper(side*8.92,2.567,6.661,1.86,1.87,0x657339)
      }
    }
    for(let s of [-1,1]){
      at(0,-15);banner(7.4*s,1.96,6.35,4.58,2.12);
      boundary(s*18.2,32,0,27.6);
      at(s*10.988,30.39,2);edict(0,1.417,0,s<0?0:1);
      boundary(s*32,0,s,64);
      for(let j of [-1,1]){
        at(31.49*s,j*31.49);
        box(0,-.1,0,6.02,6.56,6.02,0x827f7b,'brick',.24);
        box(0,6.43,0,6.2,.27,6.2,cap,'brick');
        solid(0,0,6.12,6.12,11.89);
        hall(6.69,4.8,4.8,3.29,3,true);
        if(j>0){
          if(region===0){
            for(let q of [-1,1])pennant(q*.914,12.04,0,2.92,1.299);
          }else if(region===1){
            pennant(.06,12.04,0,3.54,1.934);
          }else{
            for(let a of [-1,1])banner(a*2.6,6.54,2.67,3.04,1.018,.73,false)
          }
        }
      }
      for(let i=0;i<4;i++){
        const trade=(i*3+region+(s>0?1:2))%8;
        cottage(s*23,-20+12.75*i,-s,7.53,5.75,trade,(i+region+(s>0?1:0))%3===0);
      }
      stall(s*10,9.6,-s,s>0?red:teal,s<0?[4,1,6][region]:7);
      stall(s*10,15.3,-s,s<0?0x9c6f29:0x55596b,s<0?0:[5,3,2][region]);
    }
    at(0,0);
    ropeOfLights(-10,9.6,10,9.6,6.37,12);
    ropeOfLights(-10,15.3,10,15.3,6.16,10);
    boundary(0,-32,2,64);
    at(0,32);
    box(0,6,0,17.88,1.27,6.65,ash,'brick');
    box(0,7.18,0,18.27,.36,6.94,cap,'brick');
    for(let s of [-1,1]){
      solid(s*6.62,0,4.44,6.51,7.44);
      box(s*6.62,0,0,4.44,6.04,6.51,ash,'brick');
      box(s*6.62,0,0,4.6,.58,6.67,cap,'brick');
      for(let t of [-1,1]){box(s*4.61,0,3.3*t,.46,6.11,.28,dark);lantern(s*3.86,6.03,3.46*t,1.29);}
      banner(6.5*s,1.2,3.55,5.24,2.67,.37,false);
      if(far){
        for(let X of [4.68,8.39])for(let q of [-1,1]){
          box(X*s,0,q*3.35,.427,6.21,.352,red);
          box(X*s,5.73,q*3.39,.948,.371,.664,teal)
        }
      }
      if(!far){
        for(let side of [-1,1]){
          for(let X of [4.68,8.39]){
            box(X*s,.017,side*3.35,.53,.79,.4,cap,'pavement',.043);
            box(X*s,.802,side*3.36,.388,5.799,.349,red);
            for(let k of [.83,1.076,5.06,5.64]){
              box(X*s,k,side*3.36,.437,.167,.393,dark);
              box(X*s,k+.034,side*3.36,.445,.076,.409,brass,'metal');
            }
            box(X*s,5.725,side*3.41,.712,.282,.541,teal);
            box(X*s,6.002,side*3.41,1.26,.196,.624,red);
            for(let d of [-1,1])beam([X*s,5.32,side*3.48],[X*s+.58*d,6.08,side*3.61],.09,dark)
          }
          box(s*6.615,1.012,side*3.26,4.37,.253,.265,0x807361,'pavement',.05);
          box(s*6.615,6.808,side*3.32,4.68,.292,.274,teal);
        }
        for(let q of [-1,1]){
          const x=6.5*s+1.526*q;
          shaft(x,6.281,3.576,.082,.286,brass,'metal',.057);
          shaft(x,5.85,3.576,.075,.437,red,'grain',.033);
        }
      }
      banner(10.35*s,5.42,1.07,5.91,1.95);
      if(far){
        for(let sign of [-1,1])farFire(8.39*s,3.851,sign*3.945,.851);
      }else{
        // Sconces are high enough for a mounted character to pass beneath.
        for(let sign of [-1,1]){
          const X=8.39*s,F=sign*3.945,Y=3.851;
          box(X,Y-.881,3.562*sign,.262,.813,.106,black,'metal');
          beam([X,Y-.651,3.566*sign],[X,Y-.256,F],.064,brass,'metal');
          shaft(X,Y-.34,F,.113,.283,dark,'metal',.309,9);
          shaft(X,Y-.086,F,.356,.079,brass,'metal',.348,9);
          shaft(X,Y-.009,F,.324,.019,0x4e2211,'solid',.003,9);
          for(let j=0;j<8;j++){
            const A=tau*j/8;
            beam([X+.145*sin(A),Y-.346,F+.145*cos(A)],[X+.351*sin(A),Y+.119,F+.351*cos(A)],.018,0x352a1a,'metal')
          }
          flame(X,Y,F,.851);smokeSource(X,Y+.42,F,.636)
        }
      }
    }
    for(let t of [-1,1]){
      box(0,5.92,3.28*t,10.24,.35,.35,dark);
      if(!far)for(let s of [-1,1]){
        box(3.43*s,6.42,3.39*t,2.7,.38,.12,teal);
        const x=3.43*s,z=t*3.46;
        quad('frieze',0xffedd4,[x-1.35,6.42,z],[x+1.35,6.42,z],[x+1.35,6.8,z],[x-1.35,6.8,z],6,1);
      }
    }
    if(far){
      for(let q of [-1,1]){
        box(0,6.914,3.425*q,18.65,.159,.657,dark);
        box(0,7.042,3.429*q,18.86,.111,.697,brass,'metal');
        box(0,6.53,3.389*q,10.44,.296,.246,teal)
      }
    }else{
      for(let z of [-2.47,-1.25,0,1.25,2.47]){
        box(0,5.756,z,8.97,.317,.325,oak);
        for(let s of [-1,1]){
          box(s*4.345,0,z,.134,5.87,.273,dark);
          box(s*4.236,5.48,z,.39,.311,.32,teal);
          beam([s*4.28,5.07,z],[s*3.37,5.84,z],.087,red)
        }
      }
      for(let s of [-1,1]){
        box(0,6.917,3.429*s,18.65,.158,.661,dark);
        box(0,7.042,3.429*s,18.86,.111,.697,brass,'metal');
        for(let j=0;j<25;j++){
          box((j-12)*.73,6.845,3.493*s,.193,.252,.531,j%2?red:teal);
        }
      }
    }
    plaque(6.23,3.82,4.04,1.14);
    gateHouse();
    rearHall(-1);rearHall(1);
  }
  function door(){
    at(0,32);
    for(let s of [-1,1]){
      box(2.2*s,0,0,4.39,6.03,.46,red);
      for(let i=0;i<7;i++)box((.32+i*.625)*s,0,.24,.59,6.03,.083,red);
      for(let i=0;i<4;i++){
        box(2.2*s,.56+i*1.63,.29,4.38,.196,.096,black,'metal');
        for(let j=0;j<7;j++)box((.32+j*.625)*s,.59+i*1.63,.39,.1,.1,.064,brass,'metal');
        box(2.08*s,.56+i*1.63,-.289,4.02,.21,.104,wood);
      }
      for(let j=0;j<7;j++)box((.32+j*.625)*s,0,-.237,.57,6.03,.046,oak);
      knocker(.912*s,3.132,.283,.429,true);
      for(let x of [.136,4.25])box(x*s,.037,.299,.185,5.91,.084,black,'metal');
      for(let i=0;i<4;i++){
        const y=.66+i*1.63;
        for(let j=0;j<7;j++){
          let x=(.32+j*.625)*s;
          box(x,y-.089,.351,.176,.176,.048,0x8e6036,'metal',.012);
        }
        for(let j of [-1,1])beam([4.148*s,y,.331],[3.54*s,y+j*.52,.332],.054,black,'metal');
      }
      const wing=new T.Group();bake(wing);wing.position.set(4.4*s,0,32);
      for(let mesh of wing.children)mesh.position.set(-4.4*s,0,-32);
      gate.add(wing);
    }
  }
  function rail(x,z,a,w,military=false){
    at(x,z,a);
    const n=ceil(w/(military?.46:1.04));
    solid(0,0,w,.45,military?2.31:1.24);
    for(let i=0;i<=n;i++){
      let X=w*(i/n-.5),h=military?1.93+rand()*.31:1.11+rand()*.14;
      box(X,0,0,military?.36:.12,h,military?.36:.12,wood);
      if(military&&!far)box(X,h,0,.36,.45,.36,oak,'grain',.17);
    }
    for(let y of [.43,1.03])box(0,military?y*1.55:y,.11,w+.1,.114,.25,oak);
  }
  function village(){
    cottage(0,-14.45,0,9.2,5.48,[1,6,5][region],region===2);
    if(region===0){
      roof(0,4.56,0,7.4,5.3,1.57,false,slate);
      box(0,4.019,0,5.33,.631,3.52,lintel);
      for(let s of [-1,1])banner(s*3.89,.1,3.14,2.89,.9,.55,false);
    }else if(region===1){
      for(let s of [-1,1])pennant(s*2.34,4.73,0,2.67,1.79);
    }
    plaque(2.486,3.348,2.64,.754);
    for(let s of [-1,1]){
      cottage(s*12.1,-6.1,-s,7.86,5.61,s===1?region+2:7,region===1&&s>0);
      cottage(s*13.44,5.73,-s,6.45,4.96,s===1?0:3,region===0&&s<0);
      rail(s*9.58,13.71,0,6.15);
    }
    at(0,0);
    for(let s of [-1,1]){
      orchardTree(s*8.74,-.037,13.71,-s,s<0?.922:1.03);
      orchardTree(s*4.81,.018,-11.61,s,s>0?1.069:1.304);
    }
    stall(-6.88,2.73,1,0x98522f,7);
    stall(6.81,7.11,-1,0x496c62,[3,6,5][region]);
    at(0,0);
    ropeOfLights(-6.88,2.73,6.81,7.11,6.12,8);
    for(let s of [-1,1])banner(s*4.76,0,14.2,5.34,1.42);
    // Stone well and a rope winch.
    at(6.87,-2.1);
    solid(0,0,2.78,2.68,3.51);
    shaft(0,.01,0,1.31,1.02,ash,'brick',1.31,14);
    shaft(0,1.02,0,1.39,.19,cap,'brick',1.39,14);
    if(!far){
      shaft(0,1.207,0,1.397,.018,cap,'pavement',1.023,14);
      shaft(0,.616,0,1.02,.593,ash,'brick',1.024,14);
      shaft(0,.598,0,1.078,.028,0x293b3a,'metal',.002,14);
      for(let j=0;j<12;j++){
        let a=j*tau/12,b=(j+1)*tau/12;
        const p=(s,t)=>[s*.354,2.271+.171*sin(t),.171*cos(t)];
        quad('basket',0xeba669,p(1,a),p(-1,a),p(-1,b),p(1,b),.51,.067)
      }
      for(let t of [-1,1]){
        box(t*.947,2.373,0,.307,.212,.39,dark);
        for(let j of [-1,1]){
          beam([t,2.274,0],[t,2.821,j*.818],.053,wood);
        }
      }
      beam([1.31,2.307,.02],[1.35,1.81,.02],.05,oak);
      beam([1.35,1.81,.02],[1.661,1.81,.02],.053,dark);
      basket(-.386,1.195,1.068,.224,.331,0x7b5023);
      beam([-.586,1.469,1.09],[-.352,1.737,1.09],.021,wood);
      beam([-.179,1.469,1.09],[-.352,1.737,1.09],.021,wood);
    }

    for(let s of [-1,1])box(s*1.01,1.11,0,.136,1.69,.136,wood);
    box(0,2.21,0,2.67,.16,.16,dark);box(0,.572,.174,.04,1.795,.04,oak);
    roof(0,2.83,0,3.76,3.02,1,false);
    urn(.77,.02,.91,.93,teal,.29);
    urn(.34,.02,1.14,.63,oak,.31);
    urn(-.84,.02,.92,.84,0x7c5240);
  }
  function tent(x,z,a,w,d,h,royal){
    at(x,z,a);solid(0,0,w,d,h);
    const X=w/2,Z=d/2,c=royal?0xd2b891:0xbda98a;
    box(0,0,0,w,.56,d,c,'linen');
    for(let s of [-1,1]){
      quad('linen',c,[s*X,.51,Z],[s*X,.51,-Z],[0,h,-Z],[0,h,Z],d/1.4,1);
      let A=[s*X,.51,Z],B=[0,h,Z],C=[0,h,-Z],D=[s*X,.51,-Z];
      quad('linen',c,D,C,[0,.51,-Z],D,1,1);
      quad('linen',c,A,[s*X*.38,.51,Z],[0,h*.71,Z],B,1,1);
      quad('solid',dark,[s*X*.4,.48,Z-.11],[0,.48,Z-.11],[0,h,Z-.11],[s*X*.4,.48,Z-.11]);
      beam(A,B,.051,color);beam(C,D,.048,wood);
      if(!far){
        for(let t of [-1,1]){
          const u=s*(X+.6),v=(Z+.41)*t;
          box(u,0,v,.074,.4,.074,wood);
          beam([u,.31,v],[s*X,.58,Z*t],.019,cap);
        }
      }
    }
    box(0,h,0,.116,.14,d+.82,dark);
    if(!far){
      for(let s of [-1,1]){
        let f=s*X*.875;
        for(let j=1;j<=3;j++){
          const t=(j/4-.5)*d;
          beam([0,h,t],[f,.86,t],.031,wood);
        }
        box(f,.135,Z+.025,.46,.44,.38,wood);
        box(f,.56,Z+.025,.47,.052,.39,oak);
        if(royal){
          beam([s*X*.49,.56,Z+.04],[0,h-.68,Z+.04],.058,color);
          lantern(s*X*.53,h*.57,Z+.12,.86);
        }
      }
      if(royal)banner(0,h-.43,Z+.14,.36,.89,.41,false);
    }
    if(royal)for(let s of [-1,1])banner(s*X,0,Z,4.7,1.58);
  }
  function camp(){
    tent(0,-10.78,0,7.9,6.24,4.21,true);
    for(let s of [-1,1]){
      tent(s*9.69,-4.08,-s,4.65,4.79,2.97,false);
      tent(s*9.23,3.56,-s,4.27,4.61,2.75,false);
      rail(s*14.07,.54,s,13.6,true);rail(s*7.2,11.25,0,5.19,true);
      warRack(-.74*s,.215);warRack(1.42*s,.21);
      at(0,0);banner(s*4.58,0,11.47,5.08,1.77);lantern(s*4.61,2.41,11.91,1.04);
      banner(s*13.9,0,-5.91,5.63,1.49);
    }
    at(0,0);solid(5.63,-1.12,1.65,1.65,1.58);
    shaft(5.63,0,-1.12,.36,.85,black,'metal',.18);
    shaft(5.63,.81,-1.12,.31,.58,black,'metal',.73);
    for(let i=0;i<8;i++)shaft(5.63+.3*sin(.8*i),1.32,-1.12+.3*cos(.8*i),.3,.44+rand()*.5,0xff7b19,'light',.01,6);
  }
  function arch(){
    at(0,0);
    for(let s of [-1,1]){
      column(s*5.24,0,0,6.53,.356,true);
      solid(s*5.24,0,1.24,1.34,6.61);
      box(s*5.24,-.31,0,1.31,.93,1.34,ash,'brick',.12);
      for(let t of [-1,1])beam([5.24*s,4.1,0],[(5.24+t*1.38)*s,5.96,0],.127,red);
      lantern(3.79*s,5.82,.55,1.34);
      if(!far){
        shaft(s*5.24,.62,0,.56,.21,cap,'brick',.46,12);
        shaft(s*5.24,.81,0,.458,.27,black,'metal',.39,12);
        for(let y of [1.06,1.24,3.88,5.32])shaft(s*5.24,y,0,.392,.071,brass,'metal',.392,12);
        for(let q of [-1,1]){
          const x=s*5.24;
          beam([x,4.61,.17],[x+q*1.08,5.7,.17],.09,teal);
          beam([x+q*.27,4.82,.19],[x+q*.35,5.9,.19],.069,red);
          beam([x+q*.75,5.24,.18],[x+q*.75,5.88,.18],.074,red);
          beam([x+q*.97,5.58,.18],[x+q*1.58,5.64,.18],.064,brass);
          box(x+q*.4,6.08,0,.22,.27,1.41,red);
          box(x+q*.4,6.36,0,.24,.17,1.54,teal);
          box(x+q*.4,6.53,0,.23,.081,1.57,brass,'metal');
        }
      }
      banner(s*6.81,.34,.07,5.56,1.77,1,false);
      // Way standards and signal pans on the uphill side of the pass.
      let x=s*(s<0?5.92:5.63),z=s<0?12.1:9.31;
      let base=typeof ground==='function'?ground(x,68+z)-ground(0,68):.48;
      const h=s<0?4.78:4.31;
      solid(x,z,.76,.73,h+1.18);
      box(x,base-.32,z,.81,.64,.81,ash,'brick',.179);
      shaft(x,base+.26,z,.31,.24,black,'metal',.21,9);
      shaft(x,base+.49,z,.104,h,dark,'grain',.059,9);
      banner(x,base+.34,z,h,1.421,.76,true,true);
      for(let y of [.55,.79,h+.35,h+.51])shaft(x,base+y,z,.119,.061,brass,'metal');
      let q=x+.97;
      solid(q,z,.63,.58,1.88);
      box(q,base-.155,z,.58,.352,.57,ash,'brick',.13);
      shaft(q,base+.14,z,.188,.82,oak,'grain',.129,7);
      for(let y of [.21,.38,.82])shaft(q,base+y,z,.202,.075,black,'metal');
      shaft(q,base+.96,z,.174,.28,black,'metal',.358,11);
      shaft(q,base+1.218,z,.37,.079,brass,'metal',.371,11);
      if(!far){flame(q,base+1.27,z,.851);smokeSource(q,base+1.56,z,.674)}
      else farFire(q,base+1.27,z,.97);
    }
    box(0,5.81,0,15.45,.31,.62,red); box(0,6.12,0,13.91,.52,.53,teal);
    if(!far){
      for(let s of [-1,1])quad('frieze',0xffe6b6,[-6.94,6.11,s*.273],[6.94,6.11,s*.273],[6.94,6.63,s*.273],[-6.94,6.63,s*.273],22,1);
      for(let i=-10;i<=10;i++)box(i*.645,6.12,0,.077,.52,.59,red);
      plaque(5.59,.67,4.03,1.32);
      box(0,6.58,0,14.26,.18,.63,brass,'metal');
    }
    box(0,6.75,0,14.51,.33,.87,red);
    roof(0,7.08,0,16.64,4.47,1.87,true);
    roof(0,8.29,0,8.13,4.91,1.79,true);
  }
  for(let i=0;i<2;i++){
    const level=new T.Group();far=i===1;state=seed|0;leaves=((seed+101)*489422677)|0;at(0,0);
    if(kind==='city')fort();else if(kind==='village')village();else if(kind==='camp')camp();else arch();
    if(city||villageSite)paving();
    bake(level);if(!far)vapour(level);main.addLevel(level,i?(kind==='city'?125:85):0,.09);
  }
  halos(group);
  if(gate){far=false;door();}
  function update(t,night){
    castLight.value=(.124+night*1.23)*(.93+.061*sin(t*9.37)+.048*sin(17.64*t));
    wind.value=t;damp.value=typeof wet==='number'?wet:0;
    if(makeSite.smoke){makeSite.smoke.uniforms.clock.value=t;makeSite.smoke.uniforms.darkness.value=night;}
    if(makeSite.halo)makeSite.halo.uniforms.power.value=.09+night*.73;
    for(let m of lights)m.emissiveIntensity=m.emissiveMap ? (m===materials.get('lamp')?.45+night*2.5+.059*sin(t*3.3):.009+night*.95) : .31+night*1.49+.074*sin(t*4.63);
  }
  update(0,0);
  return {group,colliders,gate,update,glow};
}

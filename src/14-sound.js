// All sound is made locally from filtered noise and oscillators. No sound is
// requested until the first input gesture, including on a restored game.
const plainsAudio=(()=>{
  let ac, master, beds, noise, voices, enabled=true, unavailable=false;
  let next=0, bird=2.4, din=0, insects=0, breath=8, foot=1;
  const last=Object.create(null), pick=(a,b)=>a+Math.random()*(b-a);
  const cap=x=>Math.max(0,Math.min(1,x));
  const gain=(destination,level=1)=>{
    const g=ac.createGain();g.gain.value=level;g.connect(destination);return g;
  };
  function filter(type,hz,q){
    const f=ac.createBiquadFilter();f.type=type;
    f.frequency.value=hz;f.Q.value=q;return f;
  }
  const pan=(dest,p)=>{
    if(!ac.createStereoPanner)return dest;
    const node=ac.createStereoPanner();node.pan.value=p;node.connect(dest);return node;
  };
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio){unavailable=true;return}
    ac=new Audio({latencyHint:'interactive'});
    master=gain(ac.destination,0);
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-14;limiter.knee.value=11;limiter.ratio.value=7;
    limiter.attack.value=.003;limiter.release.value=.19;limiter.connect(master);
    const bus=gain(limiter,.86);
    // Sparse stereo reflections suggest the far side of a valley.
    for(let [delay,level,dir] of [[.076,.085,-.68],[.155,.061,.78],[.271,.034,-.27]]){
      const echo=ac.createDelay(.5);echo.delayTime.value=delay;
      const air=filter('lowpass',1470,.33);
      bus.connect(echo);echo.connect(air);air.connect(gain(pan(limiter,dir),level));
    }
    voices=Array.from({length:9},(_,i)=>pan(bus,(i-4)*.21));
    noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
    let data=noise.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=pick(-1,1);
    function bed(mode,f,q,dir){
      const s=ac.createBufferSource();s.buffer=noise;s.loop=true;
      s.playbackRate.value=pick(.82,1.15);
      const g=gain(pan(limiter,dir),0),eq=filter(mode,f,q);
      s.connect(eq);eq.connect(g);s.start(0,pick(0,3.9));
      return (amount,tone,rate=.54)=>{
        g.gain.setTargetAtTime(amount,ac.currentTime,rate);
        if(tone)eq.frequency.setTargetAtTime(tone,ac.currentTime,rate);
      };
    }
    beds=[
      bed('lowpass',264,.45,-.19),bed('bandpass',500,.64,.23),
      bed('bandpass',2050,.49,-.38),bed('bandpass',795,.72,.36),
      bed('highpass',3670,.3,.045),bed('lowpass',190,.58,0)
    ];
    master.gain.setTargetAtTime(.88,ac.currentTime,.006);
  }
  function unlock(){
    if(unavailable||!enabled)return;
    try{
      if(!ac)init();
      if(ac&&(ac.state==='suspended'||ac.state==='interrupted'))ac.resume().catch(()=>{});
    }catch(_){unavailable=true}
  }
  function toggle(on){
    enabled=!!on;
    if(enabled&&(ac||navigator.userActivation?.isActive))unlock();
    if(ac&&master)master.gain.setTargetAtTime(enabled ? .88 : 0,ac.currentTime,.016);
  }
  // Every one-shot has a soft leading edge and a finite, self-stopping decay.
  function voice(dest,level=1,offset=0){
    const base=ac.currentTime+.004+offset;
    function route(src,end,delay,duration,volume,attack){
      const start=base+delay, stop=start+duration, g=gain(dest,0);
      g.gain.setValueAtTime(0,start);
      g.gain.linearRampToValueAtTime(Math.max(.00004,level*volume),start+Math.min(duration*.64,attack));
      g.gain.exponentialRampToValueAtTime(.00001,stop);
      end.connect(g);
      if(src.buffer){src.loop=true;src.start(start,pick(0,3.9))}
      else src.start(start);
      src.stop(stop+.01);
    }
    const tone=(hz,to,vol,dur,delay=0,attack=.004,type='sine')=>{
      const n=ac.createOscillator();n.type=type;
      n.frequency.setValueAtTime(hz,base+delay);
      n.frequency.exponentialRampToValueAtTime(to,base+delay+dur*.64);
      route(n,n,delay,dur,vol,attack);
    };
    const hiss=(hz,to,q,vol,dur,delay=0,attack=.004,mode='bandpass')=>{
      const n=ac.createBufferSource();n.buffer=noise;
      const f=filter(mode,hz,q);
      f.frequency.setValueAtTime(hz,base+delay);
      f.frequency.exponentialRampToValueAtTime(to,base+delay+dur*.72);
      n.connect(f);route(n,f,delay,dur,vol,attack);
    };
    const steel=(pitch,amount,tail=1,delay=0)=>{
      for(let [ratio,v,d] of [[1,.085,.48],[1.447,.059,.31],[2.236,.033,.56],[3.047,.023,.23]])
        tone(pitch*ratio,pitch*ratio*.995,v*amount,d*tail,delay,.0018);
    };
    return {tone,hiss,steel};
  }
  function distantHorn(size=1){
    const {tone,hiss}=voice(voices[2],size);
    let base=pick(94,109);
    // One air-column blast with a slight bend at the onset and breath at the bell.
    for(let i=1;i<=6;i++){
      const h=i*base*pick(.998,1.002);
      tone(h*.87,h,.18/Math.pow(i,1.03),1.96,.03,.275);
    }
    hiss(880,280,.61,.107,1.6,0,.222);
  }
  function play(name,source){
    if(!enabled||unavailable||!ac||ac.state==='closed')return;
    let now=ac.currentTime;
    const gap={clash:.095,hit:.048,coin:.072,hoof:.084,step:.099,horn:.8,water:.135,parry:.07}[name]||.045;
    if(now-(last[name]??-9)<gap)return;
    last[name]=now;
    if(name==='hoof'||name==='step')foot*=-1;
    const side=name==='hoof'||name==='step'?foot:name==='swing'?1:0;
    let index=4+side,level=1;
    if(source){
      let dx=source.x-P.x,dz=source.z-P.z,r=Math.max(.01,Math.hypot(dx,dz));
      let angle=yaw+duelAngle;
      index=4+Math.round(4*(dx*Math.cos(angle)-dz*Math.sin(angle))/r);
      level=name==='thunder'?.87:Math.min(1,7/(3+r*.66));
    }
    const {tone,hiss,steel}=voice(voices[index],level*pick(.92,1.04)*(name==="hoof"||name==="step" ? 1.22 : 1));
    const f=pick(.87,1.13);
    switch(name){
      case 'thunder':
        hiss(259,55,.65,.482,4.52,0,.168,'lowpass');
        tone(63,38,.097,2.96,.053,.088);
        hiss(177,73,.96,.34,2.33,.72,.235,'lowpass');
        break;
      case 'oak':
      case 'timber':{
        const breaking=name==='timber';
        tone(135,49,.245,.465,0,.004,'triangle');hiss(664,202,.47,.39,.35,.003);
        for(let i=0;i<(breaking?18:4);i++){
          const d=.002+pick(.0,breaking?.7:.18);
          hiss(pick(820,3100),265,2.3,.23,.13,d,.001);
          tone(pick(134,366),84,.079,.17,d,.002,'triangle');
        }
        if(breaking){hiss(221,61,.69,.42,1.7,.28,.08,'lowpass');tone(60,33,.148,1.3,.53,.045)}
        break;
      }
      case 'riders':
        tone(104*f,54,.038,.116,.006,.017);hiss(521,170,.36,.047,.14,.017,.036);break;
      case 'hoof':{
        const speed=cap(Math.abs(P.speed)/15);
        tone(148*f,53*f,.166+.07*speed,.188,0,.003,'triangle');
        tone(288*f,174*f,.074,.09,.009);
        hiss(785*f,253,.86,.36,.161,0,.0028);
        hiss(2863,713,.8,.12,.081,.012,.002);
        hiss(595,370,.44,.162,.163,.034,.028);
        if(Math.random()<.45)steel(pick(1470,1750),.12,.49,.067);
        if(Math.random()<.36)hiss(546,770,3,.058,.245,.06,.044);
        break;
      }
      case 'step':
        hiss(617*f,149,.56,.285,.19);
        tone(105*f,54,.081,.107);
        hiss(2493*f,1053,.35,.074,.165,.027,.023);
        hiss(5185,3297,1,.024,.068,.086,.013);
        break;
      case 'water':
        hiss(1252,327,.66,.257,.43,.004,.025);
        hiss(4310,1280,.75,.104,.365,.028,.063);
        for(let i=0;i<6;i++){
          let p=pick(315,1275);
          tone(p,p*1.88,pick(.011,.031),pick(.047,.103),pick(.022,.226));
        }
        break;
      case 'draw':
        hiss(970,730,1.5,.21,.51,.01,.18);tone(118,172,.029,.48,.03,.2);break;
      case 'loose':
        tone(330,84,.13,.15,.001,.011);hiss(3600,608,.76,.32,.16,.001,.02);break;
      case 'whizz':
        hiss(2580,760,4,.27,.17,.005,.057);break;
      case 'volley':
        tone(233,91,.042,.14,.003,.026);hiss(2060,450,.95,.14,.13,.002,.02);break;
      case 'thunk':
        tone(158,68,.11,.097,.001,.012);hiss(1581,470,.8,.17,.08,.004,.01);break;
      case 'swing':
        hiss(442*f,2343,.95,.39,.344,0,.084);
        hiss(880*f,91,.43,.467,.284,.018,.069);
        tone(184*f,61,.108,.218,.015,.072);
        break;
      case 'parry':
        hiss(4460,1372,.62,.299,.234);
        tone(358*f,205,.184,.18);
        steel(941*f,1.27,1.52);
        steel(1142*f,.46,.8,.027);
        break;
      case 'clash':
        hiss(2814,407,.63,.21,.179);
        steel(711*f,.77,.69);
        break;
      case 'awaken':
        tone(146,36,.34,.65,0,.012,'triangle');
        tone(92,41,.43,.41,.106,.009,'sine');
        hiss(210,1580,.39,.29,.39,.004,.089);
        steel(545*f,.68,.71,.04);
        break;
      case 'hit':
        tone(169*f,42,.303,.289,0,.003,'triangle');
        hiss(1610,151,.76,.54,.273);
        hiss(3108,738,.58,.179,.101,.024);
        steel(490*f,.39,.62,.007);
        break;
      case 'whistle':
        tone(1054,2010,.091,.46,.015,.076);
        tone(2033,1380,.076,.363,.168,.028);
        hiss(2819,1601,2.2,.123,.64,.002,.095);
        break;
      case 'coin':
        steel(1694*f,.51,.76);steel(1976*f,.28,.49,.087);
        hiss(4197,1735,1.24,.055,.059,.005);
        break;
      case 'horn':distantHorn();break;
      case 'win':
        distantHorn(.85);
        hiss(410,701,.55,.205,2.69,.132,.52);
        for(let i=0;i<4;i++)steel(pick(650,1160),.32,.87,pick(.31,1.06));
        break;
      case 'loss':
        tone(117,32,.26,1.44,.003,.019,'triangle');
        hiss(674,79,.65,.32,1.53,.003,.023);
        steel(328,.72,1.25,.142);
        break;
      case 'click':
        hiss(3310,1210,.65,.129,.088);
        tone(524,293,.052,.113);
        break;
    }
  }
  function update(){
    if(!enabled||!ac||unavailable||ac.state!=='running'||ac.currentTime<next)return;
    let now=ac.currentTime;next=now+.1;
    const rush=cap(Math.abs(P.speed)/16), nearby=1-cap((Math.abs(P.x-riverX(P.z))-5)/32);
    const breeze=cap(.48+.28*Math.sin(t*.29)+.19*Math.sin(t*.91+P.z*.009)+.11*Math.cos(t*1.51));
    const vol=paused ? .17 : .68, storm=cap(wet), dark=cap(night);
    beds[0](vol*(.068+.096*breeze+.196*rush+.097*storm),240+194*rush+61*breeze,.32);
    beds[1](vol*(.014+.031*breeze+.063*rush+.039*storm),460+breeze*391+rush*227,.36);
    beds[2](vol*(nearby*.061+.04*storm),2150+335*breeze);
    beds[3](vol*nearby*.105,790+207*breeze);
    beds[4](vol*.066*storm,3460+breeze*940);
    beds[5](vol*(battle ? .178 : .004),164+84*breeze);
    if(paused)return;
    const edge=Math.random()<.5?0:8;
    if(battle&&now>=din){
      din=now+pick(.18,.595);
      const {tone,hiss,steel}=voice(voices[Math.floor(pick(0,9))],pick(.1,.33));
      tone(147,57,.194,.26);
      hiss(1280,308,.63,.305,.41);
      if(Math.random()<.64)steel(pick(527,917),.86,.89);
      else hiss(471,260,1.32,.32,.84,.04,.12);
    }
    if(now>=bird&&!battle&&dark<.42&&storm<.55){
      bird=now+pick(6,15);
      const {tone,hiss}=voice(voices[edge],.92-storm);
      let pitch=pick(1910,2890);
      if(Math.random()<.27){
        tone(1890,691,.026,1.61,0,.137,'triangle');
        hiss(1894,938,7,.041,1.45,.015,.169);
      }else for(let i=0;i<3;i++){
        let p=pitch*pick(.88,1.1),d=i*.207;
        tone(p*.68,p,.018,.15,d,.025);
        tone(p,p*.82,.012,.124,d+.062,.021);
      }
    }
    if(now>=insects&&dark>.32&&storm<.66){
      insects=now+pick(.84,2.3);
      const {tone}=voice(voices[edge],dark*(1-storm));
      const pitch=pick(3670,4460);
      for(let i=0;i<5;i++)tone(pitch,pitch*.975,.006,.073,i*.081,.017);
    }
    if(now>=breath&&P.mounted&&!battle){
      breath=now+pick(8,18);
      const {hiss}=voice(voices[5]);
      hiss(570,263,1,.17,.59,0,.087);
      hiss(911,397,2,.082,.446,.106,.059);
      hiss(395,250,2,.14,.368,.313,.059);
    }
  }
  return {unlock,toggle,play,update};
})();
function unmute(){plainsAudio.unlock()}
function setSound(on){plainsAudio.toggle(on)}
function sfx(name,source){plainsAudio.play(name,source)}
function ambient(){plainsAudio.update()}

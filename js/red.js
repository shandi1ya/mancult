// Portfolio interactions. The original image and link work without this enhancement.
(() => {
  'use strict';
  const bird=document.querySelector('.messenger__bird');
  const A=window.RedArt;
  if(!bird || !A) return;
  const contact=bird.closest('.contact'), wrap=bird.parentElement;
  const look=bird.dataset.look || 'classic';
  const rm=matchMedia('(prefers-reduced-motion: reduce)');
  const base=bird.querySelector('img'), say=wrap.querySelector('.messenger__say');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=384; canvas.setAttribute('aria-hidden','true');
  const pen=canvas.getContext('2d');
  if (!pen || !base) return;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const sprite=new Image();
  sprite.src=new URL('red-sprites.png',base.src);
  let visible=false,lastMove=Date.now(),busyUntil=0,clock,raf,previous='',gesture='',timer;
  let aimX=0,aimY=0,offsetX=0,offsetY=0,drag=null,blockUntil=0;
  let yaw=0,pitch=0,lastTick=0,arm=1,adjusting=false,touchReset;
  // The wing travels to the hinge, presses, holds, then folds back down.
  // Times are milliseconds from the start of the gesture, independent of fps.
  const adjustKeys = [
    // time, wing drawing, rise, dip, glint, blink
    [0,0,0,0], [80,0,0,.5], [145,1,0,1], [205,2,0,1],
    [255,3,0,1], [300,4,0,1], [345,5,0,1], [390,6,0,1],
    [430,7,0,1], [470,8,0,1], [520,9,0,1],
    [580,9,.5,1], [625,9,1.5,.5,0,true], [670,9,2.5,0,0,true],
    [720,9,2.5,0,0,true], [770,9,2,0,20], [825,9,2,0,34],
    [880,9,2,0,49], [940,9,2,0,64], [1000,8,2,0],
    [1050,7,2,0], [1100,6,1.5,0], [1145,5,1,0], [1190,4,.5,0],
    [1235,3,.5,0], [1285,2,0,0], [1340,1,0,0], [1400,0,0,0]
  ];
  const adjustDuration = 1480;
  let nextBlink=Date.now()+2300,nextLift=Date.now()+4500;
  let hour=new Date().getHours(),night=hour>=22 || hour<6;
  const hover=()=>contact?.classList.contains('is-playing');
  const installed=()=>canvas.isConnected;
  const fly=()=>contact?.classList.contains('is-sending');

  // One decoded sheet, loaded only when the mascot approaches the viewport.
  // Look frames start at noon and run clockwise in 22.5 degree steps.
  const atlas=new Image();
  let ready=false, requested=false, direction=-1, facing=-1, lastTurn=0;
  let started=0, waveAfter=0, settleTimer, returning;
  function loadMotion(){
    if(requested || rm.matches || navigator.connection?.saveData) return;
    requested=true;
    atlas.decoding='async';
    atlas.onload=()=>{
      if(atlas.naturalWidth!==1152 || atlas.naturalHeight!==624)return;
      ready=true;
      previous='';
      schedule();
    };
    atlas.src=new URL('red-motion.webp?v=98d31ef4',base.src);
  }
  const delta=(to,from)=>((to-from+24)%16)-8;
  function direct(dx,dy){
    const angle=(Math.atan2(dx,-dy)*8/Math.PI+16)%16;
    const radius=Math.hypot(dx,dy);
    // A dead zone at the beak and a margin between sectors prevent jitter.
    if(radius<(direction<0?24:15))direction=-1;
    else if(direction<0 || Math.abs(delta(angle,direction))>.65)
      direction=Math.round(angle)%16;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(center,2400);
  }
  function turnTo(target,now){
    if(facing<0 || target<0 || Math.abs(delta(target,facing))>=6){
      // Opposite sides turn through a forward-facing pose, not a full spin.
      if(facing!==target && now-lastTurn>=45){
        facing=facing>=0 && target>=0 ? -1 : target;
        lastTurn=now;
      }
    }else if(facing!==target && now-lastTurn>=38){
      facing=(facing+Math.sign(delta(target,facing))+16)%16;
      lastTurn=now;
    }
    return facing<0?16:facing;
  }
  function greet(){
    const now=Date.now();
    wake();
    if(ready && !rm.matches && !drag && !returning && !fly() && now>=waveAfter && now>=busyUntil){
      waveAfter=now+2400;
      react('wave',700);
    }
  }
  function draw(){
    raf=0;
    if(!visible || document.hidden || !installed())return;
    const now=Date.now(),rest=now-lastMove,calm=rm.matches;
    hour=new Date().getHours();night=hour>=22 || hour<6;
    const snooze=!calm && !drag && rest>(night?12000:26000);
    const action=now<busyUntil ? gesture:'';
    const enhanced=ready && !calm;
    const tracking=enhanced && direction>=0 && !snooze && !drag && !fly();
    if(tracking && now>=nextLift)nextLift=now+3200;
    let face=action || (snooze?'sleep':'');
    let adjust, frame=-1;

    const age=now-nextLift;
    if(age>=0 && (age>=adjustDuration || face || calm || drag || fly())) nextLift=now+11500;
    if(!face && !calm && !drag && !fly() && !tracking){
      if(now>=nextLift) {
        while(frame+1<adjustKeys.length && adjustKeys[frame+1][0]<=age) frame++;
        const [,wing,push,dip,glint,blink]=adjustKeys[frame];
        if(!adjusting) arm=yaw>.08?-1:1;
        adjust={wing,push,dip,glint,side:arm};
        if(blink) face='blink';
        nextBlink=nextLift+adjustDuration+2600;
      }else if(now>=nextBlink) {
        if(now<nextBlink+(enhanced?455:night?175:120)) face='blink';
        else nextBlink=now+3680;
      }
    }
    adjusting=!!adjust;
    const settle=calm||snooze||drag||fly();
    const x=settle?0:aimX, y=settle?0:aimY;
    // Eyes lead. Red turns his shoulders after them, steadies himself
    // for the nudge and turns back to the current pointer as his wing folds.
    const reach=adjust ? clamp(Math.min(age/380,(adjustDuration-age)/390),0,1) : 0;
    const targetX=x*(1-.7*reach), targetY=y*(1-.85*reach);
    const dt=clamp(now-lastTick,1,34);
    lastTick=now;
    const follow=(val,target)=>{
      if(calm || Math.abs(val-target)<.018)return target;
      return val+(target-val)*(1-Math.exp(-dt/72));
    };
    yaw=follow(yaw,targetX); pitch=follow(pitch,targetY);
    const moving=yaw!==targetX||pitch!==targetY;
    const turn=Math.round(yaw*16)/16, nod=Math.round(pitch*12)/12;
    let cell=-1, waitForFrame=Infinity;
    if(enhanced){
      const elapsed=now-started;
      if(drag?.moved || fly() || action==='return') cell=28;
      else if(action==='land') cell=elapsed<105?29:elapsed<235?30:31;
      else if(action==='wave') cell=[22,23,24,23,24,25][Math.min(5,Math.floor(elapsed/115))];
      else if(action==='happy') cell=31;
      else if(face==='blink' && !adjust) cell=17+Math.floor((now-nextBlink)/91);
      else if(!face && !adjust)cell=turnTo(tracking?direction:-1,now);
      if(action==='wave'||action==='land'||(face==='blink' && !adjust))waitForFrame=32;
      if(cell>=16 || cell<0)facing=-1;
      if(!action && !drag && !fly() && !adjust && facing!==(tracking?direction:-1))waitForFrame=16;
    }
    // Avoid repainting the same decoded cell on every pointer event.
    const key=cell>=0?'motion/'+cell:[face,x,y,turn,nod,frame,night,drag?.moved].join('/');
    if(key!==previous){
      previous=key;
      if(cell>=0) A.paint(pen,{look,motion:{image:atlas,cell}});
      else A.paint(pen,{base,look,face,adjust,x,y,yaw:turn,pitch:nod,tracking:!calm});
      bird.classList.toggle('red-rest',snooze);
      bird.classList.toggle('red-morning',!night && hour<12 && !snooze);
      if(say && hover() && !fly()) say.textContent=face==='angry'?'Hey, easy!':'Play my game';
    }
    clearTimeout(clock);
    if(moving && cell<0){schedule();return;}
    if (!calm || action) {
      const wait=action ? busyUntil-now+2 : (tracking || drag || fly()) ? 750 : snooze ? 1500 :
        adjust ? (adjustKeys[frame+1]?.[0] ?? adjustDuration)-age :
        face==='blink' ? 45 : Math.min(1000,nextBlink-now,nextLift-now);
      clock=setTimeout(schedule,Math.min(waitForFrame,Math.max(adjust?8:35,wait-(adjust?8:0))));
    }
  }
  function schedule(){if(!raf && visible && !document.hidden)raf=requestAnimationFrame(draw);}
  function react(name,ms){
    gesture=name; started=Date.now(); busyUntil=started+ms;previous='';schedule();
  }
  function wake(){
    if(!visible)return;
    const was=bird.classList.contains('red-rest');
    lastMove=Date.now();
    if(was)react('happy',330);
  }
  function aim(e){
    if(rm.matches || !visible || drag || returning || !e.isPrimary || (e.buttons && e.pointerType!=='touch'))return;
    if(e.pointerType!=='touch')clearTimeout(touchReset);
    wake();
    // Use the stable perch rather than a transformed head as the pivot.
    const b=(contact?wrap:bird).getBoundingClientRect();
    const dx=e.clientX-(b.left+b.width/2+offsetX);
    const dy=e.clientY-(b.top+bird.offsetHeight*.40+offsetY);
    const before=direction;
    direct(dx,dy);
    if(before!==direction)schedule();
    const axis=(d,range)=>Math.round(clamp(Math.sign(d)*Math.max(0,Math.abs(d)-8)/range,-1,1)*16)/16;
    const x=axis(dx,Math.max(150,b.width*1.6)),y=axis(dy,Math.max(135,b.width*1.3));
    if(x!==aimX || y!==aimY){aimX=x;aimY=y;schedule();}
  }
  function center(){
    clearTimeout(touchReset);
    clearTimeout(settleTimer);
    direction=-1;aimX=aimY=0;
    if(visible)schedule();
  }
  function tap(e){
    if(e.pointerType!=='touch'||!visible || bird.contains(e.target))return;
    aim(e);
    clearTimeout(touchReset);
    touchReset=setTimeout(center,1500);
  }
  function activate(){
    if(!base.naturalWidth || installed())return;
    // Draw before hiding the no-script image to prevent a blank first frame.
    A.paint(pen,{base,look});
    bird.append(canvas);
    bird.classList.add('red-live');
    base.draggable=false;
    if('IntersectionObserver' in window){
      const preload=new IntersectionObserver(([entry])=>{
        if(!entry.isIntersecting)return;
        loadMotion();
        preload.disconnect();
      },{rootMargin:'400px 0px'});
      preload.observe(bird);
      new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        if(visible){loadMotion();lastMove=Date.now();nextBlink=lastMove+2300;nextLift=lastMove+4500;previous='';schedule();}
        else {clearTimeout(clock);center();yaw=pitch=0;adjusting=false;}
      }).observe(bird);
    }else{visible=true;loadMotion();schedule();}
  }
  if(base.complete)activate();else base.addEventListener('load',activate,{once:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)center();else{wake();schedule();}});
  rm.addEventListener?.('change',()=>{
    if(visible)loadMotion();
    if(rm.matches && returning)home();
    busyUntil=0;previous='';center();
  });
  document.addEventListener('pointermove',aim,{passive:true});
  document.addEventListener('pointerdown',tap,{passive:true});
  document.addEventListener('pointerleave',e=>{if(e.pointerType!=='touch')center();});
  window.addEventListener('blur',center);
  for(const ev of ['keydown','pointerdown','scroll'])window.addEventListener(ev,wake,{passive:true});
  if(!contact)return;
  bird.addEventListener('pointerenter',event=>{
    if(event.pointerType!=='touch')greet();
  });
  bird.addEventListener('focus',()=>{if(bird.matches(':focus-visible'))greet();});
  function place(x,y){
    offsetX=x;offsetY=y;
    wrap.style.setProperty('--red-x',x+'px');
    wrap.style.setProperty('--red-y',y+'px');
    wrap.classList.toggle('red-away',!!(x||y));
  }
  function home(){
    returning?.cancel();
    returning=null;
    place(0,0);
    wrap.classList.remove('red-drag');
    drag=null;
    center();
  }
  // Interpolate the return in CSS pixels without creating another draw loop.
  function recall(){
    if(returning)return;
    const x=offsetX,y=offsetY;
    home();
    if(rm.matches || !ready || !bird.animate || (!x && !y))return;
    const duration=clamp(200+Math.hypot(x,y)*.32,260,540);
    react('return',duration);
    returning=bird.animate([
      {translate:x+'px '+y+'px'},
      {translate:x*.48+'px '+(y*.48-30)+'px'},
      {translate:'0px 0px'}
    ],{duration,easing:'ease-in-out'});
    returning.onfinish=()=>{returning=null;if(!rm.matches)react('land',490);};
  }
  const reset=document.createElement('button');
  reset.type='button';reset.className='red-reset';reset.textContent='Call Red back';
  reset.addEventListener('click',()=>{recall();bird.focus({preventScroll:true});});
  wrap.append(reset);
  let previousWidth=innerWidth;
  window.addEventListener('resize',()=>{
    if(innerWidth!==previousWidth && (drag||offsetX||offsetY))home();
    previousWidth=innerWidth;
  });
  window.addEventListener('keydown',e=>{if(e.key==='Escape')recall();});
  contact.querySelector('[data-send]')?.addEventListener('click',()=>{home();busyUntil=0;});
  bird.addEventListener('dragstart',e=>e.preventDefault());
  bird.addEventListener('pointerdown',e=>{
    if(returning || e.button!==0 || !e.isPrimary || e.metaKey || e.ctrlKey || fly()) return;
    const b=bird.getBoundingClientRect(),r=contact.getBoundingClientRect();
    center();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,fromX:offsetX,fromY:offsetY,b,r,moved:false};
    bird.setPointerCapture(e.pointerId);
  });
  bird.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const {x,y,b,r,fromX,fromY}=drag,dx=e.clientX-x,dy=e.clientY-y;
    if(!drag.moved && Math.hypot(dx,dy)<8)return;
    if(!drag.moved){
      drag.moved=true;busyUntil=0;
      clearTimeout(timer);timer=null;schedule();
    }
    wrap.classList.add('red-drag');
    place(fromX+clamp(dx,Math.max(r.left,0)+8-b.left,Math.min(innerWidth,r.right)-8-b.right),
          fromY+clamp(dy,r.top+10-b.top,r.bottom-10-b.bottom));
  });
  bird.addEventListener('pointerup',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    if(drag.moved){
      blockUntil=Date.now()+340;
      wrap.classList.remove('red-drag');
      if(Math.hypot(offsetX,offsetY)<28)home();
      if(ready && !rm.matches)react('land',490);else react('blush',540);
    }
    drag=null;
  });
  bird.addEventListener('pointercancel',home);
  // main.js owns the mail link and its CSS animation. Match its takeoff
  // and return without polling classes on every tick.
  let sending=fly();
  new MutationObserver(()=>{
    if(sending===fly())return;
    sending=fly();
    if(!sending && ready && !rm.matches)react('land',490);
    else schedule();
  }).observe(contact,{attributes:true,attributeFilter:['class']});
  bird.addEventListener('lostpointercapture',()=>{if(drag)home();});
  bird.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    if(!e.detail)return;
    e.preventDefault();
    if(returning || Date.now()<blockUntil)return;
    const open=()=>{timer=null;location.assign(bird.href);};
    if(timer || e.detail>=2){
      clearTimeout(timer);timer=null;
      react('angry',870);
      if(!rm.matches && canvas.animate)canvas.animate([{translate:'0'},{translate:'-6% 0'},{translate:'6% 0'},{translate:'-4% 0'},{translate:'0'}],{duration:310,iterations:2});
      return;
    }
    react('wink',270);
    timer=setTimeout(open,310);
  });
  // The footer stays a normal anchor with reduced motion, keyboard navigation or no script.
  document.querySelector('.footer a[href="#top"]')?.addEventListener('click',e=>{
    if(rm.matches || !installed() || !sprite.naturalWidth || e.ctrlKey || e.metaKey)return;
    const b=bird.getBoundingClientRect();
    const flight=document.createElement('canvas'),ctx=flight.getContext('2d');
    flight.width=flight.height=64;flight.className='red-flight';
    flight.setAttribute('aria-hidden','true');document.body.append(flight);
    const sx=clamp(b.left+b.width/2,50,innerWidth-50),sy=clamp(b.top+b.height/2,70,innerHeight-55);
    const begin=performance.now();
    bird.style.visibility='hidden';
    function travel(time){
      const t=clamp((time-begin)/1060,0,1);
      if(t===1||rm.matches){flight.remove();bird.style.visibility='';home();return;}
      const x=sx+(innerWidth*.52-sx)*t+Math.sin(t*Math.PI)*Math.min(80,innerWidth*.12);
      const y=sy-(sy+90)*t;
      flight.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate(-10deg)';
      A.paint(ctx,{sheet:sprite,frame:[0,1,2,1][Math.floor(t*15)%4],look});
      requestAnimationFrame(travel);
    }
    requestAnimationFrame(travel);
  });
})();

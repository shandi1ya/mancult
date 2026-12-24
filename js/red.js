// Portfolio interactions. The original image and link work without this enhancement.
(() => {
  'use strict';
  const bird=document.querySelector('.messenger__bird');
  const A=window.RedArt;
  if(!bird || !A) return;
  const contact=bird.closest('.contact'), wrap=bird.parentElement;
  const look=bird.dataset.look || 'classic', project=A.stamps.includes(look);
  const rm=matchMedia('(prefers-reduced-motion: reduce)');
  const base=bird.querySelector('img'), say=wrap.querySelector('.messenger__say');
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=384; canvas.setAttribute('aria-hidden','true');
  const pen=canvas.getContext('2d');
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const sprite=new Image();
  sprite.src=new URL('images/red-sprites.png',document.baseURI);
  let visible=false,lastMove=Date.now(),busyUntil=0,clock,raf,previous='',gesture='',timer;
  let aimX=0,aimY=0,offsetX=0,offsetY=0,drag=null,blockUntil=0;
  let nextBlink=Date.now()+2300,nextLift=Date.now()+7000;
  let hour=new Date().getHours(),night=hour>=22 || hour<6;
  const hover=()=>contact?.classList.contains('is-playing');
  const installed=()=>canvas.isConnected;
  const fly=()=>contact?.classList.contains('is-sending');

  function draw(){
    raf=0;
    if(!visible || document.hidden || !installed())return;
    const now=Date.now(),rest=now-lastMove,calm=rm.matches;
    hour=new Date().getHours();night=hour>=22 || hour<6;
    const snooze=!calm && !drag && rest>(night?12000:26000);
    const action=now<busyUntil ? gesture:'';
    let face=action || (snooze?'sleep':'');
    let lift=0;
    if(!face && !calm && !drag && !fly()){
      const age=now-nextLift;
      if(age>=0 && age<600) lift=age<135||age>450?1:2;
      if(age>=600)nextLift=now+11500;
      if(!lift && now>=nextBlink) {
        if(now<nextBlink+(night?175:120)) face='blink';
        else nextBlink=now+3680;
      }
    }
    const x=calm||snooze?0:aimX, y=calm||snooze?0:aimY;
    const key=[face,x,y,lift,night,drag?.moved].join('/');
    if(key!==previous){
      previous=key;
      A.paint(pen,{base,look,face,lift,x,y});
      bird.classList.toggle('red-rest',snooze);
      bird.classList.toggle('red-morning',!night && hour<12 && !snooze);
      if(say && hover() && !fly()) say.textContent=face==='angry'?'Hey, easy!':project?'Open sketchbook':'Play my game';
    }
    clearTimeout(clock);
    if (!calm || action) {
      const wait=action ? busyUntil-now+2 : snooze ? 1500 :
        lift || face==='blink' ? 45 : Math.min(1000,nextBlink-now,nextLift-now);
      clock=setTimeout(schedule, Math.max(35,wait));
    }
  }
  function schedule(){if(!raf && visible && !document.hidden)raf=requestAnimationFrame(draw);}
  function react(name,ms){
    gesture=name; busyUntil=Date.now()+ms;previous='';schedule();
  }
  function wake(){
    if(!visible)return;
    const was=bird.classList.contains('red-rest');
    lastMove=Date.now();
    if(was)react('happy',330);
  }
  function aim(e){
    if(rm.matches || !visible || drag || e.pointerType==='touch' || e.buttons)return;
    wake();
    const b=bird.getBoundingClientRect();
    const deltaX=e.clientX-b.left-b.width/2, deltaY=e.clientY-b.top-b.height*.398;
    const x=Math.round(clamp(deltaX/180,-1,1)*4)/4;
    const y=Math.round(clamp(deltaY/145,-1,1)*4)/4;
    if(x!==aimX || y!==aimY){aimX=x;aimY=y;schedule();}
  }
  function activate(){
    if(!base.naturalWidth || installed())return;
    bird.append(canvas);
    bird.classList.add('red-live');
    base.draggable=false;
    if('IntersectionObserver' in window){
      new IntersectionObserver(([entry])=>{
        visible=entry.isIntersecting;
        if(visible){lastMove=Date.now();nextBlink=lastMove+2300;nextLift=lastMove+6400;previous='';schedule();}
        else clearTimeout(clock);
      }).observe(bird);
    }else{visible=true;schedule();}
  }
  if(base.complete)activate();else base.addEventListener('load',activate,{once:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){wake();schedule();}});
  rm.addEventListener?.('change',()=>{previous='';schedule();});
  document.addEventListener('pointermove',aim,{passive:true});
  for(const ev of ['keydown','pointerdown','scroll'])window.addEventListener(ev,wake,{passive:true});
  if(!contact)return;
  bird.addEventListener('pointerenter',()=>{previous='';wake();schedule();});
  bird.addEventListener('focus',()=>{previous='';wake();schedule();});
  function place(x,y){
    offsetX=x;offsetY=y;
    wrap.style.setProperty('--red-x',x+'px');
    wrap.style.setProperty('--red-y',y+'px');
    wrap.classList.toggle('red-away',!!(x||y));
  }
  function home(){place(0,0);wrap.classList.remove('red-drag');drag=null;}
  const reset=document.createElement('button');
  reset.type='button';reset.className='red-reset';reset.textContent='Call Red back';
  reset.addEventListener('click',()=>{home();bird.focus({preventScroll:true});});
  wrap.append(reset);
  window.addEventListener('resize',home);
  window.addEventListener('keydown',e=>{if(e.key==='Escape')home();});
  contact.querySelector('[data-send]')?.addEventListener('click',home);
  bird.addEventListener('dragstart',e=>e.preventDefault());
  bird.addEventListener('pointerdown',e=>{
    if(e.button!==0 || !e.isPrimary || e.metaKey || e.ctrlKey || fly()) return;
    const b=bird.getBoundingClientRect(),r=contact.getBoundingClientRect();
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,fromX:offsetX,fromY:offsetY,b,r,moved:false};
    bird.setPointerCapture(e.pointerId);
  });
  bird.addEventListener('pointermove',e=>{
    if(!drag || e.pointerId!==drag.id)return;
    const {x,y,b,r,fromX,fromY}=drag,dx=e.clientX-x,dy=e.clientY-y;
    if(!drag.moved && Math.hypot(dx,dy)<8)return;
    drag.moved=true;clearTimeout(timer);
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
      react('blush',540);
    }
    drag=null;
  });
  bird.addEventListener('pointercancel',home);
  bird.addEventListener('lostpointercapture',()=>{if(drag)home();});
  bird.addEventListener('click',e=>{
    if(e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return;
    if(!project && !e.detail)return;
    e.preventDefault();
    if(Date.now()<blockUntil)return;
    const open=()=>{timer=null;if(project)window.RedBook?.open(look);else location.assign(bird.href);};
    if(timer || e.detail>=2){
      clearTimeout(timer);timer=null;
      react('angry',870);
      if(!rm.matches)canvas.animate([{translate:'0'},{translate:'-6% 0'},{translate:'6% 0'},{translate:'-4% 0'},{translate:'0'}],{duration:310,iterations:2});
      return;
    }
    if(!e.detail){open();return;}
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

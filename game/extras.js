// Red's wardrobe is shared by the menu, the playfield and the score postcard.
window.makeRedCollection = function ({$, SPR, G, show, focusFirst, toast, store, levelBest, getBest}) {
  const A=window.RedArt;
  const options=[
    ['look','Outfits',Object.entries(A.looks).filter(([id])=>id!=='lost')],
    ['extra','Accessories',[['','None'],['scarf','Scarf'],['crown','Crown']]],
    ['face','Expressions',[['','Classic'],['cool','Shades'],['blush','Blush'],['excited-eyes','Stars'],['angry','Fierce']]],
    ['sky','Weather',[['auto','Route'],['clear','Day'],['rain','Rain'],['night','Night'],['snow','Snow']]]
  ];
  const saved=store.get('wardrobe',{}) || {}, pick={};
  let stamps=A.collected(), atlas;
  function locked(type,id) {
    if(type==='look' && A.stamps.includes(id))return stamps.includes(id)?'':A.labels[id]+' stamp';
    const n={scarf:1,blush:1,cool:2,'excited-eyes':3,angry:3,crown:4,lab:4}[id]||0;
    return stamps.length<n?n+' stamp'+(n===1?'':'s'):'';
  }
  options.forEach(([key,,items])=>{
    pick[key]=items.some(([k])=>k===saved[key]) && !locked(key,saved[key])?saved[key]:items[0][0];
  });
  const make=(size=64)=>{const el=document.createElement('canvas');el.width=el.height=size;return el;};
  const draw=(can,opt={})=>{
    if(atlas)A.paint(can.getContext('2d'),{sheet:atlas,...pick,...opt});
    else if(SPR.red)can.getContext('2d').drawImage(SPR.red,0,0,can.width,can.height);
  };
  function wear(sheet=atlas){
    if(!sheet || sheet.naturalWidth!==320 || sheet.naturalHeight!==64)return;
    atlas=sheet;
    ['red','redGlide','redUp','redWink','redBlink','redSad','redHappy'].forEach((name,i)=>{
      const c=make();
      draw(c,{frame:i<5?i:0,face:i>2?['','','cry','excited'][i-3]:pick.face});
      SPR[name]=c;
    });
  }
  function sync(){
    stamps=A.collected();
    $('#stampCount').textContent=stamps.length+'/4';
  }
  function earn(){
    const id=A.stamps.find(s=>!A.collected().includes(s));
    if(!id || !A.collect(id))return;
    sync();
    const n=stamps.length;
    toast(A.labels[id]+' stamp · '+n+'/4',n===2?'Paint Shift unlocked':n===4?'Midnight Press unlocked':A.looks[id]+' unlocked');
  }
  function present(){
    const host=$('#lookOptions');host.replaceChildren();
    const album=$('#stampAlbum');album.replaceChildren();
    for(const name of A.stamps) {
      const cell=document.createElement('a'),icon=make(), owned=stamps.includes(name);
      cell.href='../'+name+'.html#sketchbook';
      cell.className='stamp '+(owned?'collected':'');
      cell.setAttribute('aria-label',A.labels[name]+(owned?' collected':' stamp')+' · open sketchbook');
      draw(icon,{look:name,face:'',extra:''});cell.append(icon,A.labels[name]+(owned?' ✓':' ↗'));album.append(cell);
    }
    for(const [key,title,items] of options){
      const group=document.createElement('fieldset'),caption=document.createElement('legend');
      caption.textContent=title;group.append(caption);
      for(const [val,label] of items) {
        const b=document.createElement('button'),needs=locked(key,val);
        b.type='button';b.textContent=label;b.dataset.item=val;
        b.setAttribute('aria-pressed',String(pick[key]===val));b.disabled=!!needs;
        if(needs){const s=document.createElement('small');s.textContent=needs;b.append(s);}
        b.addEventListener('click',()=>{
          pick[key]=val;store.set('wardrobe',pick);wear();
          group.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
          preview();
        });
        group.append(b);
      }
      host.append(group);
    }
    preview();
  }
  function preview(){
    draw($('#outfitModel'));
    $('#lookName').textContent=A.looks[pick.look];
    $('#lookTotal').textContent=stamps.length+' / 4 stamps';
  }
  function open(){
    sync();present();show('collection');$('#collection .panel').scrollTop=0;focusFirst('#collection');
  }
  function climate(){
    if(pick.sky!=='auto')return pick.sky;
    if(G.state==='title')return 'route';
    if(G.level===4)return 'rain';
    if(G.level===5)return 'night';
    if(G.mode==='endless')return ['route','rain','night','snow'][Math.floor(G.camX/2050)%4];
    return G.level===2?'rain':'route';
  }
  const moon={sky:['#101631','#192954','#314575','#676294'],sun:'#fff4c6',cloud:'#344675',cloudShade:'#24335f',
    hill1:'#343b65',hill2:'#252949',wall:'#1d2643',bld:'#252c53',bldShade:'#171c39',bldTrim:'#52649a',window:'#ffe38a',
    grass:'#335165',grass2:'#294156',soil:'#172c43',stand:'#29365b',standDark:'#1c2747',stars:true,sunset:false};
  const shower={sky:['#9dbed1','#aacbdb','#d6e5ef','#e9eee9'],cloud:'#dee9ee',cloudShade:'#b4cbd8',sun:'#ece2c5',stars:false,sunset:false};
  function palette(p,day){
    const weather=climate();
    if(weather==='night')return {...p,...moon};
    if(weather==='clear')return {...p,sky:day.sky,sun:day.sun,cloud:day.cloud,cloudShade:day.cloudShade,stars:false,sunset:false};
    if(weather==='rain' || weather==='snow')return {...p,...shower};
    return p;
  }
  function weather(ctx,width,height,still){
    const kind=climate();
    if(kind!=='rain' && kind!=='snow')return;
    const t=still?0:G.t, rain=kind==='rain';
    ctx.save();ctx.fillStyle=rain?'#436a87':'#fff';ctx.globalAlpha=rain ? .33 : .93;
    for(let i=0;i<65;i++){
      const x=(i*137+(rain?-t*42:Math.sin(i+t)*6))%width,y=(i*113+t*(rain?145:22)*(1+i%3*.22))%height;
      const a=Math.floor((x+width)%width),b=Math.floor(y);
      ctx.fillRect(a,b,rain?1:2,rain?3:2);
      if(rain)ctx.fillRect(a-1,b+3,1,2);
    }
    ctx.restore();
  }
  function card(){
    const c=make(1080);c.height=1350;
    const x=c.getContext('2d'),night=climate()==='night' || G.theme==='dusk';
    const block=(color,a,b,w,h)=>{x.fillStyle=color;x.fillRect(a,b,w,h);};
    const text=(s,y,size,color='#171311')=>{x.fillStyle=color;x.font='bold '+size+'px "Bricolage Grotesque", sans-serif';x.textAlign='center';x.fillText(String(s),540,y,900);};
    block('#fff7e8',0,0,1080,1350);
    block('#151415',54,56,972,1240);block('#fff7e8',62,64,956,1224);
    block(night?'#182249':'#ff6637',62,64,956,650);
    for(let j=0;j<26;j++){const a=(j%2?100:817)+(j*43)%158,b=211+(j*73)%430;
      block('#ffe3ae',a-8,b,20,4);block('#ffe3ae',a,b-8,4,20);}
    text('RED’S DELIVERY RUN',175,58,'#fffbe7');
    const mascot=make();draw(mascot,{face:'happy'});x.imageSmoothingEnabled=false;
    x.drawImage(mascot,300,224,480,480);
    text(G.def.name,806,52);text(G.score.toLocaleString('en-IN'),994,185);
    const high=G.mode==='endless'?getBest():(levelBest[G.level]||0);
    text('BEST  '+Math.max(G.score,high)+'     /     '+G.delivered+' DELIVERED',1080,34);
    block('#171311',120,1130,840,4);
    text('mancult-pied.vercel.app/game',1220,39);
    return c;
  }
  function download(){
    const a=document.createElement('a');a.href=card().toDataURL('image/png');
    a.download='Red-'+G.score+'.png';document.body.append(a);a.click();a.remove();
  }
  document.querySelectorAll('[data-save-score]').forEach(b=>b.addEventListener('click',download));
  const share=$('#shareScore');
  if(navigator.share && navigator.canShare && typeof File!=='undefined') {
    share.hidden=false;
    share.addEventListener('click',async()=>{
      try {
        const file=new File([await new Promise(resolve=>card().toBlob(resolve))],'Red-score.png',{type:'image/png'});
        if(!navigator.canShare({files:[file]})){download();return;}
        await navigator.share({files:[file],title:'Red’s Delivery Run'});
      }catch(e){if(e.name!=='AbortError')download();}
    });
  }
  window.addEventListener('storage',e=>{if(e.key==='red.stamps'){sync();if(!$('#collection').hidden)present();}});
  window.addEventListener('pageshow',()=>{sync();if(!$('#collection').hidden)present();});
  return {sync,open,wear,earn,palette,weather,card,count:()=>stamps.length};
};

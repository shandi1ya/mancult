// The sketchbook uses the published work. Images are requested one spread at a time.
(() => {
  'use strict';
  const A=window.RedArt;
  if(!A || !window.HTMLDialogElement)return;
  const books={
    desportivos:['Desportivos','#ffdc68',[
      ['Pencil','Start with the stance','mascot-1-sketch.webp','Look at the tilt of the head and the spacing of the feet. The pose carries the character before the colour goes on.'],
      ['Outline','Trace the silhouette','mascot-2-line.webp','The pencil drawing becomes a clean Illustrator outline. Follow the hair, headband and arms from one version to the next.'],
      ['Colour','Give the team a face','mascot-3-colour.webp','A strong colour break separates the kit from the face. The raised eyebrow and smirk are still visible at poster size.'],
      ['Alternate','Try a closer crop','desp-face-sketch.webp','A pencil study of the half-pixel face. The split across the features brings the Pixel Paradox theme into the portrait.'],
      ['Print','From player to print','desp-merch-print.webp','The low camera angle makes the character tower over the viewer. The card border keeps the whole scene together on a hoodie.']
    ]],
    vignette:['Vignette','#ffdc54',[
      ['Before','A mark full of tools','vig-old.webp','Look at how much detail sits inside the original silhouette. At a small size those separate tools compete for attention.'],
      ['After','One clear shape','vig-new.webp','A bold contour and a single symbol make the new mark easier to recognise. Switch back to Before to compare the outlines.','#2977d4'],
      ['Mascot','Give the club a character','vig-mascot.webp','The octopus gives the club room for expression. Its arms can carry a whole set of art materials without changing the logo.'],
      ['Merch','A different canvas','vig-hoodies.webp','On black fabric the contrast does the work. Compare the size of the front detail with the back illustration.']
    ]],
    ode:['Ode','#d1b9ff',[
      ['Wordmark','Begin with the name','ode-wordmark.webp','The brief was to carry Ode’s identity into objects students would use. The wordmark is the starting point for every piece.'],
      ['Colour','Ink and lilac','ode-color.webp','These are the palette references for the project. Compare how the same colours behave on a small bookmark and a full tote.'],
      ['Type','Read it at arm’s length','ode-typography.webp','The type specimen shows the available weights. A flyer needs a fast headline, while a planner needs a quieter hierarchy.'],
      ['Bookmarks','Seven small variations','ode-bookmarks.webp','A narrow format leaves little room to work. Compare where each line breaks and how much space remains around it.'],
      ['Totes','Take the type outside','ode-totes.webp','The print has room to breathe here. Compare its scale on a bag with the much narrower bookmarks.']
    ]],
    posters:['Posters','#ffad8a',[
      ['Lettering','Read the title first','poster-shaayar.webp','Follow the lettering through the composition. Notice where the letter shapes become part of the image.'],
      ['Scale','A louder headline','brave-and-bold-mu9l1sfr-ub3q.webp','Compare the size of the headline with the supporting text. Try reading the poster from across the room.'],
      ['Texture','Look between the letters','art-is-you-mu9kw4ww-nc8p.webp','Follow the edges between type and image. Grain and cutouts let the separate layers feel like one printed surface.'],
      ['Study','Type as an image','poster-text-style.webp','Read the shapes first, then the words. The space between letters is part of the composition.']
    ]],
    red:['Red','#ffb391',[
      ['Original','Eleven pixels across','red-original.webp','Two pointed tufts and a dark red silhouette were enough for the original game. At portfolio size, the face needed more detail.'],
      ['Set aside','The heavy frames','red-frames.webp','This version tried dark square frames. The top edge cut across the eyes, taking attention away from the expression.'],
      ['Final','A lighter pair','red.webp?v=c874849d','Two tiny mounts, a silver bridge and a glint on each lens leave the eyes visible. Watch Red blink and look around on the page.']
    ]]
  };
  const bird=document.querySelector('.messenger__bird');
  const current=bird?.dataset.look||'red';
  const mount=document.querySelector('.case-head .wrap, .tools');
  if(!mount)return;
  const opener=document.createElement('button');
  opener.type='button';opener.className='red-open';opener.setAttribute('aria-haspopup','dialog');
  opener.innerHTML='<img alt="" width="28" height="28" src="images/red.webp?v=c874849d"> Red’s sketchbook <span aria-hidden="true">↗</span>';
  mount.append(opener);
  const d=document.createElement('dialog');d.className='red-book';d.setAttribute('aria-labelledby','red-heading');
  d.innerHTML=`<div class="book-top"><strong id="red-heading">Red’s sketchbook</strong>
      <button class="book-close" type="button" aria-label="Close sketchbook">×</button></div>
    <nav aria-label="Projects" class="book-tabs"></nav>
    <div class="book-spread">
      <figure class="book-figure"><img alt=""><figcaption></figcaption></figure>
      <section class="book-note"><div class="book-index"></div>
        <div aria-live="polite"><h2></h2><p></p></div>
        <div class="book-pages" role="group" aria-label="Compare studies"></div>
        <div class="book-reward"><canvas width="64" height="64" aria-hidden="true"></canvas>
          <div><button class="book-collect" type="button"></button><a href="game/#collection">View game collection →</a></div>
        </div>
      </section>
    </div>`;
  document.body.append(d);
  const $=s=>d.querySelector(s), sprite=new Image();let id=current,page=0,returnTo;
  const add=(target,label,fn)=>{
    const el=document.createElement('button');el.type='button';el.textContent=label;
    el.addEventListener('click',fn);$(target).append(el);return el;
  };
  Object.keys(books).forEach(key=>add('.book-tabs',books[key][0],()=>select(key)));
  function mascot(){
    if(!sprite.naturalWidth)return;
    A.paint($('canvas').getContext('2d'),{sheet:sprite,look:id,face:A.collected().includes(id)?'happy':''});
  }
  function reward(){
    const has=A.collected().includes(id),b=$('.book-collect');
    b.textContent=id==='red'?A.collected().length+' of 4 stamps':has?'Stamp collected ✓':'Collect stamp';
    b.disabled=has||id==='red';
    $('.book-reward').classList.toggle('stamped',has);mascot();
  }
  function display(){
    const [label,title,src,copy,bg]=books[id][2][page];
    // A reused image can show the previous study under a new caption on slow connections.
    const img=new Image();
    img.alt=books[id][0]+' · '+title;
    img.setAttribute('aria-busy','true');
    img.onload=img.onerror=()=>img.removeAttribute('aria-busy');
    $('.book-figure img').replaceWith(img);
    img.src='images/'+src;img.style.background=bg||'transparent';
    $('.book-figure').style.backgroundColor=bg||'#fff';
    $('figcaption').textContent=label;
    $('.book-index').textContent=books[id][0]+'   /   0'+(page+1)+' of 0'+books[id][2].length;
    $('h2').textContent=title;$('.book-note p').textContent=copy;
    [...$('.book-pages').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===page));
  }
  function select(which){
    id=which;page=0;
    d.style.setProperty('--paper',books[id][1]);
    [...$('.book-tabs').children].forEach((b,i)=>b.setAttribute('aria-pressed',Object.keys(books)[i]===id));
    $('.book-pages').replaceChildren();
    books[id][2].forEach(([label],i)=>add('.book-pages',label,()=>{page=i;display();}));
    display();reward();
  }
  function open(which){
    if(d.open)return;
    returnTo=document.activeElement;
    if(!sprite.src){sprite.onload=mascot;sprite.src='images/red-sprites.png';}
    select(which);d.showModal();d.scrollTop=0;
    document.documentElement.classList.add('reading-red');
    $('.book-close').focus({preventScroll:true});
  }
  opener.addEventListener('click',()=>open(current));
  $('.book-collect').addEventListener('click',()=>{ A.collect(id);reward(); });
  $('.book-close').addEventListener('click',()=>d.close());
  d.addEventListener('click',e=>{
    if(e.target!==d)return;
    const r=d.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  });
  d.addEventListener('close',()=>{
    document.documentElement.classList.remove('reading-red');
    returnTo?.focus({preventScroll:true});
  });
  d.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const n=books[id][2].length;
    page=(page+n+(e.key==='ArrowRight'?1:-1))%n;display();
    $('.book-pages').children[page].focus({preventScroll:true});
  });
  window.RedBook={open};
  if(location.hash==='#sketchbook')open(current);
})();

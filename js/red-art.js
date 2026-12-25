// Red's shared 64-unit stage. The web portrait and game frames keep their own resolution.
(() => {
  const ink = '#30030f', dark = '#230b0a', cream = '#ffeacb', paper = '#fffef7',
        plum = '#6c031c', red = '#d90c1d', hot = '#ff5230', gold = '#ffc32c',
        blue = '#2362cb', sky = '#75dcff', navy = '#142644', teal = '#2ad4a2';
  const looks = {classic:'Classic',ode:'Coffee break',desportivos:'Team 26',vignette:'Paint club',
    posters:'Print studio',lab:'Circuit lab',lost:'Wrong turn'};
  // Each drawing shares the same shoulder. The tip folds out, up, then inward
  // to the hinge. The opposite side is used when Red is carrying a prop.
  const wingPoses = [
    [51,33,[
      '...kk','..krfk','..kfhfk','.krfhhrk','.krffhhk','.krrfffrk','.krrrffrk',
      '.krrrrrrrk','.krrrrrrdk','.krrrrrrdk','.kdrrrrddk','.kddrrrddk','.kkddddddk',
      '..kdddddk','..kppdddk','...kppdk','...kpppk','....kpk','.....k']],
    [51,33,[
      '...kk','..kffk','.krhhfk','.krfhhfk','.krrfffrk','.krrrfffrk','.krrrrffrk',
      '.krrrrrrrdk','.krrrrrrrdk','..kdrrrrrdk','..kddrrrddk','...kddddddk',
      '...kppdddk','....kppddk','.....kppk','......kk']],
    [51,33,[
      '...kk','..kffkk','.krhhffk','.krfhhffkk','.krrffhffrk','.krrrffffrrk','.krrrrrrrrrk',
      '.kdrrrrrrrdk','..kdrrrrrddk','..kkdddddddk','....kppdddk','.....kkpppk','.......kkk']],
    [50,33,[
      '...kkkk','..kffhhkk','.krfhhhhfkk','.krrffffffrk','.krrrrrrrrrrk','.krrrrrrrrrrk',
      '.kdrrrrrrrrdk','..kddrrrrdddk','..kkdddddddk','....kpppppk','.....kkkkk']],
    [50,32,[
      '.......kkk','....kkkfhfk','...kffhhhfrk','..krfffffrrrk','.krrrrrrrrrrk','.krrrrrrrrrdk',
      '.krrrrrrrddk','.kdrrrrdddk','..kddddddk','...kppppk','....kkkk']],
    [51,29,[
      '.......kk','......khhk','.....kfhhrk','....kfhffrk','...kfhffrrk','..krffrrrdk',
      '.krrfrrrrdk','.krrrrrrddk','.krrrrrddk','.kdrrrdddk','..kdddddk','..kppppk','...kkkk']],
    [51,27,[
      '....kkk','...khhfk','...kfhhfk','..krffhfk','..krrfffrk','.krrrfffrk','.krrrrrrrk',
      '.krrrrrrdk','.krrrrrddk','.krrrrrddk','.kdrrrdddk','.kddddddk','..kppppk','...kkkk']],
    [50,27,[
      '..kkk','.khhfk','kffhhfk','krffhffk','krrffhfrk','.krrfffrk','.krrrrrrrk',
      '.krrrrrrdk','.krrrrrrdk','.krrrrrddk','.kdrrrdddk','..kdddddk','..kpppppk','...kkkkk']],
    [48,27,[
      '.kkkk','khhhfk','kffhhfkk','krffhhffk','krrrffffrk','.kdrrrrrrrk','..kdrrrrrrk',
      '...kdrrrrrdk','...krrrrrddk','...krrrrdddk','...kdrrddddk','....kdddddk','....kppppk','.....kkkk']],
    [46,27,[
      '..kkk','.khhfk','kffhhfkk','krffhhffk','krrrffffrk','.kdrrrrrrrkk','..kddrrrrrrk',
      '...kddrrrrrdk','....kdrrrrddk','....kdrrrdddk','.....kdrddddk','.....kdddddk','......kpppk','.......kkk']]
  ];
  // Articulated website poses. The feet stay on their perch, the torso
  // pivots above them and the head turns a little farther than the chest.
  function turnBody(c,opts,box,tile,line,eyes) {
    const {yaw=0,pitch=0,adjust,look,face}=opts;
    const round=Math.round, abs=Math.abs, depth=abs(yaw);
    const side=yaw<0?-1:1;
    const dip=(adjust?.dip||0)+Math.max(pitch,0)*1.4;
    const chest=32+round(yaw*2);
    const brow=32+round(yaw*3);
    const nose=brow+round(yaw*9);
    const eyeLine=25+round(pitch*4+dip);
    const shades=['#300209','#600316','#780010','#990213','#d2091d'];
    const shadow=shades[3], coat=shades[4], bright='#ee1921';
    const prop=['ode','posters','vignette','lab'].includes(look);
    const lifting=prop?-1:(adjust?.side||1);
    // Near wing swings forward, far wing disappears behind the belly.
    function wing(s) {
      const near=s===-side;
      const shift=round(yaw*(near?11:-3));
      const pose=adjust && s===lifting ? adjust : null;
      const [x,y,rows]=wingPoses[pose?.wing||0];
      const hinge=nose+s*17*(near?1:1-.38*depth);
      const shoulder=32+24*s+shift;
      const high=pose?Math.max(0,(pose.wing-4)/5):0;
      const colors={k:'#310208',p:'#720215',d:shadow,r:coat,f:bright,h:'#ff5134'};
      c.save();
      c.translate(shoulder,round(pitch*2+dip));
      c.scale(s*(near?1+.26*depth:1-.15*depth),1);
      c.translate(-56,0);
      const tipX=hinge-(shoulder-s*7*(near?1+.26*depth:1-.15*depth));
      const tipY=eyeLine-25-round(pitch*2+dip)-(pose?.push||0);
      let prev;
      rows.forEach((row,i)=>{
        const weight=high*Math.max(0,1-i/11);
        const dx=round(weight*tipX*s+(!pose&&near?depth*(i-6)*.19:0));
        const dy=round(weight*tipY);
        // Fill intermediate rows so the wrist stays attached at any pitch.
        const top=y+i+dy;
        if(prev!==undefined && top>prev+1)tile(x+dx,top-1,[rows[i-1]],colors);
        tile(x+dx,top,[row],colors);
        prev=top;
      });
      c.restore();
    }
    const inFront=depth<.18 || (adjust && lifting===side && adjust.wing>0);
    if(!inFront) wing(side);

    // The outline has a short domed crown and a softer, heavier lower half.
    const dome=[6,10,13,15,17,18,19,20,20,21,21,22,22,22,23,23,23,23,24,24,24,24,24,24,24,24,24,24,23,23,23];
    const lower=[23,23,23,22,22,21,20,19,17,15,13,10,6];
    const top=4+round(dip);
    for(let y=top;y<=61;y++){
      const mid=round(y<36?brow+(chest-brow)*(y-top)/(36-top):chest+(32-chest)*(y-36)/25);
      const radius=y<top+dome.length?dome[y-top]:y>=49?lower[y-49]:24;
      const arc=(bottom,r)=>round(r*Math.sqrt(Math.max(0,1-((Math.max(0,y-bottom+18))/18)**2)));
      const widths=[radius,radius-1,Math.min(radius-1,arc(60,23)),Math.min(radius-2,arc(59,22)),Math.min(radius-3,arc(57,20))];
      for(let n=0;n<5;n++){
        const width=widths[n];
        if(width<1 || y>61-[0,1,2,3,5][n])continue;
        const offset=n>1?round(yaw*(n-1)*.8):0;
        const l=Math.max(mid-radius+1,mid+offset-width);
        const r=Math.min(mid+radius-1,mid+offset+width);
        if(!n)box(mid-radius,y,radius*2,1,ink);
        else if(r>l)box(l,y,r-l,1,shades[n]);
      }
    }
    // Back feathers become visible on the side facing the viewer.
    if(depth>.48){
      const x=brow-side*19;
      for(const [u,v] of [[0,20],[2,24],[-1,27]]){
        const dx=x+side*u;
        line(dx,v,dx+side*2,v+2,1,shadow);
        line(dx+side*2,v+2,dx+side*2,v+3,1,shadow);
      }
    }
    // Ear tufts rotate with the skull. The far tuft turns edge-on.
    for(const s of [-1,1]){
      const distant=s===side;
      const w=distant?1-.30*depth:1+.03*depth;
      const x=brow+s*round(23-(distant?1:6)*depth);
      c.save();
      c.translate(x,round(1.5+dip+.6*pitch+(distant?2:0)*depth));
      c.scale(-s*w,1);
      tile(0,0,['kkkk','khhkkk','krhhfkkk','krhhhhfkkk','krrrhhfffkkk','krrrrrffffffkk',
        'kdrrrrrrrfffff','khddrrrrrrrrr','kfhhddrrrrrr','kdffrrrddrr','kkddrrrrdd','.kppddrrd','..kkppdd','...kkpp'],{d:shadow,f:bright});
      c.restore();
    }
    const ridge=round(nose-yaw*2);
    box(brow-5,top+1,5,1,bright);
    line(ridge-7,top+2,ridge-4,top+2,1,hot);
    line(ridge-6,top+3,ridge-3,top+4,1,bright);
    for(const s of [-1,1]){
      const k=s===side?1-.45*depth:1;
      line(ridge+s*round(7*k),top+2,nose-1,eyeLine-11,1,shadow);
      line(ridge+s*round(7*k),top+3,nose-1,eyeLine-10,1,shadow);
      line(ridge+s*round(13*k),top+4,nose+s,eyeLine-8,2,shadow);
      line(ridge+s*round(10*k),top+3,nose+s*2,eyeLine-11,1,bright);
      line(ridge+s*round(17*k),top+5,nose+s*4,eyeLine-9,1,shadow);
      if(s===-1)line(ridge-round(12*k),top+5,ridge-round(17*k),top+10,1,hot);
    }
    // The chest markings wrap around the breast instead of sliding over it.
    const breast=chest+round(yaw*6);
    for(const [u,v] of [[-12,42],[12,42],[-8,48],[8,48]]){
      const x=breast+round(u*(1-.22*depth));
      const y=v+round((dip+pitch*3)*(57-v)/15);
      tile(x-2,y,['d...d','dd.dd','.ddd.','..d..'],{d:shadow});
    }
    tile(breast-5,51+round(pitch),['..d.....d..','..dd...dd..','d..dd.dd..d','dd..ddd..dd','....ddd....','.....d.....'],{d:shadow});
    // Only the toes pivot. Their contact points do not drift.
    for(const s of [-1,1]){
      c.save();
      c.translate(32+s*10+round(yaw),59);
      c.scale(-s,1);
      tile(-5,0,['..kkkkkkkk.','.kyggkkyykk','kyyyokyyoyk','koookkooook','kkkkkkkkkkk'],{o:'#bb4606',y:'#f99004'});
      c.restore();
    }

    // Two sides of the facial disc have different foreshortening.
    // Keep the same eye highlights and lens details in all poses.
    for (const s of [-1,1]) {
      c.save();
      c.translate(nose,eyeLine);
      c.transform(s===side?1-.38*depth:1-.02*depth,pitch*yaw*.09,0,1-abs(pitch)*.06,0,0);
      c.translate(-32,-25);
      c.beginPath();c.rect(s<0?0:32,0,32,64);c.clip();
      const edges=[12,14,15,16,17,18,18,19,19,20,20,20,20,20,20,20,20,20,20,19,19,18,17,16,15,13,10];
      const gaps=[7,6,5,4,3,2,1];
      for(let j=0;j<edges.length;j++){
        const w=edges[j], gap=j===26?3:gaps[j]||0;
        const x=s<0?32-w:32+gap;
        box(x-1,11+j,w-gap+2,3,shadow);
      }
      for(let j=0;j<edges.length;j++){
        const w=edges[j], gap=j===26?3:gaps[j]||0;
        const x=s<0?32-w:32+gap;
        box(x,12+j,w-gap,1.2,'#f8d3ab');
        if(j>0 && j<26)box(x+(s<0?1:0),12+j,w-gap-1,1.2,'#ffe7c9');
      }
      box(s<0?16:36,24,12,8,'#fbedde');
      eyes(s===1?1:0);
      if(face!=='cool')lenses(c,adjust||{push:0},box);
      c.restore();
    }
    tile(nose-3,eyeLine+4,['..kk..','.kggk.','kggyyk','kgyyok','.kyyk.','.kook.','..kk..'],{y:'#ff9105',o:'#be4806'});
    if(inFront)wing(side);
    wing(-side);
  }
  function lenses(c,pose,box) {
    c.save();
    c.scale(1/6,1/6);
    c.translate(0,-Math.round(pose.push*6));
    for(const x of [89,205]){
      box(x+8,141,72,3,'#ffffffe0');
      for(const a of [x,x+86]){
        box(a,149,2,36,'#fffcf2');
        box(a,168,2,17,'#b9d1dc');
      }
      for(let i=0;i<4;i++){
        box(x+2*i,148-2*i,3,3,paper);
        box(x+85-2*i,148-2*i,3,3,paper);
        box(x+3*i,184+3*i,4,4,'#afccdb');
        box(x+84-3*i,184+3*i,4,4,'#afccdb');
      }
      box(x+12,194,64,4,'#9ab7c9');
      box(x+12,193,64,2,paper);
      for(let i=0;i<3;i++)box(x+14+5*i,152-4*i,6,5,paper);
      if(pose.glint) {
        const t=x+pose.glint, r=pose.glint===49?14:8;
        box(t-r,142,r*2+4,4,paper);
        box(t,142-r,4,r*2+4,paper);
        box(t-3,139,10,10,paper);
      }
    }
    const silver='#718497';
    box(174,156,36,7,silver);box(174,156,36,3,paper);
    for(let i=0;i<2;i++) {
      const end=i?292:92;
      for(let n=0;n<5;n++){
        const x=i?end+n*4:end-4-n*4;
        box(x,157-n,5,7,silver);box(x,157-n,5,3,paper);
      }
      for(const center of [end,i?207:177]){
        box(center-4,157,9,6,silver);box(center-3,155,6,10,silver);
        box(center-2,157,5,5,paper);
      }
    }
    c.restore();
  }
  function paint(c, opts = {}) {
    const {base, sheet, frame = 0, look = 'classic', face = '', adjust, extra = ''} = opts;
    c.save();
    c.imageSmoothingEnabled = false;
    c.scale(c.canvas.width / 64, c.canvas.height / 64);
    c.clearRect(0, 0, 64, 64);
    const turned = base && (opts.tracking || opts.yaw || opts.pitch || adjust);
    // The 8 x 4 portfolio sheet has its own registration. Game sprites stay 64 x 64.
    if (opts.motion) {
      const {image, cell} = opts.motion;
      c.imageSmoothingEnabled = true;
      c.drawImage(image, cell%8*144, Math.floor(cell/8)*156, 144,156, 0,-3,64,69);
      // Keep page accessories attached through anticipation, lift and landing.
      if (cell>=26 && cell<=30) {
        const [height,feet] = [[.85,64],[.91,60],[.86,53],[.91,59],[.85,64]][cell-26];
        c.translate(0,feet-height*64);
        c.scale(1,height);
      }
    }
    else if (base && !turned) c.drawImage(base, 0, 0, 64, 64);
    else if (sheet) c.drawImage(sheet, 64 * frame, 0, 64, 64, 0, 0, 64, 64);
    // A slight overlap keeps neighbouring pixels joined at fractional angles.
    const bleed=turned ? .13 : 0;
    const box = (x,y,w,h,col) => { c.fillStyle=col; c.fillRect(x,y,w+bleed,h+bleed); };
    function tile(x,y,rows,palette={}) {
      const color={k:ink,K:dark,b:blue,n:navy,s:sky,t:teal,w:paper,c:cream,g:gold,r:red,h:hot,p:plum,...palette};
      rows.forEach((row,j)=>{ for(let i=0;i<row.length;i++) if(color[row[i]]) box(x+i,y+j,1,1,color[row[i]]); });
    }
    function line(x,y,u,v,width,col) {
      const steps = Math.max(Math.abs(u-x),Math.abs(v-y),1);
      for(let i=0;i<=steps;i++) box(Math.round(x+(u-x)*i/steps),Math.round(y+(v-y)*i/steps),width,width,col);
    }
    function star(x,y,col) { box(x-2,y,5,1,col);box(x,y-2,1,5,col);box(x-1,y-1,3,3,col);box(x,y,1,1,paper); }
    const tracking = !!(opts.x || opts.y);
    const eyeChange = tracking || !!face || look==='lost';
    function drawEye(i) {
      const a=i?36:17;
      if(!turned)box(a-.3,18,11.6,14.65,cream);
      if(!turned)box(a-.3,23.8,11.6,8.85,'#fbedde');
      const closed=face==='wink'&&i===1 || ['blink','excited','happy','blush'].includes(face);
      if(closed) {
        tile(a+1,25,['...KKKK...','.KKKKKKKK.','KKK....KKK','K........K']);
        box(a+2,30,3,1,'#f8c68c');box(a+7,30,3,1,'#f8c68c');
      } else if(face==='sleep') {
        tile(a+1,26,['K.......K','KK.....KK','.KKKKKKK.','..KKKKK..']);
      } else if(face==='cool') {
        tile(a-1,22,['nnnnnnnnnnnnn','nssssnnnnnnsn','nssnnnnnnssnn','nnnnnnnnssnnn','nnnnnnnssnnnn','nnnnnnssnnnnn','.nnnnnnnnnnn.','..nnnnnnnnn..']);
      } else {
        const dx=face==='thinking'?1:(opts.x||0), dy=face==='thinking'?-1:(opts.y||0);
        const l=a+(c.canvas.width>=128 ? .5 : 0)+dx,t=19+dy;
        c.save();c.beginPath();if(turned)c.rect(a-.55,17,12.1,16);else c.rect(a-.35,18,11.7,14.7);c.clip();
        tile(turned?Math.round(l):l,turned?Math.round(t):t,['...KKKK...','.KKKKKKKK.','.KKKKwwwK.','KKKKcwwwKK','KKKKKwwwKK','KKKKKKKKKK','KKKKKKKwKK','KfKKKKKKfK','KjKKKKKKjK','KjjKKKKjjK','.KjjjjjjK.','.KKgoogKK.','...KKKK...'],{j:'#bd4806',o:'#f48b0a',f:'#6c2308'});
        c.restore();
        if(turned && !['angry','cry'].includes(face)){
          box(Math.round(l)+6,Math.round(t)+6,1.4,1.4,paper);
          box(Math.round(l)+3,Math.round(t)+12,4,1.1,dark);
        }
        if(face==='angry') {
          const sx=i?a+10:a;
          line(sx,18,i?a:a+10,22,2,ink);
        }
        if(face==='cry') {
          for(let y=29;y<36;y++) box(a+(i?8:1),y,2,1,sky);
          box(a+(i?9:1),32,1,3,paper);
        }
        if(face==='excited-eyes')star(a+5,25,gold);
      }
      if(face!=='cool' && !turned) {
        box(a,23.4,10.7,.45,'#ffffffb5');box(a+1,24,1,1,paper);box(a,25,1,1,paper);
      }
      if(['blush','excited','happy'].includes(face)) box(a+(i?3:0),33.5,7,1.6,'#ff9680');
    }
    if(turned)turnBody(c,opts,box,tile,line,drawEye);
    else if(!opts.motion && eyeChange) { drawEye(0);drawEye(1); }
    if(face==='cool')box(29,24,7,1,navy);
    if(face==='angry')tile(48,9,['.k.k.','kk.kk','.....','kk.kk','.k.k.'],{k:paper});
    if(face==='blush')tile(45,4,['.kk..kk.','krrkkrrk','krhrrrrk','krrrrrrk','.krrrrk.','..krrk..','...kk...']);
    if(face==='excited'||face==='excited-eyes'){star(5,15,gold);star(59,20,gold);star(45,4,paper);}
    if(face==='thinking'||look==='lost')tile(turned && opts.yaw>0 ? 2:55,1,['.kkkkk.','kgggggk','kggkggk','.kkkggk','..kggk.','..kgk..','..kkk..','.......','..kkk..','..kgk..','..kkk..']);
    if(face==='sleep') {
      tile(51,12,['kkkkkkk','kwwwwwk','kkkkwk.','..kwk..','.kwkkkk','kwwwwwk','kkkkkkk']);
      tile(57,4,['nnnnnnn','nsssssn','nnnnsn.','..nsn..','.nsnnnn','nsssssn','nnnnnnn']);
    }
    if(turned) {
      const pan=opts.yaw||0;
      const lean=opts.pitch||0;
      c.translate(32+Math.round(pan*5),Math.round(lean*3+(adjust?.dip||0)));
      c.scale(1-Math.abs(pan)*.12,1);
      c.translate(-32,0);
    }
    if(look==='desportivos'){
      for(let x=12;x<52;x++){
        const y=8+Math.floor(Math.abs(x-31.5)/8);
        box(x,y,1,5,navy);box(x,y+1,1,3,blue);box(x,y+2,1,1,paper);
      }
      tile(50,7,['......nnnn','....nnbbsn','..nnbbsnn.','nnbbsnn...','nbbbnnnn..','.nnnbbbbn.','...nnnbsn.','......nnn.']);
      for(let x=13;x<=50;x++){
        const a=Math.abs(x-31.5);
        const y=39+Math.max(0,Math.floor((7-a)*.65)),h=59-y-Math.floor(a*a/51);
        box(x,y,1,h,navy);box(x,y+1,1,h-3,a>14?'#183e9e':blue);box(x,y,1,1.2,paper);
        if(a>15)box(x,y+3,1,1,gold);
      }
      tile(26,46,['wwwww.wwwww','....w.w....','....w.w....','wwwww.wwwww','w.....w...w','w.....w...w','wwwww.wwwww']);
    }
    if(look==='ode'){
      tile(8,38,['......kkkkk.....','.....klppplk....','.....klkkklk....','.....klk.klk....','.....klk.klk....','..kkkkkkkkkkkkk.','.kllllllllllllk.','.klwwwwwwwwwwlk.','.klwwnnnnwwwwlk.','.klwnnwwnnwwwlk.','.klwnnwwnnwwwlk.','.klwwnnnnwwwwlk.','.klwwwwwwwwwwlk.','.kllllllllllllk.','..kkkkkkkkkkkk..'],{l:'#bda0ff'});
      tile(42,35,['....w...w....','...w...w.....','....w...w....','..kkkkkkkkk..','.kwwwwwwwwwk.','kkkkkkkkkkkkk','kccccccccccck','.kclllllllck.','.kclllllllck.','.kclllllllck.','.kclllllllck.','..kccccccck..','..kccccccck..','..kkkkkkkkk..'],{l:'#ad8beb'});
    }
    if(look==='vignette'){
      for(const [x,y,col] of [[12,37,blue],[17,40,gold],[9,43,teal],[25,48,blue],[20,50,paper],[43,39,gold],[48,45,blue],[38,52,teal],[16,7,sky]]){
        box(x,y,3,2,col);box(x+1,y-1,1,5,col);box(x+4,y-2,1,1,col);
      }
      line(39,52,55,30,4,ink);line(40,52,56,30,2,gold);
      line(51,36,54,32,3,navy);line(52,36,55,32,1,paper);
      tile(53,21,['......k.','.....kbk','....kbbk','..kkbsbk','.kbbssbk','kbbsbbbk','kbsbbbnk','kbbbbnk.','knbbnk..','.knnk...','..kk....']);
      if(!turned)tile(40,42,['.kkkkkk.','khhrrrrk','krrrrrrk','krrrppk.','.kpppk..','..kkk...']);
    }
    if(look==='posters'){
      box(12,42,22,15,ink);box(13,43,20,12,paper);box(15,46,7,6,hot);
      box(17,48,3,5,navy);box(24,46,7,1,navy);box(24,49,4,1,navy);box(24,51,6,1,navy);
      for(let x=15;x<33;x+=4)box(x,41,1,4,ink);
      line(37,51,56,30,5,ink);line(38,51,57,30,3,gold);line(40,52,58,32,1,hot);
      line(55,31,57,29,4,ink);line(56,31,58,29,2,'#ff8a8c');
      tile(33,51,['....kkk.','...kccck','..kccck.','.kccck..','kkkck...','kkkk....']);
    }
    if(look==='lab'){
      box(11,40,23,16,navy);box(12,41,21,14,'#097e67');
      for(let i=14;i<33;i+=3){box(i,42,1,12,teal);box(i,42,1,1,gold);box(i,53,1,1,gold);}
      box(17,44,11,8,navy);box(18,45,8,5,'#152036');box(19,46,2,1,paper);
      line(34,51,47,38,2,'#8eacbc');line(42,40,52,30,5,ink);line(43,40,53,30,3,blue);
      line(42,41,44,39,3,gold);star(33,50,gold);
    }
    if(look==='lost'){
      for(let x=0;x<31;x++){
        const y=39+Math.abs(Math.floor((x%20-10)*.32));
        box(17+x,y,1,14,ink);box(17+x,y+1,1,12,Math.floor(x/10)%2?cream:'#fffbed');
      }
      line(19,46,28,48,2,sky);line(28,48,43,43,2,sky);
      line(23,50,40,46,1,plum);line(21,48,25,52,1,red);line(21,52,25,48,1,red);
      tile(39,47,['..k..','..k..','k.k.k','.kkk.','..k..']);
    }
    if(extra==='scarf'){
      box(14,39,36,3,navy);box(15,39,34,2,gold);box(44,41,5,10,navy);box(45,41,3,9,gold);box(45,47,3,1,red);
    }
    if(extra==='crown')tile(23,0,['.k......kk......k.','.kgk...kggk...kgk.','.kggk.kgwwgk.kggk.','.kgggkggggggkgggk.','..kgggggrrgggggk..','..kgggggrrgggggk..','..kggggggggggggk..','..kkkkkkkkkkkkkk..']);
    c.restore();
  }
  window.RedArt={paint,looks};
})();

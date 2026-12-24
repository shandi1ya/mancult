// Red's shared 64-unit stage. The web portrait and game frames keep their own resolution.
(() => {
  const ink = '#30030f', dark = '#230b0a', cream = '#ffeacb', paper = '#fffef7',
        plum = '#6c031c', red = '#d90c1d', hot = '#ff5230', gold = '#ffc32c',
        blue = '#2362cb', sky = '#75dcff', navy = '#142644', teal = '#2ad4a2';
  const looks = {classic:'Classic',ode:'Coffee break',desportivos:'Team 26',vignette:'Paint club',
    posters:'Print studio',lab:'Circuit lab',lost:'Wrong turn'};
  const stamps = ['ode','desportivos','vignette','posters'];
  const labels = {ode:'Ode',desportivos:'Desportivos',vignette:'Vignette',posters:'Posters'};
  function paint(c, opts = {}) {
    const {base, sheet, frame = 0, look = 'classic', face = '', lift = 0, extra = ''} = opts;
    c.save();
    c.imageSmoothingEnabled = false;
    c.scale(c.canvas.width / 64, c.canvas.height / 64);
    c.clearRect(0, 0, 64, 64);
    if (base) c.drawImage(base, 0, 0, 64, 64);
    else if (sheet) c.drawImage(sheet, 64 * frame, 0, 64, 64, 0, 0, 64, 64);
    const box = (x,y,w,h,col) => { c.fillStyle=col; c.fillRect(x,y,w,h); };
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
    const eyeChange = tracking || !!face || lift || look==='lost';
    if (eyeChange) {
      for(let i=0;i<2;i++){
        const a=i?36:17;
        box(a-.3,18,11.6,14.65,cream);
        box(a-.3,23.8,11.6,8.85,'#fbedde');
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
          c.save();c.beginPath();c.rect(a-.35,18,11.7,14.7);c.clip();
          tile(l,t,['...KKKK...','.KKKKKKKK.','.KKKKwwwK.','KKKKcwwwKK','KKKKKwwwKK','KKKKKKKKKK','KKKKKKKwKK','KfKKKKKKfK','KjKKKKKKjK','KjjKKKKjjK','.KjjjjjjK.','.KKgoogKK.','...KKKK...'],{j:'#bd4806',o:'#f48b0a',f:'#6c2308'});
          c.restore();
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
        if(face!=='cool') {
          box(a,23.4,10.7,.45,'#ffffffb5');box(a+1,24,1,1,paper);box(a,25,1,1,paper);
        }
        if(['blush','excited','happy'].includes(face)) box(a+(i?3:0),33.5,7,1.6,'#ff9680');
      }
    }
    if(face==='cool')box(29,24,7,1,navy);
    if(face==='angry')tile(48,9,['.k.k.','kk.kk','.....','kk.kk','.k.k.'],{k:paper});
    if(face==='blush')tile(45,4,['.kk..kk.','krrkkrrk','krhrrrrk','krrrrrrk','.krrrrk.','..krrk..','...kk...']);
    if(face==='excited'||face==='excited-eyes'){star(5,15,gold);star(59,20,gold);star(45,4,paper);}
    if(face==='thinking'||look==='lost')tile(55,1,['.kkkkk.','kgggggk','kggkggk','.kkkggk','..kggk.','..kgk..','..kkk..','.......','..kkk..','..kgk..','..kkk..']);
    if(face==='sleep') {
      tile(51,12,['kkkkkkk','kwwwwwk','kkkkwk.','..kwk..','.kwkkkk','kwwwwwk','kkkkkkk']);
      tile(57,4,['nnnnnnn','nsssssn','nnnnsn.','..nsn..','.nsnnnn','nsssssn','nnnnnnn']);
    }
    // Lifting the spectacles moves the bridge and both lens edges together.
    if(lift) {
      box(14,24,3,9,cream);box(47,24,3,9,cream);
      box(28,25,8,3,cream);box(16,32.6,12,.9,cream);box(36,32.6,12,.9,cream);
      const y=26-lift;
      for(const x of [15,35]) {
        box(x,y-2,14,.6,paper);box(x,y-1,.6,7,paper);box(x+14,y-1,.6,7,paper);
        box(x+1,y+6,12,1,'#8dbed1');box(x+2,y,1,1,paper);box(x+3,y-1,1,1,paper);
        for(const a of [x-1,x+13]){box(a,y-1,2,2,'#677b90');box(a,y-1,1,1,paper);}
      }
      box(29,y-1,6,1,'#677b90');box(30,y-1,4,.45,paper);
      tile(46,28-lift,['..kkkkk....','.khhrrrk...','khrrrrrrk..','krrrrrrrrk.','krrrrrrrrrk','.kprrrrrrrk','..kprrrrrrk','...kprrrrrk','....kprrrrk','.....kprrrk','......kprrk','.......kppk','........kk.']);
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
      tile(40,42,['.kkkkkk.','khhrrrrk','krrrrrrk','krrrppk.','.kpppk..','..kkk...']);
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
  // Shared, local-only project stamps. Read the latest list before adding a stamp.
  const read = (key,fallback) => { try {return JSON.parse(localStorage.getItem('red.'+key)) ?? fallback;} catch {return fallback;} };
  const save = (key,val) => { try {localStorage.setItem('red.'+key,JSON.stringify(val));return true;} catch {return false;} };
  const session = new Set();
  const collected = () => {
    const a=read('stamps',[]);
    return stamps.filter(s=>session.has(s)||(Array.isArray(a)&&a.includes(s)));
  };
  const collect = id => {
    if(!stamps.includes(id)||collected().includes(id)) return false;
    session.add(id);save('stamps',collected());return true;
  };
  window.RedArt={paint,looks,stamps,labels,read,save,collected,collect};
})();

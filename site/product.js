(() => {
'use strict';
const $ = s => document.querySelector(s);
const O = ChristmasOptical;
const {dot,star,shine,rect,line,path,at,svg,times,group} = O;
const {pine,green,navy,blue,gold,pink,red,milk,brown,ice,mint} = O.palette;
const demo = document.documentElement.classList.contains('demo');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motion = new Map();

// Shared scenery for the valley and the download section.
const snow='#fffdf6';
function fir(x,y,z,c){
  return at(rect(-4,-32,8,36,navy)+path('M0 -118L-23 -71H-13L-32 -37H-22L-44 0H44L22 -37H32L13 -71H23Z',c)
    + path('M0 -122L-16 -86L-6 -92L0 -86L7 -96L16 -86Z',snow)
    + (z>1?star(0,-124,11,gold,5,.5)+times(3,i=>line('M-'+(17+i*8)+' '+(-77+32*i)+'q'+(17+i*8)+' 15 '+(34+16*i)+' 0',milk,2)+dot(i%2?12:-8,-71+32*i,5,red)):'')
    ,x,y,z);
}
function house(x,y,z,c,roof){
  return at(rect(0,-64,94,64,c)+rect(56,-100,12,38,roof)+rect(54,-104,16,7,snow,3)
    +path('M-8 -61L26 -101H59L99 -61Z',roof)
    +path('M0 -61L26 -96L54 -61V0H0Z',c)
    +line('M-6 -60L26 -100H59L98 -60M26 -100L58 -60',snow,8)
    +rect(18,-34,17,34,navy,8)+dot(26,-61,8,gold)
    +times(2,i=>rect(56+19*i,-42,13,20,gold)+line('M'+(56+i*19)+' -32h13m-6.5 -10v20',roof,1.5)),x,y,z);
}

function locomotive(){
  return times(3,i=>at(rect(0,0,70,38,red,4)+rect(-3,-3,76,6,milk,3)
    +times(4,j=>rect(6+16*j,6,10,14,gold,2))+rect(0,24,70,4,pink),i*77,-48))
    +rect(231,-54,39,46,red,2)+rect(238,-47,22,19,gold,2)+rect(227,-60,47,7,milk,3)
    +rect(269,-39,49,30,pine,6)+rect(299,-58,12,22,navy)+rect(295,-60,20,6,red)
    +dot(319,-30,7,gold)+path('M310 -15H322L334 -4H310Z',red)
    +rect(0,-12,320,6,navy)+times(4,i=>times(2,j=>at(dot(0,0,10,navy)+dot(0,0,5,milk)+dot(0,0,3,red),i*77+14+j*43,-6)))
    +times(5,i=>'<circle class="smoke" style="animation-delay:-'+(i*.56)+'s" cx="304" cy="-67" r="14" fill="'+snow+'"/>');
}

// A shared set of projected meridians narrows the printed panels at both
// edges. Only the glass turns. The cap, eye and hanging point stay aligned.
const eye=line('M0 -58C-11 -58 -11 -73 0 -73C11 -73 11 -58 0 -58',gold,2.3)+
  rect(-10,-60,20,12,gold,2)+times(3,i=>rect(-6+i*5,-58,2,8,'#ffaf35',1));
function glass(a,b,print,period){
  if(print==='mint')return eye+group(O.globe(a,b,3),'','class="spinning-mint" style="--lap:'+Math.abs(period)+'s;--dir:'+(period<0?'reverse':'normal')+'"');
  const shell=print==='drop'?path('M0 -50C39 -17 36 15 0 54C-36 15 -39 -17 0 -50Z',a):dot(0,0,50,a);
  return eye+shell+path('',b,'data-print="'+print+'" data-lap="'+period+'"');
}
function printGlass(el,index){
  const kind=el.dataset.print,period=+el.dataset.lap;
  const check=kind==='check',drop=kind==='drop';
  const rows=check?6:1,steps=check?6:36,cols=check?6:5;
  const half=Math.PI/2;
  const points=Array.from({length:rows*steps+1},(_,i)=>{
    const u=i/(rows*steps),v=1-u,angle=u*Math.PI;
    const height=drop?(-50*v**3-51*v*v*u+45*v*u*u+54*u**3):-50*Math.cos(angle);
    const radius=drop?3*v*u*(39*v+36*u):50*Math.sin(angle);
    return {height:height.toFixed(2),radius,twist:check||drop?0:.68*Math.cos(angle)};
  });
  return seconds=>{
    const offset=(seconds/period*cols*2+index*.47)%2;
    let shape='';
    for(let col=-3;col<=cols+2;col++){
      const edge=(col+offset)*Math.PI/cols-half;
      if(edge>half+.7 || edge+Math.PI/cols < -half-.7)continue;
      for(let row=0;row<rows;row++){
        if((row+col)%2)continue;
        let front='',back='';
        for(let i=row*steps;i<=(row+1)*steps;i++){
          const {radius,height,twist}=points[i];
          const x=a=>(radius*Math.sin(Math.max(-half,Math.min(half,a+twist)))).toFixed(2)+' '+height;
          front+='L'+x(edge);
          back='L'+x(edge+Math.PI/cols)+back;
        }
        shape+='M'+front.slice(1)+back+'Z';
      }
    }
    el.setAttribute('d',shape);
  };
}
function sceneController(hero,layer){
  const design=hero.dataset.design;
  if(design)layer.classList.add('flying');
  const surfaces=[...layer.querySelectorAll('[data-print]')].map(printGlass);
  const stars=[...layer.querySelectorAll('i')];
  let visible=false,frame=0,last=0,seconds=0,amount=0;
  function spin(now){
    if(!last)last=now;
    if(now-last>=1000/32){
      seconds+=Math.min(75,now-last)/1000;
      surfaces.forEach(draw=>draw(seconds));
      last=now;
    }
    frame=requestAnimationFrame(spin);
  }
  function sync(){
    const run=visible&&!paused&&!reduced.matches&&!document.hidden&&(!!design||amount>0);
    layer.classList.toggle('still',!run);
    if(run&&surfaces.length&&!frame)frame=requestAnimationFrame(spin);
    if(!run){cancelAnimationFrame(frame);frame=last=0}
  }
  surfaces.forEach(draw=>draw(0));
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(hero);
  document.addEventListener('visibilitychange',sync);
  const ramp=(a,b)=>{
    const t=Math.max(0,Math.min(1,(amount-a)/(b-a)));
    return t*t*(3-2*t);
  };
  return {sync,paint(value){
    amount=value/100;
    hero.style.setProperty('--icing',ramp(.06,.94)*100+'%');
    if(hero.dataset.edition==='stripes'){
      layer.style.setProperty('--flight',ramp(.55,.95));
      layer.classList.toggle('flying',amount>.55);
    }
    layer.style.setProperty('--hanging',ramp(.08,.48));
    layer.style.setProperty('--side',ramp(.51,.91));
    layer.style.setProperty('--near',ramp(.51,.87));
    layer.style.setProperty('--far',ramp(.56,1));
    stars.forEach((star,i)=>{
      const start=(i*7%15)*.05+.02;
      star.style.scale=ramp(start,start+.25);
    });
    sync();
  }};
}

// The white paper and the app are constant. Each print uses its own
// combination of patterned glass, pendants and cropped corner artwork.
function drawPoster(edition,art,pendant){
  const white='#fff',black='#0a090a';
  const ball=(x,y,r,a,b,kind,angle=0)=>at(glass(a,b,kind,19),x,y,r/50,angle);
  const spin=(shape,x,y,r)=>at(O.anim(shape,'spinning-mint'),x,y,r/50);
  const target=(x,y,r,a,b)=>at(times(7,i=>dot(0,0,50-7*i,i%2?b:a)),x,y,r/50);
  const pinwheel=(x,y,r,a,b)=>spin(dot(0,0,50,a)+times(12,i=>
    at(path('M0 0V-50A50 50 0 0 1 12.94 -48.3Z',b),0,0,1,i*30)),x,y,r);
  const corner=(side,s)=>art('print-'+side,s,300,200);
  if(edition==='checks'){
    const magenta='#ef26be',ocean='#0089b5',tomato='#ff463c',lemon='#ffe408',leaf='#00b554',rose='#ffa3c5';
    corner('nw',pendant(38,82,35,glass(leaf,rose,'check',-21),0)
      +pendant(154,107,67,glass(magenta,ocean,'check',24),1)
      +pendant(256,50,30,glass(tomato,rose,'mint',-24),2)
      +shine(60,156,14,black)+target(240,145,20,lemon,tomato));
    corner('ne',pendant(81,86,52,glass(leaf,lemon,'check',22),1)
      +pendant(200,105,50,glass(rose,tomato,'mint',-27),2)
      +shine(261,44,12,black)+dot(36,155,15,magenta));
    corner('sw',ball(49,167,101,magenta,ocean,'check',26)
      +target(170,157,58,lemon,tomato)+pinwheel(179,67,35,rose,tomato)
      +dot(261,176,19,leaf)+shine(52,31,16,black));
    corner('se',ball(231,155,118,rose,tomato,'mint',-28)
      +ball(101,170,62,leaf,lemon,'check',-14)
      +target(71,71,32,magenta,ocean)+shine(28,136,12,black));
  }else if(edition==='stripes'){
    const red='#ee301c',blush='#ff9ed0',grass='#378c3d';
    // Bend the stripes around an off-center pole while preserving the rim.
    const spoke=(i,j)=>{
      const angle=i*Math.PI/9,r=j/24,x=r*Math.cos(angle),y=r*Math.sin(angle);
      const a=.58,d=1+2*a*x+a*a*r*r;
      return [50*(x*(1+a*a)+a*(1+r*r))/d,50*y*(1-a*a)/d].map(v=>v.toFixed(2)).join(' ');
    };
    const wrapped=eye+O.anim(dot(0,0,50,red)+times(18,i=>{
      if(i%3===0)return '';
      const arc=times(25,j=>'L'+spoke(i,j))+'A50 50 0 0 1 '+spoke(i+1,24)
        +times(24,j=>'L'+spoke(i+1,23-j));
      return path('M'+arc.slice(1)+'Z',i%3===1?white:grass);
    }),'spinning-mint');
    corner('nw',pendant(77,88,56,glass(grass,red,'twist',20),0)
      +pendant(219,111,62,glass(red,blush,'mint',-28),1)+shine(43,169,14,red));
    corner('ne',pendant(94,99,65,wrapped,2)
      +pendant(215,73,40,glass(blush,grass,'twist',-17),1)+shine(218,155,16,red));
    corner('sw',ball(42,183,123,red,blush,'mint',26)
      +spin(O.globe(grass,red,4),176,161,65)+shine(168,68,22,red));
    corner('se',at(wrapped,239,145,2.24,-27)
      +ball(96,185,71,red,white,'mint',-19)+shine(44,73,13,grass));
  }else{
    const cream='#f9f2dd',berry='#b6002e',aqua='#43d9ff',cobalt='#1620e5',
      green='#00826c',jade='#00e7a9',hot='#ff49be',gold='#ffb837';
    const finial=(a,b)=>O.drop(a,b,1).replace(O.cap,eye);
    corner('nw',pendant(52,103,52,glass(berry,aqua,'twist',21),0)
      +pendant(162,115,65,glass(green,jade,'drop',-17),1)
      +pendant(242,64,35,glass(berry,hot,'twist',24),2)
      +shine(239,151,17,black));
    corner('ne',pendant(91,107,64,finial(cream,gold),2)
      +pendant(212,90,49,glass(cobalt,aqua,'twist',-19),0)
      +shine(195,169,11,black));
    corner('sw',path('M0 17L300 200H0Z',black)+ball(43,151,80,green,jade,'drop',-12)
      +ball(128,142,57,berry,hot,'twist',26)+at(finial(gold,cream),226,184,1.18,-14)
      +shine(84,38,13,black));
    corner('se',path('M0 200L300 0V200Z',black)+ball(259,110,65,berry,cream,'twist',-29)
      +ball(156,151,51,cobalt,aqua,'twist',-30)+ball(73,175,57,green,jade,'drop',-35)
      +shine(265,192,12,cream));
  }
}


// Three layers of snow, with the nearest trees at the edges of the page.
function village(){
  const firTree=(x,y,size,ink)=>at(
    rect(-4,-35,8,36,'#48282a')+
    times(3,j=>at(path('M0 -63Q-18 -21 -43 -4Q0 8 43 -4Q19 -19 0 -63',ink)+
      path('M0 -63Q-10 -42 -23 -25L-8 -31L-1 -21L8 -30L22 -24Q8 -44 0 -63',milk),0,-10-j*29,1-j*.19)),x,y,size);
  const cottage=(x,y,size,side,roof)=>at(
    rect(4,-52,79,52,side)+rect(57,-91,11,38,roof)+rect(54,-94,17,7,milk,3)+
    path('M-4 -50L23 -83H72L93 -50Z',roof)+path('M0 -50L23 -81L47 -50V0H0',side)+
    line('M-5 -49L23 -83H72L94 -50M23 -82L48 -49',milk,7)+
    rect(16,-34,15,35,roof,7)+dot(23,-54,5,'#ffdb68')+
    times(2,j=>at(rect(0,0,12,19,'#ffda69',1)+line('M6 0V19M0 9H12',roof,1.5)+rect(-2,19,16,3,milk),46+j*19,-36)),x,y,size);
  const blueFir='#0d7061',blackFir='#003630',twilight='#5ca89a';
  const distant=path('M0 97Q150 78 412 149T1080 135Q1304 54 1440 110V260H0Z','#b6ddd5')+
    times(39,j=>{
      const x=j*38,y=143+40*Math.sin(Math.PI*x/1440);
      return firTree(x,y,.23+(j*13%9)*.036,twilight);
    });
  return distant+path('M0 115Q230 91 430 155T830 178Q1160 125 1440 86V260H0Z',milk)+
    firTree(38,164,1.3,blueFir)+cottage(120,148,.94,'#cf3725','#8e2036')+firTree(248,149,.64,blackFir)+
    firTree(288,166,.4,blueFir)+cottage(330,166,.62,'#266868','#e34522')+firTree(399,176,.48,blackFir)+
    firTree(1130,143,.48,blueFir)+cottage(1172,149,.72,'#f88b55','#b22329')+firTree(1291,138,.92,blackFir)+
    cottage(1330,139,1.05,'#d43426','#8a2636')+
    path('M0 150Q158 115 478 186T1040 172Q1310 117 1440 133V260H0Z','#c9e6e0')+
    firTree(12,231,1.82,blackFir)+firTree(100,218,1.03,blueFir)+firTree(187,202,.58,blackFir)+
    firTree(1212,201,.79,blackFir)+firTree(1350,222,1.35,blueFir)+firTree(1432,207,1.65,blackFir)+
    path('M0 199C217 148 503 234 736 215S1081 111 1440 220V260H0Z',milk);
}

function drawHero(design,art){
  if(design==='village'){
    art('snow-hills',village(),1440,250).firstChild.setAttribute('preserveAspectRatio','none');
    const stars=[[5,27,11],[16,16,6],[25,12,12],[48,28,9],[55,54,6],[4,62,7],[48,68,14],[36,78,5],
      [90,29,13],[96,60,6],[53,9,6],[81,12,10],[9,75,14],[68,76,7]];
    art('winter-sky',stars.map(([x,y,r],i)=>shine(x*14.4,y*9,r,i%3?milk:'#ffcd64')).join('')+
      times(110,j=>dot((j*353)%1440,(j*j*59+j*7)%865,1+(j%4)*.4,'#ffffff70')),1440,900)
      .firstChild.setAttribute('preserveAspectRatio','none');
  }else{
    art('paper-santa',O.santaWave(),200,150);
    art('paper-deer',O.reindeerTeam(),200,150);
  }
}

function decorateHero(){
  const hero=$('header');
  const query=new URLSearchParams(location.search);
  const design=['village','paper'].includes(query.get('hero'))?query.get('hero'):null;
  if(design)hero.dataset.design=design;
  const layout=query.get('layout')||(query.get('scene')==='rail'?'arch':'split');
  hero.dataset.layout=design||(['stack','split','arch'].includes(layout)?layout:'stack');
  const rail=hero.dataset.layout==='arch';
  hero.dataset.scene=rail?'rail':'baubles';
  const poster=hero.dataset.layout==='split';
  // Keep explicit review links intact. The public entry uses Stripes.
  const palette=query.get('palette')||(!query.has('layout')&&!query.has('bg')?'stripes':null);
  if(poster&&['cobalt','spruce','plum'].includes(palette))hero.dataset.palette=palette;
  const edition=poster&&['checks','stripes','jewels'].includes(palette)?palette:null;
  if(edition)hero.dataset.edition=edition;
  const white=query.get('bg')==='white'||!!hero.dataset.palette||!!edition;
  if(white)hero.dataset.bg='white';
  hero.style.setProperty('--forest',rail?'#101f60':poster?'#54102e':pine);
  const layer=document.createElement('div');
  layer.className='hero-paper';
  layer.setAttribute('aria-hidden','true');
  hero.append(layer);
  function art(name,content,w,h){
    const block=document.createElement('div');
    block.className=name;
    block.innerHTML=svg(content,w,h);
    layer.append(block);
    return block;
  }
  function pendant(x,y,r,body,i){
    const cord=line('M0 -4V'+(y-r*1.4),'#ffcf6d',1.6);
    return at(group(cord+at(body,0,y,r/50),'','class="garland-toy" style="--period:'+
      (3.2+Math.sqrt(y)*.15)+'s;--lag:-'+i*1.31+'s"'),x,0);
  }
  if(edition||design){
    // The hanging ornaments pass in front of the sleigh.
    if(edition==='stripes'||design){
      const trail=[[-5,157,9],[-28,174,6],[-47,164,11],[-69,188,5],[-85,181,8]]
        .map(([x,y,r],i)=>at(O.anim(shine(0,0,r,i%2?red:'#ffb019'),'twinkle'),x,y)).join('');
      const sky=art('paper-flight',trail+O.santaFlight(),400,200);
      sky.querySelectorAll('.eco-runner').forEach((deer,i)=>{
        deer.style.setProperty('--lag',-i*.24+'s');
        deer.querySelectorAll('.eco-stride').forEach((leg,j)=>{
          leg.style.setProperty('--stride',[18,-18,-16,16][j]+'deg');
        });
      });
    }
    if(design)drawHero(design,art);
    else drawPoster(edition,art,pendant);
    return sceneController(hero,layer);
  }
  const snowflake=(x,y,r,c)=>at(O.spin(6,()=>line('M0 0V-24M-6 -19L0 -13L6 -19',c,2.6)),x,y,r/24);
  // The print colors follow the poster without changing the embedded app.
  const [candy,light,petal,check,grid,twist,ribbon]=hero.dataset.palette
    ? ['--candy','--sugar','--petal','--check','--grid','--twist','--ribbon'].map(name=>'var('+name+')')
    : [red,milk,pink,mint,'#008357',blue,ice];
  const cluster=pendant(40,97,34,glass(light,candy,'mint',-19),0)+
    pendant(135,152,57,O.drop(petal,candy,1).replace(O.cap,eye)+
      O.anim(O.bloom(0,0,23,light,petal,gold),'bloom-spin'),1)+
    pendant(226,83,42,glass(check,grid,'check',23),2)+
    shine(48,174,15,gold)+shine(148,50,8,milk)+shine(234,166,10,milk);
  if(!white||poster)art('paper-top',cluster,275,222);
  if(rail){
    // The foreground trees hide the train at each edge of the bridge.
    const train=at('<g class="train" style="animation-delay:-13s">'+locomotive()+'</g>',0,124);
    const arches=rect(0,126,1440,8,milk)+rect(0,134,1440,80,ice)+
      times(16,i=>at(path('M0 0H90V76H80V48A35 35 0 0 0 10 48V76H0Z',blue)+
        line('M5 76V48A40 40 0 0 1 85 48V76',navy,5),i*90,134));
    const drifts=path('M0 91Q172 76 346 225H0ZM1440 66Q1234 75 1050 225H1440Z',ice)+
      path('M0 119Q160 112 348 211Q630 165 806 191Q1150 202 1440 83V224H0Z',snow);
    const village=fir(40,145,1.02,green)+house(76,148,1.04,red,blue)+fir(188,166,.68,pine)
      +house(1209,167,.84,pink,red)+fir(1322,133,.93,green)+fir(1397,131,1.05,pine)
      +fir(1362,153,.6,green)+fir(230,173,.38,green)
      +path('M0 152Q175 127 464 224H0ZM1440 144Q1286 132 1072 225H1440Z','#d4efff')
      +fir(87,183,.71,pine)+fir(1295,179,.62,pine);
    art('paper-train',train+arches+drifts+village,1440,212);
    const panorama=layer.querySelector('.paper-train svg');
    panorama.setAttribute('preserveAspectRatio','none');
    const mobileTrain=at('<g class="train" style="animation-delay:-7s">'+locomotive()+'</g>',0,124,.86);
    const banks=path('M0 112Q72 103 228 225H0ZM840 84Q744 105 609 225H840Z',ice)+
      path('M0 132Q111 134 219 211Q483 179 627 199Q755 130 840 114V222H0Z',snow);
    art('paper-local',mobileTrain+arches+banks+fir(38,148,.87,green)+house(73,162,.74,red,blue)
      +fir(143,181,.46,pine)+fir(798,147,.83,pine)+fir(740,167,.57,green)
      +path('M0 156Q69 149 250 215H0ZM840 149Q759 148 620 215H840Z','#d4efff'),840,212);
  }else{
    if(!white||poster)art('paper-right',pendant(112,169,73,glass(twist,ribbon,'twist',23),3)+
      pendant(33,317,53,glass(gold,petal,'drop',-17),2)+shine(24,184,11,milk)+shine(108,288,16,gold),146,385);
  }
  if(!rail&&(!white||!poster)){
    const base=at(glass(milk,red,'twist',-25),20,133,2,26)+
      at(glass(mint,'#006858','check',26),176,190,1.73,-8)+
      at(glass(pink,red,'drop',-21),292,211,1.67,36)+
      at(glass(blue,ice,'mint',24),408,253,1.24,21)+
      shine(263,89,19,gold)+shine(136,42,11,milk)+O.bloom(43,239,60,gold,red,milk);
    art('paper-left',base,485,250);
    art('paper-bottom',at(glass(pink,red,'mint',-27),274,170,2.13,-24)+
      at(glass(gold,pink,'twist',19),118,213,1.37,-26)+shine(149,66,16,milk)+shine(34,149,14,gold),300,231);
  }
  const scatter=[
    [9,34,34,0],[31,11,15,2],[48,8,24,1],[25,40,48,0],[34,26,12,2],
    [4,55,21,1],[21,67,42,1],[29,78,16,2],[71,81,42,0],[12,63,12,2],
    [86,62,41,0],[94,50,14,2],[73,19,28,1],[66,13,12,2],[94,33,16,1]
  ];
  if(rail){
    // Keep moonlight and stars clear of the type and the moving handle.
    if(!white)art('paper-moon',path('M74 4A52 52 0 1 0 113 82A56 56 0 0 1 74 4Z','#fff0a4')
      +shine(100,37,13,gold)+shine(118,58,5,snow),126,118);
    for(let i=0;i<32;i++){
      const x=2+(i*13.63)%(i%2?10:18);
      scatter.push([i%2?100-x:x,20+(i*17.36)%60,5+i%5*2,i%4?2:1]);
    }
  }
  for(const [x,y,w,k] of scatter){
    if(white&&!rail&&k!==0)continue;
    const el=document.createElement('i');
    el.dataset.spot=x;
    el.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'px;animation-delay:-'+(x*.31)+'s';
    el.innerHTML=svg(k===0?(rail?snowflake(25,25,22,ice):shine(25,25,24,poster?candy:gold)):
      k===1?shine(25,25,24,white?ice:milk):dot(25,25,11,white?'#699cdc':milk),50,50);
    layer.append(el);
  }
  return sceneController(hero,layer);
}

// A continuous SVG landscape. The train passes behind the two foreground hills.
function valley(){
  const frost='#82b9ed', shade='#4888d8';
  const train=locomotive();
  const dunes=path('M0 103L97 9L318 199L393 109L599 282H0ZM1440 69L1378 20L1186 198L1076 136L886 282H1440Z',frost)
    +path('M14 89L97 9L188 87L118 60L94 78L84 48ZM340 173L393 109L452 159L407 142L384 160L378 146ZM1309 84L1378 20L1440 69L1385 55L1377 73L1361 59ZM1011 186L1076 136L1136 170L1084 158L1074 176L1060 163Z',snow)
    +path('M0 137Q141 67 360 211Q498 125 682 256Q809 149 1007 216Q1250 74 1440 140V390H0Z',snow)
    +path('M0 191Q270 131 540 269Q705 175 913 271Q1200 110 1440 193V390H0Z','#cce7ff')
    +times(55,i=>fir(20+i*26,285-Math.abs(i-27)*2.5,.17+(i*19%13)*.015,shade))
    +path('M0 248Q422 201 740 302Q1190 202 1440 220V390H0Z',frost);
  const bridge=rect(225,264,990,12,navy)+rect(225,276,990,8,blue)
    +times(9,i=>at(path('M0 0H111V109H100V65A45 45 0 0 0 10 65V109H0Z',blue)
       +line('M4 108V65A51 51 0 0 1 106 65V108',navy,7),225+i*110,284));
  const near=path('M0 154Q221 122 545 390H0ZM1440 172Q1222 129 890 390H1440Z',snow)
    +fir(35,163,1.15,pine)+fir(119,189,.65,green)+house(149,207,.92,red,navy)
    +fir(264,232,.85,pine)+house(286,265,.72,blue,red)+fir(378,280,.48,green)
    +fir(1050,301,.7,pine)+house(1090,259,.93,red,blue)+fir(1208,225,.8,green)
    +house(1255,205,.71,pink,red)+fir(1369,212,1.42,pine)
    +path('M0 164Q193 155 545 390H0ZM1440 180Q1242 158 889 390H1440Z',snow)
    +path('M0 240Q176 116 460 390H0ZM1440 233Q1179 205 940 390H1440Z','#aad5ff')
    +fir(22,341,1.55,pine)+fir(108,319,1.13,green)+fir(185,342,.7,pine)
    +house(212,348,1.16,red,navy)+fir(352,352,1.12,pine)+fir(436,377,.62,green)
    +fir(1020,378,.74,pine)+fir(1107,358,1.1,green)+house(1157,346,1.32,blue,red)
    +fir(1316,360,.82,green)+fir(1421,343,1.42,pine)
    +path('M0 316C350 303 442 386 733 376Q1044 367 1149 338T1440 317V396H0Z',snow)
    +times(36,i=>dot(i*41,356+Math.sin(i*.9)*12,2.2,Math.abs(i-18)<10?milk:frost));
  const scene=dunes+at('<g class="train" style="animation-delay:-14s">'+train+'</g>',0,260)+bridge+'<g class="village">'+near+'</g>';
  $('#valley').innerHTML=svg(scene,1440,390).replace('<svg ','<svg preserveAspectRatio="none" ');
  $('#sky').innerHTML=times(65,i=>{
    const x=(i*63.71+8)%100,y=(i*37.41+13)%83;
    if(y<13||Math.abs(x-50)<(innerWidth<760?44:32))return '';
    return '<i style="left:'+x+'%;top:'+y+'%;width:'+(i%3?7:23)+'px;animation-delay:-'+(i*.3)+'s">'+svg(i%3?dot(10,10,6,milk):shine(10,10,10,milk),20,20)+'</i>';
  })+[[19,26,48,gold],[15,32,24,milk],[80,42,52,milk],[84,36,22,gold]].map(([x,y,w,c])=>
    '<i class="glint" style="left:'+x+'%;top:'+y+'%;width:'+w+'px">'+svg(shine(10,10,10,c),20,20)+'</i>').join('');
}
const params=new URLSearchParams(location.search);
const world=demo && (params.get('hero')==='world' ||
  !['hero','layout','scene','palette','bg'].some(key=>params.has(key)));
const scenery=demo&&!world?decorateHero():null;
let santa;
if(demo){
  $('#how').after($('#library'));
  $('#live').append($('#instrument'));
  $('#levels').append($('#player'));
  const design=$('header').dataset.design;
  if(design){
    $('#try').href='#install';
    $('#try').innerHTML='Get the skill <span>↓</span>';
  }else $('#try').remove();
  const layout=$('header').dataset.layout;
  const title=$('.headline h1');
  $('.headline p').textContent={
    village:'Turn a screenshot into a working Christmas app with one AI skill.',
    paper:'Turn a screenshot into an interactive Christmas app.',
    stack:'An AI skill that turns screenshots into interactive Christmas designs.',
    split:'Give your AI agent a screenshot. Get a working Christmas version.',
    arch:'Add Christmas art and motion to your app with Claude or ChatGPT.'
  }[layout];
  title.innerHTML='<span>Everything</span> <em>Christmas</em>';
  if(layout==='arch'){
    title.setAttribute('aria-label','Everything Christmas');
    title.innerHTML='<svg viewBox="0 0 760 158" aria-hidden="true">'+
      '<defs><path id="title-arc" d="M5 180 Q380 -30 755 180"/></defs>'+
      '<text text-anchor="middle"><textPath href="#title-arc" startOffset="50%">Everything <tspan>Christmas</tspan></textPath></text></svg>';
  }
  const nav=$('nav');
  const toggle=document.createElement('button');
  toggle.className='nav-toggle';
  toggle.setAttribute('aria-label','Navigation');
  toggle.setAttribute('aria-expanded','false');
  toggle.setAttribute('aria-controls','sections');
  toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8h18M3 16h18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  const links=document.createElement('div');
  links.id='sections';
  links.append(...nav.querySelectorAll('a:not(.mark)'));
  links.children[0].textContent='Widgets';
  links.children[0].href='#widgets';
  const browse=document.createElement('a');
  browse.textContent='Illustrations';
  browse.href='#library';
  links.lastElementChild.before(browse);
  links.hidden=true;
  nav.append(toggle,links);
  if(world){
    $('header').classList.add('world');
    title.textContent='Everything Christmas';
    $('.mark').append(title);
    $('#motion').before(links.lastElementChild.cloneNode(true));
    $('.intro').remove();
  }
  function menu(open){
    toggle.setAttribute('aria-expanded',String(open));
    links.hidden=!open;
    if(open)toggle.focus({preventScroll:true});
  }
  toggle.onclick=()=>menu(links.hidden);
  document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)});
  nav.onfocusout=e=>{if(!nav.contains(e.relatedTarget))menu(false)};
  nav.onkeydown=e=>{if(e.key==='Escape'){menu(false);toggle.focus()}};
}
else valley();

function mount(el,key){
  motion.get(el)?.destroy();
  el.innerHTML=O.catalog.draw(key);
  motion.set(el,O.performance.mount(el,key));
}
const cover=$('#cover');
const musicalNote='<svg class="music" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" d="M26 19L87 8V69a14 11 0 1 1-9-10V29L35 37V79a14 11 0 1 1-9-10Z"/></svg>';
function choices(selector,update){
  const buttons=[...$(selector).children];
  buttons.forEach((b,i)=>b.onclick=()=>{
    buttons.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));
    update(i);
  });
}
function stylePlayer(i){
  $('#player').dataset.level=i;
  if(i===0){motion.get(cover)?.destroy();motion.delete(cover);cover.innerHTML=musicalNote}
  else mount(cover,i===1?'chime':'bear');
  if(!paused){
    cover.animate([{opacity:.25,transform:'scale(.55) rotate(-10deg)'},{transform:'scale(1.07) rotate(3deg)',offset:.66},{}],{duration:470,easing:'ease-out'});
    motion.get(cover)?.play();
  }
}
if(!demo)choices('#styles',stylePlayer);
// A robin climbs a candy-cane ladder with a letter. The other nine pieces use
// the score that ships with each illustration in the Optical library.
function mountLadder(button){
  const rails=[0,50].map(x=>rect(x-5,0,10,134,O.fill('mint'),5)+rect(x-5,120,10,14,blue,3)).join('');
  const ladder=times(6,i=>rect(0,12+i*20,50,7,blue,3))+rails+O.sprig(50,9,.66,12);
  const envelope=at(rect(0,0,32,23,milk,2)+line('M0 2L16 14L32 2',red,1.5)+dot(16,13,4,red),21,-15,1,14);
  const courier=O.anim(at(O.bird(0,red,brown,navy),0,0,.5)+envelope,'courier');
  button.innerHTML=svg(at(ladder,83,5,1,16)+
    O.stars(milk,[[32,32,9],[145,75,13],[153,122,7]])+shine(57,62,9,blue)+
    at(courier,86,96),200,150);
  const robin=button.querySelector('.eco-courier'),wing=button.querySelector('.eco-wing');
  function seek(t){
    const beat=t*6,step=Math.floor(beat),phase=beat-step;
    const rise=step<3?1:-1;
    const height=(step<3?step:6-step)+rise*(1-Math.cos(Math.PI*phase))/2;
    const hop=Math.sin(Math.PI*phase);
    robin.setAttribute('transform','translate('+(5.5*height)+' '+(-19.2*height-12*hop)+') rotate('+rise*hop*7+')');
    wing.setAttribute('transform','rotate('+(hop*33)+' -10 -2)');
  }
  return {duration:3100,seek,stop:()=>seek(0)};
}

function loopLibrary(){
  const clips=[...shelf.children].map((button,i)=>{
    const rig=motion.get(button);
    const clip={rig,phase:i*.39%1,period:rig.duration+260+i%3*130,visible:false};
    const replay=()=>{
      if(paused)return;
      clip.phase=0;
      rig.seek(0);
    };
    button.onpointerenter=button.onfocus=button.onclick=replay;
    return clip;
  });
  let raf=0,last=0;
  function tick(now){
    if(!last)last=now;
    if(now-last>=1000/32){
      const dt=Math.min(now-last,80);
      for(const clip of clips){
        if(!clip.visible)continue;
        clip.phase=(clip.phase+dt/clip.period)%1;
        clip.rig.seek(Math.min(1,clip.phase*clip.period/clip.rig.duration));
      }
      last=now;
    }
    raf=requestAnimationFrame(tick);
  }
  function sync(){
    const running=!paused&&!document.hidden&&clips.some(c=>c.visible);
    if(running&&!raf)raf=requestAnimationFrame(tick);
    if(!running){cancelAnimationFrame(raf);raf=last=0}
  }
  const items=[...shelf.children];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries)clips[items.indexOf(entry.target)].visible=entry.isIntersecting;
    sync();
  });
  items.forEach(item=>observer.observe(item));
  document.addEventListener('visibilitychange',sync);
  return sync;
}

const shelf=$('#shelf');
const selection=demo
  ?[['santa'],['accordion'],['trumpet'],['reindeerTeam'],['jukebox'],
    ['ladder'],['typewriter'],['chimney'],['phone'],['santaSack']]
  :[['hare',blue],['santa',pink],['reindeerTeam','#bacbff'],['gingerbread','#ffbad8'],['hound','#ffe460']];
if(demo){
  const heading=$('#library h2');
  heading.innerHTML='A beautiful library <br>of <em>illustrations</em>';
  $('#library p').remove();
  heading.parentElement.append($('#library .cta'));
}else $('#count').textContent=O.catalog.items.length;
for(const [key,color] of selection){
  const b=document.createElement('button');
  b.setAttribute('aria-label','Animate '+(key==='ladder'?'Ladder':O.catalog.items.find(a=>a.key===key).label));
  if(color)b.style.background=color;
  shelf.append(b);
  if(key==='ladder')motion.set(b,mountLadder(b));
  else mount(b,key);
  if(demo)continue;
  b.onpointerenter=b.onfocus=()=>{if(!paused)motion.get(b).play()};
  b.onclick=()=>motion.get(b).play(1,true);
}
// The app buttons and the illustrated gifts select the same setup instructions.
const installSection=$('#install');
const presents=$('#presents');
if(demo){
  const open=new URLSearchParams(location.search).get('gifts')==='open';
  installSection.dataset.gifts=open?'open':'wrapped';
  const ribbon=(color,fold)=>`
    <path fill="${color}" d="M-4 1C-19-61-90-49-57-15Q-42 1-4 1M4 1C19-61 90-49 57-15Q42 1 4 1"/>
    <path fill="${fold}" d="M-5-3Q-58-47-58-25Q-56-9-5-3M5-3Q58-47 58-25Q56-9 5-3"/>
    <path fill="${color}" d="M-8-6Q-19 6-54 8L-40 17L-41 31Q-9 16 0 0Q12 24 50 27L42 15L54 3Q24 6 7-9Z"/>
    <rect x="-13" y="-15" width="26" height="20" rx="7" fill="${fold}"/>
    <rect x="-11" y="-15" width="22" height="17" rx="6" fill="${color}"/>`;
  const packages=[['Claude','#193ada','#11166b'],['ChatGPT','#ffe733','#e89c09']];
  packages.forEach(([name,color,fold],i)=>{
    const id='paper-'+i;
    const pattern=i
      ? '<pattern id="'+id+'" width="38" height="38" patternUnits="userSpaceOnUse"><rect width="38" height="38" fill="#21e5a4"/><path fill="#006048" d="M0 0h19v19H0ZM19 19h19v19H19Z"/></pattern>'
      : '<pattern id="'+id+'" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><rect width="30" height="30" fill="#ffb9da"/><rect width="15" height="30" fill="#fff9ed"/></pattern>';
    const button=document.createElement('button');
    button.className='gift';
    button.setAttribute('aria-label',$('#agents').children[i].textContent+' setup');
    button.setAttribute('aria-pressed',String(!i));
    button.setAttribute('aria-controls','agent-guide');
    button.innerHTML=`<span class="parcel">
      <svg viewBox="0 0 200 220" aria-hidden="true">
        <defs>${pattern}</defs>
        <g transform="translate(100 0)">
          <rect x="-80" y="87" width="160" height="120" fill="url(#${id})"/>
          <path fill="${color}" d="M-15 87h30v120h-30zM-80 140H80v28H-80Z"/>
          <path d="M-80 87H80v11H-80Z" fill="#2c103f" opacity=".2"/>
          <g class="gift-lid">
            <rect x="-87" y="53" width="174" height="36" rx="3" fill="url(#${id})"/>
            <path fill="${color}" d="M-15 53h30v36h-30z"/>
            <g transform="translate(0 53)">${ribbon(color,fold)}</g>
          </g>
        </g>
      </svg>
      <img src="${name.toLowerCase()}-app.png" width="256" height="256" alt="" draggable="false" decoding="async">
    </span>`;
    button.onclick=()=>$('#agents').children[i].click();
    presents.append(button);
  });
  presents.hidden=false;
  const sparks=document.createElement('div');
  sparks.className='gift-stars';
  sparks.setAttribute('aria-hidden','true');
  const points=[[8,40,34],[17,77,24],[19,15,22],[80,13,19],[85,31,38],[90,66,24],[77,84,18],[21,27,13],[9,69,12],[91,28,15],[18,17,42],[84,81,14],[13,72,19],[82,54,13],[23,30,13],[76,26,22]];
  sparks.innerHTML=points.map(([x,y,w],i)=>
    '<i style="left:'+x+'%;top:'+y+'%;width:'+w+'px;animation-delay:-'+i*.43+'s">'+
    svg(shine(10,10,10,i%3?milk:gold),20,20)+'</i>').join('');
  installSection.append(sparks);

  // Each side meets the same snow line so the center stays clear at any width.
  const village=document.createElement('div');
  village.className='snowbank';
  village.setAttribute('aria-hidden','true');
  const ice='#a9daff';
  const hill=path('M0 120C165 91 223 210 460 212V240H0Z',ice);
  const snowline=path('M0 151C164 132 227 212 460 212V240H0Z',snow);
  const left=hill+fir(114,144,.76,green)+house(163,170,1.04,pink,blue)
    +fir(270,195,.62,pine)+snowline+fir(44,185,1.3,pine)+fir(103,205,.68,green)
    +house(134,212,.82,blue,pine)+fir(315,222,.39,green)
    +path('M0 209Q90 183 203 218T352 240H0Z',ice)
    +shine(156,49,10,gold)+shine(296,114,8,milk);
  const right=group(hill+fir(144,147,.68,green)+snowline+fir(39,171,.95,green)
    +fir(99,191,1.24,pine)+path('M0 188Q99 169 203 240H0Z',ice),'translate(460 0) scale(-1 1)')
    +shine(246,62,12,gold)+shine(89,147,8,milk)
    +times(3,i=>at(dot(0,0,3.4,blue)+dot(-4,-5,1.9,blue)+dot(1,-6,1.9,blue),317+i*22,221-i*7,1,-28));
  village.innerHTML=svg(left,460,240)+'<div>'+svg(right,460,240)+'<div class="snow-pup">'+O.catalog.draw('hound')+'</div></div>';
  installSection.append(village);
  const pup=village.querySelector('.snow-pup');
  motion.set(pup,O.performance.mount(pup,'hound'));
}
$('.trimmings').innerHTML=O.catalog.draw('ornaments')+O.catalog.draw('ornaments');
$('.trimmings').querySelectorAll('svg').forEach(el=>motion.set(el,O.performance.mount(el,'ornaments')));

const icon = d=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+path(d,'currentColor')+'</svg>';
const pauseIcon=icon('M5 3H10V21H5ZM14 3H19V21H14Z'),playIcon=icon('M5 2L22 12L5 22Z');
const frame=$('.phone iframe');
const carousel=document.createElement('iframe');
if(demo){
  carousel.title='Widgets that turn festive in the center';
  carousel.loading='lazy';
  carousel.src='index.html?layout=carousel';
  $('#widgets').append(carousel);
  $('#widgets').hidden=false;
}
function sendMotion(el){
  el.contentWindow?.postMessage({type:'ec-motion',paused},location.protocol==='file:'?'*':location.origin);
}
let paused=reduced.matches;
const syncLibrary=demo?loopLibrary():()=>{};
function setMotion(value){
  paused=value;
  syncLibrary();
  scenery?.sync();
  santa?.setPaused(paused);
  document.documentElement.classList.toggle('paused',paused);
  $('#motion').innerHTML=paused?playIcon:pauseIcon;
  $('#motion').setAttribute('aria-label',paused?'Resume motion':'Pause motion');
  if(paused){
    motion.forEach(h=>h.stop());
    document.querySelectorAll('.style-rail b > *').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
  }
  sendMotion(frame);
  if(demo){
    sendMotion(carousel);
    const hero=$('.hero-excerpt iframe');
    if(hero)sendMotion(hero);
  }
}
frame.onload=()=>sendMotion(frame);
if(demo)carousel.onload=()=>sendMotion(carousel);
$('#motion').onclick=()=>setMotion(!paused);
reduced.onchange=()=>setMotion(reduced.matches);
setMotion(paused);
if(!demo)stylePlayer(2);
$('#install').onpointerenter=()=>{
  if(!paused) $('.trimmings').querySelectorAll('svg').forEach(el=>motion.get(el).play());
};
$('#player').onpointerenter=()=>{if(!paused)motion.get(cover)?.play()};
let tick=0;
setInterval(()=>{
  if(paused||document.hidden)return;
  const visible=[...motion.keys()].filter(el=>{
    if((demo&&el.parentElement===shelf)||el.closest("[hidden]"))return false;
    const r=el.getBoundingClientRect();
    return r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0;
  });
  if(!visible.length)return;
  const i=tick++%visible.length;
  motion.get(visible[i]).play();
  if(demo&&visible.length>=6)motion.get(visible[(i+Math.floor(visible.length/2))%visible.length]).play(.85);
},2350);

// Synthesize the melody only on a play gesture. Seeking never resets the style.
const tune='EEE-EEE-EGCDE---FFFFFEEEEDEDG---EEE-EEE-EGCDE---FFFFFEEEGGFDC---';
const beat=.245, length=tune.length*beat, progress=$('input'), play=$('#play');
let audio, bus, started=0, position=0, raf=0;
// Fade out the previous notes when playback is interrupted.
function silence(){
  if(!bus)return;
  const previous=bus;
  previous.gain.setTargetAtTime(0,audio.currentTime,.008);
  setTimeout(()=>previous.disconnect(),70);
  bus=null;
}
$('#back').innerHTML=$('#forward').innerHTML=icon('M3 4H6V20H3ZM21 3L7 12L21 21Z');
play.innerHTML=playIcon;
function schedule(){
  silence();
  bus=audio.createGain();
  bus.connect(audio.destination);
  started=audio.currentTime-position;
  [...tune].forEach((note,i)=>{
    if(note==='-'||i*beat<position)return;
    const time=started+i*beat;
    const freq={C:523.25,D:587.33,E:659.25,F:698.46,G:783.99}[note];
    for(const [ratio,volume] of [[1,.135],[2,.032],[3.01,.009]]){
      const tone=audio.createOscillator(),gain=audio.createGain();
      tone.frequency.value=freq*ratio;
      gain.gain.setValueAtTime(0,time);
      gain.gain.linearRampToValueAtTime(volume,time+.01);
      gain.gain.exponentialRampToValueAtTime(.00001,time+.8);
      tone.connect(gain).connect(bus);tone.start(time);tone.stop(time+.81);
    }
  });
}
function stop(){
  cancelAnimationFrame(raf);raf=0;silence();
  play.innerHTML=playIcon;play.setAttribute('aria-label','Play Jingle Bells');
}
function update(){
  position=audio.currentTime-started;
  if(position>=length){stop();position=0}
  else raf=requestAnimationFrame(update);
  progress.value=position*100/length;
}
play.onclick=()=>{
  if(raf)return stop();
  audio??=new AudioContext();
  audio.resume();if(position>=length-beat)position=0;
  schedule();update();
  play.innerHTML=pauseIcon;play.setAttribute('aria-label','Pause Jingle Bells');
  if(!paused)motion.get(cover)?.play();
};
function seek(t){
  position=Math.max(0,Math.min(t,length-.01));
  progress.value=position*100/length;
  if(raf)schedule();
}
progress.oninput=()=>seek(progress.value*length/100);
$('#back').onclick=()=>seek(position-5);
$('#forward').onclick=()=>seek(position+5);
window.addEventListener('pagehide',stop);

// Native range for touch and keyboard. The thumb follows the finger, then
// settles on the closest of the three actual app renderings on release.
function styleRange(host,initial,onLevel,onIntent=()=>{}){
  const names=['Original','Medium','Festive'];
  host.className='style-range';
  host.removeAttribute('role');
  host.removeAttribute('aria-label');
  const candy=host.id==='styles'&&$('header').matches('[data-palette],[data-edition]')?'var(--candy)':red;
  const glass=svg(at(eye+dot(0,0,53,milk)+O.anim(O.globe(candy,milk,3),'swirl'),56,56),112,112);
  host.innerHTML='<div class="style-bar"><div class="style-rail" aria-hidden="true">'+
    '<i></i><b>'+glass+'<span>'+svg(times(5,i=>at(shine(0,-35,i%2?6:8,i%2?pink:gold),50,50,1,i*72)),100,100)+'</span></b></div>'+
    '<input type="range" aria-label="Christmas level" min="0" max="100" step="1"></div>'+
    '<div class="style-labels" aria-hidden="true">'+names.map(n=>'<span>'+n+'</span>').join('')+'</div>';
  const input=host.querySelector('input');
  if(host.id==='styles'){
    const vertical=$('header').dataset.layout==='arch';
    if(vertical)input.setAttribute('aria-orientation','vertical');
    // The three printed stops and the ornament share the same native range.
    const rail=host.querySelector('.style-rail');
    rail.insertAdjacentHTML('beforeend','<u></u><u></u><u></u>');
  }
  let level=initial,displayed=level*50,travel=0;
  function paint(value){
    displayed=value;
    host.style.setProperty('--fill',value+'%');
    host.style.setProperty('--wind',(value*2.4)+'deg');
    if(host.id==='styles')scenery.paint(value);
  }
  function position(value,duration=0){
    cancelAnimationFrame(travel);
    input.value=value;
    input.setAttribute('aria-valuetext',names[level]);
    host.dataset.level=level;
    const start=performance.now(),from=displayed;
    if(paused||reduced.matches||!duration||from===value){paint(value);return}
    function tick(now){
      const t=Math.min(1,Math.max(0,(now-start)/duration));
      paint(paused?value:from+(value-from)*t*t*(3-2*t));
      if(!paused&&t<1)travel=requestAnimationFrame(tick);
    }
    travel=requestAnimationFrame(tick);
  }
  function choose(next){
    if(next===level)return;
    const sign=Math.sign(next-level);
    level=next;
    if(!paused&&!reduced.matches){
      const charm=host.querySelector('b > svg'),glints=host.querySelector('b span');
      for(const node of [charm,glints])node.getAnimations().forEach(anim=>anim.cancel());
      charm.animate([0,-19,11,-5,2,0].map(angle=>({rotate:angle*sign+'deg'})),{
        duration:760,easing:'ease-out'});
      glints.animate([{opacity:0,scale:.55},{opacity:1,scale:1,offset:.34},{opacity:0,scale:1.36}],
        {duration:510,delay:host.classList.contains('dragging')?0:190});
    }
    onLevel(level);
  }
  function settle(){
    host.classList.remove('dragging');
    position(level*50,host.matches(':focus-within')?340:580);
  }
  input.onpointerdown=()=>{onIntent();cancelAnimationFrame(travel);host.classList.add('dragging')};
  input.oninput=()=>{
    onIntent();
    const value=input.valueAsNumber;
    choose(Math.round(value/50));
    position(value);
  };
  input.onchange=input.onblur=input.onpointercancel=input.onpointerup=settle;
  input.onkeydown=e=>{
    const keys={ArrowLeft:level-1,ArrowDown:level-1,ArrowRight:level+1,ArrowUp:level+1,
      Home:0,End:2,PageDown:level-1,PageUp:level+1};
    if(!Object.hasOwn(keys,e.key))return;
    e.preventDefault();
    onIntent();
    choose(Math.max(0,Math.min(2,keys[e.key])));
    settle();
  };
  settle();
  return next=>{choose(next);settle()};
}

function setArrows(el){
  el.querySelectorAll('button').forEach((button,i)=>{
    button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" d="'+(i?'M5 12H19M13 6L19 12L13 18':'M19 12H5M11 6L5 12L11 18')+'"/></svg>';
  });
}

// Hero excerpts use the same live components as the full-screen examples below.
function heroApps(){
  const instrument=$('#instrument');
  const names=['Wealthfront','Headspace','Todoist'];
  const picker=document.createElement('div');
  picker.className='hero-picker';
  picker.innerHTML='<button aria-label="Previous example">←</button><strong>Wealthfront</strong><button aria-label="Next example">→</button>';
  const deck=document.createElement('div');
  deck.className='hero-excerpt';
  const preview=document.createElement('iframe');
  preview.title='Wealthfront interactive chart';
  preview.src='../examples/apps/index.html?app=wealthfront&embed&excerpt&animate#original';
  deck.append(preview);
  instrument.prepend(picker,deck);
  const styles=$('#styles');
  setArrows(picker);
  picker.querySelector('strong').setAttribute('aria-live','polite');
  let app=0,level=0,ready=false,visible=false,manual=false,deadline=0;
  const origin=location.protocol==='file:'?'*':location.origin;
  function update(){
    const name=names[app];
    instrument.dataset.sample=name.toLowerCase();
    picker.querySelector('strong').textContent=name;
    preview.title=name+' interactive example';
    if(ready)preview.contentWindow.postMessage({type:'ec-excerpt',app:name.toLowerCase(),level},origin);
  }
  function move(direction){
    app=(app+direction+names.length)%names.length;
    update();
    if(!paused)deck.animate([
      {opacity:.55,transform:'translateX('+direction*21+'px) scale(.95)'},
      {opacity:1,transform:'none'}
    ],{duration:370,easing:'cubic-bezier(.22,.8,.24,1)'});
  }
  function takeControl(){manual=true}
  instrument.addEventListener('pointerdown',takeControl);
  instrument.addEventListener('keydown',takeControl);
  window.addEventListener('message',e=>{
    if(e.source===preview.contentWindow&&e.origin===location.origin&&e.data?.type==='ec-interaction')takeControl();
  });
  picker.firstElementChild.onclick=()=>{takeControl();move(-1)};
  picker.lastElementChild.onclick=()=>{takeControl();move(1)};
  const setLevel=styleRange(styles,level,next=>{level=next;update()},takeControl);
  new ResizeObserver(([entry])=>{
    preview.style.setProperty('--scale',entry.contentRect.width/393);
  }).observe(deck);
  function schedule(){deadline=performance.now()+(level===2?5100:2100)}
  new IntersectionObserver(([entry])=>{
    visible=entry.intersectionRatio>=.6;
    schedule();
  },{threshold:.6}).observe(deck);
  preview.onload=()=>{ready=true;sendMotion(preview);update();schedule()};
  update();
  // Show the progression once. Leave manual choices and any app interactions alone.
  const timer=setInterval(()=>{
    if(manual){clearInterval(timer);return}
    if(!visible||!ready||document.hidden||paused||instrument.matches(':focus-within')||styles.matches(':focus-within')){schedule();return}
    if(performance.now()<deadline)return;
    if(level<2)setLevel(level+1);else move(1);
    schedule();
  },160);
}
if(demo){
  $('#levels').remove();
  if(world)santa=mountSantaWorld($('header'),paused);
  else heroApps();
}

const apps=['Wealthfront','Headspace','Todoist','Amazon'];
let current=0,phoneLevel=0;
function updatePhone(){
  frame.contentWindow?.postMessage({
    type:'ec-excerpt',app:apps[current].toLowerCase(),level:phoneLevel
  },location.protocol==='file:'?'*':location.origin);
}
if(demo){
  setArrows($('.picker'));
  const range=document.createElement('div');
  $('#example').append(range);
  styleRange(range,phoneLevel,next=>{phoneLevel=next;updatePhone()});
  frame.onload=()=>{sendMotion(frame);updatePhone()};
}
frame.src=frame.dataset.src+(demo?'&comparison':'');
function describe(){
  const name=apps[current];
  $('.picker strong').textContent=name;
  frame.title='Interactive '+name+' example';
}
describe();
$('.picker').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{
  current=(current+(i?1:-1)+apps.length)%apps.length;
  describe();
  if(demo){updatePhone();return}
  const key=apps[current].toLowerCase();
  const menu=frame.contentDocument?.querySelector('select');
  if(menu){menu.value=key;menu.dispatchEvent(new Event('change'))}
  else frame.src='../examples/apps/index.html?app='+key+'&embed&animate';
});
new ResizeObserver(([entry])=>{
  const {width,height}=entry.contentRect;
  frame.style.setProperty('--zoom',Math.min(width/440,height/(demo?890:996)));
}).observe(frame.parentNode);
const command=$('#skill-command'),copyCommand=$('#copy-command');
const copyStatus=copyCommand.querySelector('[role=status]');
let commandTimer;
function resetCommand(){
  clearTimeout(commandTimer);
  copyStatus.textContent='';
  delete copyCommand.dataset.copied;
}
copyCommand.onclick=async()=>{
  const text=command.textContent;
  resetCommand();
  let copied=false;
  try{
    await navigator.clipboard.writeText(text);
    copied=true;
  }catch{
    if(command.textContent!==text)return;
    const selection=window.getSelection();
    selection.selectAllChildren(command);
    try{copied=document.execCommand('copy')}catch{}
    if(copied)selection.removeAllRanges();
  }
  if(command.textContent!==text)return;
  copyCommand.dataset.copied=String(copied);
  copyStatus.textContent=copied?'Copied':'Select and copy';
  commandTimer=setTimeout(resetCommand,2100);
};
const togglePrompt=$('#see-prompt');
function showPrompt(setup){
  resetCommand();
  const agent=$('#agents [aria-pressed=true]');
  const archive=new URL($('#install a[download]').href);
  // A hosted agent cannot fetch a ZIP from the visitor's own computer.
  const source=archive.protocol==='https:'?archive.href:'https://tantanlikesyou.github.io/everything-christmas/everything-christmas.zip';
  const cli=agent.dataset.cli;
  const setupLabel=cli?'Install command':'Setup prompt';
  if(setup && cli){
    // Allow a line break after the owner without changing the copied command.
    command.replaceChildren('npx skills add tantanlikesyou/',document.createElement('wbr'),'everything-christmas -a '+cli);
  }else{
    command.textContent=setup
      ? 'Help me install Everything Christmas in '+agent.textContent+' from '+source
      : agent.dataset.prompt;
  }
  command.classList.toggle('setup',setup);
  togglePrompt.textContent=setup?'Skill prompt':setupLabel;
  copyCommand.title=setup?'Copy '+setupLabel.toLowerCase():'Copy skill prompt';
  copyCommand.setAttribute('aria-label',copyCommand.title);
  if(cli)$('#agent-guide p:not([hidden])').textContent=setup
    ? 'Run in your project folder to install for '+agent.textContent+'.'
    : 'Attach a screenshot in '+agent.textContent+' and use this prompt.';
}
togglePrompt.onclick=()=>showPrompt(!command.classList.contains('setup'));
function selectAgent(i){
  const agent=$('#agents').children[i];
  [...presents.children].forEach((button,j)=>button.setAttribute('aria-pressed',String(i===j)));
  [...$('.guide').children].forEach((p,j)=>p.hidden=j!==i);
  showPrompt(Boolean(agent.dataset.cli));
  $('.help').href=agent.dataset.guide;
  $('.help').textContent=agent.textContent+' setup guide ↗';
}
choices('#agents',selectAgent);
selectAgent(0);

// Measure only the stationary sections. A section rests at zero while it fills the screen.
if(demo){
  const sections=[$('header'),$('#widgets'),$('#how'),$('#library'),$('#install')];
  // Wheel deltas vary from a few pixels to several viewports. Keep inertial
  // events in the same gesture, including when a demo passes under the pointer.
  let lastWheel=0, lastStep=-Infinity, direction=0, travel=0, stepped=false;
  function stepSection(e){
    if(paused||reduced.matches||!e.cancelable||e.defaultPrevented||e.ctrlKey||e.metaKey||e.shiftKey||
       Math.abs(e.deltaY)<=Math.abs(e.deltaX)||getComputedStyle(document.documentElement).scrollSnapType==='none')return;
    const sign=Math.sign(e.deltaY);
    for(let el=e.target;el?.parentElement;el=el.parentElement){
      if(el.scrollHeight<=el.clientHeight||!/(auto|scroll)/.test(e.view.getComputedStyle(el).overflowY))continue;
      if(sign>0?el.scrollTop+el.clientHeight<el.scrollHeight-1:el.scrollTop>1)return;
    }
    const now=performance.now();
    if(now-lastWheel>170||direction!==sign){
      stepped=false;
      travel=0;
    }
    lastWheel=now;
    if(stepped||(direction===sign&&now-lastStep<570)){
      e.preventDefault();
      return;
    }
    direction=sign;
    const bounds=sections.map(section=>section.getBoundingClientRect());
    const index=bounds.findIndex(r=>r.top<=innerHeight/2&&r.bottom>innerHeight/2);
    if(index<0)return;
    // Allow normal reading inside any section taller than the screen.
    if(sign>0?bounds[index].bottom>innerHeight+2:bounds[index].top<-2)return;
    const next=bounds[index+sign];
    if(!next)return;
    e.preventDefault();
    travel+=Math.abs(e.deltaY)*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1);
    if(travel<28)return;
    stepped=true;
    lastStep=now;
    window.scrollBy({top:sign>0?next.top:next.bottom-innerHeight,behavior:'smooth'});
  }
  window.addEventListener('wheel',stepSection,{passive:false});
  for(const demoFrame of document.querySelectorAll('iframe')){
    const connect=()=>demoFrame.contentDocument?.addEventListener('wheel',stepSection,{passive:false});
    demoFrame.addEventListener('load',connect);
    connect();
  }

  let pending=false;
  function paintDepth(){
    pending=false;
    if(paused||reduced.matches)return;
    const height=innerHeight;
    const range=Math.min(height,innerWidth*.72,1080);
    const rects=sections.map(section=>section.getBoundingClientRect());
    rects.forEach(({top,bottom},i)=>{
      if(top>=height||bottom<=0)return;
      const progress=(Math.max(0,height-bottom)-Math.max(0,top))/height;
      const style=sections[i].style;
      style.setProperty('--drift',(progress*range).toFixed(2)+'px');
      style.setProperty('--arc',(progress*18).toFixed(2)+'deg');
      style.setProperty('--distance',Math.abs(progress).toFixed(4));
    });
  }
  function scheduleDepth(){
    if(pending||paused||reduced.matches)return;
    pending=true;
    requestAnimationFrame(paintDepth);
  }
  window.addEventListener('scroll',scheduleDepth,{passive:true});
  window.addEventListener('resize',scheduleDepth);
  window.addEventListener('pageshow',scheduleDepth);
  const sizes=new ResizeObserver(scheduleDepth);
  sections.forEach(section=>sizes.observe(section));
  new MutationObserver(scheduleDepth).observe(document.documentElement,{attributeFilter:['class']});
  paintDepth();
}
})();

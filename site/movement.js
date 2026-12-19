// Movements are local to each illustration. Only the art moves, never the pointer target.
const Movement=(()=>{

 const active=new WeakMap();
 const all=(root,query)=>Array.from(root.querySelectorAll(query));
 const each=(root,query,fn)=>all(root,query).forEach(fn);
 const ease='cubic-bezier(.22,.74,.3,1)';
 function play(node,frames,ms,origin='0px 0px',delay=0,easing=ease){
  if(!node||reduced.matches)return;
  active.get(node)?.cancel();
  node.style.transformOrigin=origin;
  const a=node.animate(frames,{duration:ms,delay,easing,fill:'backwards'});
  active.set(node,a);return a;
 }
 function rotate(node,angles,time,pivot='0px 0px',delay=0){
  play(node,angles.map(angle=>({transform:'rotate('+angle+'deg)'})),time,pivot,delay,'ease-in-out')
 }
 function pop(node,scale=1.2,delay=0){
  if(!node)return;
  node.style.transformBox='fill-box';
  play(node,[{scale:'.76'},{scale:String(scale),offset:.43},{scale:'1'}],445,'center',delay);
 }
 // Damped physical pendulum. Sample the curve so the joint coasts through the vertical.
 function swing(node,amp,duration,delay=0){
  if(reduced.matches)return;
  const from=new DOMMatrix(getComputedStyle(node).transform);
  const angle=Math.atan2(from.b,from.a)*180/Math.PI;
  const frames=Array.from({length:81},(_,j)=>{
   const t=j/80,w=t*5.5*Math.PI;
   const degrees=(angle*Math.cos(w)+amp*Math.sin(w))*Math.exp(-3.42*t)*(1-t*t);
   return {transform:'rotate('+degrees+'deg)'};
  });
  play(node,frames,duration,'0 0',delay,'linear')
 }
 function wind(root,dir=1){
  each(root,'.suspended',(node,i)=>swing(node,(i%2?1:-1)*dir*(root.matches('header')?16:[24,16,14][i]),1660+145*(i%3),i*35))
 }
 function temporary(root,body){
  const svg=root.querySelector('svg.imprint');
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.setAttribute('class','transient');g.innerHTML=body;
  svg.append(g);setTimeout(()=>g.remove(),2050);return g
 }
 function embers(root,x,y,amount=14){
  const g=temporary(root,Array.from({length:amount},(_,i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(1.2+i%3*.65)+'" fill="'+['#ffffd5','#ffd447','#ff8a43'][i%3]+'"/>').join(''));
  each(g,'circle',(c,i)=>{
   const theta=i*2.4,d=25+22*Math.sin(i*11)**2;
   const X=Math.cos(theta)*d,Y=Math.max(62-y,Math.sin(theta)*d-9);
   play(c,[{translate:'0 0',opacity:1},{translate:X*.88+'px '+Y*.85+'px',opacity:1,offset:.38},{translate:X+'px '+(Y+16)+'px',opacity:0}],480+i%5*52,'0 0',i%4*15,'cubic-bezier(.14,.5,.27,1)').onfinish=()=>c.remove()
  })
 }
 function smoke(root,x,y){
  const g=temporary(root,'<path d="M0 0C15 -19 -24 -18 -5 -38S-5 -54 -10 -62" fill="none" stroke="#fff9f2" stroke-width="2.3" stroke-linecap="round" pathLength="100"/>');
  g.setAttribute('transform','translate('+x+' '+y+')');
  play(g.firstChild,[{strokeDasharray:'0 100',strokeDashoffset:0,opacity:.9},{strokeDasharray:'46 100',strokeDashoffset:-12,opacity:.75},{strokeDasharray:'10 100',strokeDashoffset:-88,opacity:0}],800,'0 0',0,'linear').onfinish=()=>g.remove()
 }
 function light(root,i,last){
  const y=d=>163-[52,95,73,125,64,108,81][d]/2;
  const d=(i+3)%7,x=25+25*d;
  if(last!=null&&last!==d)smoke(root,25+25*last,y(last));
  rotate(all(root,'.splint')[d],[0,-7,3,0],260,'0 '+(163-y(d))+'px');
  play(root.querySelector('.litmatch'),[
   {transform:'scale(.1,.15) rotate(-15deg)'},{transform:'scale(1.45,1.12) rotate(9deg)',offset:.29},
   {transform:'scale(.88,.85) rotate(-6deg)',offset:.56},{transform:'none'}],530,'0 6px',60);
  embers(root,x,y(d)-7,17)
 }
 function snowfall(root,w,dense){
  const count=dense?49:24;
  const group=temporary(root,Array.from({length:count},(_,i)=>'<circle fill="#fff" cx="'+((i*83+13)%w)+'" cy="'+(i%7*15)+'" r="'+(1.5+i%3)+'"/>').join(''));
  each(group,'circle',(n,i)=>play(n,[{opacity:0,translate:'-8px -18px'},{opacity:.95,translate:'8px 15px'},{opacity:1,translate:'-4px 60px'},{opacity:0,translate:'22px 119px'}],1100+i%6*67,'0 0',i%8*52,'linear').onfinish=()=>n.remove())
 }
 function sound(key,i){
  if(key!=='drum'&&key!=='bells')return;
  if(!window.AudioContext)return;
  const ctx=soundContext(),t=ctx.currentTime;
  if(key==='bells'){chime([72,76,79,81,79,76][i],t,ctx.destination,.09);return}
  const osc=ctx.createOscillator(),vol=ctx.createGain();
  osc.type='triangle';osc.frequency.setValueAtTime(i===0?310:370,t);osc.frequency.exponentialRampToValueAtTime(94,t+.088);
  vol.gain.setValueAtTime(.19,t);vol.gain.exponentialRampToValueAtTime(.0001,t+.24);
  osc.connect(vol).connect(ctx.destination);osc.start(t);osc.stop(t+.25)
 }
 function respond(root,key,i=0,prev){
  if(reduced.matches)return;
  const first=q=>root.querySelector(q),many=(q,f)=>each(root,q,f);
  switch(key){
  case 'air':wind(root,i%2?-1:1);break;
  case 'screen':light(root,i,prev);break;
  case 'bells':
   many('.peal',(n,k)=>swing(n,k===i%2?29:-21,1300,k*62));
   many('.clapper',(n,k)=>swing(n,k?-61:61,900,75));break;
  case 'globe':
   rotate(first('.shaker'),[0,-9,8,-5,3,0],460,'0px 44px');
   many('.drift',(n,j)=>{
    const a=j*2.4,r=58*Math.sqrt((j+.7)/32),x=Math.sin(a)*r,y=Math.cos(a)*r;
    const frames=Array.from({length:28},(_,u)=>{
      const t=u/27,b=a+Math.PI*(1-t)*(1-t)*(2+i*.55);
      return {translate:(Math.sin(b)*r-x)+'px '+(Math.cos(b)*r-y)+'px'}
    });
    play(n,[{translate:'0 0'},...frames],1200+i*200+j%5*110,'0 0',j*3,'linear')
   });break;
  case 'drum':
   many('.stick',(n,k)=>rotate(n,k===i%2?[0,57,-17,0]:[0,-24,0],320,'0 34px'));
   rotate(first('.nod'),[0,i%2?6:-6,0],320,'100px 90px');
   play(first('.drumskin'),[{scale:'1 1'},{scale:'1.05 .82'},{scale:'1 1'}],245,'100px 156px',80);break;
  case 'fire':
   many('.sock',(n,j)=>swing(n,j?23:-22,1280));
   if(i===3)smoke(root,99,136);else{pop(first('.blaze'));embers(root,100,122)}break;
  case 'wind':
   rotate(first('.cardinal'),[0,5,-4,0],535,'0 42px');
   rotate(first('.fanwing'),[0,30,-9,18,0],755,'-6px 10px');
   rotate(first('.scarf'),[0,14+i*6,-6,9+i*3,-4,5,0],1260,'-16px -5px');
   many('.windlines',(n)=>play(n,[{translate:'80px 0',opacity:0},{translate:'0 0',opacity:1},{translate:'-70px 0',opacity:0},{translate:'0 0',opacity:1}],1200-i*180));break;
  case 'tree':
   many('.bulb',(n,k)=>play(n,[{transform:'scale(.22)'},{transform:'rotate(125deg) scale(1.53)'},{transform:'rotate(360deg)'}],520,'0 0',k*64));
   rotate(first('.topper'),[0,225,180],780,'0 0',400);break;
  case 'cups':
   {const m=all(root,'.mallow').at(-1);if(m)play(m,[{translate:'8px -63px',rotate:'-32deg'},{translate:'0 2px',offset:.56},{translate:'0 -7px'},{translate:'0 0',rotate:'0deg'}],575,'center');
   rotate(first('.cupbody'),[0,7,-4,0],530,'-4px 46px');break}
  case 'clock':rotate(first('.hours'),[[90,150,-180,120][i],0],600);rotate(first('.minutes'),[0,360],715);break;
  case 'bake':pop(first('.biscuit'),1.08);break;
  case 'activity':many('circle[pathLength]',(n,k)=>play(n,[{strokeDashoffset:'38'},{strokeDashoffset:'0'}],680,'0 0',60*k));break;
  case 'lights':many('.flame',(n,k)=>play(n,[{scale:'.12'},{scale:'1.23'},{scale:'1'}],410,'0 0',85*k));
   if(!lit)[[49,143],[100,118],[144,78]].forEach(([x,y])=>smoke(root,x,y));break;
  case 'calendar':rotate(first('.datewheel'),[0,40,30],510,'100px 112px');pop(first('strong'),1.14);break;
  case 'weather':snowfall(root,200,i===1);break;
  case 'alps':if(scene===2)pop(first('.sunshine'));else snowfall(root,400,scene===1);break;
  case 'sleep':rotate(first('.crescent'),[0,28,-15,7,0],1100);break;
  case 'lock':rotate(first('.leaves'),[0,i?96:-96,i?90:-90],715,'0 0');break;
  case 'kettle':rotate(first('.teapot'),[0,-21,6,0],720,'-30px 30px');break;
  case 'depth':snowfall(root,200,i===2);rotate(first('.snowpal'),[0,18,-6,0],780,'0 39px');break;
  case 'tasks':pop(all(root,'.tick')[i%3]);break;
  case 'sun':play(first('.horizon'),[{translate:'0 '+(i?40:-40)+'px'},{translate:'0 0'}],780);break;
  case 'reading':play(first('.pageleaf'),[{opacity:1,transform:'scaleX(1)'},{opacity:1,transform:'scaleX(-.97)',offset:.86},{opacity:0,transform:'scaleX(-1)'}],610);break;
  case 'budget':many('.present',(n,k)=>play(n,[{translate:'0 0'},{translate:'0 -25px',rotate:k?'9deg':'-9deg'},{translate:'0 0',rotate:'0deg'}],590,'100px 130px',128*k));break;
  case 'advent':rotate(first('.rocker'),[0,16,-11,6,-2,0],1140,'0 62px');break;
  case 'sleigh':play(first('.comet'),[{translate:'0 0'},{translate:'-14px 7px',offset:.23},{translate:'21px -9px',offset:.6},{translate:'0 0'}],1130);break;
  case 'train':{
   const trip=first('.express')?.getAnimations()[0];
   if(trip){trip.currentTime=4950;trip.updatePlaybackRate(3);clearTimeout(root.brake);root.brake=setTimeout(()=>trip.updatePlaybackRate(1),1450)}
   many('.puff',(n,k)=>play(n,[{opacity:0},{opacity:1}],430,'0 0',k*65));break}
  case 'mail':rotate(first('.seal'),[0,380,360],820,'0 7px');break;
  }
 }
 // One gesture per visit. Child controls and the moving carousel share the tile's
 // boundary, so passing between cards never retriggers a whole scene.
 function tileFeedback(head){
  const board=head.closest('.board'),pause=$('ec-pause');
  const hover=matchMedia('(any-hover: hover)');
  const enabled=()=>!reduced.matches && pause.dataset.paused!=='true';
  const reset=[];
  function watch(tile,gesture){
   let inside=false;
   function update(){
    const on=enabled() && (inside || tile.matches(':focus-visible,:has(:focus-visible)'));
    if(on===tile.classList.contains('bc-over'))return;
    tile.classList.toggle('bc-over',on);
    if(on)gesture();
   }
   tile.addEventListener('pointerenter',e=>{
    if(e.pointerType==='touch'||!hover.matches||e.buttons)return;
    inside=true;update();
   });
   function leave(){inside=false;update()}
   tile.addEventListener('pointerleave',leave);
   tile.addEventListener('pointercancel',leave);
   tile.addEventListener('focusin',update);
   tile.addEventListener('focusout',()=>queueMicrotask(update));
   reset.push(leave);
  }
  function stop(){
   if(enabled())return;
   reset.forEach(leave=>leave());
   each(board,'header svg *, .bc-flurry svg, .bc-glints svg, .bc-postmark *, .bc-frames svg.eco-art, #music svg *',node=>active.get(node)?.cancel());
  }
  reduced.addEventListener('change',stop);
  new MutationObserver(stop).observe(pause,{attributeFilter:['data-paused']});
  function shine(root,selector){
   each(root,selector,(node,i)=>{
    node.style.transformBox='fill-box';
    play(node,[{scale:'1',rotate:'0deg'},{scale:'.6',rotate:'15deg'},
     {scale:'1.5',rotate:'65deg'},{scale:'1',rotate:'90deg'}],560,'center',i*48,'ease-in-out')
   });
  }

  watch(head,()=>{
   const horse=head.querySelector('.eco-toy');
   if(horse){
    rotate(horse,[0,16,-8,4,-2,0],1190,'0px 63px');
    rotate(horse.firstElementChild,[0,-21,11,-6,0],810,'48px 9px',85);
    shine(head,'.eco-art > g:nth-child(-n+7) > path');
   }else wind(head);
  });
  const demo=board.querySelector('.ec-demo');
  watch(demo,()=>{
   // Snow blows up from the two banks. Keep the active card and controls clear.
   each(demo,'.bc-flurry > svg',(node,i)=>{
    const x=(i%2?1:-1)*(12+i%4*6),rise=28+i%5*10;
    play(node,[
     {translate:'0 6px',rotate:'0deg',opacity:0},
     {translate:x+'px -'+rise*.7+'px',rotate:'38deg',opacity:1,offset:.38},
     {translate:-x*.5+'px -'+rise+'px',rotate:'83deg',opacity:.9,offset:.68},
     {translate:-x+'px -'+rise*.68+'px',rotate:'120deg',opacity:0}
    ],840+i%4*72,'center',i%5*47,'ease-out');
   });
  });
  const phone=$('bc-phone');
  watch(phone,()=>{
   each(phone,'.bc-glints > svg',(node,i)=>{
    play(node,[{scale:'0',opacity:0,rotate:'-30deg'},{scale:'1.2',opacity:1,rotate:'0deg',offset:.38},
     {scale:'.75',opacity:1,rotate:'30deg',offset:.62},{scale:'0',opacity:0,rotate:'60deg'}],
     670,'center',i*76,'ease-out');
   });
  });
  const footer=board.querySelector('footer');
  watch(footer,()=>{
   shine(footer,'.bc-postmark > g:not(:first-child) > path');
   each(footer,'.bc-postmark path',(line,i)=>{
    play(line,[{strokeDashoffset:'0'},{strokeDashoffset:'-1.4'}],540,'0 0',i*45,'ease-in-out');
   });
  });

  const reel=$('bc-gallery');
  watch(reel,()=>{
   each(reel,'[data-art] > svg.eco-art',(art,i)=>{
    play(art,[{scale:'1'},{scale:'1.09',offset:.38},{scale:'.985',offset:.77},{scale:'1'}],
      540,'center',i*24,'ease-in-out');
   });
  });
  const music=$('music');
  watch(music,()=>{
   if(music.getAttribute('aria-pressed')==='true')return;
   each(music,'.voice',(bird,i)=>{
    const delay=i*135;
    rotate(bird,[0,-4,9,-3,0],710,'0 25px',delay);
    rotate(bird.querySelector('.wing'),[0,20,-10,12,0],630,'-13px 3px',delay);
    rotate(bird.querySelector('.lower'),[0,24,0,17,0],520,'29px -29px',delay+90);
   });
   play(music.querySelector('.notes'),[
    {translate:'0 0',rotate:'0deg'},{translate:'0 -10px',rotate:'12deg'},
    {translate:'0 2px',rotate:'-6deg'},{translate:'0 0',rotate:'0deg'}
   ],740,'100px 34px',115,'ease-in-out');
  });
  // Hand the beaks and wings back to the live score on the first click.
  music.addEventListener('click',()=>each(music,'.voice,.wing,.lower,.notes',el=>active.get(el)?.cancel()));
 }
 function install(){
  const head=css('header'),button=head.querySelector('.nudge');
  button.onclick=e=>wind(head,e.clientX>head.getBoundingClientRect().right-85?-1:1);
  let last=0;
  if(document.body.dataset.flight)tileFeedback(head);
  else button.onpointermove=e=>{if(e.pointerType==='mouse'&&Math.abs(e.movementX)>2&&performance.now()-last>660){last=performance.now();wind(head,Math.sign(e.movementX))}};
  for(const [id,key] of [['train','train'],['sleigh','sleigh'],['alps','alps'],['lights','lights'],['cookies','bake']]){
   $(id).addEventListener('click',()=>requestAnimationFrame(()=>respond($(id),key)))
  }
  dialog.addEventListener('close',()=>{respond($('bird'),'mail');each(document,'.press-mail',n=>respond(n,'mail'))});
  $('ec-transform').addEventListener('click',()=>requestAnimationFrame(()=>{
    if(!festive||document.body.classList.contains('all')||reduced.matches)return;
    wind(head);each(document,'.cur .press-air',n=>wind(n));
  }));
  reduced.addEventListener('change',()=>{if(reduced.matches)each(document,'svg.imprint *',n=>active.get(n)?.cancel())})
 }
 return {respond,install,sound}
})();

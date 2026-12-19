// Optional animation layer. The source SVG remains the rest pose.
// Each score addresses pieces of the corresponding drawing, never the host button.
(function(O){
'use strict';
const pi=Math.PI, sin=Math.sin, cos=Math.cos, clamp=t=>Math.max(0,Math.min(1,t));
const ramp=(t,a=0,b=1)=>clamp((t-a)/(b-a));
const smooth=t=>t*t*(3-2*t);
const ease=(t,a,b)=>smooth(ramp(t,a,b));
const pulse=(t,a,b,c)=>ease(t,a,b)-ease(t,b,c);
function keys(t,...points){
 for(let j=2;j<points.length;j+=2)if(t<points[j])return points[j-1]+(points[j+1]-points[j-1])*ease(t,points[j-2],points[j]);
 return points.at(-1);
}
function spring(t,start,period=.17,decay=7){
 const x=Math.max(0,t-start);
 return sin(x*2*pi/period)*Math.exp(-decay*x)*(1-ease(t,.84,1));
}
const {milk,red,blue,gold,pink,pine,mint,navy}=O.palette;
const kids=node=>Array.from(node.children).filter(n=>n.localName!=='defs');
const chunk=(arr,start,end)=>arr.slice(start,end+1);
const list=x=>Array.isArray(x)?x:[x];
const cut=(s,...indices)=>indices.map(j=>s[j]);
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const live=new WeakMap(),scores={};
const add=(id,ms,pose)=>{scores[id]={ms,pose}};
function rig(svg){
 const originals=new Map(),changes=new Map(),extra=document.createElementNS(svg.namespaceURI,'g');
 extra.setAttribute('pointer-events','none');
 let buffer='';
 function set(el,attr,value){
  if(!el)throw Error('Missing illustration part');
  if(!originals.has(el))originals.set(el,new Map());
  const row=originals.get(el);
  if(!row.has(attr))row.set(attr,el.getAttribute(attr));
  if(!changes.has(el))changes.set(el,{});
  changes.get(el)[attr]=value;
 }
 function move(nodes,x,y,deg=0,dx=0,dy=0,sx=1,sy=sx){
  const matrix='translate('+(x+dx)+' '+(y+dy)+') rotate('+deg+') scale('+sx+' '+sy+') translate('+(-x)+' '+(-y)+') ';
  for(const el of list(nodes)){
   const prev=changes.get(el)?.transform??(originals.get(el)?.has('transform')?originals.get(el).get('transform'):el?.getAttribute('transform'));
   set(el,'transform',matrix+(prev||''));
  }
 }
 const shift=(s,x,y)=>move(s,0,0,0,x,y);
 const fade=(s,q)=>list(s).forEach(el=>set(el,'opacity',clamp(q)));
 const draw=s=>{buffer+=s};
 function spark(x,y,r,t,delay,col=milk,span=.28){
   const u=ramp(t,delay,delay+span);
   if(u>0&&u<1)draw(O.at(O.shine(0,0,r,col),x,y,sin(pi*u)**1.6,90*u));
 }
 function note(x,y,t,start,dx,dy,col=milk){
   const u=ramp(t,start,start+.32);
   if(u>0&&u<1)draw(O.at(O.oval(0,0,5,3.7,col)+O.line('M4 0V-16Q7 -11 12 -12',col,2.8),x+dx*u+3*sin(pi*2*u),y+dy*u,sin(pi*u)**.6,18*sin(2*pi*u)));
 }
 const clear=()=>{for(const [el,row] of originals)for(const [key,value] of row)value==null?el.removeAttribute(key):el.setAttribute(key,value);extra.remove();changes.clear();buffer=''};
 const layers=kids(svg);
 const body=layers.length===1&&layers[0].localName==='g'?kids(layers[0]):layers;
 const api={svg,s:body,root:layers,set,move,shift,fade,draw,spark,note,select:c=>[...svg.querySelectorAll('.eco-'+c)]};
 return {clear,frame(pose,t){
   if(t<=0||t>=1){clear();return}
   changes.clear();buffer='';
   pose(api,t);
   for(const [el,row] of originals)for(const [attr,saved] of row){
     const val=changes.get(el)?.[attr]??saved;
     if(val==null)el.removeAttribute(attr);else if(el.getAttribute(attr)!==String(val))el.setAttribute(attr,val);
   }
   if(buffer){extra.innerHTML=buffer;if(!extra.parentNode)svg.append(extra)}else extra.remove();
 }};
}
function mount(slot,key){
 const svg=slot.matches('svg')?slot:slot.querySelector('svg.eco-art');
 if(!svg||!Object.hasOwn(scores,key))throw Error('Render the matching Optical illustration first: '+key);
 live.get(svg)?.destroy();
 const body=rig(svg),score=scores[key];
 let raf=0,dead=false;
 function seek(t){if(!dead)body.frame(score.pose,clamp(Number(t)||0))}
 function stop(){if(dead)return;cancelAnimationFrame(raf);raf=0;body.clear();reduce.removeEventListener("change",stop);document.removeEventListener("visibilitychange",stop)}
 function play(speed=1,explicit=false){
   if(dead||(!explicit&&reduce.matches)||raf)return;
   reduce.addEventListener("change",stop);document.addEventListener("visibilitychange",stop);
   let start;
   function tick(now){
     if(!svg.isConnected||(!explicit&&reduce.matches)||document.hidden){stop();return}
     start??=now;
     const u=(now-start)*Math.max(.1,Number(speed)||1)/score.ms;
     if(u>=1){stop();return}
     seek(u);raf=requestAnimationFrame(tick);
   }
   raf=requestAnimationFrame(tick);
 }
 const handle={seek,stop,play,duration:score.ms,destroy(){if(!dead){stop();dead=true;live.delete(svg)}}};
 live.set(svg,handle);
 return handle;
}

// One score is one short, silent performance. Time is normalized to [0,1].
add('santa',2310,(fx,t)=>{
 const {select,move,spark}=fx;
 const hello=pulse(t,.08,.32,.85),rock=wave(t,3);
 move(select('salute'),0,0,13*rock+2*hello,0,-3*hello);
 move(select('santa-head'),0,22,7*hello,0,-1*hello);
 move(select('pompom'),0,0,0,0,3*wave(t,2));
 move(select('whiskers'),0,0,0,0,-1.8*beat(t,.39,.3));
 blink(fx,select('santa-eye')[1],0,0,t,.37);
 spark(177,41,9,t,.25);spark(25,94,11,t,.54,gold)
});
add('reindeerTeam',2530,(fx,t)=>{
 const {select,move}=fx,heads=select('buck-head'),bells=select('sleigh-bell'),eyes=select('buck-eyes');
 select('buck').forEach((buck,j)=>{
  const start=[.04,.39,.21][j],hop=beat(t,start+.08,.35),nod=beat(t,.67+j*.045,.21);
  move(buck,0,44,0,0,3*beat(t,start,.13)-8*hop);
  move(heads[j],0,14,[9,-9,6][j]*hop,0,3*nod);
  move(bells[j],0,0,42*spring(t,start+.15,.26,4)+14*nod);
  if(j)blink(fx,eyes[j],0,-5,t,start+.37)
 });
 fx.spark(107,99,8,t,.6,gold)
});
add('santaSleigh',2930,(fx,t)=>{
 const {select,move,shift,spark}=fx,legs=select('stride');
 const rise=pulse(t,.15,.49,.89);
 shift(select('convoy'),0,6*beat(t,.03,.26)-14*rise);
 select('runner').forEach((runner,j)=>{
  const stride=sin(t*6*pi+j*.84)*sin(pi*t);
  move(runner,23,-7,3*stride,0,-3*stride);
  for(let k=0;k<4;k++)move(legs[4*j+k],0,0,[24,-24,-19,21][k]*stride)
 });
 move(select('santa-sled'),51,-29,-6*wave(t,1));
 spark(130,92,9,t,.13);spark(87,112,7,t,.34,gold);spark(42,133,8,t,.48)
});
add('chimney',2130,({move,select,spark},t)=>{
 const sink=pulse(t,.36,.65,.9);
 move(select('tumble'),100,81,0,0,15*sink-4*beat(t,.1,.25));
 select('boot').forEach((boot,j)=>move(boot,0,0,15*wave(t,3),0,(j?-6:6)*wave(t,2)));
 spark(49,65,11,t,.57);spark(159,64,9,t,.64)
});
add('santaMail',2480,(fx,t)=>{
 const {move,select}=fx;
 const read=pulse(t,.06,.32,.92),scan=wave(t,1);
 move(select('envelope'),0,0,-8*read,0,-7*read);
 move(select('santa-head'),0,10,6*read+5*scan,0,3*read);
 move(select('santa-eye'),0,0,0,3*scan,1.8*read,1,1-.96*beat(t,.66,.096));
 fx.spark(151,45,10,t,.59,gold)
});
add('santaSack',2280,({move,select,spark},t)=>{
 const peek=pulse(t,.14,.42,.88);
 move(select('toy'),0,16,15*peek,0,10*beat(t,.02,.24)-9*peek);
 move(select('cane'),0,0,12*spring(t,.19,.38,3.5));
 move(select('toys'),0,0,-5*wave(t),0,-5*beat(t,.15,.42));
 move(select('ribbon').at(-1),0,0,17*spring(t,.25,.32,4));
 spark(66,23,8,t,.28);spark(132,20,10,t,.44)
});
add('microphone',1860,({s,move,set,draw,spark,select},t)=>{
 const capsule=select('capsule')[0],grill=kids(capsule);
 const nod=keys(t,0,0,.10,-8,.23,16,.37,-11,.48,8,.58,-4,.70,4,.87,0)+3*spring(t,.7);
 move(capsule,0,5,nod);
 const accents=[.12,.32,.50,.62];
 for(let j=0;j<5;j++){
  const q=accents.reduce((v,z)=>v+pulse(t,z+.012*j,z+.066+.012*j,z+.165+.012*j),0);
  move(grill[2+j],0,0,0,0,0,1-.48*q,1);
  set(grill[2+j],'fill',q>.5?gold:milk);
 }
 move(grill[8],17,27,-nod*.54+spring(t,.24,.18,5)*11);
 for(const side of [-1,1])for(let j=0;j<3;j++){
  const u=ramp(t,.14+.19*j,.43+.19*j);
  if(u>0&&u<1)draw(O.at(O.line('M0 -13Q13 0 0 13',blue,3),100+side*(52+28*u),65,Math.sin(pi*u)**.7,side<0?180:0));
 }
 spark(33,86,12,t,.37);spark(148,36,10,t,.63,gold)
});
add('accordion',2220,({s,root,move,shift,set,note},t)=>{
 move(root,100,75,0,0,0,1-.16*pulse(t,0,.225,.99)-.10*pulse(t,.52,.73,.93));
 const stretch=keys(t,0,0,.08,-.20,.26,.345,.37,-.49,.48,.04,.56,-.32,.73,.31,.85,-.23,1,0);
 const lean=keys(t,0,0,.10,2,.27,-9,.42,-4,.58,-9,.77,-1,.92,-4,1,0);
 move(chunk(s,0,7),0,0,0,0,0,1+stretch,1-.09*stretch);
 shift([s[8],...chunk(s,10,21)],-44*stretch,0);
 shift([s[9],...chunk(s,22,35),s[37]],44*stretch,0);
 move(s[36],0,0,stretch*45,0,0,1+stretch*.31);
 for(const [j,at] of [.27,.35,.46,.53,.72,.81].entries()){
  const q=pulse(t,at-.04,at,at+.07),key=s[22+[3,6,2,4,5,1][j]];
  shift(key,3*q,0);if(q>.16)set(key,'fill',gold);
  if(q>.4)set(s[10+j*2],'fill',pink);
 }
 move(s,0,0,lean,0,5*stretch);
 note(150,62,t,.29,29,-37,red);note(45,64,t,.45,-25,-32,blue);note(159,64,t,.72,21,-32,red)
});
add('harp',2090,({s,set,move,spark,note},t)=>{
 for(let j=0;j<9;j++){
  const x=57+9*j,y=[23,26,29,34,39,43,46,48,48][j],z=[117,115,112,108,104,100,95,88,79][j];
  const at=.13+.054*j;
  const bow=-5*pulse(t,at-.063,at,at+.028)+5*spring(t,at+.01,.069,10);
  set(s[3+j],'d','M'+x+' '+y+'Q'+(x+2*bow)+' '+(y+z)/2+' '+x+' '+z);
  set(s[3+j],'stroke',t>=at&&t<at+.115?red:'#ff932a');
  spark(x,(y+z)/2,7,t,at-.019,milk,.16);
 }
 move(s[15],48,29,90*ease(t,.12,.78));
 move(s[16],131,56,11*spring(t,.53,.19,4));
 note(128,58,t,.44,16,-31,blue);note(146,68,t,.57,22,-24,red);
});
add('clapper',1540,({s,move,select,draw},t)=>{
 const rail=select('hinge')[0],wood=kids(s[0]);
 const angle=keys(t,0,0,.085,5,.255,-8,.32,-8,.414,13,.49,6,.56,13,.64,11,.7,13,.91,-1,1,0);
 move(rail,0,0,angle);
 const impact=pulse(t,.404,.44,.54);
 move(wood,0,56,2*spring(t,.414,.24,5),0,0,1+.035*impact,1-.086*impact-.144*pulse(t,.075,.26,.415));
 move(wood[4],35,24,45*ease(t,.41,.8));
 const u=ramp(t,.409,.63);
 if(u>0&&u<1)draw(O.at(O.spin(9,()=>O.line('M0 -'+(5+18*u)+'v-'+(13*sin(pi*u)),red,2.5)),160,60,1,u*26));
});
add('owl',2470,({select,move,shift,spark},t)=>{
 const glance=keys(t,0,0,.06,0,.105,-1,.28,-1,.327,1,.56,1,.615,0,1,0);
 const tilt=keys(t,0,0,.13,0,.24,-12,.32,-8,.45,12,.55,9,.66,0,.78,-3,.88,1,1,0);
 const tuck=pulse(t,.54,.62,.70)+.32*pulse(t,.78,.81,.89);
 const hop=sin(pi*ramp(t,.65,.805))*6.5;
 select('owl-iris').forEach((eye,j)=>{
  const blink=pulse(t,.26,.286,.314)+pulse(t,.583+j*.008,.61+j*.008,.65+j*.008)+pulse(t,.82,.839,.867);
  shift(eye,glance*4,-1.5*Math.abs(glance));
  move(select('owl-eye')[j],78+44*j,51,0,0,0,1,1-.93*blink);
 });
 move(select('owl-beak'),100,60,0,0,0,1,1+.42*pulse(t,.42,.455,.52));
 move(select('owl-head'),100,51,tilt,4*glance,0);
 const flap=pulse(t,.62,.697,.812)+.21*pulse(t,.806,.842,.945);
 move(select('owl-left'),70,73,29*flap);
 move(select('owl-right'),130,73,-29*flap);
 move(select('owl-fringe'),136,76,-18*flap+13*spring(t,.79,.12,9));
 move(select('owl-body'),100,129,0,0,-hop,1+.076*tuck,1-.105*tuck);
 spark(35,28,9,t,.2,gold);spark(172,57,11,t,.38,milk);
});

// Give each prop an articulated action while leaving the static drawing intact.
add('squirrel',2240,({move,select,spark},t)=>{
 const raise=keys(t,0,0,.13,-.12,.34,1,.48,.93,.59,1,.76,0,.82,.075,.92,0,1,0);
 const look=pulse(t,.03,.16,.38)-.68*pulse(t,.28,.43,.76);
 move(select('sq-head'),108,67,6*look,-1.7*raise,-2.8*raise);
 move(select('sq-bauble'),148,103,17*raise+12*spring(t,.73,.16,9),5*raise,-8*raise);
 move(select('sq-paw'),106,92,-15*raise,3.4*raise,0,1+.07*raise,1);
 move(select('sq-tail'),75,122,-5*look+6*spring(t,.26,.39,4)+4*spring(t,.7,.24,6));
 spark(179,88,10,t,.28,gold);spark(168,74,7,t,.39,milk);
});
add('mouse',2040,({root,select,move,set,spark},t)=>{
 const push=keys(t,0,0,.16,-1,.38,.87,.58,1,.86,-.1,1,0);
 const bend=pulse(t,0,.155,.32)+.35*pulse(t,.55,.63,.85);
 const lift=pulse(t,.17,.39,.7);
 move(select('ms-body'),114,108,3*bend-2*lift,0,4*bend+3*lift,1,1-.045*bend-.025*lift);
 move(select('ms-leg'),84,111,19*lift-12*bend,0,4*bend);
 move(select('ms-arm'),96,89,-12*lift+8*bend);
 move(select('ms-ear'),112,58,9*spring(t,.18,.25,5)-8*lift);
 move(select('ms-nose'),150,70,4*spring(t,.55,.09,6));
 const curl=lift*15+12*spring(t,.35,.36,3.8);
 set(kids(select('ms-tail')[0])[0],'d','M70 111C20 '+(139-curl)+' 3 '+(67-curl)+' 33 '+(68-curl)+'q23 0 11 18q-7 7 -13 0');
 move(root.slice(0,-2),100,128,0,push*9,0);
 spark(76,128,7,t,.14,blue);spark(45,121,10,t,.2,milk);spark(108,138,7,t,.49,milk);
});
add('receipt',1640,({select,move,spark},t)=>{
 const roll=keys(t,0,1,.16,.49,.22,.49,.3,.67,.36,.67,.44,.84,.5,.84,.58,1,.63,.98,.72,1);
 move(select('bill-sheet'),0,-61,0,0,0,1,roll);
 select('bill-row').forEach((row,j)=>move(row,-32,0,0,0,0,1-pulse(t,0,.16,.31+j*.13),1));
 const scale=keys(t,0,1,.15,0,.48,0,.58,1.14,.646,.93,.71,1.04,.82,1);
 move(select('bill-seal'),41,31,42*(1-scale),0,-10*Math.abs(1-scale),scale);
 spark(175,81,13,t,.55,milk);spark(158,61,7,t,.61,red);
});
add('cloud',2450,({select,move,spark,fade},t)=>{
 const drift=pulse(t,.04,.36,.93);
 move(select('sky-moon'),128,65,15*drift,3*drift,-4*drift);
 move(select('sky-mass'),100,86,0,-6*drift,-5*drift+3*spring(t,.22,.3,5));
 select('sky-flake').forEach((el,j)=>{
   const start=[.17,.05,.29][j],fall=ramp(t,start,start+.22),rise=ramp(t,start+.22,start+.63);
   const size=1-ease(fall,0,1)+ease(rise,0,.42);
   const dy=fall<1?fall*(j===1?10:21):-(j===1?34:23)*(1-rise)**2+1.7*spring(rise,.75);
   move(el,48+j*51,j===1?126:115,60*(fall+rise),9*sin(pi*(fall+rise)),dy,size);
 });
 move(select('sky-dust'),100,110,0,-5*drift,8*drift);
 spark(36,30,12,t,.11,milk);spark(69,49,7,t,.35,milk);spark(178,91,8,t,.54,blue);
});


// Sound: use a different timing pattern for tuning, winding and striking.
const beat=(t,at,width=.18)=>pulse(t,at,at+width*.34,at+width);
const wave=(t,cycles=2)=>sin(pi*2*cycles*t)*sin(pi*t)**2;
const sweep=t=>ease(t,.08,.86);
const pend=(t,angle=18)=>angle*(-.34*beat(t,0,.24)+spring(t,.11,.38,3.8));
const flare=(fx,t,x,y,at,col=gold,size=19)=>{
 const q=ramp(t,at,at+.27);
 if(q>0&&q<1)fx.draw(O.at(O.spin(8,()=>O.line('M0 -'+(size*q)+'v-'+(size*.53*sin(pi*q)),col,2)),x,y,1,18*q));
};
add('radio',1830,({s,move,shift,spark,note,set},t)=>{
 const tune=keys(t,0,0,.16,-26,.33,13,.44,-5,.67,7,.96,0);
 shift(s[18],tune,0);set(s[21],'d','M123 101l'+(5+.5*tune)+' -9M153 101l'+(-6+tune*.32)+' -8');
 const volume=beat(t,.28)+beat(t,.52)+beat(t,.66);
 move(cut(s,0,1),132,59,4*wave(t,3)+8*spring(t,.27));
 move(s[6],65,84,60*tune/26,0,0,1+.1*volume);
 set(s[8],'fill',volume>.4?gold:milk);
 note(140,51,t,.35,20,-32,blue);spark(114,17,8,t,.58)
});
add('headset',1620,({s,move,spark},t)=>{
 const boom=beat(t,.06,.26)+.64*beat(t,.29)+beat(t,.53,.23)+.46*beat(t,.74);
 const tension=.07*wave(t,2);
 move(s.slice(0,2),100,75,0,0,0,1+tension,1-tension);
 for(let j=0;j<2;j++){let dir=j?1:-1;move(s[2+j],47+106*j,78,dir*boom*9,dir*60*tension,-4*boom,1+.07*boom)}
 move(s[4],100,93,0,0,-5*boom,1+.39*boom);
 move(s[5],132,26,9*wave(t,4),32*tension,49*tension);
 spark(98,44,10,t,.56)
});
add('trumpet',1740,({s,shift,move,note},t)=>{
 const valves=kids(s[2]);let breath=0;
 for(let j=0;j<3;j++){
  const q=beat(t,.09+j*.15,.26)+beat(t,.58+j*.036,.24);
  shift(chunk(valves,5+2*j,6+2*j),0,8*q);breath+=q;
 }
 move(s[2],31,101,-3.4*breath+3*beat(t,0),-2*breath,3*breath);
 move(valves[11],31,2,14*wave(t,4));
 shift(s[0],6*wave(t),-9*beat(t,.27,.43));
 note(166,64,t,.16,15,-32,blue);note(167,61,t,.4,-11,-38,red);note(161,65,t,.64,20,-33,blue)
});
add('musicBox',2430,({s,move,select,spark},t)=>{
 const stage=kids(select('stage')[0]),spin=2*pi*sweep(t);
 move([s[6],s[7]],183,105,spin*360/pi);
 for(let j=0;j<2;j++){
  const a=spin+pi*j,depth=sin(a);
  move(stage[j],j?29:-29,0,0,-29*cos(a)-(j?29:-29),5*depth,.97+.03*cos(spin)+.18*depth)
 }
 move(stage[3],0,-30,360*sweep(t));move(stage[4],0,-67,-144*sweep(t));
 spark(146,47,14,t,.36,gold);spark(61,33,11,t,.61)
});
add('jukebox',1940,({s,move,set,shift,note},t)=>{
 move(s[8],100,66,360*sweep(t));
 for(let j=0;j<8;j++){
  const q=beat(t,.08+.07*j,.24)+beat(t,.6+.023*(7-j),.21);
  shift(s[11+j],0,q*3);if(q>.2)set(s[11+j],'fill',blue)
 }
 move(s[21],100,106,120*sweep(t));note(142,86,t,.16,30,-34,blue);note(63,87,t,.51,-33,-35,red)
});
// Creative tools
add('camera',1370,(fx,t)=>{
 const {s,move,shift,set}=fx,press=beat(t,.045,.32),close=keys(t,0,0,.12,-.1,.265,.89,.31,.89,.45,-.12,.62,0);
 shift(s[2],0,5*press);move(chunk(s,7,9),0,8,0,0,0,1-close);
 move(s[8],0,8,360*sweep(t));set(s[10],'fill',t>.25&&t<.35?milk:gold);
 move(s,0,50,3*spring(t,.265,.25,7),0,2*press);
 flare(fx,t,153,45,.246,milk,31)
});
add('projector',1930,({s,move,draw,shift},t)=>{
 const run=sweep(t);
 move(s[5],59,42,720*run);move(s[8],117,42,720*run);
 const light=(ease(t,.10,.19)-ease(t,.73,.91))*(.92+.08*sin(t*92));
 if(light)draw(O.path('M177 67L199 51V130L177 113Z',gold,'opacity="'+light+'"'));
 shift(s[2],3*light,0);move(s[11],118,98,-120*run)
});
add('filmstrip',1740,({s,shift,move,set},t)=>{
 for(let j=0;j<3;j++){
  const q=beat(t,.07+j*.21,.33);
  if(q>.3)set(s[27+j],'fill',gold);
  move(s[30+j],(j-1)*57,0,8*q,0,-4*q,1+.12*q)
 }
 shift(s,keys(t,0,0,.21,5,.38,-4,.59,4,.82,-3,1,0),0)
});
add('palette',2030,({s,move,set,spark},t)=>{
 const lean=keys(t,0,0,.16,-46,.32,-35,.53,-10,.71,12,.83,-6,1,0);
 move(s[10],101,100,lean,-6*sin(pi*t),8*wave(t,4));
 const brush=kids(s[10])[2];
 set(brush,'fill',t<.27||t>.86?red:t<.5?milk:t<.66?pine:pink);
 for(let j=0;j<5;j++){
  const q=beat(t,.09+.13*j,.26);
  set(s[4+j],'r',11+4*q);
 }
 spark(144,40,13,t,.71)
});
add('scissors',1460,({s,move,set,spark},t)=>{
 const [steel,left,right,hub]=kids(s[0]);
 const amount=keys(t,0,0,.11,-5,.22,25,.36,1,.51,25,.66,-4,.77,3,1,0);
 const rotate=(x,y,d)=>{const a=d*pi/180;return (x*cos(a)-y*sin(a))+' '+(x*sin(a)+y*cos(a))};
 set(steel,'d','M-5 3L'+rotate(-34,-66,amount)+' Q'+rotate(-12,-65,amount)+' 6 -6L22 31H10ZM5 3L'+rotate(34,-66,-amount)+' Q'+rotate(12,-65,-amount)+' -6 -6L-22 31H-10Z');
 move(left,0,0,-amount*.47);move(right,0,0,amount*.47);move(hub,0,0,amount*2);
 spark(133,20,12,t,.18);spark(133,20,14,t,.48)
});
add('pencil',1660,({s,move,draw,fade},t)=>{
 const ink=1-ease(t,.78,.99);
 const land=ease(t,0,.17)-ease(t,.77,1),u=ease(t,.17,.77);
 const x=146+37*u,y=36-5*sin(4*pi*u);
 move(s[3],170,29,4*wave(t,3),(x-170)*land,(y-29)*land-8*beat(t,.73,.25),1-.11*land);
 if(u>0)draw(O.path('M146 36q4.625 -10 9.25 0t9.25 0t9.25 0t9.25 0','none','stroke="'+blue+'" stroke-width="3" pathLength="1" stroke-dasharray="'+u+' 1" opacity="'+ink+'"'))
});
add('typewriter',1900,({s,shift,set,spark},t)=>{
 const order=[4,7,13,9,16,2,11,0];
 let steps=0;
 order.forEach((j,x)=>{
  const at=.035+.084*x,q=beat(t,at,.135);
  shift(s[7+j],0,q*4);if(q>.3)set(s[7+j],'fill',gold);
  steps+=ease(t,at,at+.06)
 });
 shift(s.slice(0,3),-steps*2.2+17.6*ease(t,.74,.83),9*beat(t,.71,.25));
 spark(161,36,12,t,.7,red)
});

// Post and messages
add('stamp',1520,({s,move,set,fade,spark},t)=>{
 const hit=keys(t,0,0,.21,1,.31,-.25,.39,.12,.5,0);
 move(s[0],100,75,hit*9,0,-hit*2,1+.1*hit);
 const mark=1-pulse(t,0,.2,.65);
 set(s[1],'pathLength',1);set(s[1],'stroke-dasharray',mark+' 1');fade(s[1],mark);
 spark(46,104,13,t,.26,gold);spark(159,40,8,t,.42,red)
});
add('letter',1890,({s,move,spark},t)=>{
 const lift=keys(t,0,0,.12,-4,.38,21,.49,18,.67,18,.82,-3,.95,0);
 move(chunk(s,1,3),0,-15,lift*.16,0,-lift);move(s[3],31,-19,18*spring(t,.36));
 move(s[7],0,17,-lift*2,0,0,1+.17*beat(t,.75,.24));
 spark(39,37,11,t,.26,red);spark(167,25,10,t,.39)
});
add('quill',1910,({s,move,shift,draw},t)=>{
 const lift=pulse(t,.02,.23,.62),dip=beat(t,.62,.22)+.62*beat(t,.81);
 move(s.slice(0,2),80,118,-9*lift+3*wave(t,3),-7*lift,6*dip+3*lift,1-.15*lift);
 move(s[7],75,85,14*spring(t,.69));
 for(let j=0;j<3;j++){
  let q=ramp(t,.64+j*.033,.89+j*.03);
  if(q>0&&q<1)draw(O.dot(69-(21+j*8)*q,83-(23+j*6)*sin(pi*q),3.4*sin(pi*q),blue))
 }
});
add('pillar',1960,({s,move,draw,spark},t)=>{
 const h=27*pulse(t,.05,.29,.51);
 if(h>0)draw(O.path('M77 57v-'+h+'h46v'+h+'Z',milk)+O.line('M77 '+(57-h)+'l23 '+h*.56+'l23 -'+h*.56,red,2));
 const bump=beat(t,.46,.21);
 move(s[7],100,87,0,0,0,1+.33*bump+.18*beat(t,.66));
 move([s[3],s[4],s[8]],100,40,2*spring(t,.5),0,-4*bump);
 spark(155,74,14,t,.49,gold)
});
add('phone',1980,({s,move,draw},t)=>{
 const ring=(beat(t,.04,.36)+beat(t,.47,.36)),angle=sin(42*pi*t)*ring;
 move(s.slice(15),0,-40,4*angle,0,-4*ring);
 move(chunk(s,2,14),0,15,107*pulse(t,.12,.44,.96));
 for(const sign of [-1,1])if(ring>.01)draw(O.at(O.line('M0 -8Q8 0 0 8M7 -13Q19 0 7 13',red,3),100+sign*84,41-sign*9,ring,sign*90-90))
});
add('messages',1830,({s,move,shift,spark},t)=>{
 for(let j=0;j<3;j++)shift(s[j+2],0,-10*beat(t,.02+j*.115,.24));
 const pop=beat(t,.41,.28)+.56*beat(t,.61,.25);
 move(s.slice(5),157,119,3*spring(t,.36),0,-4*pop,1-.16*beat(t,.23,.28)+.065*pop);
 move(s[7],130,93,0,0,0,1+.3*pop);spark(170,39,11,t,.43,gold)
});
add('balloon',2610,({s,move,set},t)=>{
 const drift=wave(t,1),swing=pend(t,16);
 move(chunk(s,0,4),100,53,0,8*drift,5*wave(t));
 move(s[1],100,53,-swing);
 move(cut(s,0,2,3,4),100,79,swing);
 move(s[4],100,109,6*wave(t,3))
});
add('dove',2100,({s,move},t)=>{
 const flap=wave(t,3.5);
 move(s[3],98,79,0,0,0,1-.12*flap,1-.65*Math.abs(flap));
 move(s[9],102,81,36*flap);move(cut(s,7,8),160,69,-18*wave(t,2.5));
 move(s.slice(3),96,85,-3*wave(t),11*wave(t,1),-5*wave(t,3));
 move(s[5],149,63,0,0,0,1,1-.93*beat(t,.42,.1))
});
// Shopping and gifts
add('cart',1920,({s,move,shift},t)=>{
 const x=keys(t,0,0,.16,-8,.51,10,.64,6,.96,0),bump=beat(t,.31,.23);
 shift(s,x,-3*bump);[71,145].forEach((cx,j)=>move(s[14+j*2],cx,125,6.4*x));
 for(let j=0;j<2;j++){
  const lift=beat(t,.31+.065*j,.29);
  move(s[j],81+47*j,68,9*spring(t,.4+j*.07,.29,5),0,-6*lift)
 }
});
add('basket',2000,({s,move,set},t)=>{
 const q=keys(t,0,0,.14,-.1,.36,1,.57,.94,.8,0,.87,-.08,1,0);
 const x=53+64-32*q,y=12-5*q;
 set(s[9],'d','M53 56L'+x+' '+Math.max(7,y)+'M147 56L'+(200-x)+' '+Math.max(7,y));
 move(s[12],100,43,11*spring(t,.73),0,-14*q);
 move(s[14],100,93,0,0,0,1+.33*beat(t,.36,.3))
});
add('bag',1800,({s,move,set},t)=>{
 const rise=keys(t,0,0,.17,-3,.42,9,.59,8,.75,-2,.91,0),sway=9*spring(t,.24,.45,3);
 move(s,95,15,sway,0,-rise);
 set(s[3],'d','M64 56Q'+(64-sway)+' '+(115+4*wave(t,3))+' 121 56');
 move(s[6],120,57,-sway*2);move(s[7],90,106,0,0,0,1+.24*beat(t,.66,.25))
});
add('tag',2140,({s,move},t)=>{
 const angle=pend(t,21);
 move(s[1],139,56,angle);move(s[2],144,53,-angle*.63);
 const tag=kids(s[1]);move(tag[4],-18,-14,0,0,0,1+.55*beat(t,.15,.3));
 move(tag[5],10,14,0,0,0,1+.55*beat(t,.26,.3))
});
add('coinPurse',2210,({s,move,shift,spark},t)=>{
 for(let j=0;j<3;j++){
  const u=t-j*.096,drop=ramp(u,.05,.28)**2,back=1-ease(u,.49,.76);
  const q=drop*back,x=62+35*j;
  move(chunk(s,j*3,j*3+2),x,j===1?17:32,144*q,8*(1-j)*q,57*q,1-.84*sin(q*pi),1);
  spark(x,43,9,t,.13+j*.096,milk)
 }
 const open=pulse(t,.02,.14,.57);
 shift(s[11],-9*open,0);shift(s[12],9*open,0);
 move(s[13],100,97,90*sweep(t),0,0,1+.14*beat(t,.38,.28))
});
add('wallet',1790,({s,move,spark},t)=>{
 const open=pulse(t,0,.21,.84),card=pulse(t,.13,.43,.79);
 move([s[4],s[5]],78,22,0,0,0,1-.69*open,1);
 move(s[1],0,-26,14*card,10*card,-9*card);
 move(s[6],-37,14,12*spring(t,.79));spark(155,23,11,t,.32)
});
add('boots',1750,({s,move},t)=>{
 for(let j=0;j<2;j++){
  const step=beat(t,.05+.24*j,.32)+beat(t,.54+.17*j,.24);
  move(s[j],62+j*56,115+j*18,-5*step,6*step,-(2+12*j)*step,1-.05*step);
  shiftLaces(kids(s[j]).slice(5),j)
 }
 function shiftLaces(laces,j){laces.forEach((el,k)=>move(el,4,-19+k*11,10*spring(t,.22+.24*j+k*.02)))}
});
add('jumper',1940,({s,move,set},t)=>{
 const raise=beat(t,.04,.43)+.7*beat(t,.5,.35),y=83-49*raise;
 set(s[0],'d','M73 17Q100 46 127 17L157 29L190 '+y+'L166 '+(y+17)+'L144 70V133H56V70L34 '+(y+17)+'L10 '+y+'L43 29Z');
 [1,0,2].forEach((j,k)=>move(s[j+6],[100,69,131][j],80,120*ease(t,.1+k*.12,.57+k*.13),0,0,1+.16*beat(t,.17+k*.12,.28)))
});

// Kitchen
add('pie',2220,({s,move,shift,draw},t)=>{
 const puff=beat(t,.06,.65);
 move(s.slice(0,-1),100,123,0,0,0,1+.04*puff,1+.12*puff);
 for(let j=0;j<24;j++)shift(s[13+j],0,-3*beat(t,.08+j*.025,.22));
 for(let j=0;j<3;j++){
  const u=ramp(t,.19+j*.11,.69+j*.11);
  if(u>0&&u<1)draw(O.at(O.line('M0 0q-8 -5 0 -11t0 -11',milk,3),71+j*28,51-24*u,sin(pi*u)))
 }
});
add('cocoa',2120,({s,move,draw},t)=>{
 move(s[9],109,50,-16*pulse(t,.05,.35,.79)+3*wave(t,3));
 for(let j=0;j<3;j++)move(s[10+j],62+j*16,j===1?32:43,13*wave(t,2),5*wave(t,1),7*wave(t-j*.04,2)*pulse(t,0,.24,1));
 const q=sin(t*pi);draw(O.at(O.line('M-32 0Q-10 10 21 1',milk,1.4),92,50,q))
});
add('roll',1930,({s,move,spark},t)=>{
 const tilt=-9*beat(t,0,.3)+22*beat(t,.25,.5)+5*spring(t,.65);
 move(s[2],67,84,tilt+360*sweep(t));
 move(s.slice(0,6),103,121,-tilt*.22,tilt*.42,0);
 move(s[5],115,46,-tilt*.81);spark(155,58,11,t,.51)
});
add('pear',1800,({s,move},t)=>{
 const tip=pend(t,20);
 move(s.slice(3),99,137,tip,tip*.6,-Math.abs(tip)*.18);
 move(s[4],100,29,16*spring(t,.22,.24,4));
 move(s[8],105,41,-tip*1.3)
});
add('pretzel',1650,({s,move,shift},t)=>{
 const dough=kids(s[3]),lift=beat(t,.06,.45);
 move(s[3],100,118,5*wave(t),0,-7*lift,1+.05*lift,1+.065*lift);
 dough.slice(2,10).forEach((salt,j)=>shift(salt,0,-15*beat(t,.17+j*.06,.28)));
 move(dough[10],0,4,pend(t,25))
});
add('bonbon',1650,({s,move},t)=>{
 const wrap=kids(s[0]),twist=wave(t,2);
 move(s[0],100,75,0,0,0,1-.11*Math.abs(twist));move(wrap[0],0,0,4*twist,0,0,1+.056*twist,1-.71*Math.abs(twist));
 move(wrap[2],0,0,360*sweep(t));move(wrap[3],0,0,-180*sweep(t),0,0,1+.28*beat(t,.65,.27))
});
add('cupcake',1730,({s,move,shift},t)=>{
 const springUp=keys(t,0,0,.16,-.34,.33,.115,.5,-.07,.71,.04,1,0);
 move(chunk(s,4,6),100,72,4*wave(t,2),0,0,1-.27*springUp,1+springUp);
 move(s[6],106,28,22*spring(t,.33,.31,5));move(s[3],100,106,-120*ease(t,.33,.9));
 shift(s[1],0,-2*springUp)
});
add('jam',1990,({s,move,shift,spark},t)=>{
 const pop=pulse(t,.16,.39,.68);
 move(chunk(s,6,9),100,33,3*wave(t,3),0,-10*pop,1-.08*pop,1);
 move(s[9],123,32,22*spring(t,.37));
 shift(s[3],0,-6*beat(t,.29,.28));shift(s[4],0,-5*beat(t,.4,.29));
 move(s[5],94,81,-14*beat(t,.39,.36));spark(158,31,11,t,.26,red)
});
// Travel
add('locomotive',2440,({s,move,shift,fade},t)=>{
 const run=sweep(t);
 for(let j=0;j<3;j++){
  move(s[13+2*j],[44,78,130][j],j===2?117:120,-(j===2?360:540)*run);
  const u=(run+j/3)%1,blend=ease(t,0,.17)-ease(t,.8,1);
  move(s[j],61+24*j,[25,16,14][j],0,(72*u-j*24)*blend,(28-14*sin(pi*.65*u)-[25,16,14][j])*blend,1+.22*sin(pi*u)*blend);
  fade(s[j],1-blend+blend*Math.min(1,u*8,(1-u)*5))
 }
 shift(chunk(s,3,11),0,2*wave(t,6));shift(s[18],0,2*wave(t,6));
 shift(s,-14*sin(pi*run),0)
});
add('van',1930,({s,move,shift},t)=>{
 const drive=sweep(t),bounce=beat(t,.3,.19)+beat(t,.57,.2);
 shift(s,13*sin(pi*drive),0);
 for(let j=0;j<2;j++)move(s[5+j*2],54+89*j,115,360*drive,0,-4*beat(t,.57-.27*j,.2));
 shift([...s.slice(0,4),...s.slice(8)],0,-4*bounce);
 move(chunk(s,9,10),104,29,2.6*wave(t,4));move(s[12],99,49,14*spring(t,.3))
});
add('skis',1740,({s,move,spark},t)=>{
 const close=keys(t,0,0,.15,-.25,.43,1,.56,.91,.77,-.1,.89,.06,1,0);
 move(s[3],100,75,20*close);move(s[4],100,75,-20*close);
 move(s[5],100,71,15*spring(t,.4),0,0,1+.12*close);spark(100,20,10,t,.31)
});
add('compass',2110,({s,move,spark},t)=>{
 const heading=keys(t,0,0,.13,-32,.48,404,.65,341,.78,368,.89,357,1,360);
 move(s[5],100,84,heading);move(s[4],100,84,-45*sweep(t));spark(132,36,11,t,.69,milk)
});
add('beacon',2440,({s,move,set,shift,spark},t)=>{
 const q=Math.cos(2*pi*sweep(t));
 move(s[0],100,53,0,0,0,Math.abs(q),1);set(s[3],'fill',q<-.5?milk:gold);
 for(let j=0;j<2;j++)shift(s[8+j],(j?1:-1)*8*wave(t,2),3*wave(t,3));
 spark(100,49,20,t,.33);spark(100,49,16,t,.66)
});
add('case',1810,({s,move,shift},t)=>{
 const pick=pulse(t,.15,.41,.78);
 shift(s[0],0,-6*beat(t,.04,.31));shift(s,0,-7*pick);
 move(s,0,-50,pend(t,8),0,0,1-.04*pick);
 move(s[9],18,-4,pend(t,42));move(s[10],22,-47,12*spring(t,.66))
});
add('sled',2100,({s,move,shift,draw},t)=>{
 const run=sweep(t),bump=beat(t,.29,.37);
 shift(s,10*wave(t,1),-6*bump);
 move(s,100,97,-4*wave(t,2));
 for(let j=0;j<2;j++)move(s[j],66+62*j,91,-8*wave(t,2),0,-(5+j*7)*beat(t,.33+j*.05,.28));
 for(let j=0;j<7;j++){let q=ramp(t,.21+j*.043,.54+j*.043);if(q>0&&q<1)draw(O.dot(49-36*q,124-(10+j%3*6)*sin(q*pi),3*sin(q*pi),milk))}
});
add('map',2310,({s,move,draw,spark},t)=>{
 const u=ease(t,.04,.67),pt=s[3].getPointAtLength(u*s[3].getTotalLength());
 const dot=pulse(t,.02,.1,.81);
 if(dot)draw(O.dot(pt.x,pt.y,7*dot,milk)+O.dot(pt.x,pt.y,4*dot,red));
 move(s.slice(5),151,80,0,0,-9*beat(t,.54,.24),1+.08*beat(t,.67),1-.24*beat(t,.67));
 move(s[6],151,35,120*ease(t,.49,.92));spark(175,73,9,t,.65)
});

// Desk
const blink=(fx,eyes,x,y,t,at)=>fx.move(eyes,x,y,0,0,0,1,1-.96*beat(t,at,.088));
add('alarm',1770,({s,move,shift},t)=>{
 const ring=beat(t,.05,.37)+beat(t,.43,.4);
 for(let j=0;j<2;j++)move(s[2+j],53+94*j,39,ring*(j?11:-11)*sin(2*pi*13*t));
 shift(s[1],7*ring*cos(2*pi*13*t),0);
 move(s[7],100,83,360*ease(t,.08,.77));move(s[8],145,47,12*spring(t,.4));
 move(s,100,137,1.4*ring*sin(t*56))
});
add('planner',1940,({s,move,set},t)=>{
 for(let j=0;j<3;j++){
  const at=.11+j*.19,q=beat(t,at,.25);
  move(s[4+2*j],-10,-26+23*j,0,0,0,1+.37*q);
  move(s[5+2*j],4,-26+23*j,0,0,0,1-.4*q,1);
  if(j<2){set(s[10+j],'pathLength',1);set(s[10+j],'stroke-dasharray',1-pulse(t,0,.1,at+.15)+' 1')}
 }
 move(s[12],64,6,0,0,0,1-.56*beat(t,.64,.29),1);move(s[13],31,-41,16*spring(t,.64))
});
add('lamp',2030,({s,move,fade,shift},t)=>{
 const tug=beat(t,.04,.38)+beat(t,.51,.31);
 move([s[8],s[9]],159,74,pend(t,23),0,0,1,1+.47*tug);
 fade([s[0],s[4]],1-pulse(t,.15,.22,.65)+.34*beat(t,.23,.09));
 move(s[7],126,44,60*sweep(t));shift(s.slice(4),0,tug*3)
});
add('glasses',1910,({s,move},t)=>{
 const slide=wave(t,1),read=beat(t,.25,.46);
 move(s[6],-39,9,120*sweep(t),slide*8,0,1+read*.22);
 move(s[7],35,4,180*sweep(t),slide*15,-7*slide,1+.46*read);
 move(s[8],63,-16,14*spring(t,.34));move(s,0,7,5*wave(t,2),-slide*8,0,1+.09*read)
});
add('books',2030,({s,move,shift},t)=>{
 for(let j=0;j<3;j++){
  const q=beat(t,.05+.2*j,.41);
  shift(s[j],(j===1?-16:13)*q,0);
  shift(kids(s[j])[3],0,(j===0?6:9)*q);
  if(j===2)move(s[3],83,41,11*spring(t,.62),13*q,-1*q)
 }
});
add('pencilPot',1660,({s,move},t)=>{
 for(let j=0;j<4;j++){
  const pop=beat(t,.07+.135*j,.29);
  move(s[j],70+20*j,69,14*pop*(j-1.5),0,-8*pop);
 }
 move(s[6],100,103,135*sweep(t)); move(s.slice(4,7),100,135,2*wave(t,3))
});
add('ruler',1620,({s,move,set},t)=>{
 const marks=kids(s[0]);
 for(let j=0;j<17;j++){
  const q=beat(t,.045+.038*j,.23);
  move(marks[j+2],0,-20,0,0,0,1,1+.52*q);if(q>.3)set(marks[j+2],'fill',red)
 }
 move(s[0],100,75,5*wave(t));move(s[1],60,38,120*sweep(t));move(s[2],142,102,pend(t,27))
});
add('cup',1900,(fx,t)=>{
 const {s,move}=fx,lift=beat(t,.16,.59),shine=beat(t,.33,.34);
 move([...s.slice(0,6),s[8]],100,118,4*wave(t),0,-7*lift,1,1-.04*lift);
 move(s[4],100,60,180*sweep(t),0,0,1+.25*shine);move(s[5],100,60,-120*sweep(t));
 flare(fx,t,32,68,.19,red,21);flare(fx,t,169,61,.34,milk,19)
});
// Animals. Look before turning, settle ears and clothing after the body.
add('fox',2240,(fx,t)=>{
 const {s,move,shift}=fx,look=keys(t,0,0,.12,-1,.33,-1,.41,1,.69,1,.86,0);
 shift(cut(s,6,7),look*4,0);blink(fx,cut(s,6,7),113,56,t,.31);
 move(chunk(s,4,8),113,75,6*look,0,4*Math.abs(look));
 move(s.slice(0,2),76,117,-14*wave(t,2.5));
 move(s[10],139,99,12*spring(t,.45))
});
add('walrus',2330,(fx,t)=>{
 const {s,move,shift}=fx,sniff=beat(t,.12,.21)+beat(t,.34,.17),sneeze=beat(t,.57,.27);
 blink(fx,[s[2],s[3]],100,62,t,.615);
 move(s[8],100,86,5*wave(t,6),0,-4*sniff);
 move(s[7],100,74,0,0,-3*sniff,1+.21*sniff);
 shift(chunk(s,4,7),0,-3*sniff+5*sneeze);
 move(s[9],98,32,11*spring(t,.64),0,-9*beat(t,.63,.27));
 move(s.slice(1),100,120,0,0,0,1+.05*sneeze,1+.04*sniff-.1*sneeze)
});
add('whale',2270,(fx,t)=>{
 const {s,move,set,shift}=fx,tail=wave(t,2),spray=keys(t,0,1,.17,.24,.37,.97,.57,.86,.79,1.02,1,1);
 set(s[0],'d','M147 86Q133 '+(43+15*tail)+' 186 '+(29+14*tail)+'Q186 '+(54+12*tail)+' 162 '+(63+9*tail)+'Q188 '+(60+12*tail)+' 194 '+(83+11*tail)+'Q183 '+(94+10*tail)+' 161 87Q150 139 68 133Q-5 124 18 82C51 20 112 108 147 86Z');
 move(s[4],82,98,-19*beat(t,.12,.53));move(s[9],152,78,15*tail);
 move(chunk(s,5,8),77,65,0,0,0,.5+.5*spray,spray);
 move(s[7],44,36,360*sweep(t));move(s[8],118,40,-360*sweep(t));
 blink(fx,s[2],47,91,t,.15);shift(s,0,1*wave(t,2))
});
add('raccoon',2170,(fx,t)=>{
 const {s,move,shift}=fx,look=keys(t,0,0,.1,-1,.33,-1,.41,1,.63,1,.7,0);
 shift([s[8],s[10]],look*2,-Math.abs(look));
 blink(fx,chunk(s,7,10),100,73,t,.27);
 move([s[1],s[2]],62,43,0,0,-6*beat(t,.14));
 move([s[3],s[4]],138,43,0,0,-6*beat(t,.44));
 move([...chunk(s,1,12),s[15]],100,95,9*look,0,5*beat(t,.68));
 move(s[12],100,87,0,0,-3*beat(t,.73));move(s[14],131,110,pend(t,28))
});
add('hound',2280,(fx,t)=>{
 const {s,move,set,shift}=fx,wag=sin(11*pi*t)*pulse(t,.02,.38,.97);
 set(s[0],'d','M32 95Q5 '+(86-wag*15)+' '+(14+wag*8)+' '+(59-wag*22)+'Q19 '+(83-wag*9)+' 55 73H124L134 44L173 42L181 59L148 72V130H129L123 108H64L56 130H39Z');
 const sniff=beat(t,.15,.21)+beat(t,.4,.23),head=-9*beat(t,.51,.35);
 move(s[5],128,41,18*spring(t,.59,.28,5)+7*wag);
 move(s[3],186,52,0,2*sniff,-2*sniff,1+.14*sniff);
 blink(fx,s[4],154,44,t,.38);move([...chunk(s,1,5),...s.slice(9)],141,56,head,1*sniff,2*sniff);
 shift(s[11],0,3*spring(t,.58))
});

// Holiday ornaments and wrapping
add('finial',2460,({s,move},t)=>{
 const swing=pend(t,29);
 for(let j=0;j<7;j++){
  const flash=beat(t,.08+j*.075,.27);
  move(s[5+j],46+18*j,81,0,0,0,1+.39*flash)
 }
 move(s[3],100,81,0,0,0,1-.5*Math.abs(wave(t,1.5)),1);
 move(chunk(s,0,11),100,10,swing)
});
add('topper',2250,({s,move,spark},t)=>{
 const turn=keys(t,0,0,.13,-11,.65,187,.77,177,.93,180);
 move(s[0],100,75,turn);move(s[2],100,75,-turn,0,0,1+.15*beat(t,.56,.33));
 kids(s[0]).forEach((piece,j)=>move(piece,0,0,0,0,0,1,1-.32*beat(t,.03+j*.079,.27)));
 spark(39,31,10,t,.53,milk);spark(164,56,14,t,.65,gold)
});
add('taper',2240,(fx,t)=>{
 const {s,move,draw}=fx,fire=keys(t,0,1,.18,.35,.25,.04,.33,.02,.45,1.08,.56,.87,.69,1.04,.83,.92,1,1);
 move(s[5],100,43,10*wave(t,4),0,0,fire+.06*wave(t,6),fire);
 const g=beat(t,.3,.29);if(g)draw(O.dot(100,40,3*g,gold));
 flare(fx,t,100,39,.31,gold,29)
});
add('poinsettia',2410,({s,move},t)=>{
 move(s[0],100,75,-60*sweep(t));move(s[2],100,75,120*sweep(t));
 kids(s[1]).forEach((petal,j)=>{
  const u=t-.034*j,a=keys(u,0,1,.16,.38,.43,1.12,.57,.95,.72,1);
  move(petal,0,0,-24*(1-a),0,0,a,a)
 });
 move(s[3],100,75,0,0,0,1+.63*beat(t,.55,.29))
});
add('guard',1910,(fx,t)=>{
 const {s,move,shift}=fx;
 for(let j=0;j<2;j++)shift(s[15+j],0,-10*(beat(t,.07+.22*j,.25)+beat(t,.53+.17*j,.19)));
 blink(fx,[s[8],s[9]],100,60,t,.48);
 shift(s[10],0,4*wave(t,3));move(chunk(s,12,14),100,46,pend(t,12),0,-5*beat(t,.6,.24));
 move(s[14],100,26,360*sweep(t))
});
add('cracker',1850,(fx,t)=>{
 const {s,move}=fx,pull=keys(t,0,0,.11,.5,.22,.18,.34,.85,.41,-.35,.54,.14,.69,0);
 move(s[0],100,75,0,0,0,1+.067*pull,1-.22*pull);
 move(kids(s[0])[4],0,0,180*ease(t,.34,.7));
 for(let j=0;j<2;j++){
  const x=j?166:31,y=j?104:47;
  flare(fx,t,x,y,.34+j*.027,j?blue:red);
  for(let k=0;k<6;k++){
   const u=ramp(t,.35+.014*k,.73+.03*k);
   if(u>0&&u<1)fx.draw(O.at(O.rect(-2,-4,4,8,[pink,blue,gold][k%3]),x+(j?1:-1)*(11+3*k)*u,y-(16+8*k)*sin(pi*u)+30*u,sin(pi*u),500*u))
  }
 }
});
add('mitten',1940,({s,move},t)=>{
 const hand=kids(s[3]);
 move(s[3],116,119,21*wave(t,2.5));
 move(hand[2],0,-12,-120*sweep(t));move(hand[1],0,48,0,0,0,1+.07*wave(t,3),1)
});
add('ribbon',1860,({s,move},t)=>{
 const bow=kids(s[3]),tight=keys(t,0,0,.21,1,.4,-.24,.53,.11,.75,0);
 move(cut(bow,1,2),0,0,0,0,0,1-.34*tight,1+.15*tight);
 move(bow[0],0,0,pend(t,11),0,0,1+.11*tight,1-.32*tight);
 move(bow[4],0,0,180*sweep(t),0,0,1+.65*beat(t,.3,.38))
});
// Utilities
add('loupe',2010,({s,move},t)=>{
 const glass=kids(s[0]),scan=wave(t,1);
 move(s,86,61,5*scan,31*scan,7*wave(t));
 move(glass[5],7,3,120*sweep(t),0,0,1+.26*beat(t,.28,.51));
 move(glass[4],-15,-17,0,24*scan,8*scan)
});
add('filter',1960,({s,move},t)=>{
 [61,134,88].forEach((x,j)=>{
  const q=pulse(t,.04+j*.109,.29+j*.11,.85+j*.06);
  const dx=[78,-84,47][j]*q;
  move(s[1+2*j],x,37+40*j,dx*2.6,dx,0)
 })
});
add('cog',1780,({s,move},t)=>{
 const turn=keys(t,0,0,.14,-9,.31,47,.4,45,.64,139,.82,132,1,135);
 move(s[0],100,75,turn);move(kids(s[0])[10],0,0,-turn-225*sweep(t));
 move(s[1],143,32,-turn*.08+18*spring(t,.65,.23,7)+10.8*ease(t,.71,.95))
});
add('battery',1750,({s,move,spark},t)=>{
 for(let j=0;j<3;j++){
  const q=1-pulse(t,.01+.05*(2-j),.2,.4+.17*j);
  move(s[j+3],36+41*j,78,0,0,0,q,1)
 }
 move(s[6],144,42,pend(t,12)+21*spring(t,.69));
 spark(175,49,11,t,.62,milk);spark(141,20,9,t,.69,gold)
});
add('folder',1930,({s,move},t)=>{
 const peek=keys(t,0,0,.11,-.04,.34,1,.58,.91,.76,-.03,.93,0);
 move(s[1],90,109,6*peek,-6*peek,-21*peek);
 move(s.slice(2),100,132,0,0,0,1+.046*peek,1-.26*peek);
 move(s[5],120,115,7*spring(t,.74))
});
add('link',1660,({s,move,spark},t)=>{
 const links=kids(s[0]),q=keys(t,0,0,.18,.45,.32,.38,.49,1,.59,-.11,.72,.05,.95,0);
 move(links[0],0,0,0,-12*q,0);move(links[1],0,0,0,12*q,0);
 move(links[2],0,0,0,0,0,1+.37*q,1-.23*q);spark(100,75,15,t,.53,milk)
});
add('ticket',1780,({s,move,spark},t)=>{
 const q=beat(t,.13,.51);
 move(s[1],40,0,0,-8*q,0,1-.65*q,1);
 move(chunk(s,2,4),-17,0,180*ease(t,.15,.68),0,0,1-.36*q+.14*beat(t,.46,.29));
 move(s,0,0,pend(t,13));spark(157,79,11,t,.52)
});

// Stateful illustrations use the current pose as the starting point. Never change
// a stored fraction or turn a closed/unchecked control into a completed one.
const joint=fx=>fx.select('joint')[0];
const swingAt=(fx,node,angle)=>fx.move(node,0,0,angle);
add('turntable',2570,(fx,t)=>{
 const deck=kids(fx.s[0]),arm=pulse(t,.02,.22,.95);
 swingAt(fx,joint(fx),720*ease(t,.09,.91));
 fx.move(deck[9],56,-33,11*arm+2*wave(t));
 fx.shift(deck[13],-4*beat(t,.05,.27),0);
 fx.note(57,45,t,.23,-21,-19,blue);fx.note(159,69,t,.54,21,-29,red)
});
add('cassette',2300,({select,note,move,s},t)=>{
 select('reel').forEach((reel,j)=>{
  move(reel,0,0,(j?720:1080)*sweep(t));
  move(kids(reel.parentNode.parentNode)[1],0,0,0,0,0,1+(j?1:-1)*.06*wave(t,1))
 });
 move(kids(s[0])[17],0,-34,9*wave(t,4));note(162,47,t,.21,14,-26,blue);note(34,117,t,.44,-18,-28,red)
});
add('bear',2500,(fx,t)=>{
 const nod=fx.select('nod')[0],head=kids(kids(nod)[0]);
 const beat1=beat(t,.04,.29)+beat(t,.31,.31)+beat(t,.59,.31);
 fx.move(nod,0,0,8*wave(t,2),0,beat1*6);
 fx.select('reel').forEach(el=>fx.move(el,0,0,360*sweep(t),0,0,1+.16*beat1));
 blink(fx,[head[8],head[9]],100,74,t,.25);
 fx.move(head[15],124,38,8*wave(t,5));
 fx.note(167,72,t,.14,8,-29,gold);fx.note(38,84,t,.39,-15,-40,pink);fx.note(156,66,t,.62,17,-31,milk)
});
add('festoon',2350,(fx,t)=>{
 fx.select('bulb').forEach((el,j)=>{
  const at=.075*j,b=beat(t,at,.35);
  fx.move(el,0,0,21*spring(t,.06+at,.32,5),0,0,1+.19*b,1+.09*b);
  if(b>.3)fx.set(kids(el)[1],'fill',milk)
 });
 swingAt(fx,joint(fx),180*sweep(t))
});
add('aperture',1460,(fx,t)=>{
 const close=keys(t,0,0,.12,-.1,.258,.94,.32,.94,.49,-.09,.71,0);
 fx.shift(fx.select('release'),0,6*beat(t,.02,.39));
 swingAt(fx,joint(fx),-64*close);
 fx.move(fx.select('pupil'),0,0,0,0,0,1-close);
 fx.move(fx.select('flash'),0,0,90*ease(t,.24,.61),0,0,1+1.08*beat(t,.24,.36));
 flare(fx,t,132,27,.24,milk,21)
});
add('chime',2200,(fx,t)=>{
 const bell=joint(fx),ring=pend(t,40);
 swingAt(fx,bell,ring);
 fx.shift(kids(bell)[0],13*spring(t,.17,.38,3.5),0);
 fx.move(fx.s.at(-1),100,35,-.47*ring);
 if(fx.s.length>3)for(let j=0;j<4;j++){
  const amp=wave(t,3);
  fx.shift(fx.s[j],(j%2?-1:1)*7*amp,0);fx.fade(fx.s[j],1-.7*Math.abs(amp))
 }
});
add('seal',1450,(fx,t)=>{
 const hit=keys(t,0,1,.21,1.2,.34,.88,.47,1.05,.65,1);
 fx.move(joint(fx),0,0,(hit-1)*57,0,0,hit);
 fx.move(fx.s[3],100,75,12*spring(t,.34,.28,5));
 fx.move(fx.s[5],150,42,18*spring(t,.36));
 flare(fx,t,55,66,.335,milk,16);fx.spark(140,95,10,t,.38,gold)
});
add('stocking',2120,(fx,t)=>{
 fx.move(fx.s.at(-1),141,49,pend(t,19));
 fx.move(fx.s[4],98,49,-pend(t,24));
 fx.move(fx.select('light'),0,0,0,0,-6*beat(t,.22,.41),1+.21*beat(t,.41,.3));
 fx.spark(70,51,10,t,.23,milk);fx.spark(138,28,9,t,.48,gold)
});
add('carton',1810,({s,move,shift,select},t)=>{
 const card=select('slip')[0],peek=pulse(t,.04,.31,.89);
 move(card,0,0,8*peek,0,11*beat(t,.01,.3)-6*peek);
 move(cut(s,4,5),111,79,4*wave(t,2));
 move(s[13],100,102,8*spring(t,.67),0,0,1+.14*beat(t,.66,.29));
 move(s[14],100,79,pend(t,18))
});
add('chef',2060,(fx,t)=>{
 const {s,select,move}=fx,reach=pulse(t,.13,.44,.84);
 move(select('lift'),0,0,7*reach,5*reach,-13*reach);
 move(s[16],47,109,22*reach);
 move(s[10],66,46,pend(t,17),0,-5*beat(t,.38,.36));
 move(s[8],86,75,0,0,0,1,1+.57*beat(t,.42,.31));
 blink(fx,cut(s,6,7),80,66,t,.16);fx.spark(173,86,8,t,.37,gold)
});
add('pudding',1990,(fx,t)=>{
 const {s,move}=fx,lift=beat(t,.08,.66),cake=kids(s[0]);
 move(s[12],96,101,4*lift,0,-14*lift);
 move(cake[8],-4,-53,pend(t,28));
 move(s[0],96,105,5*spring(t,.44,.22,6),0,0,1-.045*wave(t,4),1+.08*wave(t,4));
 fx.spark(61,54,10,t,.32,gold)
});
add('gingerbread',2240,({s,move,select,draw},t)=>{
 for(let j=0;j<13;j++){
  const q=beat(t,.01+.043*j,.24);
  move(s[20+j],31+11.5*j,13+Math.abs(6-j)*10,0,0,0,1+.9*q)
 }
 move(select('wheel'),0,0,360*sweep(t));
 select('pop').forEach((el,j)=>move(el,0,0,0,0,0,1+.3*beat(t,.31+j*.14,.32)));
 for(let j=0;j<3;j++){
  const u=ramp(t,.08+.16*j,.56+.16*j);
  if(u>0&&u<1)draw(O.dot(146+21*u,27-23*u,6*sin(pi*u),milk))
 }
});
add('gondola',2440,({select,move,shift},t)=>{
 const cab=select('swing')[0],x=cab.parentNode.transform.baseVal.getItem(0).matrix.e;
 const trip=(x>100?-47:47)*(ease(t,.04,.46)-ease(t,.52,.97));

 const roll=7*spring(t,.05,.32,5)-11*spring(t,.44,.32,6);
 move(chunk(kids(cab),1,8),0,3,roll);shift(cab,trip,-28*trip/99)
});
add('chalet',2430,(fx,t)=>{
 const windows=kids(joint(fx));
 windows.forEach((el,j)=>{
  const glow=beat(t,.065+j*.145,.38);
  if(glow>.28)fx.set(kids(el)[0],'fill',milk);
  fx.spark([66,87,112,132][j],95,7,t,.1+j*.145,gold)
 });
 for(let j=0;j<4;j++){
  const u=ramp(t,.04+.136*j,.56+.136*j);
  if(u>0&&u<1)fx.draw(O.dot(125+17*u+4*sin(pi*2*u),46-38*u,7*sin(pi*u),milk))
 }
 fx.move(fx.s[14],100,69,135*sweep(t))
});
add('key',2410,(fx,t)=>{
 const ring=fx.select('swing')[0],parts=kids(ring);
 swingAt(fx,ring,pend(t,16));fx.move(parts[4],-1,24,-12*spring(t,.2,.36,4));
 fx.move(parts[5],-3,24,11*spring(t,.16,.29,5));fx.move(parts[6],-1,26,pend(t,14));
 fx.spark(142,105,11,t,.33,gold)
});

add('plane',2350,(fx,t)=>{
 const jet=joint(fx),q=pulse(t,.06,.49,.94);
 fx.move(jet,0,0,-5*wave(t,1),17*q,-10*q,1-.11*q);
 fx.move(kids(jet)[2],0,6,0,0,0,1,1-.5*q);
 fx.move(fx.s[5],47,28,120*sweep(t));
 fx.shift([fx.s[2],fx.s[3]],-13*q,0)
});
add('telescope',1900,(fx,t)=>{
 const tube=joint(fx),angle=keys(t,0,0,.14,9,.39,-8,.54,2,.68,0);
 swingAt(fx,tube,angle);
 fx.shift(kids(tube).slice(7),7*beat(t,.44,.45),0);
 fx.move(fx.select('light'),0,0,90*sweep(t),0,0,1+.48*beat(t,.51,.37));
 fx.spark(144,19,10,t,.6,gold)
});
add('windsock',2310,(fx,t)=>{
 const rig=joint(fx),sock=kids(rig)[1];
 const breeze=wave(t,2);
 swingAt(fx,rig,-9*breeze);
 fx.move(kids(sock),0,0,0,0,0,1+.035*breeze,1-.076*breeze);
 kids(sock).slice(5).forEach((tail,j)=>fx.move(kids(tail),0,0,24*wave(t,4+j*.5)));
 fx.move(fx.s[6],174,117,120*sweep(t))
});
add('skate',1970,(fx,t)=>{
 const boot=joint(fx),lean=wave(t,1),glide=keys(t,0,0,.23,-12,.62,13,.94,0);
 fx.move(boot,0,45,6*lean,glide,0);
 fx.move(kids(boot)[10],11,-34,pend(t,23));
 fx.shift(fx.s[1],-8*lean,0);
 for(let j=0;j<4;j++)fx.spark(43-j*8,123-5*j,7,t,.24+.07*j,milk)
});
add('bookmark',1860,(fx,t)=>{
 const tab=joint(fx),page=kids(fx.s[0]);
 fx.move(tab,0,0,pend(t,14),0,-11*pulse(t,.05,.34,.77),1,1+.09*wave(t,2));
 for(let j=0;j<4;j++)fx.move(page[4+j],13,0,0,0,0,1-.75*beat(t,.1+j*.154,.27),1);
 fx.move(page[3],-34,-24,144*sweep(t));fx.spark(151,43,9,t,.68,gold)
});
add('hourglass',2560,(fx,t)=>{
 const sand=joint(fx),parts=kids(sand);
 const turn=keys(t,0,0,.12,-9,.35,185,.42,180,.64,180,.88,365,.97,360);
 fx.move(sand,0,0,turn,0,0,1-.12*(Math.abs(sin(pi*turn/90))));
 // Grains roll towards the waist as the vessel turns, then settle
 // one row at a time. Return each grain to its own stored side.
 for(let j=0;j<21;j++){
  const grain=parts[1+j],y=Number(grain.getAttribute('cy')),x=Number(grain.getAttribute('cx'));
  const rank=Math.floor((Math.sqrt(8*j+1)-1)/2);
  const depart=.14+.017*rank,arrive=.71+.018*rank;
  const pour=ease(t,depart,depart+.25)-ease(t,arrive,arrive+.19);
  const ry=y<0?44-7.5*(5-rank):-7-rank*7.5;
  const pinch=1-Math.abs(pour*2-1);
  fx.shift(grain,-x*pinch,(ry-y)*pour);
 }
 fx.move(fx.s[2],31,66,-turn)
});
add('wreathCheck',1850,(fx,t)=>{
 const wreath=kids(fx.s[0]);
 for(let j=0;j<16;j++)swingAt(fx,kids(wreath[1+j])[0],19*beat(t,.035+j*.04,.27));
 for(let j=0;j<6;j++)fx.move(kids(wreath[j+17])[0],0,-49,0,0,0,1+.23*beat(t,.04+j*.115,.29));
 fx.move(joint(fx),0,0,0,0,0,1+.19*beat(t,.66,.29));fx.move(fx.s[1],100,110,pend(t,13))
});
add('latch',1550,(fx,t)=>{
 const q=beat(t,.09,.42),jiggle=6*spring(t,.24,.21,7);
 fx.move(joint(fx),0,0,jiggle,0,-6*q);
 fx.move(cut(fx.s,7,8),100,91,27*q-2*jiggle);
 for(let j=0;j<6;j++)fx.move(fx.s[9+j],65+14*j,121,0,0,-4*beat(t,.32+j*.062,.22));
 fx.move(fx.s[15],139,65,pend(t,18))
});
add('hearth',2620,(fx,t)=>{
 const flame=joint(fx),outer=kids(flame)[0];
 fx.move(outer,0,0,6*wave(t,3),0,0,1-.12*wave(t,4),1+.12*wave(t,5));
 fx.move(kids(flame)[1],0,0,-9*wave(t,4),0,0,1,1+.21*wave(t,4.5));
 for(let j=0;j<3;j++)fx.move(kids(fx.s[20+j])[1],0,-18,13*wave(t,3+j));
 for(let j=0;j<7;j++){
  const q=ramp(t,.03+j*.089,.45+j*.089);
  if(q>0&&q<1)fx.draw(O.dot(100+14*sin(j+4*q),111-47*q,2.5*sin(pi*q),j%2?gold:milk))
 }
});
add('hare',2420,(fx,t)=>{
 const {s,move,shift,select}=fx;
 const reach=keys(t,0,0,.15,-.16,.35,1,.46,.85,.57,1,.77,0);
 move(s[19],85,106,27*reach,6*reach,0);
 move(s[8],68,54,13*spring(t,.19,.33,4));
 move(s[9],83,54,-18*spring(t,.24,.3,5));
 shift(chunk(s,8,14),4*reach,-1.2*reach);
 blink(fx,s[11],95,59,t,.71);
 move(s[4],28,111,0,0,-5*beat(t,.58,.3));
 select('pop').forEach((box,j)=>move(box,0,0,(3+j*2)*spring(t,.32+.047*j,.28,5),0,-4*beat(t,.33+.055*j,.29)))
});
add('robin',2260,(fx,t)=>{
 const house=fx.select('swing')[0],bird=fx.select('chirp')[0];
 swingAt(fx,house,pend(t,8));
 if(!bird){fx.move(kids(house)[7],0,80,180*sweep(t));return}
 const parts=kids(bird),sing=beat(t,.1,.21)+beat(t,.32,.26)+beat(t,.63,.21);
 fx.move(bird,0,21,-6*sing,0,-3*sing);
 fx.move(parts[4],16,1,-9*sing,0,0,1+.18*sing,1+sing);
 fx.move(parts[5],-16,0,42*sing);
 blink(fx,cut(parts,2,3),7,-5,t,.52);
 [.11,.33,.64].forEach((at,j)=>fx.note(133,77,t,at,33+j*4,-35,j===1?blue:red))
});
add('stag',2240,(fx,t)=>{
 const {move,select}=fx,body=select('leap')[0],stride=wave(t,2.3);
 const deer=kids(kids(body)[0]);
 const rise=pulse(t,.16,.44,.74);
 move(body,0,0,-3*wave(t,1),9*wave(t,1),6*beat(t,.04,.22)-12*rise+5*beat(t,.68,.23));
 select('kick').forEach((leg,j)=>move(leg,0,0,[28,-32,-27,36][j]*stride));
 move(deer[4],61,82,18*wave(t,4));move(deer[11],137,68,16*wave(t,3));
 move(deer[6],139,50,15*spring(t,.69));fx.spark(176,45,10,t,.31,milk)
});
add('ornaments',3160,(fx,t)=>{
 const lengths=[48,109,68,101,40];
 fx.select('pendant').forEach((pendant,j)=>{
  const lag=.052*j,period=.43*Math.sqrt(lengths[j]/100);
  const dir=j<2?-1:1;
  const arc=dir*(-2.7*beat(t,lag,.18)+[8,8,14,8,8][j]*spring(t,lag+.079,period,4.1));
  swingAt(fx,pendant,arc);
  const glass=kids(pendant)[1];swingAt(fx,kids(glass),-arc*.42)
 });
 fx.spark(77,43,10,t,.27);fx.spark(158,81,9,t,.47)
});
add('fir',2470,(fx,t)=>{
 const {s,move,select,spark}=fx;
 for(let j=0;j<3;j++)move(s[7+j],100,112-j*26,4*spring(t,.12+.08*j,.37,5),0,2*wave(t,3));
 select('bauble').forEach((el,j)=>{
  const lag=.078*j;
  move(el,0,-11,21*spring(t,.18+lag,.23,5),0,0,1+.16*beat(t,.15+lag,.22))
 });
 move(joint(fx),0,0,144*ease(t,.43,.93),0,0,1+.21*beat(t,.65,.28));
 spark(118,17,8,t,.62,gold);spark(72,39,11,t,.72,milk)
});

O.performance=Object.freeze({mount,keys:Object.freeze(Object.keys(scores)),reduced:reduce});
})(globalThis.ChristmasOptical);

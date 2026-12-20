// Festive accents. Geometry is local to each slot. Load art.js first, motion.js for swing().
(function(O){
'use strict';
const {at,anim,rect,dot,path,line,spin,star,shine,times,fill,globe,drop,svg}=O;
const {milk,red,pink,ice,blue,pine,green,brown}=O.palette;
const brass='#fbaa24', lemon='#ffda35';
const ribbon=(color,light)=>path('M0 0Q-19 -19 -21 -6T0 1Q19 9 21 -6T0 0',color)+
  path('M-3 -1Q-16 -12 -17 -6T-3 -1M3 -1Q16 -12 17 -6T3 -1',light)+
  path('M-3 0L-14 17L-7 15L-4 19L1 1L6 18L10 13L16 14L3 0',color)+rect(-4,-4,8,8,color,2);
const flake=(x,y,r,c)=>at(spin(6,()=>line('M0 0V-18M-5 -14L0 -9L5 -14',c,2.5)),x,y,r/18);
function pendant(x,y,length,r,kind=0,a=red,b=milk,thread=brass){
  // y is the fixed pivot. length ends at the center of the ornament.
  const ornament=kind==='star'?star(0,0,53,a,5,.56)+star(0,0,30,b,5,.44)+shine(0,0,12,a):
    kind==='flake'?dot(0,0,50,a)+flake(0,0,40,b):
    kind==='finial'||kind==='drop'?drop(a,b,kind==='finial'):
    kind==='bell'?dot(0,34,10,b)+path('M-43 25C-25 6 -40 -40 0 -40S25 6 43 25',a)+
      rect(-47,23,94,12,b,5)+star(0,-6,18,b,5,.48):globe(a,b,kind);
  const cap=kind==='star'?'':rect(-10,-61,20,14,brass,3)+rect(-6,-60,4,12,lemon);
  const body=at(cap+ornament,0,length,r/50);
  return at(anim(line('M0 0V'+(length-r*.72),thread,1.18)+body,'pendant'),x,y);
}
// A quadratic swag with optically spaced beads. The same curve anchors every hanging thread.
function garland(width,sag,items,{cord=pine,beads=[],count=Math.round(width/9)}={}){
  const height=x=>4*sag*x/width*(1-x/width);
  const wire=line('M0 0Q'+width/2+' '+sag*2+' '+width+' 0',cord,1.6);
  const chain=beads.length?times(count,j=>{
    const x=(j+.5)*width/count;
    return dot(x,height(x),j%2?1.65:2.45,beads[j%beads.length]);
  }):'';
  return wire+chain+items.map(([x,length,r,kind,a,b])=>pendant(x,height(x),length,r,kind,a,b,cord)).join('');
}
// One branch with its stem at the origin. Mirror the branch for a tied pair.
function branch(x,y,scale=1,angle=0,dark=pine,light=green){
  const needles=times(9,i=>{
    const u=i*7,v=-.003*u*u,h=18-i*.95;
    return at(path('M0 0Q5 -10 20 -'+h+'Q14 -5 0 1',i%2?dark:light)+
      path('M0 0Q6 9 23 '+h+'Q17 3 0 -1',i%2?light:dark),u,v,1,-i*2.15);
  });
  return at(line('M0 0Q34 1 74 -16',dark,2.6)+needles,x,y,scale,angle);
}
function spray(x,y,scale=1,angle=0){
  return at(branch(0,0,.94,0)+branch(0,0,.67,42)+branch(0,0,.71,-34)+
    O.sprig(15,0,.58,75)+dot(1,-4,6,red)+dot(6,5,5,brown)+dot(7,4,4.5,red),x,y,scale,angle);
}
function parcel(x,y,w,h,paper=fill('hot'),tape=red){
  return at(rect(-w/2,-h,w,h,paper,1)+rect(-w/2-1,-h-1,w+2,h*.2,paper,1)+
    rect(-w/2,-h*.8,w,1.3,'#290e312f')+rect(-w*.095,-h,w*.19,h,tape)+
    at(ribbon(tape,milk),0,-h-1,w/61),x,y);
}
function cottage(x,y,scale=1,wall=red,roof=brown){
  return at(rect(8,-43,6,20,roof)+rect(7,-44,8,4,milk,2)+
    path('M-20 0V-25L0 -44L20 -25V0Z',wall)+
    line('M-23 -24L0 -45L23 -24',roof,6)+line('M-24 -27L0 -48L24 -27',milk,5)+
    dot(0,-28,4,lemon)+rect(-4,-15,8,15,roof,2)+
    times(2,i=>at(rect(-5,-6,10,12,lemon,1)+line('M0 -6V6M-5 0H5',wall,1.5)+rect(-6,6,12,2,milk,1),i?12:-12,-14)),x,y,scale);
}
// Ready-to-place scenes. The viewBox keeps balls round as the host changes width.
function cluster(host,name='eco-cluster'){
  const drops=pendant(17,17,37,11,3,red,milk,pine)+
    pendant(46,17,70,18,0,pine,green,pine)+
    pendant(20,17,106,13,'finial',red,pink,brown)+
    pendant(74,17,134,11,'star',lemon,red,brown);
  const knot=line('M15 17H75',pine,2)+branch(44,17,.51,184)+
    branch(44,17,.51,15)+at(ribbon(red,pink),44,16,.67);
  return mount(host,name,drops+knot+shine(66,113,5,brass),96,168);
}
function village(host,name='eco-village'){
  const houses=cottage(50,52,.62,red,brown)+cottage(87,54,.9,blue,pine)+
    cottage(167,54,.73,red,brown)+cottage(193,51,.44,brown,red);
  const trees=O.trees(19,53,42,pine)+O.trees(118,54,32,green)+
    O.trees(134,52,44,pine)+O.trees(220,54,39,green);
  const snow=path('M0 52Q40 44 112 52T240 48V64H0Z',ice)+
    path('M0 55Q74 64 148 54T240 56V64H0Z',milk);
  return mount(host,name,houses+trees+snow+shine(60,12,6,lemon)+flake(192,12,7,ice),240,64);
}
function swing(slot,amplitude=9){
  if(!O.motion||slot.closest('.eco-offscreen')||!slot.getClientRects().length)return;
  slot.querySelectorAll('.eco-pendant').forEach((node,i)=>{
    O.motion.swing(node,amplitude*(i%2?-1:1),1180+110*(i%4),i*32);
  });
}
function mount(host,name,body,width,height){
  const slot=document.createElement('span');
  slot.className='eco-decor '+name;
  slot.setAttribute('aria-hidden','true');
  slot.style.cssText='display:block;position:absolute;pointer-events:none;aspect-ratio:'+width+'/'+height;
  slot.innerHTML=svg(body,width,height);
  host.append(slot);
  return slot;
}
O.decor=Object.freeze({pendant,garland,branch,spray,ribbon,parcel,cottage,flake,cluster,village,mount,swing});
})(globalThis.ChristmasOptical);

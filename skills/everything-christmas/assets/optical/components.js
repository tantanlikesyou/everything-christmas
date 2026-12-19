// Optional, state-driven Optical parts. Load after art.js. Each function returns SVG markup.
(function(O){
'use strict';
const {at,anim,svg,globe,dot,rect,star,shine,line,fill,oval,path,spin,trees,times,sprig}=O;
const {milk,red,pink,blue,navy,ice,pine,green,brown,gold,mint}=O.palette;
const clip=(x,lo,hi)=>Number.isFinite(x)?Math.min(hi,Math.max(lo,x)):lo;

// The colored center can double as the selected mark behind a numeric label.
function mintDisc(active=true) {
  return svg(at(anim(at(globe(active?red:blue,milk,3),0,0,.46)+dot(0,0,15,active?brown:navy),'medallion'),24,24),48,48);
}
function token(front=true) {
  const rim=front?brown:navy,body=front?pink:ice;
  return svg(at(dot(0,0,97,rim)+dot(0,0,94,front?gold:mint)+
    spin(42,i=>path('M-2 -93H5L2 -79H-4Z',i%2?red:rim))+
    dot(0,0,80,rim)+dot(0,0,78,body)+spin(36,i=>i%3?dot(0,-73,1.4,rim):star(0,-73,4,rim,6,.36))+
    (front?at(anim(O.create({ice:milk}).pony(),'rocker'),0,0,.62):at(O.cardinal(),-57,-50,.55)),100,100),200,200);
}
// Data columns keep exact relative height. The wick and flame are ornaments, not data.
function candles(values,selected=-1) {
  const nums=values.map(n=>Math.max(0,Number.isFinite(n)?n:0));
  const top=Math.max(1,...nums),width=40*Math.max(1,nums.length);
  return svg(nums.map((n,i)=>{
    const h=n*100/top,c=[pink,ice,mint,gold][i%4];
    const flame=anim(path('M0 0C-23 -4 -6 -26 -3 -33Q-2 -23 5 -25C8 -21 22 -4 0 0Z',red)+
      path('M0 0Q-10 -6 0 -19Q11 -4 0 0Z',gold)+shine(0,-4,4,milk),'flame');
    return at(rect(-13,-h,26,h,c,Math.min(h/2,3))+
      times(Math.floor(h/18),j=>path('M-13 '+(-j*18-3)+'l26 -10v-5l-26 10Z',i%2?red:blue))+
      line('M0 '+(-h)+'v-7',milk,2)+(selected===i?at(flame,0,-h-6,.85):''),20+i*40,142);
  }).join(''),width,144);
}
// True progress, e.g. elapsed fraction, with room for both endpoints.
function garland(progress=0) {
  const x=clip(progress,0,1)*280;
  return svg(line('M20 8H300',ice,2)+line('M20 8h'+x,pine,3)+
    times(15,i=>{const u=i*20;if(Math.abs(u-x)<17)return '';
      return at(line('M0 8V19',pine,1.6)+oval(0,23,3.5,6,u<=x?[red,blue,green][i%3]:ice),20+u,0)})+
    O.hanging(20+x,27,14,O.cap+globe(red,milk,3),0,8),320,45);
}
function chorusStrip(){
  return svg(line('M0 76Q94 95 191 83T384 85',mint,1.4)+at(O.chorus(),124,0,.64)+
    O.hanging(43,37,17,O.cap+globe(ice,blue,0),2)+O.hanging(333,52,24,O.drop(pink,red,1),-13),384,116);
}
function snowDome(i=0) {
  const k=Math.trunc(clip(i,0,2));
  return svg(rect(0,0,360,300,[navy,pine,brown][k])+
   O.stars(milk,[[33,126,6],[285,44,4],[329,176,6],[88,54,5],[175,24,7]])+
   O.hanging(38,62,21,O.cap+globe(pink,red,0),-12)+O.hanging(324,82,17,O.drop(mint,pine,1),12)+
   path('M0 212Q141 151 360 241V300H0Z','#6263fb')+path('M0 250Q230 149 360 191V300H0Z',pink)+
   trees(44,243,92,pine)+trees(311,237,113,green)+trees(337,246,72,pine)+
   path('M0 218Q97 245 187 224T360 246V300H0Z',ice)+
   path('M0 269Q157 223 252 258T360 241V300H0Z',milk)+at(O.globeScene(k),45,36,1.35),360,300);
}
function drummer(i=0) {
  return svg(at(O.drummer(Math.trunc(clip(i,0,4))),95,5,.85)+
    O.hanging(46,54,25,O.cap+globe(pink,red,3),-7)+O.hanging(313,50,20,O.drop(mint,blue,1),8)+
    O.stars(gold,[[75,88,9],[262,28,7],[309,118,8],[38,139,6]]),360,155);
}
// A load tells the story of a quantity change. Keep the exact count in HTML.
function delivery(count=0) {
  const n=Math.floor(clip(count,0,999));
  const wheel=atX=>at(dot(0,0,17,navy)+dot(0,0,12,milk)+
    anim(spin(7,()=>path('M0 0Q-2 -8 0 -12L5 -10.9Q1 -6 0 0',red)),'spokes')+dot(0,0,4,navy),atX,109);
  const parcel=(x,y,s,a,b)=>at(anim(
    rect(-15,-23,30,23,a,1)+rect(-16,-25,32,6,a,1)+rect(-3,-24,6,24,b)+
    line('M0 -24C-1 -40 -23 -29 0 -24C1 -39 20 -34 0 -24',b,3),'cargo'),x,y,s);
  const fir=at(anim(line('M0 -7V9',brown,6)+path('M0 -100L-19 -68H-10L-30 -42H-18L-42 -7H42L18 -42H30L10 -68H19Z',pine)+
    path('M0 -100L-19 -68H-10L-30 -42H-18L-42 -7H0Z',green)+
    line('M-16 -69Q0 -58 15 -69M-24 -44Q0 -30 26 -44',milk,2)+
    [[-11,-60],[11,-51],[-21,-28],[18,-24],[2,-82]].map(([x,y],i)=>dot(x,y,4.6,[pink,gold,red,ice,pink][i])).join('')+
    star(0,-100,13,gold,6,.52),'firload'),114,52,.83,-78);
  const cargo=parcel(133,67,.85,fill('tab'),blue)+(n?parcel(107,68,.8,pink,brown):'')+
    (n>1?parcel(121,42,.67,fill('mint'),pine):'');
  const chassis=rect(33,94,174,14,brown,6)+rect(32,65,116,35,red,4)+
    rect(34,72,113,19,fill('mint'))+
    path('M141 101V36Q141 30 148 30H171Q181 30 187 44L195 68Q210 70 210 82V101Z',red)+
    path('M150 39H173Q179 40 182 50L187 65H150Z',navy)+
    path('M155 39H161L171 65H165ZM165 39H168L178 65H175Z',ice)+
    rect(134,27,46,7,brown,3)+rect(202,77,9,12,gold,3)+rect(201,97,17,7,navy,3)+
    rect(28,96,15,8,navy,3)+rect(33,80,6,10,gold,2)+rect(150,70,11,3,milk,1.5)+
    star(177,82,11,milk,7,.4)+line('M54 66L64 34M94 67L84 38',brown,3);
  return svg(O.stars(blue,[[32,61,6],[106,13,5],[202,42,7]])+
    anim(line('M6 81H23M16 90H23M18 73H27',red,2.7),'rush')+
    line('M28 126H218',navy,2)+anim(anim(fir+cargo+chassis,'bed')+wheel(66)+wheel(175),'truck'),232,134);
}

// Two parcels with separate bows. Counts change the wrapping, never the price.
function parcels(count=0) {
  const n=Math.floor(clip(count,0,Number.MAX_SAFE_INTEGER));
  const pack=(x,y,z,a,paper,c,fold)=>{
    const loop=path('M-1 1C-24 -39 -65 -32 -40 -8Q-32 -1 -1 1M-6 -3Q-38 -8 -38 -17Q-35 -27 -6 -3',c,'fill-rule="evenodd"')+
      path('M-5 -2Q-23 -17 -36 -17Q-34 -23 -21 -17Z',fold);
    const tails=path('M0 -2Q-23 6 -14 32Q-10 45 -27 52L-18 55L-19 64Q4 50 -4 26Q-10 10 0 -2M3 -3Q19 3 23 23Q26 35 37 38L30 42L31 52Q15 42 15 22Q14 8 3 -3',c);
    const bow=at(anim(tails+loop+O.group(loop,'scale(-1 1) rotate(-8)')+rect(-7,-6,14,10,c,3)+line('M-4 -3V1',fold,2),'knot'),0,-26);
    return at(anim(rect(-40,-18,80,55,paper)+path('M-40 -12H40V-6L-40 -10Z',navy,'opacity=".28"')+
      rect(-44,-26,88,14,paper)+rect(-6,-26,12,63,c)+bow,'parcel'),x,y,z,a);
  };
  return svg(O.stars(red,[[22,39,11],[54,14,5],[173,115,10]])+star(188,30,8,blue,8,.27)+
    pack(123,66,1.05,11,fill(['hot','fir','tab'][n%3]),blue,ice)+
    pack(61,97,.86,-12,fill('bar'),red,pink)+shine(110,125,7,blue),200,144);
}

// Airmail folds, ribbon contrails and a pressed wax star.
function airmail(ready=false) {
  const slip=rect(-48,-30,96,60,blue,3)+rect(-46,-28,92,56,milk,2)+
    times(9,i=>at(path('M0 0h5l-3 5h-5Z',i%2?red:blue),-39+10*i,-28)+
      at(path('M0 0h5l-3 5h-5Z',i%2?blue:red),-39+10*i,23))+
    path('M-45 -22L0 10L45 -22V22H-45Z','#ffd1db')+
    path('M-45 22L0 -7L45 22Z',milk)+line('M-44 21L0 -7L44 21',blue,1.3)+
    path('M-44 -22L0 11L44 -22Z',milk)+line('M-44 -22L0 11L44 -22',blue,2);
  const seal=at(anim(spin(12,()=>dot(0,-11,3.9,ready?pine:red))+dot(0,0,12,ready?pine:red)+
    star(0,0,10,gold,ready?8:4,.38),'wax'),0,6);
  const stream=path('M0 48C39 78 52 12 103 42L102 64C54 31 26 86 0 48',red)+
    path('M1 50C36 81 63 1 102 37L93 47C56 25 33 86 1 50',pink)+
    path('M12 78C38 85 49 43 91 69Q54 59 33 82Z',blue);
  return svg(stream+O.stars(blue,[[48,21,8],[170,68,10],[27,38,4]])+
    star(76,86,6,red,6,.32)+at(anim(slip+seal+sprig(41,-16,.49,28),'dispatch'),111,54,1,-12),200,102);
}

// The flag rotates around its rivet. The slot is a mask for incoming mail.
function postbox(ready=false) {
  const fir=(x,y,z)=>at(path('M0 -70L-17 -38H-10L-25 -15H-16L-30 0H30L16 -15H25L10 -38H17Z',pine)+
    line('M0 -60V2M-9 -35L0 -27L9 -35M-14 -14L0 -5L14 -14',mint,2)+star(0,-68,9,gold,5,.46),x,y,z);
  const letter=at(anim(rect(-19,-12,38,24,milk)+line('M-19 -12L0 2L19 -12',red,2)+dot(0,2,4,red),'dispatch'),94,40,1,ready?-12:10);
  const flag=at(anim(rect(-3,-35,6,36,navy)+path('M0 -35H26L20 -27L26 -19H0Z',blue),'flag'),124,59,1,ready?0:61);
  return svg(fir(50,84,.92)+fir(154,85,.7)+fir(173,86,.45)+
    rect(74,20,51,68,red,4)+rect(72,79,55,8,brown)+rect(68,83,63,7,navy,3)+
    path('M69 27Q70 8 99 8Q128 8 130 27Z',red)+
    path('M68 23Q71 4 98 5Q127 3 131 23Q125 20 121 24Q112 30 107 20Q90 15 85 22Q79 27 68 23Z',milk)+
    rect(67,25,65,6,brown,3)+rect(80,36,39,12,brown,3)+letter+
    rect(74,45,51,33,red)+rect(79,44,41,5,brown,2)+rect(83,54,32,18,milk,1)+
    star(99,63,8,red,8,.34)+flag+dot(124,59,5,gold)+dot(124,59,2,navy)+
    path('M6 90Q42 75 90 90Q166 80 194 91Q128 102 6 90',milk)+
    O.stars(blue,[[14,57,5],[64,14,5],[160,24,6],[184,52,4]]),200,102);
}

function starTrail(){
  return svg(anim(path('M5 29Q42 36 84 8Q60 31 5 29',ice)+
    path('M15 36Q52 35 75 20Q48 39 15 36',pink)+shine(83,10,10,gold)+shine(36,17,4,milk),'comet'),100,44);
}
function respond(slot,part,index=0){
 const M=O.motion;
 if(!M || !slot || M.reduced.matches)return;
 if(part==='delivery'){
   const dir=index<0?-1:1;
   M.play(slot.querySelector('.eco-truck'),[{translate:-11*dir+'px 0'},{translate:5*dir+'px 0'},{translate:'0 0'}],650);
   M.play(slot.querySelector('.eco-bed'),[{translate:'0 2px'},{translate:'0 -3px'},{translate:'0 0'}],560);
   slot.querySelectorAll('.eco-spokes').forEach(n=>M.rotate(n,[-155*dir,0],690));
   M.rotate(slot.querySelector('.eco-firload'),[0,7,-3,0],700);
   M.play(Array.from(slot.querySelectorAll('.eco-cargo')).pop(),[{translate:'0 -15px',opacity:.2},{translate:'0 3px'},{translate:'0 0'}],550);
 }
 if(part==='parcels'){
   slot.querySelectorAll('.eco-parcel').forEach((p,i)=>M.play(p,[
     {translate:'0 -14px',rotate:'-9deg'},{translate:'0 3px',rotate:'5deg'},{translate:'0 0',rotate:'0deg'}],490,'0 0',i*60));
   slot.querySelectorAll('.eco-knot').forEach((n,i)=>M.rotate(n,[0,15,-9,5,0],650,'0 0',90+i*60));
 }
 if(part==='airmail'||part==='postbox'){
   const mail=slot.querySelector('.eco-dispatch');
   M.rotate(slot.querySelector('.eco-flag'),[0,-64,8,0],780);
   M.rotate(slot.querySelector('.eco-wax'),[-105,0],520);
   if(!index)M.rotate(mail,[0,10,-6,0],540);
   else {
     const away=part==='airmail'?'72px -32px':'0 28px';
     M.play(mail,[{translate:'0 0'},{translate:away,opacity:0,offset:.45},
       {translate:'-30px -18px',opacity:0,offset:.49},{translate:'0 0',opacity:1}],800);
   }
 }
 if(part==='starTrail')M.play(slot.querySelector('.eco-comet'),[{translate:'-22px 10px',opacity:0},{opacity:1,offset:.35},{translate:'0 0',opacity:1}],650);
 const key={drummer:'drum',snowDome:'globe',chorusStrip:'music',garland:'air',token:index?'wind':'advent'}[part];
 if(key)M.respond(slot,key,index);
 if(part==='snowDome'||part==='drummer')M.respond(slot,'air',index);
 if(part==='chorusStrip')M.play(slot.querySelector('.eco-notes'),[{translate:'0 0'},{translate:'6px -16px',opacity:0},{translate:'0 0'}],650);
 if(part==='mintDisc')M.rotate(slot.querySelector('.eco-medallion'),[-135,0],400);
 if(part==='candles')M.pop(slot.querySelector('.eco-flame'),1.35);
}
O.parts=Object.freeze({mintDisc,token,candles,garland,chorusStrip,snowDome,drummer,delivery,parcels,postbox,airmail,starTrail,respond});
})(globalThis.ChristmasOptical);

// Transparent 200 x 150 interaction illustrations. All progress is normalized.
(function(O){
'use strict';
const {svg,at,anim,spin,times,path,rect,oval,dot,star,shine,line,fill,globe,sprig,stars,trees}=O;
const {red,hot,blue,pink,milk,ice,navy,mint,gold,pine,green,brown}=O.palette;
const arc=(x,y,r,a,b,c,w)=>line('M'+(x+r*Math.sin(a))+' '+(y-r*Math.cos(a))+'A'+r+' '+r+' 0 '+(b-a>Math.PI?1:0)+' 1 '+(x+r*Math.sin(b))+' '+(y-r*Math.cos(b)),c,w);
const snow=(x,y,s,c)=>at(spin(6,()=>line('M0 0V-23M-6 -19L0 -13L6 -19',c,3)),x,y,s);
const ring=(r,c,w)=>arc(0,0,r,0,6.282,c,w);
const trim=(x,y,s)=>at(sprig(0,0,.57,22),x,y,s);
const joint=(piece,x,y,angle=0,z=1)=>at(anim(piece,'joint'),x,y,z,angle);
const lucid=()=>stars(blue,[[25,57,8],[174,42,7],[148,122,5]]);
// Shared cut-paper details. Keep each silhouette independent of the gallery color.
const rosette=(x,y,r,c,d)=>at(spin(8,()=>path('M0 0Q-42 -36 0 -50Q42 -36 0 0',c)+
  path('M0 -6Q-12 -24 0 -37Q12 -24 0 -6',d))+dot(0,0,10,gold),x,y,r/50);
const branch=(x,y,a,z=1)=>at(line('M0 0Q10 -19 0 -45',pine,2)+times(5,i=>at(
  path('M0 0Q-13 -2 -18 -15Q-5 -14 0 0M0 0Q12 -3 16 -17Q4 -14 0 0',i%2?green:pine),
  Math.sin(i*.8)*4,-i*8,1-i*.09))+path('M0 -37Q-7 -49 0 -62Q8 -53 0 -37',green),x,y,z,a);
const drawings={
  festoon(t){
    const curve=x=>32+42*(1-((x-100)/94)**2);
    const bulbs=times(7,i=>{
      const x=19+i*27, y=curve(x);
      const bulb=rect(-4,0,8,7,'#f7b13c',1)+path('M0 32Q-18 8 0 6Q18 8 0 32',i<=6*t?[gold,pink,mint][i%3]:'#987699')+
        line('M-4 16Q-5 12 -2 11',milk,1.4);
      return at(anim(bulb,'bulb'),x,y,1,(i-3)*-4);
    });
    const x=19+t*162;
    return line('M6 32Q100 116 194 32',pink,2)+
      stars(milk,[[45,34,8],[143,119,5],[97,128,7],[157,25,5]])+bulbs+
      joint(star(0,0,15,gold,8,.4)+star(0,0,9,red),x,curve(x)-17);
  },
  // Five independently hung shapes. Rotate at each thread, not the glass.
  ornaments(t){
    const set=[
      [23,48,19,O.drop(pink,red,0)],[47,109,28,O.cap+globe(ice,blue,1)],
      [90,68,39,O.drop('#ff812a',red,1)+rosette(0,0,21,pink,brown)],
      [147,101,34,O.cap+globe(mint,pine,0)],[169,40,22,O.cap+globe(milk,red,3)]];
    return stars(milk,[[11,87,5],[51,51,6],[118,34,7],[183,69,6],[94,122,10]])+
      set.map(([x,y,r,body],i)=>{
        const angle=(t-.5)*[9,-9,10,-11,7][i];
        const pendant=line('M0 0V'+(y-r*1.4),'#ffb159',1.4)+at(body,0,y,r/50);
        return at(anim(pendant,'pendant'),x,3,1,angle);
      }).join('');
  },
  fir(t){
    const boughs=times(3,i=>at(path('M0 -49Q20 -14 61 0Q43 18 22 5Q0 25 -22 5Q-46 19 -61 0Q-20 -14 0 -49',i===1?'#087952':pine)+
      line('M-55 2Q-30 -12 0 4Q31 -13 55 2','#a1d67e',1.8)+
      times(5,j=>dot((j-2)*20,j%2?-4:2,2.1,milk)),100,112-i*26,1-i*.2));
    const toys=[[101,50,9],[79,77,11],[121,77,11],[60,105,10],[100,108,13],[140,105,10]];
    return rect(82,116,36,23,fill('hot'))+rect(77,116,46,8,red)+
      stars(red,[[38,34,8],[150,47,7],[24,98,4],[171,88,9]])+
      branch(100,74,0,.82)+boughs+at(anim(star(0,0,19,red,10,.42)+star(0,0,13,gold,5,.55),'joint'),100,24)+
      toys.map(([x,y,r],i)=>i<Math.round(t*6)?at(anim([O.jewel(0,0,r,red,pink,1),rosette(0,0,r,gold,red),O.jewel(0,0,r,ice,blue,3)][i%3],'bauble'),x,y):dot(x,y,3,milk)).join('');
  },
  turntable(t){
    const disc=dot(0,0,55,'#24132d')+times(7,i=>ring(26+i*4.2,'#605283',.85))+
      path('M0 0L-51 -18L-37 -40ZM0 0L51 18L37 40Z','#48427e')+
      spin(8,i=>star(0,-41,i%2?3:6,i%2?pink:milk,4,.22))+
      at(globe(red,pink,3),0,0,.51)+dot(0,0,7,gold)+dot(0,0,2,navy);
    const needle=line('M0 0V40L-17 57',navy,9)+line('M0 0V40L-17 57',milk,4)+at(rect(-7,-14,14,25,gold,3),-18,57,1,45);
    return at(rect(-83,-59,166,124,brown,11)+rect(-83,-62,166,119,red,11)+
      rect(38,-62,35,119,pink)+times(5,i=>rect(43+i*5,21,2,9,brown))+
      joint(disc,-21,-2,t*360)+at(needle,56,-33,1,7+t*21)+dot(56,-33,12,navy)+dot(56,-33,6,milk)+
      rect(42,36,26,10,brown,6)+dot(48+14*t,41,6,gold)+star(-71,-49,8,milk,6,.35),100,76,1,-5);
  },
  chalet(t){
    const window=(x,y,i)=>at(rect(-6,-11,12,20,i<1+Math.round(3*t)?gold:'#451131',6)+rect(-6,0,12,10,i<1+Math.round(3*t)?gold:'#451131')+
      line('M0 -11V10M-6 -2H6',brown,1.5)+line('M-7 10H7',milk,2),x,y);
    return stars(milk,[[32,21,5],[65,37,3],[102,17,12],[154,33,5],[179,58,4]])+
      path('M6 115Q28 79 92 100T194 95Q176 137 42 132Z','#819cfd')+
      trees(149,115,81,pine)+trees(172,116,51,green)+rect(120,48,10,38,brown)+rect(118,46,14,5,milk,2)+
      path('M48 87L100 37L149 86V118H48Z',red)+path('M100 37L149 86V118H100Z','#bb182e')+
      path('M33 91L94 31Q101 25 108 32L163 89L146 89L100 47L52 91Z',milk)+
      line('M50 89L100 45L147 89',brown,3)+rosette(100,69,11,milk,red)+
      joint([65,86,112,133].map((x,i)=>window(x,99,i)).join(''),0,0)+trees(34,122,78,pine)+
      path('M6 122Q36 102 92 118T192 114Q143 155 6 122',milk)+path('M51 124Q83 120 119 131L94 132Z',ice);
  },
  skate(t){
    const boot=path('M-43 -46H9Q7 -10 37 0C51 5 75 -4 74 24H-48Q-53 12 -43 -12Z',milk)+
      rect(-49,-56,65,18,fill('hot'),3)+
      path('M-47 4Q-22 -3 -19 24H-48ZM46 24Q48 7 65 6Q76 11 74 24Z',red)+
      rosette(-27,-15,13,pink,red)+line('M-7 -33L1 -13L22 6L42 12',pink,2)+
      times(5,i=>at(dot(0,0,4,red)+line('M0 0l16 -8',blue,2.7),-3+i*i*1.85,-28+i*9))+
      at(O.tie(blue,blue),11,-34,.32,24)+line('M-46 26H72',brown,6)+
      path('M-43 28H-11V37H-43Z',brown)+line('M-28 35V46M44 30V46M-51 46H64Q82 46 82 33',blue,4);
    return line('M17 130H179M29 137H119',milk,2)+path('M5 66L61 59V65ZM21 74L57 72V76Z',blue)+
      joint(boot,81+t*17,78,-t*8)+star(164,42,12,red,8,.27)+shine(133,22,6,navy);
  },
  pudding(t){
    const cake=path('M-46 0Q-47 -51 0 -51Q48 -51 46 0Z',brown)+
      times(6,i=>dot(-32+i*13,i%2?-13:-6,2.7,i%2?pink:gold))+
      path('M-43 -21Q-34 -54 0 -54T43 -21Q41 -9 33 -21T20 -20T6 -23T-8 -19T-21 -23T-32 -20T-43 -21',milk)+
      sprig(-4,-53,.68,7)+dot(5,-53,5,red);
    const dome=path('M-69 0A69 69 0 0 1 69 0Z',blue)+
      times(4,i=>O.group(path('M-67 0Q-65 -50 0 -68Q-50 -53 -49 0Z',i%2?pink:ice),'scale('+[1,.65,-.55,-.92][i]+' 1)'))+
      rect(-74,-5,148,10,navy,5)+dot(0,-72,9,gold);
    return at(cake,96,105)+rect(32,104,128,8,red,4)+times(9,i=>dot(40+14*i,110,7,red))+
      path('M81 111H111Q98 131 132 134V139H60V134Q94 131 81 111',red)+
      joint(dome,96+t*52,101-t*52,29*t,1-.56*t)+stars(milk,[[34,49,11],[54,22,6],[175,98,8]]);
  },
  hearth(t){
    const fire=path('M0 0C-59 -7 -29 -47 -37 -64Q-15 -55 -20 -37Q8 -56 -4 -93Q23 -74 20 -49Q33 -49 36 -64Q61 -15 0 0',red)+
      path('M0 0C-28 -11 0 -37 5 -58Q10 -43 21 -35Q30 -12 0 0',gold)+shine(4,-19,13,milk);
    const mantle=rect(29,38,142,92,'#b41835')+rect(22,32,156,13,red)+
      times(10,i=>at(path('M-7 0L0 7L7 0L0 -7Z',pink),37+14*i,39))+
      path('M56 129V89A44 35 0 0 1 144 89V129Z','#2e1020')+
      times(4,i=>rosette(i%2?158:42,74+32*Math.floor(i/2),10,red,gold));
    return mantle+joint(fire,100,122,0,.32+.36*t)+rect(68,119,64,8,'#af472d',4)+rect(20,127,160,11,red)+
      times(3,i=>at(rect(-5,-16,10,16,i%2?pink:milk)+path('M0 -18Q-7 -24 0 -30Q7 -22 0 -18',gold),45+i*56,32,.84))+
      line('M28 30Q61 61 100 30Q139 61 172 30',pine,6)+times(5,i=>rosette(28+36*i,i%2?46:30,7,pink,red));
  },
  stocking(t){
    const sock=path('M-29 -31H29V19C29 53 6 57 -41 57A22 22 0 0 1 -41 13H-29Z',red)+
      path('M-41 13A22 22 0 0 0 -41 57Q-26 37 -41 13M29 17Q-5 15 4 53Q30 48 29 17',milk)+
      rect(-29,-21,58,31,fill('zig'))+rect(-33,-41,66,21,pine,4)+
      times(6,i=>star(-25+i*10,-30,5,milk,4,.4))+rosette(-11,31,14,pink,gold);
    const heart=path('M0 15L-15 1C-27 -16 -6 -23 0 -11C10 -24 26 -12 15 2Z',pink);
    return line('M141 49C141 1 182 16 141 49',pine,4)+stars(milk,[[43,28,10],[153,92,12],[30,76,6]])+
      at(branch(0,0,-33,.7)+branch(6,3,24,.65),98,49)+
      (t>=.5?at(anim(heart,'light'),105,25,1,-12):'')+joint(sock,107,80,t>=.5?10:-4);
  },
  telescope(t){
    const tube=rect(-65,-8,46,16,navy,4)+rect(-43,-14,41,28,red,2)+rect(-37,-14,25,28,fill('mint'))+
      rect(-9,-19,49,38,blue)+times(3,i=>star(0+i*14,0,7,pink,4,.35))+rect(31,-19,8,38,ice)+
      rect(38,-25,16,50,gold,4)+oval(54,0,7,24,navy)+star(54,-4,9,milk,4,.28);
    return line('M92 74L62 136M92 74L126 136M92 74V126',navy,7)+
      joint(tube,92,71,-5-t*25)+dot(92,76,11,gold)+dot(92,76,5,red)+
      at(anim(shine(0,0,16,red),'light'),169,58-36*t)+stars(blue,[[25,39,6],[146,15,5],[157,93,7]])+
      trees(42,129,37,pine)+trees(149,133,57,green);
  },
  seal(t){
    const badge=spin(16,()=>dot(0,-32,7,red))+dot(0,0,33,red)+ring(29,brown,2)+ring(26,pink,1.8)+spin(12,()=>dot(0,-23,1.3,milk))+
      (t>=.5?line('M-13 0L-4 11L16 -11',milk,7):snow(0,0,.8,milk));
    return rect(24,35,152,86,blue,8)+path('M28 39H172L100 98Z',ice)+
      line('M27 117L76 77M124 77L173 117',navy,2)+
      at(path('M-19 -6L-33 61L-16 48L-6 61L3 11L15 61L26 47L41 56L18 -6Z',fill('mint')),100,75)+
      joint(badge,100,73,t>=.5?0:-12)+trim(150,42,1)+shine(22,24,9,red);
  },
  windsock(t){
    const length=56+t*34;
    const cloth=path('M0 -24L'+length+' -14V14L0 24Z',fill('mint'))+
      rect(0,-24,12,48,blue)+dot(7,-9,4,milk)+dot(7,-9,2,navy)+ellipseEnd(length)+
      times(3,i=>at(path('M0 0Q16 -7 29 0Q19 0 3 6Z',i===1?green:red),length,i*11-13,1,i*9-6));
    function ellipseEnd(x){return oval(x,0,3,14,brown)}
    return line('M36 36V127',navy,6)+dot(36,30,9,red)+
      joint(line('M0 0L23 -24V24Z',navy,2)+at(cloth,23,0),36,45,38-t*41)+
      trees(61,130,47,pine)+trees(24,127,31,green)+line('M14 134H99',blue,3)+snow(174,117,.72,blue);
  },
  hourglass(t){
    const vessel=path('M-45 -52H45Q45 -18 6 0Q45 18 45 52H-45Q-45 18 -6 0Q-45 -18 -45 -52Z',ice)+
      times(21,i=>{
        const row=Math.floor((Math.sqrt(8*i+1)-1)/2);
        const x=(i-row*(row+1)/2-row/2)*11;
        const fallen=i<Math.round(21*t);
        return dot(x,fallen?44-(5-row)*7.5:-7-row*7.5,4.5,[red,pink,blue,pine][(i+row)%4]);
      })+(t>0&&t<1?dot(0,0,3,red):'')+
      rect(-54,-61,108,13,fill('hot'),6)+rect(-54,48,108,13,fill('hot'),6)+
      line('M-39 -39Q-34 -19 -13 -10M-32 21L-40 39',milk,3);
    return joint(vessel,100,75)+trim(143,27,.87)+snow(31,66,.66,blue)+shine(161,86,11,red);
  },
  wreathCheck(t){
    const leaves=spin(16,i=>at(path('M0 3Q-23 -4 -17 -21Q3 -17 0 3M0 1Q4 -16 19 -14Q19 -1 0 1Z',i%2?green:pine)+
      (i%2?'':dot(1,-2,5,red)),0,-47,1,12));
    const tick=t>=.5?line('M-18 1L-4 15L20 -14',pine,9):line('M-13 0H13M0 -13V13',blue,7);
    return at(ring(47,pine,18)+leaves+spin(6,()=>rosette(0,-49,13,pink,red))+joint(tick,0,0),100,70,.86)+at(O.tie(red,pink),100,110,.48)+lucid();
  },
  chime(t){
    const bell=dot(0,79,12,red)+path('M-45 69C-22 48 -42 -3 0 0C42 -3 22 48 45 69Z',gold)+
      path('M0 0C42 -3 22 48 45 69H15Q22 13 0 0', '#ff9c18')+
      rosette(0,39,19,red,pink)+rect(-50,65,100,13,navy,6)+
      times(8,i=>dot(-39+i*11,71,2.4,milk));
    const waves=times(2,i=>arc(100,73,65+i*11,1.08,1.92,blue,3)+arc(100,73,65+i*11,4.36,5.2,blue,3));
    return (t>=.5?waves:'')+line('M100 36C72 2 128 2 100 36',brown,4)+joint(bell,100,38,t>=.5?-11:0)+at(O.tie(red,pink),100,35,.61);
  },
  aperture(t){
    // Keep the glass fixed while the striped iris turns behind the rim.
    const enamel='#401327', brass='#ffbf45', blush='#ff9ec1';
    const radius=9+17*t;
    const dial=rect(-12,-6,24,13,enamel,3)+rect(-12,-6,24,8,brass,2)+
      times(5,i=>rect(-9+4*i,-5,1.5,6,brown));
    const casework=at(anim(dial,'release'),-53,-48)+
      path('M-25 -41L-18 -58H22L30 -41Z',enamel)+rect(-12,-54,28,9,blush,2)+
      rect(-81,-43,162,98,enamel,13)+rect(-81,-45,162,94,red,12)+
      rect(-81,-16,162,47,blush)+
      times(2,i=>at(path('M-13 0L0 -16L13 0L0 16Z',red)+
        star(0,0,11,milk,8,.38)+dot(0,0,2.7,red)+dot(0,-19,1.6,milk)+dot(0,19,1.6,milk),i?65:-65,7))+
      rect(48,-37,24,13,enamel,3)+rect(51,-34,18,7,milk,1)+
      times(3,i=>rect(-71+5*i,-34,2.5,10,enamel,1));
    const glass=dot(0,0,radius,enamel)+shine(-radius*.3,-radius*.27,radius*.5,milk)+dot(radius*.29,radius*.24,radius*.1,brass);
    const lens=dot(0,3,49,brown)+dot(0,0,49,enamel)+ring(45,brass,1.3)+
      spin(24,i=>rect(-.9,-44,1.8,i%3?2.6:4.2,milk))+
      joint(globe(red,milk,3),0,0,t*64,.76)+anim(glass,'pupil');
    const flash=at(anim(star(0,0,14,red,8,.24)+star(0,0,10,milk,4,.28),'flash'),139,16);
    return at(casework+at(lens,0,6),100,78,.96,-6)+flash+shine(165,15,6,red)+shine(18,29,10,milk);
  },
  bookmark(t){
    const page=path('M-67 -47Q-32 -56 0 -34V58Q-31 37 -67 46ZM67 -47Q32 -56 0 -34V58Q31 37 67 46Z',milk)+
      trees(-34,25,49,pine)+star(-34,-24,7,red,5,.5)+times(4,i=>line('M13 '+(-15+i*12)+'q22 -11 42 -7',brown,2))+
      line('M0 -34V56',navy,2);
    const tab=path('M-12 0H12V47L0 35L-12 47Z',red)+star(0,16,9,gold,6,.4);
    return at(rect(-78,-43,156,102,fill('hot'),6)+page,100,78)+joint(tab,47+t*104,26,0,.95)+
       trim(33,122,1.2)+shine(176,21,8,red);
  },
  plane(t){
    const jet=path('M-60 0L-76 -29H-53L-28 -8H38C54 -8 64 1 66 10H-36Z',red)+
      path('M-21 -7L-49 -46H-28L14 -7Z',blue)+path('M-16 6H19L-37 41H-60Z',fill('mint'))+
      times(5,i=>dot(-23+i*12,0,3,milk))+path('M39 -6L49 -5L58 1H39Z',navy)+star(-58,-18,7,gold,5,.46);
    return path('M3 117Q53 80 113 110Q143 77 196 98Q133 152 3 117','#87b2fa')+path('M3 117Q75 83 167 127Q100 140 3 117',milk)+
      trees(162,132,49,pine)+trees(179,135,31,green)+joint(jet,90+t*31,87-32*t,-t*13,.85)+
      snow(47,28,.61,blue)+shine(161,24,11,red);
  },
  latch(t){
    const shackle=line('M0 0V-26A27 27 0 0 0 -54 -27V0',navy,13);
    return stars(blue,[[28,75,7],[161,27,9],[168,111,5]])+
      joint(shackle,128,76,t>=1?28:0)+rect(49,62,102,75,blue,16)+
      rect(49,75,102,33,fill('tab'))+dot(100,91,21,navy)+dot(100,86,7,gold)+path('M97 89H103L107 104H93Z',gold)+
      times(6,i=>dot(65+14*i,121,4,i<Math.round(6*t)?gold:navy))+trim(139,65,1);
  }
};
function draw(name,value=0){
  if(!Object.hasOwn(drawings,name))throw new RangeError('Unknown illustration');
  const t=Number.isFinite(value)?Math.max(0,Math.min(value,1)):0;
  const pad={aperture:.82,windsock:.81,fir:.92,turntable:.85,chalet:.96}[name];
  const body=drawings[name](t);
  return svg(pad?at(body,100*(1-pad),75*(1-pad),pad):body,200,150);
}
function respond(slot,name){
  const motion=O.motion;
  if(!slot||!motion||motion.reduced.matches)return;
  const node=slot.querySelector('.eco-joint');
  if(name==='aperture'){
    motion.play(slot.querySelector('.eco-release'),[{translate:'0 0'},{translate:'0 4px'},{translate:'0 0'}],210);
    motion.rotate(node,[-56,-56,4,0],490);
    motion.play(slot.querySelector('.eco-pupil'),[{scale:'1'},{scale:'.1',offset:.24},{scale:'1.05',offset:.82},{scale:'1'}],430,'0 0',0,'ease-in-out');
    motion.play(slot.querySelector('.eco-flash'),[{scale:'.45'},{scale:'1.34',offset:.24},{scale:'1'}],365,'0 0',90);
    return;
  }
  if(name==='festoon')slot.querySelectorAll('.eco-bulb').forEach((p,i)=>motion.rotate(p,[0,25,-16,6,0],720,'0 0',i*38));
  if(name==='ornaments'){
    slot.querySelectorAll('.eco-pendant').forEach((p,i)=>motion.rotate(p,[0,i%2?-12:12, -7,5,-2,0],1200,'0 0',i*46));
    return;
  }
  if(name==='fir')slot.querySelectorAll('.eco-bauble').forEach((p,i)=>motion.rotate(p,[-32,17,-9,0],640,'0 0',i*50));
  const angles={
    fir:[-144,0],
    turntable:[-120,0],chime:[0,22,-18,12,-8,4,0],
    windsock:[-12,8,-4,0],hourglass:[-15,5,0],
    telescope:[12,-6,0],stocking:[12,-10,4,0],seal:[-18,4,0]
  };
  if(Object.hasOwn(angles,name))motion.rotate(node,angles[name],name==='chime'?1100:590);
  else if(name==='skate'||name==='plane')motion.play(node,[{translate:'-15px 8px'},{translate:'4px -2px'},{translate:'0 0'}],620);
  else if(name==='bookmark'||name==='pudding')motion.play(node,[{translate:'0 12px'},{translate:'0 -5px'},{translate:'0 0'}],500);
  else motion.pop(node,1.09);
  motion.pop(slot.querySelector('.eco-light'),1.18);
}
O.library=Object.freeze({names:Object.freeze(Object.keys(drawings)),draw,respond});
})(globalThis.ChristmasOptical);

// Add-on for Optical. Each independent illustration has a 200 × 150 viewBox.
(function(O){
'use strict';
const {at:A,anim,spin,times:T,path:P,rect:R,oval:E,dot:D,star:S,shine:X,line:L,fill:F,globe:G,sprig,trees}=O;
const {red:r,hot:h,blue:b,pink:p,milk:w,ice:i,navy:n,mint:m,gold:y,pine:f,green:g,brown:k,plum:v}=O.palette;
const ink='#24102c',toast='#cf5329',apricot='#ff9924';
const joint=(x,z,s,c,a=0,q=1)=>A(anim(s,c),x,z,q,a);
const jewel=(x,z,radius,c,d,a=0)=>A(G(c,d,3),x,z,radius/50,a);
const heart=(x,z,q,c)=>A(P('M0 14C-4 10 -21 1 -15 -10Q-9 -19 0 -10Q9 -19 15 -10C21 1 4 10 0 14',c),x,z,q);
const check=(x,z,q)=>A(D(0,0,13,f)+L('M-6 0L-1 5L7 -5',w,3),x,z,q);
const flake=(x,z,q,c)=>A(spin(6,()=>L('M0 0V-13M-4 -10L0 -6L4 -10',c,1.9)),x,z,q);
const petal=(x,z,q,c,d)=>A(spin(8,()=>P('M0 0Q-14 -16 0 -25Q14 -16 0 0',c)+P('M0 0L-2 -15L2 -15Z',d))+D(0,0,6,y),x,z,q);
const sparkle=(x,z,col,q)=>joint(x,z,X(0,0,q,col),'twinkle');
const candy=(x,z,q,a)=>A(P('M-10 0L-22 -10V10ZM10 0L22 -10V10Z',r)+jewel(0,0,12,r,w),x,z,q,a);
const bow=(x,z,q,col,light)=>A(P('M0 0L-15 26L-16 18L-25 20L-7 -2M0 0L15 26L16 18L25 20L7 -2',col)+
 P('M0 0C-40 -41 -43 23 0 0C40 -41 43 23 0 0',col)+L('M-25 -6Q-21 -11 0 0Q21 -11 25 -6',light,2)+R(-6,-6,12,12,col,4)+L('M-5 -3V4M5 -3V4',light,1.3),x,z,q);
const arc=(c,radius,width)=>L('M-'+radius+' 0A'+radius+' '+radius+' 0 0 1 '+radius+' 0',c,width);
const note=(x,z,q,col,a)=>joint(x,z,D(-5,0,5,col)+L('M-1 0V-20L10 -16',col,3.5),'note',a,q);
const sets={
 cassette(t,on){
   const reel=(x,rev)=>A(D(0,0,23,ink)+D(0,0,rev?13+8*t:21-8*t,k)+joint(0,0,jewel(0,0,14,r,w)+D(0,0,6,y)+spin(6,()=>R(-1.3,-6,2.6,2.3,k))+D(0,0,3,ink),'reel',t*360),x,0);
   const shell=R(-83,-50,166,110,ink,10)+R(-83,-55,166,109,r,10)+R(-76,-48,152,76,w,7)+
     R(-76,-22,152,41,p)+R(-76,-13,152,18,h)+R(-60,-27,120,51,ink,25)+
     R(-17,-9,34,16,p,4)+T(7,j=>R(-12+j*4,-6,1,j%3?5:10,k))+
     reel(-34,false)+reel(34,true)+
     L('M-66 -37H-21M21 -37H66',k,1.7)+sprig(0,-34,.49,9)+
     P('M-55 54L-46 32H46L55 54Z',k)+R(-40,39,80,6,F('mint'),2)+D(-26,46,5,ink)+D(26,46,5,ink)+
     T(2,j=>D(69-j*138,41,4,k)+L('M'+(67-j*138)+' 41h4',p,1.3))+X(-68,-3,8,w)+X(68,-3,8,w);
   return A(shell,99,76,1,-9)+sparkle(19,22,y,13)+sparkle(182,126,w,11)+(on?note(153,18,.63,y,20)+note(46,134,.7,w,-20):'');
 },
 gingerbread(t){
   const roof=P('M27 81L100 15L173 81L160 93L100 40L40 93Z',k)+
    L('M24 80L100 14L176 80',w,14)+T(2,j=>T(6,u=>D(31+u*11.5+(j?0:69),j?77-u*10:17+u*10,6,w)))+
    T(13,j=>D(31+11.5*j,13+Math.abs(6-j)*10,3.5,[r,p,g][j%3]));
   const pane=(x,j)=>A(R(-14,-17,28,34,w,8)+R(-11,-14,22,28,t*3>=j-.01?y:k,6)+L('M0 -16V15M-12 0H12',w,2)+
     R(-16,14,32,5,F('mint'),2)+(t*3>=j-.01?joint(0,-1,X(0,0,10,w),'pop'):''),x,101);
   return sparkle(21,49,r,9)+sparkle(176,29,f,12)+R(135,28,19,45,F('mint'))+R(131,26,26,8,w,4)+
     P('M38 76L100 21L162 76V132H38Z',toast)+L('M43 76V128H157V76',w,3)+roof+
     R(81,84,38,50,w,18)+R(81,108,38,25,w)+R(85,88,30,46,k,15)+R(85,110,30,24,k)+
     T(7,j=>D(100+16*Math.cos(j*Math.PI/6),102-16*Math.sin(j*Math.PI/6),2.5,r))+
     D(108,115,2.6,y)+joint(100,61,jewel(0,0,15,r,w),'wheel',t*180)+pane(61,1)+pane(139,2)+
     (t>.99?joint(100,111,heart(0,0,.58,y),'pop'):'')+E(100,133,87,7,w)+
     T(2,j=>A(trees(0,0,41,f)+D(-7,-8,2.7,r)+D(5,-19,2.7,y)+D(8,-4,2.7,r),26+148*j,134))+
     candy(56,133,.65,13)+candy(142,134,.64,-11);
 },
 key(t){
   const stem=R(-6,13,12,76,y,3)+R(-1,57,16,10,y,2)+R(-2,75,23,12,y,2)+L('M-2 28V84',apricot,2);
   const tag=P('M-28 8Q-28 0 -20 -3L0 -14L20 -3Q28 0 28 8V76Q28 85 20 85H-20Q-28 85 -28 76Z',w)+
    R(-24,8,48,72,F('bar'),5)+D(0,2,4.5,k)+P('M0 11L-17 33H-10L-22 49H-13L-23 65H23L13 49H22L10 33H17Z',f)+R(-3,64,6,9,k)+
    (t?joint(0,47,heart(0,0,.82,r),'pop'):flake(0,47,.82,w))+S(0,14,8,y,5,.5);
   return joint(100,1,L('M0 0V19',k,4)+D(0,23,11,k)+D(0,23,8,y)+D(0,23,5,k)+
     A(stem+D(0,0,22,y)+D(0,0,14,apricot)+D(0,0,10,k)+X(0,0,7,w),-1,44,.98,-25)+A(tag,-3,35,1,17)+
     bow(-1,26,1.16,r,p),'swing')+sparkle(47,45,y,10)+sparkle(154,90,w,11);
 },
 gondola(t){
   const x=50+99*t,z=40-28*t;
   const cabin= L('M-13 3H13M0 2L-9 20V27',n,5)+R(-32,22,64,57,r,13)+R(-28,28,56,26,n,7)+
    L('M0 28V54',r,4)+P('M-23 49L-12 32H-6L-17 49ZM6 49L17 32H23L12 49Z',i)+
    R(-33,19,66,9,w,5)+R(-32,57,64,11,F('mint'))+D(0,62,13,f)+flake(0,62,.73,w)+
    T(2,j=>D(-10+20*j,0,5,n)+D(-10+20*j,0,2,w));
   return D(158,45,24,y)+P('M0 123L55 51L92 99L127 44L200 124Z',b)+
    P('M25 90L55 51L79 82L57 76L51 84L46 78ZM94 96L127 44L171 92L135 74L126 84L119 76Z',w)+
    E(100,127,99,13,w)+trees(18,129,52,f)+trees(42,133,31,g)+trees(178,128,69,f)+trees(155,132,38,g)+
    L('M4 53L196 -1',n,2.7)+joint(x,z,cabin,'swing')+sparkle(94,46,w,10)+sparkle(30,22,b,9);
 },
 carton(t){
   const open=t===.5;
   const card=R(-31,-28,62,45,w,5)+L('M-20 -16H7M-20 -8H18M-20 0H6',f,2.5)+sprig(18,-14,.29,0);
   return sparkle(37,47,r,13)+sparkle(168,77,b,12)+sparkle(46,104,f,8)+
    P('M47 66L61 42H138L153 66Z',k)+L('M110 78L151 12M113 81L168 22',k,6)+L('M146 20L151 12M161 30L168 22',r,6)+
    joint(88,open?39:t?49:75,card,'slip',-9)+
    P('M44 63H156L139 137H61Z',r)+P('M44 63L85 80L61 137ZM156 63L115 80L139 137Z',p)+
    P('M49 72H151L149 82H51Z',F('mint'))+L('M55 86Q100 151 145 86',k,2)+
    D(100,102,26,w)+D(100,102,22,f)+(t===1?joint(100,102,check(0,0,1.45),'pop'):flake(100,102,1.24,w))+
    sprig(100,79,.43,12)+L('M63 136H137',k,4);
 },
 bear(t,on){
   const eye=x=>on?L('M'+(x-5)+' 74q5 7 10 0',ink,2.9):D(x,74,3.8,ink);
   const head=arc(n,58,15)+arc(p,58,6);
   const phones=T(2,j=>A(R(-14,-22,28,50,n,12)+R(-12,-20,24,40,b,10)+joint(0,0,jewel(0,0,13,r,w),'reel',t*360),44+112*j,75,1,j?-9:9));
   const face=A(head,100,71)+T(2,j=>D(66+68*j,42,17,w)+D(66+68*j,42,9,p))+
     P('M100 27C50 27 20 118 100 118C180 118 150 27 100 27Z',w)+phones+
     eye(80)+eye(120)+E(69,85,7,4,p)+E(131,85,7,4,p)+E(100,89,17,15,'#ffdfc4')+
     P('M90 83C90 78 110 78 110 83Q100 98 90 83Z',ink)+L('M100 89V93Q95 99 92 94M100 93Q105 99 108 94',ink,2.3)+sprig(124,38,.6,24);
   return P('M46 141Q51 96 100 99Q149 96 154 141Z',w)+
     joint(100,100,A(face,-100,-100),'nod',on?-6:0)+
     R(54,107,92,24,f,12)+R(58,111,85,12,F('pine'),6)+A(R(-12,0,24,38,F('mint'),3),134,103,1,-31)+
     petal(128,115,.62,r,w)+sparkle(24,36,y,10)+sparkle(169,97,p,8)+
     (on?note(172,46,.91,y,20)+note(28,119,.85,w,-13):flake(167,35,.82,w));
 },
 hare(t){
   const ear=A(E(0,-23,11,29,w)+E(0,-25,5,20,p),0,0);
   const box=(x,z,col,trim,a,q)=>joint(x,z,R(-18,-25,36,25,col,2)+R(-20,-28,40,6,col,1)+
     R(-4,-28,8,28,trim)+L('M-17 -20H17',k,1.3)+bow(0,-28,.39,trim,w),'pop',a,q);
   const pile=box(144,135,F('tab'),r,0,1.22)+(t*3>=.99?box(146,102,f,y,7,1):'')+
    (t*3>=1.99?box(143,75,F('hot'),b,-8,.87):'')+(t>.99?box(143,50,y,r,7,.72):'');
   const rabbit=D(28,111,16,w)+E(68,104,41,33,w)+E(54,127,26,11,w)+E(88,128,20,10,w)+
     A(ear,68,54,1,-47)+joint(83,54,ear,'spring',-18+24*t)+
     P('M47 66C47 22 107 29 107 58Q125 78 95 88Q46 96 47 66Z',w)+
     D(95,59,4,k)+D(111,68,3,k)+E(82,70,7,4,p)+L('M49 66L28 63M49 71L27 74',k,1.2)+
     P('M55 83Q43 62 8 84L18 90L12 103Q35 86 55 92Z',r)+flake(28,84,.43,w)+
     A(R(-31,-8,62,18,F('mint'),8),74,87,1,9)+sprig(59,90,.38,-20)+
     joint(85,106,E(13,0,18,9,w)+L('M0 8Q17 15 26 6',p,1.6),'spring',-10-t*40);
   return E(100,136,88,6,r)+sparkle(22,36,r,11)+sparkle(176,66,b,8)+S(109,24,9,f,7,.28)+rabbit+pile;
 },
 robin(t){
   const bird=P('M-19 22Q-23 -17 0 -17Q24 -17 21 23Z',n)+D(4,7,17,r)+
    D(7,-5,4,w)+D(8,-5,2,n)+P('M16 -3L31 1L16 6Z',y)+P('M-16 0Q2 7 -21 19Z',b)+heart(7,10,.36,w)+
    R(-20,-15,39,7,F('mint'),4)+P('M-18 -14Q-15 -38 14 -15Z',r)+D(-10,-24,5,w);
   const house=L('M0 0V30',k,4)+D(0,22,6,y)+P('M-42 67L0 27L42 67V120H-42Z',r)+
    P('M0 33L42 67V119H0Z',k)+R(-39,107,78,13,F('mint'))+
    D(0,80,28,y)+D(0,80,24,ink)+(t?joint(0,80,bird,'chirp'):flake(0,80,.86,i))+
    R(-51,100,102,9,w,4)+L('M-52 66L0 24L52 66',f,15)+L('M-52 60L0 19L52 60',w,8)+sprig(0,28,.52,4)+
    bow(0,120,.66,r,p);
   return joint(100,0,house,'swing')+sparkle(37,92,y,10)+sparkle(161,41,w,11);
 },
 stag(t){
   const leg=(x,z,a)=>joint(x,z,P('M-9 -7L8 -4L18 12L43 16L42 23L11 21L-7 7Z',r)+P('M38 15L48 16L48 24L38 23Z',k),'kick',a);
   const antler=L('M0 0Q-9 -12 -31 -12Q-42 -12 -43 -29M-18 -10Q-30 -15 -29 -31M-9 -6Q-17 -15 -13 -26',k,4.5)+D(-43,-29,3,r)+D(-29,-31,3,y)+D(-13,-26,3,f);
   const deer=A(antler,137,49,.94,32)+A(antler,137,49,1,-8)+
     leg(67,94,151)+leg(119,91,22)+P('M61 82Q44 85 43 66Q61 65 61 82Z',w)+
     P('M57 71C92 64 109 92 124 53Q132 33 155 43L163 49L182 46Q186 68 155 65Q147 108 117 107L69 107Q40 101 57 71',r)+
     P('M139 50Q124 55 117 39Q132 37 139 50Z',r)+P('M141 74L156 64L141 94L123 104Z',w)+
     D(151,51,3,k)+D(181,47,6,k)+X(180,45,2,w)+
     A(R(-15,-4,30,9,f,4)+D(13,5,6,y)+D(13,5,2,k),137,68,1,24)+
     leg(67,94,112)+leg(119,94,-42)+
     P('M71 71L110 76Q113 102 90 100Q68 97 71 71Z',y)+P('M75 71L106 74Q108 99 90 96Q71 93 75 71Z',b)+flake(90,85,.72,w)+
     D(61,83,2,w)+D(66,89,2,w)+D(117,83,2,w);
   return L('M9 73H32M21 65H38M53 137H139',w,2.5)+sparkle(38,37,b,10)+sparkle(167,108,w,12)+
     joint(100,80,A(deer,-100,-80),'leap',-8*Math.sin(Math.PI*t),.96)+
     T(5,j=>D(70+j*15,136,Math.round(4*t)===j?5:2.7,Math.round(4*t)===j?r:n));
 },
 chef(t){
   const bird=E(74,85,46,55,n)+E(75,102,35,38,w)+E(65,69,18,22,w)+E(89,69,18,22,w)+
     D(71,66,3.7,n)+D(94,66,3.7,n)+P('M76 75L86 69L101 75L85 82Z',apricot)+E(55,78,6,3,p)+
     A(R(-26,-25,52,32,w)+D(-24,-22,13,w)+D(0,-29,17,w)+D(24,-22,13,w)+R(-29,1,58,11,F('mint'),3)+sprig(20,3,.41,-11),66,46,1,-14)+
     A(R(-5,0,11,35,f,5),28,93,1,-26)+A(R(-24,-6,48,14,r,7),72,95,1,6)+flake(69,96,.48,w)+
     E(52,137,16,6,apricot)+E(89,137,15,6,apricot)+A(E(0,0,11,24,n),47,109,1,-36);
   const cover=P('M-38 0A38 38 0 0 1 38 0Z',b)+P('M-32 -6Q-26 -33 2 -35Q-14 -26 -15 -6Z',i)+R(-41,-6,82,7,b,3)+D(0,-41,7,r)+sprig(0,-39,.38,-15);
   return sparkle(24,62,b,8)+sparkle(170,21,r,11)+bird+R(102,107,84,7,k,4)+
     (t===.5?A(R(-22,-19,44,26,w,2)+P('M-22 -19L0 -3L22 -19Z',p)+heart(0,-5,.39,r),145,99):'')+
     joint(144,t===.5?69:106,cover,'lift',t===.5?10:0)+(t===1?joint(144,88,check(0,0,1),'pop'):'');
 }
};
const keys=['cassette','gingerbread','key','gondola','carton','bear','hare','robin','stag','chef'];
function draw(name,value=0,playing=false){
 if(!Object.hasOwn(sets,name))throw new RangeError(name);
 const body=sets[name](Math.max(0,Math.min(1,Number(value)||0)),playing);
 const pad={bear:.93,gondola:.9,stag:.86,chef:.86}[name];
 return O.svg(pad?A(body,100*(1-pad),75*(1-pad),pad):body,200,150);
}
function paint(slot,name,value,action=false,playing=false){
 const t=Math.max(0,Math.min(1,+value||0)),old=Number(slot.dataset.fraction??t);
 if(!Object.hasOwn(sets,name))throw new RangeError(name);
 const continuous=playing&&slot.dataset.playing==='true'&&slot.dataset.name===name&&slot.firstChild;
 const clock=continuous?slot.getAnimations({subtree:true}).find(a=>a.animationName==='pressRoll'||a.animationName==='pressBob')?.currentTime:null;
 slot.dataset.playing=String(playing);slot.dataset.name=name;slot.dataset.fraction=t;
 slot.innerHTML=draw(name,t,playing);
 const M=O.motion;
 if(!M||M.reduced.matches)return;
 if(clock!=null)for(const a of slot.getAnimations({subtree:true}))if(a.animationName)a.currentTime=clock;
 if(!action)return;
 const all=(c,fn)=>slot.querySelectorAll('.eco-'+c).forEach(fn);
 const shift=(node,x,z,ms)=>M.play(node,[{transform:'translate('+x+'px,'+z+'px)'},{transform:'translate(0,0)'}],ms);
 all('swing',el=>{M.swing(el,(t>old?1:-1)*(name==='gondola'?12:16),1060)});
 if(name==='gondola'){const car=slot.querySelector('.eco-swing').parentNode;M.play(car,[{translate:((old-t)*99)+'px '+((old-t)*-28)+'px'},{translate:'0px 0px'}],640)}
 all('pop',el=>M.pop(el,1.08));all('wheel',el=>M.rotate(el,[(old-t)*180,0],500));
 all('spring',el=>M.rotate(el,[0,15,-10,3,0],520));
 all('chirp',el=>shift(el,0,10,420));
 all('kick',el=>M.rotate(el,[0,22,-8,0],540));
 all('leap',el=>M.play(el,[{translate:'-6px 4px'},{translate:'0px -10px'},{translate:'0px 0px'}],560));
 all('slip',el=>shift(el,0,t===.5?26:-12,420));all('lift',el=>shift(el,0,t===.5?37:-37,455));
 all('twinkle',el=>M.pop(el,1.26));
}
O.extra=Object.freeze({keys:Object.freeze(keys),draw,paint});
})(globalThis.ChristmasOptical);

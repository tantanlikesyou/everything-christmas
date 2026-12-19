// Original Optical drawings. Use trusted drawing instructions and keep user text in HTML.
(function(global){
'use strict';
let serial=0;
const palette=Object.freeze({
 red:'#fa3222',blue:'#173be7',ice:'#98d6ff',green:'#00ac5b',pine:'#004537',pink:'#ff8fc5',
 milk:'#fffaf0',gold:'#ffee37',brown:'#610d22',navy:'#0b2052',black:'#100f15',
 hot:'#fe35b5',mint:'#3df2bf',plum:'#54178d',rose:'#ffc9d4'
});
function create(overrides={}){
 const colors=Object.freeze({...palette,...overrides});
 const {red,blue,ice,green,pine,pink,milk,gold,brown,navy,black,hot,mint,plum,rose}=colors;
 const bg='var(--eco-paper,'+milk+')';
 const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const path=(d,f,attr='')=>'<path d="'+d+'" fill="'+f+'" '+attr+'/>';
 const line=(d,c,w=1,attr='')=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+attr);
 const group=(s,tr='',attr='')=>'<g transform="'+tr+'" '+attr+'>'+s+'</g>';
 const at=(s,x,y,z=1,a=0)=>group(s,'translate('+x+' '+y+') rotate('+a+') scale('+z+')');
 const rect=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const dot=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
 const oval=(x,y,rx,ry,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"/>';
 const star=(x,y,r,c,n=4,ratio=.23,rot=0)=>at(path(times(n*2,j=>{const a=j*Math.PI/n,t=j%2?r*ratio:r;return (j?'L':'M')+(Math.sin(a)*t).toFixed(1)+' '+(-Math.cos(a)*t).toFixed(1)})+'Z',c),x,y,1,rot);
 const shine=(x,y,r,c=milk)=>at(path('M0 -10Q.8 -.8 8 0Q.8 .8 0 10Q-.8 .8 -8 0Q-.8 -.8 0 -10',c),x,y,r/10);
 const burst=(x,y,r,c)=>at(path(times(36,i=>'M0 0L'+(r*Math.cos(i*.17453)).toFixed(2)+' '+(r*Math.sin(i*.17453)).toFixed(2)),'none','stroke="'+c+'" stroke-width=".68"'),x,y);
 const stars=(c,pos)=>pos.map(([x,y,r],i)=>i%3===2?star(x,y,r,c,7,.43,12):shine(x,y,r,c)).join('');
 // Include only referenced paints. Each instance owns its IDs, even in an inactive tab.
 let paints;
 function svg(scene,w=200,h=200){
   if(!paints)paints=Array.from(defs().matchAll(/<(pattern|linearGradient) id="(ip-[a-z]+)"[^]*?<\/\1>/g));
   const using=paints.filter(p=>scene.includes('url(#'+p[2]+')')).map(p=>p[0]).join('');
   const prefix='eco-'+(++serial)+'-';
   const body=('<defs>'+using+'</defs>'+scene).replaceAll('url(#ip-','url(#'+prefix)
     .replaceAll('id="ip-','id="'+prefix).replace(/class="([^"]+)"/g,(_,names)=>'class="'+names.split(' ').map(c=>'eco-'+c).join(' ')+'"');
   return '<svg xmlns="http://www.w3.org/2000/svg" class="eco-art" viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false">'+body+'</svg>';
 }
 const sprig=(x,y,z,a)=>at(path('M0 0Q-6 -13 -20 -7Q-18 -20 -28 -28Q-16 -30 -13 -38Q-10 -28 3 -26Q-3 -20 0 0M2 -2Q9 -13 4 -21Q16 -20 21 -32Q26 -23 33 -24Q31 -14 38 -8Q16 -13 2 -2',green)+dot(-4,-3,6,red)+dot(6,-6,6,red)+dot(4,4,5,red),x,y,z,a);
 const rs=(a)=>Math.round(a*100)/100,pi=Math.PI;
 const rot=(s,d)=>group(s,'rotate('+d+')');
 const spin=(n,f)=>times(n,i=>rot(f(i),i*360/n));
 const stroke=(c=black,w=1.3)=>'stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"';
 const anim=(s,n)=>group(s,'','class="'+n+'"');
 const pattern=(n,w,h,body,angle=0)=>'<pattern id="ip-'+n+'" patternUnits="userSpaceOnUse" width="'+w+'" height="'+h+'" patternTransform="rotate('+angle+')">'+body+'</pattern>';
 const check=(a,b,k)=>rect(0,0,2*k,2*k,a)+rect(0,0,k,k,b)+rect(k,k,k,k,b);
 const fill=k=>'url(#ip-'+k+')';
 const stripes=(c,d,w)=>rect(0,0,w,10,c)+rect(0,0,w/2,10,d);
 function defs(){return '<svg style="height:0;width:0;position:absolute" aria-hidden="true"><defs>'+
 pattern('check',30,30,check(hot,blue,15))+
 pattern('fir',24,24,check(green,milk,12),45)+pattern('tab',20,20,check(blue,ice,10))+
 pattern('mint',18,10,stripes(red,milk,18),-35)+pattern('bar',22,10,stripes(ice,milk,22))+
 pattern('zig',24,14,rect(0,0,24,14,pink)+path('M0 0L12 7L24 0V7L12 14L0 7Z',red))+
 pattern('dots',18,18,rect(0,0,18,18,green)+dot(9,9,5.5,mint))+
 pattern('pine',14,10,stripes(pine,green,14),27)+pattern('hot',20,20,check(red,pink,10))+
 pattern('cord',20,10,stripes(gold,milk,20),32)+inks()+'</defs></svg>'}
 // Perspective checks on a sphere. Shared edges are sampled along meridians and parallels.
 function globe(c,d,kind=0){
 const r=50;
 let body=dot(0,0,r,c);
 if(kind===0){
 const a=[-1,-.944,-.712,-.38,0,.38,.712,.944,1];
 const proj=(i,j)=>{let t=j*pi/7;return rs(-50*a[i]*Math.sin(t))+' '+rs(-50*Math.cos(t))};
 for(let i=0;i<8;i++)for(let j=i%2;j<7;j+=2){
 let face='M'+proj(i,j)+times(6,h=>'L'+proj(i,j+(h+1)/6))+'L'+proj(i+1,j+1)+times(6,h=>'L'+proj(i+1,j+(5-h)/6))+'Z';
 body+=path(face,d,stroke(d,.35))
 }
 }else if(kind===1){
 // Use bounded, ordered longitudes so the taper never crosses the next stripe.
 const pts=i=>Array.from({length:21},(_,j)=>{const t=j*pi/20,b=i*pi/9;return [rs(50*Math.cos(b+.53*Math.sin(b)*Math.cos(t))*Math.sin(t)),rs(-50*Math.cos(t))].join(' ')});
 body+=times(5,k=>path('M'+pts(k*2).concat(pts(k*2+1).reverse()).join('L')+'Z',d));
 }else if(kind===2){
 body+=times(6,i=>dot(-3-i*2,-5-i*3,44-i*7,i%2?c:d));
 }else if(kind===3){
 body+=times(10,i=>rot(path('M0 0Q-17 -24 0 -50A50 50 0 0 1 15.45 -47.55Q-4 -18 0 0',d),i*36))
 }else if(kind===4){
 body+=times(5,i=>{let a=(i-2)*.54;return times(5,j=>{const b=(j-2)*.59;return at(oval(0,0,11*Math.cos(b),11*Math.cos(a),d),rs(49*Math.sin(b)*Math.cos(a)),rs(48*Math.sin(a)),1,rs(-a*b*35))})})
 }else body+=spin(6,()=>dot(0,-32,16,d))+star(0,0,20,d,6,.37);
 return body
 }
 const cap=line('M0 -55C-16 -68 0 -84 5 -70Q8 -62 0 -55',gold,2.1)+path('M-8 -59H8L11 -48H-11Z',gold);
 function jewel(x,y,r,c,d,k,angle=0,loop=true){
 return at((loop?cap:'')+globe(c,d,k),x,y,r/50,angle)
 }
 function drop(c,d,k){
 const side=k?'M0 -50C6 -30 46 -26 46 0S6 30 0 50C-6 30 -46 26 -46 0S-6 -30 0 -50Z':'M0 -50C42 -23 34 12 0 54C-34 12 -42 -23 0 -50Z';
 return cap+path(side,c)+times(4,j=>group(path(side,j%2?c:d),'scale('+(4-j)/5+' 1)'))
 }
 function tie(c,d){
 const half=path('M1 2C17 -30 55 -44 55 -20C55 -3 33 8 0 4ZM8 0C34 -2 48 -11 46 -20C44 -31 19 -12 8 0Z',c,'fill-rule="evenodd"')+
 path('M4 1C29 20 2 41 48 64L35 64L34 75C-2 48 22 25 0 6Z',c)+line('M7 4Q28 0 42 6',d,1.6);
 return half+group(half,'scale(-1 1)')+rect(-8,-7,16,15,c,5)
 }
 function bloom(x,y,r,a,b,c,w=0){
 const petal=path('M0 0C-4 -12 -22 -25 -10 -40Q-1 -44 0 -53Q2 -44 10 -40C22 -25 4 -12 0 0Z',a,w?stroke(black,w):'')+path('M0 -6Q-10 -34 0 -36Q10 -34 0 -6',b);
 return at(spin(8,()=>petal)+dot(0,0,12,c)+star(0,0,11,b,8,.47),x,y,r/50)
 }
 function spray(x,y,r,c,d){
 return at(spin(12,i=>path('M0 0L-2 -53L13 -50Z',i%2?c:d)),x,y,r/50)
 }
 function cover(){
 // Strings terminate at the gold cap. Each pivot stays fixed under motion.
 return stars(milk,[[231,35,10],[363,156,8],[227,170,5],[392,56,7]])+
 hanging(259,30,42,drop(green,mint,0),15)+hanging(369,11,56,cap+globe(fill('foil'),red,1),-10)+
 hanging(315,98,64,cap+globe(blue,hot,0),19)+hanging(248,109,29,cap+globe(red,milk,3),-16)+
 hanging(288,184,47,drop(gold,rose,1),-27)+hanging(393,141,39,cap+globe(mint,pine,2),28)+shine(347,50,15,milk)+shine(251,149,8,gold)
 }
 function hanging(x,y,r,shape,a,top=0){
 const rad=a*pi/180,px=x+Math.sin(rad)*r*1.35,py=y-Math.cos(rad)*r*1.35;
 const start=py;
 return at(anim(at(shape,x-px,y-start,r/50,a),'suspended'),px,start)+
 (py>0?line('M'+px+' '+(top)+'V'+(py+1),gold,1.3):'')
 }
 function baubles(i=0){
 const north=[hot,blue,red][i],south=[blue,gold,ice][i];
 return hanging(68,148,40,cap+globe(north,south,[1,3,4][i]),14,88)+hanging(145,145,41,drop(mint,green,1),6)+hanging(154,55,34,cap+globe(red,pink,2),-12)+shine(105,65,11,milk)
 }
 function calendar(n){
 return rect(0,0,200,18,fill('check'))+rect(0,182,200,18,fill('check'))+
 anim(at(spin(24,()=>path('M0 -70L-10 -54H10Z',red))+dot(0,0,57,red),100,112,1),'datewheel')+stars(pine,[[29,63,11],[171,63,11],[31,156,8],[169,156,8]])
 }
 function lights(on=true){
 const taper=(x,y,z,c)=>at(rect(-13,0,26,122,c)+line('M0 -11V1',black,2)+(on?anim(path('M0 -62C-7 -39 -29 -39 -16 -17Q0 -2 14 -18Q23 -29 7 -44Z',gold)+path('M0 -48Q-25 -18 0 -11Q18 -17 0 -48Z',red)+shine(0,-23,12,milk),'flame'):''),x,y,z);
 return taper(49,151,.88,fill('mint'))+taper(144,86,1.23,fill('pine'))+taper(100,124,.96,fill('tab'))+
 (on?shine(65,82,11,milk)+star(178,75,13,red,8,.26)+shine(174,154,9,milk):'')
 }
 function stamp(x,y,r,c,d){
 return at(spin(12,()=>path('M-10 -34Q-19 -46 0 -50Q18 -46 10 -34L0 0Z',c))+dot(0,0,35,c)+star(0,0,32,d,12,.32)+dot(0,0,9,c),x,y,r/50)
 }
 function starscape(){return stars(milk,[[25,27,7],[165,21,6],[144,63,4],[40,112,6],[182,132,5]])}

 // Mirrored carollers. Wings and beaks pivot with the melody.
 function bird(k,c,d,t){
 const wing=path('M-10 -2Q-31 -39 -60 -42C-60 -21 -48 9 -17 14Z',d)+
 times(4,j=>line('M-16 6Q-40 '+(-2-5*j)+' '+(-53+j*6)+' '+(-28+2*j),t,1.35))+
 star(-35,-12,8,c,4,.3);
 return line('M0 19v16h7M10 17v18h6',t,1.6)+
 anim(path('M-25 6L-63 7L-56 12L-69 18L-43 20L-66 33L-33 29L-8 14Z',d)+
 path('M-38 0Q-5 -5 -7 -31Q-9 -48 -18 -55Q-4 -54 3 -45L-2 -57Q12 -56 16 -44C36 -41 31 -26 32 -8C32 25 -8 44 -38 0Z',c)+
 path('M-17 17Q25 4 29 -24Q40 7 14 23Q-2 33 -17 17',t)+
 path('M29 -37L46 -32L30 -29Z',gold)+anim(path('M29 -29L45 -31L30 -24Z',gold),'lower')+
 dot(16,-30,6,milk)+dot(17,-30,3.5,black)+anim(wing,'wing'),'voice v'+k)
 }
 function chorus(){
 const a=milk,b=red;
 return starscape()+line('M-4 137Q45 123 101 133T205 133',mint,2)+
 at(bird(0,a,ice,blue),51,98,.96,-5)+
 at(group(bird(1,b,pink,brown),'scale(-1 1)'),148,103,.98,3)+
 at(sprig(0,0,.8,5),102,139)+
 anim(line('M94 48V25L109 21V43',gold,2.5)+oval(90,48,5,3.4,gold)+oval(105,44,5,3.4,gold),'notes')+
 shine(76,27,6,milk)+shine(124,46,8,milk)
 }
 function railway(){
 const arch=path('M0 0H80V60H68V50A28 28 0 0 0 12 50V60H0Z',blue)+
 times(3,k=>line('M'+(2+3*k)+' 55V49A'+(38-3*k)+' '+(38-3*k)+' 0 0 1 '+(78-3*k)+' 49V55',milk,1.45));
 const wheel=x=>dot(x,-7,9,black)+dot(x,-7,5,milk)+dot(x,-7,2,blue);
 const cabin=rect(-58,-35,56,25,red,2)+rect(-61,-40,62,6,milk,3)+times(4,i=>rect(i*13-54,-31,9,13,i%2?gold:milk,5))+wheel(-45)+wheel(-14);
 const engine=path('M-55 -8V-44H-28V-31H6V-14L17 -6Z',red)+rect(-60,-48,37,6,milk)+rect(-48,-38,12,14,gold)+path('M-10 -30L-15 -46H2L-1 -30Z',black)+wheel(-38)+wheel(-8)+dot(6,-22,4,gold)+
 times(5,i=>anim(dot(-7-16*i,-52-i*1.95,3.25+i*.8,milk),'puff'));
 const moon=stamp(324,52,44,gold,red);
 return moon+stars(milk,[[178,38,10],[229,46,9],[193,81,4],[382,26,6],[268,22,5]])+
 path('M83 130Q173 46 270 95T429 36V200H0Z','#5870fa')+
 path('M0 128Q82 94 157 131T400 69V200H0Z',pink)+
 times(5,j=>at(arch,j*80,140))+rect(0,135,400,6,milk)+
 anim(at(times(3,i=>at(cabin,-60-64*i,0))+engine,310,133,.88),'express')+
 trees(380,150,101,navy)+trees(402,176,79,green)+trees(16,191,55,navy)
 }
 const trees=(x,y,h,c)=>at(path('M0 -100Q-8 -73 -24 -66L-12 -64L-34 -36L-19 -35L-44 -3Q-10 6 0 -6Q14 5 44 -3L19 -35L34 -36L12 -64L24 -66Q8 -73 0 -100Z',c)+line('M0 -76V12M-14 -49L0 -38L14 -49M-22 -22L0 -8L22 -22',milk,2.3)+shine(0,-98,9,gold),x,y,h/100);
 function snowfield(w=200,i=0){
 const wide=w===400,x=w-110;
 const house=path('M-31 0V-44L0 -71L31 -44V0Z',red)+path('M-31 -44L-45 -44L0 -85L45 -44L31 -44L0 -67Z',milk)+
 rect(-6,-24,12,24,brown,3)+dot(0,-44,8,milk)+times(2,j=>rect(j*37-24,-29,10,16,gold,5))+rect(19,-80,7,18,red);
 return (wide?anim(dot(219,66,38,gold),'sunshine'):'')+at(path('M-210 153L-33 23L66 135Z',ice)+path('M-33 23L-49 90L-35 78L-15 113L15 91Z',milk)+
 path('M-49 152L69 14L170 150Z',blue)+path('M69 14L33 94L58 79L69 99L89 75L99 83Z',milk),x,wide?0:40)+
 path('M0 153Q65 100 150 158T410 100V200H0Z',milk)+
 (wide?trees(200,159,68,pine)+trees(168,153,41,green)+at(house,283,160,1):at(house,114,172,.81))+
 trees(w-22,162,wide?109:81,green)+trees(w-54,180,64,pine)+
 path('M0 183Q74 141 152 180T404 148V200H0Z','#b5dbff')+trees(w-186,195,49,pine)+
 stars(milk,[[w-35,25,9],[w-93,43,6],[w-66,22,4]])+times(i*7,j=>dot((j*71+133)%w,(j*47+40)%175,2,milk))
 }
 // The nose is the origin for both Santa's hat and his beard.
 function santaHead(glasses=false){
 const face='#ffbd89';
 const moustache=path('M0 0C-13 -13 -24 8 -37 2C-31 20 -9 22 0 9C9 22 31 20 37 2C24 8 13 -13 0 0',milk);
 return anim(
 path('M-38 -9Q-56 -56 -13 -59C23 -65 45 -58 66 -26Q48 -36 36 -18Z',red)+
 path('M37 -28Q38 -40 31 -47Q45 -41 51 -33Z',brown)+
 at(anim(dot(0,0,13,milk)+shine(0,0,9,gold),'pompom'),64,-24)+
 dot(0,-1,39,milk)+oval(0,-7,33,28,face)+
 path('M-38 -5C-56 0 -47 23 -36 23C-38 38 -23 45 -15 41Q0 62 15 41C27 46 40 33 36 23C51 21 50 -2 38 -5L21 6H-21Z',milk)+
 oval(0,11,11,11,brown)+oval(0,18,7,3,pink)+
 times(2,j=>at(oval(0,0,7,5,'#ff745c'),j?24:-24,-1))+
 times(2,j=>at(anim(oval(0,0,3.1,4,brown),'santa-eye'),j?13:-13,-10))+
 line('M-20 -16Q-16 -21 -10 -18M10 -18Q16 -21 20 -16',milk,4)+
 (glasses?line('M-34 -11L-25 -8M-5 -7Q0 -10 5 -7M25 -8L34 -11',navy,2.3)+
 times(2,j=>dot(j?15:-15,-6,10,'none').replace('/>',stroke(navy,2.2)+'/>')):'')+
 path('M-37 2Q-25 28 0 11Q25 28 37 2L0 0Z',ice)+anim(moustache,'whiskers')+
 oval(0,0,9,7,red)+oval(-2,-2,3,1.5,pink)+
 path('M-40 -21Q-49 -27 -41 -37Q-3 -49 36 -36Q45 -33 40 -20Q0 -30 -40 -21',milk)+
 sprig(-29,-28,.51,-18),'santa-head')
 }
 function santaWave(){
 const glove=path('M-12 0V-13L-23 -27C-28 -36 -19 -42 -13 -32V-42C-13 -64 17 -64 17 -42V-25Q17 -12 11 -6V0Z',pine)+
 star(2,-32,11,gold,8,.4)+rect(-16,-12,32,14,fill('mint'),4);
 return stars(gold,[[19,47,9],[148,22,12],[179,121,8]])+
 path('M31 136Q31 78 91 78Q129 79 136 102L157 95Q169 124 143 136Z',red)+
 at(anim(glove,'salute'),150,112,.96,16)+at(santaHead(),86,81,1,-7)
 }
 function reindeerTeam(){
 // Antler tips, heads and bells are in each individual deer's local space.
 function buck(x,y,z,angle,coat,scarf,nose,smile){
 const antlers=line('M-11 -19Q-28 -35 -20 -53M-22 -39Q-30 -40 -29 -48M-16 -26Q-11 -32 -11 -43M11 -19Q28 -35 20 -53M22 -39Q30 -40 29 -48M16 -26Q11 -32 11 -43',brown,5);
 const ears=path('M-13 -11Q-19 -29 -36 -23Q-36 -4 -13 -11M13 -11Q19 -29 36 -23Q36 -4 13 -11',coat)+
 line('M-28 -18L-20 -14M28 -18L20 -14',pink,3);
 const eyes=smile?line('M-14 -3Q-10 -10 -6 -3M6 -3Q10 -10 14 -3',brown,3.2):oval(-10,-5,2.6,3.6,brown)+oval(10,-5,2.6,3.6,brown);
 return at(anim(
 path('M-34 43Q-30 27 -15 14L-14 2H14L15 14Q30 27 34 43Q0 52 -34 43Z',coat)+
 path('M-11 20Q-15 34 -7 47H7Q15 34 11 20Z',milk)+
 rect(-22,20,44,12,scarf,6)+at(anim(dot(0,6,7,gold)+line('M0 10V13',brown,2)+dot(0,8,2,brown),'sleigh-bell'),0,28)+
 anim(at(antlers,0,0,nose===red ? .79 : 1)+ears+path('M-22 0C-30 -39 30 -39 22 0C20 32 -20 32 -22 0Z',coat)+
 times(3,j=>oval(j*6-6,j===1?-18:-15,1.7,2.7,milk))+
 anim(eyes,'buck-eyes')+oval(0,11,17,12,milk)+line('M-4 14Q0 18 4 14',brown,1.6)+
 oval(0,6,9,6.5,nose)+oval(-2,4,2.6,1.5,milk),'buck-head'),'buck'),x,y,z,angle)
 }
 return stars(milk,[[12,124,9],[182,121,8],[107,13,7]])+
 buck(43,65,.84,-10,'#d65b2e',blue,brown,true)+buck(157,65,.84,10,'#ff932a',pine,brown,false)+
 buck(100,96,1,0,'#e87932',fill('mint'),red,false)
 }
 function santaFlight(){
 // Local joints keep each pair of hooves attached through the stride.
 function runner(x,y,coat,collar,lead){
 const leg=(x,y,angle,color)=>at(anim(path('M-6 -3L6 -3L3 30H-3Z',color)+rect(-3,26,7,8,brown,1),'stride'),x,y,1,angle);
 const head=line('M25 -28Q18 -48 5 -52M18 -42L19 -56M14 -47L4 -44M26 -29L34 -54M31 -45L42 -50',brown,4.4)+
 path('M13 -8Q12 -26 22 -35Q32 -44 42 -33L54 -27Q56 -14 34 -16L22 4Z',coat)+
 path('M24 -31Q10 -43 4 -32Q10 -25 24 -31',coat)+dot(33,-29,2.9,brown)+dot(53,-26,5.5,lead?red:brown)+
 line('M14 -17L27 -7',collar,7)+dot(25,-5,4.5,gold);
 return at(anim(leg(-23,3,28,brown)+leg(14,4,-25,brown)+
 path('M-31 -4Q-46 -6 -44 -19Q-34 -18 -28 -10',milk)+
 oval(-6,0,32,14,coat)+head+leg(-24,3,61,coat)+leg(14,2,-68,coat)+
 path('M-21 -13Q-7 -17 6 -13V-3A13.5 12 0 0 1 -21 -3Z',collar)+
 star(-8,-5,9,gold,6,.4)+dot(-8,-5,2,milk),'runner'),x,y,.83,-10)
 }
 const sleigh=path('M-37 -12C-76 -28 -46 -66 -32 -60L-40 -74L-14 -70L-22 -56Q-4 -42 -7 -12Z',pine)+
 line('M-34 -60L-22 -56',gold,5)+star(-34,-37,11,gold,6,.38)+
 rect(-11,-44,53,43,red,19)+at(santaHead(),14,-55,.59,9)+
 line('M28 -21L51 -29',red,16)+dot(53,-30,9,pine)+
 line('M-32 7L-40 25M26 8L22 25M-59 25H38C78 25 76 -9 61 0Q55 4 61 9',brown,6)+
 path('M-61 -34Q-22 -10 29 -15Q50 -17 54 -27Q55 11 22 14H-28Q-51 11 -61 -34',red)+
 line('M-61 -34Q-22 -10 29 -15Q50 -17 54 -27',gold,5)+times(4,j=>star(-33+21*j,-3,8,milk,4,.4));
 return anim(line('M107 121Q158 135 196 126Q247 122 282 97Q334 82 367 57',pine,3)+line('M107 121Q158 151 196 126Q250 136 282 97Q342 92 367 57',red,2.3)+
 at(anim(sleigh,'santa-sled'),64,151,.86,-6)+
 runner(176,134,'#d65b2e',blue,false)+runner(262,105,'#ff932a',pine,false)+runner(347,65,'#d65b2e',blue,true),'convoy')
 }
 function sleighRide(){
 return stars(milk,[[28,30,11],[152,46,5],[131,67,10],[282,24,12],[331,151,9],[373,119,5]])+
 at(path('M-11 -34A36 36 0 1 0 35 8A33 33 0 0 1 -11 -34',gold),215,42,.84,-12)+
 path('M0 204Q92 177 194 190Q301 203 400 145V205Z',milk)+santaFlight()
 }
 function flight(){
 const fur=milk;
 const antler='M20 -34C11 -58 -22 -42 -34 -72M-18 -55Q-19 -69 -15 -72M-28 -62L-42 -61M19 -41Q-9 -67 11 -80M4 -64L-7 -76M7 -56L17 -67';
 const deer=path('M-53 -3Q-43 -22 -16 -17C20 -4 0 -49 33 -44L57 -35Q60 -23 36 -25Q24 18 -8 9L-39 12Z',fur)+
 path('M-48 -10Q-62 -26 -69 -21Q-68 -5 -50 -2M18 -36Q-7 -41 -7 -30Q2 -24 18 -36',fur)+
 line(antler,gold,3.5)+dot(33,-35,2.6,black)+dot(57,-33,5,hot)+
 line('M9 -22L28 -12',blue,7)+dot(21,-12,4,gold)+
 anim(path('M8 -4L39 11L71 7L74 11L39 19L10 11M-31 4L-58 22L-91 16L-92 13L-60 14L-46 -9Z',fur),'gallop')+
 path('M-42 0L-37 24L-64 35L-64 39L-28 28L-24 5M-3 7L30 23L47 39L50 35L36 15L19 0Z',fur)+
 at(bloom(0,0,14,red,pink,gold),-29,-5)+beads(-46,-4,45,15,6);
 const sled=path('M-47 -18Q-6 -3 39 -16L30 12H-26Z',pine)+rect(-29,-35,30,28,fill('check'))+rect(-18,-35,5,27,pink)+rect(2,-26,25,20,gold)+rect(12,-26,5,20,red)+line('M-38 20H26Q54 20 45 1M-24 9v10M20 9v9',milk,3);
 return (at(spin(16,()=>path('M0 0L-27 -276H28Z','#ff5843')),337,189))+
 stars(milk,[[35,107,8],[70,169,13],[181,34,10],[217,63,5],[365,134,10],[366,30,9],[193,173,7],[257,148,7],[24,147,5]])+
 anim(line('M147 131Q237 143 313 74M146 134Q241 154 315 76',gold,1.7)+at(sled,111,150,1,-16)+at(deer,292,94,.98,-14),'comet')+
 path('M0 202Q88 173 209 197Q319 211 400 165V202Z',pink)
 }
 function nap(){
 const zzz=anim(line('M89 88h10l-10 9h10M97 66h13L97 79h13M118 38h18l-18 18h18',milk,2.5),'zzz');
 return stars(milk,[[175,38,8],[113,22,6],[38,143,6]])+
 path('M0 152Q84 119 200 151V200H0Z',fill('check'))+
 anim(at(path('M-70 11Q-73 4 -39 -5C-32 -50 23 -47 25 -15C76 -63 96 1 71 25H-45Q-70 25 -70 11Z',milk)+
 dot(8,-33,12,milk)+dot(8,-33,6,pink)+oval(-66,9,8,6,black)+line('M-35 -6q8 8 16 0',black,2.3)+oval(-22,6,7,4,pink)+
 path('M22 -22L37 -26Q31 1 38 25H22Q15 0 22 -22',fill('mint'))+oval(0,21,22,8,ice)+line('M-14 21v6M-8 21v6',blue,1.3),125,122,1.09),'snoozer')+zzz
 }
 function post(){
 const ribbon=gold;
 return at(anim(rect(-67,-41,134,83,milk,3)+path('M-67 42V-39L0 7L67 -39V42Z',ice)+
 line('M-67 42L0 -7L67 42',blue,1.8)+path('M-67 -41L0 12L67 -41Z',milk,stroke(blue,1.5))+anim(bloom(0,7,21,red,pink,gold,1.25),'seal')+
 at(tie(ribbon,red),45,-43,.56,25),'postcard'),98,120,1.08,-12)+shine(22,66,11,ribbon)+shine(163,167,9,milk)
 }
 function cookie(n=0){
 const pastry='#bd501c',edge='#e98734';
 const shape=spin(12,()=>dot(0,52,15,edge))+dot(0,0,54,edge);
 const holes=[[33,-50,18],[52,-31,15],[64,8,19],[49,21,12],[33,44,18],[10,62,14]];
 const icing=spin(12,()=>dot(0,50,11,milk))+dot(0,0,51,milk)+times(12,i=>rot(dot(0,-53,3,red),i*30));
 const center=globe(red,milk,3);
 return star(30,145,15,pastry,6,.56)+star(30,145,9,milk,6,.55)+
 at(anim((n===4?'':at(shape,0,4)+shape+icing+at(center,0,0,.85)+holes.slice(0,n*2).map(([x,y,r])=>dot(x,y,r,bg)).join(''))+
 times(n*4,i=>dot(n===4?((i*19)%83)-31:47+(i*7)%22,-55+i*10,2+i%3,pastry)),'biscuit'),125,105,1.02,-6)+
 shine(163,182,12,red)+shine(72,173,6,milk)
 }

 function dial(i=0){
 const hand=(r,a,c)=>rot(anim(line('M0 7V-'+r,c,5),r===29?'hours':'minutes'),a);
 const scallop=spin(16,()=>dot(0,-60,14,gold));
 return at(scallop+dot(0,0,62,gold)+dot(0,0,56,milk)+spin(12,j=>j%3===0?shine(0,-43,9,red):dot(0,-45,2.5,blue))+hand(29,[304,154,334,214][i],black)+hand(39,54,black)+dot(0,0,5,red),100,86,.97)
 }
 function matches(i=0,data=[52,95,73,125,64,108,81]){
 const s=(i+3)%7;
 return times(7,j=>{
 const h=data[j]*62.5/Math.max(1,...data),y=163-h,x=25+j*25;
 return at(anim(rect(-4,0,8,h,milk)+rect(-4,0,2,h,'#ffbc77'),'splint'),x,y)+oval(x,y,7,10,j===s?gold:pink)+
 (s===j?at(anim(anim(path('M0 -39C0 -32 27 -14 9 3C-4 14 -20 1 -15 -12C-12 -20 -5 -21 0 -45Z',red)+path('M3 -29Q21 3 0 5Q-17 0 3 -29Z',gold)+shine(1,-5,11,milk),'flame'),'litmatch'),x,y-3,j===1?.79:1):'')+
 '<text x="'+x+'" y="184" fill="'+(s===j?gold:milk)+'" text-anchor="middle" font-size="14">'+'MTWTFSS'[j]+'</text>'
 })
 }
 function brew(i=0){
 const body=path('M-65 -41H55V-2Q55 52 -5 52Q-65 52 -65 -2Z',fill('check'));
 return at(anim(line('M41 -29Q86 -49 73 -7Q68 10 49 14',blue,11)+body+
 oval(-5,-41,60,9,milk)+oval(-5,-41,52,6,brown)+
 times((i+5)%9,j=>anim(rect(-42+j*10,-49+(j%2)*4,9,8,milk,2),'mallow'))+
 at(sprig(0,0,.72,15),39,-47)+
 anim(line('M16 -60q-11 -8 0 -14t0 -14M29 -59q-11 -8 1 -16',blue,2),'steam'),'cupbody'),98,130,1,-7)
 }
 function kettle(i=0){
 return at(anim(line('M-39 -21Q-40 -73 0 -73Q40 -73 40 -22',black,7)+
 path('M-43 14L-79 -46L-57 -46Q-45 -22 -28 -24Q-16 -39 23 -30Q55 -14 48 30H-39Z',blue)+
 path('M-42 18Q-47 -8 -26 -26H27Q52 -6 48 18Z',fill('tab'))+line('M-31 -31H25',black,7)+dot(-3,-41,8,red)+
 (i?anim(line('M-70 -51q-17 -8 -1 -13t0 -10M-60 -50q-7 -8 1 -13',milk,4),'steam'):'')+times(3,j=>at(path('M0 -16Q19 9 0 13Q-19 9 0 -16',red),23*j-23,48,.49+i*.095)),'teapot'),110,134,.91)
 }
 function wreath(i=0){
 const leaf=path('M0 -31Q-31 -48 -21 -67Q-3 -69 0 -31',green,stroke(black,1))+line('M-14 -59L0 -31',black,1);
 return at(dot(0,0,50,pine)+dot(0,0,28,bg)+anim(spin(16,j=>leaf+(j%4===0?bloom(0,-49,15,red,pink,gold,2):dot(0,-49,5,mint))),'leaves')+
 line(i?'M-11 2V-10Q-11 -32 14 -21':'M-11 0V-10Q-11 -33 11 -10V0',black,5)+rect(-16,-6,32,25,gold,6)+dot(0,4,4,black)+rect(-2,4,4,9,black)+
 at(tie(red,red),0,41,.5),126,131,.82)
 }
 function parcel(i=0){
 const box=(x,y,z,c,r,a)=>at(rect(-36,-19,72,60,c)+rect(-41,-26,82,15,c)+rect(-6,-26,12,67,r)+at(tie(r,r),0,-27,.68),x,y,z,a);
 return anim(box(147,103,1.18,[fill('fir'),fill('bar'),fill('check')][i],red,12),'present')+anim(box(65,138,1,fill('tab'),gold,-12),'present')+shine(149,169,13,milk)
 }
 function book(){
 return at(path('M-68 -36L0 -21L68 -33V43L0 55L-68 44Z',fill('hot'))+path('M-60 -41Q-28 -48 0 -26Q28 -48 60 -41V34Q27 27 0 47Q-27 26 -60 34Z',milk)+line('M0 -26V46',pink,2)+trees(-31,21,48,green)+line('M13 -17L48 -25M13 -7L48 -15M13 3L48 -5M13 13L33 9',brown,2)+path('M35 -39V-5L43 -12L51 -7V-42Z',red)+anim(path('M0 -26Q28 -48 60 -41V34Q27 27 0 47Z',milk)+line('M13 -17L48 -25M13 -7L48 -15M13 3L48 -5M13 13L33 9',red,2),'pageleaf'),106,130,1.13,-10)+shine(24,86,8,gold)+shine(154,34,16,gold)
 }
 function activity(i=0){
 return at(dot(0,0,48,black)+times(3,j=>'<circle class="ringmeter" r="'+(39-10*j)+'" fill="none" stroke="'+[pink,gold,mint][j]+'" pathLength="100" stroke-width="8" stroke-linecap="round" stroke-dasharray="'+[73+9*i,60+13*i,75+8*i][j]+' 100" transform="rotate(-90)"/>')+star(0,0,13,milk,6,.45)+cap,143,126,1.07)+line('M143 0V54',gold,2)
 }
 function todo(i=0){return times(3,j=>{
 const y=76+43*j,done=j<((i+1)%4);
 return anim(dot(33,y,14,done?pine:pink)+(done?line('M26 '+y+'l5 5 9 -10',milk,3):star(33,y,9,red,6,.45)),'tick')+
 '<text x="57" y="'+(y+6)+'" font-weight="530" font-size="18" fill="'+pine+'" '+(done?'text-decoration="line-through"':'')+'>'+['Buy gifts','Wrap parcels','Mail cards'][j]+'</text>'
 })+at(tie(red,red),155,20,.54,13)+rect(0,189,200,12,fill('fir'))}
 function moon(){return at(anim(dot(0,0,61,gold)+dot(-21,-24,55,bg)+line('M18 23q6 9 14 1',brown,3)+dot(38,17,5,pink)+
 stars(milk,[[-26,-11,16],[-46,14,7],[58,-39,11],[-8,-37,7],[-65,39,9]])+sprig(39,-29,.68,32),'crescent'),119,122)}
 function drifts(i=0){return stars(milk,[[28,114,11],[107,40,8],[173,25,6],[47,164,6]])+at(anim(dot(0,0,45,milk)+dot(0,-58,35,milk)+
 path('M-5 -57L-47 -53L-5 -47Z',red)+dot(-14,-65,3,black)+dot(8,-65,3,black)+
 line('M-33 -83h65',black,7)+rect(-21,-117,44,32,black)+rect(-21,-99,44,10,green)+rect(-33,-37,69,14,fill('hot'),7)+rect(9,-26,14,38,fill('hot'))+dot(-7,-11,4,black)+dot(-7,8,4,black),'snowpal'),149,147,.89,-12)+
 path('M0 '+(185-i*6)+'Q68 166 200 '+(184-i*5)+'V200H0Z',milk)}
 function sun(i=0){
 return spray(119,150,160,fill('haze'),red)+path("M0 0H76L103 115L0 74Z",milk)+anim(stamp(119,i?109:146,57,rose,red),'horizon')+
 path('M0 145Q36 130 112 165T200 121V200H0Z',green)+path('M0 172Q40 200 200 148V200H0Z',milk)+trees(164,178,70,pine)
 }
 function trim(){
 const scallops=times(6,j=>dot(0,j*40,23,milk)+dot(400,j*40,23,milk));
 return scallops+rect(20,0,360,200,milk)+times(6,j=>bloom(18,j*40,13,red,pink,gold)+bloom(382,j*40,13,red,pink,gold))
 }
 function tiles(p=0){
 const colors=[[green,pink,red,milk],[red,ice,blue,milk],[brown,pink,gold,green],[blue,mint,hot,milk]][p];
 return times(18,i=>{
 const k=(i*7+Math.floor(i/6))%4,a=colors[k],b=colors[(k+1)%4],c=colors[(k+2)%4];
 const cell=rect(0,0,67,67,a)+[bloom(33,33,28,b,c,gold,1.1),jewel(33,33,31,c,b,3,0,false),at(check(b,c,16.67),0,0,2)+shine(33,33,29,milk),stamp(33,33,32,b,c)][k];
 return at(cell,(i%6)*200/3,Math.floor(i/6)*200/3)
 })
 }

 function pony(){
 const hair=blue, body=ice;
 return path('M40 6C76 -40 66 17 96 0C88 30 64 39 56 20Q74 35 91 25Q72 51 47 26Z',hair)+
 path('M-59 -38Q-47 -80 -17 -62Q-14 -52 -6 -53Q12 -53 13 -37Q28 -34 25 -21Q35 -18 34 -4L-27 15Z',hair)+line('M-38 -54Q-8 -49 -13 -24M-27 -56Q-3 -52 0 -29Q6 -19 16 -18',ice,2.5)+
 path('M-92 -23L-63 -51Q-63 -82 -53 -74L-42 -60Q-23 -60 -16 -32Q-11 -10 12 -9C42 -15 60 -6 57 21L67 60L45 64C36 39 27 29 3 29Q-22 29 -30 64L-54 62L-47 11Q-43 -4 -50 -17L-71 -3C-87 5 -101 -14 -92 -23Z',body)+
 dot(-58,-36,6.4,milk)+dot(-59,-36,3.3,black)+dot(-86,-16,2.1,navy)+
 line('M-81 -34L-66 -7M-73 -21Q-29 8 -15 -14',red,4)+dot(-47,-11,4,gold)+
 path('M-16 -13Q7 -8 30 -13L32 13Q7 31 -16 12Z',red)+line('M-16 12Q7 31 32 13',gold,3)+flower(7,5,12,milk,red)+beads(-19,16,53,10,6)+
 star(-32,11,13,milk,6,.33,-8)+shine(46,14,9,milk)+star(-34,-32,10,red,5,.46,7)+shine(-39,38,8,gold)+star(47,38,9,red,6,.35,18)+
 path('M-56 52L-32 55L-34 65L-58 63ZM42 56L65 49L70 60L46 65Z',hair)+
 line('M-90 43Q0 100 90 43',red,11)+line('M-88 40Q0 94 88 40',gold,2)+
 times(7,i=>dot(-60+20*i,74-.0037*Math.pow(-60+20*i,2),2.5,milk));
 }
 // New plates. Each joint is a local coordinate system with its pivot at (0,0).
 function inks(){
 const ramp=(name,colors,x=0,y=1)=>'<linearGradient id="ip-'+name+'" x2="'+x+'" y2="'+y+'">'+colors.map((c,i)=>'<stop offset="'+Math.round(100*i/(colors.length-1))+'%" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 return ramp('foil',[brown,red,'#ff8255',pink,'#cdc2ff',ice,'#ffa7bb',red,brown])+
 ramp('brass',['#f44b1a','#ffac29','#ffee37','#fffad4','#ffbe32','#ff631c','#ffcb61'],1,0)+
 ramp('prism',[blue,hot,'#ff653e',gold,mint,ice,'#7254fb',red],.9,.48)+
 ramp('sky',[navy,blue,'#7467ff','#ff96ce',milk])+
 ramp('haze',[plum,hot,'#fe5636','#ffb699',milk],1,.35)+
 ramp('firlight',[mint,green,pine],.4,1)
 }
 function flower(x,y,r,c,d){
 return at(spin(6,()=>oval(0,-6,4,5,c)+line('M0 -7v3',d,1.15))+dot(0,0,3,d)+dot(0,0,1.3,gold),x,y,r/11)
 }
 function beads(x,y,dx,sag,n){
 const p=i=>[x+dx*i/n,y+4*sag*i/n*(1-i/n)];
 return line('M'+x+' '+y+'q'+dx/2+' '+2*sag+' '+dx+' 0',milk,1.2)+times(n+1,j=>{
 const [a,b]=p(j);return j%6===3?flower(a,b,6,milk,red):j%3?dot(a,b,2.75,[hot,gold,mint,red][j%4]):star(a,b,5,gold,4,.62)
 })
 }
 function carillon(i=0){
 const bell=(x,y,angle,z,alt)=>at(anim(
 line('M0 0C-23 6 -6 22 2 13Q17 2 0 0',gold,4)+
 path('M-42 85C-19 58 -42 13 0 11C42 13 19 58 42 85Z',alt?fill('foil'):fill('brass'),stroke(milk,1.5))+
 line('M-28 55Q0 46 28 55M-35 74Q0 64 35 74',alt?milk:red,2)+
 times(5,j=>star((j-2)*13,60+1.2*(j-2)**2,6,alt?gold:red,4,.38))+
 oval(0,84,43,10,brown)+oval(0,83,40,7,black)+
 anim(line('M0 82v8',gold,4)+dot(0,92,10,alt?gold:pink),'clapper')+
 line('M-42 84Q0 70 42 84',milk,3)+shine(-10,35,11,milk),'peal'),x,y,z,angle);
 return stars(gold,[[28,48,12],[158,29,8],[14,108,5],[163,148,11],[185,59,9],[61,149,6]])+
 bell(95,46,28,.91,true)+bell(106,46,-25,1.04,false)+
 at(tie(pink,red),100,45,.98,4)+flower(100,45,14,milk,red)
 }
 function globeScene(i=0){
 const flakes=times(32,k=>{
 const a=k*2.4,r=58*Math.sqrt((k+.7)/32),x=Math.sin(a)*r,y=Math.cos(a)*r;
 return anim(k%6?dot(x,y,1.4+k%3*.53,milk):shine(x,y,6,milk),'drift')
 });
 const chapel=rect(-27,-2,48,39,[red,blue,pine][i])+path('M-35 0L-18 -21H8L26 0Z',milk)+
 rect(3,-21,20,58,pink)+path('M0 -19L13 -50L26 -19Z',red)+shine(13,-48,10,gold)+
 rect(8,13,10,24,brown,5)+dot(13,-6,6,gold)+line('M13 -10v4h3',brown,1.7)+
 times(2,k=>rect(-23+k*13,8,8,15,gold,4));
 return stars(blue,[[29,38,11],[161,19,6],[181,94,10],[30,133,7]])+
 at(anim(dot(0,0,68,milk)+dot(0,0,66,fill('prism'))+dot(0,0,62,fill('sky'))+
 times(3,j=>path('M-59 17Q-3 '+(j*6-36)+' 59 17L49 36L-49 36Z',[ice,pink,milk][j]))+
 chapel+trees(-33,33,53,pine)+trees(-45,30,39,green)+trees(35,37,43,blue)+
 path('M-53 30Q-27 23 -6 32Q15 40 51 34Q1 92 -53 30',milk)+flakes+
 line('M-46 -29Q-38 -44 -21 -50',milk,4)+shine(-46,-28,9,milk)+
 path('M-42 47H42L52 74H-52Z',fill('foil'))+rect(-54,71,108,6,brown,3)+
 rect(-45,46,90,5,milk,2)+beads(-42,54,84,10,9),'shaker'),100,80)
 }
 function drummer(i=0){
 const arm=rect(-10,-5,19,43,blue,9)+rect(-10,23,20,7,gold)+
 anim(line('M0 34L26 2',navy,4)+dot(26,2,5,milk)+dot(0,34,10,'#ffca9e'),'stick');
 const half=times(3,k=>dot(-26,64+k*12,12,milk))+dot(-14,70,3.7,navy)+dot(-18,78,5,pink)+
 line('M-21 62h10',navy,2.4)+path('M0 81C-9 73 -12 90 -25 79Q-15 98 0 86Z',navy);
 const mirror=s=>group(s,'translate(200 0) scale(-1 1)');
 return stars(milk,[[31,33,11],[168,67,14],[39,79,8],[154,19,8],[187,121,7]])+
 rect(63,91,74,67,red,14)+line('M85 96v32M115 96v32M82 105h36m-36 9h36',gold,3)+
 anim(at(rect(-28,45,56,52,'#ffca9e',20)+half+group(half,'scale(-1 1)')+
 path('M-33 56L-40 15Q4 3 40 15L33 56Z',blue)+rect(-35,48,70,10,navy,4)+line('M-34 20Q1 11 34 20',gold,3)+
 star(0,33,16,gold,8,.51)+dot(0,33,6,red)+path('M-4 79L0 67L5 79Z',red),100,0),'nod')+
 at(arm,52,101)+mirror(at(arm,52,101))+rect(40,95,26,10,gold,5)+rect(134,95,26,10,gold,5)+
 anim(rect(62,125,76,34,milk)+times(5,j=>at(path('M-8 0L0 28L8 0Z',j===i?red:blue),70+j*15,128))+
 rect(59,122,82,7,red,3)+rect(59,154,82,7,red,3),'drumskin')
 }
 function fireplace(i=0){
 const brick='#fc5948',heat=[.82,1.12,.54,0][i];
 const sock=(x,c)=>at(anim(path('M-8 0H9L8 22Q27 33 14 40Q-9 38 -8 29Z',c)+rect(-11,0,23,8,milk,2)+shine(0,18,6,milk),'sock'),x,44,.94,14);
 return rect(20,34,160,132,brick)+times(7,k=>line('M20 '+(43+18*k)+'h160m-144 0v15m127 -15v15',red,2))+
 path('M42 158V112A58 58 0 0 1 158 112V158Z',brown)+
 path('M49 158V113A51 51 0 0 1 151 113V158Z',black)+
 rect(10,33,180,13,fill('fir'),2)+rect(14,43,172,5,pine)+rect(12,156,176,10,pine,2)+
 sock(46,blue)+sock(161,green)+beads(57,49,86,14,9)+sprig(102,37,.81,3)+
 (heat?anim(times(3,k=>at(anim(path('M0 0Q-31 -5 -15 -34Q-6 -23 0 -61C-1 -41 38 -10 0 0',k===1?red:'#ff671b')+
 path('M0 0Q-17 -9 2 -34Q19 -7 0 0',gold)+shine(0,-10,9,milk),'tongue'),[79,101,122][k],146,heat*(k===1?1.16:.74),[ -18,0,19][k])),'blaze'):'')+
 times(2,j=>at(rect(-36,-6,72,12,'#b14435',5)+dot(30,0,6,'#ffb679')+dot(30,0,3,brown),100,146,.99,j?12:-12))
 }
 function cardinal(i=0){
 const body=path('M-34 9Q-36 -19 -13 -29L-19 -48L-4 -39L-6 -50Q25 -39 25 -15Q46 54 -26 44L-83 62L-73 50L-87 50Z',red,stroke(milk,2))+
 path('M8 -30Q-9 -18 15 -5L30 -17Z',navy)+dot(11,-22,5,milk)+dot(12,-22,3,navy)+path('M26 -22L42 -17L26 -11Z',gold)+
 anim(path('M-5 9Q-44 -3 -63 34Q-19 47 -5 9Z',pink,stroke(milk,1.7))+times(3,k=>line('M-13 13Q-25 '+(25+5*k)+' '+(-45-6*k)+' 31',brown,1.5)),'fanwing')+
 anim(path('M-18 -9C-53 -33 -59 -3 -101 -25L-93 -10L-103 -4Q-75 13 -18 1Z',fill('mint'),stroke(milk,1.3)),'scarf')+
 line('M-21 -9Q4 6 27 -7',pine,11)+flower(-13,-6,13,milk,red);
 return stars(milk,[[138,22,11],[46,113,7],[178,50,6]])+
 line('M-8 169Q61 133 213 157M53 149L15 135M142 150Q164 142 192 119',navy,4)+
 sprig(52,150,.82,-43)+sprig(168,148,.75,58)+
 line('M109 135v14h8m7 -15v15h7',navy,2.6)+at(anim(body,'cardinal'),124,104,1,-3)+
 anim(times(3,k=>line('M'+[93,146,16][k]+' '+[39,65,178][k]+'q32 -11 38 -2t-10 3',milk,1.8)),'windlines')
 }
 function fir(i=0){
 const colors=[[pink,red,gold,ice],[gold,milk,'#ff991d',pink],[mint,blue,ice,milk]][i];
 return stars(milk,[[40,36,10],[161,32,9],[24,93,6],[177,111,8],[157,83,7]])+rect(89,136,22,25,fill('mint'))+
 times(3,k=>at(path('M0 -66Q-20 -25 -63 -7Q-42 19 0 0Q39 19 63 -7Q22 -33 0 -66Z',fill('firlight'),stroke(mint,1.2))+
 beads(-48,-11,96,9,9)+times(3,j=>at(anim(globe(colors[(k+j)%4],colors[(k+j+1)%4],(k*2+j)%5),'bulb'),(j-1)*34,j===1?-26:-14,.19)),100,143-32*k,1.09-.19*k))+
 at(anim(star(0,0,24,gold,8,.42)+star(0,0,14,red,8,.32)+dot(0,0,4,milk),'topper'),100,32)
 }
 const draw={sleighRide,carillon,drummer,globeScene,fireplace,cardinal,fir,weather:snowfield,nap,lights,cookie,chorus,cover,post,railway,flight,dial,matches,brew,kettle,baubles,wreath,parcel,book,activity,todo,moon,drifts,sun,pony,calendar,trim,tiles};
 return Object.freeze({...draw,scenes:Object.freeze(Object.keys(draw)),palette:colors,svg,
  santaHead,santaWave,reindeerTeam,santaFlight,anim,at,group,path,line,dot,oval,rect,stroke,spin,rot,times,fill,star,shine,stars,burst,trees,
  sprig,flower,beads,stamp,bloom,spray,hanging,globe,jewel,drop,tie,check,bird,cap});
}
global.ChristmasOptical={create,...create()};
})(globalThis);

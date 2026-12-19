// Bind the printed faces to the same data and actions as the glass faces.
function burst(id,x,y,color){
 if(reduced.matches)return;
 const host=typeof id==='string'?$(id):id;
 for(let j=0;j<12;j++){
 const p=document.createElement('span'),a=j*Math.PI/6,r=28+(j%4)*12;
 p.className='fleck';p.style.cssText='left:'+x*100+'%;top:'+y*100+'%;color:'+(color||['#ffce3c','#ff6150','#fff9cf'][j%3]);
 host.append(p);
 p.animate([{transform:'translate(0,0) scale(.1)'},{transform:'translate('+Math.cos(a)*r+'px,'+Math.sin(a)*r+'px) rotate(70deg)',offset:.62},{transform:'translate('+Math.cos(a)*r*1.14+'px,'+(Math.sin(a)*r+12)+'px) scale(0)'}],{duration:460+18*j,easing:'ease-out'}).onfinish=()=>p.remove()
 }
}
const Press=(()=>{
 const I=Ink,{cut,palette:{red,green,ice,blue,milk,pink,brown,gold,navy,pine,black},svg,at}=I;
 document.body.insertAdjacentHTML('afterbegin',I.defs());
 function draw(host,art,w=200){
 const old=host.querySelector('.imprint');if(old)old.remove();
 host.insertAdjacentHTML('afterbegin',svg(art,w))
 }
 draw(css('footer'),I.trim(),400);draw(css('header'),I.cover(),400);
 draw($('train'),I.railway(),400);draw($('sleigh'),I.flight(),400);
 draw($('music'),I.chorus());draw($('cat'),I.nap());draw($('bird'),I.post());
 $('bite').onclick=()=>$('less').click();
 $('cat').onclick=e=>{if(!e.target.closest('button'))$('start').click()};
 const cache={};
 function update(){
 if(cache.bites!==bites||cache.cookies!==cookies){draw($('cookies'),I.cookie(cookies?bites:4));cache.bites=bites;cache.cookies=cookies}
 $('bite').disabled=cookies===0;
 if(cache.lit!==lit){draw($('lights'),I.lights(lit));cache.lit=lit}
 if(cache.scene!==scene){draw($('alps'),I.weather(400,scene),400);cache.scene=scene}
 $('cat').classList.toggle('doze',!!end);
 }
 update();document.addEventListener('click',update);setInterval(update,1000);
 let last=0;
 function frame(now){
 requestAnimationFrame(frame);if(document.hidden||reduced.matches||now-last<32)return;
 const dt=Math.min(.07,(now-last)/1000);last=now;
 if(!document.body.classList.contains('all') && document.body.dataset.bento!=='carousel')drawKnit(dt);
 if(!playing)return;
 const t=audio.currentTime-songOrigin;
 const j=notes.findIndex(n=>n.at<=t&&t<n.at+n.duration);
 const wave=j<0?0:Math.sin(Math.PI*(t-notes[j].at)/notes[j].duration);
 for(let k=0;k<2;k++){
 const power=wave*(k===j%2?1:.44);
 document.body.style.setProperty('--beak'+k,(playing?power:0)*28+'deg');
 document.body.style.setProperty('--song'+k,-power*6+'px')
 }
 }
 requestAnimationFrame(frame);
 const colors=cut?
 [[ice,navy],[blue,milk],[pink,brown],['#ffda99',brown],[pine,milk],[ice,navy],[ice,brown],[red,milk],[blue,milk],[pink,brown],[brown,milk],[pink,navy],[blue,milk],[pink,navy],[ice,brown],[pine,milk],[milk,pine],[milk,brown],[pine,milk],[pink,brown],[ice,navy]]:
 [[pink,black],[navy,milk],[pine,milk],['#ffb3d6',brown],[blue,milk],[pink,black],[gold,black],[blue,milk],['#6d2086',milk],[ice,black],[pine,milk],[black,milk],['#491acb',milk],[ice,pine],[pink,black],[blue,milk],[milk,pine],[milk,black],[red,milk],[gold,black],['#ffb9dd',brown]];
 const keys=['weather','nap','music','bake','clock','lights','calendar','mail','activity','cups','screen','air','sleep','lock','kettle','depth','tasks','sun','reading','advent','budget'];
 const additions=[
 // id, title, states, paper, ink, drawing, minimal mark
 ['bells','Chimes',['C','E','G','A','G','E'],pine,milk,I.carillon,'M9 33H39L34 27V17A10 10 0 0 0 14 17V27ZM20 39Q24 45 28 39M24 4V7'],
 ['globe','Snow globe',['Snow','Flurry','Blizzard'],pink,navy,I.globeScene,'M24 7A15 15 0 1 0 24.1 7M12 42H36M24 14V30M16 22H32M18 16L30 28M18 28L30 16'],
 ['drum','Drum',['1 / 4','2 / 4','3 / 4','4 / 4'], '#ff7952',navy,I.drummer,'M7 19H41V40H7ZM7 19L16 39L24 19L32 39L41 19M5 6L32 15M44 4L18 15'],
 ['fire','Fireplace',['Medium','High','Low','Off'], '#ffe192',brown,I.fireplace,'M24 4C25 13 52 29 32 41C14 51 1 27 14 17L17 25Q22 20 24 4Z'],
 ['wind','Wind',['8 km/h','23 km/h','42 km/h'],ice,navy,I.cardinal,'M5 16H27A6 6 0 1 0 21 10M5 24H38A6 6 0 1 0 32 18M5 32H27A6 6 0 1 1 21 38'],
 ['tree','Tree lights',['Rainbow','Gold','Ice'], '#191038',milk,I.fir,'M24 4L11 19H17L8 34H40L31 19H37ZM24 34V43']
 ];
 const extra=additions.map(([key,name,states,paper,ink,art,d])=>{
 keys.push(key);colors.push([paper,ink]);
 return {name,cls:'lt ec-card instrument',minimal:'<span class="hd">'+name+'</span><strong></strong><svg viewBox="0 0 48 48"><path d="'+d+'"/></svg>',
 build(card,{state,changed}){
 state.index=0;card.tabIndex=0;card.setAttribute('role','button');
 card.onclick=()=>{state.index=(state.index+1)%states.length;changed();Movement.sound(key,state.index)};
 card.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)card.click()}};
 return ()=>{card.querySelector('strong').textContent=states[state.index];card.setAttribute('aria-label',name+' '+states[state.index])}
 }}
 });
 const dates=['London','New York','Paris','Tokyo'];
 function print(j,s){
 const i=s.index||0,n=(18+i)%31+1;
 if(j>=21){const [key,name,states,,,art]=additions[j-21];return [art(i),name,states[i]]}
 switch(j){
 case 0:return [I.weather(200,i),['Oslo','Québec','Sapporo'][i],['−3°','−6°','1°'][i]];
 case 1:return [I.nap(),'Nap timer',$('time').textContent,end?'Ⅱ':'▶'];
 case 2:return [I.chorus(),(playing?'Ⅱ  ':'▶  ')+'Deck the Halls'];
 case 3:return [I.cookie(cookies?bites:4),'Cookies',cookies,cookies?'−':'+'];
 case 4:return [I.dial(i),dates[i]];
 case 5:return [I.lights(lit),'Lights',lit?'On':'Off'];
 case 6:return [I.calendar(n),'December',n];
 case 7:return [I.post(),'Letters to Santa · '+letters.length];
 case 8:return [I.activity(i),'Activity','Move '+(368+44*i),'Exercise<br>'+(18+4*i)+'<br>Stand<br>'+(9+i)];
 case 9:return [I.brew(i),'Cups today',((5+i)%9)+' of 8'];
 case 10:{const t=[52,95,73,125,64,108,81][(i+3)%7];return [I.matches(i),'Screen time',Math.floor(t/60)+'h '+(t%60)+'m']}
 case 11:return [I.baubles(i),'Air quality',[42,78,21][i]];
 case 12:return [I.moon(),['Last night','Sunday','Saturday'][i],['7h 46m','8h 12m','6h 55m'][i]];
 case 13:return [I.wreath(i),'Front door',i?'Unlocked':'Locked'];
 case 14:return [I.kettle(i),'Kettle',[25,60,85,100][i]+'°'];
 case 15:return [I.drifts(i),'Fresh snow',[12,18,25,6][i]+' cm'];
 case 16:return [I.todo(i),'Today · '+(i+1)%4+'/3'];
 case 17:return [I.sun(i),i?'Sunrise':'Sunset',i?'7:09':'4:32'];
 case 18:return [I.book(),'Reading',s.n+' / 30'];
 case 19:return [at(I.anim(I.pony(),'rocker'),117,125,.74,-9)+I.stars(red,[[28,104,10],[43,161,6],[172,33,11]]),'Christmas in',$('days').textContent];
 case 20:return [I.parcel(i),['Gifts','Food','Travel'][i],['$270','$180','$150'][i]];
 }}
 function mount(j,el,min,s,changed){
 j=order[j];const key=keys[j], [stock,c]=colors[j];
 el.className='w press press-'+key;el.setAttribute('role','button');el.tabIndex=0;
 el.style.setProperty('--stock',stock);el.style.setProperty('--inkcolor',c);
 el.innerHTML='<div class="face"><span class="legend"></span><strong></strong><span class="detail"></span></div>';
 const face=el.firstChild;let previous,graphic;
 function render(touched){
 const token=[s.index,s.n,j===1?$('time').textContent+!!end:j===2?playing:j===3?cookies+'-'+bites:j===5?lit:j===7?letters.length:j===19?$('days').textContent:''].join('/');
 if(token===previous)return;previous=token;
 el.dataset.pose=s.index||0;
 const [art,title,num,detail]=print(j,s);
 if(graphic!==art){draw(face,art);graphic=art}
 face.querySelector('.legend').textContent=title;face.querySelector('strong').textContent=num??'';face.querySelector('.detail').innerHTML=detail||'';
 el.classList.toggle('long',j===19&&num.length>9);el.classList.toggle('doze',j===1&&!!end);
 el.setAttribute('aria-label',j===3?(cookies?'Eat a cookie, '+cookies+' left':'Bake one cookie'):j===6?'December '+num:j===19?title+' '+num:min.getAttribute('aria-label')||title);

 }
 el.onclick=e=>{
 if(j===10&&e.detail){
 const rect=face.getBoundingClientRect(),pos=(e.clientX-rect.left)/rect.width;
 if((e.clientY-rect.top)/rect.height>.36){
 const day=Math.min(6,Math.max(0,Math.round((pos*200-25)/25)));
 const last=(s.index+3)%7;s.index=(day+4)%7;changed();Movement.respond(el,key,s.index,last);return;
 }
 }
 const previous=s.index;
 if(j===3){$(cookies?'less':'more').click();}
 else min.click();
 render(true);Movement.respond(el,key,s.index,key==="screen"?(previous+3)%7:previous);
 };
 el.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)el.click()}};
 if([1,2,3,5,7,19].includes(j))connections.push(render);
 return render
 }
 const order=[11,10,21,22,23,24,25,26,9,3,4,1,6,7,8,0,5,19,12,13,14,15,16,17,18,2,20];
 return {mount,order,extra}
})();

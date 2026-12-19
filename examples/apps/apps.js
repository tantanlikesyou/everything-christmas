const players=new WeakMap();
function appPlayer(slot,key){
 const svg=slot.querySelector('svg.eco-art');
 if(!players.has(svg))players.set(svg,ChristmasOptical.performance.mount(slot,key));
 return players.get(svg);
}
(()=>{
'use strict'
const O=ChristmasOptical,{red,blue,ice,pink,gold,pine,milk,navy,brown,mint,black,green,hot}=O.palette
const {path,line,at,anim,dot,rect,star,times,svg,shine,fill,globe,motion,group}=O
const icons={
back:'M16 3L7 12L16 21',arrow:'M21 12H3M11 4L3 12L11 20',right:'M9 4L17 12L9 20',
search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L22 22',more:'M5 12h.1M12 12h.1M19 12h.1',
camera:'M12 3H5Q3 3 3 5V19Q3 21 5 21H19Q21 21 21 19V12M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12M19 1V7M16 4H22',
mic:'M8 6A4 4 0 0 1 16 6V12A4 4 0 0 1 8 12ZM4 11A8 8 0 0 0 20 11M12 19V22M9 22H15',
down:'M4 8L12 16L20 8',share:'M9 8H5V21H19V8H15M12 15V2M8 6L12 2L16 6',home:'M3 10L12 3L21 10V21H15V15H9V21H3Z',
user:'M17 8A5 5 0 1 0 7 8A5 5 0 1 0 17 8M3 19Q3 11 12 13Q21 11 21 19Q12 24 3 19Z',
cart:'M1 4H4L9 16H19L23 8M10 20h1M18 20h1',menu:'M3 5H21M3 12H21M3 19H21',
pin:'M12 21Q-1 7 9 3Q12 2 15 3Q25 7 12 21M12 9h.1',swap:'M7 15V3L3 7M7 3L11 7M17 9V21L13 17M17 21L21 17',
layers:'M2 9L12 2L22 9L12 16ZM2 15L12 22L22 15',locate:'M2 11L22 2L13 22L10 14Z',settings:'M5 3V9M5 13V21M2 9H8M12 3V14M9 14H15M12 18V21M19 3V6M16 6H22M19 10V21',
close:'M5 5L19 19M5 19L19 5',car:'M3 21V11L6 5H18L21 11V21M3 11H21M3 18H21M7 14H8M16 14H17',
transit:'M4 5Q4 2 12 2Q20 2 20 5V16Q20 18 18 18H6Q4 18 4 16ZM4 10H20M12 3V10M8 18L5 22M16 18L19 22M8 14h.3M16 14h.3',
walk:'M15 3h.5M5 14L6 9L12 6L16 11L20 12M12 6L10 14L15 17V22M10 14L7 22',
bike:'M10 17A4 4 0 1 1 2 17A4 4 0 1 1 10 17M23 17A4 4 0 1 1 15 17A4 4 0 1 1 23 17M15 3h.5M13 20V13L8 10L13 5L16 10H20',
forward:'M3 5L10 12L3 19M12 5L19 12L12 19',addpin:'M12 3Q-3 3 12 21Q18 15 18 11M12 9h.1M16 5H22M19 2V8',
hash:'M10 2L6 22M18 2L14 22M3 8H22M2 16H21',list:'M3 8L7 6L9 2L11 6L15 8L11 10L9 14L7 10ZM16 4H22M16 12H22M10 20H22M4 20h.1',
headset:'M2 15V11A10 10 0 0 1 22 11V15M2 12Q8 9 8 15V19Q8 24 2 20ZM22 12Q16 9 16 15V19Q16 24 22 20Z',
reaction:'M11 3A9 9 0 1 0 21 13M8 10h.1M13 10h.1M8 15Q11 19 15 15M18 2V8M15 5H21',
plus:'M3 12H21M12 3V21',send:'M4 20L20 12L4 4L7 12ZM7 12H18',
bell:'M3 18H21L19 14V10Q19 4 13 4Q12 0 11 4Q5 4 5 10V14ZM10 20Q12 24 14 20',
chat:'M7 6A8 8 0 0 1 21 13L22 17L16 16M3 21L4 17A6 6 0 1 1 8 20Z',spark:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9ZM3 3L5 5M19 5L21 3M19 19L21 21M3 21L5 19',
info:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 7h.1M10 11H12V17M10 17H14',
wallet:'M2 9H22V20H2V7L18 3L20 9M18 14h.1',sprout:'M2 22Q12 16 22 22M12 19V6M12 2Q5 9 12 13Q19 9 12 2M4 10Q4 17 12 17Q20 17 20 10Q14 10 12 17Q10 10 4 10Z',
compass:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L13 13L8 16L11 11Z',transfer:'M18 6H3L7 2M3 6L7 10M6 18H21L17 14M21 18L17 22',
gift:'M2 8H22V12H2ZM4 12V21H20V12M12 8V21M12 8C-1 8 6 -6 12 8C25 8 18 -6 12 8',
cast:'M2 7V3H22V20H15M2 11A9 9 0 0 1 11 20M2 15A5 5 0 0 1 7 20M2 19h.1',
gear:'M20 10L23 12L20 14L20 18H16L14 22L11 20L7 21L6 17L2 16L3 12L2 8L6 7L7 3L11 4L14 2L16 6H20ZM16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
full:'M2 8V2H8M16 2H22V8M2 16V22H8M16 22H22V16',
shop:'M4 7H20V22H4ZM7 9V6A5 5 0 1 1 17 6V9M8 10Q12 16 16 10',
like:'M2 10H7V21H2ZM7 11L14 2Q17 2 15 10H21Q23 11 20 21H7',reshare:'M2 20Q4 9 14 9V4L22 12L14 20V15Q8 15 2 20Z',remix:'M20 8Q24 0 16 3L6 8Q2 10 6 13Q1 17 6 21L10 19M11 10L15 12L11 14ZM18 14V22M14 18H22',download:'M12 2V17L5 10M12 17L19 10M4 21H20',
}
const icon=(key,size=22,w=2)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true">${line(icons[key],'currentColor',key==='more'?4:w)}</svg>`
const image=(name,w,h,alt='')=>`<img src="media/${name}.webp" width="${w}" height="${h}" alt="${alt}">`
const btn=(name,label,content='',cls='')=>`<button type="button" data-key="${name}" aria-label="${label}" class="${cls}">${content||icon(name)}</button>`
const status=`<div class="status" aria-hidden="true"><span>9:41</span>${svg(times(4,i=>rect(i*5,8-i*2.4,3.5,4+i*2.4,'currentColor',.9))+line('M28 4Q35 -2 43 4M31 7Q35 3 40 7M34 10Q35 9 37 10','currentColor',2.4)+rect(52,1,25,11,'none',3).replace('fill=', 'stroke="currentColor" stroke-opacity=".45" fill=')+rect(54,3,21,7,'currentColor',2)+rect(78,5,1,3,'currentColor'),80,13)}</div>`
const nav=items=>`<footer>${items.map(([key,title,content])=>btn(key,title,content)).join('')}</footer>`
function app(id,title,body,setup){
 return card=>{
  card.dataset.app=id
  card.setAttribute('aria-label',title)
  card.innerHTML=`<div class="screen">${id==='slack'?status.replace('9:41','9.41'):status}${body}</div><div class="scrim" hidden><section role="dialog" aria-label="Details">${btn('close','Close')}<h2></h2><div class="detail"></div></section></div>`
  const $=s=>card.querySelector(s),get=k=>$(`[data-key="${k}"]`),layer=$('.scrim'),detail=$('.detail')
  let prior
  const hide=()=>{layer.hidden=true;$('.screen').inert=false;prior?.focus({preventScroll:true})}
  function show(heading,content){
   if(layer.hidden)prior=card.contains(document.activeElement)?document.activeElement:null
   $('h2').textContent=heading;detail.innerHTML=content;layer.hidden=false;$('.screen').inert=true
   $('.scrim button').focus({preventScroll:true})
   motion.play($('section'),[{translate:'0 32px',opacity:0},{translate:'0 0',opacity:1}],250)
  }
  const on={}, festive=()=>card.dataset.level==='festive',original=()=>card.dataset.level==='original'
  card.onclick=e=>{
   if(e.target===layer)return hide()
   const t=e.target.closest('button')
   if(!t)return
   if(t.matches('.scrim [data-key=close]'))return hide()
   const k=t.dataset.key
   if(on[k])on[k](t)
  }
  card.onkeydown=e=>{if(e.key==='Escape'&&!layer.hidden)hide()}
  return setup({card,$,get,on,show,hide,festive,original})
 }
}

const shirt='Apricot Orange Floral',cost='<sup>$</sup>12<sup>99</sup>',about='High-Quality Material: Experience the perfect blend of comfort and style with our versatile short sleeve womens tops. Crafted from'
const amazon=app('amazon','Amazon Shopping',`
<header class="azhead"><form>${btn('arrow','Back')}<div>${icon('search',19,2.3)}<input aria-label="Search or ask a question" placeholder="Search or ask a question">${btn('camera','Image search')}${btn('mic','Voice search')}</div></form></header>
<div class="azbody scroll">
${btn('option','Color (17), '+shirt,`<small>Color (17):</small><b>${shirt}</b>${image('shirt',30,27)}${icon('right',16)}`)}
<div class="price"><strong aria-label="$12.99">${cost}</strong> <s>$19.99</s> (35% off)<span class="art gifts"></span></div>
${image('prime',64,20,'Prime')}
<b class="delivery">Get it by Friday, October 2.</b>
<div class="seller">Sold by SZ Kistore and Fulfilled by Amazon.</div>
<strong class="about">About this item</strong>
<div class="bullet">${about}</div>
<div class="extra" hidden>${shirt} · SZ Kistore</div>
${btn('more','Show more',icon('down',16,2.6)+'<span>Show more</span>')}
${btn('details','See all details','See all details')}
${btn('add','Add to Cart','<span class="art box"></span><span>Add to Cart</span><b aria-live="polite"></b>','primary')}
<div class="azshare">${btn('share','Share',icon('share',18)+'Share')}<p>Share this page with your friends.</p></div>
</div>
${nav([['home','Home'],['user','Account'],['cart','Cart',icon('cart',27)+'<b>0</b>'],['menu','Menu'],['assistant','Assistant',image('assistant',25,25)]])}`,
({$,on,show,hide,get,original,festive})=>{
 let quantity=0
 function paint(){
  $('[data-key=cart] b').textContent=quantity
  get('cart').setAttribute('aria-label','Cart, '+quantity)
  $('.primary b').textContent=quantity?'× '+quantity:''
  if(original()){$('.box').replaceChildren();$('.gifts').replaceChildren();return}
  const pack=(x,y,z,angle,paper,ribbon)=>at(anim(rect(-32,-18,64,47,paper)+rect(-36,-24,72,14,paper)+rect(-6,-24,12,53,ribbon)+at(O.tie(ribbon,ribbon),0,-24,.67),'present'),x,y,z,angle)
  $('.box').innerHTML=festive()?svg(pack(49,53,1,-8,fill('fir'),red),100,90):svg(pack(48,52,1,9,fill('bar'),'#015e7a'),96,88)
  $('.gifts').innerHTML=festive()?O.prints.draw('cart'):''
 }
 function update(delta){quantity=Math.max(0,Math.min(99,quantity+delta));paint();if(festive())appPlayer($('.gifts'),'cart').play();motion.pop($('.primary b'));motion.pop(get('cart'));if(!original())$('.screen').querySelectorAll('.eco-present').forEach((p,i)=>motion.play(p,[{translate:'0 -14px',rotate:'-14deg'},{translate:'0 4px',rotate:'8deg'},{translate:'0',rotate:'0deg'}],480,'0 0',i*55))}
 on.add=()=>update(1)
 on.cart=()=>show('Cart',quantity?shirt+'\n$'+(12.99*quantity).toFixed(2)+'\n'+btn('minus','Remove one','−')+' '+quantity+' '+btn('plus','Add one','+'):'Your cart is empty.')
 on.minus=()=>{update(-1);on.cart()};on.plus=()=>{update(1);on.cart()}
 on.more=t=>{const open=$('.extra').hidden;$('.extra').hidden=!open;t.querySelector('span').textContent=open?'Show less':'Show more';t.setAttribute('aria-expanded',open);t.setAttribute('aria-label',t.textContent)}
 on.option=on.details=()=>show(shirt,image('shirt',60,54)+'\n$12.99 · Prime\nSold by SZ Kistore and Fulfilled by Amazon.\n\n'+about+'…')
 const search=()=>{const matches=(shirt+' short sleeve womens tops '+about).toLowerCase().includes($('input').value.trim().toLowerCase());show('Search',matches?btn('option',shirt,image('shirt',30,27)+shirt):'No results')}
 $('form').onsubmit=e=>{e.preventDefault();search()}
 on.assistant=on.camera=on.mic=()=>$('input').focus()
 on.home=()=>{$('input').value='';$('.azbody').scrollTop=0;on.option()};on.arrow=on.home
 on.share=()=>show('Share',shirt+' · $12.99\n'+btn('select','Select text','Select text')+'<input readonly value="Apricot Orange Floral · $12.99">')
 on.select=()=>$('.detail input').select()
 on.menu=()=>show('Menu',btn('details','Product details','Product details')+btn('cart','Cart','Cart'))
 on.user=()=>show('Account',btn('cart','Cart','Cart · '+quantity))
 return paint
})

const samples=[[0,355],[7,355],[12,352],...[351.4,351,350.5,350,349.2,348.5,347.7,346.8,345.8,344.7,343.5,341.9,340.3,338.5,336.5,334.2,331.7,328.8,325.8,322.2,318.2,313.8,308.8,303.2,297.2,290.2,282.5,274,264.3,253.7,241.5].map((v,i)=>[(i+2)*12,v]),[393,232]]
const curve='M'+samples.map(pair=>pair.join(' ')).join('L')
const accounts=[['wallet','Individual Cash Account','Individual · 🚀 3.95% APY','$2.00'],['bank','Cash','Bank of America','$6,573.40'],['sprout','Individual Automated Investing Account','Individual','$508.83']]
const account=i=>{const [key,title,info,balance]=accounts[i];return btn(key,title,`<span>${key==='bank'?image('bank',40,40):icon(key,24,1.5)}</span><div><b>${title}</b><small>${info}</small></div><div>${balance}${i===1?'<small>2 hours ago</small>':''}</div>`,'account')}
const wealth=app('wealthfront','Wealthfront',`
<div class="projection">
<div class="net"><strong>$7,084</strong>${btn('goals','Goals',icon('spark',22)+'Goals')}</div>
${btn('info','Projection details','<span>$420M net worth at 92</span>'+icon('info',15))}
<svg viewBox="0 0 393 394" class="curve" aria-hidden="true"><defs><linearGradient id="worth" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".31"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs>
${line('M0 232H393M0 294H393M0 355H393','currentColor',.6,'stroke-dasharray="2 2" opacity=".25"')+path(curve+'V356H0Z','url(#worth)')+line(curve,'currentColor',2)}</svg>
<div class="guide"><small>$420M</small><small>$210M</small></div>
<div class="ticks"><small>Today</small><small>Age 59</small><small>Age 92</small></div>
<div class="cursor"></div><span class="trail art"></span>
<input class="primary" type="range" aria-label="Projection age" min="26" max="92" value="92">
</div>
<div class="accounts"><div class="total"><b>Cash</b><b>$6,575.40</b></div>${account(0)}${account(1)}<div class="total"><b>Investments</b><b>$508.83</b></div>${account(2)}</div>
${nav([['home','Home'],['compass','Explore'],['transfer','Transfers'],['gift','Rewards'],['user','Profile']])}`,
({$,on,show,original,festive})=>{
 const slider=$('.primary')
 function draw(){
  const age=+slider.value,x=(age-26)/66*393,f=festive()
  const i=Math.max(1,samples.findIndex(p=>p[0]>=x)),[x0,y0]=samples[i-1],[x1,y1]=samples[i],y=y0+(x-x0)*(y1-y0)/(x1-x0)
  const label=age===26?'$7,084 today':(age===92?'$420M':y>354.8?'≈$7K':'≈$'+Math.round((355-y)/123*420)+'M')+' net worth at '+age
  $('[data-key=info] span').textContent=label;slider.setAttribute('aria-valuetext',label)
  const ink=f?gold:'#504db1',cx=Math.min(393-(f?65:34),Math.max(f?133:78,x))
  const inset=document.body.classList.contains('excerpt')
  const start=inset?24:6,goal=inset&&original()?Math.max(24,Math.min(369,x)):x
  const marker=dot(x,y,4,ink)+line('M'+x+' '+y+'L'+goal+' '+(y-28),ink,2)
  const plain=(u,v,goal)=>at(dot(0,0,16,goal?'#5ac5ab':ink)+dot(0,0,14,'white')+at(line(icons[goal?'spark':'wallet'],navy,2),-7,-7,.62),u,v)
  const toy=O.create({blue:f?red:'#42318b',ice:f?milk:'#a6ccfa',red:f?pink:'#504db1',gold:f?gold:'#de87c6'})
  const horse=at(anim(toy.pony(),'horse'),cx,y-(f?50:38),f?.56:.32,-8)
  const hills=anim(O.stars(milk,[[140,208,9],[83,272,5],[226,185,6],[272,238,10],[190,251,4]]),'twinkles')+O.trees(16,350,37,ice)+O.trees(79,350,24,ice)+times(13,j=>{const [a,b]=samples[4+j*2];return dot(a,b+9,3,[pink,mint,gold][j%3])})
  if(f&&!$('.trail').firstChild)$('.trail').innerHTML=O.library.draw('fir',1); if(!f)$('.trail').replaceChildren()
  const wallet=inset&&x<65?'':plain(start,327,false)+line('M'+start+' 343V355',ink,2)
  $('.cursor').innerHTML=svg((f?hills:wallet)+marker+(original()?plain(goal,y-28,true):line('M'+x+' '+(y-28)+'L'+cx+' '+(y-22),ink,1.5,'stroke-dasharray="3 4"')+horse),393,394)
 }
 slider.oninput=draw;slider.onchange=()=>{const horse=$('.eco-horse');if(!horse)return;
 motion.rotate(horse,[-12,9,-6,4,-2,0],1180,'0 60px');
 motion.rotate(horse.firstElementChild,[-24,16,-9,6,0],1020,'48px 9px');
 if(festive())appPlayer($('.trail'),'fir').play()}
 on.goals=on.info=()=>show('Goals',$('[data-key=info] span').textContent+'\n\nToday · $7,084\nAge 92 · $420M')
 accounts.forEach(([key,title,info,balance])=>on[key]=()=>show(title,balance+'\n'+info))
 on.home=()=>{slider.value=92;draw()}
 on.compass=on.transfer=on.user=()=>show('Accounts',accounts.map(([key,title])=>btn(key,title,title)).join(''))
 on.gift=()=>show('Rewards',btn('wallet','Individual Cash Account','Individual · 🚀 3.95% APY'))
 return draw
})


O.appMounts={amazon,wealthfront:wealth};
})();
(() => {
'use strict';
const O=ChristmasOptical;
const paths={
 close:'M5 5L19 19M5 19L19 5', back:'M20 12H4M11 5L4 12L11 19', share:'M8 10H5V21H19V10H16M12 16V2M7 7L12 2L17 7',
 info:'M12 2a10 10 0 1 1-.01 0ZM12 11V17M12 7v.5', output:'M8 17a7 7 0 1 1 8 0M6 19a10 10 0 1 1 12 0M10 15a4 4 0 1 1 4 0M12 14l-4 7h8z',
 settings:'M9 2H15L16 5L20 7L22 11L20 14L20 18L16 21L13 20L9 22L5 20L5 16L2 13L3 8L7 6ZM12 8a4 4 0 1 0 .01 0Z',
 plus:'M12 2a10 10 0 1 1-.01 0ZM7 12H17M12 7V17', board:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3ZM8 7V17M12 7V17M16 7V17',
 more:'M4 10a2 2 0 1 0 .01 0ZM12 10a2 2 0 1 0 .01 0ZM20 10a2 2 0 1 0 .01 0Z',
 date:'M4 4H20V20H4ZM5 9H19M15 15h.4', alarm:'M12 5a8 8 0 1 0 .01 0ZM12 8V13H16M3 7Q2 2 7 3M17 3Q22 2 21 7M6 19L4 22M18 19L20 22',
 link:'M6 3a3 3 0 1 0 .01 0ZM18 15a3 3 0 1 0 .01 0ZM6 9Q6 18 15 18',
 tag:'M3 12L12 3H21V12L12 21ZM15.5 8H16', goal:'M11 3A9 9 0 1 0 21 13M12 7A5 5 0 1 0 17 12M12 12L21 3M17 7V3M17 7H21',
 inbox:'M2 16L5 3H19L22 16V21H2ZM2 16H9L11 18H13L15 16H22', today:'M2 3H22V21H2ZM2 8H22', upcoming:'M2 3H22V21H2ZM2 8H22M7 12h.5M12 12h.5M17 12h.5M7 17h.5M12 17h.5M17 17h.5',
 browse:'M13 3H3V21H21V11M7 8H13M7 12H17M7 16H17M19 1a3 3 0 1 1-.1 0Z',
 heart:'M12 21L3 12C-3 3 8 0 12 6C16 0 27 3 21 12Z',
 home:'M2 12L12 2L22 12V21H15V15L12 13L9 15V21H2Z', maps:'M12 7H8L1 21H22V10M7 21L12 8M15 21L16 16M10 16H22M17 1C9 1 12 9 17 13C21 9 25 1 17 1Z',
 record:'M12 1a11 11 0 1 1-.01 0ZM12 6a6 6 0 1 1-.01 0Z', groups:'M1 15L12 1L23 15L18 22L6 9M6 22L18 8M1 15L6 22',
 you:'M8 4H3V23H21V4H16M8 7V4a4 3 0 1 1 8 0V7ZM8 18V15M12 18V13M16 18V10',
 help:'M12 2a10 10 0 1 0 .01 0ZM9 9C9 5 15 5 15 9C15 11 12 11 12 14M12 17h.1',
 play:'M6 3Q6 1 8 2L21 11Q22 12 21 13L8 22Q6 23 6 21Z', pause:'M6 3H10V21H6ZM15 3H19V21H15Z',
 down:'M6 9L12 15L18 9'
};
function icon(name,w=22,stroke=1.9,solid=false){
 return '<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+stroke+'"><path d="'+paths[name]+'"/></svg>';
}
const bar=(gps=false)=>`<div class="trial-bar"><span>9:41${gps?'<svg viewBox="0 0 13 13" width="13"><path fill="currentColor" d="M0 6L13 0L7 13H6V7H0Z"/></svg>':''}</span><svg width="79" height="14" viewBox="0 0 79 14" fill="currentColor" aria-hidden="true"><rect y="8" width="3.5" height="5" rx="1"/><rect x="5.3" y="6" width="3.5" height="7" rx="1"/><rect x="10.6" y="3" width="3.5" height="10" rx="1"/><rect x="16" y="1" width="3.5" height="12" rx="1"/><path d="M26 5Q34 -3 42 5M29 8Q34 3 39 8" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M31.2 10Q34 7.5 36.8 10L34 13Z"/><rect x="51.5" y="1" width="24" height="12" rx="3.6" fill="none" stroke="currentColor" opacity=".45"/><rect x="53" y="2.5" width="21" height="9" rx="2.6"/><path d="M77 5Q80 7 77 9Z"/></svg></div>`;
const button=(name,cls,html)=>`<button class="${cls}" aria-label="${name}">${html}</button>`;
const art='<span class="trial-art" aria-hidden="true"></span>';
const nav=items=>'<nav class="trial-nav">'+items.map((s,i)=>`<button ${i===0?'aria-current="page"':''}>${icon(s.toLowerCase(),24,2,i===0&&s==='Home')}<span>${s}</span></button>`).join('')+'</nav>';
function shell(card,name,html){
 card.dataset.app=name;
 card.setAttribute('aria-label',({airbnb:'Airbnb',ubereats:'Uber Eats',todoist:'Todoist',headspace:'Headspace',strava:'Strava'})[name]);
 card.innerHTML='<div class="trial-view">'+html+'</div><section class="trial-cover" hidden><div role="dialog" aria-label="Details" class="trial-sheet"><header><b></b>'+button('Close panel','trial-x',icon('close'))+'</header><div class="trial-body"></div></div></section>';
 const q=s=>card.querySelector(s),cover=q('.trial-cover'),body=q('.trial-body'),view=q('.trial-view');
 let previous;
 function dismiss(){cover.hidden=true;view.inert=false;previous?.focus({preventScroll:true})}
 q('.trial-x').onclick=dismiss;
 cover.onclick=e=>{if(e.target===cover)dismiss()};
 card.onkeydown=e=>{if(e.key==='Escape'&&!cover.hidden)dismiss()};
 function open(title,content){
  previous=document.activeElement;
  q('.trial-sheet header b').textContent=title;
  q('.trial-sheet').setAttribute('aria-label',title);
  body.innerHTML=content;
  cover.hidden=false;view.inert=true;
  (body.querySelector('input,textarea')||q('.trial-x')).focus();
 }
 function choose(title,choices,cb){
  open(title,choices.map(c=>'<button>'+c+'</button>').join(''));
  [...body.querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{dismiss();cb?.(i)});
 }
 function bind(sel,fn){q(sel).onclick=fn}
 function share(text){open('Share','<textarea readonly rows="4" aria-label="Share preview"></textarea>');body.firstElementChild.value=text;body.firstElementChild.select()}

 let controller;
 function draw(key,fraction,action=false,active=false){
   const slot=q('.trial-art');
   controller?.destroy();
   const mode=card.dataset.level;
   if(mode==='original'){slot.replaceChildren();return}
   const subject=mode==='medium'?key:(key==='turntable'?'bear':'hare');
   slot.innerHTML=O.catalog.items.find(x=>x.key===subject).source==='extra'?O.extra.draw(subject,fraction,active):O.library.draw(subject,fraction);
   controller=appPlayer(slot,subject);
   if(action)controller.play();
 }
 return {q,open,choose,bind,dismiss,share,draw};
}

function headspace(card){
 const {q,bind,choose,share,draw,open}=shell(card,'headspace',bar()+button('Close meditation','hs-close',icon('close',22,3.5))+`
  <div class="hs-head"><div>Meditation</div><h1>Perspective</h1>
  <div class="hs-controls"><button class="hs-guide"><img src="img/andy.png" alt=""><span>Andy</span></button><button class="hs-length"><span>3 mins</span></button></div></div>
  ${button('Play','hs-play trial-primary',art+'<span class="hs-disc"></span>')}
  <div class="hs-track"><input aria-label="Playback position" type="range" min="0" max="276" value="33"><div><span>0:33</span><span>4:36</span></div></div>
  <div class="hs-tools">${['share','info','output','settings'].map((key,i)=>button(['Share','About','Audio output','Playback speed'][i],'hs-'+key,icon(key,22,2.2))).join('')}</div>`);
 const range=q('.hs-track input'),play=q('.hs-play');
 const time=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
 const durations=document.body.classList.contains('excerpt')?[180,300,600]:[276,300,600];
 range.max=durations[0];
 let playing=false,timer=0,start,elapsed=33,speed=1;
 function paint(action=false,progressOnly=false){
  play.setAttribute('aria-label',playing?'Pause':'Play');
  play.setAttribute('aria-pressed',String(playing));
  q('.hs-disc').innerHTML=icon(playing?'pause':'play',25,1,true);
  range.value=Math.floor(elapsed);
  range.setAttribute('aria-valuetext',time(+range.value));
  q('.hs-track span').textContent=time(+range.value);
  q('.hs-track span:last-child').textContent=time(+range.max);
  range.style.setProperty('--pct',100*range.value/range.max+'%');
  if(!progressOnly)draw('turntable',elapsed/range.max,action,playing);
 }
 function run(next){
  clearInterval(timer); playing=next;
  if(next){
   if(elapsed>=+range.max)elapsed=0;
   start=performance.now();
   timer=setInterval(()=>{
    let now=performance.now();
    elapsed=Math.min(+range.max,elapsed+(now-start)*speed/1000);start=now;
    if(elapsed>=+range.max)run(false);
    else if(Math.floor(elapsed)!==+range.value)paint(false,true);
   },150);
  }
  paint(playing);
 }
 play.onclick=()=>run(!playing);
 range.oninput=()=>{elapsed=+range.value;start=performance.now();if(elapsed>=range.max)run(false);else paint()};
 bind('.hs-close',()=>{run(false);choose('Perspective',['Resume','Restart'],i=>{if(i===1)elapsed=0;run(true)})});
 bind('.hs-guide',()=>choose('Meditation',['Andy','Unguided'],i=>{q('.hs-guide img').hidden=!!i;q('.hs-guide span').textContent=i?'Unguided':'Andy'}));
 bind('.hs-length',()=>choose('Duration',['3 mins','5 mins','10 mins'],i=>{q('.hs-length span').textContent=[3,5,10][i]+' mins';range.max=durations[i];elapsed=0;run(false)}));
 bind('.hs-share',()=>share('Perspective · '+q('.hs-guide span').textContent+' · '+q('.hs-length span').textContent));
 bind('.hs-info',()=>open('Perspective','<p>Meditation · '+time(+range.max)+'</p><p>Silent playback preview</p>'));
 bind('.hs-output',()=>choose('Audio output',['This device · Silent preview']));
 bind('.hs-settings',()=>choose('Playback speed',[.5,1,1.5,2].map(s=>s+'×'+(s===speed?' ✓':'')),i=>speed=[.5,1,1.5,2][i]));
 return ()=>paint(playing);
}
function todoist(card){
 const tasks=[
  ['Submit writing task','Friday 4:00 PM-5:00 PM','#b94e42'],['Meet with tutor','Saturday 9:00 AM-1:00 PM','#3867bf'],['Research articles','Saturday 7:00 PM','#c57b20']
 ];
 const {q,open,bind,choose,draw,dismiss}=shell(card,'todoist',bar()+`
 <header class="td-top"><strong>Inbox</strong><div>${button('Layout','td-layout',icon('board',24))}${button('More','td-more',icon('more',27))}</div></header>
 <section data-scroll class="td-list"><h2>(No Section) <span aria-live="polite"></span></h2><div class="td-items"></div><button class="td-add">${icon('plus',24,1.5)}Add Task</button>${art}</section>
 ${nav(['Inbox','Today','Upcoming','Browse'])}`);
 const list=q('.td-items');
 const completed=new Set();
 let hide=false;
 function render(action=false){
  q('.td-list h2 span').textContent=tasks.length-completed.size;
  [...list.children].forEach((b,i)=>{b.hidden=hide&&completed.has(i);b.setAttribute('aria-checked',completed.has(i))});
  draw('fir',completed.size/tasks.length,action)
 }
 function add([label,date,color],i){
  const b=document.createElement('button');
  b.className='td-item'+(i===0?' trial-primary':'');
  b.style.setProperty('--ring',color);b.setAttribute('role','checkbox');
  b.innerHTML=`<span class="td-check"></span><span class="td-name"></span>
  ${i===0?'<span class="td-description">chapter 4</span>':''}
  ${date?`<span class="td-date">${i===0?'<span>'+icon('link',15)+' 0/2</span>':''}<span>${icon('date',14)}${date}</span>${i===2?'<span>'+icon('goal',15)+'In 5 days</span>':''}${icon('alarm',15)}</span>`:''}
  ${i===0?'<span class="td-tag">'+icon('tag',14)+'college</span>':''}`;
  b.querySelector('.td-name').textContent=label;
  b.onclick=()=>{completed.has(i)?completed.delete(i):completed.add(i);render(true)};
  list.append(b);
 }
 tasks.forEach(add);
 bind('.td-add',()=>{
  open('Add Task','<form><input aria-label="Task name" placeholder="Task name" required maxlength="120"><button type="submit">Add Task</button></form>');
  q('form').onsubmit=e=>{
   e.preventDefault();const label=q('input').value.trim();if(!label)return;
   tasks.push([label,'','#847476']);add(tasks.at(-1),tasks.length-1);dismiss();render(true);q('.td-list').scrollTop=q('.td-list').scrollHeight;
  };
 });
 bind('.td-layout',()=>choose('Layout',['Board','Compact'],i=>list.classList.toggle('td-compact',!!i)));
 bind('.td-more',()=>choose('Inbox',[hide?'Show completed':'Hide completed'],()=>{hide=!hide;render()}));
 const tabs=[...card.querySelectorAll('.trial-nav button')];
 tabs[0].onclick=()=>q('.td-list').scrollTop=0;
 tabs[1].onclick=()=>open('Today','<p>No tasks due today</p>');
 tabs[2].onclick=()=>open('Upcoming',tasks.slice(0,3).map(([label,date],i)=>completed.has(i)?'':'<p>'+label+'<br>'+date+'</p>').join('')||'<p>No upcoming tasks</p>');
 tabs[3].onclick=()=>choose('Browse',['Inbox','college'],i=>{if(i)list.firstElementChild.focus()});
 return ()=>render();
}


Object.assign(O.appMounts,{headspace,todoist});
})();

const opt=ChristmasOptical;
const order=['amazon','wealthfront','headspace','todoist'];
const review=document.querySelector('select');
const args=new URLSearchParams(location.search);
// The unstyled app is the original screen in the product comparison.
const excerpt=args.has('embed') && args.has('excerpt');
const initial=excerpt ? 'original' : location.hash.slice(1);
if(excerpt)document.body.classList.add('excerpt');
const demo=opt.showcase(order.map(k=>opt.appMounts[k]),initial);
if(args.has('embed'))document.body.classList.add('embedded');
if(review){
 const grid=document.querySelector('main');
 function pick(key){
  review.value=key;
  for(let card of grid.querySelectorAll('article'))card.hidden=card.dataset.app!==key;
  grid.querySelector('article[hidden] .hs-play[aria-pressed=true]')?.click();
  grid.scrollTop=0;
 }
 pick(order.includes(args.get('app'))?args.get('app'):order[0]);
 review.onchange=()=>pick(review.value);
 if(excerpt || (args.has('embed') && args.has('comparison'))){
  document.querySelector('.chooser').style.display='none';
  const modes=['original','medium','festive'];
  const origin=location.protocol==='file:'?'*':location.origin;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let paused=false,transition,revision=0;
  const santa=args.has('santa');
  let previous;
  if(santa){
   document.body.classList.add('duo');
   grid.style.touchAction='pan-y pinch-zoom';
   grid.style.userSelect='none';
   let start,swiped=false;
   grid.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0)return;
    swiped=false;
    if(e.target.closest('input,textarea,[role=slider]'))return;
    start={x:e.clientX,y:e.clientY,id:e.pointerId};
   });
   window.addEventListener('pointermove',e=>{
    if(!start || start.id!==e.pointerId || !e.buttons)return;
    const dx=e.clientX-start.x;
    if(Math.abs(dx)<36 || Math.abs(dx)<Math.abs(e.clientY-start.y)*1.3)return;
    swiped=true;
    start=null;
    parent.postMessage({type:'ec-santa-swipe',direction:Math.sign(dx)},origin);
   });
   for(const name of ['pointerup','pointercancel','blur'])window.addEventListener(name,()=>start=null);
   grid.addEventListener('click',e=>{
    if(swiped && e.detail){e.preventDefault();e.stopImmediatePropagation();swiped=false}
   },true);
  }
  for(const event of ['pointerdown','keydown','focusin']){
   grid.addEventListener(event,()=>parent.postMessage({type:'ec-interaction'},origin),true);
  }
  addEventListener('message',e=>{
   if(e.source!==parent || e.origin!==location.origin)return;
   if(e.data?.type==='ec-motion'){
    paused=e.data.paused;
    if(paused)transition?.skipTransition();
    return;
   }
   if(santa && e.data?.type==='ec-wipe'){
    if(previous){
     const {direction,progress}=e.data;
     const amount=Math.max(0,Math.min(progress,1))*100+'%';
     previous.style.clipPath=direction>0?'inset(0 0 0 '+amount+')':'inset(0 '+amount+' 0 0)';
     if(progress>=1){previous.remove();previous=null}
    }
    return;
   }
   if(e.data?.type!=='ec-excerpt')return;
   const {app,level}=e.data;
   if(!order.includes(app)||!Number.isInteger(level)||!modes[level])return;
   const changed=review.value!==app;
   transition?.skipTransition();
   if(santa){
    previous?.remove();
    previous=null;
    // Only the outgoing pixels are disposable. Keep the live app and its state.
    if(!changed && e.data.wipe && !paused){
     previous=grid.cloneNode(false);
     previous.append(grid.querySelector('article:not([hidden])').cloneNode(true));
     previous.inert=true;
     previous.style.cssText='position:fixed;inset:0;margin:auto;pointer-events:none;z-index:10;box-shadow:none';
     document.body.append(previous);
    }
    if(changed)pick(app);
    demo.select(modes[level]);
    return;
   }
   if(changed)pick(app);
   const current=++revision;
   const paint=()=>{if(current===revision)demo.select(modes[level])};
   if(!changed && !paused && !reduced.matches && document.startViewTransition &&
      grid.querySelector('article:not([hidden])').dataset.level!==modes[level]){
    transition=document.startViewTransition(paint);
    // A new slider position can cancel a transition before its first frame.
    transition.ready.catch(error=>{if(error.name!=='AbortError')throw error});
   }else paint();
  });
 }

}

// Share the illustration rig with real interactions and never start app actions.
if(args.has('embed') && args.has('animate')){
 const roles={
   wealthfront:['.trail','fir'],amazon:['.gifts','cart'],
   headspace:['.trial-art','bear'],todoist:['.trial-art','hare']
 };
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let visible=false,paused=false,timer,playing;
 function rest(){
   clearTimeout(timer);
   playing?.stop();
   playing=null;
   document.body.classList.remove('ambient');
 }
 function schedule(delay=320){
   rest();
   const card=document.querySelector('article:not([hidden])[data-level="festive"]');
   if(!visible || document.hidden || reduced.matches || paused || !card)return;
   const [selector,key]=roles[card.dataset.app];
   function perform(){
     const slot=card.querySelector(selector);
     if(slot?.querySelector('svg.eco-art')){
       playing=appPlayer(slot,key);
       playing.play(.88);
     }
     document.body.classList.add('ambient');
     timer=setTimeout(perform,4700);
   }
   timer=setTimeout(perform,delay);
 }
 new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;
   schedule();
 }).observe(document.body);
 new MutationObserver(records=>{
   if(records.some(r=>r.target.matches('article')))schedule();
 }).observe(document.querySelector('main'),{subtree:true,attributes:true,attributeFilter:['hidden','data-level']});
 addEventListener('message',e=>{
   if(e.source!==parent || e.origin!==location.origin || e.data?.type!=='ec-motion')return;
   paused=e.data.paused;
   schedule();
 });
 document.addEventListener('visibilitychange',()=>schedule());
 reduced.addEventListener('change',()=>schedule());
 for(const event of ['pointerdown','keydown','input']){
   document.addEventListener(event,()=>schedule(3600),true);
 }
}

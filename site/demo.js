const byId = name => document.getElementById('ec-' + name);
const stage = byId('stage'), transform = byId('transform'), random = byId('random');
const pick = count => Math.floor(Math.random() * count);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
let festive = false;

function mountWidget(widget, index, state = {}, copies = []) {
  const pair = document.createElement('div');
  pair.className = 'pair';
  pair.innerHTML = [widget.minimal, ""].map(html =>
    '<figure><div class="w ' + widget.cls + '">' + html + '</div></figure>').join('');
  stage.append(pair);
  const cards = [...pair.querySelectorAll('.w')];
  const changed = () => copies.forEach(copy => {
    copy.renders.forEach((render, i) => render(copy.pair === pair && copy.cards[i].parentElement.classList.contains("cur")));
  });
  const renders=[widget.build(cards[0],{state,changed,festive:false}),Press.mount(index,cards[1],cards[0],state,changed)];
  renders.forEach(render => render(false));

  cards[0].parentElement.classList.add('cur'); cards[1].parentElement.inert=true;
  const item = {pair, cards, renders};
  copies.push(item);
  return item;
}

const install = document.querySelector('#agent');
const agents = [...document.querySelectorAll('[data-agent]')];
agents.forEach(button => button.onclick = () => {
  byId('title').textContent = button.dataset.agent === 'other' ? 'Other agents' : 'Add to ' + button.textContent;
  agents.forEach(other => byId(other.dataset.agent).hidden = other !== button);
  install.showModal();
});
byId('close').onclick = () => install.close();
install.onclick = e => {
  const r = install.getBoundingClientRect();
  if(e.target === install && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) install.close();
};

// Small illustrated versions and the larger widgets share one set of controls.
const connections=[];
const picture=(id,name,plain,action,paint)=>({
 name,art:true,cls:'ec-card lt miniature mini-'+id,
 minimal:plain,festive:'<span class="caption"></span>',
 build(card,{festive:fx}){
  card.tabIndex=0;card.setAttribute('role','button');
  card.classList.toggle('print',fx);

  const redraw=()=>paint(card,fx);
  connections.push(redraw);
  card.onclick=()=>{$(action).click();redraw()};
  card.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)card.click()}};
  return redraw
 }
});
const title=(c,s)=>{c.querySelector('.caption').textContent=s;c.setAttribute('aria-label',s)};
const musicCard=picture('music','Music','<div class="vinyl"><i></i></div><span class="caption"></span>','music',(card,fx)=>{
 card.classList.toggle('sound',playing);title(card,'Deck the Halls');card.setAttribute('aria-label',(playing?'Stop':'Play')+' Deck the Halls')
});
const timerCard=picture('nap','Nap timer','<div class="ring"></div><span class="caption"></span>','start',(c,fx)=>{
 title(c,$('time').textContent);c.classList.toggle('running',!!end);
 c.setAttribute('aria-label','Nap timer '+$('time').textContent+' '+$('start').getAttribute('aria-label'))
});
const biscuit=picture('bake','Cookies','<span class="caption"></span>','more',c=>{title(c,String(cookies));c.setAttribute('aria-label','Add cookie, '+cookies+' cookies')});
const mail=picture('mail','Letters to Santa','<span class="envelope"></span><span class="caption"></span>','bird',c=>title(c,'Letters to Santa · '+letters.length));
const ambient=picture('bells','Lights','<span class="lgt"><i></i></span><span class="caption"></span>','lights',c=>{c.classList.toggle('on',lit);title(c,lit?'On':'Off');c.setAttribute('aria-label','Lights '+(lit?'on':'off'))});
const advent=picture('advent','Christmas in','<span class="caption"></span>','sleigh',c=>{
 title(c,$('days').textContent);c.setAttribute('aria-label','Christmas in '+$('days').textContent+'. Switch days or hours');
});
const [weather,budget,activity,world,cups,screen,air,sleep,door,calendar,kettle,snow,tasks,sun,reading]=WIDGETS;
WIDGETS.splice(0,WIDGETS.length,weather,timerCard,musicCard,biscuit,world,ambient,calendar,mail,activity,cups,screen,air,sleep,door,kettle,snow,tasks,sun,reading,advent,budget);
const catalog=WIDGETS.concat(Press.extra);
WIDGETS.splice(0,WIDGETS.length,...Press.order.map(i=>catalog[i]));
function refresh(){connections.forEach(fn=>fn())}
document.addEventListener('click',refresh);setInterval(refresh,500);
const size=new ResizeObserver(([entry])=>{
 const {width,height}=entry.contentRect;
 if (document.body.dataset.bento === 'carousel') {
   stage.style.zoom = Math.min(2.15, Math.max(1.13, width / 742), height / 245);
   stage.style.setProperty('--pitch','204px');
   return;
 }
 if (document.body.dataset.flight) {
   const scale = Math.min(1.19,(height-104)/183, width<550 ? 1.08 : width/612);
   stage.style.zoom = scale;
   stage.style.setProperty('--pitch',Math.max(201,width/scale/3)+'px');
   return;
 }
 const scale=document.body.dataset.bento==='widgets' && width<565 ?
   Math.min(1.1,(height-110)/170) :
   Math.min(1.31,Math.max(.86,(height-148)/170),width<565?1.04:width/645);
 stage.style.zoom=scale;
 stage.style.setProperty('--pitch',Math.max(215,width/scale/3)+'px')
});
size.observe(document.querySelector('.ec-demo'));

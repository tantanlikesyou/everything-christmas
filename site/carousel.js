(() => {
  const flight = document.body.dataset.flight;
  if (!flight && document.body.dataset.bento === 'apps') {
    Movement.install();
    return;
  }
  const viewport = byId('window'), toggle = byId('pause');
  const belt = document.createElement('div');
  belt.id = 'ec-belt';
  stage.append(belt);
  // Only repeat the first visible row. Each copy uses its original card's state.
  belt.style.setProperty('--count', WIDGETS.length);
  const models = WIDGETS.map(() => ({state:{}, copies:[]}));
  const row = flight ? WIDGETS : [...WIDGETS, ...WIDGETS.slice(0, 3)];
  const slides = row.map((widget, i) => {
    const index = i % WIDGETS.length;
    const {state, copies} = models[index];
    const item = mountWidget(widget, index, state, copies);
    belt.append(item.pair);
    if (widget.recipe) item.cards[1].dataset.recipe = widget.recipe;
    if (i >= WIDGETS.length) {
      item.pair.setAttribute('aria-hidden', 'true');
      item.cards.forEach(card => card.tabIndex = -1);
    }
    return item;
  });
  if (flight) {
    if(document.body.dataset.bento!=='carousel') Movement.install();
    flyWidgets(slides,viewport,belt,toggle,flight);
    return;
  }
  const step = 8200, period = WIDGETS.length * step;
  const loop = belt.animate([{transform:'translateX(0)'},{transform:'translateX(-100%)'}],
                            {duration:period, iterations:Infinity, easing:'linear'});
  let paused = reduceMotion.matches, keyboard = false, drag = null, resumeTimer = null;
  const seek = time => {loop.currentTime = ((time % period) + period) % period;};
  const toTime = pixels => pixels * period / belt.getBoundingClientRect().width;
  function playback() {
    if (document.body.classList.contains("all"))return;
    if (paused || resumeTimer || keyboard || drag || document.hidden || dialog.open || install.open) loop.pause();
    else loop.play();
    toggle.dataset.paused = paused;
    toggle.title = paused ? 'Play carousel' : 'Pause carousel';
    toggle.setAttribute('aria-label', toggle.title);
  }
  function holdPosition() {
    clearTimeout(resumeTimer);
    loop.pause();
    resumeTimer = setTimeout(() => {
      resumeTimer = null;
      playback();
    }, 2400);
  }
  let settling;
  function finishSlide(){settling?.cancel()}
  // Single-step navigation uses the same timeline as free scrolling.
  for (const arrow of document.querySelectorAll('[data-slide]')) {
    arrow.onclick = () => {
      holdPosition();
      const from = loop.currentTime, direction = Number(arrow.dataset.slide);
      const dest = (Math.round(from / step) + direction) * step;
      const offset = settling?.playState === 'running' ?
        parseFloat(getComputedStyle(belt).translate) || 0 : 0;
      finishSlide();
      seek(dest);
      if (!reduceMotion.matches) {
        const distance = (dest-from)/step * 100/WIDGETS.length + offset;
        settling = belt.animate([{translate:distance+'% 0'}, {translate:'0% 0'}],
          {id:'slide-settle', duration:380,easing:'cubic-bezier(.2,.76,.24,1)'});
      }
      byId('status').textContent = WIDGETS[(Math.round(dest/step)+1+WIDGETS.length)%WIDGETS.length].name;
    };
  }
  const opts=new URLSearchParams(location.search),all=opts.has('all')||opts.has('new');
 if(opts.has('new'))document.body.classList.add('recent');
  if(all){document.body.classList.add('all');loop.cancel();paused=true}
  toggle.onclick = () => {
    clearTimeout(resumeTimer);
    resumeTimer = null;
    paused = !paused;
    playback();
  };
  reduceMotion.addEventListener('change', () => {paused = reduceMotion.matches; finishSlide(); playback();});
  document.addEventListener('visibilitychange', playback);
  for(const modal of [dialog,install]){modal.addEventListener('close',playback);new MutationObserver(playback).observe(modal,{attributes:true,attributeFilter:['open']})}
  agents.forEach(button => button.addEventListener('click', playback));
  function leaveKeyboardMode() {
    if (!keyboard) return;
    const time = loop.currentTime - (belt.style.translate ? step : 0);
    document.activeElement.blur();
    seek(time);
  }
  // Wheel mice send vertical deltas. Trackpads can send both axes in one event.
  stage.addEventListener('wheel', e => {
    if (all || drag || e.ctrlKey || e.metaKey || !e.cancelable) return;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewport.clientWidth : 1;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!delta) return;
    if (document.body.dataset.bento && Math.abs(e.deltaY)>Math.abs(e.deltaX) &&
        document.documentElement.scrollHeight > innerHeight && !e.shiftKey) return;
    finishSlide();
    e.preventDefault();
    leaveKeyboardMode();
    holdPosition();
    seek(loop.currentTime + toTime(delta * unit));
  }, {passive:false});
  stage.addEventListener('focusin', e => {
    if (drag || !e.target.matches(':focus-visible')) return;
    if(all)return;keyboard = true;
    playback();
    const index = slides.findIndex(s => s.cards.includes(e.target));
    // Center the actual keyboard target, including the first card at the seam.
    if (index >= 0) loop.currentTime = Math.max(0, (index - 1) * step);
    if (index === 0) belt.style.translate = 'var(--pitch)';
  });
  stage.addEventListener('focusout', () => {
    belt.style.translate = '';
    keyboard = false;
    playback();
  });

  let suppressTap = false;
  stage.addEventListener('pointerdown', e => {
    if (all || !e.isPrimary || e.button !== 0) return;
    leaveKeyboardMode();
    finishSlide();
    suppressTap = false;
    drag = {id:e.pointerId, x:e.clientX, time:loop.currentTime};
    playback();
  });
  viewport.addEventListener('pointermove', e => {
    if (drag?.id !== e.pointerId) return;
    const dx = drag.x - e.clientX;
    if (!suppressTap && Math.abs(dx) < 6) return;
    if (!suppressTap) {
      suppressTap = true;
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add('ec-dragging');
    }
    seek(drag.time + toTime(dx));
  });
  viewport.addEventListener('click', e => {
    if (suppressTap && e.detail) {e.preventDefault(); e.stopPropagation();}
  }, true);
  function release(e) {
    if (drag?.id !== e.pointerId) return;
    drag = null;
    viewport.classList.remove('ec-dragging');
    holdPosition();
  }
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  // Touch capture transfers from the tapped card to the viewport during a swipe.
  viewport.addEventListener('lostpointercapture', e => {
    if (e.target === viewport) release(e);
  });
  playback();

  transform.onclick = () => {
    festive = !festive;
    if(document.body.dataset.bento) {
      for(const {cards} of slides) for(const card of cards) card.parentElement.getAnimations().forEach(a=>a.cancel());
    }
    viewport.classList.toggle('illustrated',festive);
    transform.setAttribute('aria-pressed',festive);
    if(!all){loop.pause();holdPosition();}

    slides.forEach(({cards}) => {
      const incoming = cards[Number(festive)].parentElement;
      const outgoing = cards[Number(!festive)].parentElement;
      outgoing.classList.remove('cur');
      incoming.classList.add('cur');incoming.inert=false;outgoing.inert=true;
      if (all || reduceMotion.matches) return;
      // Keep the reveal attached to the moving cards, inside the edge mask.
      outgoing.animate([{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],{duration:360});
      incoming.animate([{opacity:0,scale:.94},{opacity:1,scale:1.018,offset:.68},{opacity:1,scale:1}],
                       {duration:480,easing:'ease-out'});
    });
    transform.querySelector('span').textContent = festive ? 'Back to original' : 'Turn Christmas';
    byId('status').textContent = festive ? 'All widgets festive' : 'All widgets original';
  };
  Movement.install();
  if(all||location.hash==='#festive')transform.click();
})();

// Coordinates are measured in widget pitches. One instance of each live card
// wraps around the belt, so state, focus and gesture ownership survive the seam.
function flyWidgets(slides,viewport,belt,toggle,effect){
  const count=slides.length, index=x=>(x%count+count)%count;
  const embedded=document.body.dataset.bento==='carousel';
  const pitch=()=>belt.getBoundingClientRect().width/3;
  // Keep the outer cards mounted until they clear the edge, even on wide screens.
  let radius=2.2;
  if(embedded){
    new ResizeObserver(()=>{
      radius=viewport.clientWidth/(2*pitch())+0.6;
      lastPosition=undefined;
      wake();
    }).observe(viewport);
  }
  const wrap=x=>index(x+count/2)-count/2;
  const previous=css('[data-slide="-1"]'), next=css('[data-slide="1"]');
  const frame=document.querySelector('#bc-phone iframe');
  const effects=document.createElement('canvas');
  effects.className='bc-magic';
  effects.width=effects.height=596;
  effects.setAttribute('aria-hidden','true');
  let paused=reduceMotion.matches, visible=true, last=0, raf=0, drag=null, blockedClick=false;
  let lastPosition, position=1, focus=-1, travel=null, hold=0, reveal=null;
  const duration=effect==='star'?1260:1340;
  const moving=()=>!paused;
  const stopped=()=>!visible||document.hidden||dialog.open||install.open;
  const active=()=>!stopped() && !drag;
  const focused=()=>belt.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
  const smooth=x=>x*x*(3-2*x);
  const clamp=x=>Math.max(0,Math.min(1,x));
  const items=slides.map(({pair,cards})=>{
    const [plain,festive]=cards.map(c=>c.parentNode);
    plain.inert=true;
    cards.forEach(c=>c.tabIndex=-1);
    return {pair,cards,plain,festive};
  });
  function settle(){
    if(!reveal)return;
    const {item}=reveal;
    item.plain.style.visibility='';
    item.festive.style.clipPath='';
    effects.remove();
    reveal=null;
  }
  function choose(i,animate=true){
    settle();
    if(focus>=0){
      const old=items[focus];
      old.plain.classList.add('cur');
      old.festive.classList.remove('cur');
      old.festive.inert=true;
      old.cards[1].tabIndex=-1;
      if(animate && !reduceMotion.matches && focus!==i)
        old.festive.animate([{visibility:'visible',opacity:1},{visibility:'visible',opacity:0}],{duration:235});
    }
    focus=i;
    const item=items[i];
    item.plain.classList.remove('cur');
    item.festive.getAnimations().forEach(a=>a.cancel());
    item.festive.classList.add('cur');
    item.festive.inert=false;
    item.cards[1].tabIndex=0;
    if(!animate || reduceMotion.matches)return;
    item.plain.style.visibility='visible';
    item.festive.style.clipPath='circle(0%)';
    item.pair.append(effects);
    reveal={item,time:0,acted:false};
  }
  function render(dt){
    const target=index(Math.round(position));
    if(!drag && focus!==target && (Math.abs(wrap(position-target))<.31 || !travel && !moving())){
      choose(target,!reduceMotion.matches);
    }
    for(let i=0;i<count;i++){
      const item=items[i],x=wrap(i-position),d=Math.abs(x);
      const show=d<radius;
      if(item.pair.hidden===show)item.pair.hidden=!show;
      if(!show)continue;
      const a=smooth(clamp(1-d/.88));
      const bump=reveal?.item===item ? Math.sin(clamp((reveal.time/duration-.34)/.49)*Math.PI)*.036:0;
      item.pair.style.transform='translateX(calc(var(--pitch) * '+x.toFixed(5)+')) scale('+(.915+.16*a+bump).toFixed(4)+')';
      item.pair.style.zIndex=i===focus?2:1;
    }
    if(reveal){
      reveal.time+=dt;
      const u=Math.min(1,reveal.time/duration);
      drawReveal(effects,reveal.item.festive,effect,u);
      if(!reveal.acted&&u>.48){
        reveal.acted=true;
        const card=reveal.item.cards[1];
        const key=card.className.match(/press-(\w+)/)?.[1];
        Movement.respond(card,key,Number(card.dataset.pose||0));
      }
      if(u>=1)settle();
    }
  }
  function wake(){
    if(!raf && !stopped())raf=requestAnimationFrame(step);
  }
  function step(now){
    raf=0;
    const dt=last?Math.min(60,now-last):0;
    last=now;
    if(stopped()){last=0;return}
    if(active()&&travel){
      travel.time+=dt;
      const t=clamp(travel.time/travel.ms);
      // Coast between centers and slow near the reveal.
      position=travel.from+(travel.to-travel.from)*(travel.auto?smooth(t):1-(1-t)**3);
      if(t===1){position=index(travel.to);travel=null}
    }else if(active()&&moving()&&!focused()){
      hold-=dt;
      if(hold<=0){
        travel={from:position,to:Math.round(position)+1,time:0,ms:1960,auto:true};
        hold=2250;
      }
    }
    if(reveal || travel || position!==lastPosition || (!drag && focus!==index(Math.round(position)))){
      render(dt);
      lastPosition=position;
    }
    if(reveal || travel || (active()&&moving()&&!focused()))wake();
    else last=0;
  }
  function go(to,announce=true){
    const dist=Math.abs(to-position);
    hold=3000;
    if(reduceMotion.matches||dist<.001){
      travel=null;position=index(to);render(0);
    }else travel={from:position,to,time:0,ms:Math.min(680,360+175*dist)};
    if(announce)byId('status').textContent=WIDGETS[index(to)].name;
    wake();
  }
  function advance(dir){
    go((travel&&!travel.auto?travel.to:Math.round(position))+dir);
  }
  function controls(){
    toggle.dataset.paused=paused;
    toggle.title=(paused?'Play ':'Pause ')+(embedded?'carousel':'carousel, apps and illustrations');
    toggle.setAttribute('aria-label',toggle.title);
    transform.hidden=reduceMotion.matches;
    toggle.hidden=reduceMotion.matches;
    frame?.contentWindow?.postMessage({type:'ec-motion',paused},location.origin==='null'?'*':location.origin);
    wake();
  }
  previous.onclick=()=>advance(-1);
  next.onclick=()=>advance(1);
  if(embedded)window.addEventListener('message',e=>{
    if(e.source!==parent || e.origin!==location.origin || e.data?.type!=='ec-motion')return;
    setPaused(e.data.paused || reduceMotion.matches);
  });
  toggle.onclick=()=>setPaused(!paused);
  function setPaused(value){
    if(paused===value)return;
    paused=value;
    if(paused)go(Math.round(position),false);
    else hold=250;
    controls();
  }
  transform.onclick=()=>{
    travel=null;position=index(Math.round(position));hold=3000;
    choose(position);render(0);wake();
  };
  belt.onkeydown=e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();
    const i=index(focus+(e.key==='ArrowRight'?1:-1));
    position=i;travel=null;choose(i);render(0);
    items[i].cards[1].focus({preventScroll:true});wake();
  };
  belt.onfocusin=()=>{if(focused())go(focus,false)};
  belt.onfocusout=()=>{hold=1800;wake()};
  viewport.addEventListener('click',e=>{
    if(blockedClick && e.detail){e.preventDefault();e.stopPropagation();return}
    const pair=e.target.closest('.pair');
    if(!pair)return;
    const i=items.findIndex(it=>it.pair===pair);
    if(i!==focus){
      e.preventDefault();e.stopPropagation();go(Math.round(position+wrap(i-position)));
    }else hold=3400;
  },true);
  viewport.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    blockedClick=false;travel=null;
    drag={id:e.pointerId,x:e.clientX,from:position,pitch:pitch()};
  };
  viewport.onpointermove=e=>{
    if(e.pointerId!==drag?.id)return;
    const dx=drag.x-e.clientX;
    if(!blockedClick&&Math.abs(dx)<6)return;
    if(!blockedClick){blockedClick=true;viewport.setPointerCapture(e.pointerId)}
    position=drag.from+dx/drag.pitch;render(0);
  };
  function release(e){
    if(e.pointerId!==drag?.id)return;
    drag=null;
    go(Math.round(position),false);
  }
  window.addEventListener('pointerup',release);
  window.addEventListener('pointercancel',release);
  viewport.onlostpointercapture=e=>{if(e.target===viewport)release(e)};
  let wheelTimer;
  viewport.addEventListener('wheel',e=>{
    if(e.ctrlKey||e.metaKey||drag||!e.cancelable)return;
    const horizontal=Math.abs(e.deltaX)>Math.abs(e.deltaY);
    if(!horizontal&&!e.shiftKey&&(embedded||document.documentElement.scrollHeight>innerHeight))return;
    e.preventDefault();travel=null;hold=3000;
    position+=(horizontal?e.deltaX:e.deltaY)*(e.deltaMode?16:1)/pitch();
    render(0);wake();
    clearTimeout(wheelTimer);
    wheelTimer=setTimeout(()=>go(Math.round(position)),135);
  },{passive:false});
  reduceMotion.addEventListener('change',()=>{
    paused=reduceMotion.matches;settle();go(Math.round(position),false);controls();
  });
  document.addEventListener('visibilitychange',wake);
  for(const el of [dialog,install])el.addEventListener('close',wake);
  const threshold=embedded ? 0.35 : 0;
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting && entry.intersectionRatio>=threshold;
    wake();
  },{threshold}).observe(viewport);
  frame?.addEventListener('load',controls);
  hold=2600;
  choose(1);
  render(0);controls();
}

// The moving edge and its particles use the same clock as the CSS cutout.
// All drawing coordinates are relative to a 170px widget, independent of zoom.
function drawReveal(canvas,face,kind,t){
  const ctx=canvas.getContext('2d'), tau=Math.PI*2;
  const unit=x=>Math.min(1,Math.max(0,x));
  const ease=x=>unit(x)**2*(3-2*unit(x));
  const colors=['#ffed54','#fffdf3','#ff648b','#fffdf3','#9ef6ff'];
  ctx.setTransform(2,0,0,2,128,128);
  ctx.clearRect(-64,-64,298,298);
  function flare(x,y,r,angle,color,n=4){
    if(r<.1)return;
    ctx.beginPath();
    for(let j=0;j<2*n;j++){
      const a=angle+j*Math.PI/n, d=j%2?r*(n===4?.24:.48):r;
      ctx.lineTo(x+Math.sin(a)*d,y-Math.cos(a)*d);
    }
    ctx.closePath();ctx.fillStyle=color;ctx.fill();
  }
  function light(x,y,size){
    const g=ctx.createRadialGradient(x,y,0,x,y,size);
    g.addColorStop(0,'#fffde8ef');g.addColorStop(.4,'#fff6aa77');g.addColorStop(1,'#fff6e000');
    ctx.fillStyle=g;ctx.fillRect(x-size,y-size,size*2,size*2);
  }
  function flake(x,y,r,angle){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.strokeStyle='#fffdf5';
    ctx.lineCap='round';ctx.lineWidth=Math.max(1,r*.107);
    ctx.beginPath();
    for(let i=0;i<6;i++){
      ctx.rotate(tau/6);ctx.moveTo(0,0);ctx.lineTo(0,-r);
      ctx.moveTo(-r*.26,-r*.72);ctx.lineTo(0,-r*.5);ctx.lineTo(r*.26,-r*.72);
    }
    if(r>18){
      ctx.strokeStyle='#438edab8';
      ctx.lineWidth+=2.6;ctx.stroke();ctx.lineWidth-=2.6;
      ctx.strokeStyle='#fffdf5';
    }
    ctx.stroke();ctx.restore();
  }
  if(kind==='star'){
    // A gilded comet follows the leading point of a scalloped ribbon.
    const phase=s=>ease((s-.07)/.59);
    const point=s=>{const k=phase(s);return [215-255*k,132-104*k+32*Math.sin(k*tau)]};
    const edge=point(t)[0];
    let mask='polygon(230px -20px,';
    for(let y=-20;y<=190;y+=5){
      const x=edge+12*Math.cos((y-point(t)[1])*.04)-10;
      mask+=x.toFixed(2)+'px '+y+'px,';
    }
    face.style.clipPath=t>.66?'none':mask+'230px 190px)';
    const alpha=ease(t/.13)*(1-ease((t-.55)/.21));
    ctx.globalAlpha=alpha;
    for(let j=0;j<3;j++){
      ctx.beginPath();
      for(let i=0;i<=40;i++){
        const [x,y]=point(t-i*.005);
        ctx.lineTo(x,y+(j-1)*i*.24);
      }
      ctx.strokeStyle=['#fff7e1','#ffcb30','#ff496a'][j];ctx.lineWidth=3.5;
      ctx.stroke();
    }
    const [x,y]=point(t);
    light(x,y,36);
    flare(x,y,20,t*7,'#ff9910',5);
    flare(x,y,17,t*7,'#ffef31',5);
    flare(x,y,9,t*7,'#fff');
    for(let j=0;j<44;j++){
      const start=.13+(j%22)*.022,u=unit((t-start)/.36),a=j*2.4;
      const [sx,sy]=point(start);
      ctx.globalAlpha=Math.sin(u*Math.PI);
      flare(sx+Math.cos(a)*u*55,sy+Math.sin(a)*u*80+18*u*u,3+j%6,u*2,colors[j%5]);
    }
  }else{
    // An ice crystal grows in six directions, revealing the print in its wake.
    const radius=145*ease((t-.15)/.47);
    face.style.clipPath=t>.63?'none':'circle('+radius+'px at center)';
    ctx.globalAlpha=ease(t/.1)*(1-ease((t-.32)/.33));
    light(85,85,10+radius);
    flake(85,85,52*ease(t/.24)+radius*.54,t*2.1);
    for(let j=0;j<30;j++){
      const a=tau*j/30+1.4*t,r=radius+10*Math.sin(3*a+t*9);
      const x=85+Math.cos(a)*r,y=85+Math.sin(a)*r;
      ctx.globalAlpha=Math.sin(Math.PI*unit((t-.14)/.5));
      if(j%5===0)flake(x,y,12,t*4);
      else flare(x,y,3+j%7,t*7,colors[j%5]);
    }
  }
  // Keep the last little flashes outside the type.
  for(let j=0;j<26;j++){
    const u=unit((t-.33-j%7*.045)/.39),a=j*2.4;
    const r=(76+u*(38+j%4*8))/Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)));
    const x=85+r*Math.cos(a),y=85+r*Math.sin(a)+u*u*13;
    ctx.globalAlpha=Math.sin(u*Math.PI);
    if(j%6===0)flake(x,y,7+u*3,t*4);
    else flare(x,y,(4+j%7)*ctx.globalAlpha,u*1.55,colors[j%5]);
  }
  ctx.globalAlpha=1;
}

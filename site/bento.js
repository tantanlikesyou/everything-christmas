// The review routes share the same 27 live widgets and app examples.
(() => {
  const query = new URLSearchParams(location.search);
  if(query.has('all') || query.has('new')) return;
  const carouselOnly = query.get('layout') === 'carousel';
  const layout = carouselOnly ? 'star' : query.get('layout');
  const flight = layout === 'star' || layout === 'snow';
  if (!flight && !['widgets','apps'].includes(layout)) return;
  const apps = layout === 'apps' || layout === 'snow';
  if (flight) document.body.dataset.flight = layout;
  const O = ChristmasOptical;
  const board = css('.board'), head = css('.board header'), nudge = css('.nudge');
  document.body.dataset.bento = apps ? 'apps' : 'widgets';
  const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19 19 5M6 5H19V18"/></svg>';
  const next = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
  const iconLink = (id,href,name,body) => {
    const a = document.createElement('a');
    a.className = 'bc-feature'; a.id = id; a.href = href;
    a.innerHTML = body + '<span class="bc-link">'+name + arrow + '</span>';
    return a;
  };
  if (!apps || flight) {
    const pair = (label,direction) => '<button aria-label="'+label+'" data-slide="'+direction+'">'+next+'</button>';
    const tools = css('.ec-controls');
    tools.insertAdjacentHTML('beforeend',pair('Previous widget',-1)+pair('Next widget',1));
    tools.append(byId('pause'));
    if (flight) {
      transform.querySelector('span').textContent='Replay';
      transform.setAttribute('aria-label','Replay Christmas transformation');
      tools.insertBefore(tools.querySelector('[data-slide="-1"]'),transform);
    }
    // Calendar, weather and screen time each have a different information density.
    const first = [6,0,10,11,21,8,22,4,1,25,26,3];
    Press.order.splice(0,Press.order.length,...first,...Press.order.filter(i=>!first.includes(i)));
    WIDGETS.splice(0,WIDGETS.length,...Press.order.map(i=>catalog[i]));
  }
  // The standalone strip uses the same stateful widgets without mounting other tiles.
  if (carouselOnly) {
    document.body.dataset.bento = 'carousel';
    return;
  }
  head.querySelector('p').textContent = 'Turn screenshots into interactive Christmas widgets and apps.';
  let gallery;
  if(flight){
    gallery=motionTile(query.get('motion')==='parade'?'parade':'spotlight',arrow);
  }else{
    gallery = iconLink('bc-gallery','../examples/motion.html#ornaments',O.catalog.items.length+' illustrations','<div class="bc-art"></div>');
    const artKey = apps?'fir':'ornaments';
    gallery.href='../examples/motion.html#'+artKey;
    gallery.firstChild.innerHTML=O.library.draw(artKey,.56);
    const illustration=O.performance.mount(gallery.firstChild,artKey);
    const play = () => illustration.play();
    transform.addEventListener("click",()=>{if(!festive)play()});
    gallery.addEventListener('pointerenter',play);
    gallery.addEventListener('focus',play);
  }
  if(location.protocol==='file:'){
    for(const icon of css('.ec-agents').querySelectorAll('i')){
      icon.style.cssText = 'mask:none;background:transparent';
      icon.innerHTML='<img alt="" width="100%" height="100%" src="'+(icon.parentNode.dataset.agent==='claude'?'claude':'openai')+'.svg">';
    }
  }
  for(const agent of agents){
    agent.querySelector('svg')?.remove();
    agent.insertAdjacentHTML('beforeend',next);
  }
  const footer = css('.board footer');
  footer.querySelector('.imprint').remove();
  if(flight){
    const choice=query.get('install');
    installTile(footer,['gifts','stamps'].includes(choice)?choice:apps?'stamps':'gifts',arrow);
  }
  const demo = css('.ec-demo');
  const horse = O.create({blue:'#ff3425',ice:'#fffaf0',red:'#ff538e',gold:'#ffb500'});
  if(!apps) {
    head.querySelector('.imprint').remove();
    nudge.setAttribute('aria-label','Rock the horse');
    nudge.innerHTML=O.svg(O.stars('#fe3426',[[24,48,9],[143,30,13],[190,60,5],[12,127,5],[172,178,8]])+
      O.stars('#fffaf0',[[109,12,5],[164,55,6],[112,40,5],[49,167,8]])+
      O.at(O.anim(horse.pony(),'toy'),102,111,.94,-10));
    const toy = nudge.querySelector('.eco-toy');
    const animateHorse = () => {
      if(reduced.matches||!toy)return;
      toy.getAnimations().forEach(a=>a.cancel());
      toy.style.transformOrigin='0px 63px';
      toy.animate([0,19,-10,6,-3,1,0].map(r=>({rotate:r+'deg',easing:'ease-in-out'})),{duration:1680});
    };
    nudge.addEventListener('click',animateHorse);
    if(!flight)nudge.addEventListener('pointerenter',animateHorse);
    transform.addEventListener('click',()=>{if(!festive)animateHorse()});
    // Draw the hills behind the glass, with snow gathering at the edges.
    const drift = '<path fill="#e6f3ff" d="M0 234Q137 279 257 319L656 297Q787 236 900 252V380H0Z"/>'+
      '<path fill="#fffaf1" d="M0 323Q233 279 443 333Q739 391 900 284V380H0Z"/>';
    const forest = [[14,291,79],[48,306,52],[83,302,29],[863,307,63],[895,300,93],[810,316,37]]
      .map(([x,y,h],i)=>Ink.trees(x,y,h,i%2?'#619be0':'#346ccc')).join('');
    const sky = Ink.stars('#fff',[[33,31,9],[110,269,6],[272,32,7],[624,27,9],[840,33,11],[680,290,9],[247,317,9],[757,318,8]])+
      Array.from({length:65},(_,j)=>'<circle cx="'+(j*137%900)+'" cy="'+(j*j*29%365)+'" r="'+(1+j%3*.7)+'" fill="#fffc"/>').join('');
    demo.insertAdjacentHTML('afterbegin','<svg class="bc-sky" aria-hidden="true" viewBox="0 0 900 365" preserveAspectRatio="none">'+sky+drift+forest+'</svg>');
  }
  const example = '../examples/apps/index.html?app=';
  let screens;
  if(apps || flight){
    screens=document.createElement('section');
    screens.id='bc-phone'; screens.setAttribute('aria-label','Interactive app demos');
    const embedded = flight?'&embed&animate':'&embed';
    screens.innerHTML='<div class="bc-picker"><button aria-label="Previous app">'+next+'</button><a href="'+example+'wealthfront">Wealthfront</a><button aria-label="Next app">'+next+'</button></div><div class="bc-frame"><iframe title="Interactive app" src="'+example+'wealthfront'+embedded+'"></iframe></div>';
    const titles=['Wealthfront','Headspace','Todoist','Amazon'];
    const frame=screens.querySelector('iframe'), link=screens.querySelector('a');
    let i=0;
    screens.querySelectorAll('button').forEach((b,k)=>b.onclick=()=>{
      i=(i+(k?1:-1)+titles.length)%titles.length;
      const key=titles[i].toLowerCase();
      link.textContent=titles[i]; link.href=example+key;
      frame.title=titles[i]+' interactive demo';
      if(location.protocol==='file:') frame.src=link.href+embedded;
      else {
        const select=frame.contentDocument?.querySelector('select');
        if(!select){frame.src=link.href+embedded;return}
        select.value=key; select.dispatchEvent(new Event('change'));
      }
    });
    new ResizeObserver(([e])=>{
      const {width,height}=e.contentRect;
      frame.style.setProperty('--bc-zoom',Math.min(width/440,height/996));
    }).observe(frame.parentNode);
  }
  // The compact layouts only present the product, demo, library and installation.
  // The original widgets supply shared state for their carousel counterparts.
  const panels = flight ? [head,demo,screens,footer,gallery,$('music')] : apps ? [head,screens,footer,gallery] : [head,gallery,demo,footer];
  for (const tile of board.children) tile.hidden = !panels.includes(tile);
  board.append(...panels);
  if(flight){
    // Separate decorations keep the pointer and keyboard targets stationary.
    function accents(host,name,points,shape){
      const layer=document.createElement('div');
      layer.className=name;
      layer.setAttribute('aria-hidden','true');
      layer.innerHTML=points.map(([x,y,size],i)=>
        `<svg viewBox="-12 -12 24 24" style="left:${x}%;top:${y}%;width:${size}px">${shape(i)}</svg>`
      ).join('');
      host.append(layer);
    }
    const flake='<path d="M0-10V10M-3-8L0-5L3-8M-3 8L0 5L3 8"/>';
    accents(demo,'bc-flurry',[[4,82,20],[93,81,14],[11,91,13],[86,88,24],[16,84,17],
      [97,74,22],[7,77,12],[89,79,15],[21,90,11],[80,93,12]],i=>i%3===0 ?
      '<g fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round">'+
      [0,60,120].map(a=>'<g transform="rotate('+a+')">'+flake+'</g>').join('')+'</g>' :
      Ink.shine(0,0,11,i%2?'#fff':'#ffe04d'));
    accents(screens,'bc-glints',[[4,35,22],[91,22,26],[7,68,17],[93,66,16],[3,74,31],[90,82,28]],
      i=>Ink.shine(0,0,12,i%3===0?'#fff9ed':apps?'#ed2558':'#f13a20'));
  }
})();

// Both install designs lead to the same package and setup instructions.
function installTile(footer,style,arrow){
  document.body.dataset.setup=style;
  const title=footer.querySelector('h2');
  title.textContent='Get the skill';
  const choices=footer.querySelector('.ec-agents');
  choices.className='bc-choices';
  for(const button of agents){
    button.querySelector('svg')?.remove();
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-controls','agent');
  }

  const picker=choices.cloneNode(true);
  picker.className='bc-picker-app';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','Choose an app');
  const options=[...picker.children];
  for(const option of options){
    const id=option.dataset.agent;
    delete option.dataset.agent;
    option.dataset.for=id;
    option.removeAttribute('aria-haspopup');
    option.setAttribute('aria-controls','ec-'+id);
    option.onclick=()=>select(id);
  }
  byId('title').textContent='Install the skill';
  byId('title').after(picker);
  function select(id){
    for(const option of options){
      const selected=option.dataset.for===id;
      option.setAttribute('aria-pressed',selected);
      byId(option.dataset.for).hidden=!selected;
    }
  }
  function open(id){
    select(id);
    install.showModal();
  }
  if(style==='gifts'){
    const action=document.createElement('button');
    action.className='bc-unbox';
    action.setAttribute('aria-haspopup','dialog');
    action.setAttribute('aria-controls','agent');
    action.innerHTML=giftArt()+'<span>'+title.textContent+arrow+'</span>';
    // A click on a particular parcel can skip the app selection.
    action.onclick=e=>open(e.target.closest('[data-parcel]')?.dataset.parcel || 'claude');
    footer.replaceChildren(action);
  }else{
    for(const button of agents){
      button.onclick=()=>open(button.dataset.agent);
      if(button.dataset.agent==='other')continue;
      const stamp=document.createElement('span');
      stamp.className='bc-stamp';
      stamp.append(...button.childNodes);
      button.append(stamp);
    }
    agents[2].insertAdjacentHTML('beforeend',arrow);
    footer.insertAdjacentHTML('afterbegin',`<svg class="bc-postmark" aria-hidden="true" viewBox="0 0 300 170" preserveAspectRatio="none">
      <g fill="none" stroke="#f63424" stroke-width="2">
      ${[0,9,18].map(y=>'<path pathLength="1" stroke-dasharray="1 0.4" transform="translate(0 '+y+')" d="M-12 76Q3 62 23 76T60 76M241 90Q261 77 279 90T315 90"/>').join('')}
      </g>${Ink.stars('#f63424',[[20,26,10],[282,29,9],[14,144,7],[284,137,11]])}
    </svg>`);
  }
}

function giftArt(){
  // Printed paper, a folded ribbon and a round seal on each box.
  function box(name,paper,ribbon,fold){
    return `<g class="bc-package" data-parcel="${name==='openai'?'chatgpt':name}">
      <path fill="${paper}" d="M-52-40H52V44H-52Z"/>
      <path fill="#20043b" opacity=".2" d="M-52-22H52V-17H-52Z"/>
      <rect fill="${paper}" x="-57" y="-49" width="114" height="26" rx="2"/>
      <path fill="${ribbon}" d="M-10-49H10V44H-10ZM-52-1H52V18H-52Z"/>
      <g class="bc-loops">
        <path d="M0-48C-19-99-68-91-47-64Q-38-48 0-48C18-101 65-87 47-64Q35-48 0-48Z" fill="${ribbon}"/>
        <path d="M-6-51Q-43-85-48-70Q-43-54-6-51M6-51Q43-85 48-70Q43-54 6-51" fill="${fold}"/>
        <path d="M-7-53Q-14-44-40-41L-31-32L-30-24Q-6-36 0-50Q19-32 37-35L32-42L39-51Q18-44 9-55Z" fill="${ribbon}"/>
        <rect x="-10" y="-61" width="20" height="15" rx="6" fill="${fold}"/>
        <rect x="-8" y="-61" width="16" height="12" rx="4" fill="${ribbon}"/>
      </g>
      <circle cy="8" r="26" fill="#fff9ed"/>
      <image href="${name}.svg" x="-17" y="-9" width="34" height="34"/>
    </g>`;
  }
  return `<svg class="bc-wrap" aria-hidden="true" viewBox="0 0 300 184">
    <defs>
      <pattern id="bc-stripe" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <rect width="20" height="20" fill="#ffb9da"/><rect width="10" height="20" fill="#fff9ed"/>
      </pattern>
      <pattern id="bc-check" width="26" height="26" patternUnits="userSpaceOnUse">
        <rect width="26" height="26" fill="#21e5a4"/><path d="M0 0H13V13H0ZM13 13H26V26H13Z" fill="#006048"/>
      </pattern>
    </defs>
    ${Ink.stars('#fff9ed',[[15,58,11],[140,24,7],[276,25,11],[283,116,7],[143,164,10],[49,176,4]])}
    ${Ink.stars('#ffe733',[[15,147,8],[50,27,7],[163,54,7],[260,150,12]])}
    <g transform="translate(90 112) rotate(-13)">${box('claude','url(#bc-stripe)','#193ada','#121156')}</g>
    <g transform="translate(204 91) rotate(12) scale(.94)">${box('openai','url(#bc-check)','#ffe733' ,'#e89907')}</g>
  </svg>`;
}

// The artwork advances on tap. The separate caption always opens the library.
function motionTile(mode,arrow){
  const {catalog,performance:motion}=ChristmasOptical;
  const tile=document.createElement('section');
  tile.id='bc-gallery';
  tile.dataset.reel=mode;
  tile.setAttribute('aria-label','Animated illustrations');
  tile.innerHTML=`<button type="button" class="bc-stage" aria-label="Next illustration">
    <span class="bc-frames" aria-hidden="true"></span>
  </button><a class="bc-link bc-feature" href="../examples/motion.html">${motion.keys.length} illustrations${arrow}</a>`;
  const stage=tile.querySelector('button'), frames=stage.firstElementChild, link=tile.querySelector('a');
  const wrap=(i,n)=>(i%n+n)%n;
  const ease=x=>x*x*(3-2*x);
  const clamp=x=>Math.min(1,Math.max(0,x));
  function draw(key){
    const el=document.createElement('span');
    el.dataset.art=key;
    el.innerHTML=catalog.draw(key);
    frames.append(el);
    const handle=motion.mount(el,key);
    return {el,handle,dispose(){handle.destroy();el.remove()}};
  }
  function showLink(key){
    if(link.hash!=='#'+key)link.hash=key;
  }

  function spotlight(){
    // Each print has its own paper and ink. Leave room for the silhouette's motion.
    const scenes=[
      ['santa','#ffb6d6'],['reindeerTeam','#ffdd65'],['santaSleigh','#9ae9cf'],
      ['bear','#152f90'],['hare','#ffb6d6'],['ornaments','#101429'],['stag','#ffdd65'],
      ['gingerbread','#a2daff'],['hound','#a0efca'],['turntable','#ffa2ce'],['fir','#570f34'],
      ['locomotive','#ffa98b'],['whale','#b6b0ff'],['accordion','#9ae9cf'],['gondola','#ffd3e7'],
      ['guard','#ffdd65'],['musicBox','#b2c2ff'],['squirrel','#a6dbff'],['chime','#ffb6d6'],
      ['chimney','#bcbaff'],['santaMail','#a2daff'],['santaSack','#ffa98b'],
      ['owl','#ffde7d'],['van','#adeacb'],['poinsettia','#ffb6d6'],['dove','#10296d'],
      ['robin','#ffc19c'],['hearth','#bcbaff'],['camera','#ffdc63'],['festoon','#591239']
    ];
    const dark=new Set(['bear','ornaments','fir','dove','festoon']);
    const wipe=680;
    // Sample the rosette once. Each frame only needs the radius and rotation.
    const petals=Array.from({length:192},(_,i)=>{
      const a=i*Math.PI/96;
      const r=1+.093*Math.cos(a*12);
      return [r*Math.cos(a),r*Math.sin(a)];
    });
    let current,old,index=0,age=0;
    function select(i,animate){
      old?.dispose();
      old=current;
      index=wrap(i,scenes.length);
      const [key,paper]=scenes[index];
      current=draw(key);
      current.el.style.background=paper;
      // Clip the ink and paper together so the caption always has contrast.
      const caption=document.createElement('span');
      caption.className='bc-link';
      caption.innerHTML=link.innerHTML;
      caption.style.color=dark.has(key)?'#fff9ed':'#17132b';
      current.el.append(caption);
      age=animate?-wipe:0;
      if(!animate){old?.dispose();old=null}
      paint();
    }
    function paint(){
      if(old){
        // The expanding rosette uncovers the new paper, then the drawing settles.
        const u=clamp(1+age/wipe);
        const r=94*ease(u);
        const cos=r*Math.cos(u*.37),sin=r*Math.sin(u*.37);
        const points=petals.map(([x,y])=>
          (50+x*cos-y*sin).toFixed(2)+'% '+(40+x*sin+y*cos).toFixed(2)+'%'
        );
        current.el.style.clipPath='polygon('+points.join(',')+')';
        const s=1-.48*(1-u)**3+.052*Math.sin(Math.PI*u);
        current.el.firstChild.style.transform='scale('+s+') rotate('+(-14*(1-u)**2)+'deg)';
        old.el.firstChild.style.transform='scale('+(1-.16*ease(u))+')';
        if(u===1){
          old.dispose();old=null;
          current.el.style.clipPath='';
          current.el.firstChild.style.transform='';
        }
      }
      showLink((old && age < -wipe/2 ? old : current).el.dataset.art);
      if(age>=0)current.handle.seek(age/current.handle.duration);
    }
    select(0,false);
    return {
      tick(dt){
        age+=dt;
        if(age>=current.handle.duration+270)select(index+1,true);
        else paint();
      },
      next(direction,animate){
        if(old && animate){age=0;paint()}
        select(index+direction,animate);
      },
      still(){select(index,false)}
    };
  }

  function parade(){
    // Alternate keys between two lanes. Only visible pieces need an SVG rig.
    const lead=['santa','reindeerTeam','hare','locomotive','guard','hound','gingerbread','turntable','stag','fir',
      'bear','gondola','sled','whale','jumper','chime','poinsettia','squirrel','owl','hearth',
      'chalet','ribbon','skate','pudding','camera','van','fox','musicBox','mitten','wreathCheck'];
    const keys=[...new Set([...lead,...motion.keys])];
    const slots=new Map();
    let position=0,travel=null;
    function paint(still=false){
      const onScreen=new Set();
      const start=Math.floor(position);
      for(let lane=0;lane<2;lane++){
        for(let i=start-2;i<=start+3;i++){
          const d=i-position+(lane ? .5 : 0);
          if(Math.abs(d)>1.68)continue;
          const id=2*i+lane;
          const ordinal=wrap(id,keys.length);
          const key=keys[ordinal];
          if(!slots.has(id))slots.set(id,draw(key));
          const piece=slots.get(id);
          const {el,handle}=piece;
          onScreen.add(id);
          // Play each design at its native speed as it crosses the middle.
          const t=.5-d*3100/handle.duration;
          const x=(lane?-1:1)*d*48;
          const y=(lane?58:20)+Math.sin(d*Math.PI)*1.6;
          el.style.transform='translate('+x+'cqw,'+y+'cqw) rotate('+(ordinal%3*4)+'deg)';
          const pose=still?0:clamp(t);
          if(piece.pose!==pose)handle.seek(pose);
          piece.pose=pose;
        }
      }
      for(const [id,piece] of slots){
        if(!onScreen.has(id)){piece.dispose();slots.delete(id)}
      }
      showLink(keys[wrap(2*Math.round(position),keys.length)]);
    }
    paint(reduceMotion.matches);
    return {
      tick(dt){
        if(travel){
          travel.age+=dt;
          const u=clamp(travel.age/480);
          position=travel.from+(travel.to-travel.from)*ease(u);
          if(u===1)travel=null;
        }else position+=dt/3100;
        paint();
      },
      next(direction,animate){
        const to=Math.round(position)+direction;
        if(animate)travel={from:position,to,age:0};
        else {travel=null;position=to;paint(true)}
      },
      still(){travel=null;position=Math.round(position);paint(true)}
    };
  }

  const reel=mode==='parade'?parade():spotlight();
  if(mode==='parade')stage.setAttribute('aria-label','Advance illustrations');
  const toggle=byId('pause');
  let frame=0,stamp=0,visible=false;
  const running=()=>visible && !document.hidden && !dialog.open && !install.open &&
    !reduceMotion.matches && toggle.dataset.paused!=='true';
  function run(now){
    frame=0;
    if(!running())return;
    const dt=stamp?now-stamp:0;
    if(!stamp||dt>=1000/32){stamp=now;reel.tick(Math.min(80,dt))}
    frame=requestAnimationFrame(run);
  }
  function sync(){
    cancelAnimationFrame(frame);frame=stamp=0;
    if(running())frame=requestAnimationFrame(run);
  }
  stage.onclick=()=>reel.next(1,running());
  stage.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    if(!e.repeat)reel.next(e.key==='ArrowLeft'?-1:1,running());
  };
  const changes=new MutationObserver(sync);
  for(const el of [dialog,install,toggle])changes.observe(el,{attributes:true,attributeFilter:['open','data-paused']});
  document.addEventListener('visibilitychange',sync);
  reduceMotion.addEventListener('change',()=>{reel.still();sync()});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:.15}).observe(tile);
  return tile;
}

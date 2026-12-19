// One shared 800-unit stage keeps the illustrated hands registered to the live screen.
function mountSantaWorld(header,paused){
  'use strict';
  const {dot,oval,shine,rect,line,path,at,svg,times,group,anim,palette}=ChristmasOptical;
  const {milk,gold,red}=palette;
  const deep='#003f3d',wool='#047258',trim='#9ee8bb',berry='#b51631';
  const apps=['Headspace','Todoist','Wealthfront','Amazon'];
  const origin=location.protocol==='file:'?'*':location.origin;
  const stage=document.createElement('div');
  stage.className='santa-world';
  const arrow='<svg viewBox="0 0 24 24" aria-hidden="true">'+line('M9 5L16 12L9 19','currentColor',2.5)+'</svg>';
  stage.innerHTML=`
    <div class="world-back"></div>
    <div class="world-device">
      <div class="world-screen"><iframe title="Headspace" allow="autoplay" width="800" height="563"></iframe></div>
    </div>
    <div class="world-front"></div>
    <div class="world-controls">
      <button aria-label="Previous app">${arrow}</button>
      <button class="world-switch" aria-live="polite"></button>
      <button aria-label="Next app">${arrow}</button>
    </div>`;
  header.append(stage);
  const find=s=>stage.querySelector(s);
  const device=find('.world-device'),frame=find('iframe'),controls=find('.world-controls');
  const [prev,toggle,next]=controls.children;
  const send=data=>frame.contentWindow.postMessage(data,origin);

  const flake=times(6,i=>group(line('M0 0V-29M-8 -20L0 -12L8 -20',milk,4),'rotate('+60*i+')'));
  // Small profiles with staggered strides so the three deer stay legible at a distance.
  function reindeer(altitude,small){
    const ink='#643c36';
    const herd=times(3,i=>{
      const coat=i===1?'#c88450':'#a9603d';
      const leg=(x,angle,color)=>at(anim(line('M0 0L0 7L-2 12',color,3.5)+
        line('M-2 12L-3 14',ink,3.5),x<0?'hoof hind':'hoof'),x,1,1,angle);
      const deer=leg(-8,22,ink)+leg(6,-23,ink)+
        path('M-11 0Q-19 0 -19 -7Q-13 -7 -11 -3',milk)+oval(-2,0,14,6,coat)+
        leg(-10,62,coat)+leg(6,-66,coat)+
        line('M12 -12Q7 -16 7 -23M8 -19L3 -20M14 -13L15 -22M15 -18L19 -21',ink,2.2)+
        path('M3 -2L9 -14Q13 -19 18 -15L24 -12Q24 -6 15 -7L10 3Z',coat)+
        path('M11 -12Q6 -17 3 -13Q5 -10 11 -12',coat)+
        line('M7 -9L14 -5',i===1?deep:red,3)+dot(16,-13,1.3,ink)+
        dot(24,-11,i===2?3:2,i===2?red:ink);
      return at(group(deer,'','class="sky-buck" style="--beat:-'+i*.21+'s"'),24+i*54,7-i*7,1,-6);
    });
    return anim(at(herd,0,altitude,small ? .55 : 1),small?'sky-herd compact':'sky-herd');
  }
  function winter(w,small,phoneTop){
    const snow='#f7fcff';
    const fir=path('M0 -125L-26 -71H-15L-37 -36H-23L-47 4H47L23 -36H37L15 -71H26Z','#9bc9e1')+
      path('M0 -125L-17 -90L-7 -94L0 -86L7 -95L17 -90Z',snow);
    const s=small ? .5 : 1;
    const grove=at(fir,12*s,729,1.48*s)+at(fir,78*s,745,.78*s)+
      (small?'':at(fir,w-158,751,.65))+at(fir,w-86*s,728,1.04*s)+at(fir,w-14*s,740,1.68*s);
    const hills=path('M0 695Q'+w*.32+' 772 '+w*.59+' 744T'+w+' 688V800H0Z','#c2e2f2')+
      grove+path('M0 706Q'+w*.22+' 781 '+w*.56+' 757T'+w+' 708V800H0Z',snow);
    const stars=(small?[[.08,123,15],[.92,156,21]]:
      [[.055,155,25],[.087,453,15],[.95,208,21]])
      .map(([x,y,r],i)=>i%2?shine(w*x,y,r,snow):at(flake,w*x,y,r/29,14)).join('');
    const flakes=times(Math.round(w/28),i=>group(
      dot((i*.618%1)*w,0,2+i%4,snow),'',
      'class="flurry" style="animation-delay:-'+(i*3.71%13)+'s;animation-duration:'+(10+i%6)+'s"'));
    return at(hills,0,small?31:0)+stars+
      reindeer(small?phoneTop-32:Math.min(150,phoneTop-40),small)+flakes;
  }
  const cuff=rect(-83,-19,166,69,'#bfdff1',23)+rect(-83,-24,166,62,milk,21)+
    times(5,i=>dot(-64+i*32,-13,19,milk));
  // The extended index fingertip is the local origin of the swiping hand.
  const hand=path('M-220 82L-224 11Q-226 -33 -188 -40Q-161 -43 -134 -16L-8 -23C32 -24 31 20 2 23L-70 32Q-33 49 -60 75Q-37 105 -78 116Q-77 150 -133 149Q-178 149 -206 114Z',deep)+
    path('M-202 101Q-234 66 -217 7Q-208 -53 -165 -28L-142 -9L-10 -19C20 -23 24 13 0 17L-90 26C-37 32 -45 74 -76 74C-42 81 -56 112 -99 111Q-88 141 -140 139Q-178 137 -202 101',wool)+
    line('M-11 -9L-65 -5','#39a77c',6)+at(flake,-147,51,1.15,15)+
    at(rect(-67,-44,134,78,deep,14)+times(10,i=>line('M'+(-55+12*i)+' -32v49',wool,6))+
      line('M-63 -25h126',trim,6)+at(cuff,0,34),-218,88,1,65);
  function grip(x,y,s){
    return at(times(4,i=>at(rect(-22,-24,91-i*6,53,deep,26)+rect(-22,-27,86-i*6,47,wool,24)+
      line('M-4 -15q13 -4 20 -2','#2da178',5),i===3?8:0,i*49,1,-15+i*9)),x,y,s);
  }
  // Santa is hanging head first. His glasses and the loose end of his hat fall toward the brim.
  function expression(){
    const cream='#fffaf0',ink='#101932';
    const moustache=path('M0 0C-12 -11 -29 11 -39 -1C-38 17 -17 21 0 9C9 21 36 19 38 -1C24 11 13 -11 0 0Z',cream);
    const shades=line('M-35 -11L-25 -9M-5 -7Q0 -10 5 -7M25 -9L35 -11',ink,2.5)+
      times(2,i=>at(dot(0,0,10.8,'none').replace('/>',' stroke="'+ink+'" stroke-width="2.2"/>')+
        anim(dot(0,0,11,ink)+line('M-7 -2L-2 -7M-6 4L4 -6','#52648b',2.3),'lens'),i?15:-15,-7));
    return path('M-37 -12C-46 -42 -31 -65 -2 -66C20 -66 45 -63 54 -91Q67 -48 30 -20Z',red)+
      path('M18 -38Q41 -43 49 -65Q49 -42 29 -30Z',berry)+
      at(anim(dot(0,1,13,'#c7e3ef')+dot(0,0,13,cream)+shine(0,0,10,gold),'pom'),54,-89)+
      dot(0,-1,39,cream)+oval(0,-7,33,28,'#ffbd89')+
      path('M-38 -5C-56 0 -47 23 -36 23C-38 38 -23 45 -15 41Q0 62 15 41C27 46 40 33 36 23C51 21 50 -2 38 -5L21 6H-21Z',cream)+
      times(2,i=>oval(i?24:-24,-1,7,5,'#ff745c'))+
      anim(oval(-17,-8,3.1,4,palette.brown)+oval(12,-8,3.1,4,palette.brown),'santa-eye')+
      line('M-23 -18Q-17 -24 -10 -20M9 -15L21 -18',cream,3.7)+shades+
      path('M-37 2Q-25 28 0 11Q25 28 37 2L0 0Z','#bce3f6')+
      path('M-13 11Q0 18 12 10Q-8 30 -13 11',palette.brown)+
      path('M-7 17Q-3 14 4 16Q-2 20 -7 17',palette.pink)+moustache+
      oval(0,0,9,7,red)+oval(-2,-2,3,1.5,palette.pink)+
      path('M-40 -21Q-49 -27 -41 -37Q-3 -49 36 -36Q45 -33 40 -20Q0 -30 -40 -21',cream)+
      at(path('M0 0Q-13 1 -14 -7Q-11 -10 -13 -16Q-8 -13 -4 -14Q-5 -8 0 0M0 0Q2 -6 7 -5L12 -11Q13 -5 17 -3L11 2L7 1Z',wool)+
        dot(-3,0,3,red)+dot(2,-2,3,red)+dot(2,3,3,red),-26,-28);
  }

  function suit(){
    return path('M-223 -600H236L266 -285Q272 -105 86 -77L-86 -78Q-292 -88 -260 -309Z',berry)+
      path('M-211 -600H219L242 -288Q240 -123 55 -85H-41Q-246 -88 -243 -300Z',red)+
      path('M-38 -490H49L23 -67H-59Z',milk)+
      times(2,i=>at(dot(0,4,18,berry)+dot(0,0,18,'#ffb231')+dot(0,-3,15,gold)+dot(-5,-9,4,milk),68,-251-86*i))+
      path('M-251 -467Q-56 -441 251 -466L256 -389Q60 -356 -254 -386Z','#28192e')+
      rect(-76,-450,152,97,'#ffb231',16)+rect(-61,-436,122,67,'#28192e',7)+rect(23,-411,53,14,gold,6);
  }
  let pose;
  function layout(){
    const h=stage.clientHeight,w=stage.clientWidth*800/h;
    const small=w<815;
    // The open Duo has a single landscape display across the fold.
    const width=small?Math.min(440,w*.82):Math.min(575,w*.444);
    const inset=width*.021, height=(width-2*inset)*563/800+2*inset;
    const x=small?(w-width)*.5:w*.5-width*.062;
    const y=small?Math.max(375,537-height*.5):400-height*.5;
    const size=small?Math.min(.58,w*.00124):Math.min(.93,w*.00086);
    const cx=small?w*.5:x-240*size;
    const cy=small?y*.51:481;
    const scale=small?Math.min(2.30,w*.0052):3.62*size;
    const edge=x+width,hold=y+height*.55;
    const ox=small?cx-139*size:cx-206*size,oy=small?cy-92*size:cy-197*size;
    const elbowX=small?x+33:ox,elbowY=small?y-96:oy;
    const upper='M'+ox+' '+oy+' Q'+(ox-118)+' '+cy+' '+elbowX+' '+elbowY;
    const shoulder='M'+cx+' '+oy+' Q'+(edge-24*size)+' '+(oy-(small?67:24)*size)+' '+(edge-15*size)+' '+(hold-59*size);
    find('.world-back').innerHTML=svg(
      winter(w,small,y)+
      line(shoulder,berry,196*size)+line(shoulder,red,163*size)+
      at(suit(),cx,cy,small?.57:size,small?8:4)+
      at(at(cuff,0,-95,1.1)+rect(-96,-58,192,185,deep,68),edge-35*size,hold-39*size,size,-9)+
      (small?line(upper,berry,202*size)+line(upper,red,174*size):'')+
      at(anim(expression(),'watching'),cx,cy,scale,small?177:192),w,800);
    find('.world-front').innerHTML=svg(grip(edge,hold-53*size,size)+
      '<path class="sleeve" fill="none" stroke-linecap="round" stroke="'+berry+'" stroke-width="'+202*size+'"/>'+
      '<path class="velvet" fill="none" stroke-linecap="round" stroke="'+red+'" stroke-width="'+174*size+'"/>'+
      anim(hand,'finger')+anim(shine(-26,-38,26,gold)+shine(7,-61,11,milk)+shine(-51,-13,9,milk),'magic'),w,800);
    const sleeve=find('.eco-sleeve'),velvet=find('.eco-velvet'),finger=find('.eco-finger'),magic=find('.eco-magic');
    const px=n=>n*h/800+'px';
    Object.assign(device.style,{left:px(x),top:px(y),width:px(width),height:px(height),padding:px(inset),borderRadius:px(width*.067)});
    frame.style.transform='scale('+((width-2*inset)*h/800/800)+')';
    controls.style.left=px(Math.max(w*.5,Math.min(w-131*800/h,x+width*.5)));
    controls.style.top=px(y+height+Math.max(57,42500/h));
    pose=(reach=0,p=0)=>{
      const tx=x+(1-reach)*(small?width*.38:-34*size)+reach*(inset+p*(width-2*inset));
      const ty=(1-reach)*(small?y-41:y+height*.11)+reach*(y+height*(.46-.09*Math.sin(p*Math.PI)));
      const restAngle=small?30:18;
      const angle=(restAngle*(1-reach)+reach*(small?50-p*24:32-p*18))*Math.PI/180;
      const dx=tx+size*(-255*Math.cos(angle)-103*Math.sin(angle));
      const dy=ty+size*(-255*Math.sin(angle)+103*Math.cos(angle));
      const d='M'+elbowX+' '+elbowY+' Q'+(small?elbowX-40:ox-25*size)+' '+
        (small?dy-86:oy-86*size)+' '+dx+' '+dy;
      sleeve.setAttribute('d',d);
      velvet.setAttribute('d',d);
      finger.setAttribute('transform','translate('+tx+' '+ty+') scale('+size+') rotate('+angle*180/Math.PI+')');
      magic.setAttribute('transform','translate('+tx+' '+ty+') scale('+size*reach*(.82+.22*Math.cos(p*30))+')');
    };
    pose();
  }
  new ResizeObserver(layout).observe(stage);
  layout();

  let index=0,festive=false,ready=false,pending,animation;
  const ease=t=>t*t*(3-2*t);
  function show(wipe=false){
    const app=apps[index];
    stage.classList.toggle('festive',festive);
    frame.title='iPhone Duo — '+app+' — '+(festive?'Festive':'Original');
    toggle.innerHTML=app+'<small>'+(festive?'Show original':'Make it Christmas')+'</small>';
    if(ready)send({type:'ec-excerpt',app:app.toLowerCase(),level:festive?2:0,wipe});
  }
  function finish(){
    clearTimeout(pending);
    cancelAnimationFrame(animation);
    animation=null;
    send({type:'ec-wipe',progress:1});
    pose();
  }
  function swipe(direction=festive?-1:1){
    if(!ready)return;
    if(animation)finish();
    clearTimeout(pending);
    if(paused){festive=!festive;show();return}
    const start=performance.now();
    let switched=false;
    function draw(now){
      const t=Math.max(0,now-start);
      const progress=ease(Math.min(1,Math.max(0,(t-510)/880)));
      const reach=ease(Math.max(0,Math.min(1,t/510,(2040-t)/650)));
      pose(reach,direction>0?progress:1-progress);
      if(t>=510){
        if(!switched){festive=!festive;show(true);switched=true}
        send({type:'ec-wipe',direction,progress});
      }
      if(t<2040)animation=requestAnimationFrame(draw);
      else finish();
    }
    animation=requestAnimationFrame(draw);
  }
  function demoSwipe(){
    clearTimeout(pending);
    if(!paused && ready && !festive)pending=setTimeout(()=>swipe(),1500);
  }
  function pick(step){
    finish();
    index=(index+step+apps.length)%apps.length;
    festive=false;
    show();
    demoSwipe();
  }
  function setPaused(value){
    paused=value;
    if(ready)send({type:'ec-motion',paused});
    if(paused)finish();
    else demoSwipe();
  }
  prev.onclick=()=>pick(-1);
  next.onclick=()=>pick(1);
  toggle.onclick=()=>swipe();
  window.addEventListener('message',e=>{
    if(e.source!==frame.contentWindow || e.origin!==location.origin)return;
    if(e.data?.type==='ec-interaction')clearTimeout(pending);
    if(e.data?.type==='ec-santa-swipe')swipe(e.data.direction);
  });
  frame.onload=()=>{
    ready=true;
    show();
    setPaused(paused);
  };
  show();
  frame.src='../examples/apps/index.html?app=headspace&embed&comparison&animate&santa#original';
  return {setPaused};
}

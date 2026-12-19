(() => {
  const viewport = byId('window'), toggle = byId('pause');
  const belt = document.createElement('div');
  belt.id = 'ec-belt';
  stage.append(belt);
  // Only repeat the first visible row. Each copy uses its original card's state.
  belt.style.setProperty('--count', WIDGETS.length);
  const models = WIDGETS.map(() => ({state:{}, copies:[]}));
  const slides = [...WIDGETS, ...WIDGETS.slice(0, 3)].map((widget, i) => {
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
  const opts=new URLSearchParams(location.search),all=opts.has('all')||opts.has('new');
 if(opts.has('new'))document.body.classList.add('recent');
  if(all){document.body.classList.add('all');loop.cancel();paused=true}
  toggle.onclick = () => {
    clearTimeout(resumeTimer);
    resumeTimer = null;
    paused = !paused;
    playback();
  };
  reduceMotion.addEventListener('change', () => {paused = reduceMotion.matches; playback();});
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
    transform.querySelector('span').textContent = festive ? 'Back to minimal' : 'Turn Christmas';
    byId('status').textContent = festive ? 'All widgets festive' : 'All widgets minimal';
  };
  Movement.install();
  if(all||location.hash==='#festive')transform.click();
})();

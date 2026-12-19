// One DOM tree per widget. A repaint keeps form state, tab order and focus intact.
globalThis.ChristmasOptical ??= {};
globalThis.ChristmasOptical.showcase = function showcase(mounts, initial = 'original') {
  const modes = ['original', 'medium', 'festive'];
  const bar = document.getElementById('vs');
  const host = document.querySelector('.eco-grid');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  // Full screens can touch both viewport edges. Keep their layout and hit boxes still.
  const phone = !!host.closest('.eco-phones');
  const views = mounts.map(mount => {
    const el = document.createElement('article');
    el.className = 'w eco-card';
    host.append(el);
    return {el, paint:mount(el)};
  });
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) entry.target.classList.toggle('eco-offscreen', !entry.isIntersecting);
  });
  views.forEach(({el}) => observer.observe(el));
  let level;
  function select(mode) {
    if (mode === 'minimal') mode = 'original'; // Older callers can still return to the source.
    if (mode === level || !modes.includes(mode)) return;
    const first = !level;
    level = mode;
    buttons.forEach((btn,i) => {
      btn.tabIndex = modes[i] === mode ? 0 : -1;
      btn.setAttribute('aria-checked', String(modes[i] === mode));
    });
    for (const view of views) {
      view.el.dataset.level = mode;
      view.paint(mode);
      view.effect?.cancel();
      if (!first && !reduced.matches) {
        view.effect = phone
          ? view.el.animate([{opacity:.86},{opacity:1}],{duration:180,easing:'ease-out'})
          : view.el.animate([{scale:'.978'},{scale:'1.008',offset:.62},{scale:'1'}],
          {duration:320,easing:'cubic-bezier(.25,.72,.28,1)'});
      }
    }
  }
  const buttons = modes.map((mode,i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = mode[0].toUpperCase()+mode.slice(1);
    btn.setAttribute('role','radio');
    btn.onclick = () => select(mode);
    btn.onkeydown = event => {
      const delta = {ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];
      if (!delta) return;
      event.preventDefault();
      const next = (i + delta + modes.length) % modes.length;
      select(modes[next]);
      buttons[next].focus();
    };
    bar.append(btn);
    return btn;
  });
  select(modes.includes(initial) ? initial : 'original');
  return {select, destroy(){observer.disconnect();bar.replaceChildren();host.replaceChildren()}};
};

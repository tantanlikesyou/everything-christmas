const WIDGETS = [
  { name: 'Reading', cls: 'lt', wrap: 'snow',
    minimal: `<div class="hd">Reading</div><div class="big"><span class="n"></span></div><div class="sub">of 30 pages</div>
      <svg class="mark" viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19.5" stroke="#ECECEE"/><circle class="pr" cx="22" cy="22" r="19.5" stroke="#111" stroke-linecap="round" stroke-dasharray="122.5" transform="rotate(-90 22 22)"/></svg>`,
    build(card, { festive, state, changed }) {
      const GOAL = 30, C = 122.5; if (state.n == null) state.n = 12;
      card.setAttribute('role', 'button'); card.tabIndex = 0;
      const show = touched => { const n = state.n; card.querySelector('.n').textContent=n; card.setAttribute('aria-label', `Reading, ${n} of ${GOAL} pages. Press to read on.`);
        card.querySelector('.pr').style.strokeDashoffset = C * (1 - n / GOAL); };
      const tap = () => { state.n = state.n >= GOAL ? 0 : Math.min(GOAL, state.n + 6); changed(); };
      card.addEventListener('click', tap); card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(); } });
      return show;
    } },
];
/* Christmas storybook craft: quiet idle motion, one-shot flourishes and hand-finished controls.
   Load after village.js. Everything here moves with transform and opacity only.

   Idle motion (add a class, tune with custom properties):
     vm-sway     hangs and swings from a pivot      --a angle  --d period  --dl delay  --ox --oy pivot
     vm-bob      floats a pixel or two              --y distance
     vm-breathe  a glow that rises and falls        --lo lowest opacity
     vm-hop      rests, then one small hop          --d period (most of it is rest)
     vm-shiver   rests, then a small shake          --d period
     vm-chase    lights taking turns                --i index in the row
     vm-smoke    a puff rising from a chimney       --dx sideways drift
     vm-ember    a spark rising from a fire         --dx sideways drift
     vm-glint    a small star that blinks on a surface
   Give neighbours different periods (use primes: 5.3s, 6.1s, 7.3s) and negative delays so nothing moves in step.

   One-shot flourishes, each answering a touch:
     Craft.sparks(host, x, y, o)   small stars thrown outward, then falling
     Craft.flakes(host, x, y, o)   snow knocked loose, falling with weight
     Craft.ring(host, x, y, o)     a ring of light that opens and fades
     Craft.swing(el, deg, o)       a pendulum that settles
     Craft.wave(els, o)            a ripple of light through a row
     Craft.roll(el, text, dir)     a number that rolls to its next value
     Craft.puff(host, x, y, o)     a few chimney puffs

   Controls (write the markup, then call Craft.wire(root)):
     <button class="vc-switch" role="switch" aria-checked="false" aria-label="Porch light"></button>
     <button class="vc-btn" style="--c:#E2382F" data-flow="send"><span class="vc-lb">Send gift</span></button>
     <button class="vc-round" aria-label="Play" aria-pressed="false"></button>
     <div class="vc-step" data-min="16" data-max="26" data-value="21" data-unit="°" aria-label="Temperature"></div>
     <button class="vc-check" role="checkbox" aria-checked="false" style="--c:#F0598F"><span class="vc-tx">Wrap the gifts</span></button>
     <div class="vc-range" data-value="60" aria-label="Brightness"></div>
     <div class="vc-seg" aria-label="Range"><button>Day</button><button>Week</button><button>Month</button></div>
     <button class="vc-like" aria-pressed="false" aria-label="Favourite"></button>
     <div class="vc-rate" data-value="3" aria-label="Rating"></div>
     <label class="vc-field"><input placeholder="Write on the tag" aria-label="Gift tag"></label>            class "dark"; type="search" swaps the quill for a lens
     <div class="vc-tabs" aria-label="Sections"><button aria-label="Home" data-fx="puff">…svg…</button>…</div>
     <button class="vc-chip" style="--c:#F0598F" aria-pressed="false">For her</button>
     <button class="vc-toast" hidden><span><b>Mom</b><span>Landed. See you at arrivals.</span></span></button>   then el.vcShow()
     <span class="vc-load"></span>
     <div class="vc-pin" data-length="4" aria-label="Passcode"></div>            then el.vcOK() or el.vcFail()
     <div class="vc-dial" data-min="0" data-max="10" data-value="4" data-show aria-label="Volume" style="--c:#E2382F"></div>
     <div class="vc-slide" data-done="Sent">Slide to send</div>                  el.vcReset() rearms it
     <div class="vc-pull"><header class="vc-grip">…</header>…</div>             fires "vc"; call el.vcDone() when loaded
     <div class="vc-menu" data-label="Paper" data-options="Kraft|Pine green|Berry red" data-value="0"></div>   fires "vc" with the chosen index; data-up opens upward
     <div class="vc-sheet"><h4>…</h4><p>…</p><button data-vc="cancel">…</button><button data-vc="ok">…</button></div>   el.vcOpen(); fires "vc" with "ok" or "cancel"
     <div class="vc-date" data-value="2026-12-24" aria-label="Deliver by"></div>          fires "vc" with the date as YYYY-MM-DD
     <div class="vc-radio" data-options="Standard~Free|Express~Two days" data-value="0" aria-label="Delivery"></div>   fires "vc" with the chosen index
     <div class="vc-fold" data-label="Gift note"> ...contents... </div>                    fires "vc" with true or false; el.vcToggle()
     <div class="vc-swatch" data-colors="Berry:#D92F27|Pine:#17805A" data-value="0" aria-label="Colour"></div>   fires "vc" with the chosen index
     <div class="vc-bar" data-value="40" aria-label="Uploading"></div>                     el.vcSet(0..100); fires "vc" with 100 when it fills
     <button class="vc-hint" data-tip="Free returns until January 31" aria-label="About returns">?</button>   hover, focus or tap; fires "vc" with true or false; data-up opens above
     <button class="vc-notify" data-count="3" aria-label="Notifications"></button>            el.vcSet(n) rings it when the count grows; a press fires "vc" with the count
     <div class="vc-pager" data-count="5" data-value="0" aria-label="Page"></div>             fires "vc" with the page index; el.vcSet(i); arrow keys
     <button class="vc-hold" data-done="Order cancelled" style="--c:#C3241F">Hold to cancel</button>   press and hold; fires "vc" with true when the bow ties; el.vcReset(); data-ms sets how long
     <button class="vc-copy" data-copy="PINE-2412">Copy</button>                              copies data-copy, or the text of data-from="#id"; no text makes it icon only; fires "vc" with true or false; add class "dark" on dark cards
     <label class="vc-drop" data-label="Drop a photo" data-hint="or tap to browse" data-accept="image/*"></label>   a file drop zone; fires "vc" with the files (or the name given to el.vcTake(name, bytes)); el.vcReset()
     <label class="vc-secret"><input placeholder="Password" aria-label="Password"></label>   a password field with show and hide; fires "vc" with true when shown; el.vcShow(bool); el.vcNo() for a wrong one; add class "dark" on dark cards
     <label class="vc-search"><input placeholder="Search gifts" aria-label="Search gifts"></label>   a search field; fires "vc" with the text on every change and "" when cleared; el.vcBusy(bool) while you look; el.vcCount(n) to show how many, 0 for none, null to hide; Escape clears; add class "dark" on dark cards
     <div class="vc-tags" aria-label="Guests"><span>Nan</span><span>Dad</span><input placeholder="Add a name"></div>   a tag input; Enter or a comma adds, Backspace twice removes the last; fires "vc" with the list of names; el.vcSet(names), el.vcAdd(name); data-max="6"; class "dark"
     <div class="vc-swipe" data-label="Remove">Wrap the gifts</div>                         a row you swipe left to remove; a short pull or Tab shows the button instead; fires "vc" with true once it has gone; el.vcRemove(), el.vcReset(); add class "dark" on dark cards
     <ol class="vc-order" aria-label="Carol order"><li>Silent Night</li><li>Jingle Bells</li></ol>   a list you reorder: drag a row (or its grip), or focus a grip, press Space and use the arrow keys; fires "vc" with the new order as text; el.vcOrder()
     <div class="vc-faces" data-names="Nan|Dad|Mia|Leo|Ava|Sam" data-max="4" aria-label="Who's coming"></div>   a stack of faces; a press fans them out and shows every name; fires "vc" with true or false; el.vcSet(names)
     <div class="vc-balance" data-max="50" data-value="0" data-ends="Left|Right" aria-label="Balance"></div>   a slider that rests in the middle; it catches at zero and a double click sends it back there; fires "vc" with the value, negative to the left; el.vcSet(n); data-tip shows the value above the horse while it moves; add class "dark" on dark cards
     <div class="vc-react" data-set="heart:12,star:4,mug:7,bell:2,flake:0" data-value="star" aria-label="Reactions"></div>   a row of reactions with counts (heart, star, mug, bell, flake); data-value lists the ones already yours; each thanks you in its own way; fires "vc" with the list of yours; el.vcCounts() gives the counts; add class "dark" on dark cards
     <div class="vc-time" data-value="07:30" data-step="5" aria-label="Alarm"></div>          a time picker: two number wheels (drag, scroll, arrow keys, or tap above and below) beside a cuckoo clock whose hands keep up; on the hour the robin comes out; fires "vc" with "HH:MM"; el.vcSet("HH:MM"); class "dark"
   Each one fires a bubbling "vc" CustomEvent with detail { value }.

   Placing an effect by hand: Craft.centre(el, card) gives [x, y, w, h] of el in the card's own pixels, and Craft.zoom(card) the CSS zoom on it.
   Both are right in every engine; el.currentCSSZoom is Chromium only, so do not divide by it yourself.

   Festivity levels, for when the person wants less or more:
     Craft.level(card, 'low')                     the plain widget with a breath of snow, a glint and sparks on touch
     Craft.level(card, 'medium')                  the storybook version as built (clears any other level)
     Craft.level(card, 'high', { theme: 'red' })  bold Christmas colours ('red', 'green', 'snow'), snow on the card, holly, snowfall
   Controls follow the nearest ancestor with data-vc-level="low" or "high": low drops their painted trim, high adds candy stripes.
   Colour a widget with var(--vf-bg), --vf-ink, --vf-mute, --vf-track, --vf-accent and the levels restyle it for you. */
(function (root) {
  const V = root.Village, D = root.document;
  const RM = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const SPRING = 'linear(0,.009,.035 2.1%,.141 4.4%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)';
  const SOFT = 'linear(0,.006,.025 2.8%,.101 6.1%,.539 18.9%,.721 25.3%,.849 31.5%,.937 38.1%,.968 41.8%,.991 45.7%,1.006 50.1%,1.015 55%,1.017 63.9%,1.001 85.6%,1)';
  const GOLD = ['#FFD45E', '#FFE9A8', '#FFFFFF'], WARM = ['#FFB03A', '#FFD45E', '#FF8A4A'];
  const STAR = 'polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%)';

  const CSS = `
:root{--v-spring:${SPRING};--v-soft:${SOFT};--v-out:cubic-bezier(.22,1,.36,1);--v-gold:#FFD45E;--v-night0:#0B1240;--v-night1:#2638A0}

/* ---------- painted layers ---------- */
.sc{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}
.sc svg{position:absolute;inset:0;width:100%;height:100%;display:block}
.pp:not(button,a,input,[role],[tabindex]){position:absolute;pointer-events:none;line-height:0}
.pp svg{display:block;overflow:visible}
.fwl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:4}
.wl{opacity:0;transition:opacity 1.3s var(--v-out)}
.wl.on{opacity:1}
.wl>circle:first-child{animation:breathe 7s ease-in-out infinite}
.wl:nth-child(2n)>circle:first-child{animation-duration:9s}
.wl:nth-child(3n)>circle:first-child{animation-duration:11s;animation-delay:-4s}
@keyframes breathe{50%{opacity:.55}}
.st{transform-box:fill-box;transform-origin:center;animation:tw var(--d,5s) ease-in-out infinite var(--dl,0s)}
@keyframes tw{50%{opacity:.35;transform:scale(.7)}}
.lt .st{animation-name:twl}
@keyframes twl{50%{opacity:.62;transform:scale(.84)}}
.sg{opacity:.13;transition:opacity .7s var(--v-out)}
.sg.on{opacity:1}
.flm{transform-box:fill-box;transform-origin:50% 100%;animation:flick 2.6s ease-in-out infinite alternate}
@keyframes flick{0%{transform:scale(1,1) rotate(-2deg)}40%{transform:scale(.93,1.07) rotate(2deg)}70%{transform:scale(1.04,.96) rotate(-1deg)}100%{transform:scale(.96,1.05) rotate(1.5deg)}}
.flk{position:absolute;top:-8px;background:radial-gradient(circle,#fff 28%,rgba(255,255,255,.5) 52%,rgba(255,255,255,0) 72%);border-radius:50%;pointer-events:none;animation:fall linear infinite}
@keyframes fall{to{transform:translate3d(var(--dx,6px),200px,0)}}
.gust{position:absolute;background:radial-gradient(circle,#fff 28%,rgba(255,255,255,.5) 52%,rgba(255,255,255,0) 72%);border-radius:50%;pointer-events:none}

.fgrow{transform:scale(var(--f,1));transition:transform 1.1s var(--v-out)}
.vm-off .wl>circle:first-child{animation-play-state:paused}

/* ---------- idle motion ---------- */
.vm-sway{transform-origin:var(--ox,50%) var(--oy,0%);animation:vmSway var(--d,6.1s) ease-in-out infinite alternate var(--dl,0s)}
svg .vm-sway,svg .vm-hop,svg .vm-shiver,svg .vm-bob{transform-box:fill-box}
@keyframes vmSway{from{transform:rotate(calc(var(--a,2deg)*-1))}to{transform:rotate(var(--a,2deg))}}
.vm-bob{animation:vmBob var(--d,5.3s) ease-in-out infinite alternate var(--dl,0s)}
@keyframes vmBob{to{transform:translateY(var(--y,-1.5px))}}
.vm-breathe{animation:vmBreathe var(--d,7.3s) ease-in-out infinite var(--dl,0s)}
@keyframes vmBreathe{50%{opacity:var(--lo,.6)}}
.vm-hop{transform-origin:50% 100%;animation:vmHop var(--d,6.7s) var(--v-out) infinite var(--dl,0s)}
@keyframes vmHop{0%,84%,100%{transform:none}87%{transform:scale(1.05,.94)}91%{transform:translateY(-3px) scale(.97,1.04)}95%{transform:scale(1.03,.97)}}
.vm-shiver{transform-origin:50% 100%;animation:vmShiver var(--d,7.9s) ease-in-out infinite var(--dl,0s)}
@keyframes vmShiver{0%,88%,100%{transform:none}90%{transform:rotate(-2.4deg)}92.5%{transform:rotate(1.9deg)}95%{transform:rotate(-1.1deg)}97.5%{transform:rotate(.5deg)}}
.vm-chase{animation:vmChase var(--d,3.7s) ease-in-out infinite;animation-delay:calc(var(--i,0)*-.41s)}
@keyframes vmChase{0%,100%{opacity:1}50%{opacity:var(--lo,.5)}}
.vm-smoke{position:absolute;width:6px;height:6px;margin:-3px;border-radius:50%;background:radial-gradient(circle,rgba(238,240,255,.85),rgba(238,240,255,0) 70%);opacity:0;pointer-events:none;animation:vmSmoke var(--d,4.7s) linear infinite var(--dl,0s)}
@keyframes vmSmoke{0%{transform:translate(0,0) scale(.5);opacity:0}18%{opacity:.6}100%{transform:translate(var(--dx,6px),-17px) scale(1.9);opacity:0}}
.vm-ember{position:absolute;width:2.5px;height:2.5px;margin:-1.25px;border-radius:50%;background:#FFD45E;box-shadow:0 0 4px #FFB03A;opacity:0;pointer-events:none;animation:vmEmber var(--d,2.9s) ease-out infinite var(--dl,0s)}
@keyframes vmEmber{0%{transform:translate(0,0);opacity:0}15%{opacity:1}100%{transform:translate(var(--dx,4px),-24px);opacity:0}}
.vm-glint{position:absolute;width:var(--s,6px);height:var(--s,6px);margin:calc(var(--s,6px)/-2);background:#fff;clip-path:${STAR};pointer-events:none;animation:vmGlint var(--d,5.3s) ease-in-out infinite var(--dl,0s)}
@keyframes vmGlint{0%,62%,100%{transform:scale(0) rotate(0)}74%{transform:scale(1) rotate(40deg)}86%{transform:scale(0) rotate(80deg)}}
.vm-off .vm-sway,.vm-off .vm-bob,.vm-off .vm-breathe,.vm-off .vm-hop,.vm-off .vm-shiver,.vm-off .vm-chase,.vm-off .vm-smoke,.vm-off .vm-ember,.vm-off .vm-glint,.vm-off .st,.vm-off .flm,.vm-off .flk{animation-play-state:paused}
.vp{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity;z-index:5}
.vp-star{background:var(--pc,#FFD45E);clip-path:${STAR}}
.vp-flake{border-radius:50%;background:radial-gradient(circle,#fff 30%,rgba(255,255,255,.55) 55%,rgba(255,255,255,0) 75%)}
.vp-ring{border-radius:50%;border:1.5px solid var(--pc,#FFD45E);box-shadow:0 0 10px var(--pc,#FFD45E),inset 0 0 6px var(--pc,#FFD45E)}

.smk{transform-box:fill-box;transform-origin:center;opacity:0;animation:vSmk 4.8s linear infinite var(--dl,0s)}
@keyframes vSmk{0%{transform:translate(0,0) scale(.45);opacity:0}18%{opacity:.85}100%{transform:translate(var(--dx,3px),var(--dy,-9px)) scale(2);opacity:0}}
.vm-off .smk{animation-play-state:paused}
/* ---------- controls: shared ---------- */
[class^="vc-"][hidden],[class*=" vc-"][hidden]{display:none!important}
[class^="vc-"],[class*=" vc-"]{-webkit-tap-highlight-color:transparent;box-sizing:border-box}
.vc-switch,.vc-btn,.vc-round,.vc-check,.vc-like,.vc-step button,.vc-seg button,.vc-rate button{font:inherit;color:inherit;border:0;padding:0;margin:0;background:none;cursor:pointer;touch-action:manipulation}
.vc-switch:focus-visible,.vc-btn:focus-visible,.vc-round:focus-visible,.vc-check:focus-visible,.vc-like:focus-visible,.vc-step button:focus-visible,.vc-seg button:focus-visible,.vc-rate button:focus-visible,.vc-range:focus-visible,.vc-balance:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}

/* ---------- switch: a window that lights ---------- */
.vc-switch{position:relative;width:51px;height:31px;border-radius:99px;flex:none;background:var(--vc-off,#E3E5EF);box-shadow:inset 0 1px 2.5px rgba(20,27,77,.2),inset 0 0 0 .5px rgba(20,27,77,.07);overflow:visible}
.vc-switch::after{content:"";position:absolute;inset:-7px -2px}
.vc-switch .vc-sky{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(var(--v-night0),var(--v-night1));opacity:0;transition:opacity .5s var(--v-out);overflow:hidden;box-shadow:inset 0 1px 2px rgba(0,0,0,.35)}
.vc-switch .vc-sky::after{content:"";position:absolute;left:-4px;right:-4px;bottom:-5px;height:9px;border-radius:50%;background:#EEF0FF;opacity:.9;transform:translateY(6px);transition:transform .6s var(--v-soft) .1s}
.vc-switch .vc-sky i{position:absolute;background:#fff;clip-path:${STAR};transform:scale(0);transition:transform .5s var(--v-spring)}
.vc-switch .vc-sky i:nth-child(1){left:7px;top:6px;width:6px;height:6px}
.vc-switch .vc-sky i:nth-child(2){left:16px;top:14px;width:4px;height:4px;background:#FFE08A}
.vc-switch .vc-sky i:nth-child(3){left:21px;top:5px;width:3.5px;height:3.5px}
.vc-switch[aria-checked=true] .vc-sky{opacity:1}
.vc-switch[aria-checked=true] .vc-sky::after{transform:none}
.vc-switch[aria-checked=true] .vc-sky i{transform:scale(1);animation:vmChase 4.3s ease-in-out infinite}
.vc-switch[aria-checked=true] .vc-sky i:nth-child(1){transition-delay:.2s;animation-delay:-1s}
.vc-switch[aria-checked=true] .vc-sky i:nth-child(2){transition-delay:.3s;animation-delay:-2.6s}
.vc-switch[aria-checked=true] .vc-sky i:nth-child(3){transition-delay:.4s;animation-delay:-3.4s}
.vc-switch .vc-knob{position:absolute;left:2px;top:2px;width:27px;height:27px;transition:transform .6s var(--v-spring),width .25s var(--v-out)}
.vc-switch:active .vc-knob{width:33px}
.vc-switch[aria-checked=true] .vc-knob{transform:translateX(20px)}
.vc-switch[aria-checked=true]:active .vc-knob{transform:translateX(14px)}
.vc-switch .vc-glow{position:absolute;inset:-12px;border-radius:50%;background:radial-gradient(circle,rgba(255,212,94,.8),rgba(255,212,94,.3) 38%,rgba(255,212,94,0) 70%);opacity:0;transform:scale(.5);transition:opacity .3s,transform .5s var(--v-out)}
.vc-switch[aria-checked=true] .vc-glow{opacity:1;transform:none;transition:opacity .6s .22s,transform .9s var(--v-spring) .22s;animation:vmBreathe 6.1s ease-in-out infinite 1.2s}
.vc-switch .vc-face{position:absolute;inset:0;border-radius:99px;background:radial-gradient(circle at 38% 30%,#fff,#F4F5FB 58%,#DADEEE);box-shadow:0 2px 5px rgba(20,27,77,.3),0 0 0 .5px rgba(20,27,77,.06)}
.vc-switch .vc-face::before{content:"";position:absolute;inset:0;border-radius:inherit;background:radial-gradient(circle at 50% 42%,#FFF9E0,#FFDB72 52%,#F6A93A);opacity:0;transition:opacity .25s}
.vc-switch .vc-face::after{content:"";position:absolute;left:5px;top:4px;width:9px;height:6px;border-radius:50%;background:#fff;opacity:.75;transform:rotate(-24deg)}
.vc-switch[aria-checked=true] .vc-face::before{opacity:1;transition:opacity .5s .2s}
.vc-switch:disabled{opacity:.45;cursor:default}

/* ---------- button: snow on the top edge ---------- */
.vc-btn{--c:#D92F27;position:relative;min-height:46px;padding:0 24px;border-radius:15px;font:600 16px/1 Inter,system-ui,sans-serif;letter-spacing:-.005em;color:var(--tc,#fff);display:inline-grid;place-items:center;white-space:nowrap;
  background:linear-gradient(color-mix(in oklab,var(--c) 86%,#fff),var(--c) 52%,color-mix(in oklab,var(--c) 88%,#000));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -1.5px 0 rgba(0,0,0,.18),0 1px 1.5px rgba(0,0,0,.22),0 8px 18px -6px color-mix(in oklab,var(--c) 62%,transparent);
  transition:transform .55s var(--v-spring),box-shadow .35s var(--v-out),filter .3s}
.vc-btn:hover{filter:brightness(1.06)}
.vc-btn:active{transform:translateY(1.5px) scale(.975);transition-duration:.09s;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 -1px 0 rgba(0,0,0,.18),0 0 1px rgba(0,0,0,.25),0 2px 5px -2px color-mix(in oklab,var(--c) 62%,transparent)}
.vc-btn .vc-cap{position:absolute;left:0;top:-5px;line-height:0;pointer-events:none;transform-origin:50% 100%;transition:transform .7s var(--v-spring)}
.vc-btn:active .vc-cap{transform:scaleY(.66) translateY(1px);transition-duration:.09s}
.vc-btn .vc-sheen{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.vc-btn .vc-sheen::before{content:"";position:absolute;top:0;bottom:0;left:-40%;width:34%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.26),rgba(255,255,255,0));animation:vcSheen 7.3s ease-in-out infinite 1.6s}
@keyframes vcSheen{0%,70%{transform:translateX(0) skewX(-14deg)}100%{transform:translateX(460%) skewX(-14deg)}}
.vc-btn .vc-lb,.vc-btn .vc-ok,.vc-btn .vc-wait{grid-area:1/1;transition:opacity .25s,transform .5s var(--v-soft)}
.vc-btn .vc-ok,.vc-btn .vc-wait{opacity:0;transform:translateY(9px);display:flex;gap:7px;align-items:center}
.vc-btn .vc-wait i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.35)}
.vc-btn[data-state=busy] .vc-wait i{animation:vcBulb 1s ease-in-out infinite;animation-delay:calc(var(--i)*.16s)}
@keyframes vcBulb{0%,100%{background:rgba(255,255,255,.35);box-shadow:none}40%{background:var(--bc,#FFE9A8);box-shadow:0 0 8px var(--bc,#FFD45E)}}
.vc-btn .vc-ok path{stroke-dasharray:16;stroke-dashoffset:16;transition:stroke-dashoffset .45s var(--v-out) .12s}
.vc-btn[data-state=busy] .vc-lb,.vc-btn[data-state=done] .vc-lb{opacity:0;transform:translateY(-9px)}
.vc-btn[data-state=busy] .vc-wait{opacity:1;transform:none}
.vc-btn[data-state=done] .vc-ok{opacity:1;transform:none}
.vc-btn[data-state=done] .vc-ok path{stroke-dashoffset:0}
.vc-btn[data-state=busy],.vc-btn[data-state=done]{pointer-events:none}
.vc-btn[data-state=busy] .vc-sheen::before,.vc-btn[data-state=done] .vc-sheen::before{animation:none}
.vc-btn:disabled{filter:saturate(.3) brightness(1.1);opacity:.6;cursor:default}
.vc-btn.quiet{--tc:var(--c);background:color-mix(in oklab,var(--c) 7%,transparent);box-shadow:none;font-weight:500}
.vc-btn.quiet:active{background:color-mix(in oklab,var(--c) 13%,transparent);box-shadow:none}
.vc-btn.quiet .vc-sheen{display:none}

/* ---------- round button: a bauble that swings ---------- */
.vc-round{--c:#111;--ic:#fff;position:relative;width:48px;height:48px;border-radius:50%;flex:none;color:var(--ic);display:grid;place-items:center;
  background:radial-gradient(circle at 34% 26%,color-mix(in oklab,var(--c) 70%,#fff),var(--c) 58%,color-mix(in oklab,var(--c) 84%,#000));
  box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -2px 3px rgba(0,0,0,.25),0 1px 2px rgba(0,0,0,.25),0 6px 14px -5px rgba(0,0,0,.4);
  transform-origin:50% -6px;transition:transform .5s var(--v-spring),box-shadow .3s}
.vc-round:active{transform:scale(.93);transition-duration:.09s}
.vc-round::before{content:"";position:absolute;inset:-5px;border-radius:50%;border:1.5px solid rgba(255,212,94,.9);box-shadow:0 0 12px rgba(255,212,94,.7),inset 0 0 6px rgba(255,212,94,.5);opacity:0;transform:scale(.86);transition:opacity .5s,transform .7s var(--v-spring);pointer-events:none}
.vc-round[aria-pressed=true]::before{opacity:1;transform:none;animation:vmBreathe 2.9s ease-in-out infinite .7s;--lo:.4}
.vc-round .vc-hl{position:absolute;left:14%;top:6%;width:72%;height:44%;border-radius:50%;background:linear-gradient(rgba(255,255,255,.3),rgba(255,255,255,0) 85%);pointer-events:none}
.vc-round svg{position:relative;display:block}
.vc-round .vc-i{transform-box:fill-box;transform-origin:center;transition:transform .5s var(--v-spring),opacity .2s}
.vc-round .vc-i.b,.vc-round[aria-pressed=true] .vc-i.a{transform:scale(.4) rotate(-40deg);opacity:0}
.vc-round[aria-pressed=true] .vc-i.b{transform:none;opacity:1}

/* ---------- stepper: warmer sends embers, cooler sends frost ---------- */
.vc-step{display:inline-flex;align-items:center;gap:8px;font-variant-numeric:tabular-nums}
.vc-step button{--c:#1E1E20;position:relative;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;color:var(--ic,#fff);
  background:radial-gradient(circle at 36% 28%,color-mix(in oklab,var(--c) 82%,#fff),var(--c) 62%);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -1.5px 2px rgba(0,0,0,.3),0 3px 8px -3px rgba(0,0,0,.5);
  transition:transform .5s var(--v-spring),color .3s,box-shadow .4s}
.vc-step button::after{content:"";position:absolute;inset:-4px}
.vc-step button:active{transform:scale(.9);transition-duration:.08s}
.vc-step button.up:active{box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 0 0 1.5px rgba(255,176,58,.7),0 0 14px rgba(255,176,58,.55)}
.vc-step button.dn:active{box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 0 0 1.5px rgba(160,200,255,.7),0 0 14px rgba(160,200,255,.5)}
.vc-step button:disabled{color:color-mix(in oklab,var(--ic,#fff) 35%,transparent);cursor:default;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}
.vc-step .vc-val{min-width:2.4ch;text-align:center;font-weight:600}
/* clipped by clip-path, not overflow, so the clip can reach a little past the line box: Firefox cuts descenders otherwise */
.vc-roll{display:inline-grid;vertical-align:bottom;clip-path:inset(-.22em 0)}
.vc-roll>span{grid-area:1/1}

/* ---------- checkbox: an ornament that fills and swings ---------- */
.vc-check{--c:#E2382F;display:flex;align-items:center;gap:10px;width:100%;min-height:34px;text-align:left;border-radius:8px;position:relative}
.vc-check::after{content:"";position:absolute;inset:-5px 0}
.vc-check .vc-orn{width:22px;height:26px;flex:none;margin-top:-5px;transform-origin:50% 2px;display:block;overflow:visible}
.vc-check .vc-ring{fill:none;stroke:var(--vc-line,#C9C9CE);stroke-width:1.5;transition:stroke .3s}
.vc-check .vc-capm{fill:var(--vc-line,#C9C9CE);transition:fill .3s}
.vc-check .vc-fill{fill:var(--c);transform-box:fill-box;transform-origin:center;transform:scale(0);transition:transform .32s var(--v-out)}
.vc-check .vc-shine{fill:#fff;opacity:0;transition:opacity .3s .2s}
.vc-check .vc-tick{fill:none;stroke:#fff;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:14;stroke-dashoffset:14;transition:stroke-dashoffset .2s}
.vc-check[aria-checked=true] .vc-fill{transform:scale(1);transition:transform .6s var(--v-spring)}
.vc-check[aria-checked=true] .vc-ring{stroke:var(--c)}
.vc-check[aria-checked=true] .vc-capm{fill:#D9A94E}
.vc-check[aria-checked=true] .vc-shine{opacity:.55}
.vc-check[aria-checked=true] .vc-tick{stroke-dashoffset:0;transition:stroke-dashoffset .4s var(--v-out) .16s}
.vc-check .vc-tx{background:linear-gradient(currentColor,currentColor) 0 54%/0 1.5px no-repeat;transition:background-size .5s var(--v-out),color .4s;padding-right:2px}
.vc-check[aria-checked=true] .vc-tx{background-size:100% 1.5px;color:var(--vc-done,#74747B)}
.vc-check:active .vc-orn{transform:scale(.9)}

/* ---------- slider: a star that leaves dust ---------- */
.vc-range{--v:.5;user-select:none;-webkit-user-select:none;position:relative;height:44px;min-width:120px;touch-action:none;cursor:ew-resize;border-radius:12px;overflow:visible}
.vc-range .vc-trk{position:absolute;left:0;right:0;top:50%;height:6px;margin-top:-3px;border-radius:9px;background:var(--vc-off,#E3E5EF);box-shadow:inset 0 1px 1.5px rgba(20,27,77,.16)}
.vc-range .vc-fl{position:absolute;left:0;top:0;bottom:0;width:calc(14px + (100% - 28px)*var(--v));border-radius:inherit;background:linear-gradient(90deg,#FFE9A8,#FFD45E 60%,#FFB03A);box-shadow:0 0 calc(4px + 10px*var(--v)) rgba(255,190,70,calc(.25 + .5*var(--v)))}
.vc-range .vc-th{position:absolute;left:calc((100% - 28px)*var(--v));top:50%;width:28px;height:28px;margin-top:-14px;transition:transform .5s var(--v-spring)}
.vc-range .vc-th::before{content:"";position:absolute;inset:-14px;border-radius:50%;background:radial-gradient(circle,rgba(255,212,94,.85),rgba(255,212,94,.3) 40%,rgba(255,212,94,0) 70%);opacity:calc(.15 + .85*var(--v));transform:scale(calc(.55 + .6*var(--v)))}
.vc-range .vc-th b{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#F6F7FC 60%,#DDE0EF);box-shadow:0 2px 6px rgba(20,27,77,.3),0 0 0 .5px rgba(20,27,77,.06);display:grid;place-items:center}
.vc-range .vc-th b::after{content:"";width:15px;height:15px;clip-path:${STAR};background:color-mix(in oklab,#F2A41E calc(30% + 70%*var(--v)),#C9CBD6);transform:rotate(calc(var(--v)*180deg)) scale(calc(.7 + .45*var(--v)))}
.vc-range.drag .vc-th{transform:scale(1.14)}
.vc-range .vc-tip{position:absolute;left:calc(14px + (100% - 28px)*var(--v));bottom:calc(50% + 21px);transform:translateX(-50%) translateY(6px) scale(.8);opacity:0;font:600 12px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;background:#141B4D;padding:5px 7px;border-radius:8px;transition:opacity .2s,transform .45s var(--v-spring);pointer-events:none}
.vc-range.drag .vc-tip,.vc-range:focus-visible .vc-tip{opacity:1;transform:translateX(-50%)}

/* ---------- segmented: a star hops to the new choice ---------- */
.vc-seg{position:relative;display:inline-flex;padding:3px;border-radius:13px;background:var(--vc-off,#E3E5EF);box-shadow:inset 0 1px 2px rgba(20,27,77,.12);isolation:isolate}
.vc-seg button{position:relative;z-index:1;min-height:38px;padding:0 16px;font:500 14px/1 Inter,system-ui,sans-serif;color:var(--vc-mute,#585B6E);border-radius:10px;transition:color .35s}
.vc-seg button::after{content:"";position:absolute;inset:-4px 0}
.vc-seg button[aria-checked=true]{color:var(--vc-ink,#141B4D);font-weight:600}
.vc-seg .vc-pill{position:absolute;z-index:0;top:3px;bottom:3px;left:0;width:var(--w,0);transform:translateX(var(--x,0));border-radius:10px;background:#fff;box-shadow:0 1px 2.5px rgba(20,27,77,.2),0 0 0 .5px rgba(20,27,77,.05),inset 0 -9px 12px -9px rgba(255,196,80,.55);transition:transform .6s var(--v-spring),width .45s var(--v-out)}
.vc-seg .vc-pill::after{content:"";position:absolute;left:18%;right:18%;bottom:-5px;height:8px;border-radius:50%;background:radial-gradient(closest-side,rgba(255,196,80,.55),rgba(255,196,80,0));animation:vmBreathe 6.1s ease-in-out infinite}

/* ---------- like: a heart that lights like a bulb ---------- */
.vc-like{--c:#F0598F;position:relative;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;color:var(--vc-line,#B9BBC8);transition:transform .5s var(--v-spring)}
.vc-like:active{transform:scale(.86);transition-duration:.08s}
.vc-like svg{overflow:visible;display:block}
.vc-like .vc-hg{opacity:0;transform-box:fill-box;transform-origin:center;transform:scale(.4);transition:opacity .3s,transform .6s var(--v-spring)}
.vc-like .vc-hf{fill:var(--c);transform-box:fill-box;transform-origin:50% 60%;transform:scale(0);transition:transform .3s var(--v-out)}
.vc-like .vc-ho{fill:none;stroke:currentColor;stroke-width:1.8;stroke-linejoin:round;transition:stroke .3s}
.vc-like[aria-pressed=true] .vc-hf{transform:scale(1);transition:transform .7s var(--v-spring)}
.vc-like[aria-pressed=true] .vc-ho{stroke:var(--c)}
.vc-like[aria-pressed=true] .vc-hg{opacity:1;transform:none;animation:vmBreathe 5.3s ease-in-out infinite .8s}

/* ---------- rating: stars lit one after another ---------- */
.vc-rate{display:inline-flex}
.vc-rate button{position:relative;width:34px;height:44px;display:grid;place-items:center}
.vc-rate button i{display:block;width:26px;height:26px;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%);background:var(--vc-off,#D9DBE6);transition:background .3s,transform .6s var(--v-spring)}
.vc-rate button::before{content:"";position:absolute;width:38px;height:38px;border-radius:50%;background:radial-gradient(circle,rgba(255,212,94,.7),rgba(255,212,94,0) 68%);opacity:0;transition:opacity .5s}
.vc-rate button.on i{background:#F2A41E;transform:scale(1.12) rotate(90deg)}
.vc-rate button.on::before{opacity:1}
.vc-rate button:active i{transform:scale(.8)}

/* ---------- text field: lights trace the edge on focus ---------- */
.vc-field{position:relative;display:flex;align-items:center;gap:9px;height:46px;padding:0 14px;border-radius:14px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 1px 2px rgba(20,27,77,.1);color:var(--vc-mute,#6B6E80);cursor:text;transition:background .4s,box-shadow .4s,color .3s}
.vc-field input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 16px/1 Inter,system-ui,sans-serif;color:var(--vc-ink,#16171A);padding:0;height:100%}
.vc-field input::placeholder{color:var(--vc-mute,#8A8D9C);opacity:1}
.vc-field:focus-within{background:var(--vc-on,#fff);color:var(--vc-ink,#16171A);box-shadow:0 0 0 1px rgba(20,27,77,.06),0 6px 20px -6px rgba(255,190,70,.5)}
.vc-field .vc-lens{flex:none;overflow:visible;transition:transform .6s var(--v-spring)}
.vc-field:focus-within .vc-lens{transform:rotate(-12deg) scale(1.06)}
.vc-field .vc-lens .g{transform-box:fill-box;transform-origin:center;transform:scale(0);transition:transform .5s var(--v-spring) .3s}
.vc-field:focus-within .vc-lens .g{transform:scale(1)}
.vc-field .vc-trace{position:absolute;inset:-3px;width:calc(100% + 6px);height:calc(100% + 6px);overflow:visible;pointer-events:none}
.vc-field .vc-draw{stroke-dasharray:1 1.1;stroke-dashoffset:1.05;stroke-linecap:square;transition:stroke-dashoffset .5s var(--v-out)}
.vc-field:focus-within .vc-draw{stroke-dashoffset:0;transition:stroke-dashoffset 1.1s var(--v-out)}
.vc-field .vc-dots{animation:vcMarch 2.6s linear infinite;animation-play-state:paused}
.vc-field:focus-within .vc-dots{animation-play-state:running}
@keyframes vcMarch{to{stroke-dashoffset:-22}}
.vc-field .vc-x{position:relative;flex:none;width:22px;height:22px;border-radius:50%;border:0;padding:0;background:rgba(20,27,77,.12);color:#fff;display:grid;place-items:center;cursor:pointer;transform:scale(0);transition:transform .45s var(--v-spring)}
.vc-field .vc-x::after{content:"";position:absolute;inset:-11px}
.vc-field .vc-quill{flex:none;overflow:visible;transform-origin:16% 86%;transition:transform .6s var(--v-spring)}
.vc-field:focus-within .vc-quill{transform:rotate(-13deg) translate(1px,-1px)}
.vc-field .vc-qv{fill:var(--qf,#E5544B)}.vc-field .vc-qs{stroke:var(--qs,#9C2A22)}.vc-field .vc-qb{stroke:var(--qb,#FFC9BF)}
.vc-field .vc-qp{display:none}
.vc-field .vc-quill .g{transform-box:fill-box;transform-origin:center;transform:scale(0) rotate(-40deg);transition:transform .5s var(--v-spring)}
.vc-field.has .vc-quill .g{transform:scale(1)}
.vc-field.dark{--vc-off:#24252B;--vc-on:#2E2F36;--vc-ink:#fff;--vc-mute:#A9ABB8;--qf:#FF7A6E;--qs:#FFD9D2;--qb:#B8362C;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.4)}
.vc-field.dark:focus-within{box-shadow:0 0 0 1px rgba(255,255,255,.08),0 6px 20px -6px rgba(255,190,70,.4)}
.vc-field.dark .vc-x{background:rgba(255,255,255,.16)}
[data-vc-level=low] .vc-field .vc-trace,[data-vc-level=low] .vc-field .vc-qf,[data-vc-level=low] .vc-field .g{display:none}
[data-vc-level=low] .vc-field .vc-qp{display:block}
[data-vc-level=low] .vc-field:focus-within{box-shadow:0 0 0 1.5px #1F8A5B,0 6px 18px -8px rgba(31,138,91,.5)}
[data-vc-level=high] .vc-field{--f1:#E2382F;--f2:#F2B43A;--f3:#1F9D6B;--f4:#F2B43A;--qf:#1F9D6B;--qs:#0E5A3A;--qb:#BFEBD6}
[data-vc-level=high] .vc-field.dark{--qf:#3CC48D;--qs:#D6F5E6;--qb:#0E5A3A}
.vc-field.has .vc-x{transform:scale(1)}

/* ---------- tab bar: a bulb slides along under the icons ---------- */
.vc-tabs{position:relative;display:flex;padding:6px 6px 10px;border-radius:22px;background:var(--vc-on,#fff);box-shadow:0 1px 2px rgba(20,27,77,.08),0 8px 24px -8px rgba(20,27,77,.18)}
.vc-tabs button{position:relative;flex:1;min-width:48px;height:44px;border:0;padding:0;background:none;display:grid;place-items:center;color:var(--vc-line,#A9ACBA);cursor:pointer;border-radius:14px;transition:color .35s}
.vc-tabs button svg{display:block;overflow:visible;transition:transform .55s var(--v-spring)}
.vc-tabs button:active svg{transform:scale(.86);transition-duration:.08s}
.vc-tabs button[aria-selected=true]{color:var(--vc-ink,#141B4D)}
.vc-tabs button[aria-selected=true] svg{transform:translateY(-2px)}
.vc-tabs button .f{opacity:0;transition:opacity .3s}
.vc-tabs button[aria-selected=true] .f{opacity:1}
.vc-tabs button:focus-visible{outline:2px solid var(--v-gold);outline-offset:-2px}
.vc-tabs .vc-bulb{position:absolute;left:0;bottom:6px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:#F2A41E;box-shadow:0 0 0 3px rgba(255,212,94,.25),0 0 10px 2px rgba(255,190,70,.7);transform:translateX(var(--x,0));transition:transform .65s var(--v-spring)}
.vc-tabs .vc-bulb.go{animation:vcSquash .5s var(--v-out)}
@keyframes vcSquash{30%{scale:2.4 .7}100%{scale:1 1}}

/* ---------- chips: every chip has a bulb ---------- */
.vc-chip{--c:#F0598F;display:inline-flex;align-items:center;height:36px;padding:0 14px 0 12px;border-radius:99px;border:0;background:var(--vc-off,#F0F1F6);color:var(--vc-ink,#16171A);font:500 14px/1 Inter,system-ui,sans-serif;cursor:pointer;position:relative;transition:background .4s,color .4s,transform .5s var(--v-spring),box-shadow .4s}
.vc-chip::after{content:"";position:absolute;inset:-4px 0}
.vc-chip:active{transform:scale(.94);transition-duration:.4s,.4s,.08s,.4s}
.vc-chip::before{content:"";width:8px;height:8px;border-radius:50%;margin-right:8px;background:color-mix(in oklab,var(--c) 30%,#C9CBD6);transition:background .35s,box-shadow .5s,transform .6s var(--v-spring)}
.vc-chip[aria-pressed=true]{background:#141B4D;color:#fff;box-shadow:0 4px 12px -4px rgba(20,27,77,.5)}
.vc-chip[aria-pressed=true]::before{background:color-mix(in oklab,var(--c) 55%,#fff);box-shadow:0 0 0 3px color-mix(in oklab,var(--c) 30%,transparent),0 0 10px 2px var(--c);transform:scale(1.15);animation:vmChase 3.7s ease-in-out infinite;animation-delay:calc(var(--i,0)*-.9s);--lo:.6}
.vc-chip:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}

/* ---------- toast: arrives with a bell ---------- */
.vc-toast{position:relative;display:flex;align-items:center;gap:11px;padding:11px 14px 11px 11px;border-radius:18px;background:var(--vc-on,#fff);color:var(--vc-ink,#16171A);box-shadow:0 1px 2px rgba(20,27,77,.1),0 12px 28px -10px rgba(20,27,77,.35);font:500 14px/1.3 Inter,system-ui,sans-serif;cursor:pointer;border:0;text-align:left;width:100%;transform-origin:50% 0}
.vc-toast b{display:block;font-weight:600}
.vc-toast span span{color:var(--vc-mute,#6B6E80);font-size:13px}
.vc-toast .vc-bellw{flex:none;width:36px;height:36px;border-radius:11px;background:linear-gradient(#FFE9A8,#FFD45E);display:grid;place-items:center;box-shadow:inset 0 1px 0 rgba(255,255,255,.6),0 3px 8px -3px rgba(242,164,30,.7)}
.vc-toast .vc-bell{overflow:visible;transform-origin:50% 12%}
.vc-toast .vc-clap{transform-box:fill-box;transform-origin:50% -220%}
.vc-toast[hidden]{display:none}

/* ---------- loader: a snowflake that builds itself ---------- */
.vc-menu{position:relative;display:inline-block;font:500 14px/1 Inter,system-ui,sans-serif}
.vc-menu .vc-mb{border:0;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 12px 0 14px;border-radius:12px;background:var(--vc-off,#F0F1F6);color:var(--vc-ink2,inherit);font:inherit;font-weight:600;cursor:pointer;transition:transform .5s var(--v-spring),box-shadow .3s}
.vc-menu .vc-mb:active{transform:scale(.96);transition-duration:.08s}
.vc-menu .vc-mb small{font:inherit;font-weight:500;color:var(--vc-mute,#6B6E80)}
.vc-menu .vc-mb::after{content:"";position:absolute;inset:-2px 0}
.vc-menu .vc-chev{width:12px;height:12px;flex:none;opacity:.6;transition:transform .55s var(--v-spring)}
.vc-menu[data-open] .vc-chev{transform:rotate(180deg)}
.vc-menu[data-open] .vc-mb{box-shadow:0 0 0 2px color-mix(in oklab,var(--v-gold) 70%,transparent)}
.vc-menu .vc-ml{position:absolute;z-index:30;left:0;top:calc(100% + 7px);min-width:100%;margin:0;padding:6px;list-style:none;border-radius:14px;background:#fff;color:#16171A;box-shadow:0 14px 34px -10px rgba(20,27,77,.4),0 0 0 .5px rgba(20,27,77,.1);transform-origin:22px 0;visibility:hidden;opacity:0;transform:scale(.96) translateY(-5px);transition:opacity .16s,transform .16s,visibility 0s .16s;outline:0}
.vc-menu[data-up] .vc-ml{top:auto;bottom:calc(100% + 7px);transform-origin:22px 100%}
.vc-menu[data-open] .vc-ml{visibility:visible;opacity:1;transform:none;transition:opacity .2s,transform .5s var(--v-spring)}
.vc-menu .vc-ml::before{content:"";position:absolute;left:22px;top:-7px;bottom:24px;border-left:1.5px dashed #C9A56A}
.vc-menu[data-up] .vc-ml::before{top:24px;bottom:-7px}
.vc-menu .vc-mo{position:relative;display:flex;align-items:center;gap:9px;height:38px;padding:0 16px 0 8px;border-radius:9px;white-space:nowrap;cursor:pointer;transform-origin:17px 4px;transition:background .2s}
.vc-menu .vc-mo::before{content:"";position:relative;z-index:1;flex:none;width:9px;height:9px;margin:0 4px;border-radius:50%;background:#fff;box-shadow:0 0 0 1.5px #C9A56A;transition:background .3s,box-shadow .3s,transform .6s var(--v-spring)}
.vc-menu .vc-mo[aria-selected=true]{font-weight:600}
.vc-menu .vc-mo[aria-selected=true]::before{background:radial-gradient(circle at 35% 30%,#FF8A7E,#E2382F 60%,#A81F1F);box-shadow:0 0 0 1.5px #fff,0 2px 5px -1px rgba(226,56,47,.7);transform:scale(1.3)}
.vc-menu .vc-mo.vc-at{background:#F1F2F7}
.vc-menu .vc-mb:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}
[data-vc-level=low] .vc-menu .vc-ml::before{display:none}
[data-vc-level=low] .vc-menu .vc-mo::before{box-shadow:0 0 0 1.5px #C9CBD6}
[data-vc-level=low] .vc-menu .vc-mo[aria-selected=true]::before{background:#1F8A5B;box-shadow:0 0 0 1.5px #fff}
[data-vc-level=high] .vc-menu .vc-ml::before{border-left:2px dashed #E2382F}
[data-vc-level=high] .vc-menu .vc-mo::before{box-shadow:0 0 0 1.5px #1F8A5B}
.vc-sheet{position:absolute;inset:0;z-index:40;border-radius:inherit;display:grid;place-items:center;padding:14px;visibility:hidden;overflow:hidden;transition:visibility 0s .34s}
.vc-sheet[data-open]{visibility:visible;transition:none}
.vc-sheet::before{content:"";position:absolute;inset:0;background:rgba(11,18,64,.46);opacity:0;transition:opacity .3s}
.vc-sheet[data-open]::before{opacity:1}
.vc-sheet .vc-tag{position:relative;width:100%;max-width:250px;background:#fff;color:#16171A;border-radius:16px;padding:24px 14px 14px;text-align:center;box-shadow:0 18px 40px -12px rgba(11,18,64,.6);transform-origin:50% -70px;transform:translateY(-140%) rotate(-10deg);transition:transform .32s cubic-bezier(.5,0,.8,.4);outline:0}
.vc-sheet[data-open] .vc-tag{transform:none;transition:transform .8s var(--v-spring)}
.vc-sheet .vc-tag::before{content:"";position:absolute;left:50%;top:-90px;height:101px;border-left:1.5px dashed #C9A56A}
.vc-sheet .vc-tag::after{content:"";position:absolute;left:50%;top:8px;width:8px;height:8px;margin-left:-4px;border-radius:50%;background:rgba(11,18,64,.4);box-shadow:0 0 0 1.5px #C9A56A}
.vc-sheet h4{margin:0 0 4px;font:600 16px/1.25 'Inter Tight',Inter,system-ui,sans-serif}
.vc-sheet p{margin:0 0 12px;font:400 13px/1.35 Inter,system-ui,sans-serif;color:#5E5E66}
.vc-sheet .vc-acts{display:flex;gap:8px}
.vc-sheet .vc-acts>*{flex:1;min-height:40px;padding:0 8px;border-radius:11px;font:600 14px/1 Inter,system-ui,sans-serif;cursor:pointer;border:0;transition:transform .5s var(--v-spring)}
.vc-sheet .vc-acts>*:active{transform:scale(.95);transition-duration:.08s}
.vc-sheet [data-vc=cancel]{background:#ECEEF4;color:#16171A}
.vc-sheet [data-vc=ok]{background:#D92F27;color:#fff}
.vc-sheet button:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}
[data-vc-level=low] .vc-sheet .vc-tag::before,[data-vc-level=low] .vc-sheet .vc-tag::after{display:none}
[data-vc-level=low] .vc-sheet .vc-tag{padding-top:16px}
[data-vc-level=high] .vc-sheet .vc-tag::before{border-left:2px dashed #E2382F}
[data-vc-level=high] .vc-sheet [data-vc=ok]{background:#17603F}
@media (prefers-reduced-motion:reduce){.vc-sheet,.vc-sheet .vc-tag,.vc-sheet::before{transition:none!important}}
.vc-radio{display:grid;gap:2px}
.vc-rd{display:flex;align-items:center;gap:12px;min-height:44px;padding:5px 6px;line-height:1.25;margin:0;border:0;background:none;font:inherit;color:inherit;cursor:pointer;text-align:left;border-radius:12px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.vc-rd:focus-visible{outline:2px solid var(--v-gold);outline-offset:1px}
.vc-rk{position:relative;width:24px;height:24px;flex:none;border-radius:50%;box-shadow:inset 0 0 0 2px var(--vc-off,#C4C6D2);transition:box-shadow .3s,transform .5s var(--v-spring)}
.vc-rd:active .vc-rk{transform:scale(.88);transition-duration:.08s}
.vc-rb{position:absolute;inset:5px;border-radius:50%;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.8) 0 10%,rgba(255,255,255,0) 32%),#D92F27;box-shadow:inset -1px -2px 2px rgba(0,0,0,.2);transform:scale(0);transition:transform .55s var(--v-spring)}
.vc-rk svg{position:absolute;left:11px;top:-9px;width:22px;height:18px;overflow:visible;pointer-events:none}
.vc-rk svg path{transform-box:fill-box;transform-origin:0 100%;transform:scale(0) rotate(-40deg);transition:transform .5s var(--v-spring)}
.vc-rd[aria-checked=true] .vc-rk{box-shadow:inset 0 0 0 2px #17805A}
.vc-rd[aria-checked=true] .vc-rb{transform:scale(1)}
.vc-rd[aria-checked=true] .vc-rk svg path{transform:none;transition-delay:.12s}.vc-rd[aria-checked=true] .vc-rk svg path+path{transition-delay:.2s}
.vc-rl{font-weight:500}.vc-rl small{display:block;font-weight:400;font-size:.86em;opacity:.72;margin-top:1px}
.vc-fold{position:relative}
.vc-fh{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:44px;padding:0;margin:0;border:0;background:none;font:inherit;font-weight:600;color:inherit;cursor:pointer;text-align:left;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border-radius:10px}
.vc-fh:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}
.vc-fbow{width:30px;height:24px;flex:none;overflow:visible}
.vc-fbow .l,.vc-fbow .r,.vc-fbow .t{transform-box:fill-box;transition:transform .6s var(--v-spring)}
.vc-fbow .l{transform-origin:100% 60%}.vc-fbow .r{transform-origin:0 60%}.vc-fbow .t{transform-origin:50% 0}
.vc-fold[data-open=true] .vc-fbow .l{transform:rotate(-38deg) scale(.82,.6)}.vc-fold[data-open=true] .vc-fbow .r{transform:rotate(38deg) scale(.82,.6)}
.vc-fold[data-open=true] .vc-fbow .t{transform:scaleY(1.35)}
.vc-fh:active .vc-fbow{transform:scale(.9)}
.vc-fline{display:block;height:2px;border-radius:1px;background:linear-gradient(90deg,#D9A12C,#FFE08A 40%,#D9A12C);transform:scaleX(0);transform-origin:0 50%;transition:transform .6s var(--v-soft)}
.vc-fold[data-open=true] .vc-fline{transform:scaleX(1)}
.vc-fp{display:grid;grid-template-rows:0fr;transition:grid-template-rows .5s var(--v-soft)}
.vc-fold[data-open=true] .vc-fp{grid-template-rows:1fr}
.vc-fp>div{overflow:hidden;min-height:0;visibility:hidden;transition:visibility 0s .5s}
.vc-fold[data-open=true] .vc-fp>div{visibility:visible;transition-delay:0s}
.vc-fp>div>:first-child{margin-top:10px}
@media (prefers-reduced-motion:reduce){.vc-fp,.vc-fline,.vc-fbow *{transition:none}}
.vc-hold{--c:#17805A;position:relative;display:inline-grid;place-items:center;min-height:46px;padding:0 24px;border:0;border-radius:15px;background:linear-gradient(color-mix(in oklab,var(--c) 90%,#fff),var(--c) 55%,color-mix(in oklab,var(--c) 88%,#000));color:#fff;font:600 16px/1 Inter,system-ui,sans-serif;letter-spacing:-.005em;white-space:nowrap;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
  box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -1px 0 rgba(0,0,0,.2),0 0 1px rgba(0,0,0,.3),0 7px 14px -6px color-mix(in oklab,var(--c) 70%,transparent);transition:transform .6s var(--v-spring),box-shadow .25s,filter .2s}
.vc-hold:hover{filter:brightness(1.06)}
.vc-hold[data-held=true]{transform:translateY(1.5px) scale(.972);transition-duration:.1s;box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 -1px 0 rgba(0,0,0,.18),0 0 1px rgba(0,0,0,.25),0 2px 5px -2px color-mix(in oklab,var(--c) 62%,transparent)}
.vc-hold:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}
.vc-hold .vc-lb{position:relative;z-index:1}
.vc-hrb{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.vc-hrb path{fill:none;stroke:#FFD45E;stroke-width:3.5;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1;filter:drop-shadow(0 1px 0 rgba(110,60,0,.4))}
.vc-hrb path:nth-child(n+3){stroke:#FFF3C4;stroke-width:1;filter:none;opacity:.9}
.vc-hbow{position:absolute;left:50%;top:-15px;width:38px;height:26px;margin-left:-19px;overflow:visible;pointer-events:none;transform:scale(0) rotate(-20deg);transform-origin:50% 55%;transition:transform .22s ease-in;filter:drop-shadow(0 1.5px 1.5px rgba(90,50,0,.4))}
.vc-hold[data-tied=true] .vc-hbow{transform:none;transition:transform .75s var(--v-spring)}
.vc-hold[data-tied=true]{cursor:default}
[data-vc-level=low] .vc-hbow{display:none}[data-vc-level=low] .vc-hrb path{stroke:#fff;stroke-width:2.5;filter:none}[data-vc-level=low] .vc-hrb path:nth-child(n+3){display:none}
@media (prefers-reduced-motion:reduce){.vc-hold,.vc-hbow{transition:none!important}}
.vc-copy{--c:#1E2A5A;--ok:#17805A;--fk:#FFD45E;--vc-face:#fff;position:relative;display:inline-flex;align-items:center;gap:7px;height:38px;min-width:38px;padding:0 13px 0 10px;border:0;border-radius:12px;background:linear-gradient(#fff,#F1F2F7);box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(20,27,77,.1),0 2px 5px rgba(20,27,77,.12);color:var(--c);font:600 14px/1 Inter,system-ui,sans-serif;white-space:nowrap;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .5s var(--v-spring),box-shadow .3s,color .35s}
.vc-copy.dark{--c:#fff;--ok:#8BE8BC;--fk:#D92F27;--vc-face:#2E2F36;background:linear-gradient(#383941,#2B2C33);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 0 0 1px rgba(0,0,0,.45),0 2px 5px rgba(0,0,0,.3)}
.vc-copy[data-icon]{padding:0;justify-content:center}
.vc-copy::after{content:"";position:absolute;inset:-4px}
.vc-copy:hover{box-shadow:inset 0 1px 0 #fff,0 0 0 1px rgba(20,27,77,.17),0 3px 9px rgba(20,27,77,.16)}
.vc-copy.dark:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 0 0 1px rgba(0,0,0,.45),0 3px 9px rgba(0,0,0,.36)}
.vc-copy:active{transform:translateY(1px) scale(.95);transition-duration:.08s;box-shadow:inset 0 1px 2px rgba(20,27,77,.16),0 0 0 1px rgba(20,27,77,.14)}
.vc-copy:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}
.vc-copy:disabled{opacity:.45;cursor:default;pointer-events:none}
.vc-copy[data-ok]{color:var(--ok)}.vc-copy[data-no]{color:#B3261E}.vc-copy.dark[data-no]{color:#FF9C94}
.vc-cic{width:20px;height:20px;flex:none;overflow:visible}
.vc-cb{fill:currentColor;fill-opacity:0;stroke:currentColor;stroke-width:1.6;stroke-opacity:.55;transition:fill-opacity .35s .14s,stroke-opacity .35s}
.vc-ct{fill:currentColor;stroke:var(--vc-face);stroke-width:1.2;transition:transform .5s var(--v-spring)}
.vc-copy[data-ok] .vc-cb{fill-opacity:1;stroke-opacity:1}
.vc-copy[data-ok] .vc-ct{transform:translate(.7px,.7px)}
.vc-cf{fill:none;stroke:var(--fk);stroke-width:1.15;stroke-linecap:round;transform-box:fill-box;transform-origin:50% 50%;transition:transform .75s var(--v-spring),opacity .25s}
.vc-cf2{opacity:0;transform:translate(4.55px,4.55px) scale(.4)}
.vc-copy[data-ok] .vc-cf2{opacity:1;transform:rotate(60deg)}
.vc-copy[data-ok] .vc-cf1{transform:translate(.7px,.7px) rotate(60deg)}
.vc-ck{display:none;fill:none;stroke:var(--vc-face);stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1}
[data-vc-level=low] .vc-cf{display:none}[data-vc-level=low] .vc-ck{display:block;transition:stroke-dashoffset .35s .1s}[data-vc-level=low] .vc-copy[data-ok] .vc-ck{stroke-dashoffset:0}[data-vc-level=low] .vc-copy[data-ok] .vc-cb{fill-opacity:0;stroke-opacity:.55}
@media (prefers-reduced-motion:reduce){.vc-copy,.vc-cf,.vc-ct,.vc-cb,.vc-ck{transition:none!important}}
.vc-drop{--c:#1E2A5A;position:relative;display:flex;align-items:center;gap:12px;min-height:84px;padding:10px 14px 10px 10px;border-radius:16px;background:var(--vc-off,#F5F6FA);color:var(--c);cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .5s var(--v-spring),background .35s}
.vc-drop::before{content:"";position:absolute;inset:0;border-radius:inherit;border:1.5px dashed color-mix(in srgb,var(--c) 30%,transparent);pointer-events:none;transition:border-color .3s,border-width .2s}
.vc-drop:hover::before{border-color:color-mix(in srgb,var(--c) 48%,transparent)}
.vc-drop:active{transform:scale(.985);transition-duration:.09s}
.vc-drop:focus-within::before{border:2px solid var(--v-gold)}
.vc-drop[data-over]{background:#FFF7E0}.vc-drop[data-over]::before{border:2px solid #F2A41E}
.vc-drop[data-full]{background:#F1F9F5;cursor:default}.vc-drop[data-full]::before{border:1.5px solid rgba(23,128,90,.42)}
.vc-dfi{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.vc-dart{position:relative;flex:none;width:60px;height:62px}
.vc-dart svg{display:block;overflow:visible}
.vc-drop .vm-smoke{background:radial-gradient(circle,rgba(112,122,156,.55),rgba(112,122,156,0) 70%)}
.vc-drim{transform-origin:30px 20px;transition:transform .5s var(--v-spring)}
.vc-drop[data-over] .vc-drim{transform:scale(1.12,1.06)}
.vc-dgl{opacity:0;transition:opacity .6s}.vc-drop[data-full] .vc-dgl{opacity:.95}
.vc-dgd{position:absolute;left:23px;top:-9px;width:14px;height:14px;background:#F2A41E;clip-path:polygon(50% 0,58% 42%,100% 50%,58% 58%,50% 100%,42% 58%,0 50%,42% 42%);scale:0;transition:scale .45s var(--v-spring)}
.vc-drop[data-over] .vc-dgd{scale:1;animation:vcDgd 1s ease-in-out infinite}
@keyframes vcDgd{0%,100%{translate:0 0}50%{translate:0 4px}}
.vc-dic{display:none;flex:none;width:36px;height:36px;margin:0 6px}
.vc-dic .b,.vc-drop[data-full] .vc-dic .a{display:none}.vc-drop[data-full] .vc-dic .b{display:block}.vc-drop[data-full] .vc-dic{color:#126B4A}
.vc-dtx{flex:1;display:flex;flex-direction:column;gap:4px;min-width:0}
.vc-dtx b{font:600 15px/1.2 Inter,system-ui,sans-serif;max-width:100%}
.vc-dtx b span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.vc-dtx small{font:400 13px/1.2 Inter,system-ui,sans-serif;color:var(--vc-mute,#5E6278)}
.vc-drop[data-full] .vc-dtx small{color:#126B4A}
.vc-dtx small{transition:opacity .2s}.vc-drop[data-over] .vc-dtx small{opacity:0}
.vc-dx{position:relative;flex:none;width:28px;height:28px;border:0;padding:0;border-radius:50%;background:color-mix(in srgb,var(--c) 9%,transparent);color:var(--c);display:none;place-items:center;cursor:pointer;transition:transform .5s var(--v-spring),background .2s}
.vc-dx::after{content:"";position:absolute;inset:-8px}
.vc-dx:hover{background:color-mix(in srgb,var(--c) 16%,transparent)}.vc-dx:active{transform:scale(.88);transition-duration:.08s}
.vc-dx:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}
.vc-drop[data-full] .vc-dx{display:grid}
.vc-dpk{position:absolute;left:0;top:0;width:15px;height:15px;margin:-7.5px;border-radius:3px;background:linear-gradient(90deg,rgba(0,0,0,0) 40%,#FFD45E 40% 60%,rgba(0,0,0,0) 60%),linear-gradient(rgba(0,0,0,0) 40%,#FFD45E 40% 60%,rgba(0,0,0,0) 60%),#D92F27;box-shadow:0 2px 4px rgba(120,20,20,.3);pointer-events:none;z-index:3}
[data-vc-level=low] .vc-dart{display:none}[data-vc-level=low] .vc-dic{display:block}[data-vc-level=low] .vc-dpk{display:none}
.vm-off .vc-dgd{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.vc-drop,.vc-drim,.vc-dgd,.vc-dgl{transition:none!important;animation:none!important}}
/* password field: a nutcracker keeps it */
.vc-secret{--hat:#1E2A5A;--brim:#0E1330;--plume:#D92F27;--coat:#C8232C;position:relative;display:flex;align-items:center;gap:6px;height:46px;padding:0 3px 0 14px;border-radius:14px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 1px 2px rgba(20,27,77,.1);cursor:text;transition:background .3s,box-shadow .3s;-webkit-tap-highlight-color:transparent}
.vc-secret input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 16px/1 Inter,system-ui,sans-serif;color:var(--vc-ink,#16171A);padding:0;height:100%}
.vc-secret input[type=password]:not(:placeholder-shown){letter-spacing:.14em}
.vc-secret input::placeholder{color:var(--vc-mute,#6B6E80);opacity:1;letter-spacing:0}
.vc-secret:focus-within{background:var(--vc-on,#fff);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.55)}
.vc-secret[data-no]{box-shadow:0 0 0 1.5px #D92F27,0 6px 18px -8px rgba(217,47,39,.6)}
.vc-secret.dark{--vc-off:#24252B;--vc-on:#2E2F36;--vc-ink:#fff;--vc-mute:#A9ABB8;--hat:#C8232C;--brim:#8E1620;--plume:#fff;--coat:#17805A;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.4)}
.vc-secret.dark:focus-within{background:var(--vc-on,#2E2F36);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.45)}
.vc-secret .vc-sgw,.vc-search .vc-sgw{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none}
.vc-secret .vc-sgl,.vc-search .vc-sgl{position:absolute;left:0;top:0;bottom:0;width:22%;background:linear-gradient(90deg,transparent,rgba(255,214,110,.6),transparent);opacity:0}
.vc-secret .vc-caps{display:none;flex:none;font:700 10px/1 Inter,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#6B4300;background:#FFE7A8;padding:4px 6px;border-radius:6px}
.vc-secret[data-caps] .vc-caps{display:block;animation:vcCapsIn .4s var(--v-spring)}
@keyframes vcCapsIn{from{transform:scale(.4);opacity:0}}
.vc-nut{flex:none;position:relative;width:40px;height:40px;border:0;padding:0;border-radius:11px;background:none;display:grid;place-items:center;cursor:pointer;color:var(--vc-ink,#1E2A5A);transition:background .2s;-webkit-tap-highlight-color:transparent}
.vc-nut:hover{background:rgba(20,27,77,.06)}.vc-secret.dark .vc-nut:hover{background:rgba(255,255,255,.07)}
.vc-nut:focus-visible{outline:2px solid #E0A22A;outline-offset:-2px}
.vc-nut .vc-nh{display:block;width:26px;height:38px;overflow:visible;transform-origin:50% 92%}
.vc-nut .vc-eye{display:none;width:20px;height:20px;overflow:visible}
.vc-nj{transition:transform .14s cubic-bezier(.6,0,.9,.4)}
.vc-secret[data-shown] .vc-nj{transform:translateY(3.3px);transition:transform .55s var(--v-spring)}
.vc-ne{transform-box:fill-box;transform-origin:50% 50%;transform:scaleY(.14);transition:transform .22s}
.vc-secret[data-shown] .vc-ne{transform:scaleY(1);animation:vcNutBlink 4.6s 1.4s infinite}
@keyframes vcNutBlink{0%,93%,100%{transform:scaleY(1)}96.5%{transform:scaleY(.1)}}
.vc-ng{opacity:0;transition:opacity .2s}.vc-secret[data-shown] .vc-ng{opacity:1;transition-delay:.12s}
.vc-nb{transform-box:fill-box;transform-origin:50% 50%;transition:transform .4s var(--v-spring)}
.vc-secret[data-shown] .vc-nb{transform:translateY(-.5px)}
.vc-secret[data-caps] .vc-nb{transform:translateY(-1px)}
.vc-secret[data-no] .vc-nb{transform:translateY(.5px) rotate(16deg)}.vc-secret[data-no] .vc-nb+.vc-nb{transform:translateY(.5px) rotate(-16deg)}
.vc-np{transform-box:fill-box;transform-origin:50% 100%;animation:vcPlume 3.4s ease-in-out infinite}
@keyframes vcPlume{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}
.vm-off .vc-np,.vm-off .vc-ne{animation-play-state:paused}
.vc-eye .vc-es{stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset .3s}
.vc-secret[data-shown] .vc-eye .vc-es{stroke-dashoffset:1}
[data-vc-level=low] .vc-nut .vc-nh{display:none}[data-vc-level=low] .vc-nut .vc-eye{display:block}
[data-vc-level=low] .vc-secret:focus-within{box-shadow:0 0 0 1.5px #1F8A5B,0 6px 18px -8px rgba(31,138,91,.5)}
[data-vc-level=high] .vc-secret{--hat:#C8232C;--brim:#8E1620;--plume:#fff;--coat:#17805A}
.vf-high[data-vf=red] .vc-secret:not(:focus-within),.vf-high[data-vf=green] .vc-secret:not(:focus-within){--vc-ink:#fff;--vc-mute:rgba(255,255,255,.88);box-shadow:inset 0 1px 2px rgba(0,0,0,.25),0 0 0 1px rgba(255,255,255,.16)}
.vf-high[data-vf=red] .vc-secret[data-no]:not(:focus-within),.vf-high[data-vf=green] .vc-secret[data-no]:not(:focus-within){box-shadow:0 0 0 1.5px #FF8A80,0 0 0 4px rgba(255,138,128,.25)}
[data-vc-level=high] .vc-secret:focus-within{box-shadow:0 0 0 1.5px #D92F27,0 0 0 4px rgba(23,128,90,.22),0 6px 20px -6px rgba(217,47,39,.45)}
[data-vc-level] .vc-secret[data-no]:focus-within{box-shadow:0 0 0 1.5px #D92F27,0 6px 18px -8px rgba(217,47,39,.6)}
.vc-secret.dark[data-no],.vc-secret.dark[data-no]:focus-within,[data-vc-level] .vc-secret.dark[data-no]:focus-within{box-shadow:0 0 0 1.5px #FF6B61,0 6px 18px -8px rgba(217,47,39,.6)}
@media (prefers-reduced-motion:reduce){.vc-secret,.vc-nj,.vc-ne,.vc-nb,.vc-ng,.vc-eye .vc-es{transition:none!important}.vc-np,.vc-secret[data-shown] .vc-ne,.vc-secret[data-caps] .vc-caps{animation:none!important}}
.vc-search{--mfc:#4C86D6;position:relative;display:flex;align-items:center;gap:7px;height:46px;padding:0 4px 0 10px;border-radius:14px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 1px 2px rgba(20,27,77,.1);color:var(--vc-ink,#1E2A5A);cursor:text;transition:background .3s,box-shadow .3s;-webkit-tap-highlight-color:transparent}
.vc-search input{flex:1;min-width:0;border:0;outline:0;background:none;font:500 16px/1 Inter,system-ui,sans-serif;color:var(--vc-ink,#16171A);padding:0;height:100%;appearance:none;-webkit-appearance:none}
.vc-search input::-webkit-search-cancel-button,.vc-search input::-webkit-search-decoration{-webkit-appearance:none;display:none}
.vc-search input::placeholder{color:var(--vc-mute,#6B6E80);opacity:1}
.vc-search:focus-within{background:var(--vc-on,#fff);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.55)}
.vc-search.dark{--vc-off:#24252B;--vc-on:#2E2F36;--vc-ink:#fff;--vc-mute:#A9ABB8;--mfc:#BFE0FF;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.4)}
.vc-search.dark:focus-within{background:var(--vc-on,#2E2F36);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.45)}
.vc-mg{flex:none;width:28px;height:28px;display:grid}
.vc-mg svg{display:block;width:28px;height:28px;overflow:visible;transform-origin:41% 41%;transition:transform .55s var(--v-spring)}
.vc-search:focus-within .vc-mg svg{transform:rotate(-12deg) scale(1.08)}
.vc-mf{transform-box:fill-box;transform-origin:50% 50%;transform:rotate(var(--mr,0deg)) scale(.62);opacity:.6;stroke:var(--mfc);transition:transform .6s var(--v-spring),opacity .3s}
.vc-search:focus-within .vc-mf,.vc-search[data-has] .vc-mf{transform:rotate(var(--mr,0deg)) scale(1);opacity:1}
.vc-search[data-count="0"] .vc-mf{transform:rotate(var(--mr,0deg)) scale(.2);opacity:0}
.vc-mz{opacity:0}
.vc-search[data-busy] .vc-mg{animation:vcSeekX .56s ease-in-out infinite alternate}
.vc-search[data-busy] .vc-mg svg{animation:vcSeekY .56s ease-in-out -.28s infinite alternate}
.vc-search[data-busy] .vc-mf{animation:vcSeekSpin 1.1s linear infinite;opacity:1}
@keyframes vcSeekX{from{transform:translateX(-2.2px)}to{transform:translateX(2.2px)}}
@keyframes vcSeekY{from{transform:translateY(-2.2px) rotate(-12deg)}to{transform:translateY(2.2px) rotate(-12deg)}}
@keyframes vcSeekSpin{from{transform:rotate(0) scale(1)}to{transform:rotate(360deg) scale(1)}}
.vm-off .vc-search[data-busy] .vc-mg,.vm-off .vc-search[data-busy] .vc-mg svg,.vm-off .vc-search[data-busy] .vc-mf{animation-play-state:paused}
.vc-sn{flex:none;display:none;height:24px;min-width:24px;padding:0 8px;border-radius:12px;background:#FFE7A8;color:#6B4300;font:700 12px/24px Inter,system-ui,sans-serif;text-align:center;font-variant-numeric:tabular-nums}
.vc-search[data-count] .vc-sn{display:block;animation:vcCapsIn .45s var(--v-spring)}
.vc-search[data-count="0"] .vc-sn{background:rgba(20,27,77,.08);color:var(--vc-mute,#5C5F70)}
.vc-search.dark[data-count="0"] .vc-sn{background:rgba(255,255,255,.1)}
.vc-sx{flex:none;position:relative;width:38px;height:38px;border:0;padding:0;border-radius:11px;background:none;display:grid;place-items:center;cursor:pointer;color:var(--vc-mute,#5C5F70);visibility:hidden;transform:scale(.3) rotate(-90deg);opacity:0;transition:transform .5s var(--v-spring),opacity .2s,visibility 0s .2s,background .2s,color .2s;-webkit-tap-highlight-color:transparent}
.vc-sx::after{content:"";position:absolute;inset:-4px -3px}
.vc-search[data-has] .vc-sx{visibility:visible;transform:none;opacity:1;transition-delay:0s}
.vc-sx:hover{background:rgba(20,27,77,.06);color:var(--vc-ink,#16171A)}.vc-search.dark .vc-sx:hover{background:rgba(255,255,255,.08)}
.vc-sx:hover svg{transform:rotate(60deg)}.vc-sx:active svg{transform:rotate(60deg) scale(.82)}
.vc-sx:focus-visible{outline:2px solid #E0A22A;outline-offset:-2px}
.vc-sx svg{display:block;width:18px;height:18px;overflow:visible;transition:transform .45s var(--v-spring)}
.vc-sx .vc-sxp{display:none}
[data-vc-level=low] .vc-mg .vc-mq{display:none}[data-vc-level=low] .vc-mg .vc-mp{display:block}
.vc-mg .vc-mp{display:none}
[data-vc-level=low] .vc-sx .vc-sxf{display:none}[data-vc-level=low] .vc-sx .vc-sxp{display:block}
[data-vc-level=low] .vc-search:focus-within{box-shadow:0 0 0 1.5px #1F8A5B,0 6px 18px -8px rgba(31,138,91,.5)}
[data-vc-level=low] .vc-search .vc-sn{background:#DDF3E8;color:#0E5A3A}
[data-vc-level=high] .vc-search:focus-within{box-shadow:0 0 0 1.5px #D92F27,0 0 0 4px rgba(23,128,90,.22),0 6px 20px -6px rgba(217,47,39,.45)}
.vf-high[data-vf=red] .vc-search:not(:focus-within),.vf-high[data-vf=green] .vc-search:not(:focus-within){--vc-ink:#fff;--vc-mute:rgba(255,255,255,.88);--mfc:#DDEEFF;box-shadow:inset 0 1px 2px rgba(0,0,0,.25),0 0 0 1px rgba(255,255,255,.16)}
@media (prefers-reduced-motion:reduce){.vc-search,.vc-mg svg,.vc-mf,.vc-sx,.vc-sx svg{transition:none!important}.vc-search[data-busy] .vc-mg,.vc-search[data-busy] .vc-mg svg,.vc-search[data-busy] .vc-mf,.vc-search[data-count] .vc-sn{animation:none!important}.vc-search[data-busy] .vc-mf{opacity:.5}}
/* ---------- tag input: every name is a felt pennant pegged to a line of bunting ---------- */
.vc-tags{position:relative;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 7px;min-height:46px;padding:8px 10px;border-radius:14px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 1px 2px rgba(20,27,77,.1);cursor:text;transition:background .3s,box-shadow .3s;-webkit-tap-highlight-color:transparent}
.vc-tags:focus-within{background:var(--vc-on,#fff);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.55)}
.vc-tags input{flex:1 1 76px;min-width:76px;width:76px;height:30px;margin-top:4px;border:0;outline:0;background:none;padding:0 2px;font:500 16px/1 Inter,system-ui,sans-serif;color:var(--vc-ink,#16171A)}
.vc-tags input::placeholder{color:var(--vc-mute,#6B6E80);opacity:1}
.vc-gt{--c:#C8232C;--tc:#fff;position:relative;display:inline-flex;align-items:center;height:29px;margin-top:5px;padding:0 3px 4px 10px;font:600 13px/1 Inter,system-ui,sans-serif;color:var(--tc);filter:drop-shadow(0 1px 1.2px rgba(40,20,10,.3));transform-origin:50% -3px;cursor:default;white-space:nowrap;transition:transform .5s var(--v-spring)}
.vc-gt::before{content:"";position:absolute;inset:0;background:var(--c);clip-path:polygon(0 0,100% 0,100% 100%,50% calc(100% - 5px),0 100%)}
.vc-gt::after{content:"";position:absolute;left:-8px;right:-1px;top:-3.5px;height:1.4px;border-radius:1px;background:var(--vc-line2,#B98A2E)}
.vc-gh{position:absolute;top:-7px;left:6px;width:4px;height:10px;border-radius:1.5px;background:linear-gradient(90deg,#EDC98A,#C9954A);box-shadow:0 0 0 .5px rgba(90,60,20,.45);z-index:1;transition:transform .4s var(--v-spring),opacity .25s}
.vc-gh+.vc-gh{left:auto;right:6px}
.vc-gn{position:relative;max-width:140px;overflow:hidden;text-overflow:ellipsis}
.vc-gx{position:relative;flex:none;width:20px;height:20px;margin:0 2px 0 3px;border:0;padding:0;border-radius:50%;background:none;color:inherit;opacity:.86;display:grid;place-items:center;cursor:pointer;transition:background .2s,opacity .2s,transform .4s var(--v-spring)}
.vc-gx::after{content:"";position:absolute;inset:-12px -5px}
.vc-gx:hover{background:color-mix(in srgb,currentColor 20%,transparent);opacity:1}
.vc-gx:focus-visible{outline:2px solid currentColor;outline-offset:-1px;opacity:1}
.vc-gx:active{transform:scale(.8);transition-duration:.08s}
.vc-gt.arm{transform-origin:8px -3px;transform:rotate(8deg)}
.vc-gt.arm .vc-gh+.vc-gh{transform:translate(3px,-7px) rotate(38deg);opacity:0}
.vc-gt.arm::after{right:auto;width:22px}
.vc-tags.dark{--vc-off:#24252B;--vc-on:#2E2F36;--vc-ink:#fff;--vc-mute:#A9ABB8;--vc-line2:#D2AE68;box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.4)}
.vc-tags.dark:focus-within{background:var(--vc-on,#2E2F36);box-shadow:0 0 0 1.5px #E0A22A,0 6px 20px -6px rgba(255,190,70,.45)}
[data-vc-level=low] .vc-gt{filter:none;height:30px;margin-top:0;padding:0 4px 0 12px;color:var(--vc-ink,#16171A);transform-origin:50% 50%}
[data-vc-level=low] .vc-gt::before{clip-path:none;border-radius:15px;background:#DDE1EC}
[data-vc-level=low] .vc-gt::after,[data-vc-level=low] .vc-gh{display:none}
[data-vc-level=low] .vc-tags input{margin-top:0}
[data-vc-level=low] .vc-gt.arm{transform:scale(.94)}[data-vc-level=low] .vc-gt.arm::before{background:#F6C9C6}
[data-vc-level=low] .vc-tags.dark .vc-gt::before{background:rgba(255,255,255,.16)}[data-vc-level=low] .vc-tags.dark .vc-gt.arm::before{background:rgba(255,107,97,.4)}
[data-vc-level=low] .vc-tags:focus-within{box-shadow:0 0 0 1.5px #1F8A5B,0 6px 18px -8px rgba(31,138,91,.5)}
[data-vc-level=high] .vc-gt::before{background:linear-gradient(var(--c),var(--c)) top/100% calc(100% - 9px) no-repeat,repeating-linear-gradient(135deg,#fff 0 3px,#D92F27 3px 6px)}
[data-vc-level=high] .vc-gt{padding-bottom:9px;height:33px}
[data-vc-level=high] .vc-tags:focus-within{box-shadow:0 0 0 1.5px #D92F27,0 0 0 4px rgba(23,128,90,.22),0 6px 20px -6px rgba(217,47,39,.45)}
@media (prefers-reduced-motion:reduce){.vc-gt,.vc-gx,.vc-gh{transition:none!important}}
.vf-high[data-vf=red] :is(.vc-field,.vc-tags):not(:focus-within),.vf-high[data-vf=green] :is(.vc-field,.vc-tags):not(:focus-within){--vc-ink:#fff;--vc-mute:rgba(255,255,255,.88);box-shadow:inset 0 1px 2px rgba(0,0,0,.25),0 0 0 1px rgba(255,255,255,.16)}
.vf-high[data-vf=red] .vc-field:not(:focus-within) .vc-x,.vf-high[data-vf=green] .vc-field:not(:focus-within) .vc-x{background:rgba(255,255,255,.28)}
.vf-high[data-vf=red] :is(.vc-field,.vc-tags,.vc-search,.vc-secret):not(.dark):focus-within,.vf-high[data-vf=green] :is(.vc-field,.vc-tags,.vc-search,.vc-secret):not(.dark):focus-within{--vc-ink:#16171A;--vc-mute:#6B6E80}
.vc-swipe{--x:0px;position:relative;display:block;box-sizing:border-box;padding-bottom:7px;clip-path:inset(-6px 0 -3px 0);-webkit-tap-highlight-color:transparent}
.vc-swipe.gone{display:none}
.vc-wb{position:relative;z-index:1;box-sizing:border-box;display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 14px 6px 18px;border-radius:14px;background:var(--vc-off,#F0F1F6);color:var(--vc-ink,#16171A);font:500 15px/1.25 Inter,system-ui,sans-serif;box-shadow:inset 0 1px 2px rgba(20,27,77,.08);transform:translateX(var(--x)) rotate(var(--tl,0deg));transform-origin:0 100%;transition:transform .55s var(--v-spring),box-shadow .3s;touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab}
.vc-swipe.drag .vc-wb{transition:none;cursor:grabbing;box-shadow:inset 0 1px 2px rgba(20,27,77,.08),0 6px 14px -8px rgba(20,27,77,.5)}
.vc-swipe.out .vc-wb{transform:translateX(calc(-100% - 26px)) rotate(-1.5deg);transition:transform .4s cubic-bezier(.5,0,.9,.5)}
.vc-wu{position:absolute;left:0;right:0;top:0;bottom:0;clip-path:inset(0 0 0 calc(100% + var(--x) - 14px));transition:clip-path .55s var(--v-spring)}
.vc-swipe.drag .vc-wu{transition:none}
.vc-swipe.out .vc-wu{clip-path:inset(0 0 0 -2px);transition:clip-path .4s cubic-bezier(.5,0,.9,.5)}
.vc-wu::before{content:"";position:absolute;left:0;right:0;top:0;bottom:7px;border-radius:14px;background:radial-gradient(circle,#fff 1px,transparent 1.6px) 8px 9px/31px 23px,radial-gradient(circle,#fff .8px,transparent 1.3px) 22px 26px/37px 29px,linear-gradient(#E4ECF9,#D6E1F5);box-shadow:inset 0 2px 4px rgba(60,84,140,.22)}
.vc-wv{position:absolute;left:10px;right:18px;bottom:.3px;height:2.4px;border-radius:2px;background:#C5D3EC;box-shadow:inset 0 1px 0 #A9BBDD}
.vc-wx{position:absolute;right:0;top:0;bottom:7px;width:64px;border:0;padding:0;margin:0;background:none;display:grid;place-items:center;cursor:pointer;color:#fff;-webkit-tap-highlight-color:transparent;outline:0}
.vc-wx i{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;background:radial-gradient(circle at 35% 28%,#EE5A54,#D92F27 55%,#A8161F);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 7px -3px rgba(142,22,32,.8);transform:scale(.4);opacity:0;transition:transform .5s var(--v-spring),opacity .2s}
.vc-swipe.open .vc-wx i,.vc-swipe.drag .vc-wx i{transform:scale(1);opacity:1}
.vc-swipe.over .vc-wx i{transform:scale(1.16)}
.vc-wx:active i{transform:scale(.9);transition-duration:.08s}
.vc-wx:focus-visible{outline:0}
.vc-wx:focus-visible i{box-shadow:0 0 0 2px #fff,0 0 0 4px #16171A}
.vc-wx svg{width:15px;height:15px;display:block}
.vc-wx svg .vc-wl{transform-box:fill-box;transform-origin:10% 100%;transition:transform .45s var(--v-spring)}
.vc-swipe.over .vc-wx svg .vc-wl{transform:rotate(-24deg) translateY(-1px)}
.vc-wr{position:absolute;left:13px;right:12px;bottom:-5.9px;height:2.5px;border-radius:0 2px 2px 0;background:linear-gradient(#EE5A54,#C8232C);pointer-events:none}
.vc-wt{position:absolute;left:0;right:0;bottom:-4px;height:4px;pointer-events:none;background:linear-gradient(#A8161F,#A8161F) 22% 0/2.2px 100% no-repeat,linear-gradient(#A8161F,#A8161F) 52% 0/2.2px 100% no-repeat,linear-gradient(#A8161F,#A8161F) 84% 0/2.2px 100% no-repeat}
.vc-wn{position:absolute;left:0;bottom:-7.2px;width:16px;height:20px;overflow:visible;pointer-events:none}
.vc-swipe.dark{--vc-off:#2A2B32;--vc-ink:#fff}
.vc-swipe.dark .vc-wb{box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 0 0 1px rgba(0,0,0,.4)}
.vc-swipe.dark .vc-wu::before{background:radial-gradient(circle,rgba(255,255,255,.8) 1px,transparent 1.6px) 8px 9px/31px 23px,radial-gradient(circle,rgba(255,255,255,.6) .8px,transparent 1.3px) 22px 26px/37px 29px,linear-gradient(#46507A,#3A4368);box-shadow:inset 0 2px 5px rgba(0,0,0,.45)}
.vc-swipe.dark .vc-wv{background:#5C689A;box-shadow:inset 0 1px 0 #2F3757}
[data-vc-level=low] .vc-wr,[data-vc-level=low] .vc-wt,[data-vc-level=low] .vc-wn,[data-vc-level=low] .vc-wv{display:none}
[data-vc-level=low] .vc-wu::before,[data-vc-level=low] .vc-swipe.dark .vc-wu::before{background:#D92F27;box-shadow:none}
[data-vc-level=low] .vc-wx i{background:none;box-shadow:none}
[data-vc-level=low] .vc-wx:focus-visible i{box-shadow:0 0 0 2px #fff}
[data-vc-level=high] .vc-wr{height:3px;bottom:-6.2px;background:repeating-linear-gradient(115deg,#D92F27 0 5px,#fff 5px 9px);box-shadow:0 0 0 .6px rgba(168,22,31,.55)}
[data-vc-level=high] .vc-wn path:first-child{stroke:#E0A22A}[data-vc-level=high] .vc-wn path+path{stroke:#FFE9A8}
[data-vc-level=high] .vc-wt{background:linear-gradient(#C98A1E,#C98A1E) 22% 0/2.2px 100% no-repeat,linear-gradient(#C98A1E,#C98A1E) 52% 0/2.2px 100% no-repeat,linear-gradient(#C98A1E,#C98A1E) 84% 0/2.2px 100% no-repeat}
[data-vc-level=high] .vc-wx i{background:radial-gradient(circle at 35% 28%,#46BA87,#17805A 55%,#0E5A3A);box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 0 0 1.5px #F2B33D,0 3px 7px -3px rgba(14,90,58,.8)}
[data-vc-level=high] .vc-wu::before{background:radial-gradient(circle,#fff 1.2px,transparent 1.8px) 8px 9px/31px 23px,radial-gradient(circle,#fff 1px,transparent 1.5px) 22px 26px/37px 29px,linear-gradient(#F3C9CC,#EDB4B8)}
.vf-high[data-vf=red] .vc-swipe:not(.dark),.vf-high[data-vf=green] .vc-swipe:not(.dark){--vc-ink:#fff}
@media (prefers-reduced-motion:reduce){.vc-wb,.vc-wu,.vc-wx i,.vc-wx svg .vc-wl{transition:none!important}}
/* ---------- order: gift tags strung on a gold thread; lift one and the rest make room ---------- */
.vc-order{position:relative;display:flex;flex-direction:column;gap:6px;margin:0;padding:0;list-style:none;font:500 15px/1.25 Inter,system-ui,sans-serif;color:var(--vc-ink,#16171A)}
.vc-order::before{content:"";position:absolute;left:21px;top:14px;bottom:14px;width:1.6px;border-radius:1px;background:linear-gradient(#C98A1E,#F6D27A 30%,#C98A1E 60%,#F6D27A);pointer-events:none}
.vc-order>li{position:relative;display:flex;align-items:center;gap:10px;min-height:44px;padding:0 0 0 9px;box-sizing:border-box;border-radius:12px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 1px 2px rgba(20,27,77,.08);transform-origin:50% 0;transition:transform .5s var(--v-spring),box-shadow .3s,background-color .3s;user-select:none;-webkit-user-select:none;cursor:grab}
.vc-order>li>.vc-ot{flex:1;min-width:0;padding:11px 0}
.vc-order>li.vc-olift{z-index:3;cursor:grabbing;transition:box-shadow .3s,background-color .3s;background:var(--vc-lift,#fff);box-shadow:inset 0 1px 0 rgba(255,255,255,.7),0 12px 24px -12px rgba(20,27,77,.6),0 3px 8px -3px rgba(20,27,77,.22)}
.vc-order>li.vc-land{transition:transform .42s var(--v-soft),box-shadow .5s .1s,background-color .5s}
.vc-order.still>li{transition:none!important}
.vc-on{flex:none;position:relative;display:grid;place-items:center;width:25px;height:25px;margin-top:3px;border-radius:50%;font:650 12px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;background:radial-gradient(circle at 34% 28%,#F07670,#D92F27 52%,#A8161F);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(90,10,20,.35),0 2px 4px -2px rgba(142,22,32,.7)}
.vc-on::before{content:"";position:absolute;left:50%;top:-4.5px;width:8px;height:5.5px;margin-left:-4px;border-radius:2px 2px 1px 1px;background:linear-gradient(90deg,#B07A18,#F6D27A 45%,#C98A1E);box-shadow:0 .5px 0 rgba(0,0,0,.2)}
.vc-on::after{content:"";position:absolute;left:5px;top:3.5px;width:5px;height:3px;border-radius:50%;background:rgba(255,255,255,.55);transform:rotate(-30deg)}
.vc-order>li[data-c="1"] .vc-on{background:radial-gradient(circle at 34% 28%,#4FC291,#17805A 52%,#0E5A3A);box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -2px 3px rgba(5,40,25,.35),0 2px 4px -2px rgba(14,90,58,.7)}
.vc-order>li[data-c="2"] .vc-on{color:#3A2412;background:radial-gradient(circle at 34% 28%,#FFF0B8,#F2B33D 52%,#B57A12);box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -2px 3px rgba(110,60,0,.3),0 2px 4px -2px rgba(140,90,10,.7)}
.vc-on>.vc-onn{position:relative;z-index:1}
.vc-og{flex:none;align-self:stretch;width:44px;min-height:44px;margin:0;padding:0;border:0;border-radius:0 12px 12px 0;background:none;display:grid;place-items:center;cursor:grab;touch-action:none;color:#B48A3C;-webkit-tap-highlight-color:transparent;outline:0}
.vc-og svg{width:12px;height:18px;display:block;transition:transform .45s var(--v-spring)}
.vc-og:hover svg,.vc-olift .vc-og svg{transform:scale(1.15)}
.vc-og:focus-visible{box-shadow:inset 0 0 0 2px var(--vc-ink,#16171A)}
.vc-og[aria-pressed=true]{color:#D92F27}
.vc-order.dark{--vc-off:#2A2B32;--vc-lift:#383A44;--vc-ink:#fff}
.vc-order.dark>li{box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 0 0 1px rgba(0,0,0,.35)}
.vc-order.dark .vc-og{color:#E6C27A}
[data-vc-level=low] .vc-order::before{display:none}
[data-vc-level=low] .vc-on,[data-vc-level=low] .vc-order>li[data-c] .vc-on{color:#55576A;background:#fff;box-shadow:inset 0 0 0 1px rgba(20,27,77,.14)}
[data-vc-level=low] .vc-order.dark .vc-on{color:#D9D9DE;background:#3A3B44;box-shadow:none}
[data-vc-level=low] .vc-on::before,[data-vc-level=low] .vc-on::after{display:none}
[data-vc-level=low] .vc-og{color:#9A9CAE}
[data-vc-level=low] .vc-order>li.vc-olift{box-shadow:0 0 0 1.5px #E0A22A,0 12px 24px -12px rgba(20,27,77,.6)}
[data-vc-level=high] .vc-order::before{width:3px;left:20.3px;background:repeating-linear-gradient(160deg,#D92F27 0 5px,#fff 5px 9px);box-shadow:0 0 0 .6px rgba(168,22,31,.5)}
[data-vc-level=high] .vc-on{box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 0 0 1.5px #F2B33D,0 2px 4px -2px rgba(142,22,32,.7)}
[data-vc-level=high] .vc-og{color:#D92F27}
.vf-high[data-vf=red] .vc-order:not(.dark),.vf-high[data-vf=green] .vc-order:not(.dark){--vc-off:rgba(255,255,255,.94);--vc-lift:#fff}
@media (prefers-reduced-motion:reduce){.vc-order>li,.vc-og svg{transition:none!important}}
/* ---------- faces: a stack of guests in Santa hats that fans out when pressed ---------- */
.vc-faces{--fs:34px;position:relative;display:inline-block;vertical-align:middle;font:600 13px/1 Inter,system-ui,sans-serif}
.vc-kb{position:relative;display:block;height:calc(var(--fs) + 14px);min-width:44px;margin:0;padding:0;border:0;background:none;cursor:pointer;transition:width .6s var(--v-spring);-webkit-tap-highlight-color:transparent;outline:0;border-radius:calc(var(--fs) / 2 + 6px)}
.vc-kb:focus-visible{box-shadow:0 0 0 2px var(--vc-ink,#16171A)}
.vc-kf{position:absolute;left:0;top:13px;width:var(--fs);height:var(--fs);transform:translateX(var(--x,0px)) scale(var(--s,1));opacity:var(--o,1);transition:transform .62s var(--v-spring),opacity .25s;transition-delay:var(--dl,0s)}
.vc-kc{position:absolute;inset:0;display:grid;place-items:center;border-radius:50%;background:var(--fbg);color:var(--fin);box-shadow:0 0 0 2.5px var(--vc-ring,#fff),0 3px 6px -3px rgba(20,27,77,.45);font-size:13px;letter-spacing:-.2px;overflow:hidden}
.vc-kc img{width:100%;height:100%;object-fit:cover;display:block}
.vc-kf[data-c="0"]{--fbg:#F6DCD8;--fin:#8E1B22}.vc-kf[data-c="1"]{--fbg:#D5ECDF;--fin:#155C3E}.vc-kf[data-c="2"]{--fbg:#F7E7BF;--fin:#6B4500}.vc-kf[data-c="3"]{--fbg:#DCE3F6;--fin:#23366F}
.vc-kh{position:absolute;left:calc(50% - 9.500px);top:-12.500px;width:22px;height:18.300px;overflow:visible;transform-origin:35% 95%;transform:rotate(8deg);pointer-events:none}
.vc-kh .vc-kp{transform-box:fill-box;transform-origin:0% 50%}
.vc-faces.open .vc-kh{animation:vcKhat .9s var(--v-out) both;animation-delay:calc(var(--dl,0s) + .18s)}
@keyframes vcKhat{0%{transform:rotate(8deg) translateY(0)}30%{transform:rotate(-8deg) translateY(-4px)}62%{transform:rotate(14deg) translateY(0)}82%{transform:rotate(5deg)}100%{transform:rotate(8deg)}}
.vc-faces.open .vc-kp{animation:vcKpom 1.1s ease-in-out both;animation-delay:calc(var(--dl,0s) + .3s)}
@keyframes vcKpom{30%{transform:rotate(-24deg)}60%{transform:rotate(14deg)}80%{transform:rotate(-6deg)}}
.vc-km{position:absolute;left:0;top:13px;height:var(--fs);min-width:var(--fs);box-sizing:border-box;padding:0 9px 0 15px;display:grid;place-items:center;border-radius:calc(var(--fs) / 2);background:var(--vc-off,#F0F1F6);color:var(--vc-ink,#16171A);box-shadow:0 0 0 2.5px var(--vc-ring,#fff);font-size:12.5px;font-variant-numeric:tabular-nums;transform:translateX(var(--x,0px)) scale(var(--s,1));opacity:var(--o,1);transition:transform .5s var(--v-spring),opacity .2s}
.vc-kn{display:block;margin-top:6px;font:500 13px/1.35 Inter,system-ui,sans-serif;color:var(--vc-mute,#66666D);min-height:1.35em}
.vc-kn>span{display:inline-block;opacity:0;transform:translateY(4px);transition:opacity .3s,transform .45s var(--v-out);transition-delay:var(--dl,0s)}
.vc-faces.open .vc-kn>span{opacity:1;transform:none}
.vc-faces.dark{--vc-ring:#1E1F25;--vc-off:#2E3038;--vc-ink:#fff;--vc-mute:#A9A9AF}
[data-vc-level=low] .vc-kh{display:none}
[data-vc-level=low] .vc-faces.open .vc-kc{box-shadow:0 0 0 2.5px var(--vc-ring,#fff),0 0 0 4px #E0A22A}
[data-vc-level=high] .vc-kc{box-shadow:0 0 0 2.5px var(--vc-ring,#fff),0 0 0 4.2px #D92F27,0 3px 6px -3px rgba(20,27,77,.45)}
[data-vc-level=high] .vc-km{background:repeating-linear-gradient(135deg,#D92F27 0 5px,#E8453C 5px 10px);color:#fff}
.vf-high[data-vf=red] .vc-faces:not(.dark),.vf-high[data-vf=green] .vc-faces:not(.dark){--vc-mute:rgba(255,255,255,.9)}
@media (prefers-reduced-motion:reduce){.vc-kb,.vc-kf,.vc-km,.vc-kn>span{transition:none!important}.vc-faces.open .vc-kh,.vc-faces.open .vc-kp{animation:none!important}}
/* ---------- balance: a rocking horse that leans with the value and rocks to rest ---------- */
.vc-balance{--v:0;--a:0deg;--p:calc(50% + (50% - 20px)*var(--v));--zrk:#17805A;--zsd:#D92F27;--zmn:#F2A41E;user-select:none;-webkit-user-select:none;position:relative;display:block;height:50px;min-width:150px;touch-action:pan-y;cursor:ew-resize;border-radius:12px}
.vc-balance[data-ends]{height:66px}
.vc-balance .vc-zt{position:absolute;left:0;right:0;top:35px;height:6px;border-radius:9px;background:var(--vc-off,#E3E5EF);box-shadow:inset 0 1px 1.5px rgba(20,27,77,.16)}
.vc-balance .vc-zl{position:absolute;inset:0;border-radius:inherit;background:linear-gradient(90deg,#FFB03A,#FFDF86 50%,#FFB03A);clip-path:inset(0 calc(100% - max(50%,var(--p))) 0 min(50%,var(--p)) round 3px)}
.vc-balance .vc-zn{position:absolute;left:50%;top:45px;width:9px;height:9px;margin-left:-4.5px;clip-path:${STAR};background:currentColor;opacity:.34;transition:background .3s,opacity .3s,transform .6s var(--v-spring)}
.vc-balance.zero .vc-zn{background:#F2A41E;opacity:1;transform:scale(1.45) rotate(90deg)}
.vc-balance .vc-zs{position:absolute;left:var(--p);top:36px;width:22px;height:4px;margin-left:-11px;border-radius:50%;background:rgba(20,27,77,.13);filter:blur(1.2px);pointer-events:none}
.vc-balance .vc-zh{position:absolute;left:var(--p);top:2px;width:40px;height:36px;margin-left:-20px;pointer-events:none;transform-origin:50% 100%;transition:transform .5s var(--v-spring)}
.vc-balance.drag .vc-zh{transform:translateY(-1px) scale(1.08)}
.vc-balance .vc-zr{position:absolute;inset:0;transform-origin:50% 0;transform:rotate(var(--a));will-change:transform}
.vc-balance .vc-zr svg{display:block;overflow:visible;filter:drop-shadow(0 1px 1.2px rgba(20,27,77,.28));transform:scaleX(var(--f,1));transition:transform .5s var(--v-spring)}
.vc-balance .vc-zp{position:absolute;left:var(--p);bottom:calc(100% + 3px);transform:translateX(-50%) translateY(6px) scale(.8);opacity:0;white-space:nowrap;font:600 12px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;background:#141B4D;padding:5px 7px;border-radius:8px;transition:opacity .2s,transform .45s var(--v-spring);pointer-events:none}
.vc-balance.drag .vc-zp,.vc-balance:focus-visible .vc-zp{opacity:1;transform:translateX(-50%)}
.vc-balance .vc-ze{position:absolute;left:1px;right:1px;top:50px;display:flex;justify-content:space-between;font:500 12px/1 Inter,system-ui,sans-serif;color:inherit;pointer-events:none}
.vc-balance .vc-ze span{opacity:.8;transition:opacity .3s}
.vc-balance.neg .vc-ze span:first-child,.vc-balance.pos .vc-ze span:last-child{opacity:1;font-weight:600}
.vc-balance.dark{--vc-off:#3A3B44}
.vc-balance.dark .vc-zp{background:#fff;color:#16171A}
.vc-balance.dark .vc-zs{background:rgba(0,0,0,.45)}
[data-vc-level=low] .vc-balance .vc-zr svg,[data-vc-level=low] .vc-balance .vc-zs{display:none}
[data-vc-level=low] .vc-balance .vc-zr{transform-origin:20px 36px}
[data-vc-level=low] .vc-balance .vc-zr::before{content:"";position:absolute;left:9px;top:25px;width:22px;height:22px;transition:box-shadow .3s;border-radius:50%;background:radial-gradient(circle at 38% 30%,#fff,#F6F7FC 60%,#DDE0EF);box-shadow:0 2px 6px rgba(20,27,77,.3),0 0 0 .5px rgba(20,27,77,.06)}
[data-vc-level=low] .vc-balance .vc-zr::after{content:"";position:absolute;left:18.8px;top:28px;width:2.4px;height:6px;border-radius:2px;background:#F2A41E}
[data-vc-level=low] .vc-balance .vc-zn,[data-vc-level=low] .vc-balance.zero .vc-zn{top:32px;width:2px;height:12px;margin-left:-1px;clip-path:none;border-radius:2px;transform:none}
[data-vc-level=low] .vc-balance.zero .vc-zr::before{box-shadow:0 2px 6px rgba(20,27,77,.3),0 0 0 2px rgba(242,164,30,.6)}
[data-vc-level=high] .vc-balance{--zrk:#F2B22E;--zsd:#17805A;--zmn:#D92B32}
[data-vc-level=high] .vc-balance .vc-zl{background:repeating-linear-gradient(135deg,#D92B32 0 5px,#fff 5px 9px)}
[data-vc-level=high] .vc-balance.zero .vc-zn{background:#FFD45E}
@media (prefers-reduced-motion:reduce){.vc-zh,.vc-zn,.vc-zp,.vc-zr svg{transition:none!important}}
/* ---------- react: a row of reactions, each with its own way of saying thanks ---------- */
.vc-react{display:flex;flex-wrap:wrap;gap:6px;--vc-off:#EEF0F6}
.vc-react button{--yc:#F0598F;--yk:#A91F55;--yl:#FFA9C8;position:relative;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;gap:4px;height:36px;min-width:44px;padding:0 9px 0 5px;margin:0;border:2px solid transparent;border-radius:18px;background:var(--vc-off) padding-box;font:600 13px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:var(--vc-mute,#585B6E);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .5s var(--v-spring),background-color .3s,border-color .3s,color .3s}
.vc-react button::after{content:"";position:absolute;inset:-6px -2px}
.vc-react button:active{transform:scale(.92);transition-duration:.08s,.3s,.3s,.3s}
.vc-react button:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}
.vc-react button.zero{padding:0 5px}
.vc-react button[aria-pressed=true]{background-color:color-mix(in srgb,var(--yc) 13%,#fff);border-color:color-mix(in srgb,var(--yc) 58%,#fff);color:var(--yk)}
.vc-react .vc-yg{position:relative;flex:none;display:block;width:24px;height:24px;pointer-events:none}
.vc-react .vc-yg svg{position:absolute;left:0;top:0;width:24px;height:24px;display:block;overflow:visible}
.vc-react .vc-yg svg.vc-yl{display:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;transition:fill-opacity .3s}
.vc-react .vc-yc{max-width:36px;transition:max-width .45s var(--v-spring),opacity .25s;pointer-events:none}
.vc-react button.zero .vc-yc{max-width:0;opacity:0;margin-left:-4px}
.vc-react .vc-yi{transform-origin:12px 12px}
.vc-react [data-k=heart] .vc-yi{transform-origin:12px 14px}
.vc-react [data-k=bell] .vc-yi,.vc-react .vc-yw{transform-origin:12px 4px}
.vc-react .vc-ys path{fill:none;stroke:#9FB0C8;stroke-width:1.3;stroke-linecap:round;opacity:0}
.vc-react [data-k=heart][aria-pressed=true] .vc-yi{animation:vcYbeat 3.1s ease-in-out infinite .9s}
.vc-react [data-k=star][aria-pressed=true] .vc-yi{animation:vcYtilt 4.3s ease-in-out infinite .9s}
.vc-react [data-k=bell][aria-pressed=true] .vc-yi{animation:vcYtilt 3.7s ease-in-out infinite 1.4s;--yt:5deg}
.vc-react [data-k=flake][aria-pressed=true] .vc-yi{animation:vcYturn 17s linear infinite 1s}
.vc-react [data-k=mug][aria-pressed=true] .vc-ys path{animation:vcYsteam 2.9s ease-in-out infinite .8s}
.vc-react [data-k=mug][aria-pressed=true] .vc-ys path+path{animation-delay:2.1s}
@keyframes vcYbeat{0%,27%,100%{transform:scale(1)}8%{transform:scale(1.12)}16%{transform:scale(1)}22%{transform:scale(1.06)}}
@keyframes vcYtilt{0%,100%{transform:rotate(0deg)}25%{transform:rotate(calc(var(--yt,7deg)*-1))}75%{transform:rotate(var(--yt,7deg))}}
@keyframes vcYturn{to{transform:rotate(360deg)}}
@keyframes vcYsteam{0%{opacity:0;transform:translateY(2px)}35%{opacity:.95}100%{opacity:0;transform:translateY(-3.5px)}}
.vm-off .vc-react .vc-yi,.vm-off .vc-react .vc-ys path{animation-play-state:paused!important}
.vc-react.dark{--vc-off:#2A2B32;--vc-mute:#B4B6C2}
.vc-react.dark button[aria-pressed=true]{background-color:color-mix(in srgb,var(--yc) 26%,#1E1F25);border-color:color-mix(in srgb,var(--yc) 72%,#1E1F25);color:var(--yl)}
.vc-react.dark .vc-ys path{stroke:#DCE6F5}
[data-vc-level=low] .vc-react .vc-yg svg.vc-yv{display:none}
[data-vc-level=low] .vc-react .vc-yg svg.vc-yl{display:block}
[data-vc-level=low] .vc-react button[aria-pressed=true] .vc-yl{fill:var(--yc);fill-opacity:.24}
.vf-high[data-vf=red] .vc-react button,.vf-high[data-vf=green] .vc-react button{background-color:rgba(255,255,255,.96);color:#3B3D4A}
.vf-high[data-vf=red] .vc-react .vc-ys path,.vf-high[data-vf=green] .vc-react .vc-ys path{stroke:#9FB0C8}
[data-vc-level=high] .vc-react button[aria-pressed=true],[data-vc-level=high] .vc-react.dark button[aria-pressed=true]{background:linear-gradient(#fff,#fff) padding-box,repeating-linear-gradient(135deg,#D92B32 0 5px,#fff 5px 9px) border-box;border-color:transparent;color:#A31C1C;box-shadow:0 2px 6px -2px rgba(120,8,20,.45)}
@media (prefers-reduced-motion:reduce){.vc-react .vc-yi,.vc-react .vc-ys path{animation:none!important}.vc-react button,.vc-react .vc-yc{transition:none!important}}
.vc-time{display:flex;align-items:center;gap:12px;--vc-off:#EEF0F6;--ub:#fff;--ui:#1E1E20;font-variant-numeric:tabular-nums}
.vc-time .vc-uc{position:relative;flex:none;width:56px;height:68px}
.vc-time .vc-uc svg{position:absolute;inset:0;width:56px;height:68px;display:block;overflow:visible}
.vc-time svg.vc-ul{display:none;color:var(--ui)}
.vc-time .vc-uh,.vc-time .vc-um{transform-origin:28px 33px;transition:transform .7s var(--v-spring)}
.vc-time svg.vc-ul .vc-uh,.vc-time svg.vc-ul .vc-um{transform-origin:28px 34px}
.vc-time .vc-up{--a:9deg;--d:2.400s}
.vc-time .vc-uo{transform-origin:24.500px 17px;transition:transform .45s var(--v-spring)}
.vc-time .vc-ur{transform-origin:28px 18px;transform:scale(0);transition:transform .5s var(--v-spring)}
.vc-time.cuckoo .vc-uo{transform:scaleX(.12)}
.vc-time.cuckoo .vc-ur{transform:scale(1.5);transition-delay:.1s}
.vc-time .vc-uw{position:relative;flex:1;min-width:114px;max-width:190px;display:flex;align-items:center;justify-content:center;gap:6px;height:68px;padding:0 5px;border-radius:17px;background:var(--vc-off);box-shadow:inset 0 1px 2px rgba(20,24,40,.08)}
.vc-time .vc-un{position:absolute;left:5px;right:5px;top:50%;height:30px;margin-top:-15px;border-radius:11px;background:var(--ub);box-shadow:0 1px 2px rgba(20,24,40,.14),0 4px 10px -4px rgba(20,24,40,.22);pointer-events:none}
.vc-time .vc-ud{position:relative;width:48px;height:68px;overflow:hidden;border-radius:12px;cursor:ns-resize;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;-webkit-mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);outline:none}
.vc-time .vc-ud:focus-visible{-webkit-mask-image:none;mask-image:none;box-shadow:inset 0 0 0 2px var(--v-gold)}
.vc-time .vc-ut{position:absolute;left:0;right:0;top:-26px;display:block;will-change:transform}
.vc-time .vc-ut span{display:block;height:24px;font:600 20px/24px Inter,system-ui,sans-serif;text-align:center;color:var(--ui);opacity:.36;transform:scale(.8);transition:opacity .25s,transform .35s var(--v-spring)}
.vc-time .vc-ut span.on{opacity:1;transform:none}
.vc-time .vc-us{position:relative;width:8px;text-align:center;font:600 20px/24px Inter,system-ui,sans-serif;color:var(--ui);margin-top:-2px;pointer-events:none}
.vc-time.dark{--vc-off:#24252C;--ub:#3A3C46;--ui:#fff}
.vc-time.dark .vc-uw{box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}
[data-vc-level=low] .vc-time svg.vc-uv{display:none}
[data-vc-level=low] .vc-time svg.vc-ul{display:block}
.vf-high[data-vf=red] .vc-time,.vf-high[data-vf=green] .vc-time{--vc-off:rgba(255,255,255,.2);--ub:#fff;--ui:#fff}
.vf-high[data-vf=red] .vc-time .vc-ut span.on,.vf-high[data-vf=green] .vc-time .vc-ut span.on,.vf-high[data-vf=red] .vc-time .vc-us,.vf-high[data-vf=green] .vc-time .vc-us{color:#7A1218}
.vf-high[data-vf=red] .vc-time .vc-ut span,.vf-high[data-vf=green] .vc-time .vc-ut span{opacity:.7}
.vf-high[data-vf=red] .vc-time .vc-ut span.on,.vf-high[data-vf=green] .vc-time .vc-ut span.on{opacity:1}
.vf-high[data-vf=green] .vc-time .vc-ut span.on,.vf-high[data-vf=green] .vc-time .vc-us{color:#0E4A33}
[data-vc-level=high] .vc-time .vc-un{border:2px solid transparent;background:linear-gradient(var(--ub),var(--ub)) padding-box,repeating-linear-gradient(135deg,#D92B32 0 5px,#fff 5px 9px) border-box;box-sizing:border-box}
@media (prefers-reduced-motion:reduce){.vc-time .vc-uh,.vc-time .vc-um,.vc-time .vc-uo,.vc-time .vc-ur,.vc-time .vc-ut span{transition:none!important}}
.vc-bar{position:relative;display:block;height:12px;--p:0%;--c:#D92F27}
.vc-bt{position:absolute;inset:0;border-radius:6px;overflow:hidden;background:var(--vc-off,#E6E6EB);box-shadow:inset 0 1px 2px rgba(0,0,0,.14)}
.vc-bf,.vc-bk{position:absolute;inset:0;transform:translateX(calc(var(--p) - 100%));transition:transform .9s var(--v-spring)}
.vc-bf{border-radius:6px;overflow:hidden}
.vc-bf i{position:absolute;top:0;bottom:0;left:-19.8px;right:0;background:repeating-linear-gradient(135deg,var(--c) 0 7px,#fff 7px 14px);animation:vcBar 1.5s linear infinite}
.vc-bf i+i{background:repeating-linear-gradient(135deg,#17805A 0 7px,#FFE08A 7px 14px);opacity:0;transition:opacity .6s .2s}
.vc-bar[data-done=true] .vc-bf i+i{opacity:1}
.vc-bf::after{content:"";position:absolute;inset:0;border-radius:6px;background:linear-gradient(rgba(255,255,255,.5),rgba(255,255,255,0) 45%,rgba(0,0,0,.14));box-shadow:inset 0 0 0 1px rgba(0,0,0,.1)}
@keyframes vcBar{to{transform:translateX(19.8px)}}
.vc-bk{pointer-events:none}
.vc-bk svg{position:absolute;right:-9px;top:50%;width:18px;height:18px;margin-top:-9px;overflow:visible;filter:drop-shadow(0 1px 1.5px rgba(120,70,0,.45));transition:opacity .3s,scale .5s var(--v-spring);animation:vcBarTw 2.6s ease-in-out infinite}
.vc-bar[data-value="0"] .vc-bk svg{opacity:0;scale:.3}
@keyframes vcBarTw{0%,100%{transform:scale(1) rotate(0)}50%{transform:scale(1.16) rotate(14deg)}}
.vm-off .vc-bf i,.vm-off .vc-bk svg{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.vc-bf i,.vc-bk svg{animation:none}.vc-bf,.vc-bk{transition:none}}
.vc-hint{position:relative;display:inline-grid;place-items:center;width:22px;height:22px;flex:none;padding:0;margin:0;border:1.5px solid color-mix(in srgb,currentColor 55%,transparent);border-radius:50%;background:none;color:inherit;font:600 12px/1 Inter,system-ui,sans-serif;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .3s,border-color .3s,box-shadow .3s,transform .5s var(--v-spring)}
.vc-hint::before{content:"";position:absolute;inset:-12px;border-radius:50%}
.vc-hint:active{transform:scale(.88);transition-duration:.08s}
.vc-hint:focus-visible{outline:2px solid var(--v-gold);outline-offset:3px}
.vc-hint[data-open=true]{border-color:currentColor;background:color-mix(in srgb,currentColor 12%,transparent);box-shadow:0 0 0 3px rgba(255,212,94,.6)}
.vc-tag{position:absolute;z-index:30;left:50%;top:calc(100% + 9px);width:max-content;max-width:min(200px,70vw);margin-left:var(--dx,0px);translate:-50% 0;transform-origin:calc(50% - var(--dx,0px)) -9px;filter:drop-shadow(0 1px 1px rgba(60,40,20,.28)) drop-shadow(0 8px 12px rgba(20,27,77,.24));display:none;cursor:default;text-align:left;white-space:normal}
.vc-hint[data-open=true] .vc-tag{display:block;animation:vcTagSway 4.4s ease-in-out infinite 1.5s}
.vc-tag::before{content:"";position:absolute;z-index:1;left:calc(50% - var(--dx,0px));top:-10px;width:1.5px;height:19px;margin-left:-.75px;background:#C9921E;border-radius:1px}
.vc-tg{position:relative;display:block;padding:20px 12px 10px;background:#FFF8EC;color:#4A3B2A;font:500 13px/1.38 Inter,system-ui,sans-serif;letter-spacing:0;border-radius:3px 3px 9px 9px;clip-path:polygon(11px 0,calc(100% - 11px) 0,100% 11px,100% 100%,0 100%,0 11px);-webkit-mask:radial-gradient(circle at calc(50% - var(--dx,0px)) 9px,transparent 2.3px,#000 2.9px);mask:radial-gradient(circle at calc(50% - var(--dx,0px)) 9px,transparent 2.3px,#000 2.9px)}
.vc-tg::before{content:"";position:absolute;left:calc(50% - var(--dx,0px));top:9px;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;box-shadow:inset 0 0 0 1.8px #D9A12C}
.vc-hint[data-up] .vc-tag{top:auto;bottom:calc(100% + 9px);transform-origin:calc(50% - var(--dx,0px)) calc(100% + 9px);animation:none}
.vc-hint[data-up] .vc-tag::before{top:auto;bottom:-10px}
.vc-hint[data-up] .vc-tg{padding:10px 12px 20px;border-radius:9px 9px 3px 3px;clip-path:polygon(0 0,100% 0,100% calc(100% - 11px),calc(100% - 11px) 100%,11px 100%,0 calc(100% - 11px));-webkit-mask:radial-gradient(circle at calc(50% - var(--dx,0px)) calc(100% - 9px),transparent 2.3px,#000 2.9px);mask:radial-gradient(circle at calc(50% - var(--dx,0px)) calc(100% - 9px),transparent 2.3px,#000 2.9px)}
.vc-hint[data-up] .vc-tg::before{top:auto;bottom:9px;margin:0 0 -5px -5px}
@keyframes vcTagSway{0%,100%{rotate:0deg}25%{rotate:1.2deg}75%{rotate:-1.2deg}}
.vm-off .vc-tag{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.vc-hint[data-open=true] .vc-tag{animation:none}}
.vc-notify{position:relative;display:inline-grid;place-items:center;width:44px;height:44px;flex:none;padding:0;margin:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .3s}
.vc-notify:hover{background:color-mix(in srgb,currentColor 8%,transparent)}
.vc-notify:focus-visible{outline:2px solid var(--v-gold);outline-offset:1px}
.vc-notify .vc-bb{width:26px;height:26px;overflow:visible;transform-origin:50% 12%;transition:transform .5s var(--v-spring)}
.vc-notify:active .vc-bb{transform:scale(.9);transition-duration:.08s}
.vc-notify[data-count]:not([data-count="0"]) .vc-bb{animation:vcBellNudge 6.5s ease-in-out infinite 2s}
@keyframes vcBellNudge{0%,86%,100%{rotate:0deg}89%{rotate:9deg}92%{rotate:-7deg}95%{rotate:4deg}98%{rotate:-2deg}}
.vc-notify .vc-bcl{transform-box:view-box;transform-origin:13px 6px}
.vc-notify .vc-bw{position:absolute;left:50%;top:50%;width:44px;height:44px;margin:-22px;overflow:visible;pointer-events:none}
.vc-notify .vc-bw path{fill:none;stroke:#E0A21A;stroke-width:1.8;stroke-linecap:round;opacity:0}
.vc-bn{position:absolute;right:3px;top:3px;min-width:18px;height:18px;padding:0 4.5px;box-sizing:border-box;border-radius:9px;display:grid;place-items:center;font:700 11px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#fff;background:radial-gradient(circle at 34% 28%,#FF8A7E 0 12%,rgba(255,138,126,0) 40%),#D4222E;box-shadow:0 0 0 2px var(--vc-ring,#fff),0 2px 4px rgba(120,10,10,.35);transform-origin:50% 60%;isolation:isolate;transition:transform .5s var(--v-spring),opacity .25s}
.vc-bn::before,.vc-bn::after{content:"";position:absolute;z-index:-1;top:-4px;width:9px;height:6px;background:#17805A;border-radius:80% 10% 80% 10%}
.vc-bn::before{right:50%;rotate:-28deg;border-radius:10% 80% 10% 80%}.vc-bn::after{left:50%;rotate:28deg}
.vc-notify[data-count="0"] .vc-bn{transform:translateY(10px) rotate(40deg) scale(.4);opacity:0;transition:transform .45s cubic-bezier(.5,0,.9,.5),opacity .3s .15s}
.vm-off .vc-bb{animation-play-state:paused!important}
@media (prefers-reduced-motion:reduce){.vc-notify .vc-bb{animation:none!important}}
.vc-pager{position:relative;display:inline-flex;color:inherit}
.vc-dt{width:24px;height:44px;padding:0;margin:0;border:0;background:none;color:inherit;cursor:pointer;display:grid;place-items:center;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.vc-dt i{width:7px;height:7px;border-radius:50%;background:currentColor;opacity:.38;transition:opacity .3s,transform .5s var(--v-spring)}
.vc-dt:hover i{opacity:.55;transform:scale(1.2)}.vc-dt[aria-current=true] i{opacity:0;transform:scale(.4)}
.vc-dt:focus-visible{outline:none}.vc-dt:focus-visible i{outline:2px solid var(--v-gold);outline-offset:4px;opacity:.55}
.vc-pager:focus-within .vc-dt[aria-current=true]:focus-visible~.vc-ds{filter:drop-shadow(0 0 0 #000) drop-shadow(0 0 3px var(--v-gold))}
.vc-ds{position:absolute;left:calc(12px + var(--i,0)*24px);top:50%;width:16px;height:16px;margin:-8px;pointer-events:none;overflow:visible;filter:drop-shadow(0 1px 1.5px rgba(120,70,0,.4))}
.vc-ds path{transform-box:fill-box;transform-origin:50% 50%;animation:vcBarTw 2.8s ease-in-out infinite}
.vm-off .vc-ds path{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.vc-ds path{animation:none}}
.vc-swatch{position:relative;display:inline-flex;gap:4px;padding-top:9px;color:#8A7A5A}
.vc-swatch .vc-gar{position:absolute;left:-8px;top:0;width:calc(100% + 16px);height:16px;overflow:visible;pointer-events:none}
.vc-sw{border:0;background:none;padding:0;margin:0;width:38px;height:62px;cursor:pointer;display:grid;justify-items:center;align-content:start;transform-origin:50% 0;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.vc-sw::before{content:"";width:1.5px;height:8px;background:currentColor;transition:height .6s var(--v-spring)}
.vc-sw i{width:9px;height:5px;border-radius:2px 2px 1px 1px;background:linear-gradient(#FFE08A,#D9A12C)}
.vc-sw b{width:28px;height:28px;margin-top:-1px;border-radius:50%;background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.85) 0 7%,rgba(255,255,255,0) 27%),radial-gradient(circle at 60% 70%,rgba(0,0,0,0) 40%,rgba(0,0,0,.2)),var(--c);box-shadow:0 2px 4px rgba(0,0,0,.2);transition:transform .6s var(--v-spring),box-shadow .3s}
.vc-sw:hover b{transform:scale(1.06)}.vc-sw:active b{transform:scale(.92);transition-duration:.08s}
.vc-sw[aria-checked=true]::before{height:17px}
.vc-sw[aria-checked=true] b{box-shadow:0 0 0 2.5px var(--vc-ring,#fff),0 0 0 4.5px var(--v-gold),0 4px 10px rgba(0,0,0,.22);transform:scale(1.08)}
.vc-sw[aria-checked=true]{animation:vcSwSway 3.8s ease-in-out infinite}
@keyframes vcSwSway{0%,100%{rotate:-3.5deg}50%{rotate:3.5deg}}
.vc-sw:focus-visible{outline:none}.vc-sw:focus-visible b{outline:2px solid var(--v-gold);outline-offset:5px}
.vm-off .vc-sw,.vm-off.vc-swatch .vc-sw{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.vc-sw[aria-checked=true]{animation:none}}
.vc-date{width:238px;max-width:100%;font:500 13px/1 Inter,system-ui,sans-serif;position:relative}
.vc-dh{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.vc-dm{font:600 15px/1 'Inter Tight',Inter,system-ui,sans-serif}
.vc-dn{border:0;padding:0;width:30px;height:30px;border-radius:9px;display:grid;place-items:center;color:inherit;background:var(--vc-off,#F0F1F6);cursor:pointer;transition:transform .5s var(--v-spring)}
.vc-dn:active{transform:scale(.86);transition-duration:.08s}
.vc-dw,.vc-dg{display:grid;grid-template-columns:repeat(7,1fr);justify-items:center}
.vc-dw span{height:20px;font-size:11px;color:var(--vc-mute,#6B6E80)}
.vc-d{border:0;padding:0;position:relative;width:30px;height:30px;margin:2px 0;border-radius:7px;perspective:140px;cursor:pointer;color:inherit;font:inherit;background:none}
.vc-d::before{content:attr(data-d);position:absolute;inset:0;border-radius:7px;display:grid;place-items:center;background:radial-gradient(circle at 50% 40%,#2B3FB0,#141B4D);color:#FFD45E;font-weight:700;opacity:0;transition:opacity .15s .22s}
.vc-d::after{content:"";position:absolute;right:-3px;top:-4px;width:11px;height:11px;background:#FFD45E;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);transform:scale(0) rotate(-90deg);transition:transform .25s}
.vc-dr{position:absolute;inset:0;z-index:1;display:grid;place-items:center;border-radius:7px;transform-origin:0 50%;transition:transform .55s var(--v-out),background .3s,color .3s,box-shadow .3s}
.vc-d:hover .vc-dr{background:var(--vc-off,#F0F1F6)}
.vc-d[aria-pressed=true]::before{opacity:1;transition:opacity .1s}
.vc-d[aria-pressed=true]::after{transform:none;transition:transform .6s var(--v-spring) .28s}
.vc-d[aria-pressed=true] .vc-dr{transform:rotateY(-78deg);background:#D92F27;color:transparent;box-shadow:inset -3px 0 0 rgba(0,0,0,.22)}
.vc-d:focus-visible,.vc-dn:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}
[data-vc-level=low] .vc-d::before,[data-vc-level=low] .vc-d::after{display:none}
[data-vc-level=low] .vc-d[aria-pressed=true] .vc-dr{transform:none;background:#167A52;color:#fff;box-shadow:none}
[data-vc-level=high] .vc-d[aria-pressed=true] .vc-dr{background:repeating-linear-gradient(135deg,#D92F27 0 5px,#fff 5px 8px)}
.vc-load{display:inline-block;width:var(--s,28px);height:var(--s,28px);color:var(--vc-ink,#141B4D)}
.vc-load svg{display:block;width:100%;height:100%;overflow:visible;animation:vcTurn 3.6s linear infinite,vcFade 3.6s linear infinite}
.vc-load path{stroke:currentColor;stroke-width:1.8;stroke-linecap:round;fill:none;stroke-dasharray:1;stroke-dashoffset:1;animation:vcArm 3.6s var(--v-out) infinite;animation-delay:calc(var(--i)*.06s)}
@keyframes vcArm{0%{stroke-dashoffset:1}30%,86%{stroke-dashoffset:0}87%,100%{stroke-dashoffset:1}}
@keyframes vcFade{0%{opacity:0}5%,74%{opacity:1}85%,100%{opacity:0}}
@keyframes vcTurn{to{transform:rotate(60deg)}}

/* ---------- passcode: every digit lights a window ---------- */
.vc-pin{position:relative;display:inline-flex;gap:8px;border-radius:14px}
.vc-pin input{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;padding:0;margin:0;font-size:16px;cursor:pointer;z-index:2}
.vc-pin i{position:relative;width:44px;height:52px;border-radius:12px;background:var(--vc-off,#F0F1F6);box-shadow:inset 0 0 0 1px rgba(20,27,77,.06);transition:background .45s var(--v-out),box-shadow .6s var(--v-out),transform .5s var(--v-spring)}
.vc-pin i::before{content:"";position:absolute;inset:7px;border-radius:6px;opacity:.5;background:linear-gradient(rgba(20,27,77,.13),rgba(20,27,77,.13)) 50% 0/1.5px 100% no-repeat,linear-gradient(rgba(20,27,77,.13),rgba(20,27,77,.13)) 0 46%/100% 1.5px no-repeat;transition:opacity .4s}
.vc-pin i::after{content:"";position:absolute;inset:-9px;border-radius:20px;background:radial-gradient(closest-side,rgba(255,196,84,.5),rgba(255,196,84,0));opacity:0;transition:opacity .7s var(--v-out) .08s;pointer-events:none}
.vc-pin i.f{background:linear-gradient(#FFF0BF,#FFD45E 60%,#FFC23D);box-shadow:inset 0 0 0 1px rgba(214,140,20,.35),0 5px 14px -5px rgba(255,176,58,.9);transform:translateY(-1px)}
.vc-pin i.f::before{opacity:1;background:linear-gradient(rgba(140,84,10,.4),rgba(140,84,10,.4)) 50% 0/1.5px 100% no-repeat,linear-gradient(rgba(140,84,10,.4),rgba(140,84,10,.4)) 0 46%/100% 1.5px no-repeat}
.vc-pin i.f::after{opacity:1}
.vc-pin i.c{box-shadow:inset 0 0 0 2px var(--v-gold),0 0 0 4px rgba(255,212,94,.22)}
.vc-pin.ok i.f::after{animation:vmBreathe 3.1s ease-in-out infinite;animation-delay:calc(var(--i)*-.7s);--lo:.45}

/* ---------- dial: a bauble you turn, its cap is the pointer, the lights follow ---------- */
.vc-dial{--c:#E2382F;position:relative;display:inline-block;width:108px;height:108px;border-radius:50%;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;outline:0;-webkit-tap-highlight-color:transparent}
.vc-dial:active{cursor:grabbing}
.vc-dial svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}
.vc-dial .vc-tk{fill:var(--vc-line,#D6D9E6);transform-box:fill-box;transform-origin:center;transition:fill .35s var(--v-out)}
.vc-dial .vc-tg{opacity:0;transition:opacity .5s var(--v-out)}
.vc-dial .on .vc-tk{fill:#FFD45E}
.vc-dial .on .vc-tg{opacity:1}
.vc-dial .vc-dk{position:absolute;inset:19px;border-radius:50%;transform:rotate(var(--r,0deg));transition:transform .5s var(--v-spring)}
.vc-dial.drag .vc-dk{transition-duration:.09s;transition-timing-function:linear}
.vc-dial .vc-dk::before{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 50%,color-mix(in oklab,var(--c) 88%,#fff),var(--c) 62%,color-mix(in oklab,var(--c) 72%,#000));box-shadow:0 8px 16px -6px color-mix(in oklab,var(--c) 60%,#000),0 1px 2px rgba(0,0,0,.25)}
.vc-dial .vc-cap{position:absolute;left:50%;top:-6px;width:15px;height:10px;margin-left:-7.5px;border-radius:3px 3px 2px 2px;background:linear-gradient(90deg,#B9862A,#FFE08A 40%,#F2B93B 60%,#A97320);box-shadow:0 1px 2px rgba(0,0,0,.3)}
.vc-dial .vc-cap::before{content:"";position:absolute;left:50%;top:-5px;width:7px;height:7px;margin-left:-3.5px;border-radius:50%;border:1.6px solid #D9A23A;box-sizing:border-box}
.vc-dial .vc-hl{position:absolute;inset:19px;border-radius:50%;background:radial-gradient(ellipse 34% 22% at 33% 26%,rgba(255,255,255,.85),rgba(255,255,255,0) 100%),radial-gradient(circle at 50% 120%,rgba(255,255,255,.22),rgba(255,255,255,0) 55%);pointer-events:none}
.vc-dial .vc-dv{position:absolute;inset:19px;display:grid;place-items:center;color:#fff;font:600 22px/1 Inter,system-ui,sans-serif;font-variant-numeric:tabular-nums;text-shadow:0 1px 2px rgba(0,0,0,.25);pointer-events:none}
.vc-dial:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}

/* ---------- slide to confirm: a star crosses the night and leaves its tail ---------- */
.vc-slide{--x:0px;--k:0;position:relative;display:block;height:52px;border-radius:26px;background:linear-gradient(90deg,var(--v-night0),var(--v-night1));user-select:none;-webkit-user-select:none;color:#fff;font:600 15px/52px Inter,system-ui,sans-serif;text-align:center;box-shadow:inset 0 1px 3px rgba(0,0,0,.35)}
.vc-slide .vc-sl{display:block;padding-left:40px;opacity:calc(1 - var(--k)*1.7);letter-spacing:.01em}
.vc-slide .vc-sl::after{content:"";position:absolute;inset:0;background:linear-gradient(100deg,rgba(11,18,64,0) 35%,rgba(160,180,255,.28) 50%,rgba(11,18,64,0) 65%) 0 0/300% 100%;animation:vcHint 4.3s ease-in-out infinite;pointer-events:none;border-radius:inherit}
@keyframes vcHint{0%,40%{background-position:130% 0}100%{background-position:-60% 0}}
.vc-slide .vc-tr{position:absolute;left:0;top:50%;height:30px;margin-top:-15px;width:100%;transform-origin:0 50%;transform:scaleX(var(--k));background:linear-gradient(90deg,rgba(255,212,94,0),rgba(255,212,94,.16) 45%,rgba(255,224,150,.75));border-radius:15px;filter:blur(3px);pointer-events:none}
.vc-slide .vc-sd{position:absolute;top:50%;width:3px;height:3px;margin:-1.5px;border-radius:50%;background:#fff;opacity:.28;transition:opacity .4s,transform .6s var(--v-spring),box-shadow .4s}
.vc-slide .vc-sd.on{opacity:1;transform:scale(1.5);box-shadow:0 0 6px 1px rgba(255,224,150,.9)}
.vc-slide .vc-th{position:absolute;left:4px;top:4px;width:44px;height:44px;border-radius:50%;border:0;padding:0;background:radial-gradient(circle at 35% 30%,#fff,#FFF6DA 60%,#FFE39A);box-shadow:0 0 0 calc(var(--k)*5px) rgba(255,212,94,.22),0 0 calc(10px + var(--k)*18px) rgba(255,200,90,calc(.35 + var(--k)*.5)),0 2px 5px rgba(0,0,0,.4);transform:translateX(var(--x));cursor:grab;touch-action:none;display:grid;place-items:center;transition:transform .6s var(--v-spring)}
.vc-slide.drag .vc-th{transition:none;cursor:grabbing}
.vc-slide .vc-th i{width:20px;height:20px;background:#E99A12;clip-path:${STAR};transform:rotate(calc(var(--k)*180deg)) scale(calc(1 + var(--k)*.25));transition:transform .5s var(--v-spring)}
.vc-slide .vc-th::after{content:"";position:absolute;inset:-6px}
.vc-slide .vc-th:focus-visible{outline:2px solid var(--v-gold);outline-offset:2px}
.vc-slide .vc-dn{position:absolute;inset:0;padding-right:44px;opacity:0;transform:translateY(8px);transition:opacity .4s .15s,transform .6s var(--v-spring) .15s;pointer-events:none}
.vc-slide.done .vc-dn{opacity:1;transform:none}
.vc-slide.done .vc-th{cursor:default}
.vc-slide.done .vc-sl{opacity:0}

/* ---------- pull to refresh: the pull rings a bell ---------- */
.vc-pull{--p:0px;position:relative;overflow:hidden;touch-action:pan-x}
.vc-pull:has(.vc-grip){touch-action:auto}
.vc-pull .vc-grip{touch-action:none;cursor:grab}
.vc-pull .vc-pb{transform:translateY(var(--p));transition:transform .7s var(--v-spring)}
.vc-pull.drag .vc-pb,.vc-pull.drag .vc-rope{transition:none}
.vc-pull .vc-rope{position:absolute;left:50%;top:-46px;width:24px;margin-left:-12px;height:46px;transform:translateY(calc(var(--p)*.92));transition:transform .7s var(--v-spring);pointer-events:none;z-index:2}
.vc-pull .vc-rope::before{content:"";position:absolute;left:50%;bottom:26px;width:1.5px;margin-left:-.75px;height:90px;background:var(--vc-line,#C9A24B)}
.vc-pull .vc-rope svg{position:absolute;left:0;bottom:0;overflow:visible;transform-origin:50% 8%;transition:filter .3s}
.vc-pull.rdy .vc-rope svg{filter:drop-shadow(0 0 6px rgba(255,200,90,.9))}
.vc-pull .vc-clap{transform-box:fill-box;transform-origin:50% -220%}
.vc-pull .vc-bead{position:absolute;left:50%;top:0;width:1.5px;height:7px;margin-left:-.75px;background:var(--vc-line,#C9A24B);transform-origin:50% 0;z-index:2;pointer-events:none;transition:opacity .2s}
.vc-pull .vc-bead::after{content:"";position:absolute;left:50%;top:6px;width:6px;height:6px;margin-left:-3px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#FFF0BF,#F2B93B 60%,#B9862A)}
.vc-pull.drag .vc-bead,.vc-pull.busy .vc-bead{opacity:0}

/* ---------- festivity levels: Craft.level(card, 'low' | 'medium' | 'high') ---------- */
/* Write a widget's colours with these variables and the levels can restyle it without touching its layout. */
.vf-low{--vf-accent:#D42F27;--vf-accent2:#167A52;--vf-gold:#F2A41E}
.vf-low.vf-dark{--vf-accent:#FF5A4F;--vf-accent2:#3CCB8F;--vf-gold:#FFD45E}
.vf-high{isolation:isolate;--vf-accent:#FFD45E;--vf-accent2:#fff;--vf-gold:#FFD45E}
.vf-high[data-vf=red]{background:repeating-linear-gradient(135deg,rgba(255,255,255,.07) 0 7px,rgba(255,255,255,0) 7px 9px,rgba(60,0,8,.1) 9px 16px,rgba(255,255,255,0) 16px 18px),#B41A26!important;color:#fff;--vf-bg:#B41A26;--vf-ink:#fff;--vf-mute:rgba(255,255,255,.9);--vf-track:rgba(60,0,8,.3);--vc-off:rgba(60,0,8,.3);--vc-mute:rgba(255,255,255,.76);box-shadow:0 10px 26px -8px rgba(160,16,30,.55),inset 0 0 0 1px rgba(255,212,94,.38),inset 0 0 0 4px rgba(120,8,20,.25)!important}
.vf-high[data-vf=green]{background:repeating-linear-gradient(0deg,rgba(0,22,12,.2) 0 15px,rgba(0,0,0,0) 15px 44px),repeating-linear-gradient(90deg,rgba(0,22,12,.2) 0 15px,rgba(0,0,0,0) 15px 44px),repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 29px,rgba(255,212,94,.2) 29px 30px,rgba(0,0,0,0) 30px 44px),repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 29px,rgba(255,212,94,.2) 29px 30px,rgba(0,0,0,0) 30px 44px),repeating-linear-gradient(0deg,rgba(0,0,0,0) 0 6.5px,rgba(226,56,47,.3) 6.5px 8.5px,rgba(0,0,0,0) 8.5px 44px),repeating-linear-gradient(90deg,rgba(0,0,0,0) 0 6.5px,rgba(226,56,47,.3) 6.5px 8.5px,rgba(0,0,0,0) 8.5px 44px),#165C3D!important;color:#fff;--vf-bg:#145236;--vf-ink:#fff;--vf-mute:rgba(255,255,255,.86);--vf-track:rgba(0,30,18,.34);--vc-off:rgba(0,30,18,.34);--vc-mute:rgba(255,255,255,.74);box-shadow:0 10px 26px -8px rgba(12,70,45,.55)!important}
.vf-high[data-vf=snow]{background:radial-gradient(95% 44% at 20% 113%,#DFE8FF 99%,rgba(223,232,255,0) 100%),radial-gradient(85% 36% at 88% 114%,#EAF0FF 99%,rgba(234,240,255,0) 100%),radial-gradient(circle,rgba(70,100,210,.13) 1px,rgba(70,100,210,0) 1.7px) 0 0/22px 22px,radial-gradient(circle,rgba(70,100,210,.09) .8px,rgba(70,100,210,0) 1.4px) 11px 11px/22px 22px,#fff!important;color:var(--vf-ink);--vf-bg:#fff;--vf-ink:#7A0F1A;--vf-mute:#476356;--vf-track:#E1E9F6;--vf-accent:#C41E2A;--vf-accent2:#17805A;box-shadow:0 10px 26px -10px rgba(160,16,30,.35)!important}
.vf-frame{position:absolute;inset:0;z-index:-1;border-radius:inherit;background:repeating-linear-gradient(135deg,#D92B32 0 8px,#fff 8px 13px,#1F8A5B 13px 15px,#fff 15px 20px);pointer-events:none}
.vf-frame::after{content:"";position:absolute;inset:5px;border-radius:21px;background:radial-gradient(95% 44% at 20% 113%,#DFE8FF 99%,rgba(223,232,255,0) 100%),radial-gradient(85% 36% at 88% 114%,#EAF0FF 99%,rgba(234,240,255,0) 100%),radial-gradient(circle,rgba(70,100,210,.13) 1px,rgba(70,100,210,0) 1.7px) 0 0/22px 22px,radial-gradient(circle,rgba(70,100,210,.09) .8px,rgba(70,100,210,0) 1.4px) 11px 11px/22px 22px,#fff;box-shadow:0 0 0 1px rgba(160,16,30,.12)}
.vf-sheen{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:6;overflow:hidden}
.vf-sheen::before{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:42%;background:linear-gradient(100deg,rgba(255,255,255,0),var(--vf-sh,rgba(255,255,255,.075)) 50%,rgba(255,255,255,0));transform:translateX(-130%) skewX(-8deg);animation:vfSheen 9.7s var(--v-out) infinite;animation-delay:var(--dl,-2s)}
@keyframes vfSheen{0%,64%{transform:translateX(-130%) skewX(-8deg)}100%{transform:translateX(340%) skewX(-8deg)}}
.vf-light{--vf-sh:rgba(255,208,110,.15)}
.vf-snow{position:absolute;inset:0;overflow:hidden;border-radius:inherit;pointer-events:none}
.vf-light .flk{background:radial-gradient(circle,#AFC0F2 28%,rgba(175,192,242,.5) 52%,rgba(175,192,242,0) 72%)}
.vf-out{position:absolute;pointer-events:none;z-index:3}
.vf-out .vf-cap{position:absolute;left:18px;top:-12px;line-height:0;transform-origin:50% 100%}
.vf-out .vf-spr{position:absolute;right:-31px;top:-27px;line-height:0;transform:rotate(18deg);transform-origin:30% 80%}
.vf-out .vf-spr>span{display:block;transform-origin:30% 80%}
.vm-off .vf-sheen::before{animation-play-state:paused}

/* controls follow the level of any ancestor that carries data-vc-level */
[data-vc-level=low] .vc-switch .vc-sky{background:linear-gradient(#27AE78,#1F9D6B)}
[data-vc-level=low] .vc-switch .vc-sky i,[data-vc-level=low] .vc-switch .vc-sky::after,[data-vc-level=low] .vc-btn .vc-cap{display:none}
[data-vc-level=high] .vc-switch .vc-sky{background:repeating-linear-gradient(135deg,#D92B32 0 6px,#fff 6px 10px,#D92B32 10px 16px,#1F8A5B 16px 18px)}
[data-vc-level=high] .vc-switch .vc-sky i{display:none}
[data-vc-level=high] .vc-btn .vc-cap{transform:scaleY(1.4)}
[data-vc-level=high] .vc-btn:active .vc-cap{transform:scaleY(.8) translateY(1px)}
[data-vc-level=high] .vc-btn:not(.quiet) .vc-sheen{background:repeating-linear-gradient(135deg,rgba(255,255,255,.14) 0 9px,rgba(255,255,255,0) 9px 18px)}
[data-vc-level=high] .vc-range .vc-fl{background:repeating-linear-gradient(135deg,#D92B32 0 5px,#fff 5px 9px)}
.vf-high[data-vf=red] .vc-btn:not(.quiet){--c:#17603F}
.vf-high[data-vf=green] .vc-btn:not(.quiet){--c:#D4222E}
.vf-high.vf-dark .vc-btn.quiet{--c:#fff!important}
.vf-high.vf-dark .vc-load{color:#fff}

@media (prefers-reduced-motion:reduce){
  .vm-sway,.vm-bob,.vm-breathe,.vm-hop,.vm-shiver,.vm-chase,.vm-smoke,.vm-ember,.vm-glint,.vc-btn .vc-sheen::before,.vc-switch .vc-sky i,.vc-switch .vc-glow,.vc-round::before,.vc-seg .vc-pill::after,.vc-like .vc-hg{animation:none!important}
  .vm-smoke,.vm-ember,.vm-glint,.smk{display:none}
  .vc-field .vc-dots,.vc-load svg,.vc-chip::before,.vc-tabs .vc-bulb{animation:none!important}
  .vc-load path{animation:none;stroke-dashoffset:0}.vc-load svg{opacity:1}
  .vc-slide .vc-sl::after,.vc-pin.ok i.f::after{animation:none!important}
  .vf-sheen{display:none}
  [class^="vc-"],[class*=" vc-"],[class^="vc-"] *,[class*=" vc-"] *{transition-duration:.01s!important;transition-delay:0s!important}
}`;

  /* ---------- particles ---------- */
  function host(el) { if (root.getComputedStyle(el).position === 'static') el.style.position = 'relative'; return el; }
  function part(h, cls, x, y, s, extra) {
    const e = D.createElement('i'); e.className = 'vp ' + cls;
    e.style.cssText = `width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;margin:${(-s / 2).toFixed(1)}px;left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;${extra || ''}`;
    h.appendChild(e); return e;
  }
  /* Small stars thrown from a point. They leave fast, slow, then drift down and go out. */
  function sparks(h, x, y, o = {}) {
    if (RM()) return; host(h);
    const n = o.n || 6, cols = o.colors || GOLD, sp = o.spread ?? 22, a0 = o.from ?? 0, a1 = o.to ?? Math.PI * 2, fall = o.fall ?? 7;
    for (let i = 0; i < n; i++) {
      const a = a0 + (a1 - a0) * ((i + rnd(.2, .8)) / n), r = sp * rnd(.6, 1.1), s = rnd(o.min || 3.5, o.max || 6.5);
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r, e = part(h, 'vp-star', x, y, s, `--pc:${cols[i % cols.length]}`);
      e.animate([{ transform: 'translate(0,0) scale(.2) rotate(0)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${dx.toFixed(1)}px,${dy.toFixed(1)}px) scale(1) rotate(70deg)`, opacity: 1, offset: .5 }, { transform: `translate(${(dx * 1.12).toFixed(1)}px,${(dy + fall).toFixed(1)}px) scale(.1) rotate(130deg)`, opacity: 0 }],
        { duration: rnd(650, 950) * (o.slow || 1), delay: (o.delay || 0) + rnd(0, 70), easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  /* Snow knocked loose along a width. It hangs for a beat, then falls with weight. */
  function flakes(h, x, y, o = {}) {
    if (RM()) return; host(h);
    const n = o.n || 5, w = o.w || 0, drop = o.drop || 34;
    for (let i = 0; i < n; i++) {
      const s = rnd(2.4, 4.6), px = x + (w ? rnd(0, w) : rnd(-3, 3)), dx = rnd(-6, 6) + (o.wind || 0), e = part(h, 'vp-flake', px, y, s);
      e.animate([{ transform: 'translate(0,0)', opacity: 0 }, { transform: `translate(${(dx * .2).toFixed(1)}px,-2px)`, opacity: .95, offset: .14 }, { transform: `translate(${dx.toFixed(1)}px,${(drop * rnd(.75, 1.15)).toFixed(1)}px)`, opacity: 0 }],
        { duration: rnd(700, 1150), delay: (o.delay || 0) + rnd(0, 120), easing: 'cubic-bezier(.45,0,.85,.6)', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  /* A ring of light opening from a point. */
  function ring(h, x, y, o = {}) {
    if (RM()) return; host(h);
    const r = o.r || 22, e = part(h, 'vp-ring', x, y, r * 2, `--pc:${o.color || '#FFD45E'}`);
    e.animate([{ transform: 'scale(.25)', opacity: 0 }, { opacity: o.op ?? .9, offset: .2 }, { transform: 'scale(1)', opacity: 0 }], { duration: o.dur || 750, delay: o.delay || 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'both' }).onfinish = () => e.remove();
  }
  /* A few chimney puffs from a point. */
  function puff(h, x, y, o = {}) {
    if (RM()) return; host(h);
    for (let i = 0; i < (o.n || 3); i++) {
      const s = rnd(5, 8), e = part(h, 'vp-flake', x, y, s);
      e.animate([{ transform: 'translate(0,0) scale(.5)', opacity: 0 }, { opacity: .7, offset: .2 }, { transform: `translate(${rnd(3, 9).toFixed(1)}px,${(-rnd(14, 22)).toFixed(1)}px) scale(1.9)`, opacity: 0 }], { duration: rnd(1500, 2100), delay: (o.delay || 0) + i * 260, easing: 'ease-out', fill: 'both' }).onfinish = () => e.remove();
    }
  }
  /* A pendulum that settles. Works on anything with a pivot set by transform-origin. */
  function swing(el, deg = 10, o = {}) {
    if (RM() || !el) return;
    const k = [], n = o.swings || 5, sign = o.dir || 1;
    for (let i = 0; i <= n; i++) k.push({ transform: `rotate(${(i === n ? 0 : sign * deg * Math.pow(-.58, i)).toFixed(2)}deg)`, offset: i ? i / n : 0, easing: 'ease-in-out' });
    k.unshift({ transform: 'rotate(0deg)', offset: 0 }); k[1].offset = .12;
    return el.animate(k, { duration: o.dur || 1500, delay: o.delay || 0 });
  }
  /* A ripple of light or lift through a row of elements. */
  function wave(els, o = {}) {
    if (RM()) return;
    const kf = o.keyframes || [{ opacity: 1, transform: 'scale(1)' }, { opacity: 1, transform: `scale(${o.scale || 1.5})`, offset: .3 }, { opacity: 1, transform: 'scale(1)' }];
    [...els].forEach((e, i) => e.animate(kf, { duration: o.dur || 520, delay: (o.delay || 0) + i * (o.gap || 60), easing: 'cubic-bezier(.22,1,.36,1)' }));
  }
  /* A number that rolls to its next value. dir 1 rolls up, -1 rolls down. */
  function roll(el, text, dir = 1) {
    text = String(text);
    if (el.dataset.t === text) return; el.dataset.t = text;
    const old = el.querySelector('span:last-child'), nu = D.createElement('span'); nu.textContent = text;
    el.classList.add('vc-roll'); el.appendChild(nu);
    if (!old || RM()) { if (old) old.remove(); return; }
    old.setAttribute('aria-hidden', 'true');
    const d = 420, e = SOFT;
    old.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(${-dir * 70}%)`, opacity: 0 }], { duration: d * .7, easing: 'ease-in', fill: 'both' }).onfinish = () => old.remove();
    nu.animate([{ transform: `translateY(${dir * 70}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: d, easing: e, fill: 'both' });
  }
  /* The CSS zoom in effect on an element. Chromium reports it; elsewhere it is the product of zoom up the tree. */
  const zf = el => { if (el.currentCSSZoom) return el.currentCSSZoom; let z = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const v = parseFloat(root.getComputedStyle(n).zoom); if (v && v !== 1) z *= v; } return z; };
  const centre = (el, h) => { const a = el.getBoundingClientRect(), b = h.getBoundingClientRect(), z = zf(h); return [(a.left - b.left + a.width / 2) / z, (a.top - b.top + a.height / 2) / z, a.width / z, a.height / z]; };
  const emit = (el, value) => el.dispatchEvent(new CustomEvent('vc', { bubbles: true, detail: { value } }));

  /* ---------- controls ---------- */
  const W = {
    switch(el) {
      el.innerHTML = '<span class="vc-sky"><i></i><i></i><i></i></span><span class="vc-knob"><span class="vc-glow"></span><span class="vc-face"></span></span>';
      el.addEventListener('click', () => {
        const on = el.getAttribute('aria-checked') !== 'true'; el.setAttribute('aria-checked', on);
        if (on) { ring(el, 35.5, 15.5, { r: 24, delay: 260, dur: 800 }); sparks(el, 35.5, 15.5, { n: 5, spread: 24, delay: 300, from: -Math.PI * .95, to: -Math.PI * .05, max: 5.5 }); }
        else flakes(el, 15.5, 22, { n: 3, drop: 20, delay: 240 });
        emit(el, on);
      });
    },
    btn(el) {
      const lb = el.querySelector('.vc-lb') || (() => { const s = D.createElement('span'); s.className = 'vc-lb'; s.append(...el.childNodes); el.append(s); return s; })();
      el.insertAdjacentHTML('beforeend', '<span class="vc-wait" aria-hidden="true"><i style="--i:0;--bc:#FFE9A8"></i><i style="--i:1;--bc:#FFC2D8"></i><i style="--i:2;--bc:#B8ECFF"></i></span><span class="vc-ok" aria-hidden="true"><svg width="17" height="14" viewBox="0 0 17 14"><path d="M2 7.5l4.5 4.5L15 2.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span></span></span><span class="vc-sheen"></span><span class="vc-cap"></span>');
      const cap = el.querySelector('.vc-cap'), ok = el.querySelector('.vc-ok span'); ok.textContent = el.dataset.done || 'Sent';
      const quiet = el.classList.contains('quiet') || el.dataset.cap === 'none';
      const dress = () => { const w = el.offsetWidth; if (!w || quiet || !V) return; const r = parseFloat(root.getComputedStyle(el).borderRadius) || 14, cw = Math.max(20, w - r * .9); cap.style.left = (w - cw) / 2 + 'px'; cap.innerHTML = V.snowcap(Math.round(cw), 10, (el.textContent.length * 7) % 40 + 3, { shade: 'rgba(20,27,77,.3)' }); };
      dress(); if (root.ResizeObserver) new ResizeObserver(dress).observe(el);
      el.addEventListener('pointerdown', () => { if (!quiet) flakes(el, 8, 0, { w: el.offsetWidth - 16, n: 6, drop: el.offsetHeight + 8 }); });
      el.addEventListener('click', () => {
        if (!el.dataset.flow) { emit(el, true); return; }
        el.dataset.state = 'busy';
        setTimeout(() => {
          el.dataset.state = 'done'; const w = el.offsetWidth, h = el.offsetHeight;
          sparks(el, w / 2, h / 2, { n: 10, spread: Math.max(34, w * .42), colors: ['#FFD45E', '#FFFFFF', '#FFC2D8'], fall: 12 });
          ring(el, w / 2, h / 2, { r: w * .55, color: '#FFE9A8', op: .5, dur: 900 }); emit(el, true);
          setTimeout(() => { delete el.dataset.state; }, +el.dataset.hold || 2000);
        }, +el.dataset.wait || 1100);
      });
    },
    round(el) {
      const a = el.dataset.a || 'M7.5 4.5l11 6.5-11 6.5z', b = el.dataset.b || 'M6 4.5h3.6v13H6zM12.4 4.5H16v13h-3.6z';
      el.innerHTML = `<span class="vc-hl"></span><svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path class="vc-i a" d="${a}" fill="currentColor"/><path class="vc-i b" d="${b}" fill="currentColor"/></svg>`;
      if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => {
        const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on);
        const w = el.offsetWidth; swing(el, on ? 9 : 5, { dur: on ? 1400 : 900 });
        if (on) ring(el, w / 2, w / 2, { r: w * .95, dur: 900, op: .7 });
        emit(el, on);
      });
    },
    step(el) {
      const min = +el.dataset.min || 0, max = +(el.dataset.max ?? 10), unit = el.dataset.unit || ''; let v = +(el.dataset.value ?? min);
      const ext = el.dataset.target ? D.querySelector(el.dataset.target) : null;
      el.setAttribute('role', 'group');
      el.innerHTML = `<button class="dn" aria-label="Lower"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>${ext ? '' : '<span class="vc-val" aria-live="polite"></span>'}<button class="up" aria-label="Raise"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7h9M7 2.5v9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`;
      const [dn, up] = el.querySelectorAll('button'), out = ext || el.querySelector('.vc-val');
      const set = (n, dir) => { v = Math.max(min, Math.min(max, n)); el.dataset.value = v; roll(out, v + unit, dir); dn.disabled = v <= min; up.disabled = v >= max; };
      const go = (b, dir) => {
        if (b.disabled) return; const [x, y] = centre(b, el);
        if (dir > 0) sparks(el, x, y - 12, { n: 5, colors: WARM, spread: 20, from: -Math.PI * .85, to: -Math.PI * .15, fall: -9, min: 4, max: 6.5 });
        else flakes(el, x, y + 10, { n: 3, drop: 22 });
        set(v + dir, dir); emit(el, v);
      };
      /* press and hold repeats, slowly at first */
      for (const [b, dir] of [[dn, -1], [up, 1]]) {
        let t1, t2; const stop = () => { clearTimeout(t1); clearInterval(t2); };
        b.addEventListener('pointerdown', () => { t1 = setTimeout(() => { t2 = setInterval(() => go(b, dir), 130); }, 480); });
        for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
        b.addEventListener('click', () => go(b, dir));
      }
      set(v, 0); el.vcSet = n => set(n, n > v ? 1 : -1);
    },
    check(el) {
      el.insertAdjacentHTML('afterbegin', '<svg class="vc-orn" viewBox="0 0 22 26" aria-hidden="true"><path d="M11 .8a1.7 1.7 0 0 1 0 3.4" fill="none" stroke="#D9A94E" stroke-width="1" /><rect class="vc-capm" x="8.4" y="3" width="5.2" height="3.4" rx="1"/><circle class="vc-fill" cx="11" cy="15.5" r="9.2"/><circle class="vc-ring" cx="11" cy="15.5" r="9.2"/><ellipse class="vc-shine" cx="7.3" cy="11.4" rx="2.6" ry="1.5" transform="rotate(-32 7.3 11.4)"/><path class="vc-tick" d="M6.8 15.8l3 3 5.6-6.4"/></svg>');
      const orn = el.querySelector('.vc-orn');
      el.addEventListener('click', () => {
        const on = el.getAttribute('aria-checked') !== 'true'; el.setAttribute('aria-checked', on);
        if (on) { swing(orn, 16, { dur: 1300, swings: 5 }); const c = root.getComputedStyle(el).getPropertyValue('--c').trim() || '#E2382F'; sparks(el, 11, 12, { n: 4, spread: 15, colors: [c, '#FFD45E'], delay: 120, max: 5 }); }
        else swing(orn, 5, { dur: 700, swings: 3 });
        emit(el, on);
      });
    },
    range(el) {
      const min = +el.dataset.min || 0, max = +(el.dataset.max ?? 100), unit = el.dataset.unit ?? '%'; let v = +(el.dataset.value ?? 50), lastDust = 0, lastX = 0;
      el.innerHTML = '<span class="vc-trk"><span class="vc-fl"></span></span><span class="vc-tip"' + (el.dataset.tip ? '' : ' hidden') + '></span><span class="vc-th"><b></b></span>';
      el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
      const tip = el.querySelector('.vc-tip');
      const set = (n, user) => {
        const was = v; v = Math.max(min, Math.min(max, Math.round(n))); const k = (v - min) / (max - min);
        el.style.setProperty('--v', k.toFixed(3)); el.dataset.value = v; el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', v + unit); tip.textContent = v + unit;
        if (user && v !== was) {
          const w = el.offsetWidth, x = 14 + (w - 28) * k, now = performance.now();
          if (now - lastDust > 45 && Math.abs(x - lastX) > 3) { lastDust = now; sparks(el, x - Math.sign(x - lastX) * 10, 22 + rnd(-3, 3), { n: 1, spread: 7, fall: 16, slow: 1.3, min: 3, max: 4 + k * 3, colors: ['#FFD45E', '#FFE9A8'] }); lastX = x; }
          if (v === max && was < max) { ring(el, x, 22, { r: 26, dur: 800 }); sparks(el, x, 22, { n: 8, spread: 26 }); }
          emit(el, v);
        }
      };
      const at = e => { const r = el.getBoundingClientRect(), z = zf(el); return min + (e.clientX - r.left - 14 * z) / (r.width - 28 * z) * (max - min); };
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.classList.add('drag'); set(at(e), true); });
      el.addEventListener('pointermove', e => { if (el.hasPointerCapture(e.pointerId)) set(at(e), true); });
      for (const ev of ['pointerup', 'pointercancel']) el.addEventListener(ev, () => el.classList.remove('drag'));
      el.addEventListener('keydown', e => { const s = (max - min) / 20, d = { ArrowRight: s, ArrowUp: s, ArrowLeft: -s, ArrowDown: -s, PageUp: s * 4, PageDown: -s * 4 }[e.key]; if (d) { e.preventDefault(); set(v + d, true); } if (e.key === 'Home') set(min, true); if (e.key === 'End') set(max, true); });
      set(v, false); el.vcSet = n => set(n, false);
    },
    seg(el) {
      el.setAttribute('role', 'radiogroup');
      const bs = [...el.querySelectorAll('button')]; el.insertAdjacentHTML('afterbegin', '<span class="vc-pill"></span>');
      const pill = el.querySelector('.vc-pill'); let cur = Math.max(0, bs.findIndex(b => b.getAttribute('aria-checked') === 'true'));
      const place = () => { const b = bs[cur]; pill.style.setProperty('--x', b.offsetLeft + 'px'); pill.style.setProperty('--w', b.offsetWidth + 'px'); };
      const pickN = (i, user) => {
        const from = cur; cur = i; bs.forEach((b, j) => { b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', j === i); b.tabIndex = j === i ? 0 : -1; }); place();
        if (!user || from === i || RM()) return;
        /* the star leaves the old choice, arcs over, and lands on the new one */
        const [x0] = centre(bs[from], el), [x1] = centre(bs[i], el), top = 3, lift = Math.min(26, 10 + Math.abs(x1 - x0) * .16), s = part(host(el), 'vp-star', x0, top, 9, '--pc:#F2A41E'), N = 14, kf = [];
        for (let k = 0; k <= N; k++) { const t = k / N; kf.push({ transform: `translate(${((x1 - x0) * t).toFixed(1)}px,${(-lift * 4 * t * (1 - t)).toFixed(1)}px) rotate(${(t * 220).toFixed(0)}deg) scale(${(.6 + .6 * Math.sin(t * Math.PI)).toFixed(2)})`, opacity: t < .08 ? t / .08 : t > .9 ? (1 - t) / .1 : 1 }); }
        s.animate(kf, { duration: 520, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'both' }).onfinish = () => { s.remove(); sparks(el, x1, top + 2, { n: 3, spread: 9, max: 4, fall: 9, from: 0, to: Math.PI }); };
        emit(el, i);
      };
      bs.forEach((b, i) => { b.addEventListener('click', () => pickN(i, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + bs.length) % bs.length; bs[n].focus(); pickN(n, true); } }); });
      pill.style.transition = 'none'; pickN(cur, false); requestAnimationFrame(() => requestAnimationFrame(() => pill.style.transition = ''));
      if (root.ResizeObserver) new ResizeObserver(place).observe(el);
      if (D.fonts) D.fonts.ready.then(place);
    },
    like(el) {
      const H = 'M12 20.3C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.7 0 3.3.9 4.4 2.5 1.1-1.6 2.7-2.5 4.4-2.5C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.4Z';
      el.innerHTML = `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle class="vc-hg" cx="12" cy="12" r="17" fill="url(#vcHeartGlow)"/><path class="vc-hf" d="${H}"/><path class="vc-ho" d="${H}"/><ellipse cx="8" cy="8.4" rx="2" ry="1.2" fill="#fff" opacity=".0" class="vc-hs" transform="rotate(-30 8 8.4)"/></svg>`;
      if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => {
        const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on);
        if (on) { const c = root.getComputedStyle(el).getPropertyValue('--c').trim() || '#F0598F'; ring(el, 22, 22, { r: 26, color: c, dur: 700, op: .6 }); sparks(el, 22, 22, { n: 7, spread: 28, colors: [c, '#FFD45E', '#FFFFFF'], delay: 80 }); }
        emit(el, on);
      });
    },
    field(el) {
      const id = 'vcf' + (W.field.n = (W.field.n || 0) + 1), inp = el.querySelector('input');
      const srch = inp.type === 'search';
      el.insertAdjacentHTML('afterbegin', srch ? '<svg class="vc-lens" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="7.6" cy="7.6" r="5.6" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M11.8 11.8l4.2 4.2" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path class="g" d="M12.6 .4Q12.6 3.4 15.6 3.4 12.6 3.4 12.6 6.4 12.6 3.4 9.6 3.4 12.6 3.4 12.6 .4Z" fill="#F2A41E"/></svg>' : '<svg class="vc-quill" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><g class="vc-qf"><path class="vc-qv" d="M17 2C11.2 2.2 6.8 5.4 5.5 11.2L4.7 14.5 8 13.8C9.5 13.4 10.8 12.8 12 12L10.6 11.6 13.6 10.6C15.8 8.5 17.1 5.6 17 2Z"/><path class="vc-qs" d="M6.2 13.2 16 3.4" fill="none" stroke-width="1" stroke-linecap="round"/><path class="vc-qb" d="M8.6 10.6 8.4 8M10.9 8.2 10.8 5.9M13.2 6 13.3 4.1M8.9 10.5 11.4 10.2" fill="none" stroke-width=".8" stroke-linecap="round"/><path d="M4.4 14.2 5.9 15.6 2.4 17.8Z" fill="#2B2F45"/><path d="M4.1 13.9 5 12.9 7.1 15 6.1 15.9Z" fill="#E7A92B"/></g><g class="vc-qp" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M3.6 16.4l.9-3.6 8.9-8.9a1.7 1.7 0 0 1 2.4 0l.3.3a1.7 1.7 0 0 1 0 2.4l-8.9 8.9Z"/><path d="M12 5.4l2.6 2.6"/></g><path class="g" d="M2.6 12.4Q2.6 15 5.2 15 2.6 15 2.6 17.6 2.6 15 0 15 2.6 15 2.6 12.4Z" fill="#F2A41E"/></svg>');
      const quill = el.querySelector('.vc-quill');
      el.insertAdjacentHTML('beforeend', '<button class="vc-x" type="button" aria-label="Clear" tabindex="-1"><svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button><svg class="vc-trace" aria-hidden="true"></svg>');
      const tr = el.querySelector('.vc-trace'), x = el.querySelector('.vc-x');
      const draw = () => {
        const w = el.offsetWidth + 6, h = el.offsetHeight + 6, r = (parseFloat(root.getComputedStyle(el).borderRadius) || 14) + 3, per = 2 * (w + h - 4 * r) + 2 * Math.PI * r, n = Math.max(8, Math.round(per / 11)), gap = per / n;
        const rect = `x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="${r - 1.5}" fill="none"`;
        tr.setAttribute('viewBox', `0 0 ${w} ${h}`);
        tr.innerHTML = `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="88" y2="30" spreadMethod="repeat"><stop offset="0" style="stop-color:var(--f1,#FF8FB8)"/><stop offset=".25" style="stop-color:var(--f2,#FFD25E)"/><stop offset=".5" style="stop-color:var(--f3,#7FD6F5)"/><stop offset=".75" style="stop-color:var(--f4,#8FE3B8)"/><stop offset="1" style="stop-color:var(--f1,#FF8FB8)"/></linearGradient><mask id="${id}m" maskUnits="userSpaceOnUse" x="-4" y="-4" width="${w + 8}" height="${h + 8}"><rect class="vc-draw" ${rect} pathLength="1" stroke="#fff" stroke-width="8"/></mask></defs><g mask="url(#${id}m)"><rect ${rect} stroke="rgba(20,27,77,.16)" stroke-width=".8"/><rect class="vc-dots" ${rect} stroke="url(#${id}g)" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="0 ${gap.toFixed(2)}" style="filter:drop-shadow(0 0 2.5px rgba(255,200,90,.9))"/></g>`;
        el.querySelector('.vc-dots').style.setProperty('animation-name', 'none'); el.querySelector('.vc-dots').animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -gap * 2 }], { duration: 5200, iterations: Infinity });
      };
      draw(); if (root.ResizeObserver) new ResizeObserver(draw).observe(el);
      const sync = () => el.classList.toggle('has', !!inp.value);
      const R = 'rotate(-13deg) translate(1px,-1px)';
      inp.addEventListener('input', () => { sync(); if (quill && !RM()) quill.animate([{ transform: R }, { transform: 'rotate(-21deg) translate(3.5px,-1px)' }, { transform: R }], { duration: 200, easing: 'ease-out' }); emit(el, inp.value); });
      inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value) { e.preventDefault(); inp.value = ''; sync(); emit(el, ''); } });
      x.addEventListener('click', e => { e.preventDefault(); const [cx, cy] = centre(x, el); flakes(el, cx, cy, { n: 4, drop: 22 }); inp.value = ''; sync(); inp.focus(); emit(el, ''); });
      sync();
    },
    tabs(el) {
      el.setAttribute('role', 'tablist');
      const bs = [...el.querySelectorAll('button')]; el.insertAdjacentHTML('beforeend', '<i class="vc-bulb"></i>');
      const bulb = el.querySelector('.vc-bulb'); let cur = Math.max(0, bs.findIndex(b => b.getAttribute('aria-selected') === 'true'));
      const place = () => bulb.style.setProperty('--x', (bs[cur].offsetLeft + bs[cur].offsetWidth / 2) + 'px');
      const FX = {
        puff: b => { const [x, y] = centre(b, el); puff(el, x + 5, y - 9, { n: 3 }); },
        glint: b => { const [x, y] = centre(b, el); sparks(el, x + 6, y - 7, { n: 4, spread: 13, max: 5 }); },
        shake: b => { swing(b.querySelector('svg'), 13, { dur: 900, swings: 5 }); },
        ring: b => { const [x, y] = centre(b, el); ring(el, x, y - 1, { r: 19, dur: 800, op: .6 }); },
        beat: b => { b.querySelector('svg').animate([{ transform: 'translateY(-2px) scale(1)' }, { transform: 'translateY(-2px) scale(1.25)' }, { transform: 'translateY(-2px) scale(1)' }, { transform: 'translateY(-2px) scale(1.14)' }, { transform: 'translateY(-2px) scale(1)' }], { duration: 700, easing: 'ease-out' }); }
      };
      const sel = (i, user) => {
        const was = cur; cur = i; bs.forEach((b, j) => { b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; }); place();
        if (!user || was === i) return;
        bulb.classList.remove('go'); void bulb.offsetWidth; bulb.classList.add('go');
        if (!RM()) (FX[bs[i].dataset.fx] || FX.ring)(bs[i]); emit(el, i);
      };
      bs.forEach((b, i) => { b.addEventListener('click', () => sel(i, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = (i + d + bs.length) % bs.length; bs[n].focus(); sel(n, true); } }); });
      bulb.style.transition = 'none'; sel(cur, false); requestAnimationFrame(() => requestAnimationFrame(() => bulb.style.transition = ''));
      if (root.ResizeObserver) new ResizeObserver(place).observe(el);
    },
    chip(el) {
      if (!el.hasAttribute('aria-pressed')) el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => {
        const on = el.getAttribute('aria-pressed') !== 'true'; el.setAttribute('aria-pressed', on);
        if (on) { const c = root.getComputedStyle(el).getPropertyValue('--c').trim() || '#F0598F'; ring(el, 16, el.offsetHeight / 2, { r: 13, color: c, dur: 650, op: .8 }); sparks(el, 16, el.offsetHeight / 2, { n: 3, spread: 13, colors: [c, '#FFFFFF'], max: 4.5, from: -Math.PI, to: 0 }); }
        emit(el, on);
      });
    },
    toast(el) {
      el.insertAdjacentHTML('afterbegin', '<span class="vc-bellw"><svg class="vc-bell" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6v1.6" stroke="#8A5A0A" stroke-width="1.6" stroke-linecap="round"/><path d="M4.4 14.2c1.2-1.3 1.3-2.7 1.3-5 0-2.7 1.8-4.8 4.3-4.8s4.3 2.1 4.3 4.8c0 2.3.1 3.7 1.3 5Z" fill="#8A5A0A"/><path d="M6.9 8.6c.2-1.5 1-2.5 2.2-2.9" stroke="#FFE9A8" stroke-width="1.1" stroke-linecap="round" fill="none" opacity=".8"/><circle class="vc-clap" cx="10" cy="16.3" r="1.7" fill="#8A5A0A"/></svg></span>');
      const bell = el.querySelector('.vc-bell'), clap = el.querySelector('.vc-clap');
      el.vcShow = () => {
        el.hidden = false; if (RM()) return;
        el.animate([{ transform: 'translateY(-26px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, easing: SPRING });
        swing(bell, 22, { delay: 260, dur: 1500, swings: 7 }); swing(clap, 30, { delay: 330, dur: 1500, swings: 7 });
        const [x, y] = centre(bell, el); for (const d of [330, 620]) ring(el, x, y, { r: 25, delay: d, dur: 800, op: .55, color: '#F2A41E' });
      };
      el.vcHide = () => { if (RM()) { el.hidden = true; return; } flakes(el, 10, 0, { w: el.offsetWidth - 20, n: 7, drop: el.offsetHeight + 10 }); el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-14px) scale(.96)', opacity: 0 }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = function () { el.hidden = true; this.cancel(); }; };
      el.addEventListener('click', () => { el.vcHide(); emit(el, false); });
    },
    load(el) {
      let h = ''; for (let i = 0; i < 6; i++) h += `<g transform="rotate(${i * 60} 14 14)"><path pathLength="1" style="--i:${i}" d="M14 14V3.2"/><path pathLength="1" style="--i:${i + 2}" d="M14 7.4l-2.7-2.3"/><path pathLength="1" style="--i:${i + 2}" d="M14 7.4l2.7-2.3"/></g>`;
      el.setAttribute('role', 'status'); if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Loading');
      el.innerHTML = `<svg viewBox="0 0 28 28" aria-hidden="true">${h}</svg>`;
    },
    /* Passcode. Each digit lights a window. Call el.vcOK() or el.vcFail() once you have checked the code. */
    pin(el) {
      const n = +el.dataset.length || 4, lab = el.getAttribute('aria-label') || 'Code';
      el.setAttribute('role', 'group');
      el.innerHTML = `<input inputmode="numeric" pattern="[0-9]*" autocomplete="one-time-code" maxlength="${n}" aria-label="${lab}">` + Array.from({ length: n }, (_, i) => `<i style="--i:${i}"></i>`).join('');
      const inp = el.firstChild, bs = [...el.querySelectorAll('i')]; let was = 0;
      const sync = () => {
        const v = inp.value = inp.value.replace(/\D/g, '').slice(0, n), foc = D.activeElement === inp;
        bs.forEach((b, i) => { b.classList.toggle('f', i < v.length); b.classList.toggle('c', foc && i === Math.min(v.length, n - 1) && v.length < n); });
        if (v.length > was) { const [cx, cy] = centre(bs[v.length - 1], el); ring(el, cx, cy, { r: 27, op: .45, dur: 620 }); }
        if (v.length < was && v.length < n) { const [cx, cy, , h] = centre(bs[v.length], el); flakes(el, cx, cy + h / 2 - 6, { n: 2, drop: 16 }); }
        if (v.length === n && was < n) { wave(bs, { keyframes: [{ transform: 'translateY(-1px)' }, { transform: 'translateY(-5px) scale(1.07)', offset: .35 }, { transform: 'translateY(-1px)' }], gap: 70, dur: 560, delay: 120 }); emit(el, v); }
        was = v.length;
      };
      inp.addEventListener('input', () => { el.classList.remove('ok'); sync(); });
      inp.addEventListener('focus', sync); inp.addEventListener('blur', sync);
      el.vcClear = () => { inp.value = ''; was = 0; el.classList.remove('ok'); sync(); };
      el.vcOK = () => { el.classList.add('ok'); const [cx, cy] = centre(el, el); ring(el, cx, cy, { r: cx * 1.08, delay: 380, dur: 950, op: .5 }); sparks(el, cx, 6, { n: 8, spread: cx * .8, delay: 420, from: -Math.PI * .95, to: -Math.PI * .05, fall: 12 }); };
      el.vcFail = () => {
        if (!RM()) { el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-7px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(2px)' }, { transform: 'translateX(0)' }], { duration: 430, easing: 'ease-out' }); for (const b of bs) { const [cx, cy, w, h] = centre(b, el); flakes(el, cx - w / 2 + 6, cy + h / 2 - 8, { w: w - 12, n: 3, drop: 26, delay: 60 }); } }
        setTimeout(el.vcClear, RM() ? 0 : 360);
      };
      sync();
    },
    /* Dial. A bauble that turns; its gold cap points at the value and the lights round it follow. */
    dial(el) {
      const min = +el.dataset.min || 0, max = +(el.dataset.max ?? 10), N = max - min; let v = Math.max(min, Math.min(max, +(el.dataset.value ?? min)));
      const A0 = 135, SW = 270, pt = (i, r) => { const a = (A0 + SW * i / N) * Math.PI / 180; return [54 + Math.cos(a) * r, 54 + Math.sin(a) * r]; };
      let h = ''; for (let i = 0; i <= N; i++) { const [x, y] = pt(i, 48); h += `<g><circle class="vc-tg" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="8" fill="url(#vhalo)"/><circle class="vc-tk" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7"/></g>`; }
      el.innerHTML = `<svg viewBox="0 0 108 108" aria-hidden="true">${h}</svg><span class="vc-dk"><span class="vc-cap"></span></span><span class="vc-hl"></span>${el.hasAttribute('data-show') ? '<span class="vc-dv"><span></span></span>' : ''}`;
      el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
      const gs = [...el.querySelectorAll('g')], num = el.querySelector('.vc-dv span');
      const set = (x, user) => {
        x = Math.max(min, Math.min(max, x)); const was = v; v = x; el.dataset.value = v; el.setAttribute('aria-valuenow', v);
        el.style.setProperty('--r', ((v - min) / N * SW - SW / 2) + 'deg');
        gs.forEach((g, i) => g.classList.toggle('on', i <= v - min && v > min || (i === 0 && v > min)));
        if (num) roll(num, v, v >= was ? 1 : -1);
        if (!user || v === was) return;
        if (v > was) for (let i = was + 1; i <= v; i++) gs[i - min].lastChild.animate([{ transform: 'scale(1)' }, { transform: 'scale(2.3)', offset: .3 }, { transform: 'scale(1)' }], { duration: 480, easing: 'cubic-bezier(.22,1,.36,1)' });
        else { const [x1, y1] = pt(was - min, 48); flakes(el, x1, y1, { n: 2, drop: 18 }); }
        if (v === max) { ring(el, 54, 54, { r: 58, op: .5, dur: 900 }); sparks(el, 54, 54, { n: 8, spread: 56, min: 4 }); }
        emit(el, v);
      };
      const at = e => { const r = el.getBoundingClientRect(); let a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI; let t = ((a - A0 + 720) % 360) / SW; if (t > 1) t = t > 1 + (360 / SW - 1) / 2 ? 0 : 1; set(Math.round(min + t * N), true); };
      el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); el.classList.add('drag'); at(e); });
      el.addEventListener('pointermove', e => { if (el.classList.contains('drag')) at(e); });
      for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, () => el.classList.remove('drag'));
      el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); set(v + d, true); } else if (e.key === 'Home') { e.preventDefault(); set(min, true); } else if (e.key === 'End') { e.preventDefault(); set(max, true); } });
      set(v, false);
    },
    /* Slide to confirm. The thumb is a star that crosses the night; let go early and it falls back. el.vcReset() rearms it. */
    slide(el) {
      const text = el.textContent.trim(), done = el.dataset.done || 'Done';
      let sd = ''; for (let i = 0; i < 7; i++) sd += `<i class="vc-sd" style="left:${22 + i * 11}%;margin-top:${[-9, 6, -3, 10, -11, 3, -6][i]}px"></i>`;
      el.innerHTML = `<span class="vc-tr"></span>${sd}<span class="vc-sl">${text}</span><span class="vc-dn">${done}</span><button class="vc-th" aria-label="${el.getAttribute('aria-label') || text}"><i></i></button>`;
      el.removeAttribute('aria-label');
      const th = el.querySelector('.vc-th'), sds = [...el.querySelectorAll('.vc-sd')]; let x0 = 0, W = 0, drag = false, fin = false;
      const put = x => { const k = W ? x / W : 0; el.style.setProperty('--x', x.toFixed(1) + 'px'); el.style.setProperty('--k', k.toFixed(3)); sds.forEach((s, i) => s.classList.toggle('on', k * 100 > 14 + i * 11.6)); };
      const finish = () => {
        fin = true; W = el.clientWidth - 52; put(W); el.classList.add('done'); th.disabled = true;
        ring(el, W + 26, 26, { r: 34, dur: 800 }); sparks(el, W + 26, 26, { n: 9, spread: 34, from: Math.PI * .5, to: Math.PI * 1.5, min: 4, max: 7 });
        if (!RM()) wave(sds, { scale: 2.6, gap: 45, dur: 600, delay: 150 });
        emit(el, true);
      };
      th.addEventListener('pointerdown', e => { if (fin) return; th.setPointerCapture(e.pointerId); drag = true; W = el.clientWidth - 52; x0 = e.clientX; el.classList.add('drag'); });
      th.addEventListener('pointermove', e => { if (drag) put(Math.max(0, Math.min(W, e.clientX - x0))); });
      for (const t of ['pointerup', 'pointercancel']) th.addEventListener(t, e => {
        if (!drag) return; drag = false; el.classList.remove('drag');
        const x = Math.max(0, Math.min(W, e.clientX - x0));
        if (x > W * .88) finish(); else { if (x > 8) flakes(el, x + 26, 30, { n: 3, drop: 18 }); put(0); }
      });
      th.addEventListener('keydown', e => { if (!fin && (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight')) { e.preventDefault(); finish(); } });
      el.vcReset = () => { fin = false; th.disabled = false; el.classList.remove('done'); put(0); };
    },
    /* Pull to refresh. Pulling draws a bell down on its cord; letting go past the mark rings it. Fires "vc"; call el.vcDone() when the new data is in. */
    pull(el) {
      const body = D.createElement('div'); body.className = 'vc-pb'; while (el.firstChild) body.appendChild(el.firstChild); el.appendChild(body);
      el.insertAdjacentHTML('beforeend', '<span class="vc-bead vm-sway" style="--a:7deg;--d:4.3s"></span><span class="vc-rope"><svg width="24" height="26" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.6v1.6" stroke="#B9862A" stroke-width="1.6" stroke-linecap="round"/><path d="M4.4 14.2c1.2-1.3 1.3-2.7 1.3-5 0-2.7 1.8-4.8 4.3-4.8s4.3 2.1 4.3 4.8c0 2.3.1 3.700 1.300 5Z" fill="#F2B93B"/><path d="M6.900 8.600c.2-1.500 1-2.500 2.200-2.900" stroke="#FFF0BF" stroke-width="1.100" stroke-linecap="round" fill="none"/><circle class="vc-clap" cx="10" cy="16.300" r="1.700" fill="#B9862A"/></svg></span>');
      const bell = el.querySelector('.vc-rope svg'), clap = el.querySelector('.vc-clap'), TH = 54; let y0 = 0, drag = false, busy = false, p = 0;
      const put = v => { p = v; el.style.setProperty('--p', v.toFixed(1) + 'px'); el.classList.toggle('rdy', v >= TH); };
      const go = () => {
        if (busy) return; busy = true; el.classList.add('busy'); put(46); el.classList.remove('rdy');
        swing(bell, 26, { dur: 1300, swings: 7 }); swing(clap, 34, { dur: 1300, swings: 7, delay: 60 });
        for (const d of [80, 380]) ring(el, el.clientWidth / 2, 30, { r: 26, delay: d, dur: 800, op: .5, color: '#F2B93B' });
        flakes(el, 8, 2, { w: el.clientWidth - 16, n: 8, drop: 46, delay: 60 });
        emit(el, true);
      };
      el.vcRefresh = go;
      el.vcDone = () => { busy = false; el.classList.remove('busy'); put(0); };
      const grip = el.querySelector('.vc-grip') || el;
      grip.addEventListener('pointerdown', e => { if (busy || e.button) return; drag = true; y0 = e.clientY; grip.setPointerCapture(e.pointerId); });
      grip.addEventListener('pointermove', e => { if (!drag) return; const dy = e.clientY - y0; if (dy > 3) el.classList.add('drag'); put(Math.max(0, Math.min(84, dy * .6))); });
      for (const t of ['pointerup', 'pointercancel']) grip.addEventListener(t, () => { if (!drag) return; drag = false; el.classList.remove('drag'); if (p >= TH) go(); else put(0); });
    },
    rate(el) {
      const n = +el.dataset.max || 5; let v = +el.dataset.value || 0;
      el.setAttribute('role', 'radiogroup');
      el.innerHTML = Array.from({ length: n }, (_, i) => `<button role="radio" aria-label="${i + 1} of ${n}"><i></i></button>`).join('');
      const bs = [...el.querySelectorAll('button')];
      const set = (x, user) => {
        const was = v; v = x; el.dataset.value = v;
        bs.forEach((b, i) => { b.querySelector('i').style.transitionDelay = (user && i >= was ? (i - was) * 70 : 0) + 'ms'; b.classList.toggle('on', i < v); b.setAttribute('aria-checked', i === v - 1); b.tabIndex = i === Math.max(0, v - 1) ? 0 : -1; });
        if (!user) return;
        for (let i = was; i < v; i++) { const [cx, cy] = centre(bs[i], el); sparks(el, cx, cy, { n: 3, spread: 13, delay: (i - was) * 70 + 120, max: 4.5 }); }
        if (v === n && was < n) { const [cx, cy] = centre(el, el); ring(el, cx, cy, { r: cx * 1.05, delay: (n - was) * 70 + 150, op: .5, dur: 900 }); }
        emit(el, v);
      };
      bs.forEach((b, i) => { b.addEventListener('click', () => set(v === i + 1 ? i : i + 1, true)); b.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const t = Math.max(1, Math.min(n, v + d)); set(t, true); bs[t - 1].focus(); } }); });
      set(v, false);
    }
  };

  /* Menu: the options hang on one length of twine like gift tags; the chosen one carries a holly berry. */
  let menuN = 0;
  W.menu = function (el) {
    const opts = (el.dataset.options || '').split('|'), lab = el.dataset.label || '', id = 'vcm' + (++menuN); let cur = Math.min(opts.length - 1, +el.dataset.value || 0), at = cur, open = false;
    el.innerHTML = `<button class="vc-mb" type="button" aria-haspopup="listbox" aria-expanded="false">${lab ? `<small>${lab}</small>` : ''}<span class="vc-mv"></span><svg class="vc-chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button><ul class="vc-ml" role="listbox" tabindex="-1" aria-label="${lab || el.getAttribute('aria-label') || 'Options'}">${opts.map((o, i) => `<li class="vc-mo" role="option" id="${id}-${i}">${o}</li>`).join('')}</ul>`;
    const btn = el.firstElementChild, list = el.lastElementChild, val = btn.querySelector('.vc-mv'), items = [...list.children];
    const mark = () => { items.forEach((li, i) => { li.setAttribute('aria-selected', i === cur); li.classList.toggle('vc-at', open && i === at); }); list.setAttribute('aria-activedescendant', id + '-' + at); };
    const show = (v, back) => {
      if (v === open) return; open = v; if (v) at = cur; el.toggleAttribute('data-open', v); btn.setAttribute('aria-expanded', v); mark();
      if (v) { list.focus({ preventScroll: true }); wave(items, { keyframes: [{ transform: 'rotate(-9deg) translateY(-7px)', opacity: 0 }, { transform: 'rotate(4deg)', opacity: 1, offset: .5 }, { transform: 'rotate(-1.5deg)', opacity: 1, offset: .78 }, { transform: 'none', opacity: 1 }], gap: 50, dur: 620 }); }
      else if (back) btn.focus({ preventScroll: true });
    };
    const choose = i => {
      const ch = i !== cur, dir = i > cur ? 1 : -1; cur = at = i; el.dataset.value = i; mark();
      if (ch) { roll(val, opts[i], dir); swing(items[i], 8, { dur: 900, swings: 4 }); const [x, y] = centre(items[i], el), w = items[i].offsetWidth; sparks(el, x - w / 2 + 16.5, y, { n: 5, spread: 13, max: 4, fall: 8 }); emit(el, i); }
      setTimeout(() => show(false, true), ch && !RM() ? 330 : 0);
    };
    btn.addEventListener('click', () => show(!open));
    btn.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); show(true); } });
    list.addEventListener('keydown', e => {
      const n = opts.length, k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Home' || k === 'End') { e.preventDefault(); at = k === 'Home' ? 0 : k === 'End' ? n - 1 : (at + (k === 'ArrowDown' ? 1 : -1) + n) % n; mark(); }
      else if (k === 'Enter' || k === ' ') { e.preventDefault(); choose(at); }
      else if (k === 'Escape') { e.preventDefault(); show(false, true); }
      else if (k === 'Tab') show(false);
    });
    items.forEach((li, i) => { li.addEventListener('click', () => choose(i)); li.addEventListener('pointermove', () => { if (at !== i) { at = i; mark(); } }); });
    D.addEventListener('pointerdown', e => { if (open && !el.contains(e.target)) show(false); });
    val.textContent = ''; roll(val, opts[cur], 1); mark();
  };
  /* Sheet: a confirm dialog that drops in on a length of twine like a gift tag, swings once and settles. */
  W.sheet = function (el) {
    const tag = D.createElement('div'), acts = D.createElement('div'); tag.className = 'vc-tag'; acts.className = 'vc-acts'; tag.tabIndex = -1;
    [...el.childNodes].forEach(n => (n.nodeType === 1 && n.matches('[data-vc]') ? acts : tag).appendChild(n)); tag.appendChild(acts); el.appendChild(tag);
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); if (el.parentNode) host(el.parentNode);
    const bs = [...acts.children]; let back = null;
    el.vcOpen = () => { if (el.hasAttribute('data-open')) return; back = D.activeElement; el.setAttribute('data-open', ''); swing(tag, 4, { dur: 1300, delay: 820, swings: 4 }); setTimeout(() => (bs[bs.length - 1] || tag).focus({ preventScroll: true }), 60); };
    el.vcClose = v => { if (!el.hasAttribute('data-open')) return; el.removeAttribute('data-open'); if (back && back.focus) back.focus({ preventScroll: true }); if (v) emit(el, v); };
    bs.forEach(b => b.addEventListener('click', () => { const v = b.dataset.vc; if (v === 'ok' && !RM()) { const [x, y] = centre(b, el); sparks(el, x, y, { n: 8, spread: 24 }); setTimeout(() => el.vcClose(v), 240); } else el.vcClose(v); }));
    el.addEventListener('keydown', e => {
      if (e.key === 'Escape') { e.preventDefault(); el.vcClose('cancel'); }
      else if (e.key === 'Tab' && bs.length) { e.preventDefault(); bs[(bs.indexOf(D.activeElement) + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus(); }
    });
    el.addEventListener('pointerdown', e => { if (e.target === el) el.vcClose('cancel'); });
  };
  /* Date: every day is an advent door. The chosen one swings open on its hinge and shows its number in gold on a night sky. */
  W.date = function (el) {
    const MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    let sel = new Date((el.dataset.value || '2026-12-24') + 'T12:00'), view = new Date(sel.getFullYear(), sel.getMonth(), 1), fd = sel.getDate();
    const ch = d => `<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    el.innerHTML = `<div class="vc-dh"><button type="button" class="vc-dn" data-s="-1" aria-label="Previous month">${ch('M7.500 2.500 4 6l3.500 3.500')}</button><span class="vc-dm" aria-live="polite"></span><button type="button" class="vc-dn" data-s="1" aria-label="Next month">${ch('M4.500 2.500 8 6 4.500 9.500')}</button></div><div class="vc-dw" aria-hidden="true">${'SMTWTFS'.split('').map(c => `<span>${c}</span>`).join('')}</div><div class="vc-dg" role="group"></div>`;
    const grid = el.querySelector('.vc-dg'), ttl = el.querySelector('.vc-dm');
    const days = () => new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
    const inView = () => sel.getFullYear() === view.getFullYear() && sel.getMonth() === view.getMonth();
    const draw = dir => {
      const y = view.getFullYear(), m = view.getMonth(), first = view.getDay(), n = days(); ttl.textContent = `${MN[m]} ${y}`; fd = Math.min(fd, n);
      let h = ''; for (let i = 0; i < first; i++) h += '<span></span>';
      for (let d = 1; d <= n; d++) { const on = inView() && sel.getDate() === d; h += `<button type="button" class="vc-d" data-d="${d}" aria-pressed="${on}" tabindex="${d === fd ? 0 : -1}" aria-label="${MN[m]} ${d}"><span class="vc-dr" aria-hidden="true">${d}</span></button>`; }
      grid.innerHTML = h;
      if (dir && !RM()) grid.animate([{ opacity: 0, transform: `translateX(${dir * 12}px)` }, { opacity: 1, transform: 'none' }], { duration: 340, easing: 'cubic-bezier(.22,1,.36,1)' });
    };
    const btn = d => grid.querySelector(`[data-d="${d}"]`);
    const pick = d => {
      sel = new Date(view.getFullYear(), view.getMonth(), d, 12); fd = d; el.dataset.value = iso(sel);
      for (const b of grid.querySelectorAll('.vc-d')) { const on = +b.dataset.d === d; b.setAttribute('aria-pressed', on); b.tabIndex = on ? 0 : -1; }
      const [x, y] = centre(btn(d), el); sparks(el, x + 6, y - 2, { n: 5, spread: 15, max: 4, delay: 300 }); emit(el, iso(sel));
    };
    grid.addEventListener('click', e => { const b = e.target.closest('.vc-d'); if (b) pick(+b.dataset.d); });
    grid.addEventListener('keydown', e => {
      const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key]; if (!k) return; e.preventDefault();
      const n = Math.max(1, Math.min(days(), fd + k)); btn(fd).tabIndex = -1; fd = n; btn(n).tabIndex = 0; btn(n).focus();
    });
    for (const b of el.querySelectorAll('.vc-dn')) b.addEventListener('click', () => { const s2 = +b.dataset.s; view = new Date(view.getFullYear(), view.getMonth() + s2, 1); fd = inView() ? sel.getDate() : 1; draw(s2); });
    draw(0);
  };
  /* Radio: the chosen option holds a holly berry, and two leaves unfold beside it. */
  W.radio = function (el) {
    const opts = (el.dataset.options || 'One|Two').split('|').map(s => s.split('~'));
    let cur = Math.max(0, Math.min(opts.length - 1, +el.dataset.value || 0));
    el.setAttribute('role', 'radiogroup');
    el.innerHTML = opts.map((o, i) => `<button type="button" class="vc-rd" role="radio" aria-checked="${i === cur}" tabindex="${i === cur ? 0 : -1}"><span class="vc-rk"><i class="vc-rb"></i><svg viewBox="0 0 22 18" aria-hidden="true"><path d="M1 17C1 9 5 4 12 3c1 7-3 12-11 14z" fill="#1E7A52"/><path d="M3 17c4-7 10-9 17-7-2 6-9 9-17 7z" fill="#2E9A68"/></svg></span><span class="vc-rl">${o[0]}${o[1] ? `<small>${o[1]}</small>` : ''}</span></button>`).join('');
    const bs = [...el.querySelectorAll('.vc-rd')];
    const pick = (i, focus) => {
      if (i === cur) return; cur = i; el.dataset.value = i;
      bs.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); if (focus) bs[i].focus();
      const [x, y] = centre(bs[i].querySelector('.vc-rk'), el);
      sparks(el, x, y, { n: 5, spread: 15, max: 4, delay: 90, colors: ['#E2382F', '#2E9A68', '#FFD45E'] }); ring(el, x, y, { r: 17, dur: 520, delay: 60, color: '#E2382F', op: .45 });
      emit(el, i);
    };
    bs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick((cur + d + opts.length) % opts.length, true); });
  };
  /* Fold: a section tied shut with a bow. Opening it pulls the bow loose, a line of gold foil runs under the heading and the contents come out one by one. */
  let foldN = 0;
  W.fold = function (el) {
    const id = 'vcf' + (++foldN), kids = [...el.childNodes], open0 = el.dataset.open === 'true';
    el.dataset.open = open0;
    el.insertAdjacentHTML('afterbegin', `<button type="button" class="vc-fh" aria-expanded="${open0}" aria-controls="${id}"><span>${el.dataset.label || 'More'}</span><svg class="vc-fbow" viewBox="0 0 30 24" aria-hidden="true"><path class="t" d="M13 11l-4 11 5-3 1 4 1-4 5 3-4-11z" fill="#B81D1D"/><path class="l" d="M15 11C11 3 1 1 2 8c1 6 8 5 13 3z" fill="#D92F27"/><path class="r" d="M15 11c4-8 14-10 13-3-1 6-8 5-13 3z" fill="#D92F27"/><circle cx="15" cy="11" r="3.200" fill="#F2B63C"/></svg></button><span class="vc-fline"></span><div class="vc-fp" id="${id}"><div></div></div>`);
    const inner = el.querySelector('.vc-fp>div'), head = el.querySelector('.vc-fh'); for (const k of kids) inner.appendChild(k);
    el.vcToggle = v => {
      const on = v == null ? el.dataset.open !== 'true' : !!v; el.dataset.open = on; head.setAttribute('aria-expanded', on);
      if (!RM()) { const [x, y] = centre(head.querySelector('.vc-fbow'), el);
        if (on) { sparks(el, x, y, { n: 6, spread: 20, max: 4.5, delay: 80 }); [...inner.children].forEach((c, i) => c.animate([{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }], { duration: 420, delay: 140 + i * 70, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' })); }
        else flakes(el, x - 8, y, { w: 16, n: 3, drop: 14 }); }
      emit(el, on);
    };
    head.addEventListener('click', () => el.vcToggle());
  };
  /* Swatches: each colour is a glass bauble on a garland. The chosen one hangs lower with a gold collar and keeps swinging a little. */
  W.swatch = function (el) {
    const cols = (el.dataset.colors || 'Berry:#D92F27|Pine:#17805A|Gold:#F2A41E|Frost:#2B7FD6').split('|').map(s => s.split(':'));
    let cur = Math.max(0, Math.min(cols.length - 1, +el.dataset.value || 0));
    el.setAttribute('role', 'radiogroup');
    el.innerHTML = `<svg class="vc-gar" viewBox="0 0 200 16" preserveAspectRatio="none" aria-hidden="true"><g filter="url(#vbrushS)"><path d="M0 5c25 7 45 7 68 4s42-3 66 0 42 2 66-4" fill="none" stroke="#1E7A52" stroke-width="4.500" stroke-linecap="round" vector-effect="non-scaling-stroke"/><path d="M0 5c25 7 45 7 68 4s42-3 66 0 42 2 66-4" fill="none" stroke="#35A873" stroke-width="1.500" stroke-linecap="round" stroke-dasharray="3 7" vector-effect="non-scaling-stroke"/></g></svg>` +
      cols.map((c, i) => `<button type="button" class="vc-sw" role="radio" aria-checked="${i === cur}" aria-label="${c[0]}" tabindex="${i === cur ? 0 : -1}" style="--c:${c[1]}"><i></i><b></b></button>`).join('');
    const bs = [...el.querySelectorAll('.vc-sw')];
    const pick = (i, focus) => {
      if (i === cur) return; const from = cur; cur = i; el.dataset.value = i;
      bs.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); if (focus) bs[i].focus();
      if (!RM()) {
        const dir = i > from ? 1 : -1;
        /* the new bauble drops on its thread and swings itself still; its neighbours are knocked a little */
        bs[i].animate([{ rotate: `${dir * 16}deg` }, { rotate: `${-dir * 11}deg`, offset: .28 }, { rotate: `${dir * 6}deg`, offset: .52 }, { rotate: `${-dir * 3}deg`, offset: .76 }, { rotate: '-3.5deg' }], { duration: 1100, easing: 'ease-out' });
        [i - 1, i + 1].forEach(k => bs[k] && bs[k].animate([{ rotate: '0deg' }, { rotate: `${(k - i) * 7}deg`, offset: .3 }, { rotate: `${(i - k) * 3}deg`, offset: .65 }, { rotate: '0deg' }], { duration: 700, delay: 90, easing: 'ease-out' }));
        const [x, y] = centre(bs[i].querySelector('b'), el);
        sparks(el, x, y + 6, { n: 6, spread: 20, max: 4.5, delay: 120, colors: [cols[i][1], '#FFD45E', '#fff'] }); ring(el, x, y + 6, { r: 22, dur: 620, delay: 100, color: cols[i][1], op: .5 });
      }
      emit(el, i);
    };
    bs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!d) return; e.preventDefault(); pick((cur + d + cols.length) % cols.length, true); });
  };
  /* Progress bar: a candy cane that fills on a spring, its stripes always drifting toward the end. A gold star rides the tip.
     At a hundred the stripes turn green and gold and the star spins once. */
  W.bar = function (el) {
    let v = -1;
    el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', 100);
    el.innerHTML = '<span class="vc-bt"><span class="vc-bf"><i></i><i></i></span></span><span class="vc-bk"><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M9 0l2.200 6.800L18 9l-6.800 2.200L9 18l-2.200-6.800L0 9l6.800-2.200z" fill="#FFD45E" stroke="#C98A12" stroke-width=".800" stroke-linejoin="round"/><circle cx="9" cy="9" r="1.700" fill="#fff"/></svg></span>';
    const star = el.querySelector('.vc-bk svg');
    el.vcSet = n => {
      const was = v; v = Math.max(0, Math.min(100, +n || 0)); if (v === was) return;
      el.dataset.value = v; el.style.setProperty('--p', v + '%'); el.setAttribute('aria-valuenow', Math.round(v));
      const done = v >= 100; el.dataset.done = done;
      if (was < 0) return;
      if (!RM()) {
        if (done) {
          star.animate([{ rotate: '0deg', scale: 1 }, { rotate: '200deg', scale: 1.8, offset: .45 }, { rotate: '360deg', scale: 1 }], { duration: 900, delay: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' });
          setTimeout(() => { const [x, y] = centre(star, el); sparks(el, x, y, { n: 10, spread: 26, max: 5, colors: ['#FFD45E', '#17805A', '#fff', '#D92F27'] }); ring(el, x, y, { r: 20, dur: 700, color: '#FFD45E', op: .6 }); }, 560);
        } else if (v > was) star.animate([{ translate: '0 0' }, { translate: '0 -5px', offset: .35 }, { translate: '0 0' }], { duration: 440, delay: 140, easing: 'ease-out' });
      }
      if (done) emit(el, 100);
    };
    el.vcSet(el.dataset.value);
  };
  /* Tooltip: the explanation is a gift tag tied to the question mark. It swings down on its string and settles; it keeps the
     faintest sway while it is open. It stays inside the card it lives in, and opens upward when there is no room below. */
  let tipN = 0, tipOpen = null, tipDoc = false;
  W.hint = function (el) {
    const id = 'vct' + (++tipN), glyph = el.textContent.trim() || '?';
    if (!el.hasAttribute('type') && el.tagName === 'BUTTON') el.type = 'button';
    el.innerHTML = `<span aria-hidden="true"></span><span class="vc-tag" role="tooltip" id="${id}"><span class="vc-tg"></span></span>`;
    el.firstChild.textContent = glyph; el.querySelector('.vc-tg').textContent = el.dataset.tip || '';
    el.setAttribute('aria-describedby', id); el.dataset.open = false;
    const tag = el.querySelector('.vc-tag'); let open = false, t, at = 0, out = null;
    const place = () => {
      if (el.dataset.up === 'auto') delete el.dataset.up;
      el.style.setProperty('--dx', '0px');
      const z = zf(el), r = tag.getBoundingClientRect(), host = el.closest('.w,.cc,[data-vc-bounds]'), hb = host ? host.getBoundingClientRect() : { left: 0, right: root.innerWidth, top: 0, bottom: root.innerHeight };
      const L = Math.max(hb.left, 0) + 8 * z, R = Math.min(hb.right, root.innerWidth) - 8 * z, lim = Math.max(0, r.width / 2 - 18 * z);
      let dx = 0; if (r.left < L) dx = L - r.left; else if (r.right > R) dx = R - r.right;
      dx = Math.max(-lim, Math.min(lim, dx)); el.style.setProperty('--dx', dx / z + 'px');
      if (!('up' in el.dataset) && r.bottom > Math.min(hb.bottom, root.innerHeight) - 4 * z && r.top - r.height - el.offsetHeight * z - 18 * z > Math.max(hb.top, 0)) el.dataset.up = 'auto';
    };
    const hide = () => show(false);
    function show(on) {
      clearTimeout(t); if (on === open) return; open = on;
      if (on) { if (tipOpen && tipOpen !== hide) tipOpen(); tipOpen = hide; if (out) { out.onfinish = null; out.cancel(); out = null; } el.dataset.open = true; place(); at = performance.now(); }
      else { if (tipOpen === hide) tipOpen = null;
        if (RM()) el.dataset.open = false;
        else { out = tag.animate([{ opacity: 1 }, { opacity: 0, scale: .94 }], { duration: 150, easing: 'ease-in' }); out.onfinish = () => { out = null; if (!open) el.dataset.open = false; }; } }
      if (on && !RM()) {
        const up = 'up' in el.dataset, sp = spring(140, 9), dir = Math.random() < .5 ? -1 : 1;
        tag.animate(up ? [{ scale: .6, translate: '-50% 10px' }, { scale: 1, translate: '-50% 0' }] : [{ rotate: `${dir * 28}deg`, scale: .5 }, { rotate: '0deg', scale: 1 }], { duration: sp.duration, easing: sp.easing });
        tag.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150 });
        sparks(el, el.clientWidth / 2, up ? -18 : el.clientHeight + 18, { n: 4, spread: 13, max: 3.5, delay: 170 });
      }
      emit(el, on);
    }
    el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(() => show(true), 90); } });
    el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { clearTimeout(t); t = setTimeout(hide, 180); } });
    el.addEventListener('focus', () => { if (el.matches(':focus-visible')) show(true); });
    el.addEventListener('blur', hide);
    el.addEventListener('click', e => { e.stopPropagation(); if (open && performance.now() - at < 450) return; show(!open); });
    if (!tipDoc) { tipDoc = true;
      D.addEventListener('pointerdown', e => { if (tipOpen && !(e.target.closest && e.target.closest('.vc-hint[data-open=true]'))) tipOpen(); });
      D.addEventListener('keydown', e => { if (e.key === 'Escape' && tipOpen) tipOpen(); }); }
  };
  /* Bell: when the count grows it rings: the bell swings from its top, the clapper lags behind it, and two short arcs flick out
     on each side. The count sits in a holly berry. Clearing it lets the berry drop off. Now and then it nudges itself. */
  W.notify = function (el) {
    const label = el.getAttribute('aria-label') || 'Notifications'; let n = -1;
    if (!el.hasAttribute('type') && el.tagName === 'BUTTON') el.type = 'button';
    el.innerHTML = '<svg class="vc-bw" viewBox="0 0 44 44" aria-hidden="true"><path d="M8.500 14c-2.200 3-2.200 7.500 0 10.500"/><path d="M4.500 11.500c-3.500 4.500-3.500 11 0 15.500"/><path d="M35.500 14c2.200 3 2.200 7.500 0 10.500"/><path d="M39.500 11.500c3.500 4.500 3.500 11 0 15.500"/></svg>' +
      '<svg class="vc-bb" viewBox="0 0 26 26" aria-hidden="true"><circle class="vc-bcl" cx="13" cy="21.200" r="2.300" fill="currentColor"/><path d="M13 3.500a1.600 1.600 0 0 1 1.600 1.600v.5c2.900.8 4.900 3.400 4.900 6.600v3.700l1.800 2.900a.8.8 0 0 1-.7 1.200H5.400a.8.8 0 0 1-.7-1.200l1.800-2.900v-3.700c0-3.200 2-5.800 4.900-6.600v-.5A1.600 1.600 0 0 1 13 3.500z" fill="currentColor"/><path d="M13 4.200c-2.600-2.600-5.200-1.500-4.800.6s3 1.100 4.800-.6zM13 4.200c2.600-2.600 5.200-1.500 4.800.6s-3 1.100-4.800-.6z" fill="#D92F27"/><circle cx="13" cy="4.300" r="1.200" fill="#F2A41E"/></svg><span class="vc-bn"></span>';
    const bb = el.querySelector('.vc-bb'), cl = el.querySelector('.vc-bcl'), bn = el.querySelector('.vc-bn'), arcs = [...el.querySelectorAll('.vc-bw path')];
    const ringIt = big => {
      if (RM()) return; const a = big ? 20 : 11;
      bb.animate([{ rotate: '0deg' }, { rotate: `${a}deg`, offset: .12 }, { rotate: `${-a * .8}deg`, offset: .3 }, { rotate: `${a * .55}deg`, offset: .48 }, { rotate: `${-a * .35}deg`, offset: .66 }, { rotate: `${a * .15}deg`, offset: .84 }, { rotate: '0deg' }], { duration: big ? 1000 : 700, easing: 'ease-out' });
      cl.animate([{ rotate: '0deg' }, { rotate: `${-a * 1.4}deg`, offset: .16 }, { rotate: `${a * 1.2}deg`, offset: .34 }, { rotate: `${-a * .8}deg`, offset: .52 }, { rotate: `${a * .5}deg`, offset: .7 }, { rotate: '0deg' }], { duration: big ? 1000 : 700, easing: 'ease-out' });
      arcs.forEach((p, i) => { const d = i < 2 ? -1 : 1, far = i % 2; p.animate([{ opacity: 0, translate: `${-d * 3}px 0` }, { opacity: far ? .7 : 1, offset: .35 }, { opacity: 0, translate: `${d * 3}px 0` }], { duration: 520, delay: (big ? 60 : 0) + far * 110, easing: 'ease-out' }); if (big) p.animate([{ opacity: 0, translate: `${-d * 3}px 0` }, { opacity: far ? .5 : .8, offset: .35 }, { opacity: 0, translate: `${d * 3}px 0` }], { duration: 480, delay: 330 + far * 110, easing: 'ease-out' }); });
    };
    el.vcSet = v => {
      const was = n; n = Math.max(0, Math.round(+v || 0)); if (n === was) return;
      el.dataset.count = n; el.setAttribute('aria-label', n ? `${label}, ${n} new` : label);
      if (n) bn.textContent = n > 99 ? '99+' : n;
      if (was < 0) return;
      if (n > was) { ringIt(true); if (!RM()) { bn.animate([{ scale: 1 }, { scale: 1.45, offset: .3 }, { scale: .9, offset: .65 }, { scale: 1 }], { duration: 520, delay: 80, easing: 'ease-out' }); sparks(el, el.clientWidth - 12, 12, { n: 4, spread: 13, max: 3.5, delay: 120, colors: ['#FFD45E', '#fff', '#FF8A7E'] }); } }
      else if (!n && !RM()) flakes(el, el.clientWidth - 16, 14, { w: 8, n: 3, drop: 22, delay: 200 });
    };
    el.vcSet(el.dataset.count);
    el.addEventListener('click', () => { ringIt(false); emit(el, n); });
  };
  /* Page dots: the current page is a gold star. It hops from dot to dot in an arc, lands with a small squash, and the dots it
     passes over duck. */
  W.pager = function (el) {
    const count = Math.max(2, +el.dataset.count || 3), label = el.getAttribute('aria-label') || 'Page';
    let cur = Math.max(0, Math.min(count - 1, +el.dataset.value || 0));
    el.setAttribute('role', 'group'); el.style.setProperty('--i', cur);
    el.innerHTML = Array.from({ length: count }, (_, i) => `<button type="button" class="vc-dt" aria-label="${label} ${i + 1} of ${count}" aria-current="${i === cur}" tabindex="${i === cur ? 0 : -1}"><i></i></button>`).join('') +
      '<svg class="vc-ds" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="#FFD45E" stroke="#C98A12" stroke-width=".800" stroke-linejoin="round"/></svg>';
    const bs = [...el.querySelectorAll('.vc-dt')], star = el.querySelector('.vc-ds');
    el.vcSet = (i, focus) => {
      i = Math.max(0, Math.min(count - 1, +i || 0)); if (i === cur) return; const from = cur; cur = i; el.dataset.value = i; el.style.setProperty('--i', i);
      bs.forEach((b, k) => { b.setAttribute('aria-current', k === i); b.tabIndex = k === i ? 0 : -1; }); if (focus) bs[i].focus();
      if (!RM()) {
        const d = from - i, dir = d < 0 ? 1 : -1, hops = Math.abs(d), dx = d * 24, h = 9 + hops * 3, dur = 360 + hops * 70;
        star.animate([{ translate: `${dx}px 0`, rotate: '0deg', scale: '1 1' }, { translate: `${dx}px 1px`, scale: '1.2 .8', offset: .1 }, { translate: `${dx / 2}px ${-h}px`, rotate: `${dir * 90}deg`, scale: '.9 1.12', offset: .5 }, { translate: '0 1.500px', rotate: `${dir * 180}deg`, scale: '1.3 .72', offset: .82 }, { translate: '0 -1.500px', rotate: `${dir * 180}deg`, scale: '.94 1.08', offset: .92 }, { translate: '0 0', rotate: `${dir * 180}deg`, scale: '1 1' }], { duration: dur, easing: 'cubic-bezier(.3,0,.5,1)' });
        for (let k = Math.min(from, i) + 1; k < Math.max(from, i); k++) bs[k].firstChild.animate([{ translate: '0 0' }, { translate: '0 3px', offset: .5 }, { translate: '0 0' }], { duration: 260, delay: dur * (.25 + .5 * Math.abs(k - from) / hops) - 130 });
        const [x, y] = centre(bs[i], el); sparks(el, x, y + 3, { n: 4, spread: 11, max: 3.2, delay: dur * .8 });
        const [fx, fy] = centre(bs[from], el); flakes(el, fx - 3, fy, { w: 6, n: 2, drop: 12 });
      }
      emit(el, i);
    };
    bs.forEach((b, i) => b.addEventListener('click', () => el.vcSet(i)));
    el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (e.key === 'Home') { e.preventDefault(); el.vcSet(0, true); } else if (e.key === 'End') { e.preventDefault(); el.vcSet(count - 1, true); } else if (d) { e.preventDefault(); el.vcSet(cur + d, true); } });
  };
  /* Hold to confirm, for the things nobody should do by accident. While you hold, a gold ribbon is drawn round the button from the
     bottom, both ways at once. Let go early and it slips off again. Hold until the two ends meet at the top and they tie in a bow.
     A screen reader's press, which cannot be held, wraps it quickly instead. */
  W.hold = function (el) {
    const ms = +el.dataset.ms || 900;
    let lb = el.querySelector('.vc-lb'); if (!lb) { lb = D.createElement('span'); lb.className = 'vc-lb'; lb.textContent = el.textContent.trim(); el.textContent = ''; el.appendChild(lb); }
    const idle = lb.textContent.trim(); lb.textContent = ''; lb.setAttribute('aria-live', 'polite'); roll(lb, idle, 1);
    el.insertAdjacentHTML('beforeend', '<svg class="vc-hrb" aria-hidden="true"><path pathLength="1"/><path pathLength="1"/><path pathLength="1"/><path pathLength="1"/></svg><svg class="vc-hbow" viewBox="0 0 32 22" aria-hidden="true"><g fill="#FFD45E" stroke="#C98A12" stroke-width=".900" stroke-linejoin="round"><path d="M15 12.500l-5 8 4-1.500 1.500 2.500 1.500-8zM17 12.500l5 8-4-1.500-1.500 2.500-1.500-8z"/><path d="M16 12C12 4.500 4.500 2 2.500 6.500 1 11 8.500 14 16 12z"/><path d="M16 12c4-7.500 11.500-10 13.500-5.500C31 11 23.500 14 16 12z"/><rect x="13" y="9" width="6" height="6" rx="2.200"/></g><path d="M6 6.500c2.200-.8 4.500.2 6 2M26 6.500c-2.200-.8-4.500.2-6 2" fill="none" stroke="#FFF3C4" stroke-width="1.100" stroke-linecap="round"/></svg>');
    const svg = el.querySelector('.vc-hrb'), ps = [...svg.querySelectorAll('path')], bow = el.querySelector('.vc-hbow');
    let t = 0, held = false, tied = false, sz = '', kbd = 0;
    const shape = () => {
      const w = el.offsetWidth, h = el.offsetHeight; if (!w || sz === w + 'x' + h) return; sz = w + 'x' + h;
      const i = 1.75, r = Math.max(2, Math.min(parseFloat(root.getComputedStyle(el).borderTopLeftRadius) || 14, h / 2) - i), m = w / 2;
      const a = `M${m} ${h - i}H${w - i - r}a${r} ${r} 0 0 0 ${r} ${-r}V${i + r}a${r} ${r} 0 0 0 ${-r} ${-r}H${m}`, b = `M${m} ${h - i}H${i + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${i + r}a${r} ${r} 0 0 1 ${r} ${-r}H${m}`;
      svg.setAttribute('viewBox', `0 0 ${w} ${h}`); ps[0].setAttribute('d', a); ps[1].setAttribute('d', b); ps[2].setAttribute('d', a); ps[3].setAttribute('d', b);
    };
    const set = (off, dur, ease) => ps.forEach(p => { p.style.transition = dur ? `stroke-dashoffset ${dur}ms ${ease}` : 'none'; p.style.strokeDashoffset = off; });
    const done = () => {
      tied = true; held = false; el.dataset.held = false; el.dataset.tied = true; set(0, 0);
      if (el.dataset.done) roll(lb, el.dataset.done, 1);
      if (!RM()) {
        const [x, y] = centre(bow, el);
        sparks(el, x, y, { n: 10, spread: 28, max: 5.5, delay: 120 }); ring(el, x, y, { r: 20, dur: 650, delay: 80 });
        el.animate([{ scale: .972 }, { scale: 1.04, offset: .4 }, { scale: 1 }], { duration: 560, easing: 'ease-out' });
      }
      emit(el, true);
    };
    const start = quick => {
      if (tied || held) return; shape(); held = true; el.dataset.held = true;
      const left = Math.max(.05, Math.min(1, parseFloat(root.getComputedStyle(ps[0]).strokeDashoffset) || 0)), d = (quick ? 340 : ms) * left;
      if (RM()) set(left, 0); else { set(left, 0); svg.getBoundingClientRect(); set(0, d, 'linear'); }
      t = setTimeout(done, d);
    };
    const stop = () => {
      if (!held || tied) return; held = false; el.dataset.held = false; clearTimeout(t);
      const at = root.getComputedStyle(ps[0]).strokeDashoffset; set(at, 0); svg.getBoundingClientRect(); set(1, RM() ? 0 : 420, 'cubic-bezier(.3,1.2,.5,1)');
      if (!RM()) lb.animate([{ translate: '0 0' }, { translate: '-3px 0' }, { translate: '2.5px 0' }, { translate: '-1px 0' }, { translate: '0 0' }], { duration: 300, easing: 'ease-out' });
    };
    el.addEventListener('pointerdown', e => { if (!e.button) start(); });
    for (const n of ['pointerup', 'pointercancel', 'pointerleave', 'blur']) el.addEventListener(n, stop);
    el.addEventListener('keydown', e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); kbd = Date.now(); if (!e.repeat) start(); });
    el.addEventListener('keyup', e => { if (e.key !== ' ' && e.key !== 'Enter') return; e.preventDefault(); kbd = Date.now(); stop(); });
    el.addEventListener('click', e => { if (e.detail === 0 && !held && !tied && Date.now() - kbd > 500) start(true); });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.vcReset = () => { clearTimeout(t); tied = held = false; el.dataset.tied = false; el.dataset.held = false; set(1, RM() ? 0 : 520, 'ease-in-out'); roll(lb, idle, -1); };
  };
  /* Copy: no two snowflakes are alike, until you copy one. */
  W.copy = function (el) {
    const idle = el.textContent.trim(), say = el.dataset.done || 'Copied'; el.textContent = '';
    el.insertAdjacentHTML('beforeend', '<svg class="vc-cic" viewBox="0 0 20 20" aria-hidden="true"><rect class="vc-cb" x="2.300" y="2.300" width="10.700" height="10.700" rx="2.800"/><g class="vc-cf vc-cf2"><path d="M7.650 4.650v6M5.050 6.150l5.200 3M10.250 6.150l-5.200 3"/></g><rect class="vc-ct" x="6.700" y="6.700" width="11" height="11" rx="2.800"/><g class="vc-cf vc-cf1"><path d="M12.200 9.200v6M9.600 10.700l5.200 3M14.800 10.700l-5.200 3"/></g><path class="vc-ck" pathLength="1" d="M9.700 12.400l1.900 1.900 3.300-3.900"/></svg>');
    let lb = null, t = 0;
    if (idle) { lb = D.createElement('span'); lb.className = 'vc-lb'; lb.setAttribute('aria-hidden', 'true'); el.appendChild(lb);
      lb.textContent = say.length > idle.length ? say : idle; if (el.offsetWidth) el.style.minWidth = el.offsetWidth + 'px'; lb.textContent = ''; roll(lb, idle, 1);
      if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', idle); }
    else { el.dataset.icon = true; if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', 'Copy'); }
    const sr = D.createElement('span'); sr.setAttribute('aria-live', 'polite'); sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap'; el.appendChild(sr);
    const text = () => { if (el.dataset.copy != null) return el.dataset.copy; const f = el.dataset.from && D.querySelector(el.dataset.from); return f ? ('value' in f ? f.value : f.textContent.trim()) : ''; };
    const old = s => new Promise((yes, no) => { const ta = D.createElement('textarea'); ta.value = s; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:0;top:0;opacity:0'; D.body.appendChild(ta); ta.select(); let r = false; try { r = D.execCommand('copy'); } catch (e) { } ta.remove(); el.focus({ preventScroll: true }); r ? yes() : no(); });
    const put = s => { const c = root.navigator.clipboard; return c && c.writeText ? c.writeText(s).catch(() => old(s)) : old(s); };
    const rest = () => { delete el.dataset.ok; delete el.dataset.no; if (lb) roll(lb, idle, -1); sr.textContent = ''; };
    const good = () => { clearTimeout(t); const again = el.dataset.ok; delete el.dataset.no; el.dataset.ok = true; if (lb && !again) roll(lb, say, 1); sr.textContent = say; emit(el, true);
      const [x, y] = centre(el.querySelector('.vc-cb'), el);
      ring(el, x, y, { r: 15, dur: 650, delay: 140 }); sparks(el, x, y, { n: 5, spread: 17, min: 2.5, max: 4.5, delay: 180, from: -Math.PI * 1.2, to: -Math.PI * .3, fall: 4 });
      t = setTimeout(rest, +el.dataset.ms || 1800); };
    const bad = () => { clearTimeout(t); const m = el.dataset.fail || 'Failed'; delete el.dataset.ok; el.dataset.no = true; if (lb) roll(lb, m, 1); sr.textContent = m; emit(el, false);
      if (!RM()) el.animate([{ translate: '0' }, { translate: '-4px' }, { translate: '3px' }, { translate: '-2px' }, { translate: '0' }], { duration: 320 });
      t = setTimeout(rest, 1800); };
    el.addEventListener('click', () => { if (el.disabled) return; put(text()).then(good, bad); });
  };

  /* Drop zone: the file goes down the chimney. */
  W.drop = function (el) {
    const idle = el.dataset.label || 'Drop a file', hint = el.dataset.hint || 'or tap to browse';
    el.innerHTML = `<input class="vc-dfi" type="file"${el.dataset.accept ? ` accept="${el.dataset.accept}"` : ''}${el.hasAttribute('data-multiple') ? ' multiple' : ''} aria-label="${idle}"><span class="vc-dart"><svg width="60" height="62" viewBox="0 0 60 62" aria-hidden="true"><circle class="vc-dgl" cx="30" cy="15" r="17" fill="url(#vhalo)"/><path d="M0 62L0 53 30 38 60 53v9z" fill="#3D4C73"/><path d="M0 62v-3.500l60 0V62z" fill="#33405F"/><path d="M19 21h22v27H19z" fill="#B5553D" filter="url(#vbrushS)"/><path d="M19 29h22M19 37h22M19 45h22M26 21v8M34 29v8M26 37v8M34 45v3" stroke="#D98A70" stroke-width=".900" opacity=".75"/><path d="M-1 54.500C8 48 19 43.500 30 38c11 5.500 22 10 31 16.500-9-2.500-20-5.500-31-9.500-11 4-22 7-31 9.500z" fill="#fff"/><path d="M19 46.500c3.500-1.800 7.500-2.300 11-2.300s7.500.500 11 2.300v2.500H19z" fill="#fff"/><g class="vc-drim"><rect x="16" y="16" width="28" height="7" rx="1.800" fill="#963F2C"/><path d="M15.500 17.500c1-4.500 5.500-6.500 9-5.500 2.500-3 8.500-3 11 0 3.500-1 8 1 9 5.500-4 1.500-8.500 1.300-14.500 1.300S19.500 19 15.500 17.500z" fill="#fff"/><path d="M19 17.300c3.500 1 7 1.200 11 1.200s7.500-.200 11-1.200" fill="none" stroke="#D5DEF5" stroke-width="1" stroke-linecap="round"/></g></svg><i class="vc-dgd"></i></span><svg class="vc-dic" viewBox="0 0 36 36" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path class="a" d="M18 24V8m0 0l-6 6m6-6l6 6"/><path class="b" d="M11 16.500l5 5 9.500-11"/><path d="M7 23v4a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2v-4"/></g></svg><span class="vc-dtx"><b></b><small aria-live="polite"></small></span><button class="vc-dx" type="button" aria-label="Remove file"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.500 2.500l7 7M9.500 2.500l-7 7" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/></svg></button>`;
    const inp = el.querySelector('.vc-dfi'), art = el.querySelector('.vc-dart'), lb = el.querySelector('.vc-dtx b'), sm = el.querySelector('.vc-dtx small'), x = el.querySelector('.vc-dx');
    roll(lb, idle, 1); sm.textContent = hint; smoke(art, 30, 9, { n: 3, d: 5.1, dx: 5, s: 7 });
    let depth = 0;
    const size = b => b == null ? '' : b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
    const take = (name, bytes, px, py, value) => {
      delete el.dataset.over; depth = 0; el.dataset.full = true; inp.disabled = true; roll(lb, name, 1); sm.textContent = [el.dataset.done || 'Delivered', size(bytes)].filter(Boolean).join(', ');
      emit(el, value ?? name);
      if (RM() || root.getComputedStyle(art).display === 'none') return;
      const [ax, ay] = centre(art, el), tx = ax, ty = ay - 22, w = el.offsetWidth; if (px == null) { px = Math.min(w - 30, ax + 120); py = ty + 34; }
      const pk = D.createElement('i'); pk.className = 'vc-dpk'; el.appendChild(pk);
      pk.animate([{ transform: `translate(${px}px,${py}px) rotate(-20deg) scale(.6)`, opacity: 0, easing: 'cubic-bezier(.2,.6,.4,1)' }, { transform: `translate(${(px + tx) / 2}px,${Math.min(py, ty) - 22}px) rotate(120deg) scale(1.1)`, opacity: 1, offset: .5, easing: 'cubic-bezier(.5,0,.9,.6)' }, { transform: `translate(${tx}px,${ty}px) rotate(180deg) scale(.9)`, opacity: 1, offset: .82 }, { transform: `translate(${tx}px,${ty + 13}px) rotate(180deg) scale(.55,.8)`, opacity: 0 }], { duration: 640 }).onfinish = () => {
        pk.remove(); puff(el, tx, ty - 4, { n: 3 }); flakes(el, tx - 12, ty + 3, { w: 24, n: 5, drop: 22 }); sparks(el, tx, ty - 2, { n: 6, spread: 20, min: 2.5, max: 5, from: -Math.PI * .95, to: -Math.PI * .05, fall: 3, delay: 60 });
        el.querySelector('.vc-drim').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16,.84)', offset: .3 }, { transform: 'scale(.95,1.08)', offset: .62 }, { transform: 'scale(1)' }], { duration: 460, easing: 'ease-out' }); };
    };
    const files = (fl, px, py) => { if (!fl || !fl.length) return; const n = fl.length; take(n > 1 ? `${fl[0].name} and ${n - 1} more` : fl[0].name, [...fl].reduce((a, f) => a + f.size, 0), px, py, fl); };
    const local = e => { const r = el.getBoundingClientRect(), z = zf(el); return [(e.clientX - r.left) / z, (e.clientY - r.top) / z]; };
    el.addEventListener('dragenter', e => { e.preventDefault(); if (el.dataset.full) return; depth++; el.dataset.over = true; lb.dataset.t !== 'Let go' && roll(lb, 'Let go', 1); });
    el.addEventListener('dragover', e => { e.preventDefault(); });
    el.addEventListener('dragleave', () => { if (el.dataset.full) return; if (--depth <= 0) { depth = 0; delete el.dataset.over; roll(lb, idle, -1); } });
    el.addEventListener('drop', e => { e.preventDefault(); if (el.dataset.full) return; const fl = e.dataTransfer && e.dataTransfer.files; if (!fl || !fl.length) { depth = 0; delete el.dataset.over; roll(lb, idle, -1); return; } files(fl, ...local(e)); });
    inp.addEventListener('change', () => files(inp.files));
    el.vcReset = () => { delete el.dataset.full; delete el.dataset.over; depth = 0; inp.disabled = false; inp.value = ''; roll(lb, idle, -1); sm.textContent = hint; };
    el.vcTake = (name, bytes) => { if (!el.dataset.full) take(name, bytes); };
    x.addEventListener('click', e => { e.preventDefault(); e.stopPropagation(); const [cx, cy] = centre(x, el); flakes(el, cx, cy, { n: 4, drop: 20 }); el.vcReset(); emit(el, null); inp.focus(); });
  };

  /* Password field: a nutcracker keeps it. Eyes shut and teeth clenched while it is hidden; he opens both to read it out. */
  W.secret = function (el) {
    const inp = el.querySelector('input'); if (!inp) return;
    inp.type = 'password'; inp.setAttribute('autocapitalize', 'off'); inp.setAttribute('spellcheck', 'false'); if (!inp.placeholder) inp.placeholder = ' ';
    el.insertAdjacentHTML('afterbegin', '<span class="vc-sgw" aria-hidden="true"><i class="vc-sgl"></i></span>');
    el.insertAdjacentHTML('beforeend', '<span class="vc-caps" aria-hidden="true">Caps</span><button class="vc-nut" type="button" aria-pressed="false" aria-label="Show password">'
      + '<svg class="vc-nh" viewBox="0 0 26 38" aria-hidden="true"><path d="M6.800 38V30q0-2.400 2.400-2.400h7.600q2.400 0 2.400 2.400v8Z" fill="var(--coat)"/><circle cx="13" cy="35.800" r=".9" fill="#F2B33D"/>'
      + '<path d="M7.400 13.700H6.300q-1.900 3.600-.7 7.800l1.800-.9ZM18.600 13.700h1.100q1.900 3.600.7 7.800l-1.800-.9Z" fill="#F6F2EA" stroke="#D5CDBE" stroke-width=".4"/>'
      + '<rect x="9.700" y="22.400" width="6.600" height="6" rx="1.400" fill="#5C1B1B"/><ellipse cx="13" cy="27.300" rx="2.300" ry="1.300" fill="#C8504A"/>'
      + '<g class="vc-nj"><rect x="8" y="23" width="10" height="3.800" rx="1.300" fill="#EBB88F"/><path d="M8 26.100h10q.3 4.200-5 5.800-5.300-1.600-5-5.800Z" fill="#F6F2EA" stroke="#D5CDBE" stroke-width=".4"/><path d="M11.200 27.600v1.500M13 27.900v2M14.800 27.600v1.500" stroke="#D5CDBE" stroke-width=".5" stroke-linecap="round"/></g>'
      + '<rect x="7.200" y="13.400" width="11.600" height="9.700" rx="1.200" fill="#F3C9A5"/><circle cx="9" cy="19.300" r="1.500" fill="#E8846F" opacity=".55"/><circle cx="17" cy="19.300" r="1.500" fill="#E8846F" opacity=".55"/>'
      + '<rect x="9.600" y="21.100" width="6.800" height="2" rx=".3" fill="#fff"/><path d="M11.300 21.100v2M13 21.100v2M14.700 21.100v2" stroke="#CDBFAE" stroke-width=".45"/>'
      + '<circle cx="13" cy="19" r="1.050" fill="#E3A07C"/>'
      + '<path d="M13 20.300q-2.300 2.300-5.600.7 2.500-.3 3.500-1.900 1.100.6 2.100.6 1 0 2.100-.6 1 1.600 3.500 1.900-3.300 1.600-5.600-.7Z" fill="#F6F2EA" stroke="#D5CDBE" stroke-width=".35"/>'
      + '<ellipse class="vc-ne" cx="10.400" cy="17" rx="1.150" ry="1.250" fill="#1B1C22"/><ellipse class="vc-ne" cx="15.600" cy="17" rx="1.150" ry="1.250" fill="#1B1C22"/><circle class="vc-ng" cx="10.800" cy="16.600" r=".4" fill="#fff"/><circle class="vc-ng" cx="16" cy="16.600" r=".4" fill="#fff"/>'
      + '<path class="vc-nb" d="M9 15.200h2.800" stroke="#3A2A25" stroke-width="1.100" stroke-linecap="round"/><path class="vc-nb" d="M14.200 15.200h2.800" stroke="#3A2A25" stroke-width="1.100" stroke-linecap="round"/>'
      + '<path class="vc-np" d="M13 4.600c-2.300-.7-2.300-3.200 0-4.200 2.300 1 2.300 3.500 0 4.200Z" fill="var(--plume)"/>'
      + '<path d="M7.200 12.400V6q0-2.200 2.200-2.200h7.200q2.200 0 2.200 2.200v6.400Z" fill="var(--hat)"/><rect x="7.200" y="9.500" width="11.600" height="2" fill="#F2B33D"/><path d="M13 5.200l1.500 1.600-1.500 1.600-1.500-1.600Z" fill="#F2B33D"/><rect x="5.600" y="12" width="14.800" height="1.700" rx=".85" fill="var(--brim)"/></svg>'
      + '<svg class="vc-eye" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"><path d="M1.800 10S4.800 4.500 10 4.500 18.200 10 18.200 10 15.200 15.500 10 15.500 1.800 10 1.800 10Z"/><circle cx="10" cy="10" r="2.500"/><path class="vc-es" pathLength="1" d="M3.500 3.500l13 13"/></svg>'
      + '</button><span aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"></span>');
    const nut = el.querySelector('.vc-nut'), head = el.querySelector('.vc-nh'), jaw = el.querySelector('.vc-nj'), gl = el.querySelector('.vc-sgl'), sr = el.lastElementChild;
    let shown = false, t = 0;
    const set = (on, user) => {
      if (on === shown) return; shown = on;
      const a = inp.selectionStart, b = inp.selectionEnd, had = D.activeElement === inp;
      inp.type = on ? 'text' : 'password';
      if (had) { try { inp.setSelectionRange(a, b); } catch (e) { } }
      el.toggleAttribute('data-shown', on); nut.setAttribute('aria-pressed', on); nut.setAttribute('aria-label', on ? 'Hide password' : 'Show password');
      sr.textContent = on ? 'Password shown' : 'Password hidden';
      if (user) emit(el, on);
      if (!user || RM()) return;
      const [x, y] = centre(nut, el);
      if (on) {
        head.animate([{ translate: '0 0' }, { translate: '0 -2.5px', offset: .3 }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
        sparks(el, x, y + 8, { n: 4, spread: 13, min: 2, max: 3.5, delay: 110, from: Math.PI * .75, to: Math.PI * 1.2, fall: 5 });
        gl.animate([{ transform: 'translateX(-120%) skewX(-18deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateX(480%) skewX(-18deg)', opacity: 0 }], { duration: 720, easing: 'ease-out' });
      } else {
        head.animate([{ translate: '0 0' }, { translate: '0 1.6px', offset: .4 }, { translate: '0 0' }], { duration: 260, delay: 110, easing: 'ease-out' });
        ring(el, x, y + 7, { r: 10, dur: 420, delay: 130, op: .5 });
      }
    };
    nut.addEventListener('mousedown', e => e.preventDefault());
    nut.addEventListener('click', () => set(!shown, true));
    inp.addEventListener('input', () => { if (el.dataset.no) { delete el.dataset.no; clearTimeout(t); }
      if (RM()) return;
      if (shown) jaw.animate([{ translate: '0 0' }, { translate: '0 -2.2px', offset: .4 }, { translate: '0 0' }], { duration: 170, easing: 'ease-out' });
      else head.animate([{ rotate: '0deg' }, { rotate: '2.5deg', offset: .4 }, { rotate: '0deg' }], { duration: 200, easing: 'ease-out' }); });
    const caps = e => { if (!e.getModifierState) return; const on = e.getModifierState('CapsLock'); if (on && !el.hasAttribute('data-caps')) sr.textContent = 'Caps lock is on'; el.toggleAttribute('data-caps', on); };
    inp.addEventListener('keydown', caps); inp.addEventListener('keyup', caps); inp.addEventListener('blur', () => el.removeAttribute('data-caps'));
    el.vcShow = on => set(!!on, false);
    el.vcNo = msg => { clearTimeout(t); el.dataset.no = true; sr.textContent = msg || 'That password is not right'; t = setTimeout(() => { delete el.dataset.no; }, 1800);
      if (RM()) return;
      head.animate([{ rotate: '0deg' }, { rotate: '-12deg' }, { rotate: '10deg' }, { rotate: '-8deg' }, { rotate: '5deg' }, { rotate: '0deg' }], { duration: 600, easing: 'ease-in-out' });
      el.animate([{ translate: '0' }, { translate: '-4px' }, { translate: '3px' }, { translate: '-2px' }, { translate: '0' }], { duration: 320 }); };
  };

  /* Search: a magnifier with a candy-cane handle and a snowflake under the glass. */
  W.search = function (el) {
    const inp = el.querySelector('input'); if (!inp) return;
    inp.type = 'search'; inp.setAttribute('enterkeyhint', 'search'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('spellcheck', 'false'); if (!inp.placeholder) inp.placeholder = 'Search';
    const flake = [0, 60, 120].map(a => `<path d="M11.500 7.300v8.400M11.500 8.600l-1.300-1.200M11.500 8.600l1.300-1.200M11.500 14.400l-1.300 1.200M11.500 14.400l1.300 1.200" transform="rotate(${a} 11.500 11.500)"/>`).join('');
    el.insertAdjacentHTML('afterbegin', '<span class="vc-sgw" aria-hidden="true"><i class="vc-sgl"></i></span><span class="vc-mg" aria-hidden="true"><svg viewBox="0 0 28 28">'
      + '<g class="vc-mq"><path d="M16.700 16.700l8.300 8.300" stroke="#8E93A8" stroke-width="5" stroke-linecap="round" opacity=".3"/><path d="M16.500 16.500l8.300 8.300" stroke="#FFFDF8" stroke-width="4" stroke-linecap="round"/><path d="M17.300 17.300l7.600 7.600" stroke="#D92F27" stroke-width="4" stroke-dasharray="1.900 2.200"/>'
      + '<g transform="scale(.92)"><circle cx="11.500" cy="11.500" r="7.700" fill="rgba(176,212,255,.34)"/><g class="vc-mf" fill="none" stroke-width="1.150" stroke-linecap="round">' + flake + '</g>'
      + '<circle cx="11.500" cy="11.500" r="7.700" fill="none" stroke="#C98A12" stroke-width="2.700"/><circle cx="11.500" cy="11.500" r="7.700" fill="none" stroke="#F2C14E" stroke-width="1.700"/><path d="M6.600 9.300a5.400 5.400 0 0 1 3.300-3" fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" opacity=".9"/>'
      + '<path class="vc-mz" d="M5.500 13.500L13.500 5.500" stroke="#fff" stroke-width="2.600" stroke-linecap="round"/></g></g>'
      + '<g class="vc-mp" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7"/><path d="M17.300 17.300l6 6"/></g></svg></span>');
    el.insertAdjacentHTML('beforeend', '<span class="vc-sn" aria-hidden="true"></span><button class="vc-sx" type="button" aria-label="Clear search">'
      + '<svg viewBox="0 0 18 18" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round"><g class="vc-sxf" stroke-width="1.500">' + [0, 60, 120].map(a => `<path d="M9 2.200v13.600M9 4.300l-1.700-1.500M9 4.300l1.700-1.500M9 13.700l-1.700 1.500M9 13.700l1.700 1.500" transform="rotate(${a} 9 9)"/>`).join('') + '</g><path class="vc-sxp" d="M4.500 4.500l9 9M13.500 4.500l-9 9" stroke-width="1.800"/></svg>'
      + '</button><span aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"></span>');
    const mg = el.querySelector('.vc-mg'), svg = mg.firstChild, mz = el.querySelector('.vc-mz'), sx = el.querySelector('.vc-sx'), sn = el.querySelector('.vc-sn'), gl = el.querySelector('.vc-sgl'), sr = el.lastElementChild;
    let turn = 0, cnt = null;
    const sync = () => el.toggleAttribute('data-has', !!inp.value);
    el.vcBusy = on => { el.toggleAttribute('data-busy', !!on); if (on) sr.textContent = 'Searching'; };
    el.vcCount = n => {
      const was = cnt; cnt = n == null ? null : +n;
      if (cnt == null) { el.removeAttribute('data-count'); return; }
      el.dataset.count = cnt; roll(sn, cnt ? String(cnt) : 'None', was != null && cnt < was ? -1 : 1);
      sr.textContent = cnt ? cnt + (cnt === 1 ? ' result' : ' results') : 'No results';
      if (RM()) return;
      const [x, y] = centre(mg, el);
      if (cnt) { if (was !== cnt) { sparks(el, x - 2, y - 2, { n: 4, spread: 12, min: 2, max: 3.4 }); ring(el, x - 2, y - 2, { r: 12, dur: 520, op: .6 }); } }
      else svg.animate([{ rotate: '0deg' }, { rotate: '-14deg' }, { rotate: '11deg' }, { rotate: '-7deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 560, easing: 'ease-in-out' });
    };
    const clear = () => {
      if (!inp.value) return; inp.value = ''; sync(); el.vcBusy(false); el.vcCount(null); emit(el, ''); inp.focus(); sr.textContent = 'Search cleared';
      if (RM()) return;
      gl.animate([{ transform: 'translateX(480%) skewX(18deg)', opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'translateX(-120%) skewX(18deg)', opacity: 0 }], { duration: 520, easing: 'ease-out' });
      const [x, y] = centre(sx, el); flakes(el, x - 9, y - 4, { w: 18, n: 5, drop: 18 });
      svg.animate([{ translate: '0 0' }, { translate: '0 -3px', offset: .35 }, { translate: '0 0' }], { duration: 420, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    };
    inp.addEventListener('input', () => {
      sync(); turn += 60; el.style.setProperty('--mr', turn + 'deg'); if (!inp.value) { el.vcBusy(false); el.vcCount(null); } emit(el, inp.value);
      if (!RM()) mz.animate([{ opacity: 0, transform: 'translate(-4px,4px)' }, { opacity: .85, offset: .4 }, { opacity: 0, transform: 'translate(5px,-5px)' }], { duration: 380, easing: 'ease-out' });
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Escape' && inp.value) { e.preventDefault(); clear(); } });
    sx.addEventListener('mousedown', e => e.preventDefault()); sx.addEventListener('click', clear);
    sync();
  };

  W.tags = function (el) {
    let inp = el.querySelector('input'); if (!inp) { inp = D.createElement('input'); el.appendChild(inp); }
    inp.setAttribute('enterkeyhint', 'done'); inp.setAttribute('autocomplete', 'off'); inp.setAttribute('autocapitalize', 'words'); inp.setAttribute('spellcheck', 'false');
    if (!inp.getAttribute('aria-label')) inp.setAttribute('aria-label', el.getAttribute('aria-label') ? 'Add to ' + el.getAttribute('aria-label').toLowerCase() : 'Add');
    el.setAttribute('role', 'group');
    const max = +el.dataset.max || 0, COL = [['#C8232C', '#fff'], ['#1F7A54', '#fff'], ['#FFF1D0', '#4A3413']]; let k = 0, armed = null;
    const sr = D.createElement('div'); sr.setAttribute('aria-live', 'polite'); sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    const tags = () => [...el.querySelectorAll('.vc-gt:not(.out)')], names = () => tags().map(t => t.dataset.v);
    /* whatever moves when a tag comes or goes slides to its new place instead of jumping */
    const flip = fn => { const items = [...tags(), inp], a = items.map(n => n.getBoundingClientRect()); fn(); if (RM()) return; const z = zf(el);
      items.forEach((n, i) => { if (!n.isConnected || n.classList.contains('out')) return; const b = n.getBoundingClientRect(), dx = (a[i].left - b.left) / z, dy = (a[i].top - b.top) / z;
        if (Math.abs(dx) + Math.abs(dy) > .5) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 400, easing: 'cubic-bezier(.3,1.25,.5,1)' }); }); };
    const disarm = () => { if (armed) armed.classList.remove('arm'); armed = null; };
    const wag = t => { if (!RM()) t.animate([{ transform: 'skewX(0deg)' }, { transform: 'skewX(-11deg)' }, { transform: 'skewX(8deg)' }, { transform: 'skewX(-5deg)' }, { transform: 'skewX(2.5deg)' }, { transform: 'skewX(0deg)' }], { duration: 620, easing: 'ease-in-out' }); };
    const remove = t => { const wasArm = t === armed; armed = null; const name = t.dataset.v, x = t.offsetLeft, y = t.offsetTop;
      flip(() => { t.classList.add('out'); if (!wasArm) t.classList.remove('arm'); t.style.position = 'absolute'; t.style.left = x + 'px'; t.style.top = y + 'px'; t.style.pointerEvents = 'none'; });
      if (RM()) t.remove(); else { const from = getComputedStyle(t).transform; t.classList.remove('arm'); t.style.transformOrigin = '8px -3px'; t.style.transition = 'none'; t.animate([{ transform: from === 'none' ? 'rotate(0deg)' : from, opacity: 1 }, { transform: 'translateY(2px) rotate(13deg)', opacity: 1, offset: .25 }, { transform: 'translateY(32px) rotate(27deg)', opacity: 0 }], { duration: 460, easing: 'cubic-bezier(.5,0,.9,.5)', fill: 'forwards' }).onfinish = () => t.remove(); }
      sr.textContent = name + ' removed'; inp.focus(); emit(el, names()); };
    const make = name => { const t = D.createElement('span'); t.className = 'vc-gt'; t.dataset.v = name; const c = COL[k++ % 3]; t.style.setProperty('--c', c[0]); t.style.setProperty('--tc', c[1]);
      t.innerHTML = '<i class="vc-gh"></i><i class="vc-gh"></i><span class="vc-gn"></span><button class="vc-gx" type="button"><svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true"><path d="M1 1l6 6M7 1L1 7" stroke="currentColor" stroke-width="1.700" stroke-linecap="round"/></svg></button>';
      t.querySelector('.vc-gn').textContent = name; const x = t.querySelector('.vc-gx'); x.setAttribute('aria-label', 'Remove ' + name); x.addEventListener('click', e => { e.stopPropagation(); remove(t); });
      return t; };
    const add = (raw, user) => { const name = String(raw).replace(/,/g, ' ').replace(/\s+/g, ' ').trim(); if (!name) return '';
      const dup = tags().find(t => t.dataset.v.toLowerCase() === name.toLowerCase());
      if (dup) { if (user) { wag(dup); sr.textContent = name + ' is already on the list'; } return 'dup'; }
      if (max && tags().length >= max) { if (user) { const l = tags().pop(); if (l) wag(l); sr.textContent = 'The list is full'; } return 'full'; }
      const t = make(name);
      if (!user) { el.insertBefore(t, inp); return 'ok'; }
      flip(() => el.insertBefore(t, inp)); sr.textContent = name + ' added';
      if (!RM()) { t.animate([{ transform: 'translateY(-8px) scaleY(.45)', opacity: 0 }, { transform: 'translateY(0) scaleY(1) skewX(-10deg)', opacity: 1, offset: .32 }, { transform: 'skewX(7deg)', offset: .55 }, { transform: 'skewX(-4deg)', offset: .75 }, { transform: 'skewX(2deg)', offset: .9 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
        t.querySelectorAll('.vc-gh').forEach((g, i) => g.animate([{ transform: 'translateY(-9px)', opacity: 0 }, { transform: 'translateY(1px)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 300, delay: 60 + i * 90, easing: 'ease-out', fill: 'backwards' }));
        const [x, y] = centre(t, el); sparks(el, x, y - 15, { n: 3, spread: 11, min: 2, max: 3, delay: 220 }); }
      emit(el, names()); return 'ok'; };
    const take = () => { if (add(inp.value, true) !== 'full') inp.value = ''; };
    [...el.querySelectorAll(':scope > span')].forEach(sp => { const n = sp.textContent; sp.remove(); add(n, false); });
    el.appendChild(sr);
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ',') { if (inp.value.trim() || e.key === ',') e.preventDefault(); disarm(); take(); return; }
      if (e.key === 'Backspace' && !inp.value) { const l = tags().pop(); if (!l) return; e.preventDefault(); if (armed === l) remove(l); else { armed = l; l.classList.add('arm'); sr.textContent = 'Press backspace again to remove ' + l.dataset.v; } return; }
      if (e.key === 'Escape' || e.key.length === 1) disarm(); });
    inp.addEventListener('input', () => { disarm(); if (inp.value.indexOf(',') < 0) return; const parts = inp.value.split(','), last = parts.pop(); parts.forEach(p => add(p, true)); inp.value = last.replace(/^\s+/, ''); });
    inp.addEventListener('blur', () => { disarm(); if (inp.value.trim()) take(); });
    el.addEventListener('click', e => { if (e.target === el) inp.focus(); });
    el.vcSet = list => { disarm(); tags().forEach(t => t.remove()); (list || []).forEach(n => add(n, false)); };
    el.vcAdd = n => add(n, true) === 'ok';
  };
  /* A row you swipe away. It rides on sled runners; pull it left and it leaves a track in the snow. */
  W.swipe = function (el) {
    const label = el.dataset.label || 'Remove', name = el.getAttribute('aria-label') || el.textContent.trim().replace(/\s+/g, ' ');
    const body = D.createElement('div'); body.className = 'vc-wb'; while (el.firstChild) body.appendChild(el.firstChild);
    body.insertAdjacentHTML('beforeend', '<i class="vc-wt"></i><i class="vc-wr"></i><svg class="vc-wn" viewBox="0 0 16 20" aria-hidden="true"><path d="M15 17.450H9C2.300 17.450 1.300 8.600 6 6.300C9.200 4.800 11.700 7.900 9.700 10" fill="none" stroke="#C8232C" stroke-width="2.500" stroke-linecap="round"/><path d="M4.200 13.500C3 10.800 4.300 8 6.600 7.200" fill="none" stroke="#F58A84" stroke-width=".8" stroke-linecap="round"/></svg>');
    el.innerHTML = '<span class="vc-wu"><i class="vc-wv"></i><button class="vc-wx" type="button"><i><svg viewBox="0 0 16 16" aria-hidden="true"><path class="vc-wl" d="M2.700 4.300H13.300M6.200 4.200V2.900Q6.200 2.200 6.900 2.200H9.100Q9.800 2.200 9.800 2.900V4.200" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round"/><path d="M4 6.300L4.600 12.700Q4.700 13.700 5.700 13.700H10.300Q11.300 13.700 11.400 12.700L12 6.300M6.800 7.300V11.200M9.200 7.300V11.200" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/></svg></i></button></span>';
    el.appendChild(body); el.removeAttribute('aria-label');
    const btn = el.querySelector('.vc-wx'); btn.setAttribute('aria-label', label + ' ' + name);
    const OPEN = -64; let x = 0, base = 0, x0 = 0, y0 = 0, st = 0, pid = 0, lx = 0, lt = 0, v = 0, gone = false, moved = false;
    const put = nx => { x = nx; el.style.setProperty('--x', nx.toFixed(1) + 'px'); };
    const rest = to => { el.classList.toggle('open', to !== 0); el.classList.remove('over'); el.style.removeProperty('--tl'); put(to); };
    const away = () => {
      if (gone) return; gone = true; const w = el.clientWidth, h = el.offsetHeight, had = D.activeElement === btn, q = RM();
      el.classList.remove('drag', 'open', 'over'); el.style.removeProperty('--tl'); el.classList.add('out');
      if (!q) sparks(el, Math.max(18, w + x - 8), h - 9, { n: 5, spread: 15, min: 2, max: 3.6, from: -Math.PI * .45, to: Math.PI * .2, colors: ['#FFFFFF', '#DCE8FB', '#FFD45E'] });
      const end = () => { el.classList.add('gone'); el.style.removeProperty('height');
        if (had) { const all = [...(el.parentNode ? el.parentNode.querySelectorAll('.vc-swipe:not(.gone) .vc-wx') : [])]; const nx = all.find(b => el.compareDocumentPosition(b) & 4) || all[all.length - 1]; if (nx) nx.focus(); }
        emit(el, true); };
      if (q) { end(); return; }
      el.style.overflow = 'hidden';
      el.animate([{ height: h + 'px', opacity: 1 }, { height: h + 'px', opacity: 1, offset: .5 }, { height: '0px', opacity: 0 }], { duration: 640, easing: 'cubic-bezier(.4,0,.2,1)' }).onfinish = () => { el.style.overflow = ''; end(); };
    };
    body.addEventListener('pointerdown', e => { if (gone || (e.button && e.pointerType === 'mouse')) return; st = 1; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY; base = x; lx = e.clientX; lt = e.timeStamp; v = 0; moved = false; });
    body.addEventListener('pointermove', e => {
      if (!st || e.pointerId !== pid) return; const z = zf(el), dx = (e.clientX - x0) / z, dy = (e.clientY - y0) / z;
      if (st === 1) { if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) { if (Math.abs(dy) > 12) st = 0; return; } st = 2; moved = true; try { body.setPointerCapture(pid); } catch (_) {} el.classList.add('drag'); }
      const dt = Math.max(1, e.timeStamp - lt); v = v * .6 + ((e.clientX - lx) / z / dt) * .4; lx = e.clientX; lt = e.timeStamp;
      let nx = base + dx; if (nx > 0) nx = nx * .18; put(nx);
      el.style.setProperty('--tl', Math.max(-1.6, Math.min(1.6, v * 1.4)).toFixed(2) + 'deg'); el.classList.toggle('over', nx < -el.clientWidth * .5);
    });
    const up = e => { if (!st || e.pointerId !== pid) return; const was = st; st = 0; if (was !== 2) return; el.classList.remove('drag');
      const w = el.clientWidth; if (e.type === 'pointerup' && (x < -w * .5 || (v < -.55 && x < -28))) away(); else rest(e.type === 'pointerup' && x < -34 ? OPEN : 0); };
    body.addEventListener('pointerup', up); body.addEventListener('pointercancel', up);
    body.addEventListener('click', e => { if (moved) { moved = false; e.preventDefault(); e.stopPropagation(); return; } if (el.classList.contains('open')) rest(0); }, true);
    btn.addEventListener('focus', () => { if (!gone && btn.matches(':focus-visible')) rest(OPEN); });
    btn.addEventListener('blur', () => { if (!gone && !st) rest(0); });
    btn.addEventListener('keydown', e => { if (e.key === 'Escape') { rest(0); btn.blur(); } });
    btn.addEventListener('click', away);
    el.vcRemove = away;
    el.vcReset = () => { if (!gone) { rest(0); return; } gone = false; el.classList.remove('gone', 'out', 'open', 'over'); put(0);
      if (RM()) return; const h = el.offsetHeight; el.style.overflow = 'hidden';
      el.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 300, easing: 'cubic-bezier(.2,.8,.2,1)' }).onfinish = () => { el.style.overflow = ''; };
      body.animate([{ transform: 'translateX(calc(-100% - 26px))' }, { transform: 'translateX(0)' }], { duration: 620, delay: 120, easing: SOFT, fill: 'backwards' });
      el.querySelector('.vc-wu').animate([{ clipPath: 'inset(0 0 0 -2px)' }, { clipPath: 'inset(0 0 0 calc(100% - 14px))' }], { duration: 620, delay: 120, easing: SOFT, fill: 'backwards' }); };
  };
  /* A list you reorder. Each row is a gift tag strung on a gold thread: lift one and it hangs from its top edge,
     leaning with the speed of the drag, while the others slide aside to make room. Set down, it swings to rest,
     its bauble throws a few sparks, and every number that changed rolls to its new place. */
  W.order = function (el) {
    const GRIP = '<svg viewBox="0 0 12 18" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="3" r="1.7"/><circle cx="9" cy="3" r="1.7"/><circle cx="3" cy="9" r="1.7"/><circle cx="9" cy="9" r="1.7"/><circle cx="3" cy="15" r="1.7"/><circle cx="9" cy="15" r="1.7"/></g></svg>';
    const sr = D.createElement('span'); sr.setAttribute('aria-live', 'polite'); sr.style.cssText = 'position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';
    const rows = () => [...el.children].filter(n => n.tagName === 'LI');
    const name = li => li.querySelector('.vc-ot').textContent.trim().replace(/\s+/g, ' ');
    for (const [i, li] of rows().entries()) {
      li.dataset.c = i % 3; const t = D.createElement('span'); t.className = 'vc-ot'; while (li.firstChild) t.appendChild(li.firstChild);
      li.innerHTML = '<span class="vc-on" aria-hidden="true"><span class="vc-onn"></span></span>'; li.appendChild(t);
      const g = D.createElement('button'); g.type = 'button'; g.className = 'vc-og'; g.setAttribute('aria-pressed', 'false'); g.innerHTML = GRIP; li.appendChild(g);
    }
    el.appendChild(sr);
    const label = () => { const all = rows(), n = all.length; all.forEach((li, i) => { const o = li.querySelector('.vc-onn'), was = +(o.dataset.t || 0);
      if (was !== i + 1) roll(o, i + 1, was && was > i + 1 ? -1 : 1); li.querySelector('.vc-og').setAttribute('aria-label', `Move ${name(li)}, ${i + 1} of ${n}`); }); };
    const say = t => { sr.textContent = ''; setTimeout(() => { sr.textContent = t; }, 30); };
    const done = (li, deg) => { const all = rows(), i = all.indexOf(li), b = li.querySelector('.vc-on');
      label(); if (!RM()) { swing(li, deg, { swings: 4, dur: 1150 }); sparks(el, b.offsetLeft + 12.5, li.offsetTop + b.offsetTop + 12.5, { n: 6, spread: 17, min: 2.6, max: 4.6 }); }
      say(`${name(li)}, now ${i + 1} of ${all.length}`); emit(el, all.map(name)); };
    const place = (li, to) => { const all = rows().filter(n => n !== li); el.insertBefore(li, all[to] || sr); };

    /* the keyboard moves a row one place at a time; the others glide to where they now belong */
    const glide = fn => { const all = rows(), z = zf(el), a = all.map(n => n.getBoundingClientRect().top); fn();
      if (RM()) return; all.forEach((n, i) => { const d = (a[i] - n.getBoundingClientRect().top) / z; if (Math.abs(d) > .5) n.animate([{ transform: `translateY(${d.toFixed(1)}px)` }, { transform: 'none' }], { duration: 520, easing: SOFT }); }); };
    let held = null, from0 = 0, moving = false;
    const grab = li => { held = li; from0 = rows().indexOf(li); li.classList.add('vc-olift'); li.querySelector('.vc-og').setAttribute('aria-pressed', 'true'); say(`${name(li)} lifted, ${from0 + 1} of ${rows().length}. Use the arrow keys to move it and Space to set it down.`); };
    const drop = (back) => { const li = held; if (!li) return; held = null; const g = li.querySelector('.vc-og');
      if (back) { const i = rows().indexOf(li); if (i !== from0) { moving = true; glide(() => place(li, from0)); g.focus(); moving = false; } }
      li.classList.remove('vc-olift'); g.setAttribute('aria-pressed', 'false');
      if (back) { label(); say(`${name(li)} put back, ${from0 + 1} of ${rows().length}`); } else done(li, 1.8); };
    el.addEventListener('keydown', e => { const g = e.target.closest && e.target.closest('.vc-og'); if (!g || !el.contains(g)) return; const li = g.parentNode;
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); held === li ? drop(false) : (held && drop(false), grab(li)); return; }
      if (e.key === 'Escape' && held) { e.preventDefault(); drop(true); return; }
      if ((e.key === 'ArrowUp' || e.key === 'ArrowDown') && held === li) { e.preventDefault(); const all = rows(), i = all.indexOf(li), to = i + (e.key === 'ArrowUp' ? -1 : 1);
        if (to < 0 || to >= all.length) { if (!RM()) li.animate([{ transform: 'none' }, { transform: `translateY(${e.key === 'ArrowUp' ? -3 : 3}px)` }, { transform: 'none' }], { duration: 260, easing: 'ease-out' }); return; }
        moving = true; glide(() => place(li, to)); g.focus(); moving = false; label(); say(`${to + 1} of ${all.length}`); } });
    el.addEventListener('focusout', e => { if (held && !moving && !el.contains(e.relatedTarget)) drop(false); });

    /* the pointer lifts a row by its grip (touch, pen or mouse) or anywhere on it with a mouse */
    let st = 0, pid = 0, li = null, from = 0, to = 0, y0 = 0, tops = [], hs = [], gap = 6, dy = 0, ly = 0, lt = 0, v = 0, tilt = 0;
    const shift = () => rows().forEach((n, i) => { if (n === li) return; const H = hs[from] + gap; const s = (from < i && i <= to) ? -H : (to <= i && i < from) ? H : 0; n.style.transform = s ? `translateY(${s}px)` : ''; });
    el.addEventListener('pointerdown', e => {
      const r = e.target.closest && e.target.closest('li'); if (!r || r.parentNode !== el || st || held) return;
      const onGrip = !!e.target.closest('.vc-og'); if (!onGrip && (e.pointerType !== 'mouse' || e.button)) return;
      if (!onGrip && e.target.closest('a,input,button,select,textarea')) return;
      st = 1; pid = e.pointerId; li = r; y0 = e.clientY; ly = e.clientY; lt = e.timeStamp; v = 0; tilt = 0; dy = 0; if (onGrip) e.preventDefault(); });
    el.addEventListener('pointermove', e => {
      if (!st || e.pointerId !== pid) return; const z = zf(el), d = (e.clientY - y0) / z;
      if (st === 1) { if (Math.abs(d) < 4) return; st = 2; const all = rows(); from = to = all.indexOf(li); tops = all.map(n => n.offsetTop); hs = all.map(n => n.offsetHeight); gap = all.length > 1 ? tops[1] - tops[0] - hs[0] : 6;
        try { el.setPointerCapture(pid); } catch (_) {} li.classList.add('vc-olift'); }
      const all = rows(), lo = tops[0] - tops[from], hi = tops[all.length - 1] + hs[all.length - 1] - hs[from] - tops[from];
      dy = d < lo ? lo - Math.pow(lo - d, .7) : d > hi ? hi + Math.pow(d - hi, .7) : d;
      const dt = Math.max(1, e.timeStamp - lt); v = v * .7 + ((e.clientY - ly) / z / dt) * .3; ly = e.clientY; lt = e.timeStamp;
      tilt += (Math.max(-3.2, Math.min(3.2, -v * 2.6)) - tilt) * .35;
      li.style.transform = `translateY(${dy.toFixed(1)}px) rotate(${tilt.toFixed(2)}deg) scale(1.025)`;
      const c = tops[from] + dy + hs[from] / 2; let t = from;
      for (let i = 0; i < all.length; i++) { if (i === from) continue; const m = tops[i] + hs[i] / 2; if (i < from && c < m) t = Math.min(t, i); if (i > from && c > m) t = Math.max(t, i); }
      if (t !== to) { to = t; shift(); }
    });
    const up = e => {
      if (!st || e.pointerId !== pid) return; const was = st; st = 0; if (was !== 2) { li = null; return; }
      const r = li, all = rows(), keep = e.type !== 'pointerup', end = keep ? from : to;
      if (keep) { to = from; shift(); }
      const y = end > from ? tops[end] + hs[end] - hs[from] - tops[from] : tops[end] - tops[from], lean = tilt;
      r.classList.add('vc-land'); r.style.transform = `translateY(${y.toFixed(1)}px)`;
      let fin = false; const commit = () => { if (fin) return; fin = true; r.removeEventListener('transitionend', te);
        el.classList.add('still'); if (end !== from) place(r, end); all.forEach(n => { n.style.transform = ''; }); void el.offsetHeight;
        el.classList.remove('still'); r.classList.remove('vc-olift', 'vc-land');
        if (end !== from) done(r, Math.max(1.6, Math.min(3.4, Math.abs(lean) + 1.4)) * (lean < 0 ? -1 : 1)); else if (!RM()) swing(r, 1.2, { swings: 3, dur: 800 }); };
      const te = ev => { if (ev.target === r && ev.propertyName === 'transform') commit(); };
      if (RM()) commit(); else { r.addEventListener('transitionend', te); setTimeout(commit, 480); }
      li = null;
    };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (e.target.closest('.vc-og')) e.preventDefault(); });
    el.setAttribute('role', 'list'); label();
    el.vcOrder = () => rows().map(name);
  };
  /* A stack of faces, each in a small Santa hat. Press it and they step apart one after another, the ones hidden
     behind the count come out, and every hat bobs as its guest lands; the names follow underneath. Press again
     and they gather back into the stack. */
  W.faces = function (el) {
    const HAT = '<svg class="vc-kh" viewBox="0 0 24 20" aria-hidden="true"><path d="M3 15.500Q6 4.500 14.500 3Q19.500 2.600 21 8.500Q17.500 6.500 15.500 9Q13.500 12.500 13.800 15.500Z" fill="#D92F27"/><path d="M14.500 3Q19.500 2.600 21 8.500Q19.800 6.800 17.800 6.600Q16.300 4.300 14.500 3Z" fill="#A8161F"/><path d="M6.200 8.800Q8.200 5.600 11 4.400" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.100" stroke-linecap="round"/><rect x="1.600" y="13.600" width="14" height="5" rx="2.500" fill="#FBF7F0"/><path d="M3 15.300h1M6.200 16.600h1M9.500 15.200h1M12.800 16.400h1" stroke="#DCD3C4" stroke-width="1" stroke-linecap="round"/><g class="vc-kp"><circle cx="21.300" cy="9.600" r="2.600" fill="#FBF7F0"/><circle cx="20.600" cy="8.900" r=".9" fill="#fff"/></g></svg>';
    const fs = () => parseFloat(root.getComputedStyle(el).getPropertyValue('--fs')) || 34;
    let names = [], max = 4, open = false;
    el.innerHTML = '<button class="vc-kb" type="button" aria-expanded="false"></button><span class="vc-kn" aria-hidden="true"></span>';
    const b = el.querySelector('.vc-kb'), cap = el.querySelector('.vc-kn'), title = el.getAttribute('aria-label') || 'People'; el.removeAttribute('aria-label');
    const init = n => n.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
    const list = n => n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' and ' + n[n.length - 1];
    const build = () => {
      max = Math.max(1, +(el.dataset.max || 4)); const more = names.length - max;
      b.innerHTML = names.map((n, i) => { const [nm, src] = n.split('@'); return `<span class="vc-kf" data-c="${i % 4}"><span class="vc-kc">${src ? `<img src="${src}" alt="">` : init(nm)}</span>${HAT}</span>`; }).join('') + (more > 0 ? `<span class="vc-km">+${more}</span>` : '');
      cap.innerHTML = names.map((n, i) => `<span style="--dl:${(.12 + i * .045).toFixed(3)}s">${n.split('@')[0]}${i < names.length - 2 ? ',&nbsp;' : i === names.length - 2 ? '&nbsp;and&nbsp;' : ''}</span>`).join('');
      lay(false);
    };
    const lay = anim => {
      const s = fs(), tight = s * .78, wide = s + 8, ff = [...b.querySelectorAll('.vc-kf')], m = b.querySelector('.vc-km'), n = names.length, shown = open ? n : Math.min(n, max);
      ff.forEach((f, i) => { const vis = i < shown, x = open ? i * wide : Math.min(i, max) * tight;
        f.style.setProperty('--x', x + 'px'); f.style.setProperty('--s', vis ? 1 : .3); f.style.setProperty('--o', vis ? 1 : 0); f.style.zIndex = n - i;
        f.style.setProperty('--dl', anim ? ((open ? i : (n - 1 - i)) * .045).toFixed(3) + 's' : '0s'); });
      if (m) { m.style.setProperty('--x', (max * tight) + 'px'); m.style.setProperty('--s', open ? .3 : 1); m.style.setProperty('--o', open ? 0 : 1); m.style.zIndex = 0; }
      const w = open ? (n - 1) * wide + s : (Math.min(n, max) - 1) * tight + s + (m ? tight + Math.max(s, m.offsetWidth) - s : 0);
      b.style.width = Math.ceil(w + 2) + 'px';
      b.setAttribute('aria-expanded', String(open));
      b.setAttribute('aria-label', open ? `${title}: ${list(names.map(x => x.split('@')[0]))}. Press to close.` : `${title}: ${list(names.slice(0, max).map(x => x.split('@')[0]).concat(names.length > max ? [`${names.length - max} more`] : []))}. Press to see everyone.`);
    };
    b.addEventListener('click', () => { open = !open; el.classList.toggle('open', open); lay(true);
      if (open && !RM()) { const s = fs(), n = names.length, x = (n - 1) * (s + 8) + s; sparks(el, x + 2, 10, { n: 5, spread: 14, min: 2.4, max: 4, delay: n * 45 + 240 }); }
      emit(el, open); });
    el.vcSet = list => { names = (list || []).slice(); build(); };
    names = (el.dataset.names || '').split('|').map(x => x.trim()).filter(Boolean); build();
  };
  W.balance = function (el) {
    const max = +(el.dataset.max ?? 50), min = el.dataset.min != null ? +el.dataset.min : -max, unit = el.dataset.unit ?? '';
    const ends = (el.dataset.ends || '').split('|'), lo = (ends[0] || 'left'), hi = (ends[1] || 'right'), zero = el.dataset.zero || 'Centre', stepBy = +el.dataset.step || Math.max(1, Math.round((max - min) / 20));
    let v = +(el.dataset.value ?? 0), kv = 0, a = 0, va = 0, target = 0, raf = 0, last = 0, st = 0, pid = 0, x0 = 0, y0 = 0;
    el.innerHTML = '<span class="vc-zt"><span class="vc-zl"></span></span><i class="vc-zn"></i><i class="vc-zs"></i><span class="vc-zp"' + (el.dataset.tip != null ? '' : ' hidden') + '></span><span class="vc-zh"><span class="vc-zr">' +
      '<svg width="40" height="36" viewBox="0 0 40 36" aria-hidden="true">' +
      '<path d="M6 22.500Q4 26 3.400 27.200Q20 36.800 36.600 27.200Q36 26 34 22.500" fill="none" stroke="var(--zrk)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M7.500 29Q20 34.600 32.500 29" fill="none" stroke="#fff" stroke-opacity=".4" stroke-width=".9" stroke-linecap="round"/>' +
      '<path d="M9.800 15.600Q4.600 15.200 4.400 22.400Q7 19.400 10.600 19.600Z" fill="var(--zmn)"/>' +
      '<g stroke="#8C5A2B" stroke-width="4.400" stroke-linecap="round"><path d="M13.600 20.500L11 29.800M26 20.500L29 29.800"/></g>' +
      '<g stroke="#FFF6E6" stroke-width="2.800" stroke-linecap="round"><path d="M13.600 20.500L11 29.800M26 20.500L29 29.800"/></g>' +
      '<g fill="#FFF6E6" stroke="#8C5A2B" stroke-width="1.500" stroke-linejoin="round" paint-order="stroke"><ellipse cx="19.500" cy="18.400" rx="9.800" ry="5.500"/>' +
      '<path d="M22.600 17.500L26.100 8.800Q26.700 6.200 28.300 5.300L28.300 2.500L30.500 4.900Q31.200 5.400 31.800 6.700L35.300 10.200Q36.600 11.700 34.800 12.600L31.600 12.400L29.800 17.500Z"/></g>' +
      '<ellipse cx="19.500" cy="18.400" rx="9.800" ry="5.500" fill="#FFF6E6"/>' +
      '<circle cx="12.800" cy="17.200" r="1.100" fill="#E6D8C0"/><circle cx="15" cy="20.300" r=".8" fill="#E6D8C0"/>' +
      '<path d="M27.600 5.200Q23.200 7.800 22.400 15.400L25 14.200Q25.400 9.800 28.600 7Z" fill="var(--zmn)"/>' +
      '<path d="M15.400 13.600Q19.500 12.200 23.600 13.600L23.200 18.800Q19.500 20.200 15.800 18.800Z" fill="var(--zsd)"/><path d="M15.800 18.800Q19.500 20.200 23.200 18.800" fill="none" stroke="#FFD45E" stroke-width="1.100" stroke-linecap="round"/>' +
      '<path d="M33.600 12.200Q28.500 15.400 23.800 14.600" fill="none" stroke="var(--zsd)" stroke-width=".9" stroke-linecap="round"/><path d="M32.200 7.800L33.600 12.200" stroke="var(--zsd)" stroke-width="1.100" stroke-linecap="round"/>' +
      '<circle cx="30.900" cy="8.500" r=".9" fill="#3A2412"/>' +
      '</svg></span></span>' + (el.dataset.ends ? '<span class="vc-ze" aria-hidden="true"><span>' + ends[0] + '</span><span>' + (ends[1] || '') + '</span></span>' : '');
    el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-valuemin', min); el.setAttribute('aria-valuemax', max);
    const tip = el.querySelector('.vc-zp');
    const paint = () => el.style.setProperty('--a', a.toFixed(2) + 'deg');
    const tick = now => { raf = 0; const dt = Math.min(.032, Math.max(.001, (now - last) / 1000)); last = now;
      va += (-(a - target) * 92 - va * 3.300) * dt; a += va * dt; if (a > 17) { a = 17; va *= -.3; } if (a < -17) { a = -17; va *= -.3; }
      if (Math.abs(a - target) < .05 && Math.abs(va) < .5) { a = target; va = 0; paint(); return; }
      paint(); raf = requestAnimationFrame(tick); };
    const run = () => { if (RM()) { a = target; va = 0; paint(); return; } if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const set = (n, user, nudge) => {
      const was = v, kw = kv; v = Math.max(min, Math.min(max, Math.round(n))); kv = v >= 0 ? (max ? v / max : 0) : (min ? -v / min : 0);
      const text = v === 0 ? zero : Math.abs(v) + unit + ' ' + (v < 0 ? lo : hi).toLowerCase();
      el.style.setProperty('--v', kv.toFixed(3)); el.dataset.value = v; el.setAttribute('aria-valuenow', v); el.setAttribute('aria-valuetext', text); tip.textContent = text;
      el.classList.toggle('zero', v === 0); el.classList.toggle('neg', v < 0); el.classList.toggle('pos', v > 0); if (v) el.style.setProperty('--f', v < 0 ? -1 : 1);
      target = kv * 6;
      if (user && v !== was) {
        const d = kv - kw, w = el.offsetWidth, x = w / 2 + (w / 2 - 20) * kv, q = RM();
        va = Math.max(-150, Math.min(150, va - (nudge ? Math.sign(d) * 46 : d * 150)));
        if (v === 0) { va += Math.sign(d) * 30; if (!q) { const lw = !!el.closest('[data-vc-level=low]'); ring(el, w / 2, lw ? 38 : 49.500, { r: lw ? 17 : 11, dur: 620 }); if (!lw) sparks(el, w / 2, 47, { n: 3, spread: 12, min: 2.400, max: 3.600, colors: ['#FFD45E', '#FFE9A8'] }); } }
        if ((v === max || v === min) && !q) sparks(el, x - Math.sign(kv) * 15, 35, { n: 4, spread: 12, min: 2, max: 3.400, from: kv > 0 ? Math.PI * .95 : -Math.PI * .45, to: kv > 0 ? Math.PI * 1.450 : Math.PI * .05, colors: ['#DCE8FB', '#FFFFFF', '#FFD45E'] });
        emit(el, v);
      }
      run();
    };
    const at = e => { const r = el.getBoundingClientRect(), z = zf(el), k = Math.max(-1, Math.min(1, (((e.clientX - r.left) / z - 20) / (r.width / z - 40)) * 2 - 1)); return Math.abs(k) < .06 ? 0 : k >= 0 ? k * max : -k * min; };
    const grab = e => { st = 2; try { el.setPointerCapture(e.pointerId); } catch (_) {} el.classList.add('drag'); };
    el.addEventListener('pointerdown', e => { if (e.button && e.pointerType === 'mouse') return; pid = e.pointerId; x0 = e.clientX; y0 = e.clientY;
      if (e.pointerType === 'touch') { st = 1; return; } grab(e); set(at(e), true); });
    el.addEventListener('pointermove', e => { if (!st || e.pointerId !== pid) return;
      if (st === 1) { const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0); if (dx > 5 && dx >= dy) grab(e); else { if (dy > 10) st = 0; return; } }
      set(at(e), true); });
    el.addEventListener('pointerup', e => { if (e.pointerId !== pid) return; if (st === 1) set(at(e), true, true); st = 0; el.classList.remove('drag'); });
    el.addEventListener('pointercancel', () => { st = 0; el.classList.remove('drag'); });
    el.addEventListener('dblclick', () => set(0, true, true));
    el.addEventListener('keydown', e => { const d = { ArrowRight: stepBy, ArrowUp: stepBy, ArrowLeft: -stepBy, ArrowDown: -stepBy, PageUp: stepBy * 4, PageDown: -stepBy * 4 }[e.key];
      if (d) { e.preventDefault(); set(v + d, true, true); } if (e.key === 'Home') { e.preventDefault(); set(min, true, true); } if (e.key === 'End') { e.preventDefault(); set(max, true, true); } });
    set(v, false); a = target; paint(); el.vcSet = n => set(n, false);
  };
  /* A row of reactions with counts. Each one thanks you in its own way: the heart beats, the star turns, the mug tips and steams, the bell rings, the snowflake spins and sheds. */
  W.react = function (el) {
    const G = {heart:{c:'#F0598F',k:'#A91F55',l:'#FFA9C8',n:'Love',v:'<g class="vc-yi"><path d="M12 20.3C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.7 0 3.3.9 4.4 2.5 1.1-1.6 2.7-2.5 4.4-2.5C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.4Z" fill="#F0598F"/><path d="M12 20.300C5.600 15.600 3 12.400 3 8.900c0-.5.1-1 .2-1.400C4.700 12.300 8.300 15.900 13.800 18.900Z" fill="#C9306A" opacity=".5"/><ellipse cx="7.900" cy="8.100" rx="2.300" ry="1.350" fill="#fff" opacity=".8" transform="rotate(-32 7.900 8.100)"/></g>',o:'<path d="M12 20.3C5.6 15.6 3 12.4 3 8.9 3 6.2 5.1 4.2 7.6 4.2c1.7 0 3.3.9 4.4 2.5 1.1-1.6 2.7-2.5 4.4-2.5C18.9 4.2 21 6.2 21 8.9c0 3.5-2.6 6.7-9 11.4Z"/>'},star:{c:'#F2A41E',k:'#855600',l:'#FFD66B',n:'Star',v:'<g class="vc-yi"><path d="M12 3L14.65 8.96L21.13 9.63L16.28 13.99L17.64 20.37L12 17.1L6.36 20.37L7.72 13.99L2.87 9.63L9.35 8.96Z" fill="#F5AE22" stroke="#F5AE22" stroke-width="1.800" stroke-linejoin="round"/><path d="M12 8L13.29 10.82L16.37 11.18L14.09 13.28L14.7 16.32L12 14.8L9.3 16.32L9.91 13.28L7.63 11.18L10.71 10.82Z" fill="#FFE08A" stroke="#FFE08A" stroke-width="1.200" stroke-linejoin="round"/><circle cx="9.300" cy="9.300" r="1" fill="#fff" opacity=".85"/></g>',o:'<path d="M12 3.4L14.59 9.04L20.75 9.76L16.18 13.96L17.41 20.04L12 17L6.59 20.04L7.82 13.96L3.25 9.76L9.41 9.04Z"/>'},mug:{c:'#17805A',k:'#0E5E42',l:'#86E0BA',n:'Cocoa',v:'<g class="vc-ys"><path d="M8.300 6.200q-1.300-1.300 0-2.700t0-2.500"/><path d="M12.900 6.200q1.300-1.300 0-2.700t0-2.300"/></g><g class="vc-yi"><path d="M16.400 11.400h1.500a2.600 2.600 0 0 1 0 5.200h-1.700" fill="none" stroke="#17805A" stroke-width="2.100" stroke-linecap="round"/><path d="M4.800 8.800h12v8.200a3.600 3.600 0 0 1-3.600 3.600H8.400a3.600 3.600 0 0 1-3.600-3.600Z" fill="#17805A"/><path d="M12.800 20.600h.4a3.600 3.600 0 0 0 3.600-3.600V9.200h-1.700V16.700a3.900 3.900 0 0 1-2.300 3.900Z" fill="#0F6446" opacity=".7"/><ellipse cx="10.800" cy="8.800" rx="6" ry="1.900" fill="#6B3A1E" stroke="#2FA57A" stroke-width=".8"/><rect x="7.700" y="7.300" width="2.700" height="2" rx=".8" fill="#fff" transform="rotate(-14 9 8.300)"/><rect x="11.300" y="7.900" width="2.500" height="1.800" rx=".7" fill="#FFEFE2" transform="rotate(9 12.500 8.800)"/><path d="M5.600 15.700l1.500-1.500 1.500 1.500 1.500-1.500 1.500 1.500 1.500-1.500 1.500 1.500 1.400-1.400" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round" opacity=".92"/><circle cx="7.100" cy="17.700" r=".6" fill="#FFD45E"/><circle cx="10.100" cy="17.700" r=".6" fill="#FFD45E"/><circle cx="13.100" cy="17.700" r=".6" fill="#FFD45E"/></g>',o:'<path d="M5 9h11.400v7.800a3.600 3.600 0 0 1-3.600 3.600H8.600A3.600 3.600 0 0 1 5 16.800ZM16.400 11.500h1.300a2.500 2.500 0 0 1 0 5h-1.400M8.600 5.800V3.600M12.800 5.800V3.600"/>'},bell:{c:'#D92F27',k:'#A31C1C',l:'#FFA39B',n:'Cheers',v:'<g class="vc-yw"><g class="vc-yi"><circle class="vc-yq" cx="12" cy="19.500" r="1.800" fill="#B26E0E"/><path d="M12 5c-3.2 0-5.2 2.4-5.2 5.7v3.2c0 1.3-.7 2.2-1.9 3.1-.5.4-.3 1.2.4 1.2h13.400c.7 0 .9-.8.4-1.2-1.200-.9-1.900-1.800-1.900-3.100v-3.200C17.200 7.400 15.200 5 12 5Z" fill="#F2B33D"/><path d="M12 5c3.200 0 5.200 2.400 5.200 5.700v3.200c0 1.300.7 2.200 1.900 3.100.5.4.3 1.200-.4 1.200h-4.500c1.500-3.800 1.200-9.300-2.200-13.200Z" fill="#D58E14" opacity=".62"/><path d="M5.700 16.300h12.600" stroke="#B26E0E" stroke-width=".9" stroke-linecap="round" opacity=".8"/><path d="M8.600 10.300c.2-1.600 1-2.700 2.200-3.200" fill="none" stroke="#fff" stroke-width="1.100" stroke-linecap="round" opacity=".8"/><path d="M12 4.800c-1.300-2.300-4-2.700-4.500-1.500-.5 1.300 2.100 2.300 4.500 1.500ZM12 4.800c1.300-2.300 4-2.700 4.500-1.500.5 1.300-2.100 2.300-4.500 1.500Z" fill="#D92F27"/><circle cx="12" cy="4.700" r="1.250" fill="#A31C1C"/></g></g>',o:'<path d="M12 5c-3.2 0-5.2 2.4-5.2 5.7v3.2c0 1.3-.7 2.2-1.9 3.1-.5.4-.3 1.2.4 1.2h13.400c.7 0 .9-.8.4-1.2-1.200-.9-1.900-1.800-1.900-3.100v-3.200C17.200 7.400 15.200 5 12 5ZM10.200 20a1.900 1.900 0 0 0 3.600 0M12 5V3.200"/>'},flake:{c:'#3D8FE0',k:'#1D5CA6',l:'#A4CFFF',n:'Cool',v:'<g class="vc-yi"><path d="M12 14.4L12 21M12 17.6L14.21 19.32M12 17.6L9.79 19.32M9.92 13.2L4.21 16.5M7.15 14.8L6.76 17.57M7.15 14.8L4.55 13.75M9.92 10.8L4.21 7.5M7.15 9.2L4.55 10.25M7.15 9.2L6.76 6.43M12 9.6L12 3M12 6.4L9.79 4.68M12 6.4L14.21 4.68M14.08 10.8L19.79 7.5M16.85 9.2L17.24 6.43M16.85 9.2L19.45 10.25M14.08 13.2L19.79 16.5M16.85 14.8L19.45 13.75M16.85 14.8L17.24 17.57" fill="none" stroke="#3D8FE0" stroke-width="1.700" stroke-linecap="round"/><circle cx="12" cy="12" r="2.300" fill="#BFE0FF" stroke="#3D8FE0" stroke-width="1.300"/></g>',o:'<path d="M12 14.4L12 21M12 17.6L14.21 19.32M12 17.6L9.79 19.32M9.92 13.2L4.21 16.5M7.15 14.8L6.76 17.57M7.15 14.8L4.55 13.75M9.92 10.8L4.21 7.5M7.15 9.2L4.55 10.25M7.15 9.2L6.76 6.43M12 9.6L12 3M12 6.4L9.79 4.68M12 6.4L14.21 4.68M14.08 10.8L19.79 7.5M16.85 9.2L17.24 6.43M16.85 9.2L19.45 10.25M14.08 13.2L19.79 16.5M16.85 14.8L19.45 13.75M16.85 14.8L17.24 17.57"/>'}};
    const set = (el.dataset.set || 'heart:0,star:0,mug:0,bell:0,flake:0').split(',').map(t => t.trim().split(':')).filter(t => G[t[0]]);
    const mine = new Set((el.dataset.value || '').split(',').map(t => t.trim()).filter(Boolean)), count = {};
    if (!el.hasAttribute('role')) el.setAttribute('role', 'group');
    el.innerHTML = set.map(([k]) => `<button type="button" data-k="${k}" aria-pressed="${mine.has(k)}" style="--yc:${G[k].c};--yk:${G[k].k};--yl:${G[k].l}"><span class="vc-yg"><svg class="vc-yv" viewBox="0 0 24 24" aria-hidden="true">${G[k].v}</svg><svg class="vc-yl" viewBox="0 0 24 24" aria-hidden="true">${G[k].o}</svg></span><span class="vc-yc" aria-hidden="true"></span></button>`).join('');
    const show = (b, dir) => { const k = b.dataset.k, c = count[k]; b.classList.toggle('zero', c === 0); if (c > 0) roll(b.querySelector('.vc-yc'), c > 999 ? (c / 1000).toFixed(1) + 'k' : c, dir);
      b.setAttribute('aria-label', G[k].n + ', ' + c + (c === 1 ? ' reaction' : ' reactions')); };
    const FX = {
      heart(b, v, x, y) { v.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.24)', offset: .2 }, { transform: 'scale(.95)', offset: .4 }, { transform: 'scale(1.13)', offset: .6 }, { transform: 'scale(1)' }], { duration: 720, delay: 200, easing: 'ease-in-out' });
        ring(b, x, y, { r: 21, color: '#F0598F', op: .55, dur: 700, delay: 140 }); sparks(b, x, y - 3, { n: 5, spread: 21, min: 2.4, max: 4.2, from: Math.PI, to: Math.PI * 2, colors: ['#F0598F', '#FFB3CE', '#FFD45E'], delay: 140 }); },
      star(b, v, x, y) { v.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(144deg)' }], { duration: 820, easing: SOFT });
        sparks(b, x, y, { n: 7, spread: 24, min: 2.6, max: 4.6, colors: ['#F2A41E', '#FFD45E', '#FFE9A8'], delay: 90 }); },
      mug(b, v, x, y) { v.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-17deg) translateY(-1px)', offset: .3 }, { transform: 'rotate(6deg)', offset: .62 }, { transform: 'rotate(0deg)' }], { duration: 760, easing: 'ease-in-out' });
        b.querySelectorAll('.vc-ys path').forEach((p, i) => p.animate([{ opacity: 0, transform: 'translateY(3px)' }, { opacity: 1, offset: .3 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 950, delay: 380 + i * 170, easing: 'ease-out' }));
        if (el.classList.contains('dark') && !el.closest('.vf-high')) puff(b, x - 1, y - 11, { n: 2, delay: 420 }); },
      bell(b, v, x, y) { swing(b.querySelector('.vc-yw'), 27, { swings: 6, dur: 1300 });
        const q = b.querySelector('.vc-yq'); if (q) q.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(2.6px)', offset: .14 }, { transform: 'translateX(-2px)', offset: .34 }, { transform: 'translateX(1.2px)', offset: .56 }, { transform: 'translateX(-.6px)', offset: .78 }, { transform: 'translateX(0)' }], { duration: 1300, easing: 'ease-in-out' });
        ring(b, x, y + 2, { r: 17, color: '#F2B33D', op: .65, dur: 560, delay: 60 }); ring(b, x, y + 2, { r: 25, color: '#F2B33D', op: .4, dur: 700, delay: 300 }); },
      flake(b, v, x, y) { v.animate([{ transform: 'rotate(0deg) scale(1)' }, { transform: 'rotate(110deg) scale(1.16)', offset: .4 }, { transform: 'rotate(180deg) scale(1)' }], { duration: 980, easing: SOFT });
        sparks(b, x, y, { n: 6, spread: 22, min: 2.4, max: 4, fall: 13, colors: ['#3D8FE0', '#A4CFFF', '#FFFFFF'], delay: 120 }); flakes(b, x - 8, y + 4, { n: 4, w: 16, drop: 22, delay: 260 }); }
    };
    for (const [k, c] of set) count[k] = Math.max(+c || 0, mine.has(k) ? 1 : 0);
    for (const b of el.querySelectorAll('button')) {
      show(b, 1);
      b.addEventListener('click', () => {
        const k = b.dataset.k, on = b.getAttribute('aria-pressed') !== 'true', g = b.querySelector('.vc-yg'), low = !!el.closest('[data-vc-level=low]');
        b.setAttribute('aria-pressed', on); count[k] = Math.max(0, count[k] + (on ? 1 : -1)); on ? mine.add(k) : mine.delete(k); show(b, on ? 1 : -1);
        el.dataset.value = [...mine].join(',');
        if (!RM()) {
          if (on) { g.animate([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' }, { transform: 'translateY(-6px) scale(1.28)', offset: .3, easing: SOFT }, { transform: 'none' }], { duration: 640 });
            const x = g.offsetLeft + 12, y = g.offsetTop + 12;
            if (low) sparks(b, x, y, { n: 4, spread: 17, min: 2.2, max: 3.6, colors: [G[k].c, '#FFD45E'], delay: 80 }); else FX[k](b, b.querySelector('.vc-yv'), x, y); }
          else g.animate([{ transform: 'none' }, { transform: 'translateY(2px) scale(.84)', offset: .35 }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
        }
        emit(el, [...mine]);
      });
    }
    el.vcCounts = () => Object.assign({}, count);
  };
  W.time = function (el) {
    const stepM = Math.max(1, Math.min(30, +el.dataset.step || 5)), p2 = n => String(n).padStart(2, '0');
    const parse = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ''); return m ? [Math.min(23, +m[1]), Math.min(59, +m[2])] : [7, 30]; };
    let [h, m] = parse(el.dataset.value); m = Math.round(m / stepM) * stepM % 60;
    if (!el.hasAttribute('role')) el.setAttribute('role', 'group');
    const hand = '<g class="vc-uh"><path d="M28 33V27.200" stroke="#3A2414" stroke-width="1.900" stroke-linecap="round"/></g><g class="vc-um"><path d="M28 33V24.600" stroke="#3A2414" stroke-width="1.300" stroke-linecap="round"/></g>';
    el.innerHTML = '<span class="vc-uc" aria-hidden="true"><svg class="vc-uv" viewBox="0 0 56 68">'
      + '<path d="M17 45V55M39 45V58" stroke="#B9965A" stroke-width=".9" stroke-dasharray="1.400 1.200"/><ellipse cx="17" cy="58" rx="2.500" ry="3.700" fill="#7A4E28"/><path d="M15 56.600h4M14.700 58.400h4.600M15.200 60.200h3.600" stroke="#5A3A1E" stroke-width=".7"/><ellipse cx="39" cy="61" rx="2.500" ry="3.700" fill="#7A4E28"/><path d="M37 59.600h4M36.700 61.400h4.600M37.200 63.200h3.600" stroke="#5A3A1E" stroke-width=".7"/>'
      + '<g class="vc-up vm-sway"><path d="M28 44V58" stroke="#B9965A" stroke-width="1.200" stroke-linecap="round"/><circle cx="28" cy="60.500" r="4.200" fill="#F2B33D"/><circle cx="26.800" cy="59.300" r="1.300" fill="#FFE9A8"/></g>'
      + '<path d="M10 23L28 8.500L46 23V44Q46 46 44 46H12Q10 46 10 44Z" fill="#9A6634" filter="url(#vbrushS)"/><path d="M10.500 30H45.500M10.500 38H45.500" stroke="#7A4E28" stroke-width=".7" opacity=".7"/><path d="M40 23V45.500H44Q46 46 46 44V23Z" fill="#5A3A1E" opacity=".28"/>'
      + '<rect x="24.500" y="13.500" width="7" height="8" rx="3.500" fill="#2B1A0E"/>'
      + '<g class="vc-ur"><circle cx="28" cy="17.600" r="2.900" fill="#7A4E28"/><circle cx="28" cy="18.700" r="2" fill="#E5322B"/><circle cx="27" cy="16.700" r=".45" fill="#111"/><circle cx="29" cy="16.700" r=".45" fill="#111"/><path d="M27.300 17.500h1.400l-.7 1.100Z" fill="#F2B33D"/></g>'
      + '<rect class="vc-uo" x="24.500" y="13.500" width="7" height="8" rx="3.500" fill="#C8232C" stroke="#8E1620" stroke-width=".6"/>'
      + '<path d="M6.500 24.500L28 7L49.500 24.500" fill="none" stroke="#5E3A1C" stroke-width="4.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.500 21.800L28 5L48.500 21.800M13 18.800v2.600M20 13.200v2.200M37 14v2.400M43.500 19.200v2.300" fill="none" stroke="#B7C9E6" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M7.500 21.800L28 5L48.500 21.800" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 18.800v2.600M20 13.200v2.200M37 14v2.400M43.500 19.200v2.300" stroke="#fff" stroke-width="1.700" stroke-linecap="round"/>'
      + '<circle cx="28" cy="33" r="10.500" fill="#FFF6E6" stroke="#D9B07A" stroke-width="1.100"/><path d="M28 24.300v1.600M28 40.100v1.600M19.300 33h1.600M35.100 33h1.600" stroke="#B3875A" stroke-width="1" stroke-linecap="round"/>' + hand + '<circle cx="28" cy="33" r="1.400" fill="#C8232C"/>'
      + '<path d="M28 5Q24 .5 20.500 3.500Q24 6.800 28 5Z" fill="#1F8A5B"/><path d="M28 5Q32 .5 35.500 3.500Q32 6.800 28 5Z" fill="#17805A"/><circle cx="28" cy="4.600" r="1.500" fill="#E5322B"/><circle cx="26.300" cy="5.900" r="1.100" fill="#C8232C"/>'
      + '</svg><svg class="vc-ul" viewBox="0 0 56 68"><circle cx="28" cy="34" r="19" fill="none" stroke="currentColor" stroke-width="2" opacity=".85"/><path d="M28 18.500v2.600M28 46.900v2.600M12.500 34h2.600M40.900 34h2.600" stroke="currentColor" stroke-width="1.600" stroke-linecap="round" opacity=".5"/><g class="vc-uh"><path d="M28 34V24.500" stroke="currentColor" stroke-width="2.400" stroke-linecap="round"/></g><g class="vc-um"><path d="M28 34V20.500" stroke="var(--vf-accent,#C3241F)" stroke-width="2" stroke-linecap="round"/></g><circle cx="28" cy="34" r="2" fill="var(--vf-accent,#C3241F)"/></svg></span>'
      + '<span class="vc-uw"><i class="vc-un"></i><span class="vc-ud" role="spinbutton" tabindex="0" aria-label="Hours"><span class="vc-ut"></span></span><span class="vc-us" aria-hidden="true">:</span><span class="vc-ud" role="spinbutton" tabindex="0" aria-label="Minutes"><span class="vc-ut"></span></span></span>';
    const drums = [...el.querySelectorAll('.vc-ud')], hs = el.querySelectorAll('.vc-uh'), ms = el.querySelectorAll('.vc-um'), pen = el.querySelector('.vc-up');
    let ha = null, ma = null, bird = 0;
    const near = (cur, to) => cur === null ? to : to + 360 * Math.round((cur - to) / 360);
    const hands = () => { ha = near(ha, (h % 12 + m / 60) * 30); ma = near(ma, m * 6); hs.forEach(e => e.style.transform = 'rotate(' + ha.toFixed(2) + 'deg)'); ms.forEach(e => e.style.transform = 'rotate(' + ma.toFixed(2) + 'deg)'); };
    const spec = [{ n: 24, st: 1, get: () => h, set: v => h = v, txt: v => v + ' o’clock' }, { n: 60, st: stepM, get: () => m, set: v => m = v, txt: v => v + (v === 1 ? ' minute' : ' minutes') }];
    const fill = i => { const d = drums[i], q = spec[i], v = q.get(), t = d.firstElementChild; let out = '';
      for (let k = -2; k <= 2; k++) out += '<span' + (k ? '' : ' class="on"') + '>' + p2(((v + k * q.st) % q.n + q.n) % q.n) + '</span>';
      t.innerHTML = out; d.setAttribute('aria-valuemin', 0); d.setAttribute('aria-valuemax', q.n - q.st); d.setAttribute('aria-valuenow', v); d.setAttribute('aria-valuetext', q.txt(v)); };
    const cuckoo = () => { if (RM() || el.closest('[data-vc-level=low]')) { if (!RM()) ring(el, 28, 34, { r: 25, color: '#C3241F', op: .5, dur: 640 }); return; }
      clearTimeout(bird); el.classList.add('cuckoo'); ring(el, 28, 17, { r: 13, color: '#F2B33D', op: .7, dur: 560, delay: 160 }); sparks(el, 28, 13, { n: 5, spread: 15, min: 2, max: 3.400, from: Math.PI, to: Math.PI * 2, colors: ['#FFD45E', '#E5322B', '#FFFFFF'], delay: 180 });
      const r = el.querySelector('.vc-ur'); r.animate([{ translate: '0 0' }, { translate: '0 -1.2px' }, { translate: '0 0' }, { translate: '0 -1.2px' }, { translate: '0 0' }], { duration: 640, delay: 420, easing: 'ease-in-out' });
      bird = setTimeout(() => el.classList.remove('cuckoo'), 1700); };
    const done = quiet => { el.dataset.value = p2(h) + ':' + p2(m); hands(); if (!quiet) { emit(el, el.dataset.value); if (m === 0) cuckoo(); } };
    /* one notch on a wheel; anim is false while a finger is carrying it */
    const step = (i, dir, anim) => { const q = spec[i]; q.set(((q.get() + dir * q.st) % q.n + q.n) % q.n); fill(i); done();
      if (RM()) return;
      if (anim) drums[i].firstElementChild.animate([{ transform: 'translateY(' + dir * 24 + 'px)' }, { transform: 'translateY(0)' }], { duration: 460, easing: SOFT });
      if (pen && !el.closest('[data-vc-level=low]')) swing(pen, 15 * dir, { dur: 900, swings: 3 }); };
    drums.forEach((d, i) => { const t = d.firstElementChild; let y0 = 0, off = 0, moved = false, down = false, wh = 0;
      d.addEventListener('pointerdown', e => { if (e.button) return; down = true; moved = false; off = 0; y0 = e.clientY; try { d.setPointerCapture(e.pointerId); } catch (_) {} });
      d.addEventListener('pointermove', e => { if (!down) return; const dy = (e.clientY - y0) / zf(el); y0 = e.clientY; if (!moved && Math.abs(dy) < .5) return; moved = true; off += dy;
        while (off > 12) { off -= 24; step(i, -1, false); } while (off < -12) { off += 24; step(i, 1, false); }
        t.style.transform = 'translateY(' + off.toFixed(1) + 'px)'; });
      const up = e => { if (!down) return; down = false; t.style.transform = '';
        if (moved) { if (!RM()) t.animate([{ transform: 'translateY(' + off.toFixed(1) + 'px)' }, { transform: 'translateY(0)' }], { duration: 420, easing: SOFT }); }
        else if (e.type === 'pointerup') { const r = d.getBoundingClientRect(), f = (e.clientY - r.top) / r.height; if (f < .36) step(i, -1, true); else if (f > .64) step(i, 1, true); } };
      d.addEventListener('pointerup', up); d.addEventListener('pointercancel', up);
      d.addEventListener('wheel', e => { e.preventDefault(); const now = Date.now(); if (now - wh < 70) return; wh = now; step(i, e.deltaY > 0 ? 1 : -1, true); }, { passive: false });
      d.addEventListener('keydown', e => { const q = spec[i], big = i ? Math.max(1, Math.round(15 / q.st)) : 3; let n = 0;
        if (e.key === 'ArrowUp') n = 1; else if (e.key === 'ArrowDown') n = -1; else if (e.key === 'PageUp') n = big; else if (e.key === 'PageDown') n = -big;
        else if (e.key === 'Home') { e.preventDefault(); if (q.get()) { q.set(0); fill(i); done(); } return; } else if (e.key === 'End') { e.preventDefault(); q.set(q.n - q.st); fill(i); done(); return; } else return;
        e.preventDefault(); for (let k = 1; k < Math.abs(n); k++) q.set(((q.get() + Math.sign(n) * q.st) % q.n + q.n) % q.n); step(i, Math.sign(n), true); });
    });
    el.vcSet = t => { [h, m] = parse(t); m = Math.round(m / stepM) * stepM % 60; fill(0); fill(1); done(true); };
    fill(0); fill(1); done(true);
  };
  function wire(scope) {
    scope = scope || D;
    for (const k in W) for (const el of scope.querySelectorAll('.vc-' + k)) if (!el.vcWired) { el.vcWired = true; W[k](el); }
  }
  /* Stops idle motion for anything off screen. Call once on the elements that hold motion. */
  function watch(els) {
    if (!root.IntersectionObserver) return;
    const io = new IntersectionObserver(es => { for (const e of es) e.target.classList.toggle('vm-off', !e.isIntersecting); }, { rootMargin: '80px' });
    for (const e of els) io.observe(e);
  }
  /* Chimney smoke for a painted scene. x and y are in the scene container's pixels. */
  function smoke(h, x, y, o = {}) {
    host(h); const n = o.n || 3, d = o.d || 4.7;
    for (let i = 0; i < n; i++) h.insertAdjacentHTML('beforeend', `<i class="vm-smoke" style="left:${x}px;top:${y}px;--dx:${(o.dx ?? 6) + i * 2}px;--d:${d}s;--dl:${(-d * i / n).toFixed(2)}s${o.s ? `;width:${o.s}px;height:${o.s}px;margin:${-o.s / 2}px` : ''}"></i>`);
  }
  function embers(h, x, y, o = {}) {
    host(h); const n = o.n || 3;
    for (let i = 0; i < n; i++) { const d = 2.3 + i * .7; h.insertAdjacentHTML('beforeend', `<i class="vm-ember" style="left:${x + (i - (n - 1) / 2) * (o.gap || 5)}px;top:${y}px;--dx:${((i % 2 ? -1 : 1) * (3 + i * 2))}px;--d:${d}s;--dl:${(-d * i / n).toFixed(2)}s"></i>`); }
  }
  /* ---------- painted scenes ---------- */
  /* Paints a Scene into el (give el the class "sc"). Returns handles to the light groups and the layers for stars and fireworks. */
  function mount(el, sc, o = {}) {
    el.innerHTML = sc.svg({ bare: true, ...o }) + sc.overlay(o);
    const q = s => el.querySelector(s);
    return { el, ov: q('.ov'), sts: q('.sts'), fw: q('.fw'), lt: g => q(`.wl[data-g="${g}"]`), lts: [...el.querySelectorAll('.wl')] };
  }
  /* Twinkling stars in an overlay group. list: [[x, y, size, colour], ...] */
  function stars(g, list) {
    return list.map(([x, y, s = 2.4, c]) => {
      g.insertAdjacentHTML('beforeend', `<g class="sg on"><circle cx="${x}" cy="${y}" r="${(s * 2.6).toFixed(1)}" fill="url(#${c ? 'vhalo' : 'vhalo2'})" opacity=".4"/>${V.sparkle(x, y, s, c || '#FFFFFF')}</g>`);
      const e = g.lastElementChild, p = e.lastElementChild; p.style.setProperty('--d', rnd(3.5, 7.5).toFixed(1) + 's'); p.style.setProperty('--dl', '-' + rnd(0, 7).toFixed(1) + 's'); return e;
    });
  }
  /* Slow snowfall inside el. n flakes across a width of w pixels. Bigger flakes are nearer and fall faster. */
  function snow(el, n, w) {
    if (RM()) return;
    for (let i = 0; i < n; i++) {
      const f = D.createElement('i'); f.className = 'flk'; const s = rnd(2.2, 5.2), d = 22 - s * 2.6 + rnd(-1.5, 1.5);
      f.style.cssText = `left:${rnd(0, w).toFixed(0)}px;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;opacity:${(.32 + s * .09).toFixed(2)};--dx:${rnd(-16, 16).toFixed(0)}px;animation-duration:${d.toFixed(1)}s;animation-delay:-${rnd(0, d).toFixed(1)}s`;
      el.append(f);
    }
  }
  /* An empty SVG layer over a card, for V.burst fireworks. Returns its <g>. */
  function layer(card) { card.insertAdjacentHTML('beforeend', '<svg class="fwl" aria-hidden="true"><g></g></svg>'); return card.lastElementChild.firstElementChild; }

  /* ---------- festivity levels ----------
     Craft.level(card, level, o) dresses a finished widget card for one of three levels and can be called again to change it.
       'low'     the plain widget, plus a breath of snow, a slow glint of light and sparks where it is touched.
                 Pair it with a small recolour of the widget's main mark (red, green or gold).
       'medium'  the storybook version as built: one repainted part, quiet motion, its own reply. Adds nothing.
       'high'    the storybook version in bold Christmas colours: o.theme 'red', 'green' or 'snow' recolours the card itself,
                 snow sits on its top edge, a holly sprig hangs on the corner and snow falls inside.
     o.snow sets the number of flakes; o.cap, o.sprig, o.sheen = false leave a piece out. */
  const THEMES = ['red', 'green', 'snow'];
  function level(card, lv, o = {}) {
    if (card._vf) { card._vf(); card._vf = null; }
    if (lv !== 'low' && lv !== 'high') return;
    const made = [], cls = [], add = (h, html) => { h.insertAdjacentHTML('beforeend', html); made.push(h.lastElementChild); return h.lastElementChild; };
    const bg = root.getComputedStyle(card).backgroundColor.match(/[\d.]+/g) || [255, 255, 255], dark = (bg[0] * .299 + bg[1] * .587 + bg[2] * .114) < 140;
    const W = card.offsetWidth || 170, seed = o.seed || Math.round(W + card.offsetTop % 97);
    host(card);
    let theme = null;
    if (lv === 'low') cls.push('vf-low', dark ? 'vf-dark' : 'vf-light');
    else { theme = o.theme || THEMES[seed % 3]; cls.push('vf-high', theme === 'snow' ? 'vf-light' : 'vf-dark'); card.dataset.vf = theme; if (theme === 'snow') { add(card, '<span class="vf-frame"></span>'); card.prepend(made[made.length - 1]); } }
    card.classList.add(...cls);
    if (o.sheen !== false) add(card, `<span class="vf-sheen" style="--dl:-${rnd(0, 9).toFixed(1)}s"></span>`);
    const n = o.snow ?? (lv === 'low' ? 4 : 10);
    if (n && !RM()) snow(add(card, '<span class="vf-snow" aria-hidden="true"></span>'), n, W);
    let out = null, ro = null;
    if (lv === 'high' && V && card.parentNode) {
      const par = host(card.parentNode); out = add(par, '<span class="vf-out"></span>');
      const place = () => { out.style.cssText = `left:${card.offsetLeft}px;top:${card.offsetTop}px;width:${card.offsetWidth}px;height:${card.offsetHeight}px`; };
      const build = () => {
        place(); const w = card.offsetWidth;
        out.innerHTML = (o.cap !== false ? `<span class="vf-cap">${V.snowcap(Math.max(40, w - 62), 17, seed, { shade: theme === 'snow' ? '#B9C2F3' : 'rgba(20,27,77,.28)' })}</span>` : '') + (o.sprig !== false ? `<span class="vf-spr"><span class="vm-sway" style="--a:3deg;--d:6.1s">${V.sprig(54, 42, seed)}</span></span>` : '');
      };
      const fit = () => { const sp = out.querySelector('.vf-spr'); if (sp) sp.style.right = -Math.max(6, Math.min(31, par.clientWidth - card.offsetLeft - card.offsetWidth - 3)) + 'px'; };
      build(); fit(); let lw = card.offsetWidth;
      if (root.ResizeObserver) { ro = new ResizeObserver(() => { if (card.offsetWidth !== lw) { lw = card.offsetWidth; build(); } else place(); fit(); }); ro.observe(par); }
    }
    /* the touch reply every level shares: sparks where the finger lands; at high the cap sheds a little snow too */
    const cols = lv === 'high' ? (theme === 'snow' ? ['#D4222E', '#17805A', '#F2A41E'] : ['#FFFFFF', '#FFD45E', '#FFE9A8']) : dark ? ['#FFD45E', '#FF5A4F', '#3CCB8F'] : ['#F2A41E', '#E2382F', '#1F9D6B'];
    const tap = e => {
      const z = zf(card), r = card.getBoundingClientRect(), x = (e.clientX - r.left) / z, y = (e.clientY - r.top) / z;
      sparks(card, x, y, { n: lv === 'high' ? 7 : 4, spread: lv === 'high' ? 24 : 16, colors: cols, max: 5.5 });
      if (out) { const cap = out.querySelector('.vf-cap'); if (cap && !RM()) cap.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.8)', offset: .3 }, { transform: 'scaleY(1)' }], { duration: 420, easing: SOFT }); flakes(card, 20, 2, { w: r.width / z - 60, n: 5, drop: 40 }); }
    };
    card.addEventListener('pointerdown', tap);
    card._vf = () => { card.removeEventListener('pointerdown', tap); for (const e of made) e.remove(); if (ro) ro.disconnect(); card.classList.remove(...cls); delete card.dataset.vf; };
    return theme;
  }

  /* A real damped spring as an easing curve. spring(stiffness, damping) -> { easing, duration } for el.animate(). Lower damping bounces more. */
  const springAt = (t, k, c) => { const w0 = Math.sqrt(k), z = Math.min(.99, c / (2 * w0)), wd = w0 * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + z * w0 / wd * Math.sin(wd * t)); };
  function spring(k, c) {
    k = k || 210; c = c || 19; const dur = 6.6 / (c / 2), n = 48, pts = [];
    for (let i = 0; i <= n; i++) pts.push(i === n ? 1 : +springAt(i / n * dur, k, c).toFixed(4));
    const lin = `linear(${pts.join(',')})`, ok = root.CSS && root.CSS.supports && root.CSS.supports('animation-timing-function', lin);
    return { easing: ok ? lin : 'cubic-bezier(.3,1.5,.5,1)', duration: Math.round(dur * 1000) };
  }
  /* One card becomes another without anything jumping. Stack the two cards in the same place, then call
       Craft.morph([{ from: oldCard, to: newCard }, ...], apply)
     where apply() does the switch (hide the old, show the new). Parts both cards share stay where they are and
     cross-fade; a part that was replaced (a ring by a wreath, a glass by a mug) morphs from the old shape's place and
     size into the new one; the card surface cross-fades; decorations that are only in the new card grow in softly.
     Uses the View Transitions API, and falls back to a short cross-fade. Returns a promise for the end. */
  let morphN = 0;
  function morph(list, apply, o) {
    o = o || {};
    if (RM() || !D.startViewTransition) { apply(); if (!RM()) for (const it of list) it.to.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); return Promise.resolve(); }
    const id = 'vm' + (++morphN), gap = o.gap == null ? 60 : o.gap, set = new Map(), S = spring(o.stiffness || 170, o.damping || 23);
    const name = (el, n) => { el.style.viewTransitionName = n; set.set(el, n); };
    const tagOf = el => { let c = el.getAttribute('class'); c = c && c.trim().split(/\s+/)[0]; return el.tagName.toLowerCase() + (c ? '.' + c : ''); };
    const partsOf = card => { const host = card.parentNode, outer = host ? [...host.querySelectorAll(':scope > .vf-out > *')] : [], c = card.getBoundingClientRect();
      return [...card.children, ...outer].map(el => ({ el, r: el.getBoundingClientRect(), k: tagOf(el), outer: outer.includes(el) })).filter(p => p.r.width > 1 && p.r.height > 1 && (p.outer || !(p.r.width >= c.width * .92 && p.r.height >= c.height * .8))); };
    const st = D.createElement('style');
    st.textContent = `:root{view-transition-name:none}::view-transition{pointer-events:none}
::view-transition-group(*){animation-duration:${S.duration}ms;animation-timing-function:${S.easing}}
::view-transition-old(*),::view-transition-new(*){animation-duration:460ms;animation-timing-function:ease;height:100%}
@keyframes vmIn{from{opacity:0;scale:.72}}@keyframes vmDrop{from{opacity:0;translate:0 -7px;scale:1 .5}}@keyframes vmOut{to{opacity:0;scale:.8}}`;
    D.head.appendChild(st);
    const olds = list.map((it, pi) => { name(it.from, `${id}-${pi}-c`); const ps = partsOf(it.from); ps.forEach((p, j) => { p.n = `${id}-${pi}-${j}`; name(p.el, p.n); }); return ps; });
    const vt = D.startViewTransition(() => {
      for (const [el] of set) el.style.viewTransitionName = ''; set.clear();
      apply(); let css = '';
      list.forEach((it, pi) => {
        name(it.to, `${id}-${pi}-c`); const names = [`${id}-${pi}-c`], old = olds[pi], nu = partsOf(it.to);
        /* same part in both cards: same name, so it stays put and cross-fades */
        for (const p of nu) { const m = old.find(q => !q.used && q.k === p.k); if (!m) continue; m.used = true; p.n = m.n;
          /* same part, different size: do not stretch it. Each image keeps its own size, pinned to the edge the two share, so what is on that edge holds still */
          const a = m.r, b = p.r; if (Math.abs(a.width - b.width) < 2 && Math.abs(a.height - b.height) < 2) continue;
          const near = (x, y) => Math.abs(x - y) < 1.5, v = near(a.bottom, b.bottom) && !near(a.top, b.top) ? 'bottom:0' : near(a.top, b.top) ? 'top:0' : 'top:50%', h = near(a.right, b.right) && !near(a.left, b.left) ? 'right:0' : near(a.left, b.left) ? 'left:0' : 'left:50%';
          css += `::view-transition-old(${p.n}),::view-transition-new(${p.n}){inline-size:auto;block-size:auto;inset:auto;${v};${h};translate:${h === 'left:50%' ? '-50%' : '0'} ${v === 'top:50%' ? '-50%' : '0'}}`; }
        /* a part that was replaced: pair it with the nearest unclaimed old part, so one shape turns into the other */
        for (const p of nu) { if (p.n || p.outer) continue; let best = null, bd = 70;
          for (const q of old) { if (q.used) continue; const ar = q.r.width * q.r.height / (p.r.width * p.r.height), sh = q.r.width / q.r.height / (p.r.width / p.r.height); if (ar > 4 || ar < .25 || sh > 2.2 || sh < .45) continue; const d = Math.hypot(q.r.left + q.r.width / 2 - p.r.left - p.r.width / 2, q.r.top + q.r.height / 2 - p.r.top - p.r.height / 2); if (d < bd) { bd = d; best = q; } }
          if (best) { best.used = true; p.n = best.n; } }
        let k = 0;
        for (const p of nu) { if (!p.n) { p.n = `${id}-${pi}-n${k++}`; css += `::view-transition-new(${p.n}){animation:${p.outer && p.r.width > p.r.height * 3 ? 'vmDrop' : 'vmIn'} ${S.duration}ms ${S.easing} ${pi * gap + 90 + k * 45}ms both;transform-origin:50% 100%}`; } name(p.el, p.n); names.push(p.n); }
        for (const q of old) if (!q.used) { names.push(q.n); css += `::view-transition-old(${q.n}){animation:vmOut 240ms ease-out ${pi * gap}ms both}`; }
        if (pi && gap) css += names.map(n => `::view-transition-group(${n}),::view-transition-old(${n}),::view-transition-new(${n})`).join(',') + `{animation-delay:${pi * gap}ms}`;
      });
      st.textContent += css;
    });
    const done = () => { for (const [el, n] of set) if (el.style.viewTransitionName === n) el.style.viewTransitionName = ''; st.remove(); };
    return vt.finished.then(done, done);
  }
  function install() {
    if (D.getElementById('vcraft')) return;
    if (V && !D.getElementById('vbrush')) D.body.insertAdjacentHTML('afterbegin', V.defs());
    const s = D.createElement('style'); s.id = 'vcraft'; s.textContent = CSS; D.head.appendChild(s);
    D.body.insertAdjacentHTML('afterbegin', '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><radialGradient id="vcHeartGlow"><stop offset="0" stop-color="#FF8FB8" stop-opacity=".6"/><stop offset=".5" stop-color="#FF8FB8" stop-opacity=".16"/><stop offset="1" stop-color="#FF8FB8" stop-opacity="0"/></radialGradient></defs></svg>');
  }
  const api = { CSS, SPRING, SOFT, install, wire, watch, level, THEMES, spring, morph, sparks, flakes, ring, puff, swing, wave, roll, smoke, embers, centre, zoom: zf, mount, stars, snow, layer };
  if (D) { if (D.body) install(); else D.addEventListener('DOMContentLoaded', install); }
  root.Craft = api;
})(window);

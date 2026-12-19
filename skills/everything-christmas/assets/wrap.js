/* Wrap: the Very festive cards, wrapped in real papers and cloth.
   Each wrapping is a tile painted by a shader (texgen/shaders.js -> tex/), laid on the card with the light of a wrapped box:
   a soft fold at the edges, a crease where the sheet was smoothed down, light from the top left.
   Each one brings its own trim, painted in gouache, and some answer the light as you move:
   foil stars catch it, velvet glows under your finger.
     Craft.level(card, 'high', { wrap: 'kraft' })     a named wrapping (WRAPS below)
     Craft.level(card, 'high', { theme: 'red' })      the old names still work: red, green, snow
   Load after craft.js. */
(function (root) {
  const K = root.Craft, V = root.Village, D = root.document;
  if (!K || !D) return;
  const RM = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const f = n => (Math.round(n * 10) / 10).toString();
  const rng = s => () => (s = (s * 16807) % 2147483647, (s - 1) / 2147483646);

  /* base: which of the three original colour systems the card's text and controls follow */
  const WRAPS = {
    stripe:   { base: 'red',   name: 'Cranberry stripe', trims: ['cap', 'sprig'], kind: 'paper' },
    velvet:   { base: 'red',   name: 'Velvet and gold',  trims: ['bow'],          kind: 'velvet' },
    tartan:   { base: 'green', name: 'Woven tartan',     trims: ['cap', 'sprig'], kind: 'cloth' },
    pines:    { base: 'green', name: 'Painted pines',    trims: ['cap', 'cone'],  kind: 'paper' },
    midnight: { base: 'green', name: 'Midnight foil',    trims: ['seal'],         kind: 'foil' },
    snow:     { base: 'snow',  name: 'Snow and candy',   trims: ['cap', 'sprig'], kind: 'paper' },
    kraft:    { base: 'snow',  name: 'Kraft and twine',  trims: ['tag'],          kind: 'paper' },
    linen:    { base: 'snow',  name: 'Linen stitch',     trims: ['sprig'],        kind: 'cloth' },
    knit:     { base: 'red',   name: 'Fair Isle knit',   trims: ['pom'],          kind: 'cloth' },
    gingham:  { base: 'snow',  name: 'Gingham and bells', trims: ['bells'],       kind: 'cloth' },
    gilt:     { base: 'snow',  name: 'Gilt snowflakes',  trims: ['bauble'],       kind: 'foil' },
    lino:     { base: 'snow',  name: 'Linocut holly',    trims: ['stamp'],        kind: 'paper' },
    music:    { base: 'snow',  name: 'Carol sheet music', trims: ['washi'],       kind: 'paper' },
    marble:   { base: 'green', name: 'Marbled endpaper', trims: ['bow'],          kind: 'paper' },
    felt:     { base: 'green', name: 'Felt and blanket stitch', trims: ['orange'], kind: 'cloth' }
  };
  const BY_THEME = { red: 'stripe', green: 'tartan', snow: 'snow' };
  const DARK = ['stripe', 'velvet', 'knit', 'tartan', 'pines', 'midnight', 'marble', 'felt'], LIGHT = ['snow', 'kraft', 'linen', 'gingham', 'gilt', 'lino', 'music'];
  const CAP_ONLY = ['cap'];
  const CORNER = '.wr-spr,.wr-bow,.wr-tag,.wr-seal,.wr-cone,.wr-pom,.wr-bells,.wr-bau,.wr-stp,.wr-wsh,.wr-org';
  /* how much the crumple shows through each paper: none on cloth, a little on foil, most on kraft */
  const CRUMPLE = { stripe: .55, pines: .45, snow: .5, kraft: .75, lino: .55, music: .6, marble: .32, midnight: .3, gilt: .4 };

  const T = 'tex/';
  const CSS = `
/* defaults first, at the same weight as each wrapping's own settings below, so those win */
.vf-high[data-wrap]{--wr-cp:57%;--wr-ca:64deg;--wr-cw:.10;--wr-cs:.12;--wr-lt:.12;--wr-fo:.18}
.vf-high[data-vf][data-wrap]{
  background-color:var(--wr-c)!important;
  background-image:linear-gradient(var(--wr-ca),rgba(0,0,0,0) calc(var(--wr-cp) - 4px),rgba(255,255,255,var(--wr-cw)) calc(var(--wr-cp) - .5px),rgba(0,0,0,var(--wr-cs)) calc(var(--wr-cp) + 1.2px),rgba(0,0,0,0) calc(var(--wr-cp) + 7px)),
    radial-gradient(130% 95% at 10% -12%,rgba(255,255,255,var(--wr-lt)),rgba(255,255,255,0) 62%),
    linear-gradient(180deg,rgba(0,0,0,0) 42%,rgba(20,4,10,var(--wr-fo))),
    linear-gradient(var(--wr-veil,rgba(0,0,0,0)),var(--wr-veil,rgba(0,0,0,0))),
    var(--wr-tex)!important;
  background-size:100% 100%,100% 100%,100% 100%,100% 100%,var(--wr-ts,256px 256px)!important;
  background-position:0 0,0 0,0 0,0 0,var(--wr-tp,0 0)!important;
  background-repeat:no-repeat,no-repeat,no-repeat,no-repeat,repeat!important;
  box-shadow:inset 0 1px 0 rgba(255,255,255,var(--wr-rim,.2)),inset 0 0 0 1px rgba(0,0,0,.1),inset 0 -16px 20px -18px rgba(0,0,0,.55),inset 12px 0 16px -16px rgba(255,255,255,.14),0 1px 1px rgba(0,0,0,.14),0 12px 26px -10px var(--wr-drop,rgba(90,20,30,.45))!important}
.vf-high[data-wrap=stripe]{--wr-c:#8E2430;--wr-tex:url(${T}stripe.webp);--vf-bg:#8E2430;--wr-veil:rgba(70,10,20,.1);--vf-sh:rgba(255,236,210,.07);--wr-drop:rgba(120,20,30,.5)}
.vf-high[data-wrap=velvet]{--wr-c:#4E0F1C;--wr-tex:url(${T}velvet.webp);--vf-bg:#4E0F1C;--wr-cw:0;--wr-cs:0;--wr-lt:.05;--wr-fo:.3;--wr-rim:.08;--wr-drop:rgba(70,8,20,.55);--vf-accent:#E9C46A;--vf-gold:#E9C46A}
.vf-high[data-wrap=velvet][data-vf]{box-shadow:inset 0 0 26px rgba(255,120,150,.16),inset 0 0 3px rgba(255,150,170,.25),inset 0 -18px 24px -18px rgba(0,0,0,.6),0 1px 1px rgba(0,0,0,.2),0 14px 28px -10px rgba(70,8,20,.6)!important}
.vf-high[data-wrap=tartan]{--wr-c:#1E4231;--wr-tex:url(${T}tartan.webp);--wr-ts:156px 156px;--vf-bg:#1E4231;--wr-veil:rgba(6,22,14,.26);--wr-cw:0;--wr-cs:0;--wr-lt:.08;--wr-drop:rgba(10,40,25,.5)}
.vf-high[data-wrap=pines]{--wr-c:#1F4734;--wr-tex:url(${T}pines.webp);--vf-bg:#1F4734;--wr-drop:rgba(10,40,25,.5);--vf-sh:rgba(220,255,230,.06)}
.vf-high[data-wrap=midnight]{--wr-c:#18213F;--wr-tex:url(${T}midnight.webp);--vf-bg:#18213F;--wr-cw:.07;--wr-cs:.18;--wr-drop:rgba(10,14,40,.55);--vf-accent:#F2CF78;--vf-gold:#F2CF78}
.vf-high[data-wrap=kraft]{--wr-c:#C9A47C;--wr-tex:url(${T}kraft.webp);--vf-bg:#C9A47C;--wr-cw:.22;--wr-cs:.10;--wr-fo:.12;--wr-drop:rgba(90,60,30,.4);--vf-ink:#3A2414;--vf-mute:#4A2F1A;--vf-track:rgba(58,36,20,.16);--vf-accent:#A12A30;--vf-accent2:#1E5A3E;color:var(--vf-ink)}
.vf-high[data-wrap=linen]{--wr-c:#EBE2CE;--wr-tex:url(${T}linen.webp);--vf-bg:#EBE2CE;--wr-cw:0;--wr-cs:0;--wr-fo:.08;--wr-lt:.2;--wr-drop:rgba(90,70,40,.32);--vf-ink:#6E1420;--vf-mute:#4B5340;--vf-track:rgba(75,83,64,.16);color:var(--vf-ink)}
.vf-high[data-wrap=knit]{--wr-c:#7A1C26;--wr-tex:url(${T}knit.webp);--wr-ts:96px 160px;--vf-bg:#7A1C26;--wr-veil:rgba(60,8,16,.14);--wr-cw:0;--wr-cs:0;--wr-lt:.07;--wr-fo:.22;--wr-rim:.1;--wr-drop:rgba(100,16,26,.5)}
.vf-high[data-wrap=gingham]{--wr-c:#F6EEE4;--wr-tex:url(${T}gingham.webp);--wr-ts:192px 192px;--vf-bg:#F6EEE4;--wr-veil:rgba(251,247,240,.42);--wr-cw:0;--wr-cs:0;--wr-fo:.06;--wr-lt:.24;--wr-drop:rgba(150,60,60,.28);--vf-ink:#5E1220;--vf-mute:#5B4146;--vf-track:rgba(94,18,32,.14);--vf-accent:#A82C36;--vf-accent2:#2B6449;color:var(--vf-ink)}
.vf-high[data-wrap=gilt]{--wr-c:#F8F2E4;--wr-tex:url(${T}gilt.webp);--vf-bg:#F8F2E4;--wr-mask:url(${T}flakes.png);--wr-fsh:rgba(120,80,20,.28);--wr-cw:.5;--wr-cs:.05;--wr-fo:.05;--wr-lt:.3;--wr-drop:rgba(140,100,40,.3);--vf-ink:#4A1420;--vf-mute:#5E5034;--vf-track:rgba(94,80,52,.16);--vf-accent:#9E2A33;--vf-accent2:#1E5A3E;--vf-gold:#B98228;color:var(--vf-ink)}
.vf-high[data-wrap=lino]{--wr-c:#F4F0E6;--wr-tex:url(${T}lino.webp);--wr-ts:300px 300px;--vf-bg:#F4F0E6;--wr-veil:rgba(246,242,232,.3);--wr-cw:.4;--wr-cs:.07;--wr-fo:.06;--wr-lt:.24;--wr-drop:rgba(40,70,50,.3);--vf-ink:#1E3A2B;--vf-mute:#41503F;--vf-track:rgba(30,58,43,.15);--vf-accent:#A82C36;--vf-accent2:#2B6449;color:var(--vf-ink)}
.vf-high[data-wrap=music]{--wr-c:#F1E9D6;--wr-tex:url(${T}music.webp);--wr-ts:288px 288px;--vf-bg:#F1E9D6;--wr-veil:rgba(244,237,220,.38);--wr-cw:.35;--wr-cs:.08;--wr-fo:.08;--wr-lt:.22;--wr-drop:rgba(90,60,30,.32);--vf-ink:#3A2418;--vf-mute:#55412E;--vf-track:rgba(58,36,24,.15);--vf-accent:#9E2A33;--vf-accent2:#1E5A3E;--vf-gold:#A8781E;color:var(--vf-ink)}
.vf-high[data-wrap=marble]{--wr-c:#163828;--wr-tex:url(${T}marble.webp);--wr-ts:360px 360px;--vf-bg:#163828;--wr-veil:rgba(8,26,17,.46);--wr-cw:.1;--wr-cs:.16;--wr-lt:.1;--wr-drop:rgba(8,30,20,.55);--vf-accent:#E9C46A;--vf-gold:#E9C46A}
.vf-high[data-wrap=felt]{--wr-c:#1E4C36;--wr-tex:url(${T}felt.webp);--vf-bg:#1E4C36;--wr-veil:rgba(10,34,22,.1);--wr-cw:0;--wr-cs:0;--wr-lt:.06;--wr-fo:.2;--wr-rim:.06;--wr-drop:rgba(10,40,25,.5)}
.vf-high[data-wrap=snow]{--wr-c:#FBF8F1;--wr-tex:url(${T}snow.webp);--wr-fo:.05;--wr-cw:.6;--wr-cs:.05;--wr-drop:rgba(160,16,30,.3)}
/* type knocks the pattern out behind itself, as a printer would: a soft halo in the paper's own colour */
.vf-high[data-wrap]{text-shadow:var(--wr-halo,none)}
.vf-high[data-wrap] :is(button,input,select,textarea,[class^=vc-],[class*=" vc-"]){text-shadow:none}
.vf-high[data-wrap=midnight]{--wr-halo:0 0 2px #18213F,0 0 5px #18213F,0 0 11px rgba(24,33,63,.95)}
.vf-high[data-wrap=tartan]{--wr-halo:0 0 3px rgba(14,36,25,.9),0 0 9px rgba(14,36,25,.75)}
.vf-high[data-wrap=stripe]{--wr-halo:0 0 3px rgba(110,22,34,.7),0 0 8px rgba(110,22,34,.5)}
.vf-high[data-wrap=pines]{--wr-halo:0 0 3px rgba(28,64,47,.9),0 0 8px rgba(28,64,47,.7)}
.vf-high[data-wrap=kraft]{--wr-halo:0 0 3px rgba(201,164,124,.95),0 0 9px rgba(201,164,124,.85)}
.vf-high[data-wrap=linen]{--wr-halo:0 0 3px rgba(235,226,206,.9)}
.vf-high[data-wrap=knit]{--wr-halo:0 0 3px rgba(96,18,28,.9),0 0 9px rgba(96,18,28,.7)}
.vf-high[data-wrap=gingham]{--wr-halo:0 0 2px #FBF7F0,0 0 6px rgba(251,247,240,.95),0 0 12px rgba(251,247,240,.85)}
.vf-high[data-wrap=gilt]{--wr-halo:0 0 3px rgba(248,242,228,.95)}
.vf-high[data-wrap=lino]{--wr-halo:0 0 2px #F6F2E8,0 0 6px rgba(246,242,232,.95),0 0 12px rgba(246,242,232,.85)}
.vf-high[data-wrap=music]{--wr-halo:0 0 2px #F3ECDB,0 0 6px rgba(243,236,219,.95),0 0 12px rgba(243,236,219,.8)}
.vf-high[data-wrap=marble]{--wr-halo:0 0 3px rgba(10,30,20,.95),0 0 9px rgba(10,30,20,.85)}
.vf-high[data-wrap=felt]{--wr-halo:0 0 3px rgba(22,58,40,.9),0 0 8px rgba(22,58,40,.7)}
.vf-high:is([data-wrap=kraft],[data-wrap=linen],[data-wrap=gingham],[data-wrap=gilt],[data-wrap=lino],[data-wrap=music],[data-wrap=marble],[data-wrap=felt]) .vf-frame{display:none}
.vf-high[data-wrap=snow] .vf-frame{background:url(${T}candy.webp) 0 0/112px 112px;box-shadow:inset 0 0 0 1px rgba(90,10,20,.18),inset 0 1px 0 rgba(255,255,255,.4)}
.vf-high[data-wrap=snow] .vf-frame::after{background:linear-gradient(var(--wr-ca),rgba(0,0,0,0) calc(var(--wr-cp) - 4px),rgba(255,255,255,.7) calc(var(--wr-cp) - .5px),rgba(60,70,110,.06) calc(var(--wr-cp) + 1.2px),rgba(0,0,0,0) calc(var(--wr-cp) + 7px)),radial-gradient(130% 95% at 10% -12%,rgba(255,255,255,.5),rgba(255,255,255,0) 62%),linear-gradient(180deg,rgba(0,0,0,0) 50%,rgba(60,70,120,.05)),url(${T}snow.webp) var(--wr-tp,0 0)/256px 256px;box-shadow:0 0 0 1px rgba(120,20,30,.16),0 1px 2px rgba(90,10,20,.25),inset 0 1px 1px rgba(255,255,255,.9)}
.vf-high:is([data-wrap=velvet],[data-wrap=tartan],[data-wrap=linen],[data-wrap=midnight],[data-wrap=knit],[data-wrap=gingham],[data-wrap=felt]) .vf-sheen{display:none}

/* the light: foil that catches it as you move, velvet that glows where you touch */
.wr-fx{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}
.wr-fx.foil{-webkit-mask:var(--wr-mask,url(${T}stars.png)) var(--wr-tp,0 0)/256px 256px repeat;mask:var(--wr-mask,url(${T}stars.png)) var(--wr-tp,0 0)/256px 256px repeat;
  background:linear-gradient(118deg,#7A5216 0%,#B98228 16%,#E9C062 30%,#FFF6D8 41%,#F2CF78 47%,#B98228 60%,#D9A441 72%,#FFF1BE 82%,#B98228 92%,#7A5216 100%);background-size:320% 320%;background-position:var(--fx,30%) var(--fy,30%);
  filter:drop-shadow(0 .6px 0 var(--wr-fsh,rgba(0,0,0,.45)))}
.wr-fx.foil.idle{animation:wrFoil 14s ease-in-out infinite alternate}
@keyframes wrFoil{0%{--fx:12%;--fy:20%}100%{--fx:88%;--fy:80%}}
.wr-fx.nap{background:radial-gradient(58% 70% at var(--fx,30%) var(--fy,24%),rgba(255,150,175,.36),rgba(255,150,175,.11) 45%,rgba(255,150,175,0) 74%);mix-blend-mode:screen}
.wr-fx.nap.idle{animation:wrNap 11s ease-in-out infinite alternate}
@keyframes wrNap{0%{--fx:22%;--fy:18%}100%{--fx:72%;--fy:62%}}
@property --fx{syntax:'<percentage>';inherits:false;initial-value:30%}
@property --fy{syntax:'<percentage>';inherits:false;initial-value:24%}
.wr-fx{transition:--fx .8s cubic-bezier(.2,.7,.2,1),--fy .8s cubic-bezier(.2,.7,.2,1)}

/* what falls inside each card: gold glitter on the night papers and velvet, cream flecks on kraft and linen */
.vf-high:is([data-wrap=midnight],[data-wrap=velvet]) .vf-snow .flk{background:radial-gradient(circle,#FFF1BE 22%,rgba(242,207,120,.55) 48%,rgba(242,207,120,0) 72%);animation-name:fall,wrGlint}
@keyframes wrGlint{0%,20%,40%,60%,80%,100%{filter:brightness(1)}10%,50%,90%{filter:brightness(1.7)}}
.vf-high:is([data-wrap=gilt]) .vf-snow .flk{background:radial-gradient(circle,#F2CF78 22%,rgba(217,164,65,.5) 50%,rgba(217,164,65,0) 72%);animation-name:fall,wrGlint}
.vf-high:is([data-wrap=gingham]) .vf-snow .flk{background:radial-gradient(circle,#C8464E 26%,rgba(200,70,78,.4) 52%,rgba(200,70,78,0) 72%);opacity:.7}
.vf-high:is([data-wrap=kraft],[data-wrap=linen],[data-wrap=knit],[data-wrap=felt],[data-wrap=music],[data-wrap=lino]) .vf-snow .flk{background:radial-gradient(circle,#FFFDF6 30%,rgba(255,253,246,.6) 52%,rgba(255,253,246,0) 72%)}

/* linen: a cross-stitch border, worked in cranberry thread */
.wr-st{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}
.wr-st::before,.wr-st::after{content:"";position:absolute}
.wr-st::before{left:24px;right:24px;top:7px;bottom:7px;background:var(--wr-x) 0 0/8px 8px round no-repeat,var(--wr-x) 0 100%/8px 8px round no-repeat}
.wr-st::after{top:24px;bottom:24px;left:7px;right:7px;background:var(--wr-x) 0 0/8px 8px no-repeat round,var(--wr-x) 100% 0/8px 8px no-repeat round}
.wr-st{--wr-x:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Cpath d='M4.6 4.9L11.2 11.4' stroke='%23701822' stroke-width='3' stroke-linecap='round' opacity='.35' transform='translate(.4 .6)'/%3E%3Cpath d='M4.6 4.9L11.2 11.4' stroke='%23A3303A' stroke-width='2.6' stroke-linecap='round'/%3E%3Cpath d='M11.3 4.7L4.7 11.3' stroke='%23701822' stroke-width='3' stroke-linecap='round' opacity='.35' transform='translate(.4 .6)'/%3E%3Cpath d='M11.3 4.7L4.7 11.3' stroke='%23B83A42' stroke-width='2.6' stroke-linecap='round'/%3E%3Cpath d='M6 5.6L9.2 8.6' stroke='%23F0A0A0' stroke-width='.8' stroke-linecap='round' opacity='.7'/%3E%3C/svg%3E")}

/* knit: a ribbed cuff along the bottom, with one cream stripe knitted in */
.wr-rib{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;overflow:hidden}
.wr-rib::before{content:"";position:absolute;left:0;right:0;bottom:0;height:15px;
  background:linear-gradient(rgba(0,0,0,.34),rgba(0,0,0,0) 3px),linear-gradient(rgba(0,0,0,0) 4px,rgba(233,223,203,.85) 4px 6px,rgba(0,0,0,0) 6px),url(${T}rib.webp) 0 0/48px 14px;
  box-shadow:0 -1px 0 rgba(255,220,200,.14)}
/* gingham: a running stitch in cranberry thread, worked a finger's width in from the edge */
.wr-run{position:absolute;inset:7px;border-radius:calc(var(--r,22px) - 6px);pointer-events:none;z-index:-1;
  --wr-d:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='4'%3E%3Cpath d='M1.6 2.2H7.6' stroke='%235E1220' stroke-width='1.9' stroke-linecap='round' opacity='.3' transform='translate(.3 .5)'/%3E%3Cpath d='M1.6 2H7.6' stroke='%23A82C36' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E");
  --wr-dv:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='4' height='12'%3E%3Cpath d='M2.2 1.6V7.6' stroke='%235E1220' stroke-width='1.9' stroke-linecap='round' opacity='.3' transform='translate(.5 .3)'/%3E%3Cpath d='M2 1.6V7.6' stroke='%23A82C36' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E")}
.wr-run::before,.wr-run::after{content:"";position:absolute}
.wr-run::before{left:16px;right:16px;top:0;bottom:0;background:var(--wr-d) 0 0/12px 4px round no-repeat,var(--wr-d) 0 100%/12px 4px round no-repeat}
.wr-run::after{top:16px;bottom:16px;left:0;right:0;background:var(--wr-dv) 0 0/4px 12px no-repeat round,var(--wr-dv) 100% 0/4px 12px no-repeat round}
/* gilt: a letterpress card's double rule, pressed in gold */
.wr-gl{position:absolute;inset:6px;border-radius:calc(var(--r,22px) - 5px);pointer-events:none;z-index:-1;border:1.2px solid rgba(185,130,40,.62);box-shadow:inset 0 1px 0 rgba(255,250,230,.8),0 1px 0 rgba(255,250,230,.8)}
.wr-gl::after{content:"";position:absolute;inset:2.5px;border-radius:inherit;border:.6px solid rgba(185,130,40,.5)}
/* marble: the endpaper's gold rule, tooled into the turn-in; on the dark stone it is lit from above and shadowed below */
.wr-gl.wr-gd{border-color:rgba(226,186,98,.78);box-shadow:inset 0 1px 0 rgba(0,0,0,.35),0 1px 0 rgba(0,0,0,.4),0 -1px 0 rgba(255,236,180,.12)}
.wr-gl.wr-gd::after{border-color:rgba(226,186,98,.45)}
/* type that sits straight on the wrapping takes the wrapping's ink when its own would vanish into it */
.vf-high[data-wrap] .wr-ink-l{color:rgba(246,238,222,.94)!important}
.vf-high[data-wrap] .wr-ink-l.wr-ink-m{color:rgba(246,238,222,.76)!important}
.vf-high[data-wrap] .wr-ink-d{color:var(--vf-ink,#3A2418)!important}
.vf-high[data-wrap] .wr-ink-d.wr-ink-m{color:var(--vf-mute,#55412E)!important}
.vf-high[data-wrap] .wr-ink-k{color:#2E2018!important}
.vf-high[data-wrap] .wr-ink-k.wr-ink-m{color:#5A4634!important}
.vf-high[data-wrap] :is(.wr-ink-k,.wr-nohalo),.vf-high[data-wrap] .wr-ink-l.wr-nohalo{text-shadow:none!important}
/* the knock-out: as a printer leaves room for the type, the pattern softly gives way behind each run of words */
.wr-ko{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;overflow:hidden}
.wr-ko>i{position:absolute;border-radius:12px;background:var(--wr-c);opacity:var(--wr-koa,.62);filter:blur(7px);transition:opacity .5s ease}
.vf-high:is([data-wrap=gingham],[data-wrap=lino],[data-wrap=music],[data-wrap=gilt]){--wr-koa:.74}
.vf-high:is([data-wrap=tartan],[data-wrap=knit],[data-wrap=marble],[data-wrap=midnight]){--wr-koa:.68}
.vf-high:is([data-wrap=velvet],[data-wrap=felt],[data-wrap=linen]){--wr-koa:.4}
/* a carol: notes lift off the page where it is touched */
.wr-note{position:absolute;pointer-events:none;z-index:4;line-height:0}
/* the crumple: the sheet was handled, folded and smoothed out again; it shows in the light, not in the colour */
.wr-cr{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1;background:url(${T}crumple.webp) var(--wr-crp,0 0)/360px 360px;mix-blend-mode:soft-light;opacity:var(--wr-crm,.5)}
/* felt: blanket stitch in cream wool, as it is sewn: the thread rides along the edge and each stitch reaches in; three to a repeat, no two quite alike */
.wr-bk{position:absolute;inset:4px;border-radius:calc(var(--r,22px) - 3px);pointer-events:none;z-index:-1;border:1.7px solid #E6DCC2;box-shadow:0 1px 0 rgba(0,0,0,.3),inset 0 1px 0 rgba(0,0,0,.28);
  --wr-kt:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='39' height='11'%3E%3Cpath d='M6.9 1.4L6.6000000000000005 8.8' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M6.5 1L6.2 8.4' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M6.5 2.2L6.2 7.0' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M19.9 1.4L20.2 9.6' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M19.5 1L19.8 9.2' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M19.5 2.2L19.8 7.799999999999999' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M32.9 1.4L32.699999999999996 8.4' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M32.5 1L32.3 8' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M32.5 2.2L32.3 6.6' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3C/svg%3E");--wr-lb:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='39' height='11'%3E%3Cpath d='M6.9 10.4L6.6000000000000005 2.9999999999999996' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M6.5 10L6.2 2.5999999999999996' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M6.5 11.2L6.2 1.1999999999999997' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M19.9 10.4L20.2 2.2000000000000006' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M19.5 10L19.8 1.8000000000000007' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M19.5 11.2L19.8 0.4000000000000008' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M32.9 10.4L32.699999999999996 3.4' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M32.5 10L32.3 3' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M32.5 11.2L32.3 1.6' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3C/svg%3E");--wr-ll:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='39'%3E%3Cpath d='M1.4 6.9L8.8 6.6000000000000005' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M1 6.5L8.4 6.2' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M1 7.7L8.4 4.800000000000001' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M1.4 19.9L9.6 20.2' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M1 19.5L9.2 19.8' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M1 20.7L9.2 18.400000000000002' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M1.4 32.9L8.4 32.699999999999996' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M1 32.5L8 32.3' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M1 33.7L8 30.9' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3C/svg%3E");--wr-lr:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='11' height='39'%3E%3Cpath d='M10.4 6.9L2.9999999999999996 6.6000000000000005' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M10 6.5L2.5999999999999996 6.2' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M10 7.7L2.5999999999999996 4.800000000000001' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M10.4 19.9L2.2000000000000006 20.2' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M10 19.5L1.8000000000000007 19.8' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M10 20.7L1.8000000000000007 18.400000000000002' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3Cpath d='M10.4 32.9L3.4 32.699999999999996' stroke='%23000' stroke-width='1.9' stroke-linecap='round' opacity='.32'/%3E%3Cpath d='M10 32.5L3 32.3' stroke='%23E6DCC2' stroke-width='1.7' stroke-linecap='round'/%3E%3Cpath d='M10 33.7L3 30.9' stroke='%23FFF8EA' stroke-width='.5' stroke-dasharray='.9 1.1' opacity='.8'/%3E%3C/svg%3E")}
.wr-bk::before,.wr-bk::after{content:"";position:absolute}
.wr-bk::before{left:18px;right:18px;top:-1.5px;bottom:-1.5px;background:var(--wr-kt) 0 0/39px 11px round no-repeat,var(--wr-lb) 0 100%/39px 11px round no-repeat}
.wr-bk::after{top:18px;bottom:18px;left:-1.5px;right:-1.5px;background:var(--wr-ll) 0 0/11px 39px no-repeat round,var(--wr-lr) 100% 0/11px 39px no-repeat round}

/* the controls: gouache rather than plastic. Matte light, a darker painted rim, pigment grain laid over the colour */
.vc-round.vc-round{background:radial-gradient(circle at 32% 24%,color-mix(in oklab,var(--c) 86%,#fff),var(--c) 62%,color-mix(in oklab,var(--c) 90%,#000));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c) 72%,#000),inset 0 1px 0 rgba(255,255,255,.14),inset 0 -2px 3px rgba(0,0,0,.16),0 1px 1.5px rgba(0,0,0,.25),0 5px 12px -5px rgba(0,0,0,.4)}
.vc-round .vc-hl{left:0;top:0;width:100%;height:100%;background:url(${T}grain.webp) 0 0/96px 96px;mix-blend-mode:overlay;opacity:.9}
.vc-btn:not(.quiet) .vc-sheen{background:url(${T}grain.webp) 0 0/96px 96px;mix-blend-mode:overlay}
.vc-btn.vc-btn:not(.quiet){background:linear-gradient(color-mix(in oklab,var(--c) 93%,#fff),var(--c) 55%,color-mix(in oklab,var(--c) 93%,#000));box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c) 74%,#000),inset 0 1px 0 rgba(255,255,255,.16),0 1px 1.5px rgba(0,0,0,.22),0 7px 16px -7px color-mix(in oklab,var(--c) 62%,transparent)}
.vc-btn.vc-btn:not(.quiet):active{box-shadow:inset 0 0 0 1px color-mix(in oklab,var(--c) 74%,#000),inset 0 1px 2px rgba(0,0,0,.2),0 0 1px rgba(0,0,0,.25)}
.w.coc.fx .add:not(.vc-round),.w.pik.fx .pik-o span{background-image:url(${T}grain.webp);background-size:96px 96px;background-blend-mode:overlay}

/* the trims ride outside the card, on its corner and top edge */
.wr-out{position:absolute;pointer-events:none;z-index:3}
.wr-out>*{position:absolute;line-height:0}
.wr-out .wr-cap{left:18px;top:-11px;transform-origin:50% 100%}
.wr-out .wr-spr{right:-24px;top:-24px}
.wr-out .wr-bow{right:-16px;top:-21px}
.wr-out .wr-tag{right:-38px;top:-15px}
.wr-out .wr-seal{right:-11px;top:-13px}
.wr-out .wr-cone{right:-20px;top:-22px}
.wr-out .wr-pom{right:-15px;top:-17px}
.wr-out .wr-bells{right:-14px;top:-16px}
.wr-out .wr-bau{right:-10px;top:-22px}
.wr-out .wr-stp{right:-16px;top:-20px}
.wr-out .wr-wsh{right:-7px;top:-4px}
.wr-out .wr-wsl{left:-4px;top:-3px}
.wr-out .wr-org{right:-22px;top:-24px}
.wr-out .wr-os{transform-origin:22px 6px;animation:wrSwing 6.2s ease-in-out infinite}
.wr-out .wr-pb{transform-origin:20px 30px;animation:wrPom 4.6s ease-in-out infinite}
@keyframes wrPom{0%,100%{scale:1 1}50%{scale:1.03 .975}}
.wr-out .wr-bl{animation:wrBell 3.8s ease-in-out infinite}.wr-out .wr-bl+.wr-bl{animation-delay:-1.6s;animation-duration:4.3s}
@keyframes wrBell{0%,100%{rotate:-6deg}50%{rotate:7deg}}
.wr-out .wr-bs{transform-origin:20px 4px;animation:wrSwing 5.6s ease-in-out infinite}
@keyframes wrSwing{0%,100%{rotate:-5deg}50%{rotate:5deg}}
.wr-out .wr-glint{animation:wrGl 6s ease-in-out infinite}
@keyframes wrGl{0%,70%,100%{opacity:.0}80%{opacity:.95}}
.wr-out .wr-tag.up{right:-6px;top:-15px}.wr-out .wr-tag.up .wr-tf{transform:rotate(180deg)}
.wr-out .wr-tg{transform-origin:9px 10px;animation:wrTag 5.3s ease-in-out infinite}
@keyframes wrTag{0%,100%{rotate:-4deg}50%{rotate:5deg}}
.wr-out .wr-tl{transform-origin:50% 0;animation:wrTail 4.7s ease-in-out infinite}
@keyframes wrTail{0%,100%{rotate:-2deg}50%{rotate:3deg}}
.vm-off :is(.wr-fx,.wr-tg,.wr-tl,.wr-pb,.wr-bl,.wr-bs,.wr-os,.wr-glint){animation-play-state:paused}
@media (prefers-reduced-motion:reduce){:is(.wr-fx,.wr-tg,.wr-tl,.wr-pb,.wr-bl,.wr-bs,.wr-os,.wr-glint){animation:none!important;transition:none!important}}
`;

  /* ---------- the painted trims (gouache, as the widgets are) ---------- */
  const crescent = (cx, cy, r, c = '#4A0E1C', o = .45) => `<path d="M${f(cx + r)} ${f(cy)}A${f(r)} ${f(r)} 0 0 1 ${f(cx - .6 * r)} ${f(cy + .8 * r)}A${f(1.25 * r)} ${f(1.25 * r)} 0 0 0 ${f(cx + r)} ${f(cy)}Z" fill="${c}" opacity="${o}"/>`;
  const berry = (x, y, r) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#B5362F"/>${crescent(x, y, r)}<circle cx="${f(x - r * .35)}" cy="${f(y - r * .38)}" r="${f(r * .3)}" fill="#fff" opacity=".8"/><circle cx="${f(x + r * .3)}" cy="${f(y + r * .34)}" r="${f(r * .14)}" fill="#3A0A14"/>`;
  /* a holly leaf from (0,0) along +x, len long: spiny edge, a lit upper half and a shaded lower one */
  function holly(len, w, fill = '#2B6449') {
    const n = 4, up = [], lo = [];
    for (let i = 0; i <= n; i++) { const t = i / n, y = w * Math.pow(Math.sin(Math.PI * Math.min(.98, t * .92 + .04)), .85); up.push([t * len, -y]); lo.push([t * len, y]); }
    const edge = (pts, sg) => { let d = ''; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 - sg * w * .28; d += ` Q${f(mx)} ${f(my * .55)} ${f(x1)} ${f(y1)}`; } return d; };
    const top = `M0 0${edge(up, -1)}`, tip = `L${f(len + 2.5)} 0`;
    const bot = (() => { const r = lo.slice().reverse(); let d = ''; for (let i = 1; i < r.length; i++) { const [x0, y0] = r[i - 1], [x1, y1] = r[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + w * .28; d += ` Q${f(mx)} ${f(my * .55)} ${f(x1)} ${f(y1)}`; } return d; })();
    const shade = `M0 0 L${f(len + 2.5)} 0${(() => { const r = lo.slice().reverse(); let d = ''; for (let i = 1; i < r.length; i++) { const [x0, y0] = r[i - 1], [x1, y1] = r[i], mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + w * .28; d += ` Q${f(mx)} ${f(my * .55)} ${f(x1)} ${f(y1)}`; } return d; })()}Z`;
    return `<g filter="url(#pGouache)"><path d="${top} ${tip}${bot}Z" fill="${fill}"/><path d="${shade}" fill="#0A2014" opacity=".32"/></g><path d="M1 0 Q${f(len * .5)} ${f(-w * .12)} ${f(len)} 0" fill="none" stroke="#CFE6C4" stroke-width=".7" stroke-linecap="round" opacity=".75"/>`;
  }
  function needles(x0, y0, x1, y1, n, L, r) {
    let s = `<path d="M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}" stroke="#1D4A34" stroke-width="1.3" stroke-linecap="round"/>`;
    const a = Math.atan2(y1 - y0, x1 - x0);
    for (let i = 1; i <= n; i++) { const t = i / (n + .6), px = x0 + (x1 - x0) * t, py = y0 + (y1 - y0) * t, l = L * (1 - t * .45);
      for (const sg of [-1, 1]) { const b = a + sg * (.8 + r() * .2); s += `<path d="M${f(px)} ${f(py)}L${f(px + Math.cos(b) * l)} ${f(py + Math.sin(b) * l)}" stroke="${sg < 0 ? '#3C8660' : '#2B6449'}" stroke-width="1.5" stroke-linecap="round"/>`; } }
    return s;
  }
  function sprig(seed) {
    const r = rng(seed * 7 + 3);
    return `<svg width="58" height="46" viewBox="0 0 58 46" style="overflow:visible" aria-hidden="true"><g filter="url(#pGouache)">${needles(26, 30, 4, 12, 7, 7.5, r)}${needles(28, 30, 46, 4, 6, 7, r)}</g>
<g transform="translate(26 30) rotate(-160)">${holly(24, 7.2, '#2B6449')}</g><g transform="translate(29 30) rotate(-28)">${holly(22, 6.8, '#3C8660')}</g>
${berry(25, 31.5, 3.6)}${berry(31.5, 32.5, 3.3)}${berry(28, 26.5, 3.2)}</svg>`;
  }
  function cone(seed) {
    const r = rng(seed * 5 + 1); let sc = '';
    for (let row = 0; row < 6; row++) { const y = 10 + row * 4.4, w = 4.5 + Math.sin((row + .6) / 6.6 * Math.PI) * 6.5;
      for (let k = -1; k <= 1; k++) { const x = 30 + k * w * .62 + (row % 2) * 1.6 - .8; sc += `<path d="M${f(x - 3.4)} ${f(y)}Q${f(x)} ${f(y + 5.6)} ${f(x + 3.4)} ${f(y)}Q${f(x)} ${f(y + 2)} ${f(x - 3.4)} ${f(y)}Z" fill="${['#8A5A30', '#A9703F', '#7A4A26'][(row + k + 3) % 3]}"/><path d="M${f(x - 2)} ${f(y + 1.4)}Q${f(x)} ${f(y + 3.6)} ${f(x + 2)} ${f(y + 1.4)}" fill="none" stroke="#E6B47A" stroke-width=".6" opacity=".8"/>`; } }
    return `<svg width="56" height="48" viewBox="0 0 56 48" style="overflow:visible" aria-hidden="true"><g filter="url(#pGouache)">${needles(28, 10, 4, 18, 7, 7, r)}${needles(30, 10, 52, 22, 6, 7, r)}${needles(29, 9, 36, -4, 5, 6, r)}</g>
<g transform="rotate(-14 30 24)"><ellipse cx="30" cy="25" rx="9.5" ry="15" fill="#5A361C"/><g filter="url(#pGouache)">${sc}</g><path d="M37 14Q41 26 34 39A15 15 0 0 0 37 14Z" fill="#2A160A" opacity=".35"/></g>${berry(18, 13, 3)}${berry(23, 10.5, 2.8)}</svg>`;
  }
  function bow() {
    const loop = (sg) => `<path d="M30 20C${30 + sg * 6} 8 ${30 + sg * 20} 2 ${30 + sg * 22} 10C${30 + sg * 24} 17 ${30 + sg * 14} 22 30 21Z" fill="#D9A441"/><path d="M30 21C${30 + sg * 14} 22 ${30 + sg * 24} 17 ${30 + sg * 22} 10C${30 + sg * 20} 16 ${30 + sg * 12} 19 30 21Z" fill="#6E4A0C" opacity=".45"/>`;
    const tail = (sg) => `<path d="M${30 + sg * 1} 22L${30 + sg * 8} 40L${30 + sg * 11} 36L${30 + sg * 14} 41L${30 + sg * 7} 21Z" fill="#C99536"/><path d="M${30 + sg * 1} 22L${30 + sg * 8} 40L${30 + sg * 9.5} 38L${30 + sg * 3.5} 21.5Z" fill="#6E4A0C" opacity=".35"/>`;
    return `<svg width="60" height="46" viewBox="0 0 60 46" style="overflow:visible" aria-hidden="true"><g class="wr-tl"><g filter="url(#pGouache)">${tail(-1)}${tail(1)}</g></g><g filter="url(#pGouache)">${loop(-1)}${loop(1)}</g>
<path d="M14 9.5Q19 5.5 25 10M46 9.5Q41 5.5 35 10" fill="none" stroke="#FFF1BE" stroke-width="1.3" stroke-linecap="round" opacity=".9"/><path d="M12.5 13Q16 9.5 20 11M47.5 13Q44 9.5 40 11" fill="none" stroke="#FFF8E0" stroke-width=".6" stroke-linecap="round" opacity=".8"/>
<g filter="url(#pGouache)"><rect x="26" y="16" width="8" height="9" rx="2.6" fill="#E2B04A"/><path d="M31 16h1.4q2.6 0 2.6 2.6v3.8q0 2.6-2.6 2.6H31z" fill="#6E4A0C" opacity=".4"/></g><path d="M27.6 18.4q2-1.2 3.8 0" fill="none" stroke="#FFF8E0" stroke-width=".7" stroke-linecap="round"/></svg>`;
  }
  function tag() {
    return `<svg width="52" height="64" viewBox="0 0 52 64" style="overflow:visible" aria-hidden="true">
<path d="M4 9Q14 4 21 11M21 11Q30 4 38 9" fill="none" stroke="#B48A5A" stroke-width="2" stroke-linecap="round"/><path d="M4 9Q14 4 21 11M21 11Q30 4 38 9" fill="none" stroke="#7E5A32" stroke-width="2" stroke-linecap="round" stroke-dasharray="1.1 1.6" opacity=".8"/>
<path d="M15 6Q11 1 16 .5Q20 1 21 11Q22 1 26 .5Q31 1 27 6" fill="none" stroke="#B48A5A" stroke-width="1.8" stroke-linecap="round"/><path d="M15 6Q11 1 16 .5Q20 1 21 11Q22 1 26 .5Q31 1 27 6" fill="none" stroke="#7E5A32" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="1 1.5" opacity=".8"/>
<g class="wr-tf" style="transform-origin:21px 11px"><g class="wr-tg" style="transform-origin:21px 11px"><path d="M21 11Q19 18 22 24" fill="none" stroke="#9A7448" stroke-width="1.2" stroke-linecap="round"/>
<g transform="rotate(8 22 24)"><g filter="url(#pGouacheL)"><path d="M15 27L22 21L29 27V55Q29 57 27 57H17Q15 57 15 55Z" fill="#F4EBD3"/><path d="M24.5 23.2L29 27V55Q29 57 27 57H24Z" fill="#B49B6A" opacity=".35"/></g>
<circle cx="22" cy="26.5" r="2.4" fill="none" stroke="#C99536" stroke-width="1.3"/><circle cx="22" cy="26.5" r="1.1" fill="#5A3A22"/>
<g transform="translate(22 39) scale(.8)"><path d="M0-6.2 1.8-2 6.2-1.8 2.9 1.2 3.8 5.5 0 3.3-3.8 5.5-2.9 1.2-6.2-1.8-1.8-2Z" fill="#B5362F"/><path d="M0-6.2 1.8-2 6.2-1.8 2.9 1.2 3.8 5.5 0 3.3Z" fill="#4A0E1C" opacity=".3"/></g>
<path d="M17.5 49.5H26.5M18.5 52.8H25" stroke="#B49B6A" stroke-width=".8" stroke-linecap="round" stroke-dasharray=".1 1.8"/></g></g></g></svg>`;
  }
  function seal(seed) {
    const r = rng(seed * 11 + 5); let d = '';
    for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, rr = 13 + (r() - .5) * 2.6 + (i % 4 === 0 ? 1.4 : 0); d += (i ? 'L' : 'M') + f(20 + Math.cos(a) * rr) + ' ' + f(20 + Math.sin(a) * rr); }
    const star = 'M0-6 1.7-2 6-1.9 2.8 1.1 3.7 5.3 0 3.1-3.7 5.3-2.8 1.1-6-1.9-1.7-2Z';
    return `<svg width="40" height="54" viewBox="0 0 40 54" style="overflow:visible" aria-hidden="true">
<g class="wr-tl" style="transform-origin:20px 26px"><g filter="url(#pGouacheL)"><path d="M16 28L11 50L15 47L17 52L20 29Z" fill="#F4EBD3"/><path d="M23 28L29 49L25 46.5L23.5 51.5L20 29Z" fill="#E8DCC0"/></g></g>
<ellipse cx="21" cy="22" rx="14" ry="13" fill="#000" opacity=".3" filter="url(#pSoft2)"/>
<g filter="url(#pGouache)"><path d="${d}Z" fill="#8E2430" stroke-linejoin="round"/><path d="M32 12A14 14 0 0 1 12 31A16 16 0 0 0 32 12Z" fill="#3A0A14" opacity=".45"/></g>
<circle cx="20" cy="20" r="8.6" fill="#7A1C28"/><path d="M14 14A8.6 8.6 0 0 1 27 15" fill="none" stroke="#3A0A14" stroke-width="1.4" opacity=".5"/><path d="M26.5 25.5A8.6 8.6 0 0 1 13 25.5" fill="none" stroke="#C8565C" stroke-width="1.2" opacity=".55"/>
<g transform="translate(20 20.5)"><path d="${star}" fill="#5A1220" transform="translate(-.4 -.5)"/><path d="${star}" fill="#E2B04A"/><path d="M0-6 1.7-2 6-1.9 2.8 1.1 3.7 5.3 0 3.1Z" fill="#8A5E18" opacity=".45"/></g>
<path d="M11 13Q14 9 18.5 8.5" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" opacity=".55"/></svg>`;
  }
  function cap(w, seed) {
    const r = rng(seed * 3 + 7), h = 18, n = Math.max(3, Math.round(w / 15)), base = h * .62;
    let d = `M1.5 ${f(base)} Q0 ${f(h * .3)} ${f(w / n * .5)} ${f(h * (.18 + r() * .12))}`;
    for (let i = 1; i < n; i++) d += ` Q${f(w * i / n)} ${f(h * r() * .14)} ${f(w * (i + .5) / n)} ${f(h * (.12 + r() * .16))}`;
    d += ` Q${f(w)} ${f(h * .3)} ${f(w - 1.5)} ${f(base)}`;
    const m = Math.max(2, Math.round(w / 18)); let u = '';
    for (let i = m; i > 0; i--) { const x1 = w * i / m, x0 = w * (i - 1) / m, dip = base + h * (r() < .3 ? .72 : .12 + r() * .14); u += ` Q${f((x0 + x1) / 2)} ${f(dip)} ${f(i > 1 ? x0 : 1.5)} ${f(base)}`; }
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="overflow:visible" aria-hidden="true"><path d="${d}${u}Z" fill="#20283F" opacity=".22" transform="translate(0 2.2)" filter="url(#pSoft1)"/><g filter="url(#pGouacheL)"><path d="${d}${u}Z" fill="#EEF2FB"/><path d="M1.5 ${f(base)}${u}Z" fill="#B9C6E4" opacity=".7"/></g><path d="M${f(w * .08)} ${f(h * .3)}Q${f(w * .3)} ${f(h * .06)} ${f(w * .5)} ${f(h * .22)}" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".9"/></svg>`;
  }
  /* a knitted pom-pom: a cream ball of yarn ends, fluffed out at its edge, tied on with a cranberry strand */
  function pom(seed) {
    const r = rng(seed * 17 + 9); let fluff = '', inner = '', lit = '';
    /* the yarn ends: short, curled a little, thick at the rim and catching light on the upper left; one strand in five is cranberry */
    for (let i = 0; i < 150; i++) { const a = r() * Math.PI * 2, edge = i < 95, rr = edge ? 9.6 + r() * 2.2 : r() * 9, x = 20 + Math.cos(a) * rr, y = 21 + Math.sin(a) * rr * .95,
        l = edge ? 1.6 + r() * 1.8 : 1.4 + r() * 1.4, b = (edge ? a : r() * Math.PI * 2) + (r() - .5) * 1.2, red = r() < .1;
      const dark = Math.sin(a) * .7 + Math.cos(a) * .7 > .35 && rr > 5;
      const col = red ? (dark ? '#7A1C28' : '#B5362F') : (dark ? '#C8B690' : (r() < .5 ? '#F4EBD3' : '#FBF5E6'));
      const seg = `<path d="M${f(x)} ${f(y)}q${f(Math.cos(b) * l * .6 - Math.sin(b) * .6)} ${f(Math.sin(b) * l * .6 + Math.cos(b) * .6)} ${f(Math.cos(b) * l)} ${f(Math.sin(b) * l)}" fill="none" stroke="${col}" stroke-width="${f(1.05 + r() * .6)}" stroke-linecap="round"/>`;
      if (edge) fluff += seg; else inner += seg; }
    for (let i = 0; i < 14; i++) { const a = Math.PI * (1.05 + r() * .75), rr = 2 + r() * 7, x = 20 + Math.cos(a) * rr, y = 21 + Math.sin(a) * rr, b = r() * Math.PI;
      lit += `<path d="M${f(x)} ${f(y)}q${f(Math.cos(b) * 1.2)} ${f(Math.sin(b) * 1.2 - .5)} ${f(Math.cos(b) * 2.2)} ${f(Math.sin(b) * 2.2)}" fill="none" stroke="#FFFDF6" stroke-width="1" stroke-linecap="round" opacity=".9"/>`; }
    return `<svg width="40" height="44" viewBox="0 0 40 44" style="overflow:visible" aria-hidden="true">
<path d="M20 31Q16 37 12 41M20 31Q23 37 27 40" fill="none" stroke="#8E2430" stroke-width="1.6" stroke-linecap="round"/><path d="M20 31Q16 37 12 41M20 31Q23 37 27 40" fill="none" stroke="#C8565C" stroke-width=".6" stroke-linecap="round" stroke-dasharray=".8 1.6"/>
<ellipse cx="21" cy="24" rx="12" ry="11" fill="#000" opacity=".3" filter="url(#pSoft2)"/>
<g class="wr-pb"><g filter="url(#pGouacheL)"><circle cx="20" cy="21" r="11.2" fill="#EADFC3"/>${crescent(20, 21, 11.2, '#8C7450', .45)}</g><g opacity=".96">${inner}${fluff}</g>${lit}
<path d="M13 16Q14.5 11.5 19 10.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".7"/></g></svg>`;
  }
  /* a pair of brass jingle bells on a cranberry ribbon */
  function bells() {
    const bell = (cx, cy, rr, cls) => `<g class="wr-bl" style="transform-origin:${cx}px ${f(cy - rr - 2)}px">
<path d="M${cx} ${f(cy - rr - 4)}V${f(cy - rr)}" stroke="#6E4A0C" stroke-width="1.4"/><circle cx="${cx}" cy="${f(cy - rr - .6)}" r="1.9" fill="none" stroke="#8A5E18" stroke-width="1.2"/>
<g filter="url(#pGouache)"><circle cx="${cx}" cy="${cy}" r="${rr}" fill="#D9A441"/>${crescent(cx, cy, rr, '#5A3A08', .5)}</g>
<path d="M${f(cx - rr)} ${f(cy - .4)}Q${cx} ${f(cy + 2)} ${f(cx + rr)} ${f(cy - .4)}" fill="none" stroke="#8A5E18" stroke-width=".9" opacity=".8"/>
<path d="M${f(cx - rr * .55)} ${f(cy + rr * .42)}H${f(cx + rr * .55)}" stroke="#3A2404" stroke-width="1.7" stroke-linecap="round"/><circle cx="${cx}" cy="${f(cy + rr * .42)}" r="1.4" fill="#3A2404"/>
<path d="M${f(cx - rr * .62)} ${f(cy - rr * .35)}Q${f(cx - rr * .4)} ${f(cy - rr * .78)} ${f(cx + rr * .05)} ${f(cy - rr * .8)}" fill="none" stroke="#FFF1BE" stroke-width="1.5" stroke-linecap="round"/>
<circle cx="${f(cx - rr * .5)}" cy="${f(cy - rr * .5)}" r=".9" fill="#fff" class="wr-glint"/></g>`;
    return `<svg width="46" height="50" viewBox="0 0 46 50" style="overflow:visible" aria-hidden="true">
<ellipse cx="24" cy="30" rx="15" ry="9" fill="#000" opacity=".22" filter="url(#pSoft2)"/>
${bell(15, 30, 8.4)}${bell(30, 33, 7.4)}
<g filter="url(#pGouache)"><path d="M22 9C18 1 8 1 8 7C8 12 16 12 22 10Z" fill="#B5362F"/><path d="M23 9C27 1 37 1 37 7C37 12 29 12 23 10Z" fill="#B5362F"/>
<path d="M22 10C16 12 8 12 8 7C10 10 16 10.5 22 10Z" fill="#4A0E1C" opacity=".4"/><path d="M23 10C29 12 37 12 37 7C35 10 29 10.5 23 10Z" fill="#4A0E1C" opacity=".4"/>
<path d="M21 11L15 21M24 11L30 23" stroke="#A12E30" stroke-width="2.2" stroke-linecap="round"/><rect x="19.5" y="6.5" width="6" height="6" rx="2.2" fill="#8E2430"/></g>
<path d="M11 5Q14 3 18 5.5M34 5Q31 3 27 5.5" fill="none" stroke="#F0A0A0" stroke-width=".9" stroke-linecap="round" opacity=".8"/></svg>`;
  }
  /* a glass bauble resting on the corner: cranberry glass, a gold band painted round it, a window caught in its curve */
  function bauble() {
    return `<svg width="40" height="50" viewBox="0 0 40 50" style="overflow:visible" aria-hidden="true">
<ellipse cx="21" cy="31" rx="13" ry="12" fill="#000" opacity=".26" filter="url(#pSoft2)"/>
<g class="wr-bs"><path d="M20 -2Q17 1 20 4.5Q23 1 20 -2Z" fill="none" stroke="#8A5E18" stroke-width="1.1"/>
<g filter="url(#pGouache)"><circle cx="20" cy="28" r="14" fill="#A12A33"/>${crescent(20, 28, 14, '#3A0A14', .55)}</g>
<path d="M7 26.5Q20 31.5 33 26.5L33.6 29.6Q20 35 6.4 29.6Z" fill="#D9A441"/><path d="M7 26.5Q20 31.5 33 26.5L33.2 27.6Q20 32.6 6.8 27.6Z" fill="#FFF1BE" opacity=".7"/>
<path d="M9 33Q20 37.5 31 33" fill="none" stroke="#E2B04A" stroke-width=".8" stroke-dasharray=".1 2.6" stroke-linecap="round"/>
<path d="M11 21Q13 15.5 18.5 14.5" fill="none" stroke="#FBE9E6" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
<rect x="11.5" y="18.5" width="3.6" height="3.6" rx=".6" fill="#FBE9E6" opacity=".55" transform="rotate(-18 13.3 20.3)"/>
<path d="M28 37Q31 34.5 32 31" fill="none" stroke="#E06A70" stroke-width="1.1" stroke-linecap="round" opacity=".6"/>
<g filter="url(#pGouache)"><rect x="15" y="10" width="10" height="5.5" rx="1.2" fill="#D9A441"/><path d="M21.5 10H23.8Q25 10 25 11.2V14.3Q25 15.5 23.8 15.5H21.5Z" fill="#6E4A0C" opacity=".4"/></g>
<path d="M16.5 11.4V14.2M18.5 11.4V14.2M20.5 11.4V14.2" stroke="#8A5E18" stroke-width=".6"/><circle cx="20" cy="7.4" r="2.6" fill="none" stroke="#B98228" stroke-width="1.3"/>
<circle cx="14" cy="17.5" r="1" fill="#fff" class="wr-glint"/></g></svg>`;
  }

  /* a Christmas stamp, torn from the sheet with its perforations: a robin painted on holly, cancelled with a red postmark */
  function stamp(seed) {
    const r = rng(seed * 19 + 4), W = 30, H = 36, x0 = 5, y0 = 5, pr = 1.25, st = 3.6;
    let d = `M${x0} ${y0}`;
    const run = (ax, ay, bx, by) => { const L = Math.hypot(bx - ax, by - ay), n = Math.round(L / st), ux = (bx - ax) / L, uy = (by - ay) / L, s = L / n;
      for (let i = 0; i < n; i++) { const cx = ax + ux * s * (i + .5), cy = ay + uy * s * (i + .5); d += `L${f(cx - ux * pr)} ${f(cy - uy * pr)}A${pr} ${pr} 0 0 0 ${f(cx + ux * pr)} ${f(cy + uy * pr)}`; }
      d += `L${f(bx)} ${f(by)}`; };
    run(x0, y0, x0 + W, y0); run(x0 + W, y0, x0 + W, y0 + H); run(x0 + W, y0 + H, x0, y0 + H); run(x0, y0 + H, x0, y0);
    const wav = [0, 1, 2].map(i => `M${f(-2 + r())} ${f(31 + i * 3.4)}q3.2 -2.2 6.4 0t6.4 0t6.4 0t6.4 0`).join('');
    return `<svg width="44" height="50" viewBox="0 0 44 50" style="overflow:visible" aria-hidden="true">
<g transform="rotate(${f(7 + r() * 5)} 20 23)"><path d="${d}Z" fill="#000" opacity=".22" transform="translate(.8 1.6)" filter="url(#pSoft1)"/>
<g filter="url(#pGouacheL)"><path d="${d}Z" fill="#FBF6E9"/></g>
<rect x="8.5" y="8.5" width="23" height="25" fill="#DCE7DE"/><path d="M8.5 25Q16 21 31.5 23.5V33.5H8.5Z" fill="#C9D9CC"/>
<g filter="url(#pGouache)"><path d="M13 30Q19 25 28 27" fill="none" stroke="#5A3A22" stroke-width="1.3" stroke-linecap="round"/>
<g transform="translate(23.5 27.5) rotate(-150)">${holly(8, 2.6, '#2B6449')}</g>${berry(24.5, 27.6, 1.3)}
<path d="M12.8 22.6L8.6 26.2L10.4 21.6Z" fill="#4A3220"/><ellipse cx="17" cy="20.6" rx="6" ry="4.9" fill="#7A5534"/>
<circle cx="21" cy="17.2" r="3.4" fill="#7A5534"/><path d="M19.6 19.2Q22.8 18.4 22.4 22.4Q19.6 24.8 16.6 22.8Q16.8 19.8 19.6 19.2Z" fill="#D2552F"/>
<path d="M12.8 21.2Q16.4 24.6 21.4 24.2" fill="none" stroke="#3E2A18" stroke-width=".7" opacity=".5"/></g>
<path d="M24.2 17L26.2 17.6L24.2 18.2Z" fill="#3E2A18"/><circle cx="22" cy="16.4" r=".65" fill="#1A120A"/><circle cx="22.2" cy="16.2" r=".22" fill="#fff"/>
<path d="M15 26.6V29.4M17.6 26.4V29.2" stroke="#5A3A22" stroke-width=".7" stroke-linecap="round"/>
<text x="10" y="13.4" font-family="Georgia,serif" font-size="4.6" font-weight="700" fill="#8E2430">25</text>
<rect x="8.5" y="8.5" width="23" height="25" fill="none" stroke="#8E2430" stroke-width=".5" opacity=".5"/></g>
<g opacity=".72" fill="none" stroke="#B5362F"><circle cx="10" cy="40" r="8.5" stroke-width="1.1" stroke-dasharray="7 1.6 11 2.4 5 1.4 14 3"/><circle cx="10" cy="40" r="6.2" stroke-width=".5" stroke-dasharray="3 2.4"/>
<path d="${wav}" stroke-width=".9" transform="translate(16 7)"/><text x="10" y="41.4" font-family="Georgia,serif" font-size="3.4" text-anchor="middle" fill="#B5362F" stroke="none">24 DEC</text></g></svg>`;
  }
  /* washi tape: a strip of thin paper torn at both ends, printed with tiny gold stars, the card showing through it */
  function washi(seed, len = 38, rot = 42, col = '#B5362F') {
    const r = rng(seed * 23 + 6), h = 11;
    let a = `M0 0`, b = '';
    for (let i = 1; i <= 5; i++) a += `L${f(len + (r() - .5) * 2.4)} ${f(h * i / 5)}`;
    for (let i = 4; i >= 0; i--) b += `L${f((r() - .5) * 2.4)} ${f(h * i / 5)}`;
    let stars = ''; for (let x = 4; x < len - 2; x += 6.5) for (const y of [3, 8]) stars += `<circle cx="${f(x + (y > 5 ? 3.2 : 0))}" cy="${y}" r=".75"/>`;
    return `<svg width="${len}" height="${h}" viewBox="0 0 ${len} ${h}" style="overflow:visible;transform:rotate(${rot}deg)" aria-hidden="true">
<path d="M0 0${a.slice(4)}${b}Z" fill="#000" opacity=".14" transform="translate(.4 .9)"/>
<path d="M0 0${a.slice(4)}${b}Z" fill="${col}" opacity=".78"/><g fill="#F2CF78" opacity=".9">${stars}</g>
<path d="M1 1.2H${len - 1}" stroke="#fff" stroke-width=".6" opacity=".35"/></svg>`;
  }
  /* a dried orange slice and two cinnamon sticks, tied in garden twine */
  function orange(seed) {
    const r = rng(seed * 29 + 2); let seg = '';
    for (let i = 0; i < 10; i++) { const a0 = i / 10 * Math.PI * 2 + .1, a1 = a0 + Math.PI * 2 / 10 - .14, R = 10.2, rr = 2.2;
      seg += `<path d="M${f(30 + Math.cos(a0) * rr)} ${f(28 + Math.sin(a0) * rr)}L${f(30 + Math.cos(a0) * R)} ${f(28 + Math.sin(a0) * R)}A${R} ${R} 0 0 1 ${f(30 + Math.cos(a1) * R)} ${f(28 + Math.sin(a1) * R)}L${f(30 + Math.cos(a1) * rr)} ${f(28 + Math.sin(a1) * rr)}Z" fill="${['#E58A2C', '#D9761E', '#EE9A3A'][i % 3]}" opacity="${f(.86 + r() * .12)}"/>`; }
    const stick = (x, y, rot, L) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="0" y="-2.6" width="${L}" height="5.2" rx="1.6" fill="#7A4524"/><path d="M0 -.4H${L}" stroke="#4E2A14" stroke-width=".8" opacity=".7"/><path d="M1 -1.9H${L - 1}" stroke="#B0703E" stroke-width=".7" stroke-linecap="round" opacity=".8"/><ellipse cx="${L}" cy="0" rx="1.4" ry="2.6" fill="#5E3218"/><path d="M${L} -1.6a1 1.6 0 1 1 -.1 2.4" fill="none" stroke="#B0703E" stroke-width=".5"/></g>`;
    return `<svg width="58" height="54" viewBox="0 0 58 54" style="overflow:visible" aria-hidden="true">
<ellipse cx="30" cy="31" rx="16" ry="12" fill="#000" opacity=".26" filter="url(#pSoft2)"/>
<g class="wr-os"><path d="M22 6Q26 12 26 18M38 5Q34 12 33 18" fill="none" stroke="#B48A5A" stroke-width="1.3" stroke-linecap="round"/>
<g filter="url(#pGouache)">${stick(12, 40, -24, 30)}${stick(17, 44, -30, 28)}</g>
<g filter="url(#pGouache)"><circle cx="30" cy="28" r="13.4" fill="#C2621C"/><circle cx="30" cy="28" r="11.8" fill="#F6E3B8"/>${seg}</g>
<circle cx="30" cy="28" r="1.6" fill="#F6E3B8" opacity=".85"/><path d="M19.6 21Q23 16 29 15.2" fill="none" stroke="#FFF1D6" stroke-width="1.1" stroke-linecap="round" opacity=".7"/>
<path d="M30 28A13.4 13.4 0 0 0 40.5 36.4A12 12 0 0 1 30 28Z" fill="#6E2A08" opacity=".0"/>${crescent(30, 28, 13.4, '#5A2206', .32)}
<path d="M24 31Q30 35 35 30M24 31Q21 36 18 37M35 30Q39 33 42 32" fill="none" stroke="#B48A5A" stroke-width="1.4" stroke-linecap="round"/><path d="M24 31Q30 35 35 30" fill="none" stroke="#7E5A32" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="1 1.4" opacity=".8"/>
<path d="M29 33.4q-4 -3.8 -6.8 -1.4q1 3.6 6.8 1.4zM29.6 33.4q4 -3.8 6.8 -1.4q-1 3.6 -6.8 1.4z" fill="none" stroke="#B48A5A" stroke-width="1.2"/></g></svg>`;
  }
  const TRIM = { stamp: s => `<span class="wr-stp">${stamp(s)}</span>`, washi: s => `<span class="wr-wsh">${washi(s, 38, 42)}</span><span class="wr-wsl">${washi(s + 3, 30, -40, '#2B6449')}</span>`, orange: s => `<span class="wr-org">${orange(s)}</span>`, pom: s => `<span class="wr-pom">${pom(s)}</span>`, bells: () => `<span class="wr-bells">${bells()}</span>`, bauble: () => `<span class="wr-bau">${bauble()}</span>`, sprig: s => `<span class="wr-spr">${sprig(s)}</span>`, cone: s => `<span class="wr-cone">${cone(s)}</span>`, bow: () => `<span class="wr-bow">${bow()}</span>`, tag: () => `<span class="wr-tag">${tag()}</span>`, seal: s => `<span class="wr-seal">${seal(s)}</span>` };


  /* ---------- the contrast guard ----------
     A widget's festive ink was chosen for its own festive paper. Any wrapping can be laid on any card, so after dressing,
     every run of text that sits straight on the wrapping (no panel of its own between it and the card) is checked against
     the wrapping's colour, and given the wrapping's ink where it would fade into it. */
  const DRESS = '.wr-out,.wr-fx,.wr-st,.wr-rib,.wr-run,.wr-gl,.wr-cr,.wr-bk,.wr-ko';
  const rgbOf = c => { const m = c.match(/[\d.]+/g); return m ? m.map(Number) : [0, 0, 0, 1]; };
  const lum = ([r, g, b]) => { const t = v => (v /= 255) <= .04045 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); return .2126 * t(r) + .7152 * t(g) + .0722 * t(b); };
  const ratio = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  function guard(card, id, ko) {
    const on = [];
    const dark = DARK.includes(id), base = lum(rgbOf(root.getComputedStyle(card).getPropertyValue('--wr-c').trim().replace(/^#(..)(..)(..)$/, (m, a, b, c) => `rgb(${parseInt(a, 16)},${parseInt(b, 16)},${parseInt(c, 16)})`)));
    const panel = new Map(), cb = card.getBoundingClientRect(), area = cb.width * cb.height;
    const isPanel = e => { const cs = root.getComputedStyle(e), bg = rgbOf(cs.backgroundColor);
      return cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && (bg.length > 3 ? bg[3] : 1) > .35 || cs.backgroundImage !== 'none'; };
    /* the card's own scenery: a painted panel, a picture or a drawing laid somewhere under the text, though not its parent */
    const scenery = [];
    for (const e of card.querySelectorAll('*')) {
      if (e.closest(DRESS + ',.vf-frame,.vf-snow,.vf-sheen') || e.parentElement && e.parentElement.closest('svg')) continue;
      const pic = e.matches('svg,img,canvas,video'); if (!(pic || isPanel(e))) continue;
      const ecs = root.getComputedStyle(e); if (+ecs.opacity < .2 || ecs.visibility === 'hidden') continue;
      const b = e.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || !pic && b.width * b.height > area * .9) continue;
      scenery.push([e, b]); }
    /* how light a panel is: its colour if it has one, else the average of its gradient's stops; a picture alone is unknown */
    const toneOf = e => { if (panel.has(e)) return panel.get(e); const cs = root.getComputedStyle(e), bg = rgbOf(cs.backgroundColor); let t = null;
      if (cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && (bg.length > 3 ? bg[3] : 1) > .6) t = lum(bg);
      else { const cols = (cs.backgroundImage.match(/rgba?\([^)]*\)/g) || []).map(rgbOf).filter(c => (c.length > 3 ? c[3] : 1) > .5); if (cols.length) t = cols.reduce((a, c) => a + lum(c), 0) / cols.length; }
      panel.set(e, t); return t; };
    /* undefined: straight on the wrapping; null: on something whose tone can't be told; a number: on a panel of that tone */
    const onPanel = el => { for (let e = el; e && e !== card; e = e.parentElement) if (isPanel(e)) return toneOf(e);
      const b = el.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
      const hit = scenery.filter(([e, r]) => !e.contains(el) && !el.contains(e) && x > r.left && x < r.right && y > r.top && y < r.bottom);
      if (!hit.length) return undefined; const e = hit[hit.length - 1][0]; return e.matches('svg') ? svgTone(e, x, y) : e.matches('img,canvas,video') ? null : toneOf(e); };
    /* a drawing: the topmost painted shape under the words, its colour or its gradient's stops */
    const svgTone = (svg, x, y) => { const sh = [...svg.querySelectorAll('rect,path,circle,ellipse,polygon')].reverse();
      for (const e of sh) { const b = e.getBoundingClientRect(); if (!(x > b.left && x < b.right && y > b.top && y < b.bottom)) continue;
        const cs = root.getComputedStyle(e); if (cs.fill === 'none' || +cs.fillOpacity < .5 || +cs.opacity < .5) continue;
        const m = cs.fill.match(/url\("?#([^")]+)/); if (!m) return lum(rgbOf(cs.fill));
        const g = D.getElementById(m[1]); const st = g ? [...g.querySelectorAll('stop')].map(s => rgbOf(root.getComputedStyle(s).stopColor)) : [];
        return st.length ? st.reduce((a, c) => a + lum(c), 0) / st.length : null; }
      return null; };
    for (const el of card.querySelectorAll('*')) {
      if (el.closest('svg') || el.closest(DRESS)) continue;
      if (![...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
      if (!el.getClientRects().length) continue;
      const pt = onPanel(el);
      if (pt === null) { el.classList.add('wr-nohalo'); continue; }
      const cs = root.getComputedStyle(el), c = rgbOf(cs.color), a = c.length > 3 ? c[3] : 1; if (a < .05) continue;
      if (pt !== undefined) {
        /* on the widget's own panel: the wrapping's halo has no business there, and its ink only if the panel can carry it */
        el.classList.add('wr-nohalo'); const L = lum(c) * a + pt * (1 - a);
        if (ratio(L, pt) < 3) { el.classList.add(pt < .25 ? 'wr-ink-l' : 'wr-ink-k'); if (a < .8 || parseFloat(cs.fontSize) < 12.5) el.classList.add('wr-ink-m'); }
        continue; }
      on.push(el);
      const L = lum(c) * a + base * (1 - a), k = ratio(L, base);
      if (k >= 3.6) continue;
      if (dark && L < base + .25) el.classList.add('wr-ink-l'); else if (!dark && L > base - .4) el.classList.add('wr-ink-d'); else continue;
      if (a < .8 || k > 1.9 && parseFloat(cs.fontSize) < 12.5) el.classList.add('wr-ink-m');
    }
    if (ko) knock(card, ko, on);
  }
  function knock(card, ko, els) {
    const cb = card.getBoundingClientRect(), z = cb.width / (card.offsetWidth || cb.width) || 1;
    let rs = els.map(e => { const rg = D.createRange(); rg.selectNodeContents(e); const b = rg.getBoundingClientRect();
      return [(b.left - cb.left) / z - 6, (b.top - cb.top) / z - 3, (b.right - cb.left) / z + 6, (b.bottom - cb.top) / z + 3]; }).filter(r => r[2] - r[0] > 4 && r[3] - r[1] > 4);
    /* runs that touch become one plate */
    for (let m = true; m;) { m = false;
      for (let a = 0; a < rs.length && !m; a++) for (let b = a + 1; b < rs.length; b++) { const A = rs[a], B = rs[b];
        if (A[0] < B[2] + 4 && B[0] < A[2] + 4 && A[1] < B[3] + 3 && B[1] < A[3] + 3) { rs[a] = [Math.min(A[0], B[0]), Math.min(A[1], B[1]), Math.max(A[2], B[2]), Math.max(A[3], B[3])]; rs.splice(b, 1); m = true; break; } } }
    ko.innerHTML = rs.slice(0, 16).map(([l, t, r, b]) => `<i style="left:${f(l)}px;top:${f(t)}px;width:${f(r - l)}px;height:${f(b - t)}px"></i>`).join('');
  }
  const unguard = card => { for (const e of card.querySelectorAll('.wr-ink-l,.wr-ink-d,.wr-ink-k,.wr-nohalo')) e.classList.remove('wr-ink-l', 'wr-ink-d', 'wr-ink-k', 'wr-ink-m', 'wr-nohalo'); };


  /* a painted note: head, stem and, for quavers, a flag */
  const noteSvg = (k, col) => k ? `<svg width="16" height="22" viewBox="0 0 16 22" aria-hidden="true"><ellipse cx="5" cy="17" rx="4.2" ry="3.1" transform="rotate(-22 5 17)" fill="${col}"/><path d="M8.7 16V2.5Q9.4 6 14 8.4Q11 7.6 9.6 7.4" fill="none" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/></svg>`
    : `<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><ellipse cx="4.5" cy="17.5" rx="3.8" ry="2.8" transform="rotate(-22 4.5 17.5)" fill="${col}"/><ellipse cx="16" cy="15" rx="3.8" ry="2.8" transform="rotate(-22 16 15)" fill="${col}"/><path d="M7.8 16.6V4L19.3 1.6V14.2" fill="none" stroke="${col}" stroke-width="1.5"/><path d="M7.8 4L19.3 1.6V4.4L7.8 6.8Z" fill="${col}"/></svg>`;
  /* ---------- dressing a card ---------- */
  function hitsText(card, r) {
    const tw = D.createTreeWalker(card, NodeFilter.SHOW_TEXT), rg = D.createRange(); let n;
    while ((n = tw.nextNode())) {
      if (!n.textContent.trim()) continue; const pe = n.parentElement; if (!pe || pe.closest('svg')) continue;
      if (root.getComputedStyle(pe).display === 'none') continue;
      rg.selectNodeContents(n); for (const b of rg.getClientRects()) if (b.width > 1 && b.height > 1 && b.right > r.left + 2 && b.left < r.right - 2 && b.bottom > r.top + 2 && b.top < r.bottom - 2) return true;
    }
    return false;
  }
  /* a trim must never sit on something you press */
  function hitsControl(card, r) {
    for (const e of card.querySelectorAll('button,input,select,textarea,[role=switch],[role=slider],[role=radio],[class^=vc-],[class*=" vc-"]')) {
      if (e.closest('svg') || e.offsetWidth === 0) continue; const b = e.getBoundingClientRect();
      if (b.width > 1 && b.height > 1 && b.right > r.left + 2 && b.left < r.right - 2 && b.bottom > r.top + 2 && b.top < r.bottom - 2) return true;
    }
    return false;
  }
  function pick(o, card) {
    const want = o.wrap || o.theme;
    if (WRAPS[want]) return want;
    if (BY_THEME[want]) return BY_THEME[want];
    return null;
  }
  function dress(card, id, seed) {
    const W = WRAPS[id], r = rng(seed * 13 + 1), made = [];
    card.dataset.wrap = id;
    /* each sheet was cut from a different place on the roll, and smoothed down with its own crease */
    const vars = { '--wr-tp': `${Math.round(r() * 256)}px ${Math.round(r() * 256)}px`, '--wr-ca': `${Math.round(r() < .5 ? 52 + r() * 22 : 108 + r() * 22)}deg`, '--wr-cp': `${Math.round(32 + r() * 40)}%` };
    for (const k in vars) card.style.setProperty(k, vars[k]);
    const add = (h, html, first) => { h.insertAdjacentHTML(first ? 'afterbegin' : 'beforeend', html); const e = first ? h.firstElementChild : h.lastElementChild; made.push(e); return e; };
    let fx = null, move = null, leave = null;
    if (W.kind === 'foil' || W.kind === 'velvet') {
      const fr = card.querySelector(':scope>.vf-frame');
      fx = D.createElement('span'); fx.className = 'wr-fx idle ' + (W.kind === 'foil' ? 'foil' : 'nap'); fx.setAttribute('aria-hidden', 'true');
      if (fr) fr.after(fx); else card.prepend(fx); made.push(fx);
      let raf = 0, px = .3, py = .3;
      move = e => { const b = card.getBoundingClientRect(); px = (e.clientX - b.left) / b.width; py = (e.clientY - b.top) / b.height; fx.classList.remove('idle');
        if (!raf) raf = requestAnimationFrame(() => { raf = 0;
          if (W.kind === 'foil') { fx.style.setProperty('--fx', (100 - px * 100).toFixed(1) + '%'); fx.style.setProperty('--fy', (100 - py * 100).toFixed(1) + '%'); }
          else { fx.style.setProperty('--fx', (px * 100).toFixed(1) + '%'); fx.style.setProperty('--fy', (py * 100).toFixed(1) + '%'); } }); };
      leave = () => { fx.style.removeProperty('--fx'); fx.style.removeProperty('--fy'); if (!RM()) fx.classList.add('idle'); };
      card.addEventListener('pointermove', move); card.addEventListener('pointerleave', leave);
      if (RM()) fx.classList.remove('idle');
    }
    /* marbling still floats on its bath: the pattern drifts a little after the finger, and settles back */
    let drift = null, dleave = null;
    if (id === 'marble' && !RM()) { const [bx, by] = card.style.getPropertyValue('--wr-tp').split(' ').map(parseFloat); let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
      const step = () => { cx += (tx - cx) * .06; cy += (ty - cy) * .06; card.style.setProperty('--wr-tp', `${f(bx + cx)}px ${f(by + cy)}px`); raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .05 ? requestAnimationFrame(step) : 0; };
      drift = e => { const b = card.getBoundingClientRect(); tx = ((e.clientX - b.left) / b.width - .5) * -14; ty = ((e.clientY - b.top) / b.height - .5) * -10; if (!raf) raf = requestAnimationFrame(step); };
      dleave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(step); };
      card.addEventListener('pointermove', drift); card.addEventListener('pointerleave', dleave); }
    const FRAME = { linen: 'wr-st', knit: 'wr-rib', gingham: 'wr-run', gilt: 'wr-gl', marble: 'wr-gl wr-gd', felt: 'wr-bk' };
    if (CRUMPLE[id]) { const cr = D.createElement('span'); cr.className = 'wr-cr'; cr.setAttribute('aria-hidden', 'true'); cr.style.setProperty('--wr-crm', CRUMPLE[id]); cr.style.setProperty('--wr-crp', `${Math.round(r() * 360)}px ${Math.round(r() * 360)}px`);
      const fr = card.querySelector(':scope>.vf-frame'); if (fr) fr.after(cr); else card.prepend(cr); made.push(cr); }
    if (FRAME[id]) { const st = D.createElement('span'); st.className = FRAME[id]; st.setAttribute('aria-hidden', 'true'); card.prepend(st); made.push(st);
      const rr = root.getComputedStyle(card).borderTopLeftRadius; if (rr) st.style.setProperty('--r', rr); }
    /* trims, outside the card */
    let out = null, ro = null;
    const par = card.parentNode;
    if (par && W.trims.length) {
      if (root.getComputedStyle(par).position === 'static') par.style.position = 'relative';
      out = add(par, '<span class="wr-out" aria-hidden="true"></span>');
      const place = () => { out.style.cssText = `left:${card.offsetLeft}px;top:${card.offsetTop}px;width:${card.offsetWidth}px;height:${card.offsetHeight}px`; };
      let trims = W.trims;
      const build = () => { place(); const w = card.offsetWidth; out.innerHTML = trims.map(t => t === 'cap' ? `<span class="wr-cap">${cap(Math.max(40, w - 64), seed)}</span>` : TRIM[t](seed)).join(''); fit(); };
      /* where the card has a neighbour close on its right, the corner trim tucks in rather than reach over it */
      const fit = () => { const room = par.clientWidth - card.offsetLeft - card.offsetWidth;
        for (const e of out.querySelectorAll(CORNER)) { e.style.right = ''; e.classList.remove('up'); const want = -parseFloat(root.getComputedStyle(e).right); if (room < want + 2) e.style.right = -Math.max(4, room - 2) + 'px';
          /* a tag pulled in over the card must not sit on the words: then it is tucked under the twine and stands up over the edge */
          if (e.classList.contains('wr-tag') && e.style.right) { const t = e.querySelector('.wr-tg'); if (t && hitsText(card, t.getBoundingClientRect())) { e.style.right = ''; e.classList.add('up'); } }
          /* where the corner holds a switch or a button, the corner stays clear and the snow lies along the top edge instead */
          if (hitsControl(card, (e.querySelector('.wr-tg') || e.firstElementChild || e).getBoundingClientRect()) && trims !== CAP_ONLY) { trims = CAP_ONLY; return build(); } } };
      build(); let lw = card.offsetWidth;
      if (root.ResizeObserver) { ro = new ResizeObserver(() => { if (card.offsetWidth !== lw) { lw = card.offsetWidth; build(); } else { place(); fit(); } }); ro.observe(par); }
    }
    /* a touch: the trim answers, the foil flashes */
    const tap = e => {
      if (RM()) return;
      if (out) { const c = out.querySelector('.wr-cap'); if (c) c.animate([{ transform: 'scaleY(1)' }, { transform: 'scaleY(.78)', offset: .3 }, { transform: 'scaleY(1)' }], { duration: 440, easing: K.SOFT });
        for (const b of out.querySelectorAll('.wr-bl')) b.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(-16deg)', offset: .15 }, { transform: 'rotate(13deg)', offset: .35 }, { transform: 'rotate(-8deg)', offset: .55 }, { transform: 'rotate(4deg)', offset: .75 }, { transform: 'rotate(0deg)' }], { duration: 760 + Math.random() * 180, easing: 'ease-out' });
        const t = out.querySelector(CORNER); if (t) t.animate([{ rotate: '0deg' }, { rotate: '-9deg', offset: .25 }, { rotate: '5deg', offset: .55 }, { rotate: '-2deg', offset: .8 }, { rotate: '0deg' }], { duration: 900, easing: 'ease-out' }); }
      /* the carol sheet: two or three notes lift from where it was touched, drifting up and to the right as they fade */
      if (id === 'music' && out && e) { const b = card.getBoundingClientRect(), z = b.width / card.offsetWidth || 1, x0 = (e.clientX - b.left) / z, y0 = (e.clientY - b.top) / z, n = 2 + (Math.random() < .5);
        for (let i = 0; i < n; i++) { const s = D.createElement('span'); s.className = 'wr-note'; s.innerHTML = noteSvg(Math.random() < .6, ['#3A2418', '#9E2A33', '#1E5A3E'][i % 3]); s.style.left = f(x0 - 8 + i * 9) + 'px'; s.style.top = f(y0 - 22) + 'px'; out.appendChild(s);
          const dx = 10 + Math.random() * 18, dy = -(34 + Math.random() * 22), rt = (Math.random() - .5) * 30;
          s.animate([{ transform: 'translate(0,6px) scale(.6) rotate(0deg)', opacity: 0 }, { transform: `translate(${f(dx * .3)}px,${f(dy * .3)}px) scale(1) rotate(${f(rt * .4)}deg)`, opacity: 1, offset: .25 }, { transform: `translate(${f(dx)}px,${f(dy)}px) scale(.9) rotate(${f(rt)}deg)`, opacity: 0 }], { duration: 1300 + i * 180, delay: i * 110, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'backwards' }).onfinish = () => s.remove(); } }
      /* the stamp: lifted, inked and pressed down again, with a thud the card feels */
      if (id === 'lino' && out) { const st = out.querySelector('.wr-stp>svg'); if (st) st.animate([{ transform: 'none' }, { transform: 'translate(-2px,-7px) rotate(-6deg) scale(1.06)', offset: .35 }, { transform: 'translate(0,1px) scale(.97)', offset: .6 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
        card.animate([{ transform: 'none' }, { transform: 'translateY(1px) scale(.996)', offset: .6 }, { transform: 'none' }], { duration: 620, easing: 'ease-out', composite: 'add' }); }
      if (fx && fx.classList.contains('foil')) fx.animate([{ filter: 'drop-shadow(0 .6px 0 rgba(0,0,0,.45)) brightness(1)' }, { filter: 'drop-shadow(0 .6px 0 rgba(0,0,0,.45)) brightness(1.5)', offset: .25 }, { filter: 'drop-shadow(0 .6px 0 rgba(0,0,0,.45)) brightness(1)' }], { duration: 700, easing: 'ease-out' });
    };
    card.addEventListener('pointerdown', tap);
    /* once now, and again when the level's colours have finished easing in */
    const ko = D.createElement('span'); ko.className = 'wr-ko'; ko.setAttribute('aria-hidden', 'true'); const anc = fx || card.querySelector(':scope>.wr-cr') || card.querySelector(':scope>.vf-frame'); if (anc) anc.after(ko); else card.prepend(ko); made.push(ko);
    let gt = 0, io = null; const check = () => { guard(card, id, ko); clearTimeout(gt); gt = setTimeout(() => card.dataset.wrap === id && guard(card, id, ko), 900); };
    if (root.IntersectionObserver) { io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); io = null; check(); } }); io.observe(card); } else check();
    return () => { clearTimeout(gt); if (io) io.disconnect(); unguard(card); card.removeEventListener('pointerdown', tap); if (drift) { card.removeEventListener('pointermove', drift); card.removeEventListener('pointerleave', dleave); } if (move) { card.removeEventListener('pointermove', move); card.removeEventListener('pointerleave', leave); }
      for (const e of made) e.remove(); if (ro) ro.disconnect(); delete card.dataset.wrap; for (const k of ['--wr-tp', '--wr-ca', '--wr-cp']) card.style.removeProperty(k); };
  }

  /* ---------- Medium: the card itself becomes card stock ----------
     Light cards are cotton rag paper with a few red and green threads in the pulp; dark cards are black card with gold mica.
     Each widget also gets its own edge: plain, a blind-embossed groove, or a gold-foil hairline with a small star.
     The card is made its own stacking context, so the paper and the edge sit under every bit of content. */
  const STK = `
.w.fx.stk-on{isolation:isolate}
.w.fx>.stk,.w.fx>.stf{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:-1}
.w.fx>.stk{background:url(tex/cotton.webp) 0 0/384px 384px;mix-blend-mode:multiply}
.w.fx.tn-dk>.stk{background-image:url(tex/mica.webp);mix-blend-mode:screen}
.w.fx>.stf{inset:7px;border-radius:19px}
.w.fx>.stf.ed{inset:0;border-radius:inherit;box-shadow:inset 0 0 0 1px rgba(120,96,60,.07),inset 0 0 22px rgba(150,120,70,.09)}
.w.fx.tn-dk>.stf.ed{box-shadow:inset 0 0 0 1px rgba(255,236,190,.06),inset 0 0 26px rgba(0,0,0,.5)}
.w.fx>.stf.bl{box-shadow:inset 1px 1px 0 rgba(110,86,50,.13),1px 1px 0 rgba(255,255,255,.95),inset -1px -1px 0 rgba(255,255,255,.95),-1px -1px 0 rgba(110,86,50,.09)}
.w.fx.tn-dk>.stf.bl{box-shadow:inset 1px 1px 0 rgba(0,0,0,.7),1px 1px 0 rgba(255,240,210,.07),inset -1px -1px 0 rgba(255,240,210,.07),-1px -1px 0 rgba(0,0,0,.6)}
.w.fx>.stf.gf{padding:.8px;background:linear-gradient(125deg,#B8862E,#F3D98A 28%,#C99A3E 52%,#F8E7A8 74%,#A87A26);opacity:.75;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.w.fx.tn-dk>.stf.gf{opacity:.6}
.w.fx>.stf.gf+.sts{position:absolute;left:50%;bottom:3px;width:9px;height:9px;margin-left:-4.5px;pointer-events:none;z-index:-1;background:conic-gradient(from 45deg,#E8C66A,#FFF2C4,#C99A3E,#F3D98A,#E8C66A);
  clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);opacity:.9}
.w.fx>.sts{display:none}.w.fx>.stf.gf+.sts{display:block}
.w.fx>.stf.gf+.sts::before{content:none}
.w.fx.vf-high>:is(.stk,.stf,.sts),.w.fx.vf-low>:is(.stk,.stf,.sts){display:none}
@media (forced-colors:active){.w.fx>:is(.stk,.stf,.sts){display:none}}`;
  const EDGES = ['ed', 'ed', 'bl', 'gf', 'bl', 'gf', 'ed'];
  const hashOf = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  function stock(card) {
    if (!card || card.querySelector(':scope>.stk')) return;
    const name = [...card.classList].find(c => !/^(w|lt|dk|m|xw|fx|tn-dk|vf-.*|vm-.*|stk-on|.*-.*)$/.test(c)) || 'w';
    const edge = EDGES[hashOf(name) % EDGES.length];
    card.insertAdjacentHTML('beforeend', `<i class="stk" aria-hidden="true"></i><i class="stf ${edge}" aria-hidden="true"></i><i class="sts" aria-hidden="true"></i>`);
    card.classList.add('stk-on');
  }
  function stockAll() { if (!D.getElementById('stock-css')) { const st = D.createElement('style'); st.id = 'stock-css'; st.textContent = STK; D.head.appendChild(st); } for (const c of D.querySelectorAll('.w.fx')) stock(c); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', stockAll); else setTimeout(stockAll);
  K.stock = stock;

  const base = K.level;
  function level(card, lv, o = {}) {
    if (card._wr) { card._wr(); card._wr = null; }
    if (lv !== 'high') return base(card, lv, o);
    let id = pick(o, card);
    const W = id && WRAPS[id];
    const theme = base(card, lv, { ...o, theme: W ? W.base : o.theme, cap: false, sprig: false, sheen: o.sheen });
    if (!id) id = BY_THEME[theme];
    const seed = o.seed || Math.round((card.offsetWidth || 170) * 3 + (card.offsetTop % 89) + id.length * 17);
    card._wr = dress(card, id, seed);
    return theme;
  }

  function install() { if (D.getElementById('wrap-css')) return; const st = D.createElement('style'); st.id = 'wrap-css'; st.textContent = CSS; D.head.appendChild(st); }
  install();
  K.level = level;
  K.WRAPS = WRAPS; K.WRAPS_DARK = DARK; K.WRAPS_LIGHT = LIGHT;
  root.Wrap = { WRAPS, DARK, LIGHT, sprig, cone, bow, tag, seal, cap, pom, bells, bauble, stamp, washi, orange };
})(window);
